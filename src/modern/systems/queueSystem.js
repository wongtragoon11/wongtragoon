/* ===== รอบ 381 โลกปัจจุบัน ไฟล์ src/modern/systems/queueSystem.js ระบบคิวกลางของเมืองหลวง ทางคุยกับเซิร์ฟเวอร์ของระบบเมือง และเสียงประกาศกับเสียงเจ้าหน้าที่
   ผู้บงการสั่ง 1 ม.ค. 2570 14:57 "มีนั่งรอบัตรคิวแล้ว npc เรียก มีต่อคิว และอย่างอื่นเหมือนโลกจริง"
   1 MW.srv(ระบบ,{a:เรื่อง,...}) ถามเซิร์ฟเวอร์ คืน Promise ที่ไม่โยนข้อผิดพลาด {ok:1,...} หรือ {w:เหตุ} ออฟไลน์ตอบ {w:'off'}   MW.srvOn(ระบบ,ตัวรับ) เรื่องที่เซิร์ฟเวอร์ส่งมาเอง ต่อสายใหม่ได้ {e:'$up'}
     ระบบของเมืองทุกตัว (ธนาคาร บ้าน ธุรกิจ ใบเงิน) ใช้ทางนี้ทางเดียว ฝั่งเซิร์ฟเวอร์คือ server/src/city.js
   2 คิว: ตู้กดคิว (npc mwqk ค่าเพิ่ม q ชนิดที่) กับช่องบริการ (npc mwqc ค่าเพิ่ม qw เลขช่อง) ในชุดอาคารไหนก็ได้ เซิร์ฟเวอร์เดินแถวเอง (server/src/queue.js) ทุกคนในหลังเดียวกันเห็นแถวและได้ยินเรียกเดียวกัน
     ระบบเจ้าของที่ลงบริการด้วย MW.q.serve(ชนิดที่,บริการ,ฟังก์ชัน(จุด,จบ)) ต้องเรียก จบ() เมื่อเสร็จ  ระบบอื่นต่อคิวด้วย MW.q.take(รหัสหลัง,บริการ,เมื่อถึงคิว) และถาม MW.q.left() ว่าเหลือกี่คิว
     คนในแถวที่ไม่ใช่ผู้เล่นคือคนในเมือง (ตาราง CIT ของ peopleSystem.js) เลขเดียวกันเป็นคนเดียวกันทุกเครื่อง
   3 เสียง: ประกาศเรียกหมายเลขและเสียงเจ้าหน้าที่อยู่ในไฟล์แยก voice/q381 โหลดเฉพาะช่วงของประโยคตอนอยู่ในอาคาร เล่นตามตำแหน่งด้วยตัวเล่นเดิมของเกม (HOOK.voxPut voxAt) เน็ตล่มหรือปิดเสียงผู้คน = อ่านเป็นข้อความ
     เสียงการกระทำของผู้เล่นในอาคาร (พิมพ์ใบคิว สแกนนิ้ว เซ็นชื่อ นับเงิน) ส่งถึงทุกคนในหลังเดียวกันผ่านเซิร์ฟเวอร์ ทุกคนได้ยินตรงกัน
   คำว่า ใบคิว ใช้แทนคำที่กฎ 16 พ.ย. 2569 ห้ามมีในเกม ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const bad=(w,e)=>MW.er('queue',w,e),tell=(t,i)=>MW.tell(t,i),J=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),PP=()=>MW.sys.people;
 /* ---------- 1 ทางคุยกับเซิร์ฟเวอร์ ---------- */
 const NT={n:0,err:0,up:0,m:null,L:{},old:0};
 const T3=()=>{try{const T=window.__TH267,m=T&&T.on&&T.m;return m&&typeof m.thaiMw==='function'&&typeof m.thaiMwOn==='function'?m:null}catch(e){return null}};
 const srv=async(s,m,ms)=>{const n=T3();NT.n++;if(!n||window.__HALTED||window.__MP_OFF||window.__DUP)return{w:'off'};try{const r=await n.thaiMw(Object.assign({},m,{s}),ms);return r&&typeof r==='object'?r:{w:'err'}}catch(e){const c=String(e&&(e.code||''))+' '+String(e&&e.message||'');if(/invalid_op/.test(c)){NT.old=Date.now();return{w:'old'}}NT.err++;return{w:/offline|timeout|closed/.test(c)?'off':'err'}}};
 const rx=m=>{try{const f=m&&NT.L[m.s];if(f)f.forEach(g=>{try{g(m)}catch(e){bad('รับเรื่อง '+m.s,e)}})}catch(e){bad('รับเรื่องจากเซิร์ฟเวอร์',e)}};
 const srvOn=(s,f)=>{const L=NT.L[s]||(NT.L[s]=[]);if(L.indexOf(f)<0)L.push(f)};
 const link=()=>{try{const n=T3();if(!n)return;const st=n.thaiState();if(NT.m!==n||st.mw!==1){NT.m=n;n.thaiMwOn(rx)}if(!st.up)return;if(NT.up!==st.upAt){NT.up=st.upAt;Object.keys(NT.L).forEach(s=>rx({s,e:'$up'}))}}catch(e){bad('ต่อสายเซิร์ฟเวอร์',e)}};
 MW.srv=srv;MW.srvOn=srvOn;
 const OFF={off:'ใช้ได้ตอนออนไลน์เท่านั้น',old:'ระบบยังไม่พร้อม ลองใหม่ภายหลัง',none:'ระบบนี้ปิดอยู่',slow:'กดถี่เกินไป รอสักครู่',err:'ทำรายการไม่สำเร็จ ลองใหม่',ban:'บัญชีนี้ถูกระงับ',bad:'ข้อมูลไม่ถูกต้อง',shut:'ปิดให้บริการอยู่'};
 const why=w=>J(OFF,w)?OFF[w]:'ทำรายการไม่สำเร็จ ลองใหม่';MW.srvWhy=why;
 /* ---------- อาคารที่ยืนอยู่: จากทะเบียนหลังของแกนเมือง (MW.sys.capital) กรอบคิดจากผังของชุดอาคารหลังหมุน ไม่มีแกนใช้กรอบของจุดในหลังนั้น ---------- */
 const BB={},boxOf=kid=>{const c=BB[kid];if(c&&Date.now()-c.t<15000)return c.b;let b=null;try{for(const w of W)if(w&&w.kid===kid){if(!b)b=[w.x,w.y,w.x,w.y];b[0]=Math.min(b[0],w.x);b[1]=Math.min(b[1],w.y);b[2]=Math.max(b[2],w.x);b[3]=Math.max(b[3],w.y)}if(b)b=[b[0]-3,b[1]-3,b[2]+3,b[3]+3]}catch(e){}BB[kid]={t:Date.now(),b};return b};
 const pts=(npc,kid)=>{try{return W.filter(w=>w&&w.npc===npc&&(!kid||w.kid===kid))}catch(e){return []}};
 const kidAt=(x,y)=>{try{const z=zoneAt(x,y);if(!z||!z.mw)return null;const C=MW.sys.capital;if(C&&typeof C.houses==='function'){const H=C.houses(z.id)||[];for(const h of H){const k=(MW.kits||{})[h.k];if(!k||!k.M)continue;const a=k.M[0].length,d=k.M.length,o=h.r===1||h.r===3,w=o?d:a,t=o?a:d;const hx=h.x<1000?h.x+z.x0:h.x,hy=h.y<1000?h.y+z.y0:h.y;if(x>=hx&&x<hx+w&&y>=hy&&y<hy+t)return h}}
   let best=null,bd=60;for(const w of W)if(w&&w.npc==='mwqk'&&w.z===z.id){const d=Math.max(Math.abs(w.x-x),Math.abs(w.y-y));if(d<bd){const b=boxOf(w.kid);if(b&&x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3]){bd=d;best={kid:w.kid}}}}return best}catch(e){bad('หาอาคารที่ยืนอยู่',e);return null}};
 const kindOf=kid=>{const k=pts('mwqk',kid)[0];return k&&typeof k.q==='string'&&J(KINDS,k.q)?k.q:''};
 /* ---------- ชนิดที่และบริการ (ต้องตรงกับ server/rules/queue-kinds.json ชุดทดสอบ t_bank381 เทียบทุกช่อง) [ชื่อบริการ, ช่อง] ---------- */
 const KINDS={bank:['ธนาคาร',{cash:['ฝาก ถอน โอนเงิน',[1,2,3]],acc:['เปิดบัญชีและฝากประจำ',[4,5]],loan:['สินเชื่อ',[6,7]]}],hosp:['โรงพยาบาล',{scr:['ตรวจรักษา',[1,2]],doc:['ห้องตรวจแพทย์',[3,4,5,6]],chk:['ตรวจสุขภาพและวัคซีน',[7]],pay:['การเงินและห้องยา',[8,9]]}],
  dist:['สำนักงานเขต',{reg:['ทะเบียนราษฎร',[1,2]],biz:['ทะเบียนพาณิชย์',[3,4]],gen:['เอกสารของฉัน',[5]]}],land:['สำนักงานที่ดิน',{own:['โอนกรรมสิทธิ์และจำนอง',[1,2,3]],ask:['ราคาประเมินและค่าธรรมเนียม',[4]]}],dlt:['สำนักงานขนส่ง',{lic:['ทำใบขับขี่',[1,2,3]],ren:['ต่ออายุใบขับขี่',[4]]}],
  post:['ไปรษณีย์',{snd:['ฝากส่งจดหมาย',[1,2]],mo:['ธนาณัติ',[3]],get:['รับจดหมายและธนาณัติ',[4]]}],food:['ร้านอาหาร',{eat:['โต๊ะอาหาร',[1,2,3,4]]}]};
 const HIDE={'hosp.doc':1,'hosp.pay':1};/* บริการที่พยาบาลส่งต่อเอง ไม่มีให้กดที่ตู้ */
 /* ---------- 2 คิว ---------- */
 const Q={kid:'',kind:'',me:null,T:[],W:[],inT:0,busy:0,cb:null,sv:null,svT:0,lp:-1,said:0,join:0,ev:0,take:0,call:0,skip:0,t:Date.now()},SVC={};
 const nm=o=>{if(o&&o.n)return String(o.n);try{const C9=MW.sys.cpeople,t=C9&&typeof C9.who==='function'?C9.who(Q.kid,o.h):null;if(t&&typeof t.n==='string'&&t.n)return t.n;/* คนของเมืองหลวง (รอบ 379) */const C=PP().CIT;return PP().nameOf(C[o.h%C.length])}catch(e){return 'ลูกค้า'}};
 const upd=r=>{if(!r||r.ok!==1)return;if(Array.isArray(r.T))Q.T=r.T;if(Array.isArray(r.W))Q.W=r.W;if('me'in r)Q.me=r.me&&typeof r.me==='object'?r.me:null};
 const join=async()=>{const kid=Q.kid,kind=Q.kind;if(!kid||Q.busy)return;Q.busy=1;Q.inT=Date.now();try{const o=Q.me&&Q.me.k===kid?{sv:Q.me.sv,n:Math.max(0,+Q.me.n||0)}:null,r=await srv('queue',Object.assign({a:'in',k:kid,q:kind},o?{re:o}:null));if(Q.kid===kid){const had=!!o;upd(r);Q.join=r.ok===1?1:0;if(had&&r.ok===1&&!Q.me){Q.me=null;Q.cb=null}QV.pre()}}finally{Q.busy=0}};
 const leave=()=>{const kid=Q.kid;if(!kid)return;if(Q.sv)endSv(1);srv('queue',{a:'out',k:kid});Q.kid='';Q.kind='';Q.T=[];Q.W=[];Q.join=0;Q.inT=0};
 const take=async(kid,sv,cb)=>{kid=kid||Q.kid;const kind=kindOf(kid)||Q.kind;if(!kid||!kind||!J(KINDS[kind][1],sv))return{w:'bad'};const r=await srv('queue',{a:'take',k:kid,q:kind,sv});if(r.ok===1){Q.me=r.me;Q.cb=typeof cb==='function'?cb:null;Q.take++;Q.lp=r.me?r.me.n:-1;Q.said=Date.now();QV.num(r.me&&r.me.no)}else if(r.w==='have')Q.me=r.me;return r};
 const quit=async()=>{const r=await srv('queue',{a:'quit'});if(r.ok===1){Q.me=null;Q.cb=null;Q.lp=-1}return r};
 const left=()=>Q.me&&!Q.me.w&&Number.isFinite(+Q.me.n)?+Q.me.n:null;
 const ahead=n=>n>0?'เหลือ '+n+' คิว':'คิวถัดไป';
 const mineTxt=()=>Q.me?'หมายเลข '+Q.me.no+(Q.me.w?' เรียกแล้ว ช่อง '+Q.me.w:' '+ahead(+Q.me.n||0)):'';
 const line=kid=>!kid||kid===Q.kid?{T:Q.T.map(t=>({no:t.no,sv:t.sv,n:nm(t),h:t.h})),W:Q.W.map(w=>w.no?{w:w.i,no:w.no,st:w.st,n:nm(w),h:w.h}:{w:w.i})}:{T:[],W:[]};/* ให้ระบบคนในเมือง (รอบ 379) วางคนนั่งรอและคนที่ช่อง */
 const rowsN=kid=>{if(kid&&kid!==Q.kid)return [];const o=[];Q.W.forEach(w=>{if(w.no&&Number.isInteger(w.h)&&!w.n)o.push({h:w.h,no:w.no,w:w.i})});Q.T.forEach(t=>{if(Number.isInteger(t.h)&&!t.n)o.push({h:t.h,no:t.no,w:0})});return o};/* คนในเมืองที่อยู่ในคิว ระบบคนของเมืองหลวงวาดตัวคนตามนี้ */
 const ctr=(i,kid)=>pts('mwqc',kid||Q.kid).find(w=>w.qw===i)||null,spk=()=>pts('mwqk',Q.kid)[0]||null;
 const got=m=>{if(m.e==='$up'){if(Q.kid){Q.join=0;join()}return}if(m.k!==Q.kid)return;Q.ev++;
   if(m.e==='call'){Q.call++;const k=Q.T.findIndex(t=>t.no===m.no);if(k>=0)Q.T.splice(k,1);const w=Q.W.find(x=>x.i===m.w);if(w)Object.assign(w,{no:m.no,st:'call',h:m.h,n:m.n});QV.call(m.no,m.w);return}
   if(m.e==='srv'){const w=Q.W.find(x=>x.i===m.w);if(w)w.st='serve';return}
   if(m.e==='pos'){if(Q.me&&Q.me.no===m.no){Q.me.n=m.n;if(m.n!==Q.lp&&Q.lp>=0&&(m.n<=3||Date.now()-Q.said>20000)){Q.said=Date.now();tell(ahead(m.n))}Q.lp=m.n}return}
   if(m.e==='me'){Q.me={k:Q.kid,no:m.no,sv:m.sv,w:m.w,st:'call'};tell((m.c>1?'เรียกครั้งที่ '+m.c+' ':'ถึงคิวแล้ว ')+'หมายเลข '+m.no+' ช่อง '+m.w,1);try{if(navigator.vibrate)navigator.vibrate(120)}catch(e){}return}
   if(m.e==='skip'){Q.skip++;Q.me=null;Q.cb=null;tell('เลยคิวแล้ว กดคิวใหม่ที่ตู้',1);return}
   if(m.e==='over'){if(Q.sv)endSv(1);Q.me=null;return}
   if(m.e==='act')fx(m.f,m.x,m.y,1)};
 /* เสียงการกระทำในอาคาร ผู้ทำได้ยินทันที คนอื่นในหลังเดียวกันได้ยินจากเซิร์ฟเวอร์ */
 const FX={tk:['r_mwrcpt_1',.5],fin:['r_mwbeep_1',.45],ok:['r_mwbeep_2',.45],pen:['r_mwpen_1',.5],pap:['r_mwpaper_1',.5],coin:['r_mwcoin_1',.5],bag:['r_mwbag_1',.5],box:['r_mwbox_1',.5],ding:['r_mwding_1',.55]};
 const fx=(f,x,y,far)=>{try{if(!J(FX,f)||!Number.isFinite(x)||!Number.isFinite(y))return false;const a=FX[f];if(!far&&MW.sys.audio&&MW.sys.audio.play)return MW.sys.audio.play(a[0],{g:a[1],bus:'sfx'});return !!(HOOK.sndAt&&HOOK.sndAt(a[0],x,y,30,a[1]))}catch(e){bad('เสียงในอาคาร '+f,e);return false}};
 const act=f=>{fx(f,S.x,S.y,0);if(Q.kid&&Q.join)srv('queue',{a:'act',k:Q.kid,f,x:S.x,y:S.y})};
 /* ---------- ช่องบริการ ---------- */
 const serve=(kind,sv,f)=>{SVC[kind+'.'+sv]=f};
 const endSv=q=>{const s=Q.sv;if(!s)return Promise.resolve();Q.sv=null;Q.me=null;Q.cb=null;if(mode==='menu'&&mn&&mn.q381){mode='play';mn=null}return srv('queue',{a:'end',k:s.kid,q:s.kind})};
 const desk=async w=>{const i=w.qw,kid=w.kid,kind=kindOf(kid);if(!kind)return tell('ช่องนี้ยังไม่เปิด',1);if(Q.sv&&Q.sv.kid===kid&&Q.sv.i===i)return Q.sv.f(w,()=>endSv());if(!Q.me||Q.me.k!==kid)return tell('กดคิวที่ตู้ก่อน',1);if(!Q.me.w)return tell('ยังไม่ถึงคิว '+mineTxt(),1);if(Q.me.w!==i)return tell('คิวของคุณอยู่ช่อง '+Q.me.w,1);
   const r=await srv('queue',{a:'at',k:kid,q:kind,w:i});if(r.ok!==1){if(r.me)Q.me=r.me;return tell(r.w==='wait'||r.w==='other'?'ยังไม่ถึงคิว '+mineTxt():r.w==='noq'?'กดคิวที่ตู้ก่อน':why(r.w),1)}
   const sv=r.me.sv,f=Q.cb||SVC[kind+'.'+sv];Q.me=r.me;if(!f){srv('queue',{a:'end',k:kid,q:kind});Q.me=null;return tell('บริการนี้ยังไม่เปิด',1)}Q.sv={kid,kind,sv,i,f,x:w.x,y:w.y};Q.svT=Date.now();try{f(w,()=>endSv())}catch(e){bad('บริการ '+kind+' '+sv,e);endSv()}};
 const kiosk=w=>{const kind=w.q,K=KINDS[kind];if(!K)return tell('ตู้นี้ยังไม่เปิด',1);const L=[];if(Q.me){L.push({t:mineTxt(),me:1});L.push({t:'ทิ้งคิวนี้',quit:1})}else Object.keys(K[1]).forEach(s=>{if(!HIDE[kind+'.'+s])L.push({t:K[1][s][0],sv:s})});L.push({t:'ดูแถวตอนนี้',ln:1});
   menu('ตู้กดคิว'+K[0],L,{mw:'q381',ent:async x=>{if(!x)return;if(x.me)return tell(mineTxt(),1);if(x.ln)return rows(w);if(x.quit){const r=await quit();mode='play';mn=null;return tell(r.ok===1?'ทิ้งคิวแล้ว':why(r.w),1)}
     if(Q.busyT&&Date.now()-Q.busyT<8000)return;Q.busyT=Date.now();let r;try{if(Q.kid!==w.kid){Q.kid=w.kid;Q.kind=kind}if(!Q.join)await join();r=await take(w.kid,x.sv)}finally{Q.busyT=0}mode='play';mn=null;if(r.ok===1){act('tk');return tell('หมายเลข '+r.me.no+' '+ahead(r.me.n||0)+MW.hint('q381',' นั่งรอได้ เรียกแล้วไปที่ช่องกด Enter',' นั่งรอได้ เรียกแล้วไปที่ช่องแล้วแตะปุ่มทำ'),1)}tell(r.w==='have'?'มีคิวอยู่แล้ว '+mineTxt():r.w==='full'?'คิวเต็ม รอสักครู่':why(r.w),1)}})};
 const rows=w=>{const d=line(w.kid),L=[];d.W.forEach(x=>L.push('ช่อง '+x.w+(x.no?' หมายเลข '+x.no+' '+x.n:' ว่าง')));d.T.forEach(t=>L.push('รอ หมายเลข '+t.no+' '+t.n));MW.read('แถวตอนนี้',L.length?L:['ยังไม่มีคนรอ'],'q381r',()=>kiosk(w))};
 const HND={mwqk:kiosk,mwqc:w=>{desk(w).catch(e=>bad('ช่องบริการ',e))}},DO={mwqk:'กดคิว',mwqc:'ติดต่อช่องนี้เมื่อถึงคิว'};
 /* ---------- 3 เสียงพูด: สารบัญ voice/q381.json {f ไฟล์,b ขนาด,L:{คน|ป้าย:[[ตำแหน่ง,ยาว,วินาที,ข้อความ]]}} ---------- */
 const QV={base:'voice/',I:null,it:0,ib:0,lru:[],bz:{},down:0,un:0,n:0,miss:0,hit:0,Q:[],MAX:36,whole:null};
 const vOn=()=>{try{return MW.sys.citizen.on()}catch(e){return false}};
 const vLoad=()=>{const now=Date.now();if(QV.I||QV.ib||now<QV.it)return;QV.ib=1;QV.it=now+20000;fetch(QV.base+'q381.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('สถานะ '+r.status);return r.json()}).then(j=>{if(!j||j.v!==1||typeof j.f!=='string'||!j.L)throw new Error('สารบัญผิดรูป');QV.I=j;QV.pre()}).catch(()=>{QV.down=Date.now()+20000}).then(()=>{QV.ib=0})};
 const pick=(k,s)=>{const a=QV.I&&J(QV.I.L,k)?QV.I.L[k]:null;return a&&a.length?a[Math.abs(s|0)%a.length]:null},vn=l=>'v_q'+l[0];
 const vGet=l=>{const n=vn(l);if(QV.lru.indexOf(n)>=0){try{if(!HOOK.voxBuf(n)){const U=window.__AUDIO;if(U&&U.knWant)U.knWant([n],1)}}catch(e){}return true}if(QV.bz[n]||Date.now()<QV.down||!HOOK.voxPut)return false;QV.bz[n]=1;const put=u=>{if(u.length!==l[1])throw new Error('ความยาวไม่ตรง');if(HOOK.voxPut(n,u,l[2])){QV.lru.push(n);QV.hit++;while(QV.lru.length>QV.MAX){const d=QV.lru.shift();try{HOOK.voxDrop(d)}catch(e){}}const U=window.__AUDIO;if(U&&U.knWant)U.knWant([n],1)}};
   if(QV.whole){try{put(QV.whole.slice(l[0],l[0]+l[1]))}catch(e){}delete QV.bz[n];return false}
   fetch(QV.base+QV.I.f,{headers:{Range:'bytes='+l[0]+'-'+(l[0]+l[1]-1)}}).then(r=>{if(r.status!==206&&r.status!==200)throw new Error('สถานะ '+r.status);return r.arrayBuffer().then(b=>[r.status,new Uint8Array(b)])}).then(a=>{let u=a[1];if(a[0]===200&&u.length===QV.I.b){QV.whole=u;u=u.slice(l[0],l[0]+l[1])}put(u)}).catch(()=>{QV.down=Date.now()+8000}).then(()=>{delete QV.bz[n]});return false};
 const rdEnd=()=>(+MW.tT||0)+Math.min(2600,700+30*(+MW.tL||0));
 /* เข้าแถวพูด: pa ประกาศดังทันทีทั้งห้องโถง  เจ้าหน้าที่รอเสียงอ่านหน้าจอจบก่อน  ไม่มาใน ms เรียก no */
 const vPut=(k,s,x,y,o)=>{o=o||{};const l=pick(k,s);if(!l||!vOn()){if(o.no)o.no();return false}vGet(l);if(QV.Q.length>12)QV.Q.shift();QV.Q.push({l,x,y,pa:o.pa?1:0,end:Date.now()+(o.ms||(o.pa?9000:4500)),no:o.no||null,R:o.R||(o.pa?48:24),g:o.pa?1:.95});return true};
 const vRun=now=>{const q=QV.Q[0];if(!q)return;if(now>q.end||!Q.kid){QV.Q.shift();QV.miss++;if(q.no)q.no();return}if(now<QV.un||(!q.pa&&now<rdEnd())||!vGet(q.l))return;const r=HOOK.voxAt?HOOK.voxAt(vn(q.l),q.x,q.y,q.R,q.g,q.pa?'qpa':'qst',null):false;if(r===null)return;QV.Q.shift();if(r){QV.n++;QV.un=now+Math.round(q.l[2]*1000)+(q.pa?80:200)}else if(q.no)q.no()};
 QV.num=n=>{const l=Number.isInteger(n)?pick('qa|n'+n,0):null;if(l)vGet(l)};
 QV.pre=()=>{if(!Q.kid||!vOn())return;vLoad();if(!QV.I)return;Q.T.slice(0,8).forEach(t=>QV.num(t.no));if(Q.me)QV.num(Q.me.no);Q.W.forEach(w=>{const l=pick('qa|w'+w.i,0);if(l)vGet(l)})};
 QV.call=(no,i)=>{const h=spk();if(!h)return;fx('ding',h.x,h.y,1);QV.un=Math.max(QV.un,Date.now()+900);if(vPut('qa|n'+no,0,h.x,h.y,{pa:1})){vPut('qa|w'+i,no,h.x,h.y,{pa:1});return}try{const C9=MW.sys.cpeople;if(C9&&typeof C9.qCall==='function')C9.qCall(Q.kid,no,i,h.x,h.y,Q.me&&Q.me.no===no?{own:1}:{})}catch(e){bad('ประกาศแทน',e)}};
 /* เจ้าหน้าที่พูด: staff(จุด,คน,ป้าย,เลขสุ่ม) */
 const CPR={tl:'teller',ns:'nurse',dr:'doctor',of:'officer',pt:'posto'},CPT={hi:'hi',ok:'ok',no:'no',bye:'ty',sign:'sign',book:'ok',yes:'ok',bp:'pres',med:'med',ok2:'fine',exam:'test'},staff=(w,p,t,s)=>{if(vPut(p+'|'+t,s==null?Math.floor(srvN()/1000):s,w.x,w.y))return true;try{const C9=MW.sys.cpeople;return !!(C9&&typeof C9.say==='function'&&J(CPT,t)&&C9.say(w.kid,CPR[p],CPT[t],{x:w.x,y:w.y,own:1}))}catch(e){return false}},/* เสียงของรอบนี้ยังไม่มาใช้เสียงพนักงานของรอบ 379 */srvN=()=>{try{return MW.sys.time.sNow()}catch(e){return Date.now()}};
 /* ---------- ลูป ---------- */
 const tick=now=>{if(now-Q.t<900&&QV.Q.length===0)return;vRun(now);if(now-Q.t<900)return;Q.t=now;link();if(!MW.inMw){if(Q.kid)leave();return}const h=kidAt(S.x,S.y),kid=h&&pts('mwqk',h.kid).length?h.kid:'';
   if(kid!==Q.kid){const keep=Q.me;leave();if(kid){Q.kid=kid;Q.kind=kindOf(kid);if(keep&&keep.k===kid)Q.me=keep;join()}else if(keep)Q.me=keep;return}
   if(kid&&(!Q.join?now-Q.inT>4000:now-Q.inT>15000))join();if(Q.sv&&Math.max(Math.abs(S.x-Q.sv.x),Math.abs(S.y-Q.sv.y))>4)endSv();if(Q.me&&!kid&&Q.me.t9===undefined)Q.me.t9=now;if(Q.me&&!kid&&now-Q.me.t9>95000){Q.me=null;Q.cb=null}};
 /* ---------- ผังชุดอาคาร: โถงบริการ เคาน์เตอร์แถวเหนือ ที่นั่งรอกลางห้อง ตู้กดคิวกับจุดอื่นใกล้ประตูใต้ ขนาดและจุดกำหนดที่ผู้เรียก ---------- */
 const draw=(w,h,ops)=>{const g=Array.from({length:h},()=>Array(w).fill('.'));ops.forEach(o=>{for(let y=o[1];y<=o[3];y++)for(let x=o[0];x<=o[2];x++)if(y>=0&&y<h&&x>=0&&x<w)g[y][x]=o[4]});return g.map(r=>r.join(''))};
 const hall=o=>{const T=MW.sys.world.T,w=o.w,h=o.h,n=o.wins.length,dx=o.door||[Math.floor(w/2)-2,Math.floor(w/2)+1],ops=[[0,0,w-1,h-3,'#'],[1,1,w-2,h-4,'m'],[1,1,w-2,5,'K'],[0,h-2,w-1,h-1,'y'],[dx[0],h-3,dx[1],h-3,'d']].concat(o.ops||[]),P=[];
  o.wins.forEach((q,i)=>P.push([q[0],q[1],(q[2]||'ช่องบริการ '+(i+1))+' (กด Enter)','mwqc',{qw:i+1}]));P.push([dx[1]+4,h-7,'ตู้กดคิว (กด Enter)','mwqk',{q:o.q}]);(o.pts||[]).forEach(p=>P.push(p));(o.seats||[]).forEach(p=>P.push([p[0],p[1],'ที่นั่งรอ (กด Enter นั่ง)','mwbench',{}]));
  return {n:o.n,cat:o.cat||'บริการ',act:o.act,role:o.role,q9:1,M:draw(w,h,ops),L:Object.assign({'#':[T.BLDG,'ชนผนัง'+o.n,'store_wall'],K:[T.COUNTER,'ชนเคาน์เตอร์'+o.n,'counter_store'],m:[T.CTILE,'ใน'+o.n,o.fl||'m8til',{ind:1}],d:[T.SDOOR,'ประตู'+o.n,'m5door_shop',{ind:1}],y:[T.PLAZA,'หน้า'+o.n,'m6is_yard']},o.L||{}),P}};
 const kit=(id,d)=>{if(typeof MW.kit==='function')MW.kit(id,d);else(MW.KITQ=MW.KITQ||[]).push([id,d]);(MW.K381=MW.K381||{})[id]=d};
 MW.q={draw,hall,kit,take,left,quit,serve,line,rows:rowsN,mine:()=>Q.me,mineTxt,end:()=>endSv(),act,staff,Q,KINDS,here:()=>Q.kid,kidAt,kindOf};
 const selfT=()=>{const F=[],ok=(c,w)=>{if(!c)F.push(w)};Object.keys(KINDS).forEach(k=>{ok(!MW.txtBad('ตู้กดคิว'+KINDS[k][0]),'ชื่อที่ '+k);const all=[];Object.keys(KINDS[k][1]).forEach(s=>{const q=KINDS[k][1][s];ok(!MW.txtBad(q[0])&&q[1].length>0,'บริการ '+k+' '+s);all.push(...q[1])});ok(new Set(all).size===all.length&&Math.max(...all)===all.length,'เลขช่องของ '+k+' ซ้ำหรือขาด')});Object.keys(FX).forEach(f=>{try{ok(!!window.__AUDIO.KN.url[FX[f][0]]||!window.__AUDIO.KN.pack,'เสียง '+FX[f][0])}catch(e){}});return F};
 const ONE={mwqk:1,mwqc:1,mwqf:1};MW.one381=ONE;
 MW.reg('queue',{Q,QV,NT,KINDS,FX,HND,DO,selfT,tick,link,got,vPut,pick,vLoad,fx,
  init:()=>{MW.npcPut(HND,DO);srvOn('queue',got)},leave:()=>{if(Q.kid)leave()},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน คิว: '+w))}catch(e){is.push('โลกปัจจุบัน คิว: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 MW.rule('q_npc','ตู้กดคิวและช่องบริการกด Enter ได้',()=>MW.npcOk(HND,DO),()=>{MW.npcPut(HND,DO)},{sys:'queue'});
 MW.rule('q_srv','ทางคุยกับเซิร์ฟเวอร์ของระบบเมืองอยู่ครบ',()=>MW.srv===srv&&MW.srvOn===srvOn&&!!MW.q&&MW.q.take===take,()=>{MW.srv=srv;MW.srvOn=srvOn;if(MW.q)MW.q.take=take},{sys:'queue'});
 MW.rule('q_run','คิวเดินอยู่ตอนอยู่ในอาคาร (ถามเซิร์ฟเวอร์ไม่เกิน 40 วินาทีครั้ง)',()=>!Q.kid||!T3()||document.hidden||Date.now()-Q.inT<40000,()=>{Q.busy=0;Q.inT=0;join()},{sys:'queue',g:8000});
 MW.rule('q_sv','บริการที่ช่องไม่ค้างหลังเดินออก',()=>!Q.sv||Date.now()-Q.svT<1200000,()=>{endSv()},{sys:'queue',g:2000});
 MW.rule('q_one','ช่องบริการกดครั้งเดียวถึงแม้มีคนยืนใกล้',()=>!!MW.one381&&Object.keys(ONE).every(k=>MW.one381[k]===1),()=>{MW.one381=Object.assign(MW.one381||{},{mwqk:1,mwqc:1,mwqf:1})},{sys:'queue'});
 MW.rule('q_self','ข้อทดสอบตัวเองของระบบคิว',()=>selfT().length===0,null,{sys:'queue',s:1});
})()}catch(e){console.error('R381 queue',e);try{bugLog('รอบ 381','ระบบคิวตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('queue','ตั้งไฟล์',e)}catch(x){}}
