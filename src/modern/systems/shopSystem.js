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
 const MAXB=15,NOODMS=180000;
 const B={it:{},n:0,sum:0};
 const SS={in:0,doorT:0,ent:0,out:0,buy:0,spent:0,ret:0,err:0,greet:0,nood:0};
 const nm=id=>{const P=PROD[id];if(P&&P.sn)return P.sn;const ST=STM(),d=ST&&ST.MWI[id];return d?d.n:id};
 const un=id=>{const ST=STM(),d=ST&&ST.MWI[id];return d?d.u:'ชิ้น'};
 const total=()=>{let s=0,n=0;Object.keys(B.it).forEach(k=>{s+=PROD[k].p*B.it[k];n+=B.it[k]});B.n=n;B.sum=s;return s};
 const basketTxt=()=>{total();if(!B.n)return 'ตะกร้าว่าง';return 'ในตะกร้ามี '+Object.keys(B.it).map(k=>nm(k)+' '+B.it[k]+' '+un(k)).join(' ')+' รวม '+B.n+' ชิ้น ราคา '+B.sum+' บาท'};
 const clear=()=>{B.it={};B.n=0;B.sum=0};
 const inStore=()=>{try{const W0=Wd();if(!W0||!MW.inMw)return false;return W0.inR(S.x-W0.X0,S.y-W0.Y0,W0.STO.b)}catch(e){return false}};
 const fx=(g,dl,gn)=>{try{const A9=AUS();return A9?A9.fx(g,dl,gn):false}catch(e){return false}};
 const act=c=>{try{if(HOOK.mpAct)HOOK.mpAct(c)}catch(e){}};
 /* ---------- หยิบของใส่ตะกร้า ---------- */
 const pickOne=id=>{try{const P=PROD[id],ST=STM();if(!P||!ST||!ST.has())return false;if(!inStore()){MW.tell('ต้องอยู่ในร้านก่อนจึงหยิบของได้');return false}total();
   if(B.n>=MAXB){MW.tell('ตะกร้าเต็มแล้ว ใส่ได้ไม่เกิน '+MAXB+' ชิ้น ไปจ่ายเงินที่เคาน์เตอร์ก่อน');return false}
   const have=(ST.get('bag')||{})[id]|0,mx=ST.MWI[id]?ST.MWI[id].mx:99;if(have+(B.it[id]|0)+1>mx){MW.tell('เจ้าถือ'+nm(id)+'ได้ไม่เกิน '+mx+' '+un(id)+' ในกระเป๋ามีอยู่แล้ว '+have+' '+un(id));return false}
   B.it[id]=(B.it[id]|0)+1;total();fx(P.c==='cool'?'mwpickb':'mwpickp');act('mwpick');
   MW.tell('หยิบ'+nm(id)+'ใส่ตะกร้า ราคา '+P.p+' บาท ในตะกร้ามี '+B.n+' ชิ้น รวม '+B.sum+' บาท');return true}catch(e){SS.err++;MW.er('shop','หยิบของ',e);return false}};
 const shelfItems=c=>Object.keys(PROD).filter(k=>PROD[k].c===c).map(k=>({t:nm(k)+' ราคา '+PROD[k].p+' บาท'+(B.it[k]?' ในตะกร้า '+B.it[k]+' '+un(k):''),k})).concat([{t:'ฟังของในตะกร้า',a:'bk'},{t:'ปิดเมนู',a:'x'}]);
 const shelfMenu=c=>{try{menu(CATN[c],shelfItems(c),{mw:'shelf',cat:c,ent:x=>{if(!x)return;if(x.a==='bk')return MW.tell(basketTxt()+' จ่ายเงินได้ที่เคาน์เตอร์คิดเงิน',1);if(x.a==='x'){mode='play';mn=null;return MW.tell('ปิดเมนู')}
    pickOne(x.k);if(mode==='menu'&&mn&&mn.mw==='shelf'){const i=mn.i;mn.items=shelfItems(c);mn.i=Math.min(i,mn.items.length-1)}}})}catch(e){SS.err++;MW.er('shop','เมนูชั้นวาง',e)}};
 function coolM(){shelfMenu('cool')}function mealM(){shelfMenu('meal')}function shelfM(){shelfMenu('shelf')}
 /* ---------- จ่ายเงิน ---------- */
 const priceList=()=>Object.keys(CATN).map(c=>CATN[c]+' '+Object.keys(PROD).filter(k=>PROD[k].c===c).map(k=>nm(k)+' '+PROD[k].p+' บาท').join(' ')).join(' ');
 const pay=()=>{try{const ST=STM(),E=EC();if(!ST||!ST.has()||!E)return false;total();if(!B.n){MW.tell('ตะกร้าว่าง ยังไม่มีของให้คิดเงิน');return false}
   if(!inStore()){clear();MW.tell('ต้องจ่ายเงินที่เคาน์เตอร์ในร้าน');return false}
   const cash=E.cash();if(cash===null||cash<B.sum){MW.tell('เงินสดไม่พอ ของในตะกร้าราคา '+B.sum+' บาท เจ้ามี'+(E.cashTxt()||'เงินสด 0 บาท')+' ขาดอีก '+(B.sum-(cash||0))+' บาท วางของคืนบางชิ้น หรือไปทำงานหาเงินก่อน กด G ดูงาน');return false}
   const it=Object.assign({},B.it),sum=B.sum,n=B.n,heat=Object.keys(it).some(k=>PROD[k].heat);
   const ok=ST.tx(d=>{if(!(d.cash>=sum))return false;d.cash-=sum;Object.keys(it).forEach(k=>{d.bag[k]=(d.bag[k]|0)+it[k]})},true);
   if(!ok){MW.tell('คิดเงินไม่สำเร็จ ของยังอยู่ในตะกร้า ลองใหม่อีกครั้ง');return false}
   clear();SS.buy++;SS.spent+=sum;const k=Math.min(n,6);for(let i=0;i<k;i++){fx('mwput',i*.4);fx('mwbeep',i*.4+.2)}let t=k*.4+.2;if(heat){fx('mwmicro',t+.5);t+=1.6}fx('mwrcpt',t+.2);fx('mwbag',t+.9);act('mwpay');
   MW.tell('พนักงานสแกนสินค้า '+n+' ชิ้น รวม '+sum+' บาท '+(heat?'อุ่นข้าวกล่องให้จนร้อน ':'')+'เจ้าจ่ายเงินสด รับของใส่ถุง พนักงานกล่าวว่า ขอบคุณค่ะ '+(E.cashTxt()?E.cashTxt().replace(/^เงินสด/,'เงินสดคงเหลือ'):'')+' กด V เพื่อกินหรือดื่ม');return true}catch(e){SS.err++;MW.er('shop','จ่ายเงิน',e);return false}};
 const ret=()=>{total();const n=B.n;clear();if(n){SS.ret+=n;fx('mwput')}return n};
 function cashM(){try{total();const E=EC();const it=B.n?[{t:'จ่ายเงิน '+B.sum+' บาท ของ '+B.n+' ชิ้น เจ้ามี'+((E&&E.cashTxt())||'เงินสด 0 บาท'),a:'pay'},{t:'ฟังของในตะกร้า',a:'bk'},{t:'วางของคืนทั้งหมด ไม่ซื้อแล้ว',a:'ret'},{t:'ฟังรายการสินค้าและราคาทั้งร้าน',a:'pl'},{t:'ปิดเมนู',a:'x'}]
    :[{t:'ตะกร้ายังว่าง เลือกของจากตู้แช่หรือชั้นวางก่อน แล้วกลับมาจ่ายเงินที่นี่',a:'i'},{t:'ฟังรายการสินค้าและราคาทั้งร้าน',a:'pl'},{t:'ปิดเมนู',a:'x'}];
   menu('เคาน์เตอร์คิดเงิน',it,{mw:'cash',ent:x=>{if(!x)return;if(x.a==='bk')return MW.tell(basketTxt(),1);if(x.a==='pl')return MW.tell(priceList(),1);if(x.a==='i')return MW.tell(x.t,1);mode='play';mn=null;
    if(x.a==='pay')pay();else if(x.a==='ret'){const n=ret();MW.tell(n?'เจ้าวางของ '+n+' ชิ้นคืนที่เคาน์เตอร์ ไม่ได้ซื้อ':'ตะกร้าว่างอยู่แล้ว')}else MW.tell('ปิดเมนู')}})}catch(e){SS.err++;MW.er('shop','เมนูเคาน์เตอร์',e)}}
 /* ---------- มุมน้ำร้อน ---------- */
 const fill=()=>{try{const ST=STM(),L9=LF();if(!ST||!ST.has())return false;const b=ST.get('bag')||{};if(!((b.noodle|0)>0)){MW.tell('เจ้าไม่มีบะหมี่ถ้วยที่ยังไม่ได้เติมน้ำร้อน หยิบได้ที่ชั้นขนมกลางร้าน แล้วจ่ายเงินก่อน');return false}
   const mx=ST.MWI.noodleh.mx;if((b.noodleh|0)>=mx){MW.tell('เจ้าถือบะหมี่ที่เติมน้ำร้อนแล้วได้ไม่เกิน '+mx+' ถ้วย กินของเดิมก่อน');return false}
   const ok=ST.tx(d=>{if(!(d.bag.noodle>0))return false;d.bag.noodle--;if(d.bag.noodle===0)delete d.bag.noodle;d.bag.noodleh=(d.bag.noodleh|0)+1},true);if(!ok){MW.tell('เติมน้ำร้อนไม่สำเร็จ ลองใหม่อีกครั้ง');return false}
   SS.nood++;if(L9)L9.L.noodT=Date.now()+NOODMS;fx('mwbox');fx('mwpour',.5);act('mwhot');
   setTimeout(()=>{try{const T2=STM();/* เติมถ้วยใหม่ซ้อนเข้ามาระหว่างรอ เวลาถูกเลื่อนออกไป ตัวจับเวลาของถ้วยก่อนต้องไม่บอกว่าพร้อม (ถ้วยล่าสุดมีตัวจับเวลาของตัวเอง) */if(MW.inMw&&T2&&T2.has()&&((T2.get('bag')||{}).noodleh|0)>0&&(!L9||Date.now()>=L9.L.noodT-800))MW.tell('บะหมี่ถ้วยครบ 3 นาทีแล้ว เส้นนุ่มกำลังดี กด V เลือกกินได้')}catch(e){}},NOODMS+500);
   MW.tell('เจ้าฉีกฝาบะหมี่ถ้วย เติมน้ำร้อนจนถึงขีด ปิดฝาไว้ รอ 3 นาทีให้เส้นนุ่ม แล้วกด V เลือกกิน');return true}catch(e){SS.err++;MW.er('shop','เติมน้ำร้อน',e);return false}};
 function hotM(){try{const ST=STM(),n=ST&&ST.has()?((ST.get('bag')||{}).noodle|0):0;menu('มุมน้ำร้อน',[{t:'เติมน้ำร้อนใส่บะหมี่ถ้วย เจ้ามี '+n+' ถ้วยที่ยังไม่ได้เติม',a:'fill'},{t:'ปิดเมนู',a:'x'}],{mw:'hot',ent:x=>{if(!x)return;mode='play';mn=null;if(x.a==='fill')fill();else MW.tell('ปิดเมนู')}})}catch(e){SS.err++;MW.er('shop','เมนูน้ำร้อน',e)}}
 /* ---------- ประตูอัตโนมัติ ---------- */
 const GUIDE='ตู้แช่เครื่องดื่มและตู้แช่ข้าวกล่องอยู่ติดผนังด้านตะวันออก ชั้นขนมอยู่กลางร้าน เคาน์เตอร์คิดเงินอยู่ทางตะวันตกของประตู มุมน้ำร้อนอยู่ติดผนังด้านตะวันตก ป้ายรับสมัครงานอยู่ข้างประตู กด M เลือกจุดในร้านแล้วเดินไปได้ หยิบของใส่ตะกร้าก่อน แล้วไปจ่ายเงินที่เคาน์เตอร์';
 const doorTick=now=>{const s=inStore();if(s===!!SS.in)return;SS.in=s?1:0;if(!MW.inMw){clear();return}
  if(now-SS.doorT>1200){SS.doorT=now;fx('mwsdoor');if(s)fx('mwchime',.6);act('mwsdoor');
   /* รอบ 212 (ผู้บงการสั่ง 7 ธ.ค. 2569 11:34 "ประตูเลื่อนก็มีแต่เสียงเลื่อน ไม่มีเสียงปิด"): ประตูเลื่อนปิดเองหลังคนเดินผ่าน 2.6 วินาที เสียงปิดเป็นไฟล์บันทึกจริงของประตูบานเดียวกับเสียงเปิด (FilmCow sliding door large close 2 และ 3 ที่มีในเกมแล้ว r_s5close_1 r_s5close_2) */
   try{const A9=MW.sys.audio;if(A9&&A9.play)A9.play('r_s5close_'+(1+Math.floor(Math.random()*2)),{g:.6,bus:'sfx',att:.005,rel:.08,at:2.6})}catch(e){}}
  const W0=Wd();
  if(s){SS.ent++;const first=!SS.greet;SS.greet=1;MW.tell('ประตูกระจกอัตโนมัติเลื่อนเปิด เสียงกระดิ่งดัง เจ้าเข้ามาใน'+W0.STO.n+' อากาศเย็นจากเครื่องปรับอากาศ พนักงานกล่าวว่า สวัสดีค่ะ ยินดีต้อนรับค่ะ'+(first?' '+GUIDE:''))}
  else{SS.out++;const n=ret();MW.tell('ประตูกระจกอัตโนมัติเลื่อนเปิด เจ้าออกมาที่ลานหน้าร้าน'+(n?' ของในตะกร้า '+n+' ชิ้นที่ยังไม่ได้จ่ายเงิน เจ้าวางคืนไว้ที่เคาน์เตอร์แล้ว':''))}};
 const HND={mwcash:cashM,mwcool:coolM,mwmeal:mealM,mwshelf:shelfM,mwhot:hotM};
 const DO={mwcash:'จ่ายเงินที่เคาน์เตอร์',mwcool:'เลือกเครื่องดื่มจากตู้แช่',mwmeal:'เลือกข้าวกล่องจากตู้แช่',mwshelf:'เลือกของจากชั้นวาง',mwhot:'เติมน้ำร้อนใส่บะหมี่ถ้วย'};
 const put=()=>MW.npcPut(HND,DO);
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/;
 const ALLT=()=>[PSRC,GUIDE,priceList(),'เคาน์เตอร์คิดเงิน','มุมน้ำร้อน','ฟังของในตะกร้า','วางของคืนทั้งหมด ไม่ซื้อแล้ว','ฟังรายการสินค้าและราคาทั้งร้าน'].concat(Object.values(CATN),Object.values(DO),Object.keys(PROD).map(nm));
 const selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};const ST=STM(),L9=LF();
  T(Object.keys(PROD).every(k=>{const P=PROD[k];return Number.isInteger(P.p)&&P.p>=1&&P.p<=500&&!!CATN[P.c]&&!!(ST&&ST.MWI[k])}),'ตารางสินค้าผิด (ราคาเป็นจำนวนเต็มบาท ทุกชิ้นอยู่ในรายการของของร่าง)');
  T(!L9||Object.keys(PROD).every(k=>k==='noodle'||!!L9.FOOD[k]),'มีสินค้าที่ซื้อแล้วกินไม่ได้');
  T(Object.keys(CATN).every(c=>Object.keys(PROD).some(k=>PROD[k].c===c)),'มีตู้หรือชั้นที่ไม่มีสินค้า');
  {const o=B.it,n0=B.n,s0=B.sum;B.it={water:2,rice:1};T(total()===61&&B.n===3,'คิดราคารวมผิด');B.it=o;B.n=n0;B.sum=s0}
  return F};
 MW.reg('shop',{PROD,PSRC,CATN,MAXB,B,SS,nm,total,basketTxt,clear,inStore,pickOne,shelfMenu,shelfItems,pay,ret,priceList,fill,doorTick,GUIDE,HND,DO,put,selfT,ALLT,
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
