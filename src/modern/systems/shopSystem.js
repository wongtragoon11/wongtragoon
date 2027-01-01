/* ===== รอบ 209 ไฟล์ src/modern/systems/shopSystem.js ร้านสะดวกซื้อรื่นรมย์ (กฎหมวด 31 ส่วนเพิ่มรอบ 209 ข้อ 31.31)
   ร้านเป็นอาคารจริงในกริดของย่าน (ระบบแผนที่ STO) เดินเข้าทางประตูกระจกอัตโนมัติ เปิด 24 ชั่วโมง ในร้านมีเสียงเครื่องปรับอากาศ เสียงเท้าบนพื้นกระเบื้อง
   ซื้อของแบบร้านจริง: หยิบของจากตู้แช่หรือชั้นวางใส่ตะกร้า (ยังไม่เสียเงิน) แล้วไปจ่ายเงินสดที่เคาน์เตอร์ พนักงานสแกนทีละชิ้น ข้าวกล่องพนักงานอุ่นให้ตอนจ่ายเงิน
     เดินออกจากร้านทั้งที่ยังไม่จ่าย ร้านเก็บตะกร้าไว้ให้ 10 นาที (รอบ 340 เดิมคืนร้านทันที) ไม่มีการขโมยของ / ไม่มีบัตรใดๆ จ่ายเงินสดเท่านั้น (กฎของผู้บงการ 16 พ.ย. 2569)
   ราคาเป็นบาท มาจากข้อมูลจริงของร้านสะดวกซื้อในประเทศไทย (ที่มาอยู่ใน PSRC และในเอกสารโปรเจกต์ rules/modern-world-add-r209.md):
     ข้าวกล่องพร้อมทาน กลุ่มราคา 40 ถึง 45 บาท เครื่องดื่ม กลุ่มราคา 15 ถึง 26 บาท ผลไม้ ขนม กลุ่มราคา 20 ถึง 22 บาท (ชุดมื้อของร้านสะดวกซื้อ มีนาคม 2568 ข่าวประชาชาติธุรกิจ)
     บะหมี่ถ้วย ถ้วยละ 14 บาท (ข่าวเปิดตัวสินค้าของผู้ผลิต) น้ำดื่ม 600 มิลลิลิตร ขวดละ 8 บาท (ประมาณจากราคาขายส่งแพ็กละ 21 ถึง 25 บาทหลังปรับราคา มีนาคม 2569 บวกส่วนต่างของร้าน)
   ทุกการกระทำมีเสียงบันทึกจริง และคนรอบตัวได้ยิน (รหัส mwsdoor mwpick mwput mwpay mwhot) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const STM=()=>MW.sys.state&&MW.sys.state.ST,Wd=()=>MW.sys.world,AUS=()=>MW.sys.audio,EC=()=>MW.sys.econ,LF=()=>MW.sys.life;
 const PROD={water:{p:8,c:'cool'},milk:{p:15,c:'cool'},tea:{p:20,c:'cool'},coffee:{p:18,c:'cool'},ojuice:{p:20,c:'cool'},energy:{p:15,c:'cool'},
  rice:{p:45,c:'meal',heat:1,sn:'ข้าวกะเพราไก่ไข่ดาว กล่องแช่เย็น'},friedrice:{p:40,c:'meal',heat:1,sn:'ข้าวผัดหมู กล่องแช่เย็น'},
  bread:{p:20,c:'shelf'},chips:{p:20,c:'shelf'},fruit:{p:20,c:'shelf'},noodle:{p:14,c:'shelf',sn:'บะหมี่กึ่งสำเร็จรูปแบบถ้วย'},
  /* รอบ 215: ราคาประมาณของร้านสะดวกซื้อในไทย (ยังไม่ได้เทียบประกาศราคาทีละชิ้น) */
  pepsic:{p:15,c:'cool'},pepsib:{p:17,c:'cool'},pepsil:{p:30,c:'cool'},salt:{p:18,c:'cool'},cocow:{p:25,c:'cool'},yogd:{p:10,c:'cool'},
  kmk:{p:45,c:'meal',heat:1,sn:'ข้าวมันไก่ กล่องแช่เย็น'},omelet:{p:40,c:'meal',heat:1,sn:'ข้าวไข่เจียวหมูสับ กล่องแช่เย็น'},spag:{p:45,c:'meal',heat:1,sn:'สปาเกตตีซอสมะเขือเทศ กล่องแช่เย็น'},
  salapao:{p:20,c:'shelf'},sandw:{p:30,c:'shelf'},banana:{p:15,c:'shelf'},choco:{p:20,c:'shelf'},cracker:{p:20,c:'shelf'},nuts:{p:20,c:'shelf'},egg:{p:20,c:'shelf'}};
 const PSRC=['ราคาอ้างอิงร้านสะดวกซื้อไทย','ข้าวกล่อง 40 ถึง 45 บาท เครื่องดื่ม 10 ถึง 30 บาท','ขนมและผลไม้ 15 ถึง 30 บาท','บะหมี่ถ้วย 14 บาท น้ำดื่มขวดเล็ก 8 บาท'];
 const CATN={cool:'ตู้แช่เครื่องดื่ม',meal:'ตู้แช่ข้าวกล่องพร้อมทาน',shelf:'ชั้นขนมปัง ขนม ผลไม้ และบะหมี่ถ้วย'};
 /* รอบ 218 (ผู้บงการสั่ง 11 ธ.ค. 2569 "ต้องมีของมาเยอะๆ"): สินค้าและหมวดชุดใหม่มาจากตารางสินค้ากลาง (goodsSystem.js) เติมเข้าตารางราคาและตารางหมวดของร้าน สินค้าเดิม 28 อย่างไม่ถูกแทน
    CAT0 หมวดเดิม 3 หมวด / SUB หมวดย่อยที่ต่อท้ายเมนูของตู้เดิม / PAR หมวดใหม่กลับไปเมนูไหน ['cat' หมวดเดิม] หรือ ['grp' ชนิดจุดที่มีหลายหมวด] */
 const GDS=()=>MW.sys.goods,CAT0=['cool','meal','shelf'],SUB={cool:[],meal:[]},PAR={};
 try{const GD=GDS();if(GD){GD.ORD.forEach(k=>{const c=GD.CAT[k];if(PROD[k])return;const P={p:c.p,c:c.sec};if(c.heat)P.heat=1;if(c.sn)P.sn=c.sn;PROD[k]=P});
   Object.keys(GD.SEC).forEach(s=>{if(!CATN[s])CATN[s]=GD.SEC[s].n});
   Object.keys(GD.AT).forEach(a=>{const L=GD.AT[a];if(a==='mwcool'||a==='mwmeal'){const c=a==='mwcool'?'cool':'meal';L.forEach(s=>{SUB[c].push(s);PAR[s]=['cat',c]})}else if(L.length>1)L.forEach(s=>{PAR[s]=['grp',a]})})}}catch(e){MW.er('shop','รับสินค้าจากตารางสินค้ากลาง',e)}
 const MAXB=100/* รอบ 340 (ผู้บงการสั่ง 26 ธ.ค. 2569 11:49) เดิม 15 */,STEPS=[1,5,10],HOLDMS=600000,WHYN=200/* สมุดบัญชีตัดรหัสเหตุที่ 220 ตัวอักษร (mlWhy) */,NOODMS=180000,KMAX=60;/* รอบ 218: กระเป๋าใส่ของได้ไม่เกิน 60 ชนิด (ศูนย์กลางสถานะรับได้ 64 ชนิด เผื่อโทรศัพท์ กระเป๋าสตางค์ และของที่ได้จากทางอื่น) ร้านมีสินค้ากว่า 360 อย่าง ต้องบอกผู้เล่นตอนหยิบ ไม่ใช่ล้มตอนจ่ายเงิน */
 const B={it:{},n:0,sum:0};
 /* รอบ 340: Q9 จำนวนต่อครั้งที่หยิบหรือวางคืน / HB ตะกร้าที่ร้านเก็บไว้ให้ตอนเดินออกโดยยังไม่จ่าย / RC ใบเสร็จล่าสุด ทั้งสามอยู่ในเครื่องเท่านั้น ไม่เข้าเซฟ ไม่ใช่ของของผู้เล่นจนกว่าจะจ่าย */
 const Q9={n:1},HB={it:null,at:'',t:0},RC={L:[],n:0,sum:0};
 const SS={at:'',keep:0,back:0,in:0,doorT:0,ent:0,out:0,buy:0,spent:0,ret:0,err:0,greet:0,nood:0};
 const nm=id=>{const P=PROD[id];if(P&&P.sn)return P.sn;const ST=STM(),d=ST&&ST.MWI[id];return d?d.n:id};
 const un=id=>{const ST=STM(),d=ST&&ST.MWI[id];return d?d.u:'ชิ้น'};
 const total=()=>{let s=0,n=0;Object.keys(B.it).forEach(k=>{s+=PROD[k].p*B.it[k];n+=B.it[k]});B.n=n;B.sum=s;return s};
 const clear=()=>{B.it={};B.n=0;B.sum=0};
 const inStore=()=>{try{const W0=Wd();if(!W0||!MW.inMw)return false;const q=W0.lq(S.x,S.y);return W0.inR(q[0],q[1],W0.STO.b)}catch(e){return false}};/* รอบ 244: รวมสาขาในเขตใหม่ (ระบบแผนที่ lq) */
 const here=()=>{try{return String(Wd().bn(S.x,S.y).s||'')}catch(e){return ''}};
 const good=it=>{const K=it&&typeof it==='object'?Object.keys(it):[];return K.every(k=>!!PROD[k]&&Number.isInteger(it[k])&&it[k]>0)&&K.reduce((a,k)=>a+it[k],0)<=MAXB};
 const roomOf=id=>{const ST=STM();return Math.max(0,(ST.MWI[id]?ST.mxOf(id):99)-((ST.get('bag')||{})[id]|0))};
 /* รอบ 340: เดินออกโดยยังไม่จ่าย ร้านเก็บตะกร้าไว้ 10 นาที กลับเข้าสาขาเดิมได้คืน (ระหว่างนั้นกระเป๋าอาจเต็มขึ้น จึงตัดให้ไม่เกินที่ถือได้) */
 const stash=()=>{const ok=good(B.it);/* ของที่ร้านไม่รู้จักคิดราคาไม่ได้ ล้างทิ้งโดยไม่คิดยอด */if(ok)total();const n=ok?B.n:0;if(n&&SS.at){HB.it=B.it;HB.at=SS.at;HB.t=Date.now();SS.keep++}clear();return n};
 const unstash=()=>{const it=HB.it,old=Date.now()-HB.t>=HOLDMS,ok=!!it&&!old&&HB.at===here()&&good(it);total();if(it&&(old||(ok&&!B.n))){HB.it=null;HB.t=0}if(!ok||B.n)return 0;
   const ST=STM();if(!ST||!ST.has())return 0;const ks=new Set(Object.keys(ST.get('bag')||{}));Object.keys(it).forEach(k=>{const q=Math.min(it[k],roomOf(k));if(q<1||(!ks.has(k)&&ks.size>=ST.kmax()))return;ks.add(k);B.it[k]=q});total();if(B.n)SS.back++;return B.n};
 /* รอบ 340: ซื้อหลายชนิดในครั้งเดียว รหัสเหตุยาวเกินที่สมุดเก็บได้ รายการท้ายจะหายแล้วเซิร์ฟเวอร์เห็นเงินกับของไม่ตรงกัน จึงแบ่งลงบัญชีเป็นชุด */
 const lsT=it=>Object.keys(it).map(k=>k+'-'+it[k]).join('.'),sumOf=it=>Object.keys(it).reduce((a,k)=>a+PROD[k].p*it[k],0);
 const parts=it=>{const L=[];let c={};Object.keys(it).forEach(k=>{const t=Object.assign({},c,{[k]:it[k]});if(Object.keys(c).length&&lsT(t).length>WHYN){L.push(c);c={[k]:it[k]}}else c=t});if(Object.keys(c).length)L.push(c);return L};
 const fx=(g,dl,gn)=>{try{const A9=AUS();return A9?A9.fx(g,dl,gn):false}catch(e){return false}};
 const act=c=>{try{if(HOOK.mpAct)HOOK.mpAct(c)}catch(e){}};
 const cashFx=(amt,dl)=>{try{const A9=AUS();return A9&&A9.cash?A9.cash(amt,dl):0}catch(e){return 0}};/* รอบ 220: เสียงเงินสดตามจำนวนจริง (แบงก์และเหรียญ) คืนค่าวินาทีที่เสียงใช้ */
 /* ---------- หยิบของใส่ตะกร้า ---------- */
 /* รอบ 218: เสียงและคำบอกตอนหยิบตามหมวดของตารางสินค้ากลาง (ตู้อาหารร้อน เปิดถาด ที่คีบ ปิดถาด / มุมกาแฟ น้ำแข็ง น้ำลงแก้ว หลอด / ของอบร้อน เสียงเครื่องปิ้ง) หมวดเดิมใช้เสียงเดิม */
 const pickSnd=(id,P)=>{try{const GD=GDS(),sec=GD&&GD.SEC[P.c],A9=AUS();if(GD&&GD.isnd&&(!sec||!sec.pk)&&GD.isnd(id,'g',0)>0)return;/* รอบ 252: ของที่หยิบจากชั้นหรือตู้แช่ดังเสียงตามวัสดุของชิ้นนั้น (ตู้อาหารร้อนและมุมกาแฟยังเป็นเสียงขั้นตอนเดิม) */if(sec&&Array.isArray(sec.ps)&&A9){sec.ps.forEach(a=>{if(a[2]&&A9.fxi)A9.fxi(a[0],a[2],a[1]);else A9.fx(a[0],a[1])});if(GD.CAT[id]&&GD.CAT[id].toast)A9.fx('mwtoast',2.7);return}}catch(e){SS.err++}fx(P.c==='cool'?'mwpickb':'mwpickp')};
 const pickTxt=(id,P)=>{try{const GD=GDS(),sec=GD&&GD.SEC[P.c];if(sec&&Array.isArray(sec.pk))return sec.pk[0]+nm(id)+sec.pk[1]+(GD.CAT[id]&&GD.CAT[id].toast?' พนักงานอบร้อนให้':'')+' '}catch(e){}return nm(id)};
 const pickOne=(id,q)=>{try{const P=PROD[id],ST=STM();if(!P||!ST||!ST.has())return false;if(!inStore()){MW.tell('ต้องอยู่ในร้าน');return false}total();
   if(B.n>=MAXB){MW.tell('ตะกร้าเต็ม '+MAXB+' ชิ้น');return false}
   const mx=ST.MWI[id]?ST.mxOf(id):99,rm=roomOf(id)-(B.it[id]|0);if(rm<1){MW.tell('ถือ'+nm(id)+'ได้ไม่เกิน '+mx+' '+un(id));return false}
   {const bg=ST.get('bag')||{},ks=Object.keys(bg).concat(Object.keys(B.it).filter(k=>!(k in bg)));if(ks.indexOf(id)<0&&ks.length>=ST.kmax()){MW.tell('กระเป๋าเต็ม ใส่ได้ '+ST.kmax()+' ชนิด');return false}}
   const w=STEPS.includes(q)?q:1,g=Math.min(w,rm,MAXB-B.n);SS.at=here();B.it[id]=(B.it[id]|0)+g;total();pickSnd(id,P);act('mwpick');
   MW.tell(pickTxt(id,P)+' '+(g>1||w>1?g+' '+un(id)+' ':'')+P.p*g+' บาท รวม '+B.n+' ชิ้น '+B.sum+' บาท');return true}catch(e){SS.err++;MW.er('shop','หยิบของ',e);return false}};
 const cnt=c=>Object.keys(PROD).filter(k=>PROD[k].c===c).length;
 const grpT=a=>{const GD=GDS();return (GD&&GD.ATN[a])||'ชั้นวางสินค้า'};
 const subItems=L=>L.map(s=>({t:CATN[s]+' '+cnt(s)+' อย่าง',sub:s}));
 const backItem=c=>{const p=PAR[c];return p?[{t:'กลับไป'+(p[0]==='cat'?CATN[p[1]]:grpT(p[1])),up:p}]:[]};
 /* รอบ 340: จำนวนต่อครั้ง 1 5 10 ใช้ทั้งหยิบและวางคืน เป็นรายการในเมนู ไม่ผูกปุ่มใหม่ */
 const stepItem=()=>({t:'จำนวนต่อครั้ง '+Q9.n+' ชิ้น',a:'st'}),stepGo=()=>{Q9.n=STEPS[(STEPS.indexOf(Q9.n)+1)%STEPS.length];MW.tell('ครั้งละ '+Q9.n+' ชิ้น')};
 const atRow=(f,i)=>{f();if(mode==='menu'&&mn&&mn.items&&Number.isInteger(i))mn.i=Math.max(0,Math.min(i,mn.items.length-1))};
 /* ของในตะกร้าเป็นรายการ กด Enter วางคืนเฉพาะอย่างนั้นตามจำนวนต่อครั้ง bk = กลับไปเมนูที่มา บรรทัดเดิม */
 const bkT=()=>'ตะกร้า '+B.n+' ชิ้น '+B.sum+' บาท',bkItems=()=>Object.keys(B.it).map(k=>({t:nm(k)+' '+B.it[k]+' '+un(k)+' '+PROD[k].p*B.it[k]+' บาท',k})).concat([stepItem(),{t:'กลับ',a:'b'}]);
 const putBack=(k,q)=>{total();const h=B.it[k]|0,g=Math.min(h,STEPS.includes(q)?q:1);if(g<1)return 0;if(h-g>0)B.it[k]=h-g;else delete B.it[k];total();SS.ret+=g;fx('mwput');act('mwput');MW.tell('วางคืน '+nm(k)+' '+g+' '+un(k)+(B.n?' เหลือ '+B.n+' ชิ้น':' ตะกร้าว่าง'));return g};
 const basketMenu=bk=>{try{total();if(!B.n)return MW.tell('ตะกร้าว่าง',1);menu(bkT(),bkItems(),{mw:'shbask',back:bk,ent:x=>{if(!x)return;if(x.a==='b')return bk();if(x.a==='st')stepGo();else putBack(x.k,Q9.n);
    if(!(mode==='menu'&&mn&&mn.mw==='shbask'))return;if(!B.n){mode='play';mn=null;return}const i=mn.i;mn.t=bkT();mn.items=bkItems();mn.i=Math.min(i,mn.items.length-1)}})}catch(e){SS.err++;MW.er('shop','รายการในตะกร้า',e)}};
 const shelfItems=c=>Object.keys(PROD).filter(k=>PROD[k].c===c).map(k=>({t:nm(k)+' '+PROD[k].p+' บาท'+(B.it[k]?' ในตะกร้า '+B.it[k]:''),k})).concat(subItems(SUB[c]||[]),backItem(c),[stepItem(),{t:'ของในตะกร้า',a:'bk'},{t:'ปิดเมนู',a:'x'}]);
 const grpMenu=a=>{try{const GD=GDS(),L=GD?GD.AT[a]:null;if(!L||!L.length)return MW.tell('ตรงนี้ยังไม่มีสินค้า');menu(grpT(a),subItems(L).concat([{t:'ของในตะกร้า',a:'bk'},{t:'ปิดเมนู',a:'x'}]),{mw:'shelfg',grp:a,ent:x=>{if(!x)return;if(x.sub)return shelfMenu(x.sub);if(x.a==='bk'){const i=mn&&mn.i;return basketMenu(()=>atRow(()=>grpMenu(a),i))}mode='play';mn=null;MW.tell('ปิดเมนู')}})}catch(e){SS.err++;MW.er('shop','เมนูหมวดสินค้า',e)}};
 const shelfMenu=c=>{try{menu(CATN[c],shelfItems(c),{mw:'shelf',cat:c,ent:x=>{if(!x)return;if(x.sub)return shelfMenu(x.sub);if(x.up)return x.up[0]==='cat'?shelfMenu(x.up[1]):grpMenu(x.up[1]);if(x.a==='bk'){const i=mn&&mn.i;return basketMenu(()=>atRow(()=>shelfMenu(c),i))}if(x.a==='x'){mode='play';mn=null;return MW.tell('ปิดเมนู')}
    if(x.a==='st')stepGo();else pickOne(x.k,Q9.n);if(mode==='menu'&&mn&&mn.mw==='shelf'){const i=mn.i;mn.items=shelfItems(c);mn.i=Math.min(i,mn.items.length-1)}}})}catch(e){SS.err++;MW.er('shop','เมนูชั้นวาง',e)}};
 /* รอบ 218: งานเติมสินค้าและงานเช็ดตู้ของระบบอาชีพใช้จุดเดียวกับจุดขาย ถ้าจุดนี้เป็นจุดงานที่ต้องทำตอนนี้ ระบบอาชีพรับไปทำงานก่อน (ไม่มีจุดซ้อนสองจุดให้ต้องเลือก) */
 const crHit=t=>{try{const CR=MW.sys.career;return !!(CR&&CR.hit&&CR.hit(t))}catch(e){return false}};
 function coolM(){if(crHit('mwcool'))return;shelfMenu('cool')}function mealM(){if(crHit('mwmeal'))return;shelfMenu('meal')}function shelfM(){if(crHit('mwshelf'))return;shelfMenu('shelf')}
 const secOpen=a=>{try{if(crHit(a))return;const GD=GDS(),L=GD?GD.AT[a]:null;if(!L||!L.length)return MW.tell('ตรงนี้ยังไม่มีสินค้า');if(L.length===1)shelfMenu(L[0]);else grpMenu(a)}catch(e){SS.err++;MW.er('shop','เปิดจุดขาย',e)}};
 /* ---------- จ่ายเงิน ---------- */
 /* รอบ 266: ราคาสินค้าหลัก 3 หมวดเป็นรายการ หมวดอื่นฟังที่ตู้หรือชั้นของหมวดนั้น */
 const priceList=()=>[].concat(...CAT0.map(c=>Object.keys(PROD).filter(k=>PROD[k].c===c).map(k=>nm(k)+' '+PROD[k].p+' บาท')),['หมวดอื่นฟังราคาได้ที่ตู้หรือชั้น']);
 /* รอบ 350: ซื้อชนิดเดียวจากร้านที่สร้างเพิ่มในเกม (src/game/maker.js) ใช้ราคา กระเป๋า และรหัสบัญชีเดียวกับเคาน์เตอร์ คืน '' เมื่อสำเร็จ หรือเหตุที่ซื้อไม่ได้ */
 const buyOne=(k,q)=>{const ST=STM(),it={[k]:q};if(!ST||!ST.has()||!good(it))return 'ซื้อไม่ได้ตอนนี้';const m=sumOf(it),nb=Object.assign({},ST.get('bag')||{});nb[k]=(nb[k]|0)+q;if(!ST.okv('bag',nb)||roomOf(k)<q)return 'กระเป๋าใส่ไม่พอ';
   return ST.tx(d=>{if(!(d.cash>=m))return false;ST.why('mshop,'+lsT(it));d.cash-=m;d.bag[k]=(d.bag[k]|0)+q},true)?'':'เงินสดไม่พอ'};
 const pay=()=>{try{const ST=STM(),E=EC();if(!ST||!ST.has()||!E)return false;total();if(!B.n){MW.tell('ตะกร้าว่าง');return false}
   if(!inStore()){clear();MW.tell('ต้องจ่ายเงินที่เคาน์เตอร์ในร้าน');return false}
   const cash=E.cash();if(cash===null||cash<B.sum){MW.tell('เงินสดไม่พอ ขาดอีก '+(B.sum-(cash||0))+' บาท');return false}
   const it=Object.assign({},B.it),sum=B.sum,n=B.n,heat=Object.keys(it).some(k=>PROD[k].heat);
   /* รอบ 340: ตรวจว่ากระเป๋ารับได้ครบก่อนหักเงิน แล้วจ่ายทีละชุดในคำสั่งเดียว ชุดไหนไม่สำเร็จ ของชุดนั้นยังอยู่ในตะกร้าและไม่เสียเงิน */
   const nb=Object.assign({},ST.get('bag')||{});Object.keys(it).forEach(k=>{nb[k]=(nb[k]|0)+it[k]});if(!good(it)||!ST.okv('bag',nb)||Object.keys(it).some(k=>roomOf(k)<it[k])){MW.tell('กระเป๋าใส่ไม่พอ วางของคืนบางชิ้นก่อน');return false}
   const P9=parts(it);let done=0;for(const c of P9){const m=sumOf(c);if(!ST.tx(d=>{if(!(d.cash>=m))return false;ST.why('mshop,'+lsT(c));d.cash-=m;Object.keys(c).forEach(k=>{d.bag[k]=(d.bag[k]|0)+c[k]})},done===P9.length-1))break;done++;Object.keys(c).forEach(k=>{delete B.it[k]})}total();
   if(done<P9.length){if(done)try{save()}catch(e){}MW.tell(done?'จ่ายแล้ว '+(n-B.n)+' ชิ้น อีก '+B.n+' ชิ้นยังอยู่ในตะกร้า':'คิดเงินไม่สำเร็จ ของยังอยู่ในตะกร้า');return false}
   RC.L=Object.keys(it).map(k=>nm(k)+' '+it[k]+' '+un(k)+' '+PROD[k].p*it[k]+' บาท');RC.n=n;RC.sum=sum;
   clear();SS.buy++;SS.spent+=sum;const k=Math.min(n,6);for(let i=0;i<k;i++){fx('mwput',i*.4);fx('mwbeep',i*.4+.2)}let t=k*.4+.2;if(heat){fx('mwmicro',t+.5);t+=1.6}t+=cashFx(sum,t+.1);/* รอบ 220: จ่ายเงินสดเป็นเสียงแบงก์และเหรียญตามยอดจริง ก่อนรับใบเสร็จ */fx('mwrcpt',t+.2);fx('mwbag',t+.9);act('mwpay');
   MW.tell('ซื้อแล้ว '+n+' ชิ้น '+sum+' บาท'+(heat?' อุ่นให้แล้ว':''));MW.vo('spay',{heat,t:t+.9,sum});return true}catch(e){SS.err++;MW.er('shop','จ่ายเงิน',e);return false}};
 const ret=()=>{total();const n=B.n;clear();if(n){SS.ret+=n;fx('mwput');act('mwput')}return n};
 function cashM(){try{if(crHit('mwcash'))return;total();const E=EC();const sh=B.n?B.sum-(E&&E.cash()||0):0,rc=RC.n?[{t:'ใบเสร็จล่าสุด',a:'rc'}]:[];const it=B.n?[{t:'จ่าย '+B.sum+' บาท '+B.n+' ชิ้น'+(sh>0?' เงินขาด '+sh+' บาท':''),a:'pay'},{t:'ของในตะกร้า',a:'bk'},{t:'วางของคืนทั้งหมด',a:'ret'},...rc,{t:'ราคาสินค้า',a:'pl'},{t:'ปิดเมนู',a:'x'}]
    :[{t:'ตะกร้าว่าง หยิบของจากตู้หรือชั้นก่อน',a:'i'},...rc,{t:'ราคาสินค้า',a:'pl'},{t:'ปิดเมนู',a:'x'}];
   menu('เคาน์เตอร์คิดเงิน',it,{mw:'cash',ent:x=>{if(!x)return;if(x.a==='bk'){const i=mn&&mn.i;return basketMenu(()=>atRow(cashM,i))}if(x.a==='rc')return MW.read('ใบเสร็จล่าสุด',['รวม '+RC.n+' ชิ้น '+RC.sum+' บาท'].concat(RC.L),'shread',cashM);if(x.a==='pl')return MW.read('ราคาสินค้า',priceList(),'shread',cashM);if(x.a==='i')return MW.tell(x.t,1);mode='play';mn=null;
    if(x.a==='pay')pay();else if(x.a==='ret'){const n=ret();MW.tell(n?'วางของคืน '+n+' ชิ้นแล้ว':'ตะกร้าว่าง')}else MW.tell('ปิดเมนู')}});if(B.n)MW.vo('scnt')}catch(e){SS.err++;MW.er('shop','เมนูเคาน์เตอร์',e)}}
 /* ---------- มุมน้ำร้อน ---------- */
 const fill=()=>{try{const ST=STM(),L9=LF();if(!ST||!ST.has())return false;const b=ST.get('bag')||{};if(!((b.noodle|0)>0)){MW.tell('ไม่มีบะหมี่ถ้วย ซื้อที่ชั้นขนมกลางร้าน');return false}
   const mx=ST.MWI.noodleh.mx;if((b.noodleh|0)>=mx){MW.tell('ถือบะหมี่ที่เติมน้ำแล้วได้ไม่เกิน '+mx+' ถ้วย');return false}
   const ok=ST.tx(d=>{if(!(d.bag.noodle>0))return false;ST.why('mwnd');d.bag.noodle--;if(d.bag.noodle===0)delete d.bag.noodle;d.bag.noodleh=(d.bag.noodleh|0)+1},true);if(!ok){MW.tell('เติมน้ำร้อนไม่สำเร็จ');return false}
   SS.nood++;if(L9)L9.L.noodT=Date.now()+NOODMS;fx('mwbox');fx('mwpour',.5);act('mwhot');
   setTimeout(()=>{try{const T2=STM();/* เติมถ้วยใหม่ซ้อนเข้ามาระหว่างรอ เวลาถูกเลื่อนออกไป ตัวจับเวลาของถ้วยก่อนต้องไม่บอกว่าพร้อม (ถ้วยล่าสุดมีตัวจับเวลาของตัวเอง) */if(MW.inMw&&T2&&T2.has()&&((T2.get('bag')||{}).noodleh|0)>0&&(!L9||Date.now()>=L9.L.noodT-800))MW.tell('บะหมี่พร้อมกินแล้ว')}catch(e){}},NOODMS+500);
   MW.tell('เติมน้ำร้อนแล้ว รอ 3 นาที');return true}catch(e){SS.err++;MW.er('shop','เติมน้ำร้อน',e);return false}};
 function hotM(){try{if(crHit('mwhot'))return;const ST=STM(),n=ST&&ST.has()?((ST.get('bag')||{}).noodle|0):0;menu('มุมน้ำร้อน',[{t:'เติมบะหมี่ถ้วย มี '+n+' ถ้วย',a:'fill'},{t:'ปิดเมนู',a:'x'}],{mw:'hot',ent:x=>{if(!x)return;mode='play';mn=null;if(x.a==='fill')fill();else MW.tell('ปิดเมนู')}})}catch(e){SS.err++;MW.er('shop','เมนูน้ำร้อน',e)}}
 /* ---------- ประตูอัตโนมัติ ---------- */
 const GUIDE=['หยิบของใส่ตะกร้าก่อน แล้วจ่ายที่เคาน์เตอร์','เคาน์เตอร์อยู่ทางตะวันตกของประตู','ตู้แช่อยู่ผนังตะวันออก ชั้นขนมอยู่กลางร้าน','มุมน้ำร้อนอยู่ผนังตะวันตก','มุมกาแฟและตู้อาหารร้อนอยู่หน้าเคาน์เตอร์','ป้ายรับสมัครงานอยู่ข้างประตู'];
 const doorTick=now=>{const s=inStore();if(s===!!SS.in)return;SS.in=s?1:0;if(!MW.inMw){clear();HB.it=null;return}
  if(now-SS.doorT>1200){SS.doorT=now;fx('mwsdoor');if(s)fx('mwchime',.6);act('mwsdoor');
   /* รอบ 212 (ผู้บงการสั่ง 7 ธ.ค. 2569 11:34 "ประตูเลื่อนก็มีแต่เสียงเลื่อน ไม่มีเสียงปิด"): ประตูเลื่อนปิดเองหลังคนเดินผ่าน 2.6 วินาที เสียงปิดเป็นไฟล์บันทึกจริงของประตูบานเดียวกับเสียงเปิด (FilmCow sliding door large close 2 และ 3 ที่มีในเกมแล้ว r_s5close_1 r_s5close_2) */
   try{const A9=MW.sys.audio;if(A9&&A9.play)A9.play('r_s5close_'+(1+Math.floor(Math.random()*2)),{g:.6,bus:'sfx',att:.005,rel:.08,at:2.6})}catch(e){}}
  const W0=Wd();
  if(s){SS.ent++;SS.at=here();const n=unstash();MW.tell('เข้า'+W0.bn(S.x,S.y).s+'แล้ว'+(n?' ตะกร้าเดิมยังอยู่ '+n+' ชิ้น':''));MW.vo('sin')}
  else{SS.out++;const n=stash();if(n){fx('mwput');act('mwput')}MW.tell('ออกจากร้านแล้ว'+(n?' ฝากตะกร้า '+n+' ชิ้นไว้ 10 นาที':''))}};
 const HND={mwcash:cashM,mwcool:coolM,mwmeal:mealM,mwshelf:shelfM,mwhot:hotM};
 const DO={mwcash:'จ่ายเงินที่เคาน์เตอร์',mwcool:'เลือกเครื่องดื่มจากตู้แช่',mwmeal:'เลือกข้าวกล่องจากตู้แช่',mwshelf:'เลือกของจากชั้นวาง',mwhot:'เติมน้ำร้อนใส่บะหมี่ถ้วย'};
 /* รอบ 218: จุดขายหมวดใหม่ 11 จุด (ชนิดจุดและคำบอกอยู่ในตารางสินค้ากลาง) */
 try{const GD=GDS();if(GD)Object.keys(GD.AT).forEach(a=>{if(HND[a])return;HND[a]=()=>secOpen(a);DO[a]=GD.ATDO[a]||'เลือกสินค้า'})}catch(e){MW.er('shop','ตั้งจุดขายหมวดใหม่',e)}
 const put=()=>MW.npcPut(HND,DO);
 const H340='รอบ 340: ตะกร้าร้านสะดวกซื้อใส่ได้ 100 ชิ้น';
 const NB340=['ตะกร้าใส่ได้ 100 ชิ้น เดิม 15 ชิ้น','เลือกจำนวนต่อครั้งได้ 1 5 หรือ 10 ชิ้น อยู่ท้ายเมนูตู้และชั้น','ของในตะกร้าเป็นรายการ กด Enter วางคืนเฉพาะอย่างนั้น','เดินออกโดยยังไม่จ่าย ร้านเก็บตะกร้าไว้ให้ 10 นาที','เคาน์เตอร์บอกว่าเงินขาดเท่าไร และมีใบเสร็จล่าสุดให้ฟัง'];
 const G340=['ของแต่ละอย่างถือได้ไม่เกินที่กระเป๋ารับ ตะกร้าจึงเต็มเร็วขึ้นเมื่อเลือกหลายอย่าง','จำนวนต่อครั้งอยู่ท้ายเมนู กด Enter เปลี่ยนเป็น 1 5 10 วนไป','จำนวนต่อครั้งใช้ตอนวางคืนด้วย','ตะกร้าที่ฝากไว้ ต้องกลับเข้าสาขาเดิมจึงได้คืน','ออกจากโลกปัจจุบันหรือปิดเกม ตะกร้าที่ฝากไว้หายไป ไม่เสียเงิน'];
 const gOpen340=()=>menu('คู่มือตะกร้าร้านสะดวกซื้อ',G340.map(t=>({t})),{ent:x=>{if(x)MW.tell(x.t,1)}});
 const nPut340=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.length)return 0;if(NEWS.some(n=>n&&n.gd==='r340'&&n.h===H340))return 0;newsFix();NEWS.push({id:Math.max(0,...NEWS.filter(n=>n&&Number.isFinite(n.id)).map(n=>n.id))+10,d:'2026-12-26',c:[C_SYS],gd:'r340',h:H340,b:NB340.slice()});newsFix();return 1}catch(e){MW.er('shop','ข่าวรอบ 340',e);return 0}};
 const gPut340=()=>{try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r340===gOpen340)return 0;G0.r340=gOpen340;return 1}catch(e){return 0}};
 const newsOk340=()=>{try{return NEWS.filter(n=>n&&n.gd==='r340').length===1}catch(e){return true}};
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/;
 const ALLT=()=>[...PSRC,...GUIDE,...priceList(),'เคาน์เตอร์คิดเงิน','มุมน้ำร้อน','ฟังของในตะกร้า','วางของคืนทั้งหมด ไม่ซื้อแล้ว','ฟังรายการสินค้าและราคาทั้งร้าน','ใบเสร็จล่าสุด','ตะกร้า 100 ชิ้น 800 บาท','จำนวนต่อครั้ง 10 ชิ้น','ครั้งละ 10 ชิ้น',H340,...NB340,...G340].concat(Object.values(CATN),Object.values(DO),Object.keys(PROD).map(nm));
 const selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};const ST=STM(),L9=LF();
  T(Object.keys(PROD).every(k=>{const P=PROD[k];return Number.isInteger(P.p)&&P.p>=1&&P.p<=500&&!!CATN[P.c]&&!!(ST&&ST.MWI[k])}),'ตารางสินค้าผิด (ราคาเป็นจำนวนเต็มบาท ทุกชิ้นอยู่ในรายการของของร่าง)');
  T(!L9||Object.keys(PROD).every(k=>k==='noodle'||!!L9.FOOD[k]||!!(GDS()&&GDS().usable(k))),'มีสินค้าที่ซื้อแล้วกินไม่ได้และใช้ไม่ได้');
  T(Object.keys(SUB).every(c=>SUB[c].every(s=>!!CATN[s]&&cnt(s)>0))&&Object.keys(PAR).every(s=>!!CATN[s])&&(!GDS()||Object.keys(GDS().AT).every(a=>typeof HND[a]==='function'&&!!DO[a])),'หมวดสินค้าใหม่ของรอบ 218 ไม่ครบ (หมวดย่อย หมวดแม่ หรือจุดขาย)');
  T(Object.keys(CATN).every(c=>Object.keys(PROD).some(k=>PROD[k].c===c)),'มีตู้หรือชั้นที่ไม่มีสินค้า');
  T(!ST||(Number.isInteger(ST.BN)&&KMAX>=20&&KMAX<=ST.BN-2),'เพดานจำนวนชนิดของในกระเป๋าของร้านเกินที่ศูนย์กลางสถานะรับได้');
  {/* รอบ 340: ตะกร้าเต็มด้วยสินค้า 100 ชนิดที่ชื่อยาวที่สุด แบ่งลงบัญชีแล้วทุกชุดไม่ถูกสมุดตัดท้าย ครบทุกชิ้น ยอดเงินเท่าเดิม */const it={};Object.keys(PROD).sort((a,b)=>b.length-a.length).slice(0,MAXB).forEach(k=>{it[k]=1});const L=parts(it),o={};L.forEach(c=>Object.keys(c).forEach(k=>{o[k]=(o[k]|0)+c[k]}));
   T(L.length>1&&L.every(c=>mlWhy('mshop,'+lsT(c))==='mshop,'+lsT(c))&&JSON.stringify(o)===JSON.stringify(it)&&L.reduce((a,c)=>a+sumOf(c),0)===sumOf(it)&&parts({water:2}).length===1,'แบ่งรายการซื้อลงบัญชีไม่ครบ')}
  T(good({water:MAXB})&&!good({water:MAXB+1})&&!good({water:1.5})&&!good({zz:1})&&STEPS.includes(Q9.n),'ตัวตรวจของในตะกร้าผิด');
  {const o=B.it,n0=B.n,s0=B.sum;B.it={water:2,rice:1};T(total()===61&&B.n===3,'คิดราคารวมผิด');B.it=o;B.n=n0;B.sum=s0}
  return F};
 /* ข่าว F5 และคู่มือของรอบ 340 (แบบเดียวกับรอบ 335) */
 MW.reg('shop',{Q9,HB,RC,STEPS,good,parts,lsT,stash,unstash,basketMenu,putBack,nPut340,gPut340,newsOk340,PROD,PSRC,CATN,MAXB,KMAX,B,SS,nm,total,clear,inStore,pickOne,shelfMenu,shelfItems,pay,buyOne,ret,priceList,fill,doorTick,GUIDE,HND,DO,put,selfT,ALLT,CAT0,SUB,PAR,cnt,grpMenu,secOpen,pickSnd,pickTxt,
  init:()=>{put();gPut340()},start:()=>{nPut340();gPut340();setTimeout(()=>{nPut340();gPut340()},3000)},
  tick:now=>{try{doorTick(now)}catch(e){SS.err++;MW.er('shop','ประตูร้าน',e)}},
  enter:()=>{SS.in=inStore()?1:0;SS.at=SS.in?here():''},
  leave:()=>{SS.in=0;clear();HB.it=null},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน ร้านสะดวกซื้อ: '+w));ALLT().forEach(t=>{if(MW.txtBad(t)||BAD.test(t))is.push('โลกปัจจุบัน ร้านสะดวกซื้อ: ข้อความเสีย '+String(t).slice(0,40))})}catch(e){is.push('โลกปัจจุบัน ร้านสะดวกซื้อ: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'shop'},o||{}));
 R('s_npc','เคาน์เตอร์ ตู้แช่ ชั้นวาง และมุมน้ำร้อนของร้านสะดวกซื้อ กด Enter ได้',()=>MW.npcOk(HND,DO),()=>{put()});
 R('s_self','ข้อทดสอบตัวเองของตารางสินค้าและการคิดราคา',()=>selfT().length===0,null,{s:1});
 R('s_basket','ของในตะกร้ามีได้เฉพาะตอนอยู่ในร้าน จำนวนไม่เกินที่ตะกร้าใส่ได้ ทุกชิ้นเป็นสินค้าของร้าน',()=>(!Object.keys(B.it).length||inStore())&&good(B.it)&&STEPS.includes(Q9.n),()=>{if(!STEPS.includes(Q9.n))Q9.n=1;stash();if(inStore())unstash()},{g:1500});
 R('s_hold','ตะกร้าที่ร้านเก็บไว้ให้ถูกต้องและไม่เกินเวลา',()=>HB.it===null||(good(HB.it)&&!!HB.at&&Date.now()-HB.t<HOLDMS+8000&&HB.t<=Date.now()+1000),()=>{HB.it=null;HB.t=0},{g:4000});
 R('s_news340','ข่าวและคู่มือรอบ 340 ครบ',()=>!MW.started||Date.now()-MW.started<8000||(newsOk340()&&!!window.__GOPEN&&window.__GOPEN.r340===gOpen340),()=>{nPut340();gPut340()},{g:4000});
 /* รอบ 378 (งาน 35 B378-08): ก้าวเข้าออกประตูพอดีจังหวะตรวจไม่ใช่ความผิด ให้ลูปเกมเดินครบสองรอบก่อนฟ้อง และตัวซ่อมเปิดประตูจริง (มีเสียงประตูและข้อความเข้าร้าน) เดิมตั้งค่าเฉยๆ เสียงประตูกับข้อความจึงหาย */
 R('s_door','สถานะอยู่ในร้านตรงกับตำแหน่งจริง',()=>{if(!!SS.in===inStore()){SS.dk=0;return true}if(!SS.dk)SS.dk=MW.ticks+1;return MW.ticks+1-SS.dk<2},()=>{SS.dk=0;doorTick(Date.now())},{g:2000});
 R('s_err','ระบบร้านสะดวกซื้อไม่ผิดพลาด',()=>SS.err===0,null);
})()}catch(e){console.error('R209 shop',e);try{bugLog('รอบ 209','ร้านสะดวกซื้อโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('shop','ตั้งไฟล์',e)}catch(x){}}
