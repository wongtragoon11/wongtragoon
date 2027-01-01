/* ===== รอบ 394 ไฟล์ src/modern/systems/kitchenSystem.js ครัวจริง ทำอาหารเองทีละขั้น กฎเหล็กข้อ 64 (ผู้บงการสั่งงาน 44 กลุ่ม 2 เมื่อ 2 ม.ค. 2570 02:20 "ครัวทำอาหารเอง") =====
   1 ครัวทุกครัวในบ้านและคอนโดใช้ไฟล์นี้ไฟล์เดียว Enter ที่ครัวเลือกว่าจะจับอะไร กาต้มน้ำ ไมโครเวฟ เขียง เตา ตู้เย็น ทุกอย่างทำงานของมันเองพร้อมกันได้ ต้มน้ำไปหั่นผักไปได้ เดินไปที่อื่นแล้วกลับมาได้
   2 กาต้มน้ำ: เติมน้ำ กดสวิตช์ รอเดือดจริง กาตัดไฟเอง ฉีกบะหมี่ถ้วยแล้วเทน้ำเอง  ไมโครเวฟ: เปิดประตู วาง ปิด ตั้งเวลา เริ่ม หยิบออก น้อยไปยังเย็น นานไปแห้ง
   3 เขียง: หยิบผักจากสวนของตัวเองในกระเป๋า ล้าง หั่นทีละครั้ง  เตา: ตั้งกระทะ จุดไฟ ใส่น้ำมัน ใส่ผักตอนร้อน คนเอง ปรุง ปิดไฟ ตักใส่จาน ไม่คนก็ไหม้ ตั้งหม้อต้มบะหมี่ใส่ผักก็ได้
   4 จานที่ทำเสร็จถือไปนั่งกินทีละคำ (นั่งด้วย Z แล้ว Enter) อิ่มตามฝีมือ ไม่เข้ากระเป๋า ขายไม่ได้ จึงไม่มีเงินหรือของงอก ผักและบะหมี่หายจากกระเป๋าด้วยเหตุ meat (กินหรือดื่ม) ซึ่งเซิร์ฟเวอร์รู้จักอยู่แล้ว
   5 คนรอบตัวได้ยินด้วยรหัส hmka.. (ตาราง AC ของ estateSystem.js) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const W1=MW.sys.world;if(!W1)throw new Error('ไม่มีระบบแผนที่');
 const D={err:0,act:0,dish:0,burn:0},K0=()=>({w:0,on:0,t:0,hot:0,cup:0}),M0=()=>({o:0,id:'',s:0,run:0,ht:0}),V0=()=>({id:'',w:0,c:0}),F0=()=>({pan:'',g:0,oil:0,sea:0,wa:0,v:'',nd:0,h:0,c:0,b:0,ls:0,m:0}),U={id:'',P:null,K:K0(),M:M0(),V:V0(),F:F0(),dish:null,hot:null,bz:0,nT:0,ns:0,nb:0,on:'',near:null,qT:0};
 const bad=(w,e)=>{D.err++;MW.er('kitchen',w,e)},tell=(t,i)=>MW.tell(t,i===undefined?1:i),AUS=()=>MW.sys.audio,LF=()=>MW.sys.life,HM=()=>MW.sys.home,ES=()=>MW.sys.estate,ST=()=>{const q=MW.sys.state&&MW.sys.state.ST;return q&&q.has()?q:null};
 const fx=(g,at,gn)=>{try{const A=AUS();return !!(A&&A.fx&&A.fx(g,at||0,gn))}catch(e){return false}},net=c=>{try{if(HOOK.mpAct)HOOK.mpAct(c)}catch(e){}},snd=(g,c,gn)=>{fx(g,0,gn);if(c)net(c)};
 const bag=id=>{const s=ST();return s?((s.get('bag')||{})[id]|0):0},nm=id=>{const s=ST(),d=s&&s.MWI&&s.MWI[id];return d?d.n:id},VEG=()=>{const F=MW.sys.farm;return F&&F.CR?F.CR:[]},vOf=id=>VEG().find(c=>c.o===id)||null,FRY=['mg','cs','kl','yb','cb'],RAW=['lt','cu'];
 const use=id=>{const s=ST();return !!s&&s.tx(d=>{if(!((d.bag[id]|0)>0))return false;s.why('meat,'+id);d.bag[id]--;if(!d.bag[id])delete d.bag[id]},true)};
 /* ---------- ครัวที่ยืนอยู่ ---------- */
 const kit=()=>{try{if(!MW.inMw)return null;const h=HM();if(W1.loc(S.x,S.y)){if(!h||!h.H||!h.H.in)return null;const o=h.cur?h.cur():null;/* จุดที่ใกล้ที่สุดเท่านั้น ยืนตรงประตูห้องที่ติดครัว Enter เป็นของประตู */return o&&o.ck==='kitch'?{id:'cd'+h.H.z,P:[o.x,o.y],cd:1,n:'มุมครัว'}:null}
  const w=W.find(w=>w.npc==='mwek'&&w.kid&&Math.max(Math.abs(w.x-S.x),Math.abs(w.y-S.y))<=1);return w?{id:w.kid+'|'+w.x+','+w.y,P:[w.x,w.y],kid:w.kid,n:w.n||'ครัว',w}:null}catch(e){bad('หาครัว',e);return null}};
 const into=k=>{if(U.id===k.id)return;if(U.id&&(U.F.g||U.K.on))tell('เตาหรือกาที่ครัวเดิมปิดแล้ว',0);U.id=k.id;U.P=k.P.slice();U.K=K0();U.M=M0();U.V=V0();U.F=F0()};
 const live=k=>{if(k.cd)return '';const E=ES();return E&&E.liveT?E.liveT(k.kid):''};
 const hold=ms=>{U.bz=Date.now()+ms},shut=()=>{if(mode==='menu'){mode='play';mn=null}};
 const open=(t,it,nx,f,top)=>{it=it.concat([top?{t:'พอแค่นี้',a:'x'}:{t:'จับอย่างอื่นในครัว',a:'k'}]);const i=Math.max(0,it.findIndex(x=>x.a===nx));if(mode==='menu'&&mn&&mn.o&&mn.o.mw==='kit9')mn.t=t;menu(t,it,{mw:'kit9',i,ent:x=>{if(!x)return;if(x.a==='x'){shut();return}const k=kit();if(!k){shut();return tell('อยู่ไกลครัวแล้ว')}if(Date.now()<U.bz)return tell('มือยังไม่ว่าง');D.act++;if(x.a==='k')return main();f(x.a,x)}})};
 /* ---------- หน้าแรกของครัว ---------- */
 const kT=()=>U.K.hot?'น้ำเดือดแล้ว':U.K.on?'กำลังต้ม':U.K.w?'มีน้ำ ยังไม่เปิด':'ว่าง',mT=()=>U.M.run?'กำลังอุ่น':U.M.id?'มีของอยู่ข้างใน':'ว่าง',vT=()=>U.V.id?(U.V.c>=4?'หั่นเสร็จแล้ว':U.V.w?'ล้างแล้ว':'ยังไม่ล้าง'):'ว่าง',fT=()=>{const F=U.F;return !F.pan?'ว่าง':(F.pan==='pan'?'กระทะ':'หม้อ')+(F.g?F.g>1?' ไฟแรง':' ไฟอ่อน':' ไฟปิด')+(F.v||F.nd?' '+doneT():'')};
 const doneT=()=>{const F=U.F;return F.b>=60?'ไหม้แล้ว':F.c>=170?(F.pan==='pan'?'เละแล้ว':'อืดแล้ว'):F.c>=90?'สุกกำลังดี':F.c>=50?'เริ่มสุก':'ยังดิบ'};
 const main=t=>{const k=kit();if(!k)return false;into(k);const it=[];if(U.dish)it.push({t:'กิน'+U.dish.n+' เหลือ '+U.dish.q+' คำ',a:'d'});if(U.hot)it.push({t:'กิน'+nm(U.hot.id).replace(/ อุ่นแล้ว$/,'')+'ที่อุ่นแล้ว',a:'h'});it.push({t:'กาต้มน้ำ '+kT(),a:'ka'},{t:'ไมโครเวฟ '+mT(),a:'mi'},{t:'เขียงและอ่างล้างผัก '+vT(),a:'ve'},{t:'เตา '+fT(),a:'st'},{t:k.cd?'ตู้เย็น':'ตู้เย็นและตู้เก็บของ',a:'fr'});
  open(t||k.n.replace(/ \(.*$/,''),it,'',a=>{if(a==='d')return bite(1);if(a==='h')return eatHot();if(a==='ka')return kM();if(a==='mi')return mM();if(a==='ve')return vM();if(a==='st')return sM();if(a==='fr'){if(k.cd){shut();return HM().fridge()}return ES().store(k.kid)}},1);return true};
 /* ---------- กาต้มน้ำ ---------- */
 const BOIL=38000,NOOD=180000,kNext=()=>{const K=U.K;return K.hot?(K.cup?'po':bag('noodle')?'cu':'k'):!K.w?'wa':!K.on?'on':bag('noodle')&&!K.cup?'cu':'k'};
 const kM=t=>{const K=U.K;open(t||'กาต้มน้ำ '+kT(),[{t:'เติมน้ำใส่กา',a:'wa'},K.on?{t:'ปิดสวิตช์กา',a:'of'}:{t:'กดสวิตช์กา',a:'on'},{t:'ฉีกบะหมี่ถ้วย ใส่เครื่องปรุง',a:'cu'},{t:'เทน้ำร้อนใส่ถ้วย',a:'po'}],kNext(),kD)};
 const kD=a=>{const K=U.K;let t='';if(a==='wa'){if(K.on)t='กาทำงานอยู่ ปิดสวิตช์ก่อน';else if(K.w)t='ในกามีน้ำอยู่แล้ว';else{K.w=1;K.hot=0;snd('mwfill','hmkt');hold(4600);t='เติมน้ำแล้ว'}}
  else if(a==='on'){if(!K.w)t='กาไม่มีน้ำ เติมน้ำก่อน';else if(K.hot)t='น้ำเดือดอยู่แล้ว';else{K.on=1;K.t=Date.now();fx('mwclick');hold(400);t='กาเริ่มต้มแล้ว ราว 40 วินาที ไปทำอย่างอื่นก่อนได้'}}
  else if(a==='of'){K.on=0;fx('mwclick');t='ปิดกาแล้ว'}
  else if(a==='cu'){if(K.cup)t='ฉีกถ้วยไว้แล้ว';else if(!bag('noodle'))t='ไม่มีบะหมี่ถ้วย ซื้อที่ร้านสะดวกซื้อ';else{K.cup=1;snd('mwwrap','hmkaw');hold(1800);t='ใส่เครื่องปรุงในถ้วยแล้ว'}}
  else if(a==='po'){if(!K.hot)t=K.on?'น้ำยังไม่เดือด':'ยังไม่ได้ต้มน้ำ';else if(!K.cup)t='ฉีกบะหมี่ถ้วยก่อน';else{const s=ST(),mx=s&&s.MWI.noodleh&&s.MWI.noodleh.mx||3;if(bag('noodleh')>=mx)t='ถือบะหมี่ที่เติมน้ำแล้วได้ไม่เกิน '+mx+' ถ้วย';else if(s&&s.tx(d=>{if(!(d.bag.noodle>0))return false;s.why('mwnd');d.bag.noodle--;if(!d.bag.noodle)delete d.bag.noodle;d.bag.noodleh=(d.bag.noodleh|0)+1},true)){K.w=0;K.hot=0;K.cup=0;snd('mwpour','hmkap');hold(2600);const L=LF();if(L&&L.L)L.L.noodT=Date.now()+NOOD;U.nd=Date.now()+NOOD;t='เทน้ำใส่ถ้วย ปิดฝาแล้ว รอ 3 นาที'}else{K.cup=0;t='บะหมี่ถ้วยไม่อยู่ในกระเป๋าแล้ว'}}}
  kM(t)};
 /* ---------- ไมโครเวฟ ---------- */
 const meals=()=>{const s=ST();return s?s.bagList().filter(a=>/ อุ่นแล้ว$/.test(nm(a[0]))):[]},mNext=()=>{const M=U.M;return M.run?'k':M.ht?(M.o?'ou':'do'):M.id?(M.o?'do':M.s<30?'+':'go'):M.o?'in0':'do'};
 const mM=t=>{const M=U.M,it=[{t:M.o?'ปิดประตูไมโครเวฟ':'เปิดประตูไมโครเวฟ',a:'do'}];if(!M.id)meals().slice(0,6).forEach((a,i)=>it.push({t:'วาง'+nm(a[0]).replace(/ อุ่นแล้ว$/,'')+'เข้าไป',a:'in'+i,id:a[0]}));else it.push({t:'หยิบ'+nm(M.id).replace(/ อุ่นแล้ว$/,'')+'ออก',a:'ou'});it.push({t:'เพิ่มเวลา 10 วินาที',a:'+'},M.run?{t:'กดหยุด',a:'sp'}:{t:'กดเริ่ม '+M.s+' วินาที',a:'go'});open(t||'ไมโครเวฟ '+mT(),it,mNext(),mD)};
 const mStop=()=>{const M=U.M;M.ht+=Math.min(M.s,Math.round((Date.now()-M.run)/1000));M.run=0;M.s=0};
 const mD=(a,x)=>{const M=U.M;let t='';if(a==='do'){if(M.run)mStop();M.o=M.o?0:1;fx(M.o?'mwmwo':'mwmwc');net('hmmw');hold(500);t=M.o?'เปิดประตูแล้ว':'ปิดประตูแล้ว'}
  else if(/^in/.test(a)){if(!M.o)t='ประตูปิดอยู่ เปิดก่อน';else if(!(bag(x.id)>0))t='ของไม่อยู่ในกระเป๋าแล้ว';else{M.id=x.id;M.ht=0;M.s=0;fx('mwput');hold(700);t='วางเข้าไปแล้ว'}}
  else if(a==='ou'){if(!M.o)t='ประตูปิดอยู่ เปิดก่อน';else{const h=M.ht;U.hot=h>=10?{id:M.id,h}:null;fx('mwbox');hold(700);t=h<10?'หยิบออกแล้ว ยังไม่ได้อุ่น':h<30?'หยิบออกแล้ว ยังเย็นอยู่ตรงกลาง':h<=60?'หยิบออกแล้ว ร้อนกำลังดี':'หยิบออกแล้ว แห้งและร้อนเกินไป';M.id='';M.ht=0;M.s=0;if(U.hot)return main(t)}}
  else if(a==='+'){if(M.run)t='เครื่องทำงานอยู่';else{M.s=Math.min(180,M.s+10);fx('mwkey');hold(150);t=M.s+' วินาที'}}
  else if(a==='go'){if(M.o)t='ประตูเปิดอยู่ ปิดก่อน';else if(!M.id)t='ข้างในว่าง';else if(!M.s)t='ยังไม่ได้ตั้งเวลา';else{M.run=Date.now();fx('mwkey');hold(300);t='เริ่มอุ่น '+M.s+' วินาที ไปทำอย่างอื่นก่อนได้'}}
  else if(a==='sp'){mStop();fx('mwkey');t='หยุดแล้ว'}
  mM(t)};
 const eatHot=()=>{const h=U.hot;if(!h)return;const L=LF();if(!L)return;shut();if(!(bag(h.id)>0)){U.hot=null;return tell('ของไม่อยู่ในกระเป๋าแล้ว')}if(L.eat(h.id)){U.hot=null;if(h.h>=30&&h.h<=60)L.add({ene:20})}};
 /* ---------- เขียงและอ่างล้างผัก ---------- */
 const vegs=()=>VEG().filter(c=>bag(c.o)>0),vNext=()=>{const V=U.V;return !V.id?'v0':!V.w?'wa':V.c<4?'cu':RAW.includes(vOf(V.id).k)?'sa':'k'};
 const vM=t=>{const V=U.V,it=[];if(!V.id){const L=vegs();L.slice(0,9).forEach((c,i)=>it.push({t:'หยิบ'+c.n+' มี '+bag(c.o)+' กิโลกรัม',a:'v'+i,id:c.o}));if(!L.length)it.push({t:'ไม่มีผัก ปลูกและเก็บจากแปลงผักของคุณ',a:'no'})}else{it.push({t:'ล้าง'+vOf(V.id).n,a:'wa'},{t:'หั่น'+vOf(V.id).n,a:'cu'});if(RAW.includes(vOf(V.id).k))it.push({t:'คลุกน้ำสลัดใส่จาน',a:'sa'});it.push({t:'ทิ้งผักบนเขียง',a:'th'})}open(t||'เขียง '+vT(),it,vNext(),vD)};
 const vD=(a,x)=>{const V=U.V;let t='';if(a==='no')return tell(x.t);if(/^v\d$/.test(a)){if(!use(x.id))t='หยิบไม่สำเร็จ';else{V.id=x.id;V.w=0;V.c=0;fx('mwpickp');hold(700);t='วาง'+vOf(x.id).n+'บนเขียงแล้ว'}}
  else if(a==='wa'){V.w=1;snd('mwtap','hmtap',.5);hold(2600);t='ล้างสะอาดแล้ว'}
  else if(a==='cu'){if(V.c>=4)t='หั่นละเอียดพอแล้ว';else{V.c++;snd('mwqcho','hmkac');hold(260);t=V.c<4?'หั่น '+V.c:'หั่นเสร็จแล้ว'+(RAW.includes(vOf(V.id).k)?'':' เอาไปใส่กระทะหรือหม้อ')}}
  else if(a==='sa'){if(V.c<4)t='หั่นให้เสร็จก่อน';else if(U.dish)t='มือถือจานอยู่ กินให้หมดก่อน';else{const c=vOf(V.id);plate('สลัด'+c.n,V.w?220:140,80,V.w?'':'มีเศษดินติดมาด้วย');U.V=V0();return main('ได้สลัด'+c.n+'หนึ่งจาน'+sitH())}}
  else if(a==='th'){U.V=V0();t='ทิ้งแล้ว'}
  vM(t)};
 /* ---------- เตา ---------- */
 const sNext=()=>{const F=U.F;if(!F.pan)return vegs().length||U.V.id?'pan':bag('noodle')?'pot':'pan';if(F.v||F.nd){if(F.c>=90||F.b>=40)return F.g?'g0':'se';return F.pan==='pan'&&!F.sea&&F.c>=40?'sa':F.pan==='pot'&&!F.sea?'sa':'sti'}if(F.pan==='pot'&&!F.wa)return 'wa';if(!F.g)return 'g2';if(F.pan==='pan'&&!F.oil)return 'oil';if(F.pan==='pot'&&F.h>=1&&bag('noodle'))return 'nd';return U.V.c>=4?'ve':F.h<1?'li':'k'};
 const sM=t=>{const F=U.F,it=[];if(!F.pan)it.push({t:'ตั้งกระทะบนเตา',a:'pan'},{t:'ตั้งหม้อบนเตา',a:'pot'});else{if(F.pan==='pot')it.push({t:'เติมน้ำใส่หม้อ',a:'wa'});if(F.g<2)it.push({t:F.g?'เร่งไฟแรง':'จุดเตา ไฟแรง',a:'g2'});if(F.g!==1)it.push({t:F.g?'หรี่ไฟอ่อน':'จุดเตา ไฟอ่อน',a:'g1'});if(F.g)it.push({t:'ปิดไฟ',a:'g0'});if(F.pan==='pan')it.push({t:'ใส่น้ำมัน',a:'oil'});if(F.pan==='pot')it.push({t:'ใส่เส้นบะหมี่',a:'nd'});it.push({t:'ใส่ผักที่หั่นแล้ว',a:'ve'},{t:'คน',a:'sti'},{t:F.pan==='pan'?'ใส่น้ำมันหอย':'ใส่เครื่องปรุง',a:'sa'},{t:'ฟังและดมดู',a:'li'},{t:'ตักใส่จาน',a:'se'},{t:'ยกลงจากเตา ทิ้งของข้างใน',a:'th'})}open(t||'เตา '+fT(),it,sNext(),sD)};
 const lisT=()=>{const F=U.F;if(!F.pan)return 'เตาว่าง';if(F.v||F.nd)return 'ตอนนี้'+doneT()+(F.b>=25&&F.b<60?' กลิ่นเริ่มไหม้':'');if(!F.g)return 'ไฟปิดอยู่';return F.pan==='pan'?(F.h>=1?F.oil?'น้ำมันร้อนแล้ว':'กระทะร้อนแล้ว':'กระทะยังไม่ร้อน'):F.wa?(F.h>=1?'น้ำเดือดแล้ว':'น้ำยังไม่เดือด'):'หม้อแห้งอยู่'};
 const sD=a=>{const F=U.F;let t='';const now=Date.now();if(a==='pan'||a==='pot'){F.pan=a;snd('mwqpan','hmkan');hold(800);t=a==='pan'?'ตั้งกระทะแล้ว':'ตั้งหม้อแล้ว'}
  else if(a==='g1'||a==='g2'){const o=F.g;F.g=a==='g2'?2:1;if(!o){snd('mwqign','hmkag');hold(900)}else{fx('mwclick',0,.4);hold(200)}t=(o?'':'ไฟติดแล้ว ')+(F.g>1?'ไฟแรง':'ไฟอ่อน')}
  else if(a==='g0'){F.g=0;fx('mwclick');hold(300);t='ปิดไฟแล้ว '+(F.v||F.nd?doneT():'')}
  else if(a==='wa'){if(F.wa)t='ในหม้อมีน้ำแล้ว';else{F.wa=1;F.h=0;snd('mwfill','hmkt');hold(3500);t='เติมน้ำในหม้อแล้ว'}}
  else if(a==='oil'){if(F.oil)t='ใส่น้ำมันไว้แล้ว';else{F.oil=1;fx('mwpour',0,.35);hold(900);t='ใส่น้ำมันแล้ว'+(F.h>=1?' ร้อนฉ่าทันที':' รอให้ร้อน')}}
  else if(a==='ve'){const V=U.V,c=V.id?vOf(V.id):null;if(!c||V.c<4)t='ยังไม่มีผักที่หั่นแล้ว ไปที่เขียงก่อน';else if(F.v)t='ใส่ผักไปแล้ว';else if(F.pan==='pan'&&!FRY.includes(c.k))t=c.n+'ไม่เหมาะกับผัด';else if(F.pan==='pot'&&!F.wa)t='เติมน้ำในหม้อก่อน';else{F.v=V.id;F.dirty=V.w?0:1;F.ls=now;if(F.pan==='pan'&&F.h<1)F.c=-20;if(F.pan==='pan'&&!F.oil)F.b+=15;U.V=V0();snd('mwqdrp','hmkad',F.h>=1?.7:.25);hold(900);t='ใส่'+c.n+'แล้ว'+(F.pan==='pan'?F.h<1?' กระทะยังไม่ร้อน ผักจะแฉะ':F.oil?' เสียงฉ่า คนเรื่อยๆ':' ไม่มีน้ำมัน ติดกระทะ':'')}}
  else if(a==='nd'){if(!F.wa)t='เติมน้ำในหม้อก่อน';else if(F.nd)t='ใส่เส้นไปแล้ว';else if(F.h<1)t='น้ำยังไม่เดือด';else if(!use('noodle'))t='ไม่มีบะหมี่ถ้วย';else{F.nd=1;F.c=Math.min(F.c,0);F.ls=now;snd('mwwrap','hmkaw');hold(1200);t='ใส่เส้นแล้ว'}}
  else if(a==='sti'){if(!F.v&&!F.nd)t='ยังไม่มีอะไรให้คน';else{F.ls=now;F.b=Math.max(0,F.b-6);snd(F.pan==='pan'?'mwqsti':'mwstir','hmkas');hold(600);t=doneT()+(F.b>=25&&F.b<60?' ก้นเริ่มไหม้':'')}}
  else if(a==='sa'){if(!F.v&&!F.nd)t='ใส่ของลงไปก่อน';else if(F.sea)t='ปรุงแล้ว ใส่อีกจะเค็ม';else{F.sea=1;fx('mwpour',0,.25);hold(700);t='ปรุงรสแล้ว'}}
  else if(a==='li')t=lisT();
  else if(a==='se')return serve();
  else if(a==='th'){U.F=F0();fx('mwqpan');hold(600);t='ยกลงแล้ว'}
  sM(t)};
 const sitH=()=>MW.hint('dish394',' กด Z นั่งก่อน แล้ว Enter กิน',' แตะ นั่งลง แล้วแตะ กิน');
 const plate=(n,hun,thi,no,ene)=>{U.dish={n,q:5,hun:Math.round(hun/5),thi:Math.round(thi/5),ene:Math.round((ene||0)/5),no:no||''};D.dish++;snd('mwqplt','hmkal');hold(700)};
 const serve=()=>{const F=U.F;if(!F.v&&!F.nd)return sM('ในกระทะหรือหม้อยังว่าง');if(U.dish)return sM('มือถือจานอยู่ กินให้หมดก่อน');const c=F.v?vOf(F.v):null,n=F.pan==='pan'?'ผัด'+c.n+'น้ำมันหอย':F.nd?'บะหมี่ต้ม'+(c?'ใส่'+c.n:''):'แกงจืด'+c.n,q=F.b>=60?.3:F.c<50?.5:F.c<90||F.c>=170?.75:1,full=(F.pan==='pan'?320:F.nd?270+(c?100:0):200),w=[F.b>=60?'ไหม้จนขม':F.b>=25?'มีกลิ่นไหม้นิดหน่อย':F.c<50?'ยังดิบอยู่':F.c<90?'ยังแข็งไปหน่อย':F.c>=170?(F.nd?'เส้นอืด':'เละไปหน่อย'):'สุกพอดี',F.sea?'':'จืดไป ไม่ได้ปรุง',F.dirty?'มีเศษดินติดมาด้วย':''].filter(Boolean).join(' ');if(F.b>=60)D.burn++;const g=F.g;plate(n,full*q*(F.sea?1:.85),F.pan==='pot'?120:20,w,q===1&&F.sea?40:0);U.F=F0();main('ได้'+n+'หนึ่งจาน '+w+(g?' ปิดไฟให้แล้ว':'')+sitH())};
 /* ---------- กินทีละคำ ---------- */
 const bite=st=>{const d=U.dish;if(!d)return false;if(Date.now()<U.bz){return true}const L=LF(),s=L&&L.L?L.L.sit:null;if(L&&L.get&&L.get('hun')>=990){tell('อิ่มจนกินไม่ลงแล้ว');return true}if(d.q===5&&!s&&st)tell('ยืนกิน',0);d.q--;if(L)L.add({hun:d.hun,thi:d.thi,ene:d.ene});snd('mwspoon','mweat');hold(1100);const t=d.q===4&&d.no?d.no:d.q>0?'เหลือ '+d.q+' คำ':'หมดจานแล้ว '+(L?L.statusLine():'');if(!d.q)U.dish=null;if(st&&mode==='menu')main(t);else tell(t);return true};
 const dishOn=()=>!!U.dish;
 /* ---------- ปุ่ม Enter: นั่งอยู่กับจานในมือคือกิน ยืนที่ครัวคือใช้ครัว ---------- */
 const key=a=>{try{if(a!=='enter'&&a!=='talk'||!MW.inMw)return false;const L=LF(),s=L&&L.L?L.L.sit:null;if(s)return !!(U.dish&&s.seat!=='bed'&&s.seat!=='toil'&&bite());{const R9=MW.sys.stair;if(R9&&R9.wAt(S.x,S.y))return false}/* ยืนตรงบันไดที่ติดครัว Enter เป็นของบันได */const k=kit();if(!k)return false;const m=live(k);if(m){tell(m);return true}return main()}catch(e){bad('Enter ที่ครัว',e);return false}};
 const ctx=add=>{try{const L=LF(),s=L&&L.L?L.L.sit:null;if(s){if(U.dish&&s.seat!=='bed'&&s.seat!=='toil')add('กิน'+U.dish.n,()=>bite(),'mwka394');return}if(kit()&&!(MW.sys.stair&&MW.sys.stair.wAt(S.x,S.y)))add('ใช้ครัว',()=>key('enter'),'mwka394')}catch(e){bad('ปุ่มครัวบนโทรศัพท์',e)}};
 /* ---------- ลูป: ความร้อน ความสุก การไหม้ และเสียงของเครื่องที่ทำงานอยู่ ---------- */
 const loop=(id,on,f,g)=>{try{const p=on&&U.P&&HOOK.spAt?HOOK.spAt(U.P[0],U.P[1],14):null;HOOK.bedSet(id,p&&p.g>0?f:null,p?p.g*g:0,p?p.pan:0,0,20000,1,.3)}catch(e){}};
 const nearK=()=>U.P&&MW.inMw&&Math.max(Math.abs(U.P[0]-S.x),Math.abs(U.P[1]-S.y))<=3;
 const say=(k,t)=>{const F=U.F;if(F['s'+k])return;F['s'+k]=1;if(U.P&&Math.max(Math.abs(U.P[0]-S.x),Math.abs(U.P[1]-S.y))<=14)tell(t,0)};
 const tick=now=>{const dt=Math.min(1,(now-(U.nT||now))/1000);if(now-U.nT<200)return;U.nT=now;if(U.nd&&now>=U.nd){U.nd=0;if(bag('noodleh')>0)tell('บะหมี่พร้อมกินแล้ว',0)}if(!U.id)return;const K=U.K,M=U.M,F=U.F;
  if(K.on&&now-K.t>=BOIL){K.on=0;K.hot=now;fx('mwclick');tell('น้ำเดือดแล้ว กาตัดไฟเอง',0)}if(K.hot&&now-K.hot>300000){K.hot=0;K.t=0}
  if(M.run&&now-M.run>=M.s*1000){mStop();fx('mwmicro');net('hmkam');tell('ไมโครเวฟอุ่นเสร็จแล้ว',0)}
  if(F.pan){const hv=F.pan==='pan'?8:20;F.h=Math.max(0,Math.min(1.5,F.h+(F.g?dt*(F.g>1?1:.5)/hv:-dt/40)));
   if(F.pan==='pan'&&F.g&&F.h>=1&&F.oil&&!F.v)say('o','น้ำมันร้อนแล้ว ใส่ผักได้');if(F.pan==='pot'&&F.g&&F.h>=1&&F.wa&&!F.nd&&!F.v)say('b','น้ำในหม้อเดือดแล้ว');
   if(F.v||F.nd){const hot=Math.min(1,F.h);if(F.g||F.h>.6)F.c+=dt*(F.g>1?5:3)*hot*(F.pan==='pot'?.7:1);if(F.pan==='pan'&&F.g&&now-F.ls>6000)F.b+=dt*(F.g>1?6:2.5)*hot;if(F.c>=50)say('1','กลิ่นหอมแล้ว เริ่มสุก');if(F.c>=90)say('2','สุกกำลังดี ปิดไฟแล้วตักได้');if(F.c>=170)say('3',F.nd?'เส้นเริ่มอืด':'ผักเริ่มเละ');if(F.b>=25)say('4','กลิ่นเริ่มไหม้ รีบคน');if(F.b>=60)say('5','ไหม้แล้ว')}
   else if(F.pan==='pan'&&F.g&&F.oil&&F.h>=1.45){F.m+=dt;if(F.m>12)say('6','น้ำมันเป็นควันแล้ว');if(F.m>45){F.g=0;F.oil=0;F.m=0;F.h=.5;F.s6=0;tell('น้ำมันไหม้ เตาตัดแก๊สเอง',0)}}
   if(F.g&&now-(F.gt||(F.gt=now))>480000){U.F=F0();tell('ปิดเตาที่ลืมไว้แล้ว',0)}if(!F.g)F.gt=0}
  const fry=F.pan==='pan'&&F.h>=.9&&(F.v||F.oil)&&(F.g||F.h>1),bo=F.pan==='pot'&&F.wa&&F.h>=.85||K.on&&now-K.t>14000,any=F.g||fry||bo||M.run||K.on;
  if(any||U.on){loop('mwka',F.g,'r_mwqgas_1',.16*(F.g>1?1.3:1));loop('mwkb',fry,'r_mwqfry_1',F.v?.5:.14);loop('mwkc',bo,'r_mwqboi_1',F.pan==='pot'&&F.h>=.85?.4:.1+.22*Math.min(1,(now-K.t-14000)/22000));loop('mwkd',M.run,'r_mwmwh_1',.3);U.on=any?1:0;
   if(nearK()&&now-U.ns>6000){const c=fry&&F.v?'hmkaf':bo?'hmkab':'';if(c){U.ns=now;net(c)}}}};
 const off=()=>{U.id='';U.P=null;U.K=K0();U.M=M0();U.V=V0();U.F=F0();['mwka','mwkb','mwkc','mwkd'].forEach(i=>loop(i,0));U.on=0};
 const SND=['mwfill','mwclick','mwwrap','mwpour','mwmwo','mwmwc','mwmwh','mwmicro','mwkey','mwput','mwbox','mwtap','mwpickp','mwspoon','mwstir','mwqcho','mwqpan','mwqign','mwqgas','mwqfry','mwqdrp','mwqsti','mwqboi','mwqplt'];
 let qN=false;const nearW=()=>{try{const n=Date.now();if(n-U.qT>1500){U.qT=n;const h=HM();qN=!!(h&&h.H&&h.H.in)||W.some(w=>w&&w.npc==='mwek'&&Math.abs(w.x-S.x)<=12&&Math.abs(w.y-S.y)<=12)}return qN}catch(e){return false}},sndNeed=()=>MW.inMw&&(U.on||U.dish||nearW())?SND:[];
 const CODES=['hmkaw','hmkap','hmkac','hmkan','hmkag','hmkad','hmkas','hmkal','hmkaf','hmkab','hmkam'];
 const put=()=>{let f=0;const Q=MW.SNDQ=Array.isArray(MW.SNDQ)?MW.SNDQ:[];if(!Q.includes(sndNeed)){Q.push(sndNeed);f++}return f},ok=()=>Array.isArray(MW.SNDQ)&&MW.SNDQ.includes(sndNeed);
 const ALLT=()=>['กาต้มน้ำ','ไมโครเวฟ','เขียงและอ่างล้างผัก','เตา','ตู้เย็นและตู้เก็บของ','ฉีกบะหมี่ถ้วย ใส่เครื่องปรุง','ตั้งกระทะบนเตา','ใส่ผักที่หั่นแล้ว','ฟังและดมดู','ตักใส่จาน','ไหม้จนขม','น้ำมันร้อนแล้ว ใส่ผักได้',H394,TT394,...GD394,...NB394];
 const selfT=()=>{const F=[],A=AUS(),E=ES();if(A&&A.GRP9)SND.forEach(g=>{if(!A.GRP9[g])F.push('ไม่มีชุดเสียง '+g)});if(E&&E.AC)CODES.forEach(c=>{if(!E.AC[c])F.push('ไม่มีรหัสเสียง '+c)});if(MW.sys.farm&&FRY.concat(RAW).some(k=>!VEG().some(c=>c.k===k)))F.push('ผักในสูตรไม่มีในสวน');ALLT().forEach(t=>{if(MW.txtBad(t))F.push('ข้อความเสีย '+t)});return F};
 /* ---------- ข่าวและคู่มือของรอบ 394 ---------- */
 const H394='รอบ 394: ในบ้านทำเองได้ทุกขั้น บันได อาบน้ำ ห้องน้ำ และทำอาหาร',TT394='บันได ห้องน้ำ และครัว';
 const GD394=['บันไดในบ้าน เดินถึงแล้วเกมบอกทิศ เดินไปทางนั้นทีละขั้น ครบ 7 ขั้นถึงชานพัก ตัวหันกลับเอง เดินต่ออีก 7 ขั้น','ถอยลงกลางทางได้ กด R ฟังว่าอยู่ขั้นที่เท่าไร','ห้องน้ำ เดินไปที่ฝักบัว ชักโครก หรืออ่างล้างหน้า แล้วกด Enter','ยืนที่อื่นในห้องน้ำ กด Enter เลือกจุดแล้วเดินไปเอง','อาบน้ำ ถอดเสื้อผ้า เปิดน้ำ ปรับร้อนเย็น ถูสบู่ สระผม ล้างฟอง ปิดน้ำ เช็ดตัว ใส่เสื้อผ้า','ชักโครก ยกฝาก่อน กด Z นั่ง กด Enter หยิบกระดาษ กด Z ลุก แล้วกดน้ำ','อ่างล้างหน้า เปิดก๊อก ล้างมือ ล้างหน้า แปรงฟัน','ครัว กด Enter เลือกว่าจะจับอะไร กาและไมโครเวฟทำงานเอง ระหว่างรอไปทำอย่างอื่นได้','ผัดผัก ใช้ผักบุ้ง กวางตุ้ง คะน้า ถั่วฝักยาว หรือกะหล่ำปลีจากสวนของคุณ','ล้าง หั่น 4 ครั้ง ตั้งกระทะ จุดไฟ ใส่น้ำมัน รอให้ร้อน ใส่ผัก คนเรื่อยๆ ใส่น้ำมันหอย ปิดไฟ ตักใส่จาน','ต้มบะหมี่ในหม้อใส่ผักได้ ผักกาดหอมและแตงกวาทำสลัดได้','ไม่คน 6 วินาทีขึ้นไปเริ่มไหม้ ฟังเสียงบอกว่าสุกกำลังดีแล้วค่อยตัก','ถือจานไปนั่งด้วย Z แล้วกด Enter กินทีละคำ'];
 const NB394=['บันไดในบ้านเดินขึ้นลงทีละขั้น มีชานพัก มีเสียงก้าวทุกขั้น คนในบ้านได้ยิน','อาบน้ำ เข้าห้องน้ำ ล้างมือ แปรงฟัน ทำเองทีละขั้นในห้องน้ำทุกห้องของบ้านและคอนโด','ทำอาหารเองได้จากผักในสวนของคุณ ล้าง หั่น ผัด ปรุง ตักใส่จาน แล้วนั่งกิน ไม่คนก็ไหม้'];
 const gOpen=()=>{try{menu('คู่มือ '+TT394,GD394.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'guide394',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}if(x)tell(x.t,1)}})}catch(e){bad('คู่มือครัว',e)}};
 const nPut=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.length)return 0;if(NEWS.some(n=>n&&n.gd==='r394'))return 0;newsFix();NEWS.push({id:Math.max(0,...NEWS.filter(n=>n&&Number.isFinite(n.id)).map(n=>n.id))+10,d:'2027-01-02',c:[C_SYS],gd:'r394',h:H394,b:NB394.slice()});newsFix();return 1}catch(e){bad('ข่าวรอบ 394',e);return 0}};
 const gPut=()=>{let f=0;try{const O=window.__GOPEN=window.__GOPEN||{};if(O.r394!==gOpen){O.r394=gOpen;f++}const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT394);if(!e){G.push([TT394,GD394.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD394.length){e[1]=GD394.slice();f++}}}catch(e){}return f};
 const gOk=()=>{try{const G=window.__GDX;return !!window.__GOPEN&&window.__GOPEN.r394===gOpen&&(!Array.isArray(G)||G.some(x=>x&&x[0]===TT394))}catch(e){return false}};
 MW.reg('kitchen',{D,U,GD394,NB394,TT394,H394,nPut,gPut,gOk,kit,main,kM,mM,vM,sM,bite,dishOn,key,ctx,sndNeed,SND,CODES,put,ok,off,selfT,ALLT,lisT,doneT,
  init:()=>{put();gPut()},start:()=>{put()},leave:()=>{off()},tick:now=>{if(now-(U.nN||0)>=2000){U.nN=now;gPut();nPut()}if(MW.inMw)tick(now)},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน ครัว: '+w))}catch(e){is.push('โลกปัจจุบัน ครัว: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 put();
 const R=(id,w,f,fix,o)=>MW.rule(id,w,f,fix,Object.assign({sys:'kitchen'},o||{}));
 R('kt_api','เสียงที่ครัวต้องใช้และคู่มือลงทะเบียนครบ',()=>ok()&&gOk(),()=>{put();gPut()},{g:1500});
 R('kt_st','สถานะของครัวถูกรูป ของที่ทำงานอยู่มีตำแหน่งครัว และไม่มีเตาเปิดตอนอยู่นอกโลกปัจจุบัน',()=>{const F=U.F,K=U.K,M=U.M;return [F.h,F.c,F.b,F.m].every(Number.isFinite)&&F.g>=0&&F.g<=2&&(!F.g||!!F.pan)&&(!(F.g||K.on||M.run)||!!U.P&&MW.inMw)&&(!U.dish||U.dish.q>0&&U.dish.q<=5)},()=>{off();U.dish=null},{g:2000});
 R('kt_self','ครัวมีเสียงครบ และผักในสูตรมีในสวนจริง',()=>!selfT().length,null,{s:1});
 R('kt_err','ระบบครัวไม่ผิดพลาดซ้ำ',()=>D.err<20,()=>{D.err=0;off();put()});
})()}catch(e){console.error('R394 kitchen',e);try{bugLog('รอบ 394','ครัวตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('kitchen','ตั้งไฟล์',e)}catch(x){}}
