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
   รอบ 373 (ผู้บงการสั่ง 1 ม.ค. 2570 02:07): สวนที่สร้างเพิ่มจากเครื่องมือสร้างของ ไม่เกิน 4 แห่ง (XG) แห่งละ 10 แปลง ช่องเซฟ 40 ถึง 79 สวนที่ยืนอยู่ดูจากตำแหน่ง ไม่ใช่จากเขต ถอนสวนแล้วผักยังอยู่ในเซฟ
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
 const NP=10,MOIST=3,PKT=3,SEEDP=35,OPCT=30,NG=GDN.length,NS=NG*NP,NX=4,NA=NS+NX*NP;/* รอบ 259: NS จำนวนแปลงของสวนเดิม รอบ 373: NX สวนที่สร้างเพิ่มได้มากสุด NA จำนวนช่องแปลงทั้งหมดในเซฟ */
 /* รอบ 373 สวนที่สร้างเพิ่ม: เลขสวน 4 ถึง 7 -> สวน (รูปเดียวกับ GDN) pts จุดของสวนนั้น */
 const XG=new Map(),gds=()=>XG.size?GDN.concat([...XG.values()].sort((a,b)=>a.g-b.g)):GDN,gBy=g=>GDN[g]||XG.get(g)||null;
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
 const cOf=v=>CR[(v&15)-1]||null,fOf=v=>(v>>4)&3,wOf=v=>(v>>6)&31,gOf=v=>(v>>11)&1,pk=(i,f,w,g)=>(i+1)+16*f+64*w+(g?2048:0);/* รอบ 294: บิต 2048 คือใส่ปุ๋ยทองแล้ว (ไม่ต้องรดน้ำ โตเร็วเท่าตัว ได้ผลสองเท่า) */
 const needOf=c=>Math.ceil(c.d/MOIST);
 const yOf=(c,f,w,g)=>Math.max(1,Math.round(c.y*(.5+.5*Math.min(1,(g?needOf(c):w)/needOf(c)))*(1+(f&1?FZ[0].pc/100:0)+(f&2?FZ[1].pc/100:0))))*(g?2:1);
 /* รอบ 266: ฝนรดน้ำให้แปลง (คิดจากเวลา ไม่แก้เซฟ): ดินแห้งแล้วฝนตกเมื่อไร นับเป็นรดหนึ่งครั้ง ณ เวลานั้น ดินชุ่มต่ออีก 3 วัน คืน [ครั้งที่รดรวมฝน เวลารดล่าสุด ครั้งที่ฝนรดให้] */
 const rainW=(k,c,t0,wl,w,need,now)=>{let n=0;try{const X=MW.sys.wx;if(!X||!X.rainFrom||!(t0>0))return [w,wl,0];const D=DAYR(),gz=gBy(Math.floor(k/NP));if(!gz)return [w,wl,0];/* สวนถูกถอนอยู่ ไม่มีฝน */const r=X.rgOf(gz.z),e=Math.min(now,t0+c.d*D);let a=wl>0?wl+MOIST*D:t0;while(w<need&&a<e){const h=X.rainFrom(r,a,e);if(!(h>0))break;w++;n++;wl=h;a=h+MOIST*D}}catch(x){bad('ฝนรดน้ำแปลง',x)}return [w,wl,n]};
 const plot=(k,now)=>{const v=num('fp'+k),c=cOf(v);if(!c)return null;const D=DAYR(),t0=num('ft'+k),need=needOf(c),g=gOf(v),rw=g?[need,num('fw'+k),0]:rainW(k,c,t0,num('fw'+k),Math.min(wOf(v),need),need,now),w=rw[0],wl=rw[1],age=Math.max(0,(now-t0)/D),f=fOf(v);
  return {k,c,v,t0,wl,rn:rw[2],age,left:Math.max(0,c.d-age),ready:age>=c.d,need,w,f,g,moist:wl>0?Math.max(0,wl+MOIST*D-now)/D:0,yld:yOf(c,f,w,g)}};
 const stage=p=>{if(p.ready)return 'พร้อมเก็บผลผลิต';const r=p.age/p.c.d;return r<.1?'เพิ่งหยอดเมล็ด รอต้นงอก':r<.4?'เป็นต้นกล้า':r<.8?'กำลังโต':'ใกล้เก็บผลผลิต'};
 const dTxt=d=>{if(!(d>0))return '0 ชั่วโมง';if(d>=1){const n=Math.floor(d),h=Math.floor((d-n)*24);return n+' วัน'+(h?' '+h+' ชั่วโมง':'')}return Math.max(1,Math.ceil(d*24))+' ชั่วโมง'};
 const fzTxt=f=>FZ.filter(z=>f&z.b).map(z=>z.n).join(' และ ');
 const pLine=(k,now)=>{const p=plot(k,now);if(!p)return 'แปลงที่ '+(k%NP+1)+' ว่าง';if(p.g&&!p.ready)return 'แปลง '+(k%NP+1)+' '+p.c.n+' อีก '+dTxt(p.left);
  return 'แปลงที่ '+(k%NP+1)+' '+p.c.n+' '+(p.ready?'เก็บได้แล้ว ราว '+p.yld+' กิโลกรัม':'เก็บได้ในอีก '+dTxt(p.left)+(p.moist>0?' ดินชุ่ม':' ดินแห้ง'))};
 /* รอบ 259: สถานะแปลงของสวนที่ g ทุกแปลง แล้วสรุปสวนแห่งอื่นที่มีผักของผู้เล่น */
 /* รอบ 266: เป็นรายการ แปลงละบรรทัด แล้วตามด้วยสวนแห่งอื่น */
 const allL=g=>{const d=gBy(g)||GDN[0],now=srv(),L=[];for(let k=0;k<NP;k++)L.push(pLine(d.g*NP+k,now));
  return L.concat(gds().filter(x=>x!==d).map(x=>{let n=0,m=0;for(let k=0;k<NP;k++){const p=plot(x.g*NP+k,now);if(p){n++;if(p.ready)m++}}return n?x.n+' '+n+' แปลง'+(m?' เก็บได้ '+m+' แปลง':''):''}).filter(t=>!!t))};
 const bagOf=()=>{const s=ST();return (s&&s.get('bag'))||{}};
 const hasCan=()=>(bagOf()[CAN.id]|0)>0;
 const canTxt=()=>hasCan()?'น้ำเหลือรดได้ '+num('fcn')+' แปลง':'ยังไม่มีบัว';
 const HOW=['มีสวน '+NG+' แห่ง แห่งละ '+NP+' แปลง ไม่เสียค่าเช่า ผักแยกกัน'].concat(GDN.map(d=>d.n+' อยู่'+d.loc),[
  'ซื้อเมล็ด ปุ๋ย และบัวที่แผงข้างทางเข้าสวน','สวนเกาะเมือง แผงอยู่ในตลาดเจ้าพรหม','เมล็ดซองละ '+SEEDP+' บาท หยอดได้ '+PKT+' แปลง',
  'ยืนที่แปลง กด Enter หยอดเมล็ด','1 วัน เท่ากับ 1 ชั่วโมงตามเวลาจริง ผักไม่ตาย',
  'เติมน้ำใส่บัวที่ก๊อกน้ำ เต็มบัวรดได้ 2 แปลง','รดแล้วดินชุ่ม '+MOIST+' วัน รดครบทุกรอบได้ผลเต็ม ไม่รดได้ครึ่งเดียว','ฝนตกรดน้ำให้เอง',
  ...FZ.map(z=>z.n+' '+z.p+' บาท ใส่ได้ '+z.u+' แปลง ได้ผลเพิ่มร้อยละ '+z.pc),'ปุ๋ยใส่ได้อย่างละครั้งต่อการปลูก',
  'โตแล้วกด Enter ที่แปลงเพื่อเก็บ','ขายที่'+BY.n+' เปิด '+BY.o+' ถึง '+BY.c+' นาฬิกา']);
 /* รอบ 373: วิธีปลูกที่ผู้เล่นฟัง นับสวนที่สร้างเพิ่มด้วย */
 const howL=()=>XG.size?['มีสวน '+gds().length+' แห่ง แห่งละ '+NP+' แปลง ไม่เสียค่าเช่า ผักแยกกัน'].concat(HOW.slice(1,1+NG),gds().slice(NG).map(d=>d.n+' อยู่'+d.loc),HOW.slice(1+NG)):HOW;
 const CTXT=()=>CR.map(c=>c.n+' '+c.d+' วัน ได้ราว '+c.y+' กิโลกรัม กิโลกรัมละ '+c.p+' บาท');
 /* ---------- ที่ตั้ง ---------- */
 /* รอบ 259: จุดของสวนทุกแห่ง (จุดของย่านรื่นรมย์อยู่ในรายการจุดของ worldSystem.js ย่านอื่นอยู่ในรายการของตัวสร้างเมือง) เขตที่ยืนอยู่ดูจากตำแหน่งจริงทุกครั้ง */
 const FNPC={mwfpl:1,mwftp:1,mwfsg:1,mwfag:1,mwfby:1};
 const FPT=(()=>{try{return DS.PTL.concat(W1.PT||[]).filter(w=>!!w&&!!FNPC[w.npc])}catch(e){return []}})();
 const zid=()=>{try{const z=MW.zone(S.x,S.y);return z&&z.id?z.id:''}catch(e){return ''}};
 /* รอบ 373: เขตเดียวมีได้หลายสวน สวนที่ยืนอยู่คือสวนที่กรอบ แผงเมล็ดพันธุ์ หรือแผงรับซื้ออยู่ใกล้สุด (กฎเหล็กข้อ 51) */
 const gDst=(d,x,y)=>{const g=d.F.G,l=x-d.X0,t=y-d.Y0;return Math.min(Math.max(g[0]-l,0,l-g[2],g[1]-t,t-g[3]),Math.hypot(l-d.F.AG[0],t-d.F.AG[1]),Math.hypot(l-d.F.BY[0],t-d.F.BY[1]))};
 const gHere=()=>{try{if(!MW.inMw)return null;const id=zid(),L=gds().filter(d=>d.z===id);return L.length<2?L[0]||null:L.reduce((a,d)=>gDst(d,S.x,S.y)<gDst(a,S.x,S.y)?d:a)}catch(e){return null}};
 const gOfS=k=>gBy(Math.floor(k/NP));
 const pts=()=>{if(!XG.size)return FPT;let L=FPT;XG.forEach(d=>{L=L.concat(d.pts)});return L};
 const SW=()=>{const d=gHere();return d?d.sw:'ข้างทางเข้าสวนผักชุมชน หรือในตลาดเจ้าพรหมบนเกาะเมืองอยุธยา'};
 const ptOf=(npc,sk)=>pts().find(q=>q.npc===npc&&(sk==null||q.sk===sk))||null;
 const near=npc=>{const d=gHere();if(!d)return null;let b=null,bd=1e9;pts().forEach(q=>{if(q.npc!==npc||q.z!==d.z)return;const m=Math.hypot(S.x-q.x,S.y-q.y);if(m<bd){bd=m;b=q}});return b};
 const at=(w,r)=>{try{if(!w||!MW.inMw||zid()!==w.z)return false;return Math.hypot(S.x-w.x,S.y-w.y)<=(r||2.6)}catch(e){return false}};
 const walkAny=w=>{try{if(w.z===W1.ZID){const l=w.x-W1.X0,t=w.y-W1.Y0;return l>=0&&t>=0&&l<W1.N&&t<W1.N&&!!W1.WK[W1.G[t*W1.N+l]]}return DS.walkAt(w.x,w.y)}catch(e){return false}};
 const MWS={fgpl:()=>ptOf('mwfpl',FL.ms),fgcl:()=>ptOf('mwfpl',FL.ms),fgag:()=>near('mwfag'),fgby:()=>near('mwfby')};/* รอบ 266 (ด่าน t_farm257 ค12 และ t_farm259 ข8 จับได้): รายการอ่านของสวนผัก (fgread) ต้องปิดเองเมื่อเดินห่างเหมือนเมนูเดิม */MWS.fgread=()=>{let p=null;for(const k of ['fgpl','fgag','fgby']){const q=MWS[k]();if(q){if(at(q,5))return q;p=p||q}}return p};
 const menuNear=()=>{try{const f=MWS[mn.mw];return !f||at(f(),5)}catch(e){return true}};
 const sndNeed=()=>{try{const d=gHere();if(!d)return [];const g=d.F.G,X=S.x-d.X0,Y=S.y-d.Y0,o=[];
   if(X>=g[0]-25&&X<=g[2]+25&&Y>=g[1]-25&&Y<=g[3]+25)o.push('mwwater','mwtapf','mwsack','mwbag','mwmkcut','mwleaf');
   if(Math.hypot(X-d.F.AG[0],Y-d.F.AG[1])<=35||Math.hypot(X-d.F.BY[0],Y-d.F.BY[1])<=35)o.push('mwbag','mwsack','mwbill','mwcoin');return o}catch(e){return []}};
 /* ---------- ธุรกรรม: ทุกอย่างผ่าน ST.tx ทำไม่สำเร็จ = เหมือนไม่เคยกด ---------- */
 const bagRoom=(st,bg,id,add,mx)=>{const M=MKS(),KM=st.kmax(),have=bg[id]|0;if(have+add>mx)return 'max';if(!(id in bg)&&Object.keys(bg).length>=KM)return 'kinds';return ''};
 const take=(d,id,n)=>{const q=(d.bag[id]|0)-n;if(q<0)return false;if(q===0)delete d.bag[id];else d.bag[id]=q;return true};
 const plant=(k,i)=>{try{const c=CR[i],st=ST(),now=srv();if(!c||!st||!(k>=0&&k<NA)||!gOfS(k))return false;if(!at(ptOf('mwfpl',k))){FL.deny++;tell('ต้องยืนที่แปลงที่ '+(k%NP+1),1);return false}
   if(plot(k,now)){FL.deny++;tell('แปลงที่ '+(k%NP+1)+' มีผักอยู่แล้ว',1);return false}if((bagOf()[c.s]|0)<1){FL.deny++;tell('ไม่มีเมล็ด'+c.n+' ซื้อที่'+AG.n,1);return false}
   if(!st.tx(d=>{st.why('mfpl,'+c.s);if(!take(d,c.s,1))return false;if((d['fp'+k]|0)!==0)return false;d['fp'+k]=pk(i,0,0);d['ft'+k]=now;d['fw'+k]=0},true)){tell('หยอดเมล็ดไม่สำเร็จ เมล็ดยังอยู่ในกระเป๋า ลองใหม่อีกครั้ง',1);return false}
   FL.pl++;FL.lk=Date.now()+1300;fx('mwbag',0);
   tell('หยอดเมล็ด'+c.n+'แล้ว อีก '+c.d+' วันเก็บได้'+(hasCan()?'':' ยังไม่มีบัวรดน้ำ'),1);return true}catch(e){bad('หยอดเมล็ด',e);return false}};
 const water=k=>{try{const st=ST(),now=srv(),p=plot(k,now);if(!st||!p)return false;if(!at(ptOf('mwfpl',k))){FL.deny++;tell('ต้องยืนที่แปลงที่ '+(k%NP+1),1);return false}
   if(p.ready){FL.deny++;tell(p.c.n+'โตแล้ว เก็บได้เลย',1);return false}
   if(p.g){FL.deny++;tell('ใส่ปุ๋ยทองแล้ว ไม่ต้องรดน้ำ',1);return false}
   if(p.moist>0){FL.deny++;tell('ดินยังชุ่ม รดได้ในอีก '+dTxt(p.moist),1);return false}
   if(!hasCan()){FL.deny++;tell('ไม่มีบัวรดน้ำ ซื้อที่'+AG.n,1);return false}
   if(num('fcn')<1){FL.deny++;tell('บัวว่างแล้ว เติมที่ก๊อกน้ำ',1);return false}
   if(!st.tx(d=>{if(!((d.fcn|0)>=1)||(d.bag[CAN.id]|0)<1)return false;const v=d['fp'+k]|0,c=cOf(v);if(!c)return false;d.fcn-=1;d['fp'+k]=pk(c.i,fOf(v),Math.min(Math.max(wOf(v),p.w)+1,needOf(c)),gOf(v));d['fw'+k]=now})){tell('รดน้ำไม่สำเร็จ ลองใหม่อีกครั้ง',1);return false}
   FL.wt++;FL.lk=Date.now()+1300;fx('mwwater',0);const q=plot(k,now);
   tell('รดน้ำแล้ว '+(q?q.w:p.w+1)+' จาก '+p.need+' ครั้ง น้ำเหลือรดได้ '+num('fcn')+' แปลง',1);return true}catch(e){bad('รดน้ำ',e);return false}};
 const fert=(k,b)=>{try{const z=FZ.find(q=>q.b===b),st=ST(),now=srv(),p=plot(k,now);if(!z||!st||!p)return false;if(!at(ptOf('mwfpl',k))){FL.deny++;tell('ต้องยืนที่แปลงที่ '+(k%NP+1),1);return false}
   if(p.ready){FL.deny++;tell(p.c.n+'โตแล้ว เก็บได้เลย',1);return false}if(p.f&b){FL.deny++;tell('ใส่'+z.n+'ไปแล้ว',1);return false}
   if((bagOf()[z.id]|0)<1){FL.deny++;tell('ไม่มี'+z.n+' ซื้อที่'+AG.n,1);return false}
   if(!st.tx(d=>{const v=d['fp'+k]|0,c=cOf(v);if(!c||(fOf(v)&b))return false;st.why('mfpl,'+z.id);if(!take(d,z.id,1))return false;d['fp'+k]=pk(c.i,fOf(v)|b,wOf(v),gOf(v))},true)){tell('ใส่ปุ๋ยไม่สำเร็จ ปุ๋ยยังอยู่ในกระเป๋า ลองใหม่อีกครั้ง',1);return false}
   FL.fz++;FL.lk=Date.now()+1200;fx('mwsack',0);const q=plot(k,now);
   tell('ใส่'+z.n+'แล้ว ได้ราว '+(q?q.yld:p.yld)+' กิโลกรัม',1);return true}catch(e){bad('ใส่ปุ๋ย',e);return false}};
 const harvest=k=>{try{const st=ST(),now=srv(),p=plot(k,now);if(!st||!p)return false;if(!at(ptOf('mwfpl',k))){FL.deny++;tell('ต้องยืนที่แปลงที่ '+(k%NP+1),1);return false}
   if(!p.ready){FL.deny++;tell('ยังไม่โต อีก '+dTxt(p.left),1);return false}
   const bg=bagOf(),mx=st.mxOf(p.c.o),why=bagRoom(st,bg,p.c.o,p.yld,mx);if(why){FL.deny++;tell(why==='max'?'ถือ'+p.c.n+'ได้ไม่เกิน '+mx+' กิโลกรัม':'กระเป๋าเต็ม',1);return false}
   const n=p.yld;if(!st.tx(d=>{const v=d['fp'+k]|0,c=cOf(v);if(!c||c.i!==p.c.i)return false;if(gOf(v))st.why('mfh2,'+c.o);else st.why('mfhv,'+c.o);d.bag[c.o]=(d.bag[c.o]|0)+n;d['fp'+k]=0;d['ft'+k]=0;d['fw'+k]=0;d.fhv=Math.min(1e9,(d.fhv|0)+1);d.fkg=Math.min(1e9,(d.fkg|0)+n)},true)){tell('เก็บไม่สำเร็จ ผักยังอยู่',1);return false}
   FL.hv++;FL.lk=Date.now()+1600;fx('mwmkcut',0);fx('mwbag',.9);
   tell('เก็บ'+p.c.n+'ได้ '+n+' กิโลกรัม',1);return true}catch(e){bad('เก็บผลผลิต',e);return false}};
 /* รอบ 294 ปุ๋ยทองจากร้านหยก: ใส่ครั้งเดียวทุกแปลงของสวนที่ยืนอยู่ เวลาที่เหลือลดครึ่งหนึ่ง (เลื่อนเวลาหยอดเมล็ดเข้ามา) ไม่ต้องรดน้ำอีก และได้ผลสองเท่า */
 const goldL=k=>{const g0=Math.floor(k/NP)*NP,now=srv(),L=[];for(let j=g0;j<g0+NP;j++){const p=plot(j,now);if(p&&!p.ready&&!p.g)L.push(j)}return L};
 const gold=k=>{try{const st=ST(),now=srv(),L=st?goldL(k):[],D=DAYR();if(!st||!(HOOK.jd&&HOOK.jd.cnt('cgrow')>0))return false;if(!at(ptOf('mwfpl',k))){FL.deny++;tell('ต้องยืนที่แปลงที่ '+(k%NP+1),1);return false}
   if(!L.length){FL.deny++;tell('ไม่มีแปลงที่ใส่ปุ๋ยทองได้ ยังไม่เสียปุ๋ย',1);return false}
   const t9=L.map(j=>Math.max(1,Math.round(num('ft'+j)-plot(j,now).left*D/2)));
   if(!st.tx(d=>{L.forEach((j,i)=>{const v=d['fp'+j]|0,c=cOf(v);d['fp'+j]=pk(c.i,fOf(v),wOf(v),1);d['ft'+j]=t9[i]})},true)){tell('ใส่ปุ๋ยไม่สำเร็จ ยังไม่เสียปุ๋ย',1);return false}
   HOOK.jd.take('cgrow');FL.gd=(FL.gd|0)+1;FL.lk=Date.now()+1200;fx('mwsack',0);if(HOOK.jd.fx)HOOK.jd.fx('pcgd');
   tell('ใส่ปุ๋ยทองแล้ว '+L.length+' แปลง เหลือปุ๋ย '+HOOK.jd.cnt('cgrow'),1);return true}catch(e){bad('ใส่ปุ๋ยทอง',e);return false}};
 const clear=k=>{try{const st=ST(),now=srv(),p=plot(k,now);if(!st||!p)return false;if(!at(ptOf('mwfpl',k))){FL.deny++;tell('ต้องยืนที่แปลงที่ '+(k%NP+1),1);return false}
   if(!st.tx(d=>{if(!cOf(d['fp'+k]|0))return false;d['fp'+k]=0;d['ft'+k]=0;d['fw'+k]=0},true)){tell('ถอนไม่สำเร็จ ผักยังอยู่ในแปลง',1);return false}
   FL.cl++;FL.lk=Date.now()+1000;fx('mwleaf',0);tell('ถอน'+p.c.n+'ทิ้งแล้ว',1);return true}catch(e){bad('ถอนผัก',e);return false}};
 const fill=()=>{try{const st=ST();if(!st)return false;if(!at(near('mwftp'))){FL.deny++;tell('ต้องยืนที่ก๊อกน้ำ',1);return false}
   if(!hasCan()){FL.deny++;tell('ไม่มีบัวรดน้ำ ซื้อที่'+AG.n,1);return false}
   if(num('fcn')>=CAN.cap){FL.deny++;tell('บัวรดน้ำเต็มอยู่แล้ว รดได้ '+CAN.cap+' แปลง',1);return false}
   if(!st.tx(d=>{if((d.bag[CAN.id]|0)<1)return false;d.fcn=CAN.cap})){tell('เติมน้ำไม่สำเร็จ ลองใหม่อีกครั้ง',1);return false}
   FL.fill++;FL.lk=Date.now()+1500;fx('mwtapf',0);tell('เติมน้ำเต็มบัวแล้ว',1);return true}catch(e){bad('เติมน้ำ',e);return false}};
 /* ---------- แผงเมล็ดพันธุ์และแผงรับซื้อ (เกาะเมืองอยู่ในตลาดเจ้าพรหม สวนอื่นอยู่ข้างทางเข้าสวน รอบ 259) เวลาเปิดปิดตามนาฬิกาของโลกปัจจุบัน ใช้ตัวอ่านเวลาเดียวกับตลาดนัด ---------- */
 const isOpen=s=>{try{const M=MKS();return !M||!M.tNow||M.isOpen(s,M.tNow())}catch(e){return true}};
 const shutTxt=s=>{try{const M=MKS(),p=M.tNow();return s.n+'ยังไม่เปิด '+M.hrTxt(s)}catch(e){return s.n+'ยังไม่เปิด'}};
 const AGL=()=>CR.map(c=>({id:c.s,bn:'เมล็ดพันธุ์'+c.n+' 1 ซอง',t:'เมล็ด'+c.n+' '+SEEDP+' บาท หยอดได้ '+PKT+' แปลง โตใน '+c.d+' วัน',p:SEEDP,add:PKT,snd:'mwbag'}))
  .concat(FZ.map(z=>({id:z.id,bn:z.n+' 1 ถุง',t:z.n+' '+z.p+' บาท ใส่ได้ '+z.u+' แปลง ได้ผลเพิ่มร้อยละ '+z.pc,p:z.p,add:z.u,snd:'mwsack'})))
  .concat([{id:CAN.id,bn:CAN.n+' 1 ใบ',t:CAN.n+' '+CAN.p+' บาท รดได้ '+CAN.cap+' แปลง',p:CAN.p,add:1,snd:'mwbag'}]);
 const buy=id=>{try{const x=AGL().find(q=>q.id===id),st=ST(),E=EC(),mx=st&&ITEMS()[id]?st.mxOf(id):0;if(!x||!st||!E||!mx)return false;
   if(!at(near('mwfag'))){FL.deny++;tell('ต้องยืนที่'+AG.n,1);return false}
   if(!isOpen(AG)){FL.deny++;shut();tell(shutTxt(AG),1);return false}
   const now=Date.now();if(now<FL.lk){tell(AG.who+'กำลังหยิบของให้ รอสักครู่',1);return false}
   const bg=bagOf(),name=ITEMS()[id].n;if(id===CAN.id&&(bg[id]|0)>=1){FL.deny++;tell('มี'+CAN.n+'อยู่แล้ว',1);return false}
   const why=bagRoom(st,bg,id,x.add,mx);if(why){FL.deny++;tell(why==='max'?'ถือ'+name+'ได้ไม่เกิน '+mx+' '+ITEMS()[id].u:'กระเป๋าเต็ม',1);return false}
   const cash=E.cash();if(cash===null||cash<x.p){FL.deny++;tell('เงินสดไม่พอ ขาดอีก '+(x.p-(cash||0))+' บาท',1);return false}
   if(!st.tx(d=>{if(!(d.cash>=x.p))return false;st.why('mfb,'+id);d.cash-=x.p;d.bag[id]=(d.bag[id]|0)+x.add},true)){tell('ซื้อไม่สำเร็จ ยังไม่เสียเงิน',1);return false}
   FL.buy++;let t=0;try{const A9=AUS();t=A9&&A9.cash?+A9.cash(x.p,0)||0:0}catch(e){}fx(x.snd,t+.2);FL.lk=now+Math.min(3900,Math.round(t*1000)+900);
   tell('ซื้อ'+x.bn+' จ่าย '+x.p+' บาท'+(id===CAN.id?' เติมน้ำที่ก๊อกน้ำก่อนใช้':''),1);return true}catch(e){bad('ซื้อของที่แผงเมล็ดพันธุ์',e);return false}};
 /* ใบสั่งซื้อประจำวัน: สุ่มจากวันที่ของนาฬิกาโลกปัจจุบัน ทุกคนเห็นใบเดียวกันในวันเดียวกัน ส่งแล้วจดในบิต fom ของวัน fod */
 const dayKey=()=>{try{const p=MW.sys.time.parts();if(p&&p.y>2000&&p.mo>=1&&p.d>=1)return p.y*10000+p.mo*100+p.d}catch(e){}return 0};
 const rng=seed=>{let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}};
 const orders=day=>{const r=rng((day|0)*7919+257),L=[],used=[];for(let n=0;n<3;n++){let i=Math.floor(r()*CR.length);while(used.includes(i))i=(i+1)%CR.length;used.push(i);const c=CR[i];L.push({n,c,q:2+Math.floor(r()*4),sh:SHOPS[Math.floor(r()*SHOPS.length)],pp:Math.ceil(c.p*(100+OPCT)/100)})}return L};
 const doneMask=day=>num('fod')===day?(num('fom')&7):0;
 const oLine=(o,done,have)=>'ใบที่ '+(o.n+1)+' '+o.c.n+' '+o.q+' กิโลกรัม ได้ '+(o.q*o.pp)+' บาท'+(done?' ส่งแล้ว':' มี '+have+' กิโลกรัม');
 const deliver=n=>{try{const st=ST(),day=dayKey();if(!st||!day)return false;const o=orders(day)[n];if(!o)return false;
   if(!at(near('mwfby'))){FL.deny++;tell('ต้องยืนที่'+BY.n,1);return false}if(!isOpen(BY)){FL.deny++;shut();tell(shutTxt(BY),1);return false}
   if(locked())return false;if(doneMask(day)&(1<<n)){FL.deny++;tell('ใบนี้ส่งแล้ว ใบใหม่มาพรุ่งนี้',1);return false}
   const have=bagOf()[o.c.o]|0;if(have<o.q){FL.deny++;tell('ขาด'+o.c.n+'อีก '+(o.q-have)+' กิโลกรัม',1);return false}
   const pay=o.q*o.pp;if(!st.tx(d=>{const m=(d.fod===day?(d.fom|0):0);if(m&(1<<n))return false;if(!take(d,o.c.o,o.q))return false;st.why('mfo,'+o.c.o+','+o.q+','+o.pp+','+day+','+n);d.cash+=pay;d.fod=day;d.fom=m|(1<<n);d.fen=Math.min(1e12,(d.fen|0)+pay)},true)){tell('ส่งไม่สำเร็จ ผักยังอยู่',1);return false}
   FL.ord++;let t=0;try{const A9=AUS();fx('mwbag',0);t=A9&&A9.cash?+A9.cash(pay,.6)||0:0}catch(e){}FL.lk=Date.now()+Math.min(3900,Math.round(t*1000)+1200);shut();
   tell('ส่ง'+o.c.n+'แล้ว ได้ '+pay+' บาท',1);return true}catch(e){bad('ส่งใบสั่งซื้อ',e);return false}};
 const sellL=()=>{const bg=bagOf();return CR.filter(c=>(bg[c.o]|0)>0).map(c=>({c,q:bg[c.o]|0,v:(bg[c.o]|0)*c.p}))};
 const sell=i=>{try{const st=ST();if(!st)return false;if(!at(near('mwfby'))){FL.deny++;tell('ต้องยืนที่'+BY.n,1);return false}if(!isOpen(BY)){FL.deny++;shut();tell(shutTxt(BY),1);return false}
   if(locked())return false;const L=sellL().filter(x=>i<0||x.c.i===i);if(!L.length){FL.deny++;tell('ไม่มีผักให้ขาย',1);return false}
   const pay=L.reduce((a,x)=>a+x.v,0),kg=L.reduce((a,x)=>a+x.q,0);
   if(!st.tx(d=>{for(const x of L){if((d.bag[x.c.o]|0)!==x.q)return false;delete d.bag[x.c.o]}st.why('mfs,'+L.map(x=>x.c.o+'-'+x.q).join('.'));d.cash+=pay;d.fen=Math.min(1e12,(d.fen|0)+pay)},true)){tell('ขายไม่สำเร็จ ผักยังอยู่',1);return false}
   FL.sell++;let t=0;try{const A9=AUS();fx('mwbag',0);t=A9&&A9.cash?+A9.cash(pay,.6)||0:0}catch(e){}FL.lk=Date.now()+Math.min(3900,Math.round(t*1000)+1200);shut();
   tell('ขายผัก '+kg+' กิโลกรัม ได้ '+pay+' บาท',1);return true}catch(e){bad('ขายผัก',e);return false}};
 /* ---------- เมนู ---------- */
 const plotM=w=>{try{const k=w?w.sk:-1;if(!(k>=0&&k<NA)||!gOfS(k))return;const b=busy();if(b)return tell(b,1);if(!ST())return tell('สวนผักยังใช้ไม่ได้ตอนนี้',1);
   const now=srv(),p=plot(k,now),bg=bagOf(),it=[];FL.ms=k;
   if(!p){CR.forEach(c=>{const n=bg[c.s]|0;if(n>0)it.push({t:'หยอดเมล็ด'+c.n+' โตใน '+c.d+' วัน เหลือ '+n+' แปลง',a:'pl',i:c.i})});
    if(!it.length)it.push({t:'ไม่มีเมล็ดพันธุ์ ซื้อที่'+AG.n,a:'no'})}
   else{if(p.ready)it.push({t:'เก็บ'+p.c.n+' '+p.yld+' กิโลกรัม',a:'hv'});
    else{const gn=HOOK.jd?HOOK.jd.cnt('cgrow'):0;if(gn>0&&!p.g)it.push({t:'ใส่ปุ๋ยทองทุกแปลงในสวนนี้ มี '+gn,a:'gd'});if(!p.g)it.push({t:p.moist>0?'ดินยังชุ่ม รดได้ในอีก '+dTxt(p.moist):'รดน้ำ '+canTxt(),a:'wt'});FZ.forEach(z=>{if(!(p.f&z.b))it.push({t:'ใส่'+z.n+' มี '+(bg[z.id]|0)+' แปลง',a:'fz',b:z.b})})}
    it.push({t:'ถอนทิ้ง',a:'cl'})}
   it.push({t:'ทุกแปลงของคุณ',a:'all'},{t:'วิธีปลูกผัก',a:'how'},{t:'ปิดเมนู',a:'x'});
   menu(p?pLine(k,now):'แปลงที่ '+(k%NP+1)+' ว่าง',it,{mw:'fgpl',ent:x=>{if(!x)return;
    if(x.a==='x'){shut();return tell('ปิดเมนู',1)}if(x.a==='all')return MW.read('แปลงของคุณ',allL(Math.floor(k/NP)),'fgread',()=>plotM(w));if(x.a==='how')return MW.read('วิธีปลูกผัก',howL(),'fgread',()=>plotM(w));if(x.a==='no')return tell(x.t,1);
    if(locked())return;if(x.a==='cl')return clearM(k);shut();if(x.a==='pl')return plant(k,x.i);if(x.a==='gd')return gold(k);if(x.a==='wt')return water(k);if(x.a==='fz')return fert(k,x.b);if(x.a==='hv')return harvest(k)}})}catch(e){bad('เมนูแปลงผัก',e)}};
 const clearM=k=>{try{const p=plot(k,srv());if(!p)return;menu('ถอน'+p.c.n+'ทิ้ง',[{t:'ยกเลิก',a:'n'},{t:'ยืนยัน ถอนทิ้ง ไม่ได้อะไรคืน',a:'y'}],
   {mw:'fgcl',ent:x=>{if(!x)return;shut();if(x.a==='y')return clear(k);tell('ยกเลิก',1)}})}catch(e){bad('เมนูยืนยันถอนผัก',e)}};
 const tapM=()=>{const b=busy();if(b)return tell(b,1);if(locked())return;fill()};
 const signM=()=>{try{const d=gHere();menu('ป้าย'+(d?d.n:'สวนผักชุมชน'),howL().concat(CTXT()).map(t=>({t})).concat([{t:'ปิดเมนู',a:'x'}]),{mw:'fgsg',ent:x=>{if(!x)return;if(x.a==='x'){shut();return tell('ปิดเมนู',1)}tell(x.t,1)}})}catch(e){bad('ป้ายสวนผัก',e)}};
 const agM=()=>{try{const b=busy();if(b)return tell(b,1);if(!isOpen(AG)){FL.deny++;return tell(shutTxt(AG),1)}
   menu(AG.n,AGL().map(x=>({t:x.t,id:x.id})).concat([{t:'วิธีปลูกผัก',a:'how'},{t:'ปิดเมนู',a:'x'}]),{mw:'fgag',ent:x=>{if(!x)return;
    if(x.a==='x'){shut();return tell('ปิดเมนู',1)}if(x.a==='how')return MW.read('วิธีปลูกผัก',howL(),'fgread',agM);buy(x.id)}})}catch(e){bad('เมนูแผงเมล็ดพันธุ์',e)}};
 const byM=()=>{try{const b=busy();if(b)return tell(b,1);if(!isOpen(BY)){FL.deny++;return tell(shutTxt(BY),1)}
   const day=dayKey(),m=doneMask(day),bg=bagOf(),it=[];if(day)orders(day).forEach(o=>it.push({t:oLine(o,m&(1<<o.n),bg[o.c.o]|0),a:'or',n:o.n}));
   const L=sellL();L.forEach(x=>it.push({t:'ขาย'+x.c.n+' '+x.q+' กิโลกรัม ได้ '+x.v+' บาท',a:'s',i:x.c.i}));
   if(L.length>1)it.push({t:'ขายผักทั้งหมด ได้ '+L.reduce((a,x)=>a+x.v,0)+' บาท',a:'s',i:-1});if(!L.length)it.push({t:'ไม่มีผักให้ขาย',a:'no'});
   it.push({t:'ราคารับซื้อ',a:'pr'},{t:'ปิดเมนู',a:'x'});
   menu(BY.n,it,{mw:'fgby',ent:x=>{if(!x)return;
    if(x.a==='x'){shut();return tell('ปิดเมนู',1)}if(x.a==='pr')return MW.read('ราคารับซื้อ',CR.map(c=>c.n+' กิโลกรัมละ '+c.p+' บาท').concat(['ใบสั่งซื้อได้เพิ่มร้อยละ '+OPCT]),'fgread',byM);if(x.a==='no')return tell(x.t,1);
    if(x.a==='or')return deliver(x.n);if(x.a==='s')return sell(x.i)}})}catch(e){bad('เมนูแผงรับซื้อผัก',e)}};
 const mTick=()=>{try{if(mode==='menu'&&!!mn&&!!MWS[mn.mw]&&!menuNear()){FL.x++;shut();tell('เดินห่างแล้ว ปิดเมนู',1)}}catch(e){bad('ปิดเมนูของสวนผัก',e)}};
 /* ---------- ข่าว F5 และคู่มือ U ---------- */
 const H257='รอบ 257: สวนผักชุมชนบนเกาะเมืองอยุธยา ปลูกผักเองแล้วขายได้';
 const NB257=['สวนผักชุมชนให้เช่าเปิดแล้ว อยู่ฝั่งใต้ของถนนโรจนะบนเกาะเมืองอยุธยา ทุกคนได้แปลงผักของตัวเอง 10 แปลง ไม่เสียค่าเช่า','ผักให้เลือกปลูก 9 ชนิด '+CR.map(c=>c.n+' '+c.d+' วัน').join(' '),
  'ซื้อเมล็ดพันธุ์ ปุ๋ยสองชนิด และบัวรดน้ำได้ที่'+AG.n+'ในตลาดเจ้าพรหม เปิด '+AG.o+' ถึง '+AG.c+' นาฬิกา','เติมน้ำใส่บัวที่ก๊อกน้ำในสวน รดน้ำครบได้ผลผลิตเต็ม ใส่ปุ๋ยได้ผลผลิตเพิ่ม ผักในสวนนี้ไม่ตาย',
  BY.n+'ในตลาดเจ้าพรหมรับซื้อผักทุกชนิด เปิด '+BY.o+' ถึง '+BY.c+' นาฬิกา มีใบสั่งซื้อจากร้านอาหารวันละ 3 ใบ จ่ายเพิ่มร้อยละ '+OPCT,'กด Tab หาแปลงผัก ก๊อกน้ำ ป้าย และแผง แล้วกด Enter','ประกาศโดย รักษ์ขนม'];
 /* รอบ 259: ข่าวของรอบ 259 อยู่เหนือข่าวรอบ 257 คู่มือ U ใช้หัวข้อเดิมของรอบ 257 (เปลี่ยนชื่อเป็นสวนผักชุมชนทุกย่าน เนื้อหามาจาก HOW ที่มีที่ตั้งครบทุกแห่ง) */
 const H259='รอบ 259: สวนผักชุมชนมีครบทุกย่านแล้ว 4 แห่ง';
 const NB259=['สวนผักชุมชนเปิดเพิ่มอีก 3 แห่ง รวมเป็น 4 แห่ง ครบทุกย่านของโลกปัจจุบัน'].concat(GDN.slice(1).map(d=>d.n+' อยู่'+d.loc),['ทุกคนได้แปลงผักของตัวเองแห่งละ '+NP+' แปลง รวม '+NS+' แปลง ผักของแต่ละแห่งแยกกัน',
  'สวนใหม่ทุกแห่งมีก๊อกน้ำ ป้าย '+AG.n+' และ'+BY.n+'อยู่ข้างทางเข้าสวน ส่วนสวนบนเกาะเมืองอยุธยา แผงยังอยู่ในตลาดเจ้าพรหมเหมือนเดิม','ใบสั่งซื้อประจำวันวันละ 3 ใบใช้ร่วมกันทุกสวน ส่งที่แผงรับซื้อแห่งไหนก็ได้','ประกาศโดย รักษ์ขนม']);
 const TT257='สวนผักชุมชนทุกย่าน รอบ 257 และ 259',GD257=HOW.concat([...CTXT(),'ใบสั่งซื้อประจำวัน: '+BY.n+'มีใบสั่งซื้อจากร้านอาหารวันละ 3 ใบ ส่งครบตามจำนวนได้เงินเพิ่มร้อยละ '+OPCT+' ใบชุดใหม่มาทุกวันตามนาฬิกาของโลกปัจจุบัน']);
 const oldR=(n,r)=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<r};
 const NWS=[[257,H257,NB257],[259,H259,NB259]];/* รอบ 259: ตัววางข่าวเดิมของรอบ 257 รับเลขรอบเป็นพารามิเตอร์ ใช้ร่วมกันสองรอบ */
 const nPut1=(r,h,b)=>{const gd='r'+r,o=NEWS.find(n=>n&&n.gd===gd),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(oldR(n,r)||!/^r[2-9]\d\d/.test(String(n.gd||'')))?n.id:0));
  if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-20',c:[C_MAP,C_ITEM],gd,h,b:b.slice()});return 1};
 const nPut=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r243'))return 0;return NWS.reduce((f,a)=>f+nPut1(a[0],a[1],a[2]),0)}catch(e){bad('ข่าวรอบ 257 และ 259',e);return 0}};
 const newsOk1=r=>{const n=NEWS.find(x=>x&&x.gd==='r'+r);return !!n&&!NEWS.some(x=>x&&x!==n&&(oldR(x,r)||!/^r[2-9]\d\d/.test(String(x.gd||'')))&&Number.isFinite(x.id)&&x.id>=n.id)};
 const newsOk=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;return NWS.every(a=>newsOk1(a[0]))};
 const gOpen=()=>{try{menu('คู่มือ '+TT257,GD257.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'fgguide',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}say(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 257',e)}};
 const gPut=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r257!==gOpen){G0.r257=gOpen;f++}if(G0.r259!==gOpen){G0.r259=gOpen;f++}/* รอบ 259: ข่าวทุกข่าวต้องมีคู่มือละเอียดตามรหัส gd (B259-01) */}catch(e){}
  try{const GX=window.__GDX;if(Array.isArray(GX)){const e=GX.find(x=>x&&x[0]===TT257);if(!e){GX.push([TT257,GD257.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD257.length){e[1]=GD257.slice();f++}}}catch(e){}return f};
 /* ---------- จุดที่กด Enter ได้ ตัวตรวจ และตัวซ่อม ---------- */
 const HND={mwfpl:plotM,mwftp:tapM,mwfsg:signM,mwfag:agM,mwfby:byM};
 const DO={mwfpl:'ดูแลแปลงผักของคุณ',mwftp:'เติมน้ำใส่บัวรดน้ำ',mwfsg:'ฟังป้ายสวนผักชุมชน',mwfag:'ซื้อเมล็ดพันธุ์ ปุ๋ย และบัวรดน้ำ',mwfby:'ขายผักและส่งของตามใบสั่งซื้อ'};
 const plotsOk=()=>{try{const s=ST();if(!s)return true;const now=srv()+120000;for(let k=0;k<NA;k++){const v=num('fp'+k),t=num('ft'+k),w=num('fw'+k);
   if(v===0){if(t!==0||w!==0)return false;continue}const c=cOf(v);if(!c||(v&15)>CR.length||wOf(v)>needOf(c))return false;if(!(t>1e12&&t<=now))return false;if(w!==0&&!(w>=t&&w<=now))return false}
   const cn=num('fcn');if(cn<0||cn>CAN.cap||(cn>0&&!hasCan()))return false;return true}catch(e){return false}};
 /* ซ่อม: ชนิดผักเสียล้างแปลงนั้น / เวลาหยอดเมล็ดล้ำอนาคตเริ่มนับจากตอนนี้ (ไม่ล้างผักของผู้เล่น) / เวลารดน้ำเสียนับเป็นยังไม่รด / น้ำในบัวเกินหรือไม่มีบัว ปรับให้ถูก */
 const fixPlots=()=>{try{const s=ST();if(!s)return;const now=srv();s.tx(d=>{for(let k=0;k<NA;k++){const v=d['fp'+k]|0,c=cOf(v);
    if(v===0||!c||(v&15)>CR.length){d['fp'+k]=0;d['ft'+k]=0;d['fw'+k]=0;continue}if(wOf(v)>needOf(c))d['fp'+k]=pk(c.i,fOf(v),needOf(c));
    if(!(d['ft'+k]>1e12&&d['ft'+k]<=now+120000))d['ft'+k]=now;const w=d['fw'+k];if(w!==0&&!(w>=d['ft'+k]&&w<=now+120000))d['fw'+k]=0}
   if(!((d.bag||{})[CAN.id]>0))d.fcn=0;else d.fcn=Math.max(0,Math.min(CAN.cap,d.fcn|0))},true)}catch(e){bad('ซ่อมข้อมูลแปลงผัก',e)}};
 /* ---------- รอบ 373 สวนที่สร้างเพิ่ม (src/game/maker-build.js เรียกตอนวางและถอน) o = {id,g9,n,z,loc} b แปลงที่วาง (brAdd ของตัวสร้างเมือง) L จุดของแปลงนั้น ---------- */
 const xAdd=(o,b,L)=>{const g=NG+o.g9;if(!(o.g9>=0&&o.g9<NX)||XG.has(g))return false;const F1=W1.FARM1,to=(l,t)=>{const w=DS.brW(b,l,t);return [w[0]-b.z.X0,w[1]-b.z.Y0]},G=F1.G,c0=to(G[0],G[1]),c1=to(G[2],G[3]);
  const p=L.filter(w=>!!FNPC[w.npc]);p.forEach(w=>{if(w.npc==='mwfpl')w.sk=g*NP+w.sk%NP});
  XG.set(g,{g,id:o.id,z:o.z,n:o.n,loc:o.loc,sw:'ข้างทางเข้า'+o.n,X0:b.z.X0,Y0:b.z.Y0,pts:p,F:{G:[Math.min(c0[0],c1[0]),Math.min(c0[1],c1[1]),Math.max(c0[0],c1[0]),Math.max(c0[1],c1[1])],P:F1.P.map(q=>to(q[0],q[1])),TAP:to(...F1.TAP),SIGN:to(...F1.SIGN),AG:to(...F1.AG),BY:to(...F1.BY),ok:1,bad:''}});return true};
 const xDel=id=>{for(const [g,d] of XG)if(d.id===id){XG.delete(g);return true}return false};
 /* สวนที่สร้างเพิ่มครบไหม: แปลงครบ 10 เลขช่องไม่ซ้ำ จุดอยู่ในกรอบของตัวเอง เดินได้ และตัวหาสวนจากตำแหน่งได้สวนนั้นเอง */
 const xOk=()=>{const u=new Set();for(const [g,d] of XG){const P=d.pts.filter(w=>w.npc==='mwfpl');if(P.length!==NP||d.pts.length!==NP+4)return d.n+' จุดไม่ครบ';for(const w of d.pts){const l=w.x-d.X0,t=w.y-d.Y0,q=d.F.G;if(l<q[0]||l>q[2]||t<q[1]||t>q[3])return d.n+' มีจุดนอกกรอบสวน';if(!walkAny(w))return d.n+' มีจุดที่เดินไม่ถึง'}for(const w of P){if(Math.floor(w.sk/NP)!==g||u.has(w.sk))return d.n+' เลขแปลงผิด';u.add(w.sk)}}return ''};
 const ALLT=()=>HOW.concat([...CTXT(),H257,TT257,H259],NB257,NB259,GD257,AGL().map(x=>x.t),Object.values(DO),...GDN.map(d=>allL(d.g)),orders(20261220).map(o=>oLine(o,0,0)),orders(20261221).map(o=>oLine(o,1,0)));
 const selfT=()=>{const F=[],T=(c,w)=>{if(!c)F.push(w)};try{
   {const B=GDN.filter(d=>!(d.F.ok===1&&!d.F.bad));T(!B.length,'ผังสวนผักลงไม่ได้ '+B.map(d=>d.n+' '+(d.F.bad||'')).join(' '))}
   const ids=CR.map(c=>c.s).concat(CR.map(c=>c.o),FZ.map(z=>z.id),[CAN.id]);T(new Set(ids).size===ids.length&&ids.length===MINE.length&&ids.every(k=>/^zg[a-z0-9]{2,8}$/.test(k)),'รหัสของสวนผักซ้ำหรือผิดรูป');
   T(FL.pre.length===0,'รหัสของสวนผักชนกับของเดิม '+FL.pre.join(' '));
   try{const G9=MW.sys.goods,M9=MKS();T(!ids.some(k=>!!(G9&&G9.CAT&&G9.CAT[k])||!!(M9&&M9.ITM&&M9.ITM[k])),'รหัสของสวนผักชนกับตารางสินค้าหรือตลาด')}catch(e){F.push('ตรวจรหัสชนไม่ได้')}
   T(CR.length===9&&CR.every(c=>!!c.n&&Number.isInteger(c.d)&&c.d>=20&&c.d<=90&&Number.isInteger(c.y)&&c.y>=1&&c.y<=10&&Number.isInteger(c.p)&&c.p>0&&yOf(c,0,0)>=1&&yOf(c,3,needOf(c))>=c.y),'ตารางผักผิด');
   T(new Set(CR.map(c=>c.n)).size===CR.length&&new Set(CR.map(c=>c.k)).size===CR.length,'ชื่อหรือรหัสผักซ้ำ');
   T(itemsOk(),'ของของสวนผักยังไม่ลงทะเบียนในกระเป๋า');
   const s=STM();T(!!s&&!!s.SCH&&['fcn','fod','fom','fhv','fkg','fen'].concat([...Array(NA)].flatMap((v,k)=>['fp'+k,'ft'+k,'fw'+k])).every(k=>!!s.SCH[k]),'ช่องเซฟของสวนผักไม่อยู่ในทะเบียนสถานะ');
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
 MW.reg('farm',{XG,gds,gBy,xAdd,xDel,xOk,howL,NX,NA,GDN,NG,NS,FPT,FNPC,zid,gHere,gOfS,SW,near,walkAny,H259,NB259,NWS,FL,CR,FZ,CAN,AG,BY,NP,MOIST,PKT,SEEDP,OPCT,ITEMS,MINE,regItems,itemsOk,DAYR,cOf,fOf,wOf,pk,needOf,yOf,plot,stage,pLine,allL,dTxt,canTxt,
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
