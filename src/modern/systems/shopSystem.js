/* ===== รอบ 209 ไฟล์ src/modern/systems/shopSystem.js ร้านสะดวกซื้อรื่นรมย์ (กฎหมวด 31 ส่วนเพิ่มรอบ 209 ข้อ 31.31)
   ร้านเป็นอาคารจริงในกริดของย่าน (ระบบแผนที่ STO) เดินเข้าทางประตูกระจกอัตโนมัติ เปิด 24 ชั่วโมง ในร้านมีเสียงเครื่องปรับอากาศ เสียงเท้าบนพื้นกระเบื้อง
   ซื้อของแบบร้านจริง: หยิบของจากตู้แช่หรือชั้นวางใส่ตะกร้า (ยังไม่เสียเงิน) แล้วไปจ่ายเงินสดที่เคาน์เตอร์ พนักงานสแกนทีละชิ้น ข้าวกล่องพนักงานอุ่นให้ตอนจ่ายเงิน
     เดินออกจากร้านทั้งที่ยังไม่จ่าย ของในตะกร้ากลับคืนร้าน ไม่มีการขโมยของ / ไม่มีบัตรใดๆ จ่ายเงินสดเท่านั้น (กฎของผู้บงการ 16 พ.ย. 2569)
   ราคาเป็นบาท มาจากข้อมูลจริงของร้านสะดวกซื้อในประเทศไทย (ที่มาอยู่ใน PSRC และในเอกสารโปรเจกต์ rules/modern-world-add-r209.md):
     ข้าวกล่องพร้อมทาน กลุ่มราคา 40 ถึง 45 บาท เครื่องดื่ม กลุ่มราคา 15 ถึง 26 บาท ผลไม้ ขนม กลุ่มราคา 20 ถึง 22 บาท (ชุดมื้อของร้านสะดวกซื้อ มีนาคม 2568 ข่าวประชาชาติธุรกิจ)
     บะหมี่ถ้วย ถ้วยละ 14 บาท (ข่าวเปิดตัวสินค้าของผู้ผลิต) น้ำดื่ม 600 มิลลิลิตร ขวดละ 8 บาท (ประมาณจากราคาขายส่งแพ็กละ 21 ถึง 25 บาทหลังปรับราคา มีนาคม 2569 บวกส่วนต่างของร้าน)
   ทุกการกระทำมีเสียงบันทึกจริง และคนรอบตัวได้ยิน (รหัส mwsdoor mwpick mwpay mwhot) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const STM=()=>MW.sys.state&&MW.sys.state.ST,Wd=()=>MW.sys.world,AUS=()=>MW.sys.audio,EC=()=>MW.sys.econ,LF=()=>MW.sys.life;
 const PROD={water:{p:8,c:'cool'},milk:{p:15,c:'cool'},tea:{p:20,c:'cool'},coffee:{p:18,c:'cool'},ojuice:{p:20,c:'cool'},energy:{p:15,c:'cool'},
  rice:{p:45,c:'meal',heat:1,sn:'ข้าวกะเพราไก่ไข่ดาว กล่องแช่เย็น'},friedrice:{p:40,c:'meal',heat:1,sn:'ข้าวผัดหมู กล่องแช่เย็น'},
  bread:{p:20,c:'shelf'},chips:{p:20,c:'shelf'},fruit:{p:20,c:'shelf'},noodle:{p:14,c:'shelf',sn:'บะหมี่กึ่งสำเร็จรูปแบบถ้วย'},
  /* รอบ 215: ราคาประมาณของร้านสะดวกซื้อในไทย (ยังไม่ได้เทียบประกาศราคาทีละชิ้น) */
  pepsic:{p:15,c:'cool'},pepsib:{p:17,c:'cool'},pepsil:{p:30,c:'cool'},salt:{p:18,c:'cool'},cocow:{p:25,c:'cool'},yogd:{p:10,c:'cool'},
  kmk:{p:45,c:'meal',heat:1,sn:'ข้าวมันไก่ กล่องแช่เย็น'},omelet:{p:40,c:'meal',heat:1,sn:'ข้าวไข่เจียวหมูสับ กล่องแช่เย็น'},spag:{p:45,c:'meal',heat:1,sn:'สปาเกตตีซอสมะเขือเทศ กล่องแช่เย็น'},
  salapao:{p:20,c:'shelf'},sandw:{p:30,c:'shelf'},banana:{p:15,c:'shelf'},choco:{p:20,c:'shelf'},cracker:{p:20,c:'shelf'},nuts:{p:20,c:'shelf'},egg:{p:20,c:'shelf'}};
 const PSRC='ราคาสินค้าอ้างอิงร้านสะดวกซื้อในประเทศไทย ข้าวกล่องพร้อมทาน 40 ถึง 45 บาท เครื่องดื่ม 10 ถึง 30 บาท ขนมและผลไม้ 15 ถึง 30 บาท บะหมี่ถ้วย 14 บาท น้ำดื่มขวดเล็ก 8 บาท';
 const CATN={cool:'ตู้แช่เครื่องดื่ม',meal:'ตู้แช่ข้าวกล่องพร้อมทาน',shelf:'ชั้นขนมปัง ขนม ผลไม้ และบะหมี่ถ้วย'};
 /* รอบ 218 (ผู้บงการสั่ง 11 ธ.ค. 2569 "ต้องมีของมาเยอะๆ"): สินค้าและหมวดชุดใหม่มาจากตารางสินค้ากลาง (goodsSystem.js) เติมเข้าตารางราคาและตารางหมวดของร้าน สินค้าเดิม 28 อย่างไม่ถูกแทน
    CAT0 หมวดเดิม 3 หมวด / SUB หมวดย่อยที่ต่อท้ายเมนูของตู้เดิม / PAR หมวดใหม่กลับไปเมนูไหน ['cat' หมวดเดิม] หรือ ['grp' ชนิดจุดที่มีหลายหมวด] */
 const GDS=()=>MW.sys.goods,CAT0=['cool','meal','shelf'],SUB={cool:[],meal:[]},PAR={};
 try{const GD=GDS();if(GD){GD.ORD.forEach(k=>{const c=GD.CAT[k];if(PROD[k])return;const P={p:c.p,c:c.sec};if(c.heat)P.heat=1;if(c.sn)P.sn=c.sn;PROD[k]=P});
   Object.keys(GD.SEC).forEach(s=>{if(!CATN[s])CATN[s]=GD.SEC[s].n});
   Object.keys(GD.AT).forEach(a=>{const L=GD.AT[a];if(a==='mwcool'||a==='mwmeal'){const c=a==='mwcool'?'cool':'meal';L.forEach(s=>{SUB[c].push(s);PAR[s]=['cat',c]})}else if(L.length>1)L.forEach(s=>{PAR[s]=['grp',a]})})}}catch(e){MW.er('shop','รับสินค้าจากตารางสินค้ากลาง',e)}
 const MAXB=15,NOODMS=180000,KMAX=60;/* รอบ 218: กระเป๋าใส่ของได้ไม่เกิน 60 ชนิด (ศูนย์กลางสถานะรับได้ 64 ชนิด เผื่อโทรศัพท์ กระเป๋าสตางค์ และของที่ได้จากทางอื่น) ร้านมีสินค้ากว่า 360 อย่าง ต้องบอกผู้เล่นตอนหยิบ ไม่ใช่ล้มตอนจ่ายเงิน */
 const B={it:{},n:0,sum:0};
 const SS={in:0,doorT:0,ent:0,out:0,buy:0,spent:0,ret:0,err:0,greet:0,nood:0};
 const nm=id=>{const P=PROD[id];if(P&&P.sn)return P.sn;const ST=STM(),d=ST&&ST.MWI[id];return d?d.n:id};
 const un=id=>{const ST=STM(),d=ST&&ST.MWI[id];return d?d.u:'ชิ้น'};
 const total=()=>{let s=0,n=0;Object.keys(B.it).forEach(k=>{s+=PROD[k].p*B.it[k];n+=B.it[k]});B.n=n;B.sum=s;return s};
 const basketTxt=()=>{total();if(!B.n)return 'ตะกร้าว่าง';return 'ในตะกร้ามี '+Object.keys(B.it).map(k=>nm(k)+' '+B.it[k]+' '+un(k)).join(' ')+' รวม '+B.n+' ชิ้น ราคา '+B.sum+' บาท'};
 const clear=()=>{B.it={};B.n=0;B.sum=0};
 const inStore=()=>{try{const W0=Wd();if(!W0||!MW.inMw)return false;const q=W0.lq(S.x,S.y);return W0.inR(q[0],q[1],W0.STO.b)}catch(e){return false}};/* รอบ 244: รวมสาขาในเขตใหม่ (ระบบแผนที่ lq) */
 const fx=(g,dl,gn)=>{try{const A9=AUS();return A9?A9.fx(g,dl,gn):false}catch(e){return false}};
 const act=c=>{try{if(HOOK.mpAct)HOOK.mpAct(c)}catch(e){}};
 const cashFx=(amt,dl)=>{try{const A9=AUS();return A9&&A9.cash?A9.cash(amt,dl):0}catch(e){return 0}};/* รอบ 220: เสียงเงินสดตามจำนวนจริง (แบงก์และเหรียญ) คืนค่าวินาทีที่เสียงใช้ */
 /* ---------- หยิบของใส่ตะกร้า ---------- */
 /* รอบ 218: เสียงและคำบอกตอนหยิบตามหมวดของตารางสินค้ากลาง (ตู้อาหารร้อน เปิดถาด ที่คีบ ปิดถาด / มุมกาแฟ น้ำแข็ง น้ำลงแก้ว หลอด / ของอบร้อน เสียงเครื่องปิ้ง) หมวดเดิมใช้เสียงเดิม */
 const pickSnd=(id,P)=>{try{const GD=GDS(),sec=GD&&GD.SEC[P.c],A9=AUS();if(GD&&GD.isnd&&(!sec||!sec.pk)&&GD.isnd(id,'g',0)>0)return;/* รอบ 252: ของที่หยิบจากชั้นหรือตู้แช่ดังเสียงตามวัสดุของชิ้นนั้น (ตู้อาหารร้อนและมุมกาแฟยังเป็นเสียงขั้นตอนเดิม) */if(sec&&Array.isArray(sec.ps)&&A9){sec.ps.forEach(a=>{if(a[2]&&A9.fxi)A9.fxi(a[0],a[2],a[1]);else A9.fx(a[0],a[1])});if(GD.CAT[id]&&GD.CAT[id].toast)A9.fx('mwtoast',2.7);return}}catch(e){SS.err++}fx(P.c==='cool'?'mwpickb':'mwpickp')};
 const pickTxt=(id,P)=>{try{const GD=GDS(),sec=GD&&GD.SEC[P.c];if(sec&&Array.isArray(sec.pk))return sec.pk[0]+nm(id)+sec.pk[1]+(GD.CAT[id]&&GD.CAT[id].toast?' พนักงานอบร้อนให้':'')+' '}catch(e){}return 'หยิบ'+nm(id)};
 const pickOne=id=>{try{const P=PROD[id],ST=STM();if(!P||!ST||!ST.has())return false;if(!inStore()){MW.tell('ต้องอยู่ในร้านก่อนจึงหยิบของได้');return false}total();
   if(B.n>=MAXB){MW.tell('ตะกร้าเต็มแล้ว ใส่ได้ไม่เกิน '+MAXB+' ชิ้น ไปจ่ายเงินที่เคาน์เตอร์ก่อน');return false}
   const have=(ST.get('bag')||{})[id]|0,mx=ST.MWI[id]?ST.MWI[id].mx:99;if(have+(B.it[id]|0)+1>mx){MW.tell('คุณถือ'+nm(id)+'ได้ไม่เกิน '+mx+' '+un(id)+' ในกระเป๋ามีอยู่แล้ว '+have+' '+un(id));return false}
   {const bg=ST.get('bag')||{},ks=Object.keys(bg).concat(Object.keys(B.it).filter(k=>!(k in bg)));if(ks.indexOf(id)<0&&ks.length>=KMAX){MW.tell('กระเป๋าของคุณใส่ของได้ไม่เกิน '+KMAX+' ชนิด ตอนนี้ของในกระเป๋ากับในตะกร้ารวมกันครบแล้ว หยิบชนิดใหม่ไม่ได้ กินหรือใช้ของเดิมให้หมดสักชนิดก่อน');return false}}
   B.it[id]=(B.it[id]|0)+1;total();pickSnd(id,P);act('mwpick');
   MW.tell(pickTxt(id,P)+'ใส่ตะกร้า ราคา '+P.p+' บาท ในตะกร้ามี '+B.n+' ชิ้น รวม '+B.sum+' บาท');return true}catch(e){SS.err++;MW.er('shop','หยิบของ',e);return false}};
 const cnt=c=>Object.keys(PROD).filter(k=>PROD[k].c===c).length;
 const grpT=a=>{const GD=GDS();return (GD&&GD.ATN[a])||'ชั้นวางสินค้า'};
 const subItems=L=>L.map(s=>({t:'หมวด '+CATN[s]+' มี '+cnt(s)+' อย่าง',sub:s}));
 const backItem=c=>{const p=PAR[c];return p?[{t:'กลับไป'+(p[0]==='cat'?CATN[p[1]]:grpT(p[1])),up:p}]:[]};
 const shelfItems=c=>Object.keys(PROD).filter(k=>PROD[k].c===c).map(k=>({t:nm(k)+' ราคา '+PROD[k].p+' บาท'+(B.it[k]?' ในตะกร้า '+B.it[k]+' '+un(k):''),k})).concat(subItems(SUB[c]||[]),backItem(c),[{t:'ฟังของในตะกร้า',a:'bk'},{t:'ปิดเมนู',a:'x'}]);
 const grpMenu=a=>{try{const GD=GDS(),L=GD?GD.AT[a]:null;if(!L||!L.length)return MW.tell('ตรงนี้ยังไม่มีสินค้า');menu(grpT(a),subItems(L).concat([{t:'ฟังของในตะกร้า',a:'bk'},{t:'ปิดเมนู',a:'x'}]),{mw:'shelfg',grp:a,ent:x=>{if(!x)return;if(x.sub)return shelfMenu(x.sub);if(x.a==='bk')return MW.tell(basketTxt()+' จ่ายเงินได้ที่เคาน์เตอร์คิดเงิน',1);mode='play';mn=null;MW.tell('ปิดเมนู')}})}catch(e){SS.err++;MW.er('shop','เมนูหมวดสินค้า',e)}};
 const shelfMenu=c=>{try{menu(CATN[c],shelfItems(c),{mw:'shelf',cat:c,ent:x=>{if(!x)return;if(x.sub)return shelfMenu(x.sub);if(x.up)return x.up[0]==='cat'?shelfMenu(x.up[1]):grpMenu(x.up[1]);if(x.a==='bk')return MW.tell(basketTxt()+' จ่ายเงินได้ที่เคาน์เตอร์คิดเงิน',1);if(x.a==='x'){mode='play';mn=null;return MW.tell('ปิดเมนู')}
    pickOne(x.k);if(mode==='menu'&&mn&&mn.mw==='shelf'){const i=mn.i;mn.items=shelfItems(c);mn.i=Math.min(i,mn.items.length-1)}}})}catch(e){SS.err++;MW.er('shop','เมนูชั้นวาง',e)}};
 /* รอบ 218: งานเติมสินค้าและงานเช็ดตู้ของระบบอาชีพใช้จุดเดียวกับจุดขาย ถ้าจุดนี้เป็นจุดงานที่ต้องทำตอนนี้ ระบบอาชีพรับไปทำงานก่อน (ไม่มีจุดซ้อนสองจุดให้ต้องเลือก) */
 const crHit=t=>{try{const CR=MW.sys.career;return !!(CR&&CR.hit&&CR.hit(t))}catch(e){return false}};
 function coolM(){if(crHit('mwcool'))return;shelfMenu('cool')}function mealM(){if(crHit('mwmeal'))return;shelfMenu('meal')}function shelfM(){if(crHit('mwshelf'))return;shelfMenu('shelf')}
 const secOpen=a=>{try{if(crHit(a))return;const GD=GDS(),L=GD?GD.AT[a]:null;if(!L||!L.length)return MW.tell('ตรงนี้ยังไม่มีสินค้า');if(L.length===1)shelfMenu(L[0]);else grpMenu(a)}catch(e){SS.err++;MW.er('shop','เปิดจุดขาย',e)}};
 /* ---------- จ่ายเงิน ---------- */
 const priceList=()=>{const more=Object.keys(CATN).filter(c=>CAT0.indexOf(c)<0),n=more.reduce((a,c)=>a+cnt(c),0);/* รอบ 218: อ่านราคาเฉพาะสินค้าหลัก 3 หมวดเดิม หมวดใหม่บอกจำนวน (อ่านทั้งร้านกว่า 360 อย่างยาวเกินไป) */
  return CAT0.map(c=>CATN[c]+' '+Object.keys(PROD).filter(k=>PROD[k].c===c).map(k=>nm(k)+' '+PROD[k].p+' บาท').join(' ')).join(' ')+(n?' และยังมีสินค้าอีก '+n+' อย่างใน '+more.length+' หมวด ฟังราคาได้ที่ตู้หรือชั้นของแต่ละหมวด':'')};
 const pay=()=>{try{const ST=STM(),E=EC();if(!ST||!ST.has()||!E)return false;total();if(!B.n){MW.tell('ตะกร้าว่าง ยังไม่มีของให้คิดเงิน');return false}
   if(!inStore()){clear();MW.tell('ต้องจ่ายเงินที่เคาน์เตอร์ในร้าน');return false}
   const cash=E.cash();if(cash===null||cash<B.sum){MW.tell('เงินสดไม่พอ ของในตะกร้าราคา '+B.sum+' บาท คุณมี'+(E.cashTxt()||'เงินสด 0 บาท')+' ขาดอีก '+(B.sum-(cash||0))+' บาท วางของคืนบางชิ้น หรือไปทำงานหาเงินก่อน กด G ดูงาน');return false}
   const it=Object.assign({},B.it),sum=B.sum,n=B.n,heat=Object.keys(it).some(k=>PROD[k].heat);
   const ok=ST.tx(d=>{if(!(d.cash>=sum))return false;d.cash-=sum;Object.keys(it).forEach(k=>{d.bag[k]=(d.bag[k]|0)+it[k]})},true);
   if(!ok){MW.tell('คิดเงินไม่สำเร็จ ของยังอยู่ในตะกร้า ลองใหม่อีกครั้ง');return false}
   clear();SS.buy++;SS.spent+=sum;const k=Math.min(n,6);for(let i=0;i<k;i++){fx('mwput',i*.4);fx('mwbeep',i*.4+.2)}let t=k*.4+.2;if(heat){fx('mwmicro',t+.5);t+=1.6}t+=cashFx(sum,t+.1);/* รอบ 220: จ่ายเงินสดเป็นเสียงแบงก์และเหรียญตามยอดจริง ก่อนรับใบเสร็จ */fx('mwrcpt',t+.2);fx('mwbag',t+.9);act('mwpay');
   MW.tell('พนักงานสแกนสินค้า '+n+' ชิ้น รวม '+sum+' บาท '+(heat?'อุ่นอาหารให้จนร้อน ':'')+'คุณจ่ายเงินสด รับของใส่ถุง พนักงานกล่าวว่า ขอบคุณค่ะ '+(E.cashTxt()?E.cashTxt().replace(/^เงินสด/,'เงินสดคงเหลือ'):'')+' กด I เลือกในกระเป๋าเพื่อกินหรือดื่ม');return true}catch(e){SS.err++;MW.er('shop','จ่ายเงิน',e);return false}};
 const ret=()=>{total();const n=B.n;clear();if(n){SS.ret+=n;fx('mwput')}return n};
 function cashM(){try{if(crHit('mwcash'))return;total();const E=EC();const it=B.n?[{t:'จ่ายเงิน '+B.sum+' บาท ของ '+B.n+' ชิ้น คุณมี'+((E&&E.cashTxt())||'เงินสด 0 บาท'),a:'pay'},{t:'ฟังของในตะกร้า',a:'bk'},{t:'วางของคืนทั้งหมด ไม่ซื้อแล้ว',a:'ret'},{t:'ฟังรายการสินค้าและราคาทั้งร้าน',a:'pl'},{t:'ปิดเมนู',a:'x'}]
    :[{t:'ตะกร้ายังว่าง เลือกของจากตู้แช่หรือชั้นวางก่อน แล้วกลับมาจ่ายเงินที่นี่',a:'i'},{t:'ฟังรายการสินค้าและราคาทั้งร้าน',a:'pl'},{t:'ปิดเมนู',a:'x'}];
   menu('เคาน์เตอร์คิดเงิน',it,{mw:'cash',ent:x=>{if(!x)return;if(x.a==='bk')return MW.tell(basketTxt(),1);if(x.a==='pl')return MW.tell(priceList(),1);if(x.a==='i')return MW.tell(x.t,1);mode='play';mn=null;
    if(x.a==='pay')pay();else if(x.a==='ret'){const n=ret();MW.tell(n?'คุณวางของ '+n+' ชิ้นคืนที่เคาน์เตอร์ ไม่ได้ซื้อ':'ตะกร้าว่างอยู่แล้ว')}else MW.tell('ปิดเมนู')}})}catch(e){SS.err++;MW.er('shop','เมนูเคาน์เตอร์',e)}}
 /* ---------- มุมน้ำร้อน ---------- */
 const fill=()=>{try{const ST=STM(),L9=LF();if(!ST||!ST.has())return false;const b=ST.get('bag')||{};if(!((b.noodle|0)>0)){MW.tell('คุณไม่มีบะหมี่ถ้วยที่ยังไม่ได้เติมน้ำร้อน หยิบได้ที่ชั้นขนมกลางร้าน แล้วจ่ายเงินก่อน');return false}
   const mx=ST.MWI.noodleh.mx;if((b.noodleh|0)>=mx){MW.tell('คุณถือบะหมี่ที่เติมน้ำร้อนแล้วได้ไม่เกิน '+mx+' ถ้วย กินของเดิมก่อน');return false}
   const ok=ST.tx(d=>{if(!(d.bag.noodle>0))return false;d.bag.noodle--;if(d.bag.noodle===0)delete d.bag.noodle;d.bag.noodleh=(d.bag.noodleh|0)+1},true);if(!ok){MW.tell('เติมน้ำร้อนไม่สำเร็จ ลองใหม่อีกครั้ง');return false}
   SS.nood++;if(L9)L9.L.noodT=Date.now()+NOODMS;fx('mwbox');fx('mwpour',.5);act('mwhot');
   setTimeout(()=>{try{const T2=STM();/* เติมถ้วยใหม่ซ้อนเข้ามาระหว่างรอ เวลาถูกเลื่อนออกไป ตัวจับเวลาของถ้วยก่อนต้องไม่บอกว่าพร้อม (ถ้วยล่าสุดมีตัวจับเวลาของตัวเอง) */if(MW.inMw&&T2&&T2.has()&&((T2.get('bag')||{}).noodleh|0)>0&&(!L9||Date.now()>=L9.L.noodT-800))MW.tell('บะหมี่ถ้วยครบ 3 นาทีแล้ว เส้นนุ่มกำลังดี กด I เลือกแล้วกินได้')}catch(e){}},NOODMS+500);
   MW.tell('คุณฉีกฝาบะหมี่ถ้วย เติมน้ำร้อนจนถึงขีด ปิดฝาไว้ รอ 3 นาทีให้เส้นนุ่ม แล้วกด I เลือกกิน');return true}catch(e){SS.err++;MW.er('shop','เติมน้ำร้อน',e);return false}};
 function hotM(){try{if(crHit('mwhot'))return;const ST=STM(),n=ST&&ST.has()?((ST.get('bag')||{}).noodle|0):0;menu('มุมน้ำร้อน',[{t:'เติมน้ำร้อนใส่บะหมี่ถ้วย คุณมี '+n+' ถ้วยที่ยังไม่ได้เติม',a:'fill'},{t:'ปิดเมนู',a:'x'}],{mw:'hot',ent:x=>{if(!x)return;mode='play';mn=null;if(x.a==='fill')fill();else MW.tell('ปิดเมนู')}})}catch(e){SS.err++;MW.er('shop','เมนูน้ำร้อน',e)}}
 /* ---------- ประตูอัตโนมัติ ---------- */
 const GUIDE='ตู้แช่เครื่องดื่มและตู้แช่ข้าวกล่องอยู่ติดผนังด้านตะวันออก ชั้นขนมอยู่กลางร้าน เคาน์เตอร์คิดเงินอยู่ทางตะวันตกของประตู มุมน้ำร้อนอยู่ติดผนังด้านตะวันตก ป้ายรับสมัครงานอยู่ข้างประตู ผนังด้านตะวันออกยังมีตู้แช่ผลไม้สด ตู้แช่ของว่างและขนมหวาน และตู้แช่แข็งไอศกรีม ชั้นวางกลางร้าน 3 แถวมีเบเกอรี่ ขนมกรุบกรอบ ถั่วและของอบแห้ง ช็อกโกแลตและลูกอม บิสกิต และของใช้ มุมกาแฟสดกับตู้อาหารร้อนอยู่หน้าเคาน์เตอร์ กด M เลือกจุดในร้านแล้วเดินไปได้ ในร้านเมนู M มีแต่จุดในร้านและประตูทางออก หยิบของใส่ตะกร้าก่อน แล้วไปจ่ายเงินที่เคาน์เตอร์';
 const doorTick=now=>{const s=inStore();if(s===!!SS.in)return;SS.in=s?1:0;if(!MW.inMw){clear();return}
  if(now-SS.doorT>1200){SS.doorT=now;fx('mwsdoor');if(s)fx('mwchime',.6);act('mwsdoor');
   /* รอบ 212 (ผู้บงการสั่ง 7 ธ.ค. 2569 11:34 "ประตูเลื่อนก็มีแต่เสียงเลื่อน ไม่มีเสียงปิด"): ประตูเลื่อนปิดเองหลังคนเดินผ่าน 2.6 วินาที เสียงปิดเป็นไฟล์บันทึกจริงของประตูบานเดียวกับเสียงเปิด (FilmCow sliding door large close 2 และ 3 ที่มีในเกมแล้ว r_s5close_1 r_s5close_2) */
   try{const A9=MW.sys.audio;if(A9&&A9.play)A9.play('r_s5close_'+(1+Math.floor(Math.random()*2)),{g:.6,bus:'sfx',att:.005,rel:.08,at:2.6})}catch(e){}}
  const W0=Wd();
  if(s){SS.ent++;const first=!SS.greet;SS.greet=1;MW.tell('ประตูกระจกอัตโนมัติเลื่อนเปิด เสียงกระดิ่งดัง คุณเข้ามาใน'+W0.bn(S.x,S.y).s+' อากาศเย็นจากเครื่องปรับอากาศ พนักงานกล่าวว่า สวัสดีค่ะ ยินดีต้อนรับค่ะ'+(first?' '+GUIDE:''))}
  else{SS.out++;const n=ret();MW.tell('ประตูกระจกอัตโนมัติเลื่อนเปิด คุณออกมาที่ลานหน้าร้าน'+(n?' ของในตะกร้า '+n+' ชิ้นที่ยังไม่ได้จ่ายเงิน คุณวางคืนไว้ที่เคาน์เตอร์แล้ว':''))}};
 const HND={mwcash:cashM,mwcool:coolM,mwmeal:mealM,mwshelf:shelfM,mwhot:hotM};
 const DO={mwcash:'จ่ายเงินที่เคาน์เตอร์',mwcool:'เลือกเครื่องดื่มจากตู้แช่',mwmeal:'เลือกข้าวกล่องจากตู้แช่',mwshelf:'เลือกของจากชั้นวาง',mwhot:'เติมน้ำร้อนใส่บะหมี่ถ้วย'};
 /* รอบ 218: จุดขายหมวดใหม่ 11 จุด (ชนิดจุดและคำบอกอยู่ในตารางสินค้ากลาง) */
 try{const GD=GDS();if(GD)Object.keys(GD.AT).forEach(a=>{if(HND[a])return;HND[a]=()=>secOpen(a);DO[a]=GD.ATDO[a]||'เลือกสินค้า'})}catch(e){MW.er('shop','ตั้งจุดขายหมวดใหม่',e)}
 const put=()=>MW.npcPut(HND,DO);
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/;
 const ALLT=()=>[PSRC,GUIDE,priceList(),'เคาน์เตอร์คิดเงิน','มุมน้ำร้อน','ฟังของในตะกร้า','วางของคืนทั้งหมด ไม่ซื้อแล้ว','ฟังรายการสินค้าและราคาทั้งร้าน'].concat(Object.values(CATN),Object.values(DO),Object.keys(PROD).map(nm));
 const selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};const ST=STM(),L9=LF();
  T(Object.keys(PROD).every(k=>{const P=PROD[k];return Number.isInteger(P.p)&&P.p>=1&&P.p<=500&&!!CATN[P.c]&&!!(ST&&ST.MWI[k])}),'ตารางสินค้าผิด (ราคาเป็นจำนวนเต็มบาท ทุกชิ้นอยู่ในรายการของของร่าง)');
  T(!L9||Object.keys(PROD).every(k=>k==='noodle'||!!L9.FOOD[k]||!!(GDS()&&GDS().usable(k))),'มีสินค้าที่ซื้อแล้วกินไม่ได้และใช้ไม่ได้');
  T(Object.keys(SUB).every(c=>SUB[c].every(s=>!!CATN[s]&&cnt(s)>0))&&Object.keys(PAR).every(s=>!!CATN[s])&&(!GDS()||Object.keys(GDS().AT).every(a=>typeof HND[a]==='function'&&!!DO[a])),'หมวดสินค้าใหม่ของรอบ 218 ไม่ครบ (หมวดย่อย หมวดแม่ หรือจุดขาย)');
  T(Object.keys(CATN).every(c=>Object.keys(PROD).some(k=>PROD[k].c===c)),'มีตู้หรือชั้นที่ไม่มีสินค้า');
  T(!ST||(Number.isInteger(ST.BN)&&KMAX>=20&&KMAX<=ST.BN-2),'เพดานจำนวนชนิดของในกระเป๋าของร้านเกินที่ศูนย์กลางสถานะรับได้');
  {const o=B.it,n0=B.n,s0=B.sum;B.it={water:2,rice:1};T(total()===61&&B.n===3,'คิดราคารวมผิด');B.it=o;B.n=n0;B.sum=s0}
  return F};
 MW.reg('shop',{PROD,PSRC,CATN,MAXB,KMAX,B,SS,nm,total,basketTxt,clear,inStore,pickOne,shelfMenu,shelfItems,pay,ret,priceList,fill,doorTick,GUIDE,HND,DO,put,selfT,ALLT,CAT0,SUB,PAR,cnt,grpMenu,secOpen,pickSnd,pickTxt,
  init:()=>{put()},
  tick:now=>{try{doorTick(now)}catch(e){SS.err++;MW.er('shop','ประตูร้าน',e)}},
  enter:()=>{SS.in=inStore()?1:0},
  leave:()=>{SS.in=0;clear()},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน ร้านสะดวกซื้อ: '+w));ALLT().forEach(t=>{if(MW.txtBad(t)||BAD.test(t))is.push('โลกปัจจุบัน ร้านสะดวกซื้อ: ข้อความเสีย '+String(t).slice(0,40))})}catch(e){is.push('โลกปัจจุบัน ร้านสะดวกซื้อ: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'shop'},o||{}));
 R('s_npc','เคาน์เตอร์ ตู้แช่ ชั้นวาง และมุมน้ำร้อนของร้านสะดวกซื้อ กด Enter ได้',()=>MW.npcOk(HND,DO),()=>{put()});
 R('s_self','ข้อทดสอบตัวเองของตารางสินค้าและการคิดราคา',()=>selfT().length===0,null,{s:1});
 R('s_basket','ของในตะกร้ามีได้เฉพาะตอนอยู่ในร้าน จำนวนไม่เกินที่ตะกร้าใส่ได้ ทุกชิ้นเป็นสินค้าของร้าน',()=>{const K=Object.keys(B.it);return (!K.length||inStore())&&K.every(k=>!!PROD[k]&&Number.isInteger(B.it[k])&&B.it[k]>0)&&K.reduce((a,k)=>a+B.it[k],0)<=MAXB},()=>{clear()},{g:1500});
 R('s_door','สถานะอยู่ในร้านตรงกับตำแหน่งจริง',()=>!!SS.in===inStore(),()=>{SS.in=inStore()?1:0},{g:2000});
 R('s_err','ระบบร้านสะดวกซื้อไม่ผิดพลาด',()=>SS.err===0,null);
})()}catch(e){console.error('R209 shop',e);try{bugLog('รอบ 209','ร้านสะดวกซื้อโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('shop','ตั้งไฟล์',e)}catch(x){}}
