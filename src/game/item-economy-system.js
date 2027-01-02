// ===== item-economy-system.js : กระเป๋า ไอเทม อุปกรณ์ และเศรษฐกิจ =====
// เนื้อหา: กระเป๋า (add rem invMenu) การใช้ของ ของตกและเก็บของ แลกเงิน สร้างของ ร้านค้าตามระดับและการจ่ายเงิน อุปกรณ์ เครื่องประดับ การหลอม วิญญาณอุปกรณ์ อาหาร เช็กอินรายวัน สวนสมุนไพร บัตรเปลี่ยนชื่อ
// ไฟล์นี้เป็นชิ้นส่วนของเกม แก้เฉพาะจุดแล้วรัน node build.js เพื่อประกอบเข้า index.html ห้ามลบหรือแก้บรรทัด //#region และ //#endregion เลขลำดับคือลำดับการทำงานจริงในเกม

//#region [game 000350] inventory | add rem remN QTY CONS
/* ===== inventory ===== */
function add(id,q,w){/* รอบ 284: w = เหตุของการได้ของ อยู่ใน mny ไม่ต้องบอก */if(!I[id]||!(Number.isFinite(q)&&q>0)){bugLog('กระเป๋า','ใส่ของผิดปกติ '+id+' x'+q);return}const s=S.inv.find(a=>a.id===id);if(s)s.q+=q;else S.inv.push({id,q});if(INVL.on)INVL.m[id]=(INVL.m[id]||0)+q;ilNote(id,q,w)}
function rem(id,w){return remN(id,1,w)}
/* ลดของ n ชิ้น (ตรวจจำนวน ปรับสมุดบัญชีกันเสกของ) รอบที่ 5 */
function remN(id,n,w){const s=S.inv.find(a=>a.id===id);n=Math.floor(Number(n));if(!s||!(n>=1))return 0;if(n>s.q)n=s.q;s.q-=n;if(INVL.on)INVL.m[id]=Math.max(0,(INVL.m[id]||0)-n);if(s.q<=0)S.inv.splice(S.inv.indexOf(s),1);ilNote(id,-n,w);return n}
/* ===== กระเป๋า (รอบที่ 5 ยุบรวม กฎหมวด 6): เดิม invMenu ห่อซ้อน 4 ชั้น (ต้นฉบับ + หินกลางและเกราะ + คำอธิบายของ + หินวิญญาณ 3 ระดับ) และ useItem 2 ชั้น เหลือชั้นเดียวที่นี่
   Enter = ใช้หรือกิน (ของกินที่มีหลายชิ้นเปิดหน้าต่างเลือกจำนวน) / Delete = ทิ้ง (ถามจำนวนแล้วยืนยัน) / หินวิญญาณทุกระดับดูดซับทีละหลายก้อนได้ ===== */
const QTY={buf:'',bi:-1,open:false,t:0,back:null};/* buf ตัวเลขที่พิมพ์ bi ตำแหน่งที่เลือกตอนพิมพ์ back ของที่เลือกในกระเป๋าก่อนเปิดหน้าต่างเลือกจำนวน */
const CONS=d=>!!d&&(d.u==='hp'||d.u==='qi'||d.u==='xp');/* ของกินได้ ใช้ทีละหลายชิ้นได้ */
/* รอบ 317: ยาและอาหารฟื้นเลือดตามขั้นของผู้กิน (d.v ในตารางเป็นหน่วยก่อนคูณ) เลือดสูงสุดใหญ่ขึ้นตามขั้นด้วยตัวคูณเดียวกัน กินหนึ่งเม็ดจึงฟื้นเป็นส่วนของเลือดสูงสุดเท่าเดิม ปัดเหลือสามหลักให้ฟังง่าย
   hpNames เขียนตัวเลขในชื่อยา (ฟื้นเลือด N) ให้ตรงกับที่เจ้าได้จริง ทำใหม่เองเมื่อขั้นเปลี่ยน ตัวตรวจชื่อ NM288 ใช้ค่าเดียวกัน */
const hpv=d=>{const v=(+(d&&d.v)||0)*hpU();return v>0&&Number.isFinite(v)?Math.max(1,Math.round(+v.toPrecision(3))):1};
const HPNR=/(ฟื้นเลือด \+?)(\d[\d,.]*(?: (?:พัน)?(?:ล้าน)+)?)/,HPN317=window.__HPN317={u:0,n:0,err:0};
const hpName=d=>String(d&&d.n||'').replace(HPNR,(m,a)=>a+nShort(hpv(d),1));
/* รอบ 320: เลขป้องกันในชื่อของ (เกราะ เครื่องประดับ อาหาร ชุดเริ่มต้น) คิดตามขั้นของเจ้า ของที่ขั้นยังไม่ถึงคิดตามขั้นที่ใส่ได้ (dfStep) = เลขที่เจ้าได้จริงตอนใส่   ของร้านหยก (prm) ระบบเติมเกมเขียนชื่อเองทุก 3 วินาทีด้วย dfN */
const DFNR=/(ป้องกัน \+?)(\d[\d,.]*(?: (?:พัน)?(?:ล้าน)+)?)/;
const dfVal=d=>{const v=d?+(d.def||(d.fx&&d.fx.def)||d.dfv):0;return v>0&&Number.isFinite(v)?v:0};
const dfStep=(id,st)=>Math.max(Math.floor(st==null?+S.step:+st)||0,(typeof id==='string'&&Number.isFinite(+LV[id])?Math.floor(+LV[id]):0));
const dfName=(d,id,st)=>{const v=dfVal(d),n=String(d&&d.n||'');return v?n.replace(DFNR,(m,a)=>a+dfN(v,dfStep(id,st))):n};
function hpNames(){try{Object.keys(I).forEach(id=>{const d=I[id];if(!d)return;const n=d.u==='hp'?hpName(d):!d.prm&&dfVal(d)?dfName(d,id):d.n;if(n!==d.n){d.n=n;HPN317.n++}});HPN317.u=hpU();HPN317.s=S.step}catch(e){HPN317.err++}}
const shortN=id=>String((I[id]&&I[id].n)||id).replace(/ \(.*\)$/,'');
const unitOf=id=>/^pill_/.test(id)?'เม็ด':'ชิ้น';
const verbOf=id=>id==='dew'?'ดื่ม':'กิน';
const numIn=v=>parseInt(String(v==null?'':v).replace(/[๐-๙]/g,c=>String(c.charCodeAt(0)-3664)).replace(/[^0-9]/g,''),10);/* รับเลขไทย ๐ ถึง ๙ ด้วย */
const invHere=()=>mn&&mn.items&&mn.items[mn.i]?mn.items[mn.i].t:'';
function invItems(){const it=[{t:'เหรียญทอง '+S.coin+' เหรียญ (กด Enter แลก 200 เหรียญเป็นหินวิญญาณ 1 ก้อน ถ้าแลกที่ผู้แลกเงินในหมู่บ้านได้ 100 เหรียญต่อ 1 ก้อน)',id:'$c'},
  {t:'หินวิญญาณ '+Math.floor(S.gold/100)+' ก้อน เศษ '+S.gold%100+' (สกุลเงินหลัก ใช้ซื้อของ กด Enter ดูดซับ เลือกจำนวนได้ 1 ก้อน = 4 แต้มฝึกฝน)',id:'$s'}];
 STN23.forEach(s=>it.push({t:s[1]+' '+(S[s[2]]||0)+' ก้อน ดูดซับ 1 ก้อน ได้ '+s[4].toLocaleString('en-US')+' แต้มฝึกฝน'+(stnOk23(s)?' เลือกจำนวนได้':' ยังดูดซับไม่ได้ ต้องถึงระดับ'+s[5]),id:s[0]}));
 if(S.arm&&I[S.arm])it.push({t:'สวมอยู่: '+I[S.arm].n,id:'$a'});
 (Array.isArray(S.inv)?S.inv:[]).forEach(s=>{const d=s&&I[s.id];if(!d)return;it.push({t:d.n+' จำนวน '+s.q+(d.u==='eq'?' โจมตี +'+d.atk:'')+' — '+descOf(s.id),id:s.id})});
 try{slBag().forEach(o=>{if(slOk(o))it.push({t:slLine(o)+(S.step<o.st?' ต้องถึง'+realmName(o.st):'')+' ลูกศรขวาดูค่า ลูกศรซ้ายล้าง Delete สลาย',id:'$sl'+o.u})})}catch(e){SLST.err++}/* รอบ 164: วิญญาณอุปกรณ์ */
 return it}
/* invMenu() เปิดกระเป๋าและอ่านหัวเมนู / invMenu(id หรือ true) กลับเข้ากระเป๋าเงียบๆ เลือกค้างที่ของชิ้นเดิม หลังกิน ทิ้ง หรือดูดซับ ได้ยินแค่ผลลัพธ์ ไม่อ่านกระเป๋าซ้ำทั้งหมด */
function invMenu(keep){QTY.open=false;QTY.buf='';{const U=window.__BAGU;if(U&&typeof U.x==='function'){try{return U.x(keep)}catch(e){try{bugLog('กระเป๋า','กระเป๋ากลางพัง ใช้กระเป๋าสำรอง '+(e&&e.message))}catch(x){}}}}/* รอบ 225: กระเป๋าแบบเดียวกันทุกโลก (กระเป๋ากลาง window.__BAGU) ข้างล่างเป็นกระเป๋าสำรองแบบรายการเดียว ใช้เฉพาะตอนกระเป๋ากลางพัง */const it=invItems();
 if(!keep)return menu('กระเป๋า',it,{ent:invEnt,del:invDel,lr:slBagLR,lrOk:slBagOk});
 const was=(mn&&mn.t==='กระเป๋า'&&mn.items[mn.i])?mn.items[mn.i].id:null,want=typeof keep==='string'?keep:was;let i=want?it.findIndex(x=>x.id===want):-1;
 if(i<0)i=Math.min(Math.max(0,mn&&mn.t==='กระเป๋า'?mn.i:(QTY.back?QTY.back.i:0)),it.length-1);mode='menu';mn={t:'กระเป๋า',items:it,i,ent:invEnt,del:invDel,lr:slBagLR,lrOk:slBagOk}}
function invEnt(x){if(!x)return;const id=x.id;QTY.back={id,i:mn?mn.i:0};
 if(id==='$c'){coinUse('$c');return invMenu('$c')}
 if(id==='$s'||STN23.some(q=>q[0]===id))return stoneAsk(id);
 if(slBagOk({id}))return slBagEnt(id);/* รอบ 164 */
 if(id==='$a')return say(S.arm&&I[S.arm]?'สวมอยู่ '+I[S.arm].n+' — '+descOf(S.arm)+' ถอดได้ที่เมนูอุปกรณ์ กด C':'ไม่ได้สวมเกราะ');/* เดิมกด Enter ที่บรรทัดนี้แล้วหินวิญญาณหายไป 1 ก้อน (บั๊ก) */
 if(!I[id]||!S.inv.some(a=>a.id===id))return say('ไม่มีของชิ้นนี้แล้ว');
 useAsk(id)}
function invDel(x){if(!x)return;const id=x.id;QTY.back={id,i:mn?mn.i:0};if(id==='$a')return say('ถอดเกราะที่เมนูอุปกรณ์ กด C ก่อน จึงจะทิ้งได้');if(slBagOk({id}))return slDisAsk(id);/* รอบ 164: Delete ที่วิญญาณ = สลายได้เศษหินคืน */if(id.indexOf('$j')===0)return say('ของร้านหยกทิ้งไม่ได้');/* รอบ 326 */if(id[0]==='$')return say('ทิ้งเงินไม่ได้');dropAsk(id)}
/* หน้าต่างเลือกจำนวน: 1 / ตัวเลือกพิเศษ (เช่น จนเลือดเต็ม) / 5 / 10 / 50 / ครึ่งหนึ่ง / ทั้งหมด / พิมพ์จำนวนเอง
   กดตัวเลข 0 ถึง 9 ใส่จำนวนได้ทันที Delete ลบตัวเลขทีละตัว Enter ยืนยัน Esc กลับเข้ากระเป๋า ตรวจจำนวนทุกครั้ง (เป็นตัวเลข 1 ขึ้นไป ไม่เกินที่มี) */
function qtyOpts(have,extra){const L=[],seen=new Set(),push=(n,t)=>{n=Math.floor(n);if(!(n>=1&&n<=have)||seen.has(n))return;seen.add(n);L.push({n,t})};
 push(1,'1');(extra||[]).forEach(e=>push(e.n,e.t));[5,10,50].forEach(n=>{if(n<have)push(n,String(n))});if(have>=4)push(Math.floor(have/2),'ครึ่งหนึ่ง '+Math.floor(have/2));push(have,'ทั้งหมด '+have);return L}
function qtyMenu(title,have,unit,extra,run){have=Math.floor(Number(have)||0);if(have<1)return say('ไม่มีของ');if(have===1)return run(1);
 const it=qtyOpts(have,extra).map(o=>({t:o.t+' '+unit,n:o.n}));it.push({t:'พิมพ์จำนวนเอง 1 ถึง '+have,typ:1});
 QTY.buf='';QTY.bi=-1;QTY.open=true;QTY.t=Date.now();
 menu(title,it,{qty:have,
  ent:x=>{const b=QTY.buf,useB=!!b&&mn.i===QTY.bi;QTY.buf='';if(useB)return qtyGo(parseInt(b,10),have,run);if(!x)return;
   if(x.typ)return ask('พิมพ์จำนวน 1 ถึง '+have+' แล้วกด Enter',v=>qtyGo(numIn(v),have,run),{num:1,ok:'ตกลง'});
   qtyGo(x.n,have,run)},
  bk:()=>{if(!QTY.buf)return say('พิมพ์ตัวเลขหรือเลือกจากรายการก่อน');QTY.buf=QTY.buf.slice(0,-1);say(QTY.buf?'จำนวน '+QTY.buf+' '+unit+' กด Enter ยืนยัน':'ลบตัวเลขหมดแล้ว เลือกจากรายการ')},
  dig:d=>{const b=(QTY.buf+d).replace(/^0+/,'');QTY.bi=mn.i;if(!b){QTY.buf='';return say('จำนวนต้องเป็น 1 ขึ้นไป')}const n=parseInt(b,10);
   if(n>have){QTY.buf=String(have);return say('มีแค่ '+have+' '+unit+' ใส่เป็น '+have+' กด Enter ยืนยัน')}QTY.buf=b;say(n+' '+unit+' กด Enter ยืนยัน')},
  back:()=>{QTY.open=false;QTY.buf='';invMenu(QTY.back?QTY.back.id:true);say('ยกเลิก กลับสู่กระเป๋า '+invHere())}})}
function qtyGo(n,have,run){QTY.open=false;QTY.buf='';if(!Number.isFinite(n)||n<1){invMenu(QTY.back?QTY.back.id:true);return say('ยกเลิก จำนวนต้องเป็นตัวเลข 1 ขึ้นไป กลับสู่กระเป๋า '+invHere())}run(Math.min(Math.floor(n),have))}
/* ทิ้งของ: เลือกจำนวน แล้วถามยืนยัน ของวางกองรวมกันที่ช่องที่ยืน (กด Enter ตรงนั้นเก็บคืนได้) */
function dropAsk(id){const s=S.inv.find(a=>a.id===id);if(!s||!I[id])return say('ไม่มีของชิ้นนี้แล้ว');const nm=shortN(id),u=unitOf(id);
 qtyMenu('ทิ้ง'+nm+' กี่'+u+' มี '+s.q+' '+u+' กดตัวเลขใส่จำนวนได้',s.q,u,null,n=>conf('ทิ้ง'+nm+' '+n+' '+u+' ใช่ไหม',()=>dropN(id,n)))}
function dropN(id,n){const s=S.inv.find(a=>a.id===id);if(!s||!I[id])return say('ไม่มีของชิ้นนี้แล้ว');if(!(S.hp>0)||!zoneAt(S.x,S.y))return say('ตอนนี้ทิ้งของไม่ได้');
 n=Math.min(Math.floor(Number(n)),s.q);if(!(n>=1))return say('ยกเลิก จำนวนไม่ถูกต้อง');remN(id,n,'thrw,'+id);if(!Array.isArray(S.ground))S.ground=[];
 const g=S.ground.find(a=>a&&a.mine&&a.id===id&&a.x===S.x&&a.y===S.y);if(g)g.q=Math.floor(Number(g.q)||0)+n;else S.ground.push({x:S.x,y:S.y,id,q:n,mine:1});
 try{if(HOOK.xfDrop)HOOK.xfDrop()}catch(e){}/* ประกาศให้ผู้เล่นใกล้ๆ รู้ทันที ไม่รอรอบ */
 const left=(S.inv.find(a=>a.id===id)||{q:0}).q;say('ทิ้งแล้ว '+shortN(id)+' '+n+' '+unitOf(id)+(left?' เหลือ '+left:' หมดกระเป๋า')+hintS('drop1','กด Enter เก็บคืนได้ คนอื่นก็เก็บได้',''));invMenu(id);return n}
/* ดูดซับหินวิญญาณ: เลือกจำนวน หินเป็นเงินด้วย ตั้งแต่ 10 ก้อนขึ้นไปถามยืนยันก่อน */
function stoneAsk(id){if(!(S.hp>0))return say('ตอนนี้ดูดซับไม่ได้');
 if(id==='$s'){const have=Math.floor(Math.max(0,Number(S.gold)||0)/100);if(have<1)return say('หินวิญญาณไม่ถึง 1 ก้อน');
  return qtyMenu('ดูดซับหินวิญญาณกี่ก้อน มี '+have+' ก้อน 1 ก้อนได้ 4 แต้มฝึกฝน กดตัวเลขใส่จำนวนได้',have,'ก้อน',null,n=>stoneGo(id,n))}
 const s=STN23.find(q=>q[0]===id);if(!s)return;if(!stnOk23(s))return say('ระดับยังไม่ถึง ต้องถึงระดับ'+s[5]+' จึงดูดซับ'+s[1]+'ได้');
 const have=Math.floor(Math.max(0,Number(S[s[2]])||0));if(have<1)return say('ไม่มี'+s[1]);
 qtyMenu('ดูดซับ'+s[1]+'กี่ก้อน มี '+have+' ก้อน 1 ก้อนได้ '+s[4].toLocaleString('en-US')+' แต้มฝึกฝน กดตัวเลขใส่จำนวนได้',have,'ก้อน',null,n=>stoneGo(id,n))}
function stoneGo(id,n,ok){const s=id==='$s'?null:STN23.find(q=>q[0]===id);if(id!=='$s'&&!s)return;const nm=s?s[1]:'หินวิญญาณ',per=s?s[4]:4;
 const have=s?Math.floor(Math.max(0,Number(S[s[2]])||0)):Math.floor(Math.max(0,Number(S.gold)||0)/100);n=Math.min(Math.floor(Number(n)),have);
 if(!(n>=1)){invMenu(id);return say('ยกเลิก หรือหินไม่พอ')}if(s&&!stnOk23(s))return say('ระดับยังไม่ถึง ต้องถึงระดับ'+s[5]);
 if(n>=10&&!ok)return conf('ดูดซับ'+nm+' '+n+' ก้อน ได้แต้มฝึกฝน '+(per*n).toLocaleString('en-US')+' ใช่ไหม',()=>stoneGo(id,n,1));
 mny('abs,'+(s?s[2]:'gold')+','+n,()=>{if(s)S[s[2]]=have-n;else S.gold-=100*n});xpg('absx,'+(s?s[2]:'gold')+','+n,()=>{S.exp+=per*n});sfx('levelup');
 say('ดูดซับ'+nm+' '+n+' ก้อน ได้แต้มฝึกฝน '+(per*n).toLocaleString('en-US')+' เหลือ '+(s?S[s[2]]:Math.floor(S.gold/100))+' ก้อน');invMenu(id);return n}
/* กินหรือใช้: ของกินที่มีหลายชิ้นเปิดหน้าต่างเลือกจำนวน (มีตัวเลือก "จนเลือดเต็ม" หรือ "จนลมปราณเต็ม" คำนวณให้) ของอื่นใช้ทีละชิ้นเหมือนเดิม */
function useAsk(id){const s=S.inv.find(a=>a.id===id),d=I[id];if(!s||!d)return say('ไม่มีของชิ้นนี้แล้ว');
 if(!CONS(d)||s.q<2){useItem(id);if((mode==='menu'&&mn&&!mn.bag&&mn.t!=='กระเป๋า')||mode==='input'||mode==='confirm')return;return invMenu(id)}/* รอบ 225: หน้ากระเป๋าทุกหน้ามีธง mn.bag *//* รอบที่ 22: ของที่เปิดเมนูของตัวเอง (เรือเหาะ ตราสำนัก บัตร) ห้ามเปิดกระเป๋าทับ เดิมกด Enter ที่เรือเหาะแล้วเมนูวางเรือโดนกระเป๋าทับทันที วางเรือไม่ได้ */
 if(!lvOk(id))return;const nm=shortN(id),u=unitOf(id),v=verbOf(id),ex=[];
 if(d.u==='hp'||d.u==='qi'){const H=d.u==='hp',cur=H?S.hp:S.qi,mx=H?mhp():mqi(),w=H?'เลือด':'ลมปราณ';if(!(cur<mx))return say(w+'เต็มอยู่แล้ว ไม่ต้อง'+v+nm);
  const need=Math.ceil((mx-cur)/(H?hpv(d):d.v));if(need>=2&&need<s.q)ex.push({n:need,t:'จน'+w+'เต็ม '+need})}
 qtyMenu(v+nm+' กี่'+u+' มี '+s.q+' '+u+' กดตัวเลขใส่จำนวนได้',s.q,u,ex,n=>{consumeN(id,n);invMenu(id)})}
/* กินทีละ n ชิ้น: ยาฟื้นเลือดหรือลมปราณหยุดเองเมื่อเต็ม ชิ้นที่เหลือไม่เสีย คืนกระเป๋า / ของเพิ่มแต้มฝึกฝนได้แต้มครบทุกชิ้น (แต้มเกินขั้นเก็บไว้ใช้ทะลวงขั้นถัดไป) */
function consumeN(id,n){const d=I[id],s=S.inv.find(a=>a.id===id);if(!d||!s)return say('ไม่มีของชิ้นนี้แล้ว'),0;if(!CONS(d))return useItem(id),0;if(!(S.hp>0))return say('ตอนนี้ใช้ของไม่ได้'),0;if(!lvOk(id))return 0;
 n=Math.min(Math.floor(Number(n)),s.q);if(!(n>=1))return say('ยกเลิก จำนวนไม่ถูกต้อง'),0;const nm=shortN(id),u=unitOf(id),v=verbOf(id);
 if(d.u==='xp'){const g=d.v*n;xpg('eatx,'+id+','+n,()=>{S.exp+=g});remN(id,n,'use,'+id+','+n);say('ดูดซับ '+nm+' '+n+' '+u+' ได้แต้มฝึกฝน '+g.toLocaleString('en-US'));sfx('levelup');return n}
 const H=d.u==='hp',mx=H?mhp():mqi(),w=H?'เลือด':'ลมปราณ',dv=H?hpv(d):d.v;let used=0;
 for(let i=0;i<n;i++){const cur=H?S.hp:S.qi;if(!(cur<mx))break;const nv=Math.min(mx,cur+dv);if(H)S.hp=nv;else S.qi=nv;used++}
 if(!used){say(w+'เต็มอยู่แล้ว ไม่ต้อง'+v+nm);return 0}remN(id,used,'use,'+id+','+used);
 say(v+nm+' '+used+' '+u+' '+w+' '+nShort(Math.floor(H?S.hp:S.qi))+' จาก '+nShort(mx)+(used<n?' เต็มแล้ว เหลือ '+(n-used)+' '+u:''));return used}
/* ใช้ของ 1 ชิ้น (ยุบตัวห่อเกราะและวัตถุดิบเข้าแล้ว) ของกินส่งต่อ consumeN ข้อความขึ้นต้น กินโอสถ / กิน / ดื่ม / ดูดซับ ให้เสียงจริงตรงกับของ */
function useItem(id){const d=I[id];if(!d){bugLog('กระเป๋า','ใช้ของที่ไม่มีอยู่จริง '+id);return say('ไม่มีของชิ้นนี้')}if(!S.inv.some(a=>a.id===id))return say('ไม่มี'+shortN(id)+'ในกระเป๋าแล้ว');
 if(d.u==='m')return say(d.n+': '+(IDESC[id]||MUSE[id]||'วัตถุดิบ'));
 if(CONS(d))return consumeN(id,1);if(d.u==='fd')return eatFood(id);if(d.u==='ship')return boatUse(id);if(d.u==='acc')return equipAcc(id);if(/^lk\d$/.test(id))return say(shortN(id)+' ใช้ตอนหลอมที่ช่างหลอมศาสตรา โอกาสสำเร็จเพิ่ม 15%');if(d.u==='box')return window.__BOX?window.__BOX(id):say('หีบยังเปิดไม่ได้');
 if(d.u==='slsh')return slExMenu();if(d.u==='slst')return say(IDESC.slst+' มี '+slF(slCnt('slst'))+' ก้อน');/* รอบ 164 */
 if(!lvOk(id))return;
 if(d.u==='arm'){const o167=S.arm;itx('eqp,'+id+','+(o167||'-'),()=>{rem(id);if(o167)add(o167,1)});S.arm=id;eqXf167(id,o167);try{save()}catch(e){}return say('สวม '+d.n)}
 if(d.u==='eq'){const o167=S.wpn;itx('eqp,'+id+','+(o167||'-'),()=>{rem(id);if(o167)add(o167,1)});S.wpn=id;eqXf167(id,o167);try{save()}catch(e){}try{window.__WKEQ&&window.__WKEQ(id,'eq')}catch(e){}return say('สวมใส่ '+d.n+' โจมตี +'+d.atk)}
 if(d.u==='ps')return A.psPlace(id);if(d.u==='psmv')return A.psMove(id);/* รอบ 100: ป้ายย้ายสำนัก *//* ตราก่อตั้งสำนักส่วนตัว (รอบ 15 ชุดที่ 8) */
 if(d.u==='rn')return A.renameCard(id);/* ยันต์เปลี่ยนชื่อ (รอบ 17 รอบ 255 เปลี่ยนจากบัตร) */
 if(d.u==='esc'){if(TB.on)return say('ทัณฑ์สายฟ้ากำลังจะฟาด ใช้ยันต์หนีไม่ได้');if(window.__SHMOVING&&window.__SHMOVING())return say('เรือกำลังแล่นอยู่กลางฟ้า ใช้ยันต์ส่งกลับไม่ได้ รอเรือจอดก่อน');let tx=SP0[0],ty=SP0[1],tn='หมู่บ้านลำธารใส';
  if(d.to){/* ยันต์ส่งกลับเมืองต่างๆ (รอบ 15 ชุดที่ 4) ปลายทางอ่านจากตารางวงเวทย์ DEST ตัวเดียวกัน ขั้นพลังไม่ถึงปลายทางใช้ไม่ได้และไม่เสียยันต์ */
   const e=((window.__T11&&window.__T11.DEST)||[]).find(a=>a.id===d.to),ez=e&&zoneAt(e.x,e.y);if(!e||!ez||ez.id!==d.to)return say('ยันต์ใบนี้ใช้ไม่ได้ ปลายทางเสียหาย');if(ez.min>S.step&&!godOn())return say('ระดับยังไม่ถึง ต้องถึง'+realmName(ez.min)+'จึงไปที่ '+e.t+' ได้');tx=e.x;ty=e.y;tn=e.t}
  rem(id,'use,'+id+',1');try{if(window.__FX54&&window.__TAL188)window.__FX54('tale')}catch(e){}/* รอบ 188: ฉีกยันต์ส่งกลับ คนที่จุดเดิมได้ยิน */posAllow();if(CAST.on)castCancel();S.x=tx;S.y=ty;posNote();S.fl=false;S.alt=0;S.med=false;walk=false;PEND=null;return say('ยันต์ทำงาน ถูกส่งกลับ'+tn)}
 if(d.u==='ward'){/* ยันต์โล่ปราณ (รอบ 15 ชุดที่ 4) ใช้ตัวแปร buff เดียวกับวิชาเกราะ ลดความเสียหาย 50% */
  if(TB.on)return say('ทัณฑ์สายฟ้ากำลังจะฟาด ใช้ยันต์โล่ไม่ได้');const nw=Date.now();if(buff>nw+Math.max(1,d.dur-3)*1000)return say('เกราะปราณยังคงอยู่ ยังใช้ยันต์ซ้ำไม่ได้');
  rem(id,'use,'+id+',1');buff=Math.max(buff,nw+d.dur*1000);if(window.__FX54&&window.__TAL188)window.__FX54('talw');else sfx('cast');return say(d.n.replace(/ \(.*$/,'')+' ลดความเสียหาย 50% นาน '+d.dur+' วินาที')}
 if(d.u==='pf')return say('ใช้ตอนทะลวงด้วยปุ่ม B ที่ขั้นสูงสุด');
 if(d.u==='sk'){if(S.known.includes(d.k))return say('เรียนวิชานี้แล้ว');if(!SK[d.k])return say('คัมภีร์นี้ยังใช้ไม่ได้');S.known.push(d.k);rem(id,'use,'+id+',1');return say('เรียนรู้ '+SK[d.k].n+' กด S เพื่อติดตั้ง')}
 say('ใช้เองไม่ได้ เป็นวัตถุดิบหรือของขาย')}/* รอบ 157: เดิมบอกว่าใช้ได้ในอนาคต */

//#endregion [game 000350]

//#region [game 000450] coinUse
function coinUse(id){if(id==='$c'){if(S.coin>=200){mny('cuse',()=>{S.coin-=200;S.gold+=100});sfx('buy');say('แลกเหรียญทอง 200 เหรียญ เป็นหินวิญญาณระดับต่ำ 1 ก้อน')}else say('เหรียญทองไม่ถึง 200 เหรียญ')}else if(S.gold>=100){mny('abs,gold,1',()=>{S.gold-=100});xpg('absx,gold,1',()=>{S.exp+=4});sfx('levelup');say('ดูดซับหินวิญญาณ 1 ก้อน ได้แต้มฝึกฝน 4')}else say('หินวิญญาณไม่ถึง 1 ก้อน')}

//#endregion [game 000450]

//#region [game 000600] เก็บของบนพื้น 1 ชิ้น (รอบที่ 5): เอาออกจากพื้นก่อนกันเก็บซ้ำ ตรวจชนิด จำนวน และไอเทม… | takeGround autoLoot dropRowOk dropBad dropChk
/* เก็บของบนพื้น 1 ชิ้น (รอบที่ 5): เอาออกจากพื้นก่อนกันเก็บซ้ำ ตรวจชนิด จำนวน และไอเทมว่ามีจริง ของเสียทิ้งพร้อมบันทึกบั๊ก ไม่ทำให้เกมพัง */
function takeGround(a,o){const i=S.ground.indexOf(a);if(i<0)return false;S.ground.splice(i,1);const ok=v=>Number.isFinite(v)&&v>0&&v<1e9;
 if(a.coin!=null){if(!ok(a.coin)){bugLog('เก็บของ','เหรียญบนพื้นค่าผิดปกติ ทิ้งแล้ว',a);return false}const n=Math.floor(a.coin)||1;mny('pkc,'+(a.k||''),()=>{S.coin+=n});o.push('เหรียญทอง '+n);return true}
 if(a.gold!=null){if(!ok(a.gold)){bugLog('เก็บของ','หินวิญญาณบนพื้นค่าผิดปกติ ทิ้งแล้ว',a);return false}const n=Math.floor(a.gold)||1;mny('pkg,'+(a.k||''),()=>{S.gold+=n});o.push('หินต่ำ '+(n/100).toFixed(2)+' ก้อน');return true}
 const q=Math.floor(Number(a.q==null?1:a.q));if(!I[a.id]||!ok(q)){bugLog('เก็บของ','ของบนพื้นไม่มีอยู่จริงหรือจำนวนผิด ทิ้งแล้ว',a);return false}add(a.id,q,'pick,'+(a.mine?'me,'+a.id:a.k||''));o.push(I[a.id].n+(q>1?' x'+q:''));return true}
function autoLoot(m){/* รอบ 342: m.R = ผลที่เซิร์ฟเวอร์สุ่มมาให้ (รูปอยู่ที่หัวไฟล์ server/rules/dice-roll.js) มีแล้วไม่สุ่มเอง ไม่มี = สุ่มในเครื่องตามเดิม */const R=m.R,RB=R&&(R.b||[]).slice(),RD=R&&Object.assign({},R.d),o=[],q=r=>Array.isArray(r.q)?r.q[0]+Math.floor(Math.random()*(r.q[1]-r.q[0]+1)):(r.q||1);
 (BOSS_DROP[m.k]||[]).forEach(r=>{if(!r)return;
  if(r.cur){let n=0;if(R){const i=RB.findIndex(z=>z[0]===r.cur);if(i<0)return;n=RB.splice(i,1)[0][1]}else{if(Math.random()>=r.p)return;n=q(r)}if(!(n>0))return;mny('bd,'+m.k+','+r.cur,()=>{S[r.cur]=(Number(S[r.cur])||0)+n});o.push('หินวิญญาณระดับ'+({sm:'กลาง',sh:'สูง',sx:'สุดยอด'}[r.cur]||'กลาง')+' '+n+' ก้อน');return}
  if(!I[r.id]){bugLog('ของตก','ไม่มีไอเทม '+r.id);return}
  let n=0;if(R){n=RD[r.id]||0;delete RD[r.id]}else n=dropRolls(r.p,()=>q(r));if(n>0){add(r.id,n,'drop,'+m.k);o.push(I[r.id].n+' x'+n)}});
 HOOK.lq=(HOOK.lq|0)+1;try{S.ground.filter(a=>a&&a.x===S.x&&a.y===S.y&&!a.mine).forEach(a=>takeGround(a,o))}finally{HOOK.lq=Math.max(0,(HOOK.lq|0)-1)}/* รอบ 222 ส่วนที่ 9: ของตกเข้ากระเป๋าเอง เสียงหยิบอาวุธได้ยินคนเดียว */
 say('ได้รับ: '+(o.join(', ')||'ไม่มีของตก'));if(BOSSES.includes(m.k)){if(!R&&!m.late)S.bd[m.k]=Date.now();say(MD[m.k].n+' จะเกิดใหม่ในอีก 30 นาที')}}

/* ตัวตรวจ dropTable (รอบที่ 13): ตารางของตกต้องถูกรูป ตัวทอยหลายครั้งต้องทำงานตรงกำหนด ไม่มีรายการที่ทำให้ได้ undefined หรือ NaN ตอนอสูรตาย
   ตัวซ่อม: ตัดแถวที่เสีย (โอกาสหรือจำนวนผิด ไม่มีไอเทมในเกม) ออกจากตาราง ไม่ให้อสูรตัวนั้นทำให้การเก็บของพังกลางทาง */
const dropRowOk=r=>{if(!r||typeof r!=='object')return false;if(!(Number.isFinite(r.p)&&r.p>0&&r.p<=1))return false;
 if(r.cur?!['sm','sh','sx'].includes(r.cur):!I[r.id])return false;
 const qv=Array.isArray(r.q)?r.q:[r.q==null?1:r.q,r.q==null?1:r.q];return qv.length===2&&qv.every(v=>Number.isFinite(v)&&v>=1&&v<=100000)&&qv[0]<=qv[1]};
const dropBad=()=>{const o=[];
 if(!(Number.isInteger(DROP_ROLLS)&&DROP_ROLLS>=1&&DROP_ROLLS<=4))o.push('ของตก: จำนวนครั้งที่ทอยไม่ถูกต้อง ('+DROP_ROLLS+')');
 try{if(dropRolls(1,()=>1)!==DROP_ROLLS||dropRolls(0,()=>1)!==0||dropRolls(1,()=>3)!==3*DROP_ROLLS)o.push('ของตก: ตัวทอยหลายครั้งคำนวณผิด')}catch(e){o.push('ของตก: ตัวทอยหลายครั้งพัง '+e.message)}
 Object.keys(MD).forEach(k=>{const it=MD[k]&&MD[k].it;if(!Array.isArray(it)){o.push('ของตก: อสูร '+k+' ไม่มีรายการของตก');return}it.forEach(i=>{if(!I[i])o.push('ของตก: อสูร '+k+' ตกไอเทมที่ไม่มีอยู่ '+i)})});
 Object.keys(BOSS_DROP).forEach(k=>{const rows=BOSS_DROP[k];if(!MD[k]){o.push('ของตก: ตารางของ '+k+' ไม่มีอสูรตัวนี้');return}if(!Array.isArray(rows)){o.push('ของตก: ตารางของ '+k+' ไม่ใช่รายการ');return}
  rows.forEach((r,j)=>{if(!dropRowOk(r))o.push('ของตก: '+k+' แถวที่ '+(j+1)+' เสีย ('+JSON.stringify(r)+')')})});
 return o};
const dropChk=()=>{try{return dropBad()}catch(e){return['ตัวตรวจของตก (dropTable) ทำงานพลาด: '+e.message]}};
CHK.push(dropChk);
(window.__R5DGH=window.__R5DGH||[]).push(is=>{dropChk().forEach(m=>is.push(m))});
(window.__R5FXH=window.__R5FXH||[]).push(fx=>{let n=0;
 Object.keys(BOSS_DROP).forEach(k=>{const rows=BOSS_DROP[k];if(!Array.isArray(rows))return;const ok=rows.filter(dropRowOk);if(ok.length!==rows.length){n+=rows.length-ok.length;BOSS_DROP[k]=ok}});
 Object.keys(MD).forEach(k=>{const d=MD[k];if(!d)return;if(!Array.isArray(d.it)){d.it=[];n++}else{const a=d.it.filter(i=>I[i]);if(a.length!==d.it.length){n+=d.it.length-a.length;d.it=a}}});
 if(n)fx.push(['droptbl','ตารางของตกมีรายการที่เสีย '+n+' รายการ ตัดทิ้งแล้ว'])});
window.__DROPX={DROP_ROLLS,dropRolls,dropBad,dropRowOk};
/* รอบที่ 5: ตัวห่อกระเป๋าเดิมยุบเข้า invMenu/useItem ต้นฉบับแล้ว */

// currency
const CUR={c:['เหรียญทอง',()=>S.coin,v=>S.coin=v],l:['หินต่ำ',()=>Math.floor(S.gold/100),v=>{S.gold=v*100+S.gold%100}],m:['หินกลาง',()=>S.sm,v=>S.sm=v],h:['หินสูง',()=>S.sh,v=>S.sh=v],x:['หินสุดยอด',()=>S.sx,v=>S.sx=v]};
const EX=[{f:'c',t:'l',cost:100,gain:1},{f:'l',t:'c',cost:1,gain:80},{f:'l',t:'m',cost:100,gain:1},{f:'m',t:'l',cost:1,gain:95},{f:'m',t:'h',cost:100,gain:1},{f:'h',t:'m',cost:1,gain:95},{f:'h',t:'x',cost:100,gain:1},{f:'x',t:'h',cost:1,gain:95}];
function exchMenu(){const ops=EX.map(o=>({t:'แลก'+CUR[o.f][0]+' '+o.cost+' เป็น'+CUR[o.t][0]+' '+o.gain+' ต่อครั้ง (มี '+CUR[o.f][1]()+')',o}));ops.push({t:'ขายวัตถุดิบเป็นเหรียญทอง',sell:1});
 menu('ผู้แลกเงิน เหรียญ '+S.coin+' หินต่ำ '+CUR.l[1]()+' กลาง '+S.sm+' สูง '+S.sh+' สุดยอด '+S.sx,ops,{ent:x=>{
  if(x.sell){const L=S.inv.filter(a=>SELLP[a.id]).map(a=>({t:I[a.id].n+' มี '+a.q+' ชิ้นละ '+SELLP[a.id]+' เหรียญ',id:a.id}));return menu('ขายวัตถุดิบ',L,{ent:y=>ask('ขาย '+I[y.id].n+' กี่ชิ้น',v=>{const n=parseInt(v),h=(S.inv.find(a=>a.id===y.id)||{q:0}).q;if(!(n>0)||n>h){mode='menu';return say('ยกเลิก หรือมีไม่พอ')}mny('smat,'+y.id+','+n,()=>{remN(y.id,n);S.coin+=n*SELLP[y.id]});sfx('buy');say('ขายแล้ว ได้ '+n*SELLP[y.id]+' เหรียญ')})})}
  ask('แลกกี่ครั้ง',v=>{const n=parseInt(v),o=x.o;if(!(n>0)){mode='menu';return say('ยกเลิก')}if(CUR[o.f][1]()<o.cost*n){mode='menu';return say('ไม่พอ ต้องใช้'+CUR[o.f][0]+' '+o.cost*n)}mny('ex,'+EX.indexOf(o)+','+n,()=>{CUR[o.f][2](CUR[o.f][1]()-o.cost*n);CUR[o.t][2](CUR[o.t][1]()+o.gain*n)});sfx('buy');say('แลกแล้ว ได้'+CUR[o.t][0]+' '+o.gain*n)})}})}
const RECIPES={tailor:[{o:'arm_hide',m:{hide:5,fur:5}},{o:'arm_bear',m:{rock:6,hide:6}},{o:'arm_king',m:{king_fang:3,hide:10}}],smith:[{o:'sw_tusk',m:{tusk:8,ore:2}},{o:'sw_scale',m:{scale:8,venom:5}}],herb:[{o:'pill_hp2',m:{herb_sp:6,shoot:2}},{o:'pill_qi2',m:{mush_sp:6,dew:2}}]};
function craftMenu(np,n){const has=id=>(S.inv.find(a=>a.id===id)||{q:0}).q;menu(n.n+' (สร้างของ)',RECIPES[np].map(r=>({t:I[r.o].n+' ต้องการ '+Object.entries(r.m).map(([k,v])=>I[k].n+' '+has(k)+'/'+v).join(' ')+reqTxt(r.o),r})),{ent:x=>{const r=x.r;if(!lvOk(r.o,2))return;if(!Object.entries(r.m).every(([k,v])=>has(k)>=v))return say('วัตถุดิบไม่พอ');itx('crft,'+r.o,()=>{Object.entries(r.m).forEach(([k,v])=>remN(k,v));add(r.o,1)});sfx('buy');say('สร้าง '+I[r.o].n+' สำเร็จ')}})}

//#endregion [game 000600]

//#region [game 000630] รอบที่ 5: ตัวห่อกระเป๋าเดิมยุบเข้า invMenu/useItem ต้นฉบับแล้ว | _ci coinUse= A.equip=
const _ci=coinUse;coinUse=function(id){if(id==='$c')say('แลกเหรียญเป็นหินวิญญาณที่เศรษฐีเฉียนในหมู่บ้าน');else if(id==='$s')_ci(id);else say('หินระดับกลางขึ้นไปใช้แลกที่ผู้แลกเงิน')};
/* รอบที่ 5: ตัวห่อกระเป๋าเดิมยุบเข้า invMenu/useItem ต้นฉบับแล้ว */
A.equip=function(){menu('อุปกรณ์',[{t:'อาวุธ: '+(S.wpn?I[S.wpn].n:'ไม่มี')+' กด Enter เพื่อถอด',s:'wpn'},{t:'เกราะ: '+(S.arm?I[S.arm].n:'ไม่มี')+' ป้องกันรวม '+dfN(defn())+' กด Enter เพื่อถอด',s:'arm'}],{ent:x=>{const id=S[x.s];if(id){add(id,1,'eqp,-,'+id);S[x.s]=null;say('ถอดแล้ว')}mode='play'}})};

//#endregion [game 000630]

//#region [game 000680] descOf
function descOf(id,noPrice){const d=I[id],f=v=>Number(v).toLocaleString('en-US');let s='';if(d.u==='hp')s='ฟื้นเลือด '+nShort(hpv(d),1);else if(d.u==='qi')s='ฟื้นปราณ '+f(d.v);else if(d.u==='xp')s='เพิ่มแต้มฝึกฝน '+f(d.v);else if(d.u==='eq')s='อาวุธ โจมตี +'+f(d.atk);else if(d.u==='arm')s='เกราะ ป้องกัน +'+dfN(d.def,dfStep(id));else if(d.u==='sk')s='คัมภีร์ เรียนวิชา '+SK[d.k].n;else if(d.u==='pf')s='ใช้ทะลวงขั้น 9 ไปสร้างรากฐาน';else if(d.u==='esc')s='ส่งกลับหมู่บ้านทันที';
 s=s?s+(IDESC[id]?' — '+IDESC[id]:''):(IDESC[id]||MUSE[id]||'วัตถุดิบ');if(d.p&&!noPrice)s+=' ราคา '+priceTxt(d.p);if(SELLP[id])s+=' ขายได้ '+f(SELLP[id])+' เหรียญ';return s}

//#endregion [game 000680]

//#region [game 000750] A.herbMenu=
/* Shift M: เมนูสมุนไพรและของที่เก็บได้ในเขตนี้ เรียงใกล้ไปไกล กดลูกศรขึ้นลงเลือก Enter เดินอัตโนมัติไปเก็บให้ถึงที่แล้วเก็บเอง กดปุ่มใดก็ได้เพื่อหยุด */
A.herbMenu=function(){const z=zoneAt(S.x,S.y);if(!z)return say('ไม่พบเขตที่ยืนอยู่');const L=[];ND.forEach(a=>{if(a&&!a.dead&&a.z===z.id&&I[a.id]&&Number.isFinite(a.x)&&Number.isFinite(a.y))L.push({nd:a,x:a.x,y:a.y,n:I[a.id].n})});(Array.isArray(S.ground)?S.ground:[]).forEach(g=>{if(!g||!Number.isFinite(g.x)||!Number.isFinite(g.y)||zoneAt(g.x,g.y)?.id!==z.id)return;const n=g.coin!=null?'เหรียญทอง '+g.coin:g.gold!=null?'หินต่ำ '+(g.gold/100).toFixed(2)+' ก้อน':I[g.id]?I[g.id].n+(g.q>1?' x'+g.q:''):null;if(n)L.push({gr:g,x:g.x,y:g.y,n:'ของตกพื้น '+n})});try{(HOOK.xfItems?HOOK.xfItems():[]).forEach(o=>L.push(o))}catch(e){}L.forEach(o=>{o.d=dist(S,o)});L.sort((a,b)=>a.d-b.d);const M=L.slice(0,60);if(!M.length)return say('ไม่มีสมุนไพรหรือของให้เก็บในเขตนี้');menu('สมุนไพรและของที่เก็บได้ '+z.n,M.map(o=>({t:o.n+' '+rel(o.x-S.x,o.y-S.y),o})),{ent:x=>{const o=x.o;if(o.nd&&(o.nd.dead||!ND.includes(o.nd))){mode='play';return say('สมุนไพรนี้ถูกเก็บไปแล้ว')}if(o.gr&&!S.ground.includes(o.gr)){mode='play';return say('ของชิ้นนี้ไม่อยู่แล้ว')}if(o.r&&!(HOOK.xfAlive&&HOOK.xfAlive(o.r))){mode='play';return say('ของชิ้นนี้ถูกเก็บไปแล้วหรือไม่อยู่แล้ว')}goal={x:o.x,y:o.y,n:o.n,nd:o.nd||null,gr:o.gr||null,rd:o.r||null};mode='play';say('เดินไปเก็บ'+o.n);walk=true}})};

//#endregion [game 000750]

//#region [game 000860] fdB
function fdB(k){try{const F=S.food;if(!F||typeof F!=='object')return 0;const e=F[k];return e&&e.t>Date.now()&&Number.isFinite(e.v)?e.v:0}catch(e){return 0}}

//#endregion [game 000860]

//#region [game 000890] รอบที่ 20: ในนิยายคัมภีร์วิถีเซียน เรือเหาะ (飞舟) วางหินวิญญาณไว้ในค่ายกลขับเคลื่อน ป… | eatFood bfOf bfSet bfTime bfFill
function eatFood(id){const d=I[id];if(!d||!d.fx)return;if(!(S.hp>0))return say('ตอนนี้กินไม่ได้');if(!remN(id,1,'eat,'+id))return say('ไม่มีของชิ้นนี้แล้ว');
 if(!S.food||typeof S.food!=='object'||Array.isArray(S.food))S.food={};const now=Date.now(),o=[];
 Object.keys(d.fx).forEach(k=>{const v=d.fx[k],e=S.food[k],cur=e&&e.t>now&&Number.isFinite(e.v)?e.v:0;S.food[k]={v:Math.max(cur,v),t:Math.max(e&&e.t>now?e.t:0,now+d.dur*1000)};o.push(FXN18[k]+(k==='rg'||k==='rq'?'ทีละน้อย':' +'+(k==='def'?dfN(S.food[k].v):S.food[k].v)))});
 const dr=/^(สุรา|ชา|ซุป)/.test(d.n);if(!snd18(dr?'drink':'eat',.85))sfx(dr?'drink':'pick');mp18('drink');
 say((dr?'ดื่ม':'กิน')+shortN(id)+' ได้ผล '+o.join(' ')+' นาน '+Math.round(d.dur/60)+' นาที');try{save()}catch(e){}}

/* รอบที่ 20: ในนิยายคัมภีร์วิถีเซียน เรือเหาะ (飞舟) วางหินวิญญาณไว้ในค่ายกลขับเคลื่อน ปราณในหินถูกดูดใช้ตลอดเวลาที่บิน หินหมดเรือก็บินไม่ได้ ต้องใส่หินก้อนใหม่
   S.bfuel[เรือ] = หินวิญญาณที่ใส่ไว้ในเรือ (หน่วยหินต่ำ) เติมกี่ก้อนก็ได้ ไหลออกทุกวินาทีตามอัตรา burn ของเรือ เฉพาะตอนบิน เดินทางไกลใช้หินเพิ่ม 10 เท่าของเวลาเดินทาง */
function bfOf(id){if(!S.bfuel||typeof S.bfuel!=='object'||Array.isArray(S.bfuel))S.bfuel={};const v=Number(S.bfuel[id]);return Number.isFinite(v)&&v>0?v:0}
function bfSet(id,v){bfOf(id);S.bfuel[id]=Math.max(0,Math.floor(Number(v)||0))}
function bfTime(id){const d=I[id],sec=d&&d.burn?bfOf(id)/d.burn:0;if(sec<60)return Math.floor(sec)+' วินาที';if(sec<3600)return Math.floor(sec/60)+' นาที';return Math.floor(sec/3600)+' ชั่วโมง '+Math.floor(sec%3600/60)+' นาที'}
function bfFill(id,after){const d=I[id];const P=[[600,'10 นาที'],[1800,'30 นาที'],[3600,'1 ชั่วโมง'],[10800,'3 ชั่วโมง'],[36000,'10 ชั่วโมง']];
 menu('เติมหินใส่'+shortN(id)+' มี '+priceTxt(bfOf(id))+' บินได้อีก '+bfTime(id),
  P.map(p=>({t:'เติมพอบิน '+p[1]+' ใช้ '+priceFull(p[0]*d.burn),v:p[0]*d.burn})).concat([{t:'ยกเลิก',x:1}]),{ent:x=>{if(x.x){mode='play';mn=null;return say('ยกเลิก')}
   payMenu(x.v,'หินวิญญาณใส่เรือเหาะ',()=>{bfSet(id,bfOf(id)+x.v);mode='play';mn=null;snd18('coins',.7);snd18('swell',.45,.25);try{save()}catch(e){}say('เติมหินวิญญาณแล้ว บินได้อีก '+bfTime(id));if(after)after()},()=>{if(mode==='menu'&&mn&&/^ชำระค่า/.test(mn.t))return;mode='play';mn=null},'bfuel,'+id+','+x.v)}})}

//#endregion [game 000890]

//#region [game 000910] foodShop shipShop
function foodShop(n){menu(n.n+' มีเหรียญทอง '+fmt9(Math.floor(S.coin||0)),FOODS18.map(id=>({t:I[id].n+' ราคา '+I[id].cp+' เหรียญทอง','id':id})),{ent:x=>{const cp=I[x.id].cp,mx=Math.min(99,Math.floor((S.coin||0)/cp));
  if(mx<1)return say('เหรียญทองไม่พอ ต้องใช้ '+cp+' เหรียญ มี '+Math.floor(S.coin||0));
  qtyMenu('ซื้อ'+shortN(x.id)+' กี่ชิ้น ชิ้นละ '+cp+' เหรียญทอง ซื้อได้ไม่เกิน '+mx+' ชิ้น',mx,'ชิ้น',null,q=>{q=Math.min(Math.floor(Number(q)),Math.floor((S.coin||0)/cp));mode='play';mn=null;if(!(q>=1))return say('ยกเลิก');
   mny('food,'+x.id+','+q,()=>{S.coin-=q*cp;add(x.id,q)});sfx('buy');try{save()}catch(e){}say('ซื้อ'+shortN(x.id)+' '+q+' ชิ้น จ่าย '+q*cp+' เหรียญทอง เหลือ '+Math.floor(S.coin))})}})}
function shipShop(n){menu(n.n+' เรือใช้หินวิญญาณตอนบิน',SHIPS18.map(id=>({t:I[id].n+' ราคา '+priceFull(I[id].sp)+' ใช้หิน '+I[id].burn+' หินต่ำทุกวินาทีที่บิน (ชั่วโมงละ '+priceTxt(I[id].burn*3600)+')'+(S.inv.some(a=>a.id===id)?' (มีแล้ว)':''),id})),{ent:x=>{if(S.inv.some(a=>a.id===x.id))return say('เจ้ามีเรือลำนี้อยู่แล้ว');
  payMenu(I[x.id].sp,I[x.id].n,()=>{add(x.id,1);mode='play';mn=null;try{save()}catch(e){}snd18('creaktree',.7);snd18('coins',.5,.2);say('ได้รับ'+shortN(x.id)+' ใช้จากกระเป๋า เติมหินวิญญาณก่อนบิน')},()=>shipShop(n),'ship,'+x.id)}})}

//#endregion [game 000910]

//#region [game 001090] รอบที่ 22 (10 พ.ย. 2569): เครื่องประดับ 6 ช่อง อาวุธและเกราะขั้นเทพแปลงกาย ศิลาหลอมศ… | ACSL,ACSK EQSL myEq eqLines selfCard
/* ===== รอบที่ 22 (10 พ.ย. 2569): เครื่องประดับ 6 ช่อง อาวุธและเกราะขั้นเทพแปลงกาย ศิลาหลอมศาสตรา และระบบหลอมยกระดับอุปกรณ์ (กฎหมวด 16) =====
   ค้นคว้า: ในนิยายฝึกตน ผู้ฝึกตนหลอมศาสตรา (炼器) ด้วยวัตถุดิบวิเศษ ยิ่งหลอมซ้ำศาสตรายิ่งแกร่ง ศาสตราเกรดสูงรับการหลอมได้มากชั้นกว่า หลอมชั้นสูงมีโอกาสล้มเหลว เสียวัตถุดิบ
   ช่องสวมใส่: อาวุธ เกราะ หมวก รองเท้า เข็มขัด กำไล แหวน สร้อยคอ (S.acc) ระดับหลอมของแต่ละชิ้นเก็บที่ S.enh[รหัสของ]
   หลอมได้สูงสุดตามขั้นใหญ่ของของ: หลอมรวมลมปราณ +5 สร้างรากฐาน +10 แก่นทองคำ +15 วิญญาณแรกเริ่ม +20 เทพแปลงกาย +25 หลอมแต่ละชั้นค่าพลังของชิ้นนั้นเพิ่ม 10 เปอร์เซ็นต์ */
const ACSL={head:'หมวก',feet:'รองเท้า',belt:'เข็มขัด',wrist:'กำไล',ring:'แหวน',neck:'สร้อยคอ'},ACSK=Object.keys(ACSL);
/* รอบ 159 (22 พ.ย. 2569 ผู้บงการสั่ง): ข้อมูลผู้ฝึกตนแบบเลื่อนอ่านทีละบรรทัด ใช้ชุดเดียวกันทั้งปุ่ม L (ตัวเอง) และดูข้อมูลผู้เล่นอื่น (Enter ใกล้ตัว)
   บัตรข้อมูล c = {n ชื่อ, st ขั้น, hp mh เลือด, at โจมตี, df ป้องกัน, pw พลังรวม, eq อุปกรณ์ที่สวม "ช่อง:รหัส:ระดับหลอม|...", ti ฉายาที่เติม, ch ฉายาและตำแหน่งทั้งหมด} */
const EQSL=[['w','อาวุธ'],['a','เกราะ']].concat(ACSK.map(k=>[k,ACSL[k]]));
function myEq(){const o=[];const p=(s,id)=>{if(id&&I[id])o.push(s+':'+id+':'+enh(id))};p('w',S.wpn);p('a',S.arm);ACSK.forEach(k=>p(k,accOf(k)));let t=o.join('|').slice(0,900);try{if(window.__FOPUB)window.__FOPUB().forEach(f=>{if(t.length+1+f.length<=900)t+=(t?'|':'')+f})}catch(e){}return t}/* รอบ 173: ต่อท้ายค่าจริงของศิษย์ข้างกาย ไม่เกิน 900 ตัวอักษร */
function eqLines(eq,st){const m={};/* รอบ 320: st = ขั้นของคนที่สวม เลขป้องกันในชื่อคิดตามขั้นของเขา */String(eq||'').split('|').forEach(s=>{const a=s.split(':');if(a.length>=2&&a[0]&&a[1])m[a[0]]=[a[1],Math.max(0,Math.floor(+a[2]||0))]});
 return EQSL.map(([k,l])=>{const e=m[k];if(!e)return{t:l+' ไม่ได้สวม'};let n=I[e[0]]&&I[e[0]].n?(I[e[0]].prm?String(I[e[0]].n):dfName(I[e[0]],e[0],st)):'ของที่เกมรุ่นนี้ไม่รู้จัก';try{const P9=window.__PRM126;if(I[e[0]]&&I[e[0]].prm&&P9&&P9.pname&&P9.pname(e[0]))n=P9.pname(e[0])}catch(x){}/* รอบ 160: ของร้านหยกบอกชื่อและระดับ ไม่ใช้ค่าพลังตามขั้นของคนดู */return{t:l+' '+n+(e[1]?' หลอมแล้ว +'+e[1]:'')}})}
/* รอบ 317: เลือดบนบัตรเป็นหน่วยก่อนคูณ (mhp0) เหมือนทุกรุ่นที่ผ่านมา เกมรุ่นเก่ากับรุ่นใหม่และผู้ตรวจบนเซิร์ฟเวอร์จึงอ่านเลขเดียวกัน คนที่เอาไปอ่านออกเสียงคูณตัวคูณของขั้นบนบัตรเองที่ cardHpT ห้ามส่งเลขที่คูณแล้วขึ้นบัตร */
function cardHpT(c){const u=hpU(c.st),h=+c.hp||0,m=+c.mh||0;return 'เลือด '+nShort(h*u,1)+' จาก '+nShort(m*u,1)+' ('+Math.max(0,Math.min(100,Math.round(100*h/(m||1))))+' เปอร์เซ็นต์)'}
function selfCard(){const c={n:String(S.pname||'ผู้ฝึกตน').slice(0,24)||'ผู้ฝึกตน',st:Math.max(0,S.step|0),hp:S.hp>0?Math.max(1,Math.round(S.hp/hpU())):0,mh:Math.max(1,Math.floor(+mhp0()||1)),at:Math.max(0,Math.floor(+atk()||0)),df:Math.max(0,Math.floor(+defn()||0)),pw:0,eq:myEq(),ti:'',ch:''};
 try{c.pw=Math.max(0,Math.floor(+POW123(atk(),defn(),mhp0(),mqi(),S.step)||0))}catch(e){}try{const P=window.__PRM126;c.ti=String((P&&P.curTitle&&P.curTitle())||'').slice(0,40)}catch(e){}try{c.ch=String((window.__CS100&&window.__CS100.tt&&window.__CS100.tt())||(S.title?'ฉายา'+S.title:'')).slice(0,90)}catch(e){}return c}
function cardLines(c,self){c=c||{};const F=n=>Math.round(+n||0).toLocaleString('en-US'),L=[],put=f=>{try{const t=f();if(t)L.push({t:String(t)})}catch(e){}};
 put(()=>String(c.n||'ผู้ฝึกตน')+(self?' (ตัวเจ้าเอง)':''));/* รอบ 159: บรรทัดแรกคือชื่อเสมอ ฉายาที่เติมแยกไว้บรรทัดถัดไป */put(()=>c.ti?'ฉายาที่เติม '+String(c.ti):'');put(()=>'ขั้นพลัง '+realmName(Math.max(0,Math.min(R.length-1,+c.st|0))));put(()=>'พลังรวม '+F(c.pw));
 put(()=>+c.mh>0?cardHpT(c):'');put(()=>'พลังโจมตี '+F(c.at));put(()=>'ป้องกัน '+dfN(c.df,c.st));
 try{eqLines(c.eq,c.st).forEach(x=>L.push(x))}catch(e){}put(()=>{const t=String(c.ch||'').trim();return t?'ฉายาและตำแหน่งทั้งหมด '+t:'ไม่มีฉายาและตำแหน่ง'});return L}
const ESL={wpn:['ศิลาหลอมศาสตรา','อาวุธ'],arm:['เกล็ดเหล็กหลอมเกราะ','เกราะ'],head:['ผลึกหลอมมงกุฎ','หมวก'],feet:['ขนวิหคหลอมรองเท้า','รองเท้า'],belt:['เอ็นอสูรหลอมเข็มขัด','เข็มขัด'],wrist:['หยกหลอมกำไล','กำไล'],ring:['ผลึกดาราหลอมแหวน','แหวน'],neck:['ไข่มุกหลอมสร้อยคอ','สร้อยคอ']},ESK=Object.keys(ESL);
const stoneId=(sl,t)=>sl==='wpn'?'rf'+t:'es_'+sl+t,slotOfId=id=>{const d=I[id];return !d?null:d.u==='eq'?'wpn':d.u==='arm'?'arm':(d.slot||null)},rStone=t=>stoneId(ESK[Math.floor(Math.random()*ESK.length)],t);
const ACT22=['หลอมรวมลมปราณ','สร้างรากฐาน','แก่นทองคำ','วิญญาณแรกเริ่ม','เทพแปลงกาย'],ECAP=[5,10,15,20,25];
{const NM=[['หมวกผ้าป่านปราณ','รองเท้าผ้าเดินป่า','เข็มขัดหนังหมูป่า','กำไลไม้พุทรา','แหวนหยกเขียว','สร้อยคอเขี้ยวหมาป่า'],
  ['หมวกเหล็กกล้ารากฐาน','รองเท้าหนังเสือดาวสายฟ้า','เข็มขัดหนังวานร','กำไลทองแดงปราณ','แหวนหยกขาวรากฐาน','สร้อยคอขนวิหคเพลิง'],
  ['มงกุฎแก่นทอง','รองเท้าเมฆาแก่นทอง','เข็มขัดเกล็ดทอง','กำไลทองคำแก่นทอง','แหวนผลึกแก่นทอง','สร้อยคอไข่มุกแก่นทอง'],
  ['มงกุฎทารกวิญญาณ','รองเท้าเหินวิญญาณ','เข็มขัดวิญญาณอสนี','กำไลหยกวิญญาณ','แหวนวิญญาณม่วง','สร้อยคอมังกรเพลิงวิญญาณ'],
  ['มงกุฎเทพแปลงกาย','รองเท้าเทพเหินนภา','เข็มขัดเทพศิลา','กำไลเทพอสนี','แหวนเทพสวรรค์','สร้อยคอเทพมังกรอสนี']];
 const DF=[20,90,190,300,480],AT=[40,150,2700,90000,1500000],PR=[2000,60000,600000,20000000,300000000],LVA=[3,13,23,33,43];
 for(let t=0;t<5;t++)ACSK.forEach((sl,i)=>{const id='ac_'+sl+t,o={n:'',u:'acc',slot:sl,p:Math.round(PR[t]*(i>=3?1.3:1))};
  if(sl==='head'||sl==='feet'||sl==='belt')o.def=DF[t];else if(sl==='neck'){o.atk=Math.round(AT[t]*.6);o.def=Math.round(DF[t]*.5)}else o.atk=AT[t];
  o.n=NM[t][i]+' ('+[o.atk?'โจมตี +'+o.atk.toLocaleString('en-US'):'',o.def?'ป้องกัน +'+o.def:''].filter(Boolean).join(' ')+')';I[id]=o;LV[id]=LVA[t];
  IDESC[id]=ACSL[sl]+'ระดับ'+ACT22[t]+' สวมได้หนึ่งชิ้นต่อช่อง กด Enter ในกระเป๋าเพื่อสวม หลอมยกระดับได้สูงสุด +'+ECAP[t]+' ที่ช่างหลอมศาสตรา'});
 [['wpn_d1','กระบี่เทพแปลงกายตัดภพ',40,2400000,60000000],['wpn_d2','ทวนเทพอสนีผ่าฟ้า',44,5000000,150000000],['wpn_d3','กระบี่เทพจักรวาลไร้ขอบ',48,10000000,400000000]].forEach(a=>{I[a[0]]={n:a[1]+' (โจมตี +'+a[3].toLocaleString('en-US')+')',u:'eq',atk:a[3],p:a[4]};LV[a[0]]=a[2];IDESC[a[0]]='ศาสตราขั้นเทพแปลงกาย หลอมยกระดับได้สูงสุด +25'});
 [['arm_d1','เกราะเทพแปลงกายเกล็ดมังกร',40,1500,50000000],['arm_d2','เกราะเทพอสนีพันชั้น',44,1750,120000000],['arm_d3','เกราะเทพจักรวาลอมตะ',48,2000,300000000]].forEach(a=>{I[a[0]]={n:a[1]+' (ป้องกัน +'+a[3].toLocaleString('en-US')+')',u:'arm',def:a[3],p:a[4]};LV[a[0]]=a[2];IDESC[a[0]]='เกราะขั้นเทพแปลงกาย หลอมยกระดับได้สูงสุด +25'});
 const RFN=ACT22.slice(0,5).map(a=>'ศิลาหลอมศาสตราขั้น'+a)/* รอบ 288: เรียกขั้นเหมือนของหลอมอีก 7 ช่อง เดิม ปราณ รากฐาน แก่นทอง ทารกวิญญาณ */,RFP=[300,6000,100000,2500000,50000000];
 for(let t=0;t<5;t++){I['rf'+t]={n:RFN[t],u:'m',p:RFP[t]};LV['rf'+t]=t*10;IDESC['rf'+t]='วัตถุดิบหลอมยกระดับอาวุธระดับ'+ACT22[t]+' ได้จากอสูรและบอสขั้นนี้ หีบสมบัติลับ ภารกิจค่าหัว หรือซื้อจากช่างหลอมศาสตรา';
  ESK.forEach(sl=>{if(sl==='wpn')return;const id='es_'+sl+t;I[id]={n:ESL[sl][0]+'ขั้น'+ACT22[t],u:'m',p:RFP[t]};LV[id]=t*10;IDESC[id]='วัตถุดิบหลอมยกระดับ'+ESL[sl][1]+'ระดับ'+ACT22[t]+' ใช้ได้กับ'+ESL[sl][1]+'เท่านั้น ได้จากอสูรและบอสขั้นนี้ หีบสมบัติลับ ภารกิจค่าหัว หรือซื้อจากช่างหลอมศาสตรา'});
  I['rc'+t]={n:'แก่นหลอมสวรรค์ขั้น'+ACT22[t],u:'m',p:RFP[t]*15};LV['rc'+t]=t*10;IDESC['rc'+t]='แก่นหลอมหายาก ใช้ตอนหลอมขึ้นชั้นที่ 5 10 15 20 25 ได้จากบอสและภารกิจค่าหัว';
  I['lk'+t]={n:'ยันต์ฟ้าประทานโชคขั้น'+ACT22[t],u:'m',p:RFP[t]*8};LV['lk'+t]=t*10;IDESC['lk'+t]='ยันต์เพิ่มโอกาสหลอมสำเร็จอีก 15% ใช้ได้ครั้งละ 1 แผ่นกับอุปกรณ์ขั้น'+ACT22[t]+' หลอมสำเร็จหรือล้มเหลวยันต์ก็หมดไป';
  I['ch'+t]={n:'หีบสมบัติลับขั้น'+ACT22[t],u:'box',p:RFP[t]*10};LV['ch'+t]=0;IDESC['ch'+t]='หีบปริศนาจากบอสและอสูร กด Enter เพื่อเปิด สุ่มได้ศิลาหลอม แก่นหลอมสวรรค์ ยันต์โชค หินวิญญาณ เหรียญทอง หรือเครื่องประดับขั้น'+ACT22[t]}}
const etier=id=>Math.max(0,Math.min(4,itemTier(id))),ecap=id=>ECAP[etier(id)];
function enh(id){if(!S.enh||typeof S.enh!=='object'||Array.isArray(S.enh))S.enh={};const v=Math.floor(Number(S.enh[id])||0);return Math.max(0,Math.min(I[id]?ecap(id):0,v))}
const emul=id=>1+.1*enh(id);
function accOf(sl){if(!S.acc||typeof S.acc!=='object'||Array.isArray(S.acc))S.acc={};const id=S.acc[sl];return id&&I[id]&&I[id].u==='acc'&&I[id].slot===sl?id:null}
/* รอบที่ 26: ค่าพลังหลังหลอม = ค่าเดิม + (10% ของค่าเดิม หรือค่าขั้นต่ำต่อชั้น ถ้า 10% น้อยกว่า) x จำนวนชั้น เดิมของเกรดต่ำหลอมแล้วเพิ่มแค่เศษ จนดูเหมือนไม่เพิ่ม */
const EMIN={atk:[6,60,900,25000,300000],def:[3,10,18,30,45]};
function eStat(id,k,L){const d=I[id];if(!d)return 0;const b=Number(d[k])||0;if(!b)return 0;const lv=L==null?enh(id):Math.max(0,Math.min(ecap(id),L));return Math.round(b+Math.max(b*.1,EMIN[k][etier(id)]||0)*lv)}
function stTxt(id,L){const d=I[id];if(!d)return '';const o=[];if(d.atk){const v=eStat(id,'atk',L),m=typeof hvMulOf==='function'?hvMulOf(id):1;o.push('โจมตี '+v.toLocaleString('en-US')+(m>1?' อาวุธหนักนับจริง '+Math.round(v*m).toLocaleString('en-US'):''))}if(d.def)o.push('ป้องกัน '+dfN(eStat(id,'def',L),dfStep(id)));return o.join(' ')}
function gearAtk(){let a=S.wpn&&I[S.wpn]?Math.round(eStat(S.wpn,'atk')*((hvW()||{a:1}).a)):0;/* รอบ 158: อาวุธหนัก */ACSK.forEach(sl=>{const id=accOf(sl);if(id&&I[id].atk)a+=eStat(id,'atk')});return a+slSum('a')}/* รอบ 164: + โจมตีของวิญญาณที่ฝัง */
function gearDef(){let a=S.arm&&I[S.arm]?eStat(S.arm,'def'):0;ACSK.forEach(sl=>{const id=accOf(sl);if(id&&I[id].def)a+=eStat(id,'def')});return a+slSum('d')}/* รอบ 164: + ป้องกันของวิญญาณที่ฝัง */
/* ===== รอบ 164 (23 พ.ย. 2569 ผู้บงการสั่ง): วิญญาณอุปกรณ์ =====
   ย่อยอุปกรณ์ที่ไม่ใช้ที่ช่างหลอมศาสตรา ได้วิญญาณอุปกรณ์ หรือเศษหินล้างวิญญาณ / เศษหิน 10 ก้อน = หินล้างวิญญาณ 1 ก้อน (กด Enter ที่เศษในกระเป๋า ที่ไหนก็ได้ หรือที่ช่างหลอม)
   วิญญาณ 6 ระดับตามระดับอุปกรณ์ ทั่วไป ดี หายาก ยอดเยี่ยม สวรรค์ ตำนาน / ขั้นของวิญญาณ = ขั้นที่ต้องถึงของอุปกรณ์ที่ย่อย
   ค่าสูงสุดของวิญญาณแต่ละค่า = ค่าพื้นฐานของขั้นนั้น x ร้อยละของระดับ (ไม่ต่ำกว่าค่าขั้นต่ำของระดับ) ค่าต่ำสุด = 1 ใน 4 ของค่าสูงสุด
     โจมตี: โจมตีพื้นฐานของขั้น (R[ขั้น][0]) / ป้องกัน: ป้องกันอ้างอิงของขั้น (pw162Ref รอบ 162) / เลือด: เลือดพื้นฐานของขั้น (R[ขั้น][1])
     ร้อยละ ทั่วไป 1.5 ดี 2.5 หายาก 4 ยอดเยี่ยม 6 สวรรค์ 8.5 ตำนาน 12 / ค่าขั้นต่ำโจมตีและป้องกัน 10 15 22 32 45 65 เลือด 30 45 70 100 140 200
   สุ่มแต่ละค่าแยกกันในช่วงต่ำสุดถึงสูงสุด ค่าสูงออกยากกว่าค่าต่ำ ล้างใหม่ใช้หินล้างวิญญาณ 1 ก้อน สุ่มใหม่ทั้งสามค่า
   ฝังได้ช่องละ 1 ดวง 8 ช่อง (อาวุธ เกราะ หมวก รองเท้า เข็มขัด กำไล แหวน สร้อยคอ) วิญญาณติดอยู่กับช่อง เปลี่ยนชิ้นในช่องนั้น วิญญาณยังอยู่ ทำงานเฉพาะตอนสวมของในช่องนั้น
   ค่าของวิญญาณที่ฝังรวมเข้าโจมตี (gearAtk) ป้องกัน (gearDef) เลือดสูงสุด (mhp) พลังรวม POW123 จึงขึ้นตามเอง
   ข้อมูลในเซฟ: S.souls วิญญาณในกระเป๋า [{u รหัส,g ระดับ,st ขั้น,a โจมตี,d ป้องกัน,h เลือด}] / S.sock วิญญาณที่ฝัง {ช่อง: วิญญาณ} เซฟเก่าไม่มี = ว่าง */
const SLG=['','ทั่วไป','ดี','หายาก','ยอดเยี่ยม','สวรรค์','ตำนาน'],SLP=[0,.015,.025,.04,.06,.085,.12],SLFA=[0,10,15,22,32,45,65],SLFH=[0,30,45,70,100,140,200];
const SLCH=[0,.1,.22,.4],SLUP=[0,.1,.1,.1,.06,.04,0],SLSH=[0,3,6,12],SLDS=[0,2,4,8,15,30,60],SLMAX=200,SLEX=10,/* รอบ 170 (ผู้บงการ: เศษหินได้น้อยเกิน อย่าขี้เหนียว): ย่อยอุปกรณ์ เดิม 1 2 4 + ขั้น/10 เป็น 3 6 12 + ขั้น/5 + สุ่ม 0 ถึง 2 ได้วิญญาณก็ได้เศษครึ่งหนึ่งด้วย / สลายวิญญาณ เดิม 1 2 3 5 8 12 เป็น 2 4 8 15 30 60 + ขั้นของวิญญาณ/10 x 2 / ย่อยชุดร้านหยกได้เศษด้วย */SLRX=/^s[0-9a-z]{4,24}$/;
const SLST={roll:0,dis:0,soul:0,re:0,emb:0,fix:0,err:0,last:''};
const slF=v=>Math.round(+v||0).toLocaleString('en-US');
const SLPMIN=2000,SLPMAX=3000;/* รอบ 185 (ผู้บงการเลือก 28 พ.ย.): วิญญาณแต่ละดวงมีเลขลับหนึ่งเลขระหว่าง 2,000 ถึง 3,000 ล้างดวงนั้นครบเลขนั้นได้ค่าเต็มทั้งสามค่าแน่นอน ก่อนถึงได้เต็มทั้งสามค่าพร้อมกันไม่ได้ ไม่บอกตัวเลขหรือตัวนับให้ผู้เล่น ทุกระดับทุกขั้นเหมือนกัน ตัวนับเก็บในวิญญาณ (r) */
const slRc=o=>Math.max(0,Math.floor(+(o&&o.r)||0));
/* เลขลับคิดจากรหัสวิญญาณ (FNV-1a) ดวงเดิมได้เลขเดิมทุกเครื่องทุกครั้ง ไม่ต้องเก็บเพิ่มในเซฟ */
const slTgt=o=>{const u=String(o&&o.u||'');let h=2166136261;for(let i=0;i<u.length;i++){h^=u.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return SLPMIN+h%(SLPMAX-SLPMIN+1)};
const slFull=o=>{try{const r=slRng(o.st,o.g);return ['a','d','h'].every(k=>+o[k]>=r[k][1])}catch(e){return false}};
I.slsh={n:'เศษหินล้างวิญญาณ',u:'slsh',p:2};I.slst={n:'หินล้างวิญญาณ',u:'slst',p:20};LV.slsh=0;LV.slst=0;
IDESC.slsh='ได้จากการย่อยอุปกรณ์ที่ช่างหลอมศาสตรา หรือสลายวิญญาณอุปกรณ์ เศษ 10 ก้อนหลอมเป็นหินล้างวิญญาณ 1 ก้อน กด Enter ที่นี่เพื่อหลอมได้ทุกที่';
IDESC.slst='ใช้ล้างค่าวิญญาณอุปกรณ์ สุ่มโจมตี ป้องกัน เลือด ใหม่ทั้งสามค่า ครั้งละ 1 ก้อน กดลูกศรซ้ายที่วิญญาณในกระเป๋าหมวดวิญญาณอุปกรณ์ หรือในเมนูอุปกรณ์ C ล้างวิญญาณดวงเดียวกันไปเรื่อยๆ จะได้ค่าเต็มทั้งสามค่าในที่สุด';
function slBag(){if(!Array.isArray(S.souls))S.souls=[];return S.souls}
function slSock(){if(!S.sock||typeof S.sock!=='object'||Array.isArray(S.sock))S.sock={};return S.sock}
function slK(){return ['wpn','arm'].concat(ACSK)}
function slN(k){return k==='wpn'?'อาวุธ':k==='arm'?'เกราะ':(ACSL[k]||k)}
function slId(k){return k==='wpn'||k==='arm'?(S[k]&&I[S[k]]?S[k]:null):accOf(k)}
function slSum(k){let v=0;try{const o=slSock();slK().forEach(s=>{const q=o[s];if(q&&typeof q==='object'&&slId(s)){const n=+q[k];if(Number.isFinite(n)&&n>0)v+=n}})}catch(e){SLST.err++}return v}
function slRng(st,gr){st=Math.max(0,Math.min(R.length-1,Math.floor(+st)||0));gr=Math.max(1,Math.min(6,Math.floor(+gr)||1));const p=SLP[gr];let rd=14;try{rd=Math.max(14,+pw162Ref(st)||0)}catch(e){}
 const mx=[Math.max(SLFA[gr],Math.round(R[st][0]*p)),Math.max(SLFA[gr],Math.round(rd*p)),Math.max(SLFH[gr],Math.round(R[st][1]*p))],lo=v=>Math.max(1,Math.round(v*.25));
 return{a:[lo(mx[0]),mx[0]],d:[lo(mx[1]),mx[1]],h:[lo(mx[2]),mx[2]]}}
function slRoll(o){const r=slRng(o.st,o.g),K=['a','d','h'],one=()=>K.forEach(k=>{const lo=r[k][0],hi=r[k][1];o[k]=Math.max(lo,Math.min(hi,Math.round(lo+(hi-lo)*Math.pow(Math.random(),1.4))))}),full=()=>K.every(k=>o[k]>=r[k][1]);
 if(slRc(o)>=slTgt(o))K.forEach(k=>{o[k]=r[k][1]});/* รอบ 185: ล้างครบเลขลับของดวงนี้ ได้เต็มทั้งสามค่าแน่นอน */
 else{one();for(let t=0;t<64&&full();t++)one();if(full()){const k=K[Math.floor(Math.random()*3)];o[k]=Math.max(r[k][0],r[k][1]-1)}}/* รอบ 185: ยังไม่ถึง ออกเต็มทั้งสามค่าพร้อมกัน สุ่มใหม่ทั้งชุด (ชุดที่ไม่เต็มทั้งหมดกระจายเหมือนเดิม) */
 SLST.roll++;return o}
function slAll(){const L=slBag().filter(o=>o&&typeof o==='object').map(o=>({o,w:'bag'}));const K=slSock();Object.keys(K).forEach(k=>{if(K[k]&&typeof K[k]==='object')L.push({o:K[k],w:k})});return L}
function slFind(u){return slAll().find(x=>x.o.u===u)||null}
function slNew(gr,st){let u='';for(let i=0;i<20;i++){u='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);if(!slFind(u))break}return slRoll({u,g:Math.max(1,Math.min(6,gr|0)),st:Math.max(0,Math.min(R.length-1,st|0))})}
function slOk(o){return !!o&&typeof o==='object'&&typeof o.u==='string'&&SLRX.test(o.u)&&Number.isInteger(o.g)&&o.g>=1&&o.g<=6&&Number.isInteger(o.st)&&o.st>=0&&o.st<R.length&&['a','d','h'].every(k=>Number.isFinite(o[k])&&o[k]>=1)}
/* รอบ 317: เลือดของวิญญาณเก็บเป็นหน่วยก่อนคูณ (o.h) ตัวเลขที่อ่านคือเลือดที่เจ้าได้จริงตามขั้นตอนนี้ (st ใส่ได้เมื่ออ่านของขั้นอื่น) */
function slH(v,st){return nShort(v*hpU(st),1)}
const slSt=o=>Math.max(S.step|0,o.st|0);/* รอบ 320: ขั้นที่ฝังได้จริง */
function slLine(o){return 'วิญญาณ'+SLG[o.g]+' ของ'+realmName(o.st)+' โจมตี '+slF(o.a)+' ป้องกัน '+dfN(o.d,slSt(o))+' เลือด '+slH(o.h,slSt(o))}
function slPct(v,r){return r[1]>r[0]?Math.round(100*(v-r[0])/(r[1]-r[0])):100}
function slInfo(o){const r=slRng(o.st,o.g),q=k=>{const f=k==='h'?v=>slH(v,slSt(o)):k==='d'?v=>dfN(v,slSt(o)):slF;return f(o[k])+' จากช่วง '+f(r[k][0])+' ถึง '+f(r[k][1])+' ได้ '+slPct(o[k],r[k])+' ส่วนร้อยของช่วง'};
 return 'วิญญาณ'+SLG[o.g]+' ของ'+realmName(o.st)+' โจมตี '+q('a')+' ป้องกัน '+q('d')+' เลือด '+q('h')+(S.step<o.st?' ต้องถึง'+realmName(o.st)+'จึงฝังได้':'')+(slFull(o)?' ค่าเต็มทั้งสามค่าแล้ว':'')+(slFull(o)?'':' หินล้างมี '+slF(slCnt('slst'))+hintS('slwash','กดลูกศรซ้ายล้างค่าใหม่',''))}/* รอบ 185 */
function slCnt(id){const a=S.inv.find(q=>q&&q.id===id);return a?Math.max(0,Math.floor(+a.q||0)):0}
function slOpen(t,items,o,keep,quiet){if(!items.length)return say(t+' ว่างเปล่า');if(!quiet)return (menu(t,items,o),keep!=null&&mn&&mn.items[keep]?(mn.i=keep):0);mode='menu';mn=Object.assign({t,items,i:Math.max(0,Math.min(items.length-1,keep|0))},o||{})}
/* ยืนยันก่อนล้าง Esc หรือ ไม่ล้าง กลับเมนูเดิม done(true) หลังล้าง done(false) ไม่ล้าง */
function slReAsk(o,done){const f=slFind(o&&o.u);if(!f)return say('ไม่พบวิญญาณดวงนี้แล้ว');const have=slCnt('slst');if(slFull(o))return say('วิญญาณดวงนี้ค่าเต็มทั้งสามค่าแล้ว ไม่ต้องล้าง');/* รอบ 185 */
 if(have<1)return say('ไม่มีหินล้างวิญญาณ หลอมจากเศษ '+SLEX+' ก้อน มีเศษ '+slF(slCnt('slsh'))+' ก้อน');
 menu('ยืนยันล้าง'+slLine(o)+' ใช้หิน 1 ก้อน มี '+slF(have)+' ค่าเดิมหายไป สุ่มใหม่',[{t:'ยืนยัน ล้างวิญญาณดวงนี้',y:1},{t:'ไม่ล้าง กลับ'}],{ent:x=>{if(!x||!x.y)return (done(false),say('ไม่ล้าง'));if(x.u185)return;x.u185=1;
   if(!slFind(o.u))return (done(false),say('ไม่พบวิญญาณดวงนี้แล้ว'));if(slFull(o))return (done(false),say('วิญญาณดวงนี้ค่าเต็มทั้งสามค่าแล้ว ไม่ต้องล้าง'));if(remN('slst',1,'slws')!==1)return (done(false),say('หักหินล้างวิญญาณไม่สำเร็จ'));const was=slLine(o);o.r=slRc(o)+1;slRoll(o);SLST.re++;S.slr185=Math.max(0,Math.floor(+S.slr185||0))+1;const fu=o.r>=slTgt(o)&&slFull(o);try{sfx('capdone')}catch(e){}if(fu)setTimeout(()=>{try{sfx('rare')}catch(e){}try{mp18('rare')}catch(e){}},900);try{save()}catch(e){}/* รอบ 185: นับครั้งเงียบๆ ได้เต็มเสียงของหายาก คนรอบตัวได้ยิน */
   done(true);say((fu?'ล้างแล้ว ได้ค่าเต็มทั้งสามค่า เดิม ':'ล้างแล้ว เดิม ')+was.replace(/^วิญญาณ\S+ ของ.*? โจมตี/,'โจมตี')+' ตอนนี้ '+slInfo(o),1)},back:()=>(done(false),say('ไม่ล้าง')),backT:'↩ ไม่ล้าง กลับ'})}
function slEmbed(k,u){const f=slFind(u),bag=slBag();if(!f||f.w!=='bag')return say('ไม่พบวิญญาณดวงนี้ในกระเป๋า');const o=f.o;if(!slK().includes(k))return say('ช่องนี้ฝังวิญญาณไม่ได้');
 if(!slId(k))return say('ต้องสวม'+slN(k)+'ก่อนจึงฝังวิญญาณได้');if(S.step<o.st)return say('วิญญาณดวงนี้ต้องถึง'+realmName(o.st)+'ก่อน');
 const i=bag.indexOf(o);if(i<0)return say('ไม่พบวิญญาณดวงนี้ในกระเป๋า');const pw0=POW123(atk(),defn(),mhp0(),mqi(),S.step);bag.splice(i,1);const K=slSock(),old=K[k];K[k]=o;if(old&&typeof old==='object')bag.push(old);SLST.emb++;
 try{sfx('soulset')}catch(e){}/* รอบ 192: ฝังวิญญาณ = เสียงกลอนโลหะลงช่อง รอบ 222 ส่วนที่ 8: แยกจากเสียงติดตั้งวิชาลงปุ่ม */try{save()}catch(e){}const pw1=POW123(atk(),defn(),mhp0(),mqi(),S.step);
 say('ฝัง'+slLine(o)+' ใน'+slN(k)+'แล้ว'+(old?' ดวงเดิมกลับเข้ากระเป๋า':'')+' พลังรวม '+slF(pw0)+' เป็น '+slF(pw1),1)}
function slOut(k){const K=slSock(),o=K[k];if(!o)return say('ช่องนี้ไม่มีวิญญาณ');if(slBag().length>=SLMAX)return say('วิญญาณในกระเป๋าเต็ม '+SLMAX+' ดวง สลายดวงที่ไม่ใช้ก่อน');
 delete K[k];slBag().push(o);try{sfx('stow')}catch(e){}try{save()}catch(e){}say('ถอด'+slLine(o)+' แล้ว พลังรวม '+slF(POW123(atk(),defn(),mhp0(),mqi(),S.step)),1)}
function slDissolve(u){const bag=slBag(),i=bag.findIndex(o=>o&&o.u===u);if(i<0)return 0;const o=bag[i],n=slDsOf(o);bag.splice(i,1);add('slsh',n,'slds,'+(o.g|0)+','+Math.floor(Math.max(0,+o.st||0)));try{sfx('buy')}catch(e){}try{save()}catch(e){}return n}
/* ย่อยอุปกรณ์: ของในกระเป๋าเท่านั้น (ชิ้นที่สวมอยู่ไม่อยู่ในกระเป๋า) ของร้านหยกย่อยไม่ได้ (ระบบร้านหยกคืนของที่หายตามบันทึกการซื้อ ย่อยได้ = เสกวิญญาณได้ไม่จำกัด) */
function slCanDis(id){const d=I[id];return !!d&&(d.u==='eq'||d.u==='arm'||d.u==='acc')&&!d.prm&&slCnt(id)>0}
function slRk(id){let r=1;try{r=HOOK.grank?HOOK.grank(id):1}catch(e){}r=Math.floor(+r)||1;return Math.max(1,Math.min(3,r))}
function slShOf(r,st){return (SLSH[Math.max(1,Math.min(3,r|0))]||3)+Math.floor(Math.max(0,+st||0)/5)+Math.floor(Math.random()*3)}
function slDsOf(o){return o?(SLDS[o.g]||2)+2*Math.floor(Math.max(0,+o.st||0)/10):0}
function slDisN(id,n){const out={n:0,souls:[],sh:0};if(!slCanDis(id))return out;const r=slRk(id),st=Math.max(0,Math.min(R.length-1,Math.floor(+LV[id]||0)));n=Math.max(0,Math.min(Math.floor(+n)||0,slCnt(id)));
 itx(()=>'sldn,'+id+','+out.n,()=>{for(let i=0;i<n;i++){if(slBag().length>=SLMAX)break;if(remN(id,1)!==1)break;out.n++;SLST.dis++;
  if(Math.random()<SLCH[r]){let gr=r;while(gr<6&&Math.random()<SLUP[gr])gr++;const o=slNew(gr,st);slBag().push(o);out.souls.push(o);SLST.soul++;out.sh+=Math.ceil(slShOf(r,st)/2)}else out.sh+=slShOf(r,st)}
 if(out.sh>0)add('slsh',out.sh)});return out}
function slExN(n){n=Math.floor(+n)||0;if(n<1||slCnt('slsh')<n*SLEX)return 0;return itx('slex,'+n,()=>{const got=remN('slsh',n*SLEX);if(got!==n*SLEX){if(got>0)add('slsh',got);return 0}add('slst',n);return n})}
function slExMenu(){const have=slCnt('slsh'),mx=Math.floor(have/SLEX);if(mx<1)return (say('เศษหินล้างวิญญาณไม่พอ ต้องมี '+SLEX+' มี '+slF(have)+' ก้อน'));
 qtyMenu('หลอมเศษหินล้างวิญญาณ '+SLEX+' ก้อน เป็นหินล้างวิญญาณ 1 ก้อน มีเศษ '+slF(have)+' ก้อน หลอมได้ '+slF(mx)+' ก้อน หลอมกี่ก้อน',mx,'ก้อน',null,q=>{mode='play';mn=null;const k=slExN(q);if(!k)return say('หลอมไม่สำเร็จ เศษไม่พอ');try{sfx('buy')}catch(e){}try{save()}catch(e){}
  say('ได้หินล้างวิญญาณ '+slF(k)+' ก้อน ตอนนี้มี '+slF(slCnt('slst'))+' เศษเหลือ '+slF(slCnt('slsh')),1)})}
const SLHELP='วิญญาณอุปกรณ์: ย่อยอุปกรณ์ที่ไม่ใช้ที่ช่างหลอมศาสตรา ได้วิญญาณอุปกรณ์ หรือได้เศษหินล้างวิญญาณ ของระดับทั่วไปได้วิญญาณร้อยละ 10 ดีร้อยละ 22 หายากร้อยละ 40 ที่เหลือได้เศษหิน ของระดับสูงยังมีโอกาสได้วิญญาณระดับสูงกว่าของที่ย่อย ไปถึงยอดเยี่ยม สวรรค์ และตำนาน ของร้านหยกย่อยไม่ได้'
 +' / ค่าของวิญญาณขึ้นกับระดับและขั้นของอุปกรณ์ที่ย่อย มีโจมตี ป้องกัน เลือด สุ่มแยกกันในช่วงต่ำสุดถึงสูงสุด ค่าสูงออกยาก'
 +' / ฝัง: กด C เลือกช่องที่สวมอยู่ กด Enter แล้วเลื่อนลงไปที่วิญญาณ ลูกศรขวาดูค่าและช่วง ลูกศรซ้ายล้างค่าใหม่ (ถามยืนยันก่อน ใช้หินล้างวิญญาณ 1 ก้อน) Enter ฝัง วิญญาณที่ฝังอยู่กด Enter ถอดคืนกระเป๋า วิญญาณติดอยู่กับช่อง เปลี่ยนชิ้นวิญญาณยังอยู่'
 +' / เศษหินล้างวิญญาณ '+SLEX+' ก้อน หลอมเป็นหินล้างวิญญาณ 1 ก้อน กด Enter ที่เศษในกระเป๋า ทำได้ทุกที่รวมในบ้านของเจ้า หรือที่ช่างหลอมศาสตรา'
 +' / ในกระเป๋ากด Tab ไปหมวดวิญญาณอุปกรณ์ ลูกศรขวาดูค่า ลูกศรซ้ายล้าง Delete สลายวิญญาณที่ไม่ใช้ได้เศษหินคืน / กด Shift \\ เปิดเมนูวิญญาณอุปกรณ์'
 +' / ล้างวิญญาณดวงเดียวกันไปเรื่อยๆ จะได้ค่าเต็มทั้งสามค่าในที่สุด ทุกระดับทุกขั้น วิญญาณที่ค่าเต็มแล้วล้างไม่ได้อีก';/* รอบ 185 */
/* เมนูช่องอุปกรณ์ (Enter ที่เมนู C): ถอด / วิญญาณที่ฝังอยู่ / วิญญาณในกระเป๋าเรียงจากดีสุด ลูกศรขวาดูค่า ลูกศรซ้ายล้าง Enter ฝัง */
function slSlotMenu(k,keep,off){try{const id=slId(k),sk=slSock()[k],bag=slBag().filter(o=>o&&typeof o==='object').slice().sort((x,y)=>y.g-x.g||(y.st-x.st)||((y.a+y.d+y.h)-(x.a+x.d+x.h)));
 if(!id&&!sk){mode='play';mn=null;return say('ช่อง'+slN(k)+'ว่าง ไม่ได้สวมอะไร สวมของก่อนจึงฝังวิญญาณได้')}
 const it=[];if(id)it.push({t:'ถอด'+shortN(id)+(typeof enTxt==='function'?enTxt(id):'')+' เข้ากระเป๋า',a:'off'});
 if(sk)it.push({t:'วิญญาณที่ฝังอยู่ '+slLine(sk)+(id?'':' ยังไม่ทำงาน สวม'+slN(k)+'ก่อน')+' กด Enter ถอด',a:'sl',o:sk});
 bag.forEach(o=>it.push({t:'ฝัง'+slLine(o)+(S.step<o.st?' ต้องถึง'+realmName(o.st):''),so:o}));
 if(!bag.length)it.push({t:'ไม่มีวิญญาณอุปกรณ์ในกระเป๋า',a:'none'});
 const re=(i,q)=>slSlotMenu(k,i,off,q),T='ช่อง'+slN(k)+(id?' '+shortN(id):'')+' วิญญาณในกระเป๋า '+bag.length+' ดวง ลูกศรขวาดูค่าวิญญาณ ลูกศรซ้ายล้างวิญญาณ Enter เลือก';
 const O={ent:x=>{if(!x)return;const ix=mn?mn.i:0;if(x.a==='off'){if(typeof off==='function')return off(k);mode='play';mn=null;return say('ถอดที่เมนูอุปกรณ์ C')}
   if(x.a==='none'){mode='play';mn=null;return say(x.t)}if(x.a==='sl'){slOut(k);return re(0,1)}if(x.so){slEmbed(k,x.so.u);return re(id?1:0,1)}},
  lr:(act,x)=>{const o=x&&(x.so||x.o);if(!o)return;if(act==='right')return say(slInfo(o),1);const ix=mn?mn.i:0;slReAsk(o,()=>re(ix,1))},lrOk:x=>!!(x&&(x.so||(x.a==='sl'&&x.o))),
  back:()=>A.equip(),backT:'↩ กลับเมนูอุปกรณ์'};
 slOpen(T,it,O,keep,arguments[3])}catch(e){SLST.err++;SLST.last='เมนูช่อง '+(e&&e.message);try{bugLog('วิญญาณอุปกรณ์',SLST.last)}catch(x){}mode='play';mn=null;say('เปิดเมนูวิญญาณไม่สำเร็จ บันทึกบั๊กไว้แล้ว')}}
/* กระเป๋า: วิญญาณอยู่หมวดวิญญาณอุปกรณ์ รหัสบรรทัด $sl + รหัสวิญญาณ */
const slBagOk=x=>!!(x&&typeof x.id==='string'&&x.id.indexOf('$sl')===0);
function slBagOf(x){const u=x&&String(x.id).slice(3);return slBag().find(o=>o&&o.u===u)||null}
function slBagLR(act,x){const o=slBagOf(x);if(!o)return say('ไม่พบวิญญาณดวงนี้แล้ว');if(act==='right')return say(slInfo(o),1);slReAsk(o,()=>invMenu(x.id))}
function slBagEnt(id){const o=slBagOf({id});if(!o)return say('ไม่พบวิญญาณดวงนี้แล้ว');say(slInfo(o)+hintS('slput','ฝังได้ที่เมนูอุปกรณ์ กด C',''),1)}
function slDisAsk(id){const o=slBagOf({id});if(!o)return say('ไม่พบวิญญาณดวงนี้แล้ว');const n=slDsOf(o);
 menu('ยืนยันสลาย'+slLine(o)+' ได้เศษ '+n+' ก้อน วิญญาณหายถาวร',[{t:'ยืนยัน สลายวิญญาณดวงนี้',y:1},{t:'ไม่สลาย กลับเข้ากระเป๋า'}],{ent:x=>{if(!x||!x.y){invMenu(id);return say('ไม่สลาย')}const got=slDissolve(o.u);invMenu(true);say(got?'สลายวิญญาณแล้ว ได้เศษ '+got+' ก้อน มีเศษ '+slF(slCnt('slsh')):'ไม่พบวิญญาณดวงนี้แล้ว',1)},back:()=>{invMenu(id);say('ไม่สลาย')}})}
/* ช่างหลอมศาสตรา: เลือกอุปกรณ์ในกระเป๋าที่จะย่อย */
function slDisMenu(n,keep){const L=(Array.isArray(S.inv)?S.inv:[]).filter(s=>s&&slCanDis(s.id)).map(s=>{const r=slRk(s.id),st=Math.floor(+LV[s.id]||0);return{t:shortN(s.id)+' ระดับ'+SLG[r]+' จำนวน '+s.q+' ของ'+realmName(st)+' โอกาสได้วิญญาณร้อยละ '+Math.round(SLCH[r]*100)+' ไม่ได้วิญญาณได้เศษหิน '+(SLSH[r]+Math.floor(st/5))+' ถึง '+(SLSH[r]+Math.floor(st/5)+2)+' ก้อนต่อชิ้น ได้วิญญาณได้เศษครึ่งหนึ่งด้วย',id:s.id}});
 if(!L.length){mode='play';mn=null;return say('ไม่มีอุปกรณ์ในกระเป๋าที่ย่อยได้ ชิ้นที่สวมอยู่ถอดออกก่อน')}
 if(slBag().length>=SLMAX){mode='play';mn=null;return say('วิญญาณในกระเป๋าเต็ม '+SLMAX+' ดวง สลายดวงที่ไม่ใช้ก่อน')}
 slOpen((n&&n.n?n.n+' ':'')+'ย่อยอุปกรณ์ในกระเป๋า ได้วิญญาณอุปกรณ์หรือเศษหินล้างวิญญาณ ของที่ย่อยหายถาวร',L,{ent:x=>{if(!x)return;const id=x.id,ix=mn?mn.i:0,have=slCnt(id);if(!slCanDis(id))return say('ไม่มีของชิ้นนี้แล้ว');
   const go=q=>{menu('ยืนยันย่อย '+shortN(id)+' '+q+' ชิ้น ของหายถาวร',[{t:'ยืนยัน ย่อย '+shortN(id)+' '+q+' ชิ้น',y:1},{t:'ไม่ย่อย กลับ'}],{ent:y=>{if(!y||!y.y)return slDisMenu(n,ix);const R0=slDisN(id,q);if(!R0.n){slDisMenu(n,ix);return say('ย่อยไม่สำเร็จ')}
     try{R0.souls.length?sfx('levelup'):sfx('buy')}catch(e){}try{save()}catch(e){}const sTxt=R0.souls.length?' ได้'+R0.souls.map(slLine).join(' และ'):' ไม่ได้วิญญาณ';
     if(slCnt(id)>0||(Array.isArray(S.inv)&&S.inv.some(s=>s&&slCanDis(s.id))))slDisMenu(n,ix,1);else{mode='play';mn=null}
     say('ย่อย '+shortN(id)+' '+R0.n+' ชิ้น'+sTxt+(R0.sh?' ได้เศษหินล้างวิญญาณ '+R0.sh+' ก้อน':'')+(R0.n<q?' วิญญาณในกระเป๋าเต็ม หยุดย่อย':''),1)},back:()=>slDisMenu(n,ix)})};
   if(have>1)return qtyMenu('ย่อย '+shortN(id)+' กี่ชิ้น มี '+have+' ชิ้น',have,'ชิ้น',null,go);go(1)},back:()=>{mode='play';mn=null;say('ปิดเมนู')}},keep,arguments[2])}

const enTxt=id=>enh(id)?' +'+enh(id):'';
/* รอบ 167 (ผู้บงการสั่ง): สวมชิ้นร้านหยกแทนชิ้นเดิมที่หลอมไว้สูงกว่า ระดับหลอมย้ายมาให้เอง ไม่ใช้หิน (เหมือนเมนูย้ายความเข้ม) เดิมชิ้นตำนาน +0 อ่อนกว่าชิ้นหายาก +25 สวมแล้วพลังรวมลด
   ย้ายเฉพาะเมื่อชิ้นใหม่หลอมได้ถึงระดับของชิ้นเดิม (ไม่มีชั้นหาย) หลอมได้ไม่ถึงไม่ย้าย บอกให้ย้ายเองที่ช่างหลอมศาสตรา / ระดับจารึกอักขระย้ายไปด้วย / ตั้ง __XFERT ตัวเฝ้าระดับหลอมลดรู้ว่าเป็นการย้าย */
var XF167={n:0,err:0,skip:0,msg:'',last:''};
function eqXf167(nid,oid){XF167.msg='';try{if(!nid||!oid||nid===oid||!I[nid]||!I[oid])return;if(!(window.__PRMX&&window.__PRMX(nid)))return;if(slotOfId(nid)!==slotOfId(oid))return;
 const tr=x=>{try{const P=window.__PRM126;return P&&typeof P.tierOf==='function'?(+P.tierOf(x)||0):0}catch(e){return 0}};if(tr(oid)>0&&!(tr(nid)>tr(oid)))return;/* รอบ 168: ย้ายเฉพาะตอนเปลี่ยนเป็นชิ้นที่ดีกว่า (ของทั่วไปเป็นร้านหยก หรือร้านหยกระดับสูงขึ้น) สลับลงไปชิ้นร้านหยกระดับเท่ากันหรือต่ำกว่า ระดับหลอมอยู่ที่ชิ้นเดิม */
 const la=enh(oid),ln=enh(nid);if(!(la>ln))return;const cap=ecap(nid);
 if(la>cap){XF167.skip++;XF167.msg=' ชิ้นเดิมหลอมไว้ +'+la+' ชิ้นนี้หลอมได้ถึง +'+cap+' จึงไม่ย้ายระดับหลอมให้เอง ย้ายเองได้ที่ช่างหลอมศาสตรา เมนูย้ายความเข้ม';return}
 if(!S.enh||typeof S.enh!=='object'||Array.isArray(S.enh))S.enh={};S.enh[nid]=la;delete S.enh[oid];window.__XFERT=Date.now();
 try{const IN=S.ins;if(IN&&typeof IN==='object'&&(+IN[oid]||0)>0){const cp=5+etier(nid);IN[nid]=Math.max(Math.min(Math.floor(+IN[oid]),cp),Math.floor(+IN[nid]||0));delete IN[oid]}}catch(e){}
 XF167.n++;XF167.last=oid+'>'+nid+' +'+la;XF167.msg=' ระดับหลอม +'+la+' ย้ายจาก'+shortN(oid)+'มาที่ชิ้นนี้ให้แล้ว ไม่ใช้หิน ชิ้นเดิมกลับเป็น +0'}catch(e){XF167.err++;try{bugLog('ย้ายระดับหลอมตอนสวม',String(e&&e.message||e))}catch(x){}}}
function equipAcc(id){const d=I[id];if(!d||d.u!=='acc')return;if(!lvOk(id))return;const old=accOf(d.slot);if(!itx('eqp,'+id+','+(old||'-'),()=>{if(!remN(id,1))return 0;if(old)add(old,1);return 1}))return say('ไม่มีของชิ้นนี้แล้ว');S.acc[d.slot]=id;eqXf167(id,old);try{save()}catch(e){}/* รอบ 192: เสียงไอเทมของตัวเองดังแล้ว ไม่ซ้อนเสียงสวม */
 say('สวม'+ACSL[d.slot]+' '+d.n+enTxt(id)+(old?' ถอด'+I[old].n:'')+' โจมตีรวม '+atk().toLocaleString('en-US')+' ป้องกันรวม '+dfN(defn()))}

//#endregion [game 001090]

//#region [game 001160] PATCH 9 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) ร้านแยกตามระดับขั้นใหญ่ + จ่ายด้วยหินวิญญาณหลาย… | MAJOR itemTier,skillTier ST9 fmt9 priceTxt

/* ===== PATCH 9 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) ร้านแยกตามระดับขั้นใหญ่ + จ่ายด้วยหินวิญญาณหลายระดับ ===== */
// ขั้นใหญ่: 1 หลอมรวมลมปราณ, 2 สร้างรากฐาน, 3 แก่นทองคำ, 4 วิญญาณแรกเริ่ม (ขั้นใหญ่ละ 10 ขั้นย่อย) แพตช์ต่อไปเพิ่มร้านของระดับที่สูงขึ้นด้วยวิธีเดียวกัน
const MAJOR=['หลอมรวมลมปราณ','สร้างรากฐาน','แก่นทองคำ','วิญญาณแรกเริ่ม','เทพแปลงกาย','หลอมความว่างเปล่า'];/* รอบที่ 62: เดิมไม่มีขั้นเทพแปลงกาย หัวเมนูครูขึ้นคำว่า undefined */
const itemTier=id=>Math.floor((LV[id]||0)/10),skillTier=id=>Math.floor(((SKT[id]&&SKT[id].lv)||0)/10);
const ST9=[{k:'l',n:'หินวิญญาณระดับต่ำ',s:'หินต่ำ',u:1},{k:'m',n:'หินวิญญาณระดับกลาง',s:'หินกลาง',u:100},{k:'h',n:'หินวิญญาณระดับสูง',s:'หินสูง',u:10000},{k:'x',n:'หินวิญญาณระดับสุดยอด',s:'หินสุดยอด',u:1000000}];
const fmt9=n=>Number(n).toLocaleString('en-US');
// ราคาเป็นหินต่ำ: ไม่เกิน 100 บอกหินต่ำ เกิน 100 และหารลงตัวก็บอกเป็นหินระดับสูงขึ้นที่ใหญ่ที่สุดที่หารลงตัว
const priceTxt=p=>{if(p>100)for(let i=3;i>=1;i--)if(p%ST9[i].u===0)return fmt9(p/ST9[i].u)+' '+ST9[i].s;return fmt9(p)+' '+ST9[0].s};
const priceFull=p=>{const t=priceTxt(p);return t.indexOf('หินต่ำ')>=0?t:t+' (เท่ากับ '+fmt9(p)+' หินต่ำ)'};
const wallet9=()=>'หินต่ำ '+fmt9(CUR.l[1]())+' กลาง '+fmt9(S.sm)+' สูง '+fmt9(S.sh)+' สุดยอด '+fmt9(S.sx);
const chgTxt9=(c,i)=>{const o=[];for(let j=i-1;j>=0;j--){const n=Math.floor(c/ST9[j].u);c-=n*ST9[j].u;if(n)o.push(fmt9(n)+' '+ST9[j].s)}return o.join(' ')};
function giveChange9(c,i){for(let j=i-1;j>=0;j--){const n=Math.floor(c/ST9[j].u);c-=n*ST9[j].u;if(n){const k=ST9[j].k;CUR[k][2](CUR[k][1]()+n)}}}
/* จ่ายรวมหลายระดับ ใช้หินระดับต่ำก่อนแล้วไล่ขึ้น ทอนเป็นหินระดับล่าง คืน null เมื่อรวมกันไม่พอ (รอบ 407 แยกออกมาให้ตลาดประมูลใช้ตัวเดียวกัน) */
const mix9=total=>{let rem=total;const use=ST9.map(()=>0);let last=-1;for(let i=0;i<ST9.length&&rem>0;i++){const h=CUR[ST9[i].k][1]();const u=Math.min(h,Math.ceil(rem/ST9[i].u));if(u>0){use[i]=u;rem-=u*ST9[i].u;last=i}}return rem>0?null:{use,chg:-rem,last}};
// เมนูชำระเงิน: เลือกจ่ายด้วยหินระดับไหนก็ได้ ถ้าจ่ายด้วยหินระดับสูงกว่าราคาจะทอนคืนเป็นหินระดับต่ำลงมา
function payMenu(total,label,onPay,back,why){/* รอบ 278: why = รหัสรายการของสมุดบัญชีเงิน ทุกจุดที่เรียกต้องบอก */
 const ops=ST9.map((s,i)=>{const need=Math.ceil(total/s.u),have=CUR[s.k][1](),chg=need*s.u-total;return{t:'จ่ายด้วย'+s.n+' '+fmt9(need)+' ก้อน (มี '+fmt9(have)+')'+(chg?' ทอนคืน '+chgTxt9(chg,i):'')+(have<need?' ไม่พอ':''),i,need}});
 /* รอบที่ 62: จ่ายรวมหลายระดับ ถ้าหินระดับเดียวไม่พอ แต่รวมกันพอ ใช้หินระดับต่ำก่อน แล้วไล่ขึ้น ทอนคืนเป็นหินระดับล่าง (เดิมมีหินหลายระดับรวมกันพอ แต่จ่ายไม่ได้ ซื้อบ้านไม่ได้) */
 const mixPlan=()=>mix9(total);
 if(!ops.some(o=>!o.t.endsWith(' ไม่พอ'))){const P=mixPlan();if(P)ops.push({t:'จ่ายรวมหินหลายระดับ '+ST9.map((s,i)=>P.use[i]?s.s+' '+fmt9(P.use[i]):'').filter(Boolean).join(' ')+(P.chg?' ทอนคืน '+chgTxt9(P.chg,P.last):''),mix:1})}
 ops.push({t:'ยกเลิก ไม่ซื้อ',cancel:1});
 menu('ชำระค่า '+label+' ราคา '+priceFull(total),ops,{ent:x=>{
  if(x.cancel){say('ยกเลิก');return back()}
  if(x.mix){const P=mixPlan();if(!P)return say('หินรวมกันไม่พอแล้ว');mny(why||'zpay',()=>{P.use.forEach((u,i)=>{if(u)CUR[ST9[i].k][2](CUR[ST9[i].k][1]()-u)});if(P.chg)giveChange9(P.chg,P.last)});sfx('buy');itx(why||'zpay',onPay);/* รอบ 284: ของที่ได้หลังจ่าย ใช้เหตุเดียวกับเงิน */return back()}
  const s=ST9[x.i],have=CUR[s.k][1]();
  if(have<x.need)return say('ไม่พอ ต้องใช้'+s.n+' '+fmt9(x.need)+' ก้อน มี '+fmt9(have));
  mny(why||'zpay',()=>{CUR[s.k][2](have-x.need);giveChange9(x.need*s.u-total,x.i)});sfx('buy');itx(why||'zpay',onPay);back()}})}
const payBack=(fee,why)=>{try{mny('rf,'+why+','+fee,()=>giveChange9(fee,ST9.length))}catch(e){}};/* รอบ 278: คืนค่าใช้จ่ายที่ชำระผ่าน payMenu เมื่อเงื่อนไขเปลี่ยนระหว่างจ่าย */
// ร้านค้า: แต่ละร้านขายเฉพาะของในขั้นใหญ่ของร้านนั้น
const SH9={},TC9={};
function shop9(n,key){const T=SH9[key];
 menu('ร้าน '+n.n+' สินค้า'+(T.lab||('ระดับ'+MAJOR[T.tier]))+' มี '+wallet9(),(RECIPES[key]&&RECIPES[key].length?[{t:'สร้างของที่ร้านนี้ ใช้วัตถุดิบที่เก็บได้',craft:1}]:[]).concat(T.list.map(id=>({t:I[id].n+' ราคา '+priceFull(I[id].p)+' — '+descOf(id,1)+(LV[id]?' (ต้องถึง'+realmName(LV[id])+')':''),id}))),{ent:x=>{
  if(x.craft)return craftMenu(key,n);
  if(!lvOk(x.id,1))return;const ix=mn.i;
  ask('ซื้อ '+I[x.id].n+' กี่ชิ้น',v=>{const q=parseInt(v);if(!(q>0)){mode='menu';return say('ยกเลิก')}
   payMenu(q*I[x.id].p,I[x.id].n+' '+q+' ชิ้น',()=>{add(x.id,q);say('ซื้อแล้ว '+q+' ชิ้น')},()=>{shop9(n,key);mn.i=ix;say(mn.items[ix].t,1)},'shop,'+x.id+','+q)})}})}
// ครูสอนวิชาและหมอ: ราคาวิชากับค่ารักษาจ่ายด้วยหินหลายระดับเช่นเดียวกัน
function teach9(n,key){const T=TC9[key];
 const back=ix=>()=>{teach9(n,key);if(mn.items[ix]){mn.i=ix;say(mn.items[ix].t,1)}};
 const svc=(T.svc?T.svc():[]).concat(T.heal?[['hp','รักษาเลือดจนเต็ม'],['qi','ฟื้นปราณจนเต็ม'],['both','รักษาเลือดและปราณจนเต็ม']].map(([w,t])=>({t:t+' ราคา '+priceFull(hfee()),f:()=>{const ix=mn.i;payMenu(hfee(),t,()=>{if(w!=='qi')S.hp=mhp();if(w!=='hp')S.qi=mqi();sfx('cast');say('รักษาเรียบร้อย เลือด '+hpN()+' ปราณ '+nShort(Math.floor(S.qi)))},back(ix),'heal,'+S.step)}})):[]);
 const it=svc.map(s=>({t:s.t,s})).concat(T.ids.map(id=>({t:SK[id].n+' — '+skInfo(id)+' ราคา '+priceFull(SKT[id].pr)+' ต้องถึง '+realmName(SKT[id].lv)+(S.known.includes(id)?' (เรียนแล้ว)':'')+skDesc(id),id})));
 menu(n.n+(T.tier!=null?' สอนวิชาระดับ'+MAJOR[T.tier]:' สอนวิชา')+' มี '+wallet9(),it,{ent:x=>{
  if(x.s)return x.s.f();const id=x.id,K=SKT[id];
  if(T.need&&S.sect!==T.need)return say('ศิษย์ของสำนักนี้เท่านั้นที่เรียนวิชานี้ได้');
  if(S.known.includes(id))return say('เรียนวิชานี้แล้ว');
  if(S.step<K.lv)return say('ต้องถึง '+realmName(K.lv)+' จึงเรียนได้');
  const ix=mn.i;payMenu(window.__HMDISC?window.__HMDISC(K.pr):K.pr,'เรียน '+SK[id].n+((window.__HMDISC&&window.__HMDISC(K.pr)<K.pr)?' (หอคัมภีร์เซียนลดครึ่งราคา)':''),()=>{S.known.push(id);say('เรียน '+SK[id].n+' สำเร็จ กด S เพื่อติดตั้งที่ปุ่มตัวเลข')},back(ix),'learn,'+id+','+(window.__HMDISC&&window.__HMDISC(K.pr)<K.pr?1:0))}})}
/* รอบ 328 (B328-01): คัดเฉพาะจุดของเขตนี้ที่อยู่ในระยะค้น (44 ช่องบวกระยะห่าง 7) ครั้งเดียวก่อนค้น เดิมไล่จุดทั้งโลกใหม่ทุกช่องที่ลอง ที่ว่างที่ได้เหมือนเดิมทุกตัว */
const spot9=(zid,x,y)=>{const z=Z.find(a=>a.id===zid),L=[];for(let i=0;i<W.length;i++){const w=W[i];if(w.z===zid&&Math.abs(w.x-x)<=52&&Math.abs(w.y-y)<=52)L.push(w)}const near=(a,b,gap)=>{for(let i=0;i<L.length;i++)if(Math.hypot(L[i].x-a,L[i].y-b)<gap)return true;return false};for(const gap of [7,6,5,4,3])for(let r=0;r<45;r++)for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const a=x+dx,b=y+dy;if(a>z.r[0]&&a<z.r[2]&&b>z.r[1]&&b<z.r[3]&&!near(a,b,gap))return[a,b]}return[x,y]};
const pushNpc9=o=>{const p=spot9(o.z,o.x,o.y);o.x=p[0];o.y=p[1];W.push(o)};
const reqNP9=id=>' — '+descOf(id,1)+(LV[id]?' (ต้องถึง'+realmName(LV[id])+')':'');
const regShop9=(key,base,tier)=>{SH9[key]={tier,list:[...new Set(SHOP[base])].filter(id=>I[id]&&typeof I[id].p==='number'&&itemTier(id)===tier)}};
['smith','armor','herb','gen','herb2','talman'].forEach(k=>regShop9(k,k,0));
/* ร้านระดับสร้างรากฐานอยู่ถนนกลางเมืองหลวงเมฆาคราม (พิกัดก่อนย้ายเมือง แพตช์ 15 และ 16 ย้ายตามเมืองเอง) ห้ามอยู่หมู่บ้านเริ่มต้น */
[['smith','smith_1','ร้านตีเหล็กและคัมภีร์ระดับสร้างรากฐาน อาจารย์เหยียน',20,81],['armor','armor_1','ร้านเกราะระดับสร้างรากฐาน อาจารย์เจิ้งหมิง',35,81],['herb','herb_1','ร้านโอสถระดับสร้างรากฐาน หมอเทพจาง',50,81],['talman','talman_1','ร้านยันต์และคัมภีร์ระดับสร้างรากฐาน อาจารย์เหมย',65,81]].forEach(([b,k,nm,x,y])=>{regShop9(k,b,1);if(SH9[k].list.length)pushNpc9({z:'c',n:nm,x,y,npc:k});else delete SH9[k]});
/* ครูวิชาทุกคน (รอบที่ 12): รายชื่อวิชาที่สอนอยู่ในตารางเดียวนี้ ขั้นใหญ่ของครูดูจากท้ายคีย์ (_1 ถึง _3 ไม่มีท้ายคือหลอมรวมลมปราณ) เรียงตามขั้นที่เรียนได้
   ทุกวิชาที่ซื้อเรียนได้ต้องมีครูสอนครบ ตัวตรวจ chk12Skills เฝ้าอยู่ (เดิมหมัดลมปราณกับพายุหิมะเยือกแข็งตกหล่นไม่มีครู) */
const TEACH9={tsword:['qpalm','qifist','firepalm','sw_qi','frostneedle','thpalm'],tdef:['qbarrier','stoneskin','diamond'],tgroup:['windslash','rockfall','firewave','swordrain1','blizzard'],healer:['heal1','heal_dew','heal2'],
 tsword_1:['fist_gale','sw_cloud','frost_prison','fire_dragon'],tdef_1:['wardgold'],tgroup_1:['firestorm','thunder_chain','thunderfall','earth_quake','swordstorm'],healer_1:['groupheal','heal3','heal4'],
 tsword_2:['fist_aurum','sw_aurum','thunder_lance','fire_phoenix','sw_heaven'],tgroup_2:['fire_lotus','frost_realm','earth_dragon','thunder_judgment','swordrain2'],tdef_2:['golden_barrier','immortal_body'],healer_2:['heal_gold1','heal_gold2'],
 tsword_3:['fist_nascent','sw_nascent','thunder_soul','fire_nascent'],tgroup_3:['frost_nascent','earth_soul','thunder_realm','swordrain3'],tdef_3:['soul_barrier','soul_body'],healer_3:['heal_soul1','heal_soul2']};
const mkTC9=k=>{const m=/_([1-4])$/.exec(k);TC9[k]={tier:m?+m[1]:0,ids:TEACH9[k].filter(id=>SK[id]&&SKT[id]).sort((a,b)=>SKT[a].lv-SKT[b].lv)};if(k==='healer')TC9[k].heal=1};
TEACH9.tdef.push('levit18');TEACH9.healer.push('cleanse18');TEACH9.tdef_1.push('dash18');TEACH9.healer_1.push('regen18');TEACH9.tdef_2.push('awe18');TEACH9.healer_2.push('qifill18');TEACH9.tdef_3.push('blink18','soulflee18');TEACH9.tsword.push('palm28');TEACH9.tsword_2.push('goldray28');TEACH9.tgroup_3.push('soulsw28');
Object.assign(TEACH9,{tsword_4:['sw_deity18'],tgroup_4:['thunder_deity18'],tdef_4:['domain18','deity_body18'],healer_4:['heal_deity18','qifill_deity18']});/* รอบที่ 19: ครูระดับเทพแปลงกาย */
Object.keys(TEACH9).forEach(mkTC9);
[{z:'c',n:'ครูวิชากลุ่มระดับสร้างรากฐาน ท่านอาวุโสเหวย',x:80,y:81,npc:'tgroup_1'},{z:'c',n:'ครูวิชารักษาระดับสร้างรากฐาน ท่านอาวุโสหลิน',x:95,y:81,npc:'healer_1'}].forEach(pushNpc9);/* ครูระดับสร้างรากฐานอยู่เมืองหลวง ร้านช่างหนังระดับสร้างรากฐานเอาออก เพราะร้านชุดเกราะหลวงในเมืองหลวงสร้างเกราะระดับนี้ได้อยู่แล้ว (สูตร tailor_1 ยังใช้กับร้านชุดเกราะหลวง) */
// การสร้างของ (กด K) แยกตามขั้นใหญ่เช่นกัน
RECIPES.smith_1=RECIPES.smith.filter(r=>itemTier(r.o)===1);RECIPES.smith=RECIPES.smith.filter(r=>itemTier(r.o)===0);
RECIPES.tailor_1=RECIPES.tailor.filter(r=>itemTier(r.o)===1);RECIPES.tailor=RECIPES.tailor.filter(r=>itemTier(r.o)===0);
['smith','herb','armor','talman','tgroup','healer','tailor'].forEach(k=>{const w=W.find(a=>a.npc===k);if(w&&w.n.indexOf('ระดับ')<0)w.n+=' (ระดับหลอมรวมลมปราณ)'});
Object.assign(NPCDO,{smith:'ซื้ออาวุธและคัมภีร์ระดับหลอมรวมลมปราณ สร้างกระบี่ (กด Enter คุย)',herb:'ซื้อโอสถระดับหลอมรวมลมปราณ สร้างน้ำยา (กด Enter คุย)',armor:'ซื้อเกราะระดับหลอมรวมลมปราณ',gen:'ซื้อของชำและสมุนไพรระดับหลอมรวมลมปราณ',herb2:'ซื้อโอสถและวัตถุดิบระดับหลอมรวมลมปราณขั้นสูง',talman:'ซื้อยันต์ระดับหลอมรวมลมปราณ',tailor:'สร้างเกราะระดับหลอมรวมลมปราณ (กด Enter คุย)',
 smith_1:'ซื้ออาวุธและคัมภีร์ระดับสร้างรากฐาน สร้างกระบี่ (กด Enter คุย)',armor_1:'ซื้อเกราะระดับสร้างรากฐาน',herb_1:'ซื้อโอสถระดับสร้างรากฐาน',talman_1:'ซื้อยันต์และคัมภีร์ระดับสร้างรากฐาน',tailor_1:'สร้างเกราะระดับสร้างรากฐาน (กด Enter คุย)',tgroup_1:'เรียนวิชากลุ่มระดับสร้างรากฐาน',healer_1:'เรียนวิชารักษาระดับสร้างรากฐาน'});
Object.assign(VD,{npc_smith_1:VD.npc_smith,npc_herb_1:VD.npc_herb});
const _talk9=A.talk;A.talk=function(){try{if(window.__PSX&&typeof window.__PSX.talk==='function'&&window.__PSX.talk())return}catch(e){}const n=npcNear();if(n){if(SH9[n.npc])return shop9(n,n.npc);if(TC9[n.npc])return teach9(n,n.npc);if(n.npc==='tailor_1')return craftMenu('tailor_1',n)}return _talk9()};
// คำอธิบายสินค้าในกระเป๋าและคู่มือ แสดงราคาด้วยหินระดับที่เหมาะสม
const totalLow9=()=>CUR.l[1]()+S.sm*100+S.sh*10000+S.sx*1000000;
RECIPES.forge=RECIPES.smith.concat(RECIPES.smith_1,RECIPES.smith_2||[]);RECIPES.royalarm=RECIPES.tailor.concat(RECIPES.tailor_1,RECIPES.tailor_2||[]);RECIPES.tailorc=RECIPES.royalarm;
Object.assign(NPC7,{forge:n=>craftMenu('forge',n),royalarm:n=>craftMenu('royalarm',n),tailorc:n=>craftMenu('tailorc',n)});
Object.assign(NPCDO,{forge:'สร้างอาวุธทุกระดับ ตั้งแต่หลอมรวมลมปราณถึงเทพแปลงกาย (กด Enter คุย)',royalarm:'สร้างเกราะทุกระดับ ตั้งแต่หลอมรวมลมปราณถึงเทพแปลงกาย (กด Enter คุย)',tailorc:'สร้างเกราะทุกระดับ ตั้งแต่หลอมรวมลมปราณถึงเทพแปลงกาย (K หรือคุย F)'});
[['elder1','k1',['sw_wave','sw_thrust']],['elder2','k2',['heal_s','mist']],['elder3','k3',['iron_body','vajra']],['elder4','k4',['dm_fire','dm_fist']]].forEach(([k,id,ids])=>{TC9[k]={ids,need:id,svc:()=>[{t:'เข้าร่วม '+SECT[id].n+' ('+SECT[id].d+')'+(S.sect===id?' (เป็นศิษย์แล้ว)':''),f:()=>joinSect(id)}].concat(S.sect===id&&A.sect15?[{t:'กระดานภารกิจ ตำแหน่ง และแต้มคุณูปการของสำนัก (ปุ่ม Shift U)',f:()=>A.sect15()}]:[])}});

//#endregion [game 001160]

//#region [game 001230] PATCH 17 (เพิ่มต่อท้าย) เช็กอินรายวัน วงล้อโชคชะตา ใจยุทธ์
/* ===== PATCH 17 (เพิ่มต่อท้าย) เช็กอินรายวัน วงล้อโชคชะตา ใจยุทธ์ ===== */
{
 if(S.kills==null)S.kills=0;
 const INS=[
  {k:20, n:'ผิวเหล็ก',        d:'ป้องกัน +5%',            b:{def:.05}},
  {k:50, n:'ตาเฉียบคม',       d:'พลังโจมตี +3%',          b:{atk:.03}},
  {k:100,n:'โทสะโลหิต',       d:'พลังโจมตี +5%',          b:{atk:.05}},
  {k:150,n:'ลมปราณมั่นคง',    d:'ปราณสูงสุด +5%',         b:{qi:.05}},
  {k:250,n:'เกราะวิญญาณ',     d:'เลือดสูงสุด +8%',        b:{hp:.08}},
  {k:400,n:'ใจมรรคามั่นคง',   d:'โจมตี +3% ป้องกัน +5%',  b:{atk:.03,def:.05}}];
 const insCnt=()=>INS.filter(x=>(S.kills||0)>=x.k).length;
 if(S.insN==null)S.insN=insCnt();
 const insB=k=>INS.reduce((a,x)=>((S.kills||0)>=x.k&&x.b[k])?a+x.b[k]:a,1);
 const _sB=sectB;sectB=function(k){return _sB(k)*insB(k)};
 KILLH.push(m=>{S.kills=(S.kills||0)+1;
  const n=insCnt();if(n>(S.insN||0)){S.insN=n;const x=INS[n-1];say('ฝึกฝนจากการต่อสู้ ได้ใจยุทธ์ '+x.n+' '+x.d);sfx('levelup')}});/* ใจยุทธ์: ตะขอหลังสังหาร (เดิมห่อ kill) */
 A.insight=function(){const kl=S.kills||0;
  menu('ใจยุทธ์ สังหารสะสม '+kl+' ตัว',INS.map(x=>({t:x.n+' '+x.d+' '+(kl>=x.k?'ปลดล็อกแล้ว':'สังหาร '+Math.min(kl,x.k)+' จาก '+x.k+' ตัว')})))};
 const ydKey=()=>{const d=new Date((()=>{try{const v=HOOK.vc&&HOOK.vc(),n=v&&typeof v.srvNow==='function'?+v.srvNow():Date.now();return Number.isFinite(n)&&n>0?n:Date.now()}catch(e){return Date.now()}})());/* รอบ 209: เวลาของเซิร์ฟเวอร์ ตรงกับ dayKey */d.setDate(d.getDate()-1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};HOOK.ydKey=ydKey;
 A.checkin=function(){const t=dayKey();/* รอบ 208 แก้บั๊ก B208-03: เดิมเก็บที่ช่อง ck ของเซฟ ซึ่งชนกับช่องรหัสตรวจเซฟ ถูกลบทุกครั้งที่บันทึก เช็กอินซ้ำได้ไม่จำกัดหลังเปิดเกมใหม่ ย้ายมาเก็บที่ S.ckin */if(!S.ckin||typeof S.ckin!=='object'||Array.isArray(S.ckin)||typeof S.ckin.d!=='string'||!Number.isInteger(S.ckin.s)||S.ckin.s<0)S.ckin={d:'',s:0};const c=S.ckin;
  if(c.d===t)return say('วันนี้เช็กอินแล้ว ต่อเนื่อง '+c.s+' วัน พรุ่งนี้มาใหม่');
  c.s=(c.d===ydKey())?c.s+1:1;c.d=t;
  const st=3+S.step,xp=30+15*S.step;mny('chkin,'+S.step+','+t,()=>{S.gold+=st*100;if(c.s>=7)add('pill_hp',1);if(c.s>=30)add('pill_xp',1)});xpg('chkx,'+S.step+','+t,()=>{S.exp+=xp});
  let b='';
  if(c.s>=7)b+=' โบนัสต่อเนื่อง 7 วัน ได้โอสถสมานแผล 1 เม็ด';
  if(c.s>=30)b+=' โบนัสครบ 30 วัน ได้โอสถเพิ่มปราณ 1 เม็ด';
  sfx('buyq');say('เช็กอินวันที่ '+c.s+' ติดต่อกัน ได้หินวิญญาณต่ำ '+st+' ก้อน แต้มฝึกฝน '+xp+b)};
 const WH=[
  {n:'เหรียญทอง 50',w:25,f:()=>{mny('whp',()=>{S.coin+=50})}},
  {n:'เหรียญทอง 200',w:12,f:()=>{mny('whp',()=>{S.coin+=200})}},
  {n:'โอสถสมานแผล 3 เม็ด',w:15,f:t=>add('pill_hp',3,'whi,pill_hp,'+t)},
  {n:'โอสถรวมปราณ 2 เม็ด',w:10,f:t=>add('pill_qi',2,'whi,pill_qi,'+t)},
  {n:'แต้มฝึกฝน',w:10,f:()=>{xpg('whx,'+S.step,()=>{S.exp+=300+50*S.step})}},
  {n:'ฟื้นเลือดและปราณเต็ม',w:8,f:()=>{S.hp=mhp();S.qi=mqi()}},
  {n:'ยันต์หลบหนีฉุกเฉิน',w:6,f:t=>add('talis',1,'whi,talis,'+t)},
  {n:'โอสถเพิ่มปราณ',w:4,f:t=>add('pill_xp',1,'whi,pill_xp,'+t)},
  {n:'โอสถสมานแผลระดับกลาง',w:3,f:t=>add('pill_hp2',1,'whi,pill_hp2,'+t)},
  {n:'ไม่ได้อะไร',w:4,f:()=>{}}];
 A.wheel=function(){const t=dayKey(),cost=30+5*S.step;
  if(S.whd===t)return say('วันนี้หมุนวงล้อแล้ว พรุ่งนี้มาใหม่');
  if(S.coin<cost)return say('เหรียญทองไม่พอ ต้องใช้ '+cost+' เหรียญ มี '+S.coin);
  conf('หมุนวงล้อโชคชะตา ค่าหมุน '+cost+' เหรียญทอง วันละครั้ง',()=>{
   if(S.coin<cost||S.whd===t)return;mny('whc,'+S.step+','+t,()=>{S.coin-=cost});S.whd=t;
   let r=Math.random()*WH.reduce((a,x)=>a+x.w,0),p=WH[0];
   for(const x of WH){r-=x.w;if(r<=0){p=x;break}}
   p.f(t);sfx(p.w<=6?'levelup':'pick');say('วงล้อหยุดที่ '+p.n)})};
 Object.assign(KEYS,{d:'insight',j:'checkin',y:'wheel'});
 MAIN.push(['ใจยุทธ์ (D)','KeyD'],['เช็กอินรายวัน (J)','KeyJ'],['วงล้อโชคชะตา (Y)','KeyY']);
 [['D','KeyD','ใจยุทธ์'],['J','KeyJ','เช็กอินรายวัน'],['Y','KeyY','วงล้อโชคชะตา']].forEach(([l,c,a])=>{
  const b=document.createElement('button');b.tabIndex=-1;b.onmousedown=e=>e.preventDefault();b.textContent=l;
  b.setAttribute('aria-label','ปุ่ม '+a);b.onclick=()=>{if(mode==='input')return;handle({code:c,shiftKey:false});render()};$('pad').appendChild(b)});
 TIPS.push('กด J เช็กอินรายวันรับรางวัล เช็กอินต่อเนื่อง 7 และ 30 วันมีโบนัส','กด Y หมุนวงล้อโชคชะตาวันละครั้ง','กด D ดูใจยุทธ์ ยิ่งสังหารอสูรมากยิ่งได้โบนัสถาวร');
 NEWS.push({id:22,d:'2026-10-27',c:[C_SYS,C_SKILL],h:'เช็กอินรายวัน วงล้อโชคชะตา และใจยุทธ์',t:'เพิ่มเช็กอินรายวัน (J) วงล้อโชคชะตา (Y) และใจยุทธ์ (D) โบนัสถาวรจากการสังหารอสูร',x:[
  'กด J เช็กอินรายวัน ได้หินวิญญาณและแต้มฝึกฝนตามขั้น เช็กอินต่อเนื่อง 7 วันและ 30 วันได้โอสถเพิ่ม',
  'กด Y หมุนวงล้อโชคชะตาวันละครั้ง เสียเหรียญทองตามขั้น รางวัลมีทั้งเหรียญ โอสถ แต้มฝึกฝน',
  'กด D ดูใจยุทธ์ สังหารอสูรครบ 20 50 100 150 250 และ 400 ตัว ปลดล็อกโบนัสถาวรด้านโจมตี ป้องกัน เลือด และปราณ']});
 mobSig='';renderMob()}

//#endregion [game 001230]

//#region [game 001260] PATCH 20 (เพิ่มต่อท้าย) สวนสมุนไพร (Shift+P) และปลดล็อกแอดมินอัตโนมัติสำหรับบัญชีเจ้…

/* ===== PATCH 20 (เพิ่มต่อท้าย) สวนสมุนไพร (Shift+P) และปลดล็อกแอดมินอัตโนมัติสำหรับบัญชีเจ้าของ ===== */
{
 const SEEDS=[
  {id:'herb_sp',n:'เมล็ดหญ้าปราณวิญญาณ',m:5,c:2,y:[1,3]},
  {id:'mush_sp',n:'สปอร์เห็ดวิญญาณ',m:8,c:3,y:[1,3]},
  {id:'jujube',n:'กล้าพุทราวิญญาณ',m:15,c:12,y:[1,2]},
  {id:'lingzhi',n:'สปอร์เห็ดหลิงจือแดง',m:40,c:60,y:[1,2]}];
 if(!Array.isArray(S.garden))S.garden=[];
 const plots=()=>1+Math.min(5,Math.floor(S.step/4));
 const left=p=>Math.max(0,Math.ceil((p.t+p.m*60000-Date.now())/1000));
 const tm=s=>s>=60?Math.ceil(s/60)+' นาที':s+' วินาที';
 function gOpen(ix){
  const n=plots();
  const it=[];for(let i=0;i<n;i++){const p=S.garden[i];
   it.push({t:'แปลงที่ '+(i+1)+' '+(!p?'ว่าง กดเพื่อปลูก':left(p)>0?'กำลังปลูก '+I[p.id].n+' อีก '+tm(left(p)):'พร้อมเก็บเกี่ยว '+I[p.id].n+' กดเพื่อเก็บ'),i})}
  menu('สวนสมุนไพร '+n+' แปลง มีหินวิญญาณต่ำ '+Math.floor(S.gold/100),it,{ent:x=>{
   const p=S.garden[x.i];
   if(!p)return gPlant(x.i);
   if(left(p)>0)return say('ยังไม่โต อีก '+tm(left(p)));
   const q=p.y[0]+Math.floor(Math.random()*(p.y[1]-p.y[0]+1));
   S.garden[x.i]=null;mode='play';add(p.id,q,'ghrv,'+p.id);sfx('pick');say('เก็บเกี่ยว '+I[p.id].n+' '+q+' ชิ้น');
   gOpen(x.i)}});
  if(ix!=null&&mn.items[ix]){mn.i=ix;say(mn.items[ix].t,1)}}
 function gPlant(i){
  menu('เลือกเมล็ด แปลงที่ '+(i+1)+' มีหินวิญญาณต่ำ '+Math.floor(S.gold/100),SEEDS.map(s=>({t:s.n+' ราคา '+s.c+' หินต่ำ โตใน '+s.m+' นาที ได้ '+I[s.id].n+' '+s.y[0]+' ถึง '+s.y[1]+' ชิ้น',s})).concat([{t:'กลับ',back:1}]),{ent:x=>{
   if(x.back)return gOpen(i);
   const s=x.s;if(S.gold<s.c*100)return say('หินวิญญาณไม่พอ ต้องใช้ '+s.c+' ก้อน');
   mny('seed,'+s.id,()=>{S.gold-=s.c*100});S.garden[i]={id:s.id,t:Date.now(),m:s.m,y:s.y,ready:0};sfx('buy');say('ปลูก '+I[s.id].n+' แล้ว โตใน '+s.m+' นาที');gOpen(i)}})}
 A.garden=function(){gOpen()};
 setInterval(()=>{try{S.garden.forEach((p,i)=>{if(p&&!p.ready&&left(p)<=0){p.ready=1;say('สวนสมุนไพร แปลงที่ '+(i+1)+' '+I[p.id].n+' พร้อมเก็บเกี่ยว')}})}catch(e){}},5000);
 Object.assign(KEYS,{'S+p':'garden'});
 MAIN.push(['สวนสมุนไพร (Shift+P)','S+KeyP']);
 {const b=document.createElement('button');b.tabIndex=-1;b.onmousedown=e=>e.preventDefault();b.textContent='สวน';
  b.setAttribute('aria-label','ปุ่ม สวนสมุนไพร');b.onclick=()=>{if(mode==='input')return;handle({code:'KeyP',shiftKey:true});render()};$('pad').appendChild(b)}
 TIPS.push('กด Shift+P เปิดสวนสมุนไพร ปลูกแล้วทิ้งไว้ ออฟไลน์ก็โตต่อ กลับมาเก็บเกี่ยวได้');
 NEWS.push({id:25,d:'2026-10-27',c:[C_ITEM,C_SYS],h:'สวนสมุนไพร และระบบเสียงตรวจลิงก์เบื้องหลัง',t:'เพิ่มสวนสมุนไพร (Shift+P) ระบบเสียงตรวจลิงก์อัตโนมัติเงียบๆ เบื้องหลัง',x:[
  'ซื้อเมล็ดด้วยหินวิญญาณต่ำ ปลูกในแปลง รอเวลาจริงตามชนิด แล้วกลับมาเก็บเกี่ยว ปิดเกมระหว่างรอก็นับเวลาต่อ ขั้นสูงขึ้นได้แปลงเพิ่ม สูงสุด 6 แปลง',
  'ระบบเสียงทดสอบลิงก์เองอัตโนมัติเบื้องหลังหลังเข้าเกม ไม่อ่านข้อความรบกวน ลิงก์ไหนเสียจะข้ามไปใช้เสียงสำรองเอง']});
 /* บัญชีเจ้าของ: ปลดล็อกแอดมินอัตโนมัติ กด F8 เปิดเมนูได้ทันที */
 try{if(GMV.ok()){gmGrant();say('ยืนยันบัญชีเจ้าของแล้ว กด F8 เปิดเมนูผู้พัฒนา',1)}}catch(e){}
 mobSig='';renderMob()}

//#endregion [game 001260]

//#region [game 001450] รอบที่ 5 ส่วน F: ตัวตรวจ ตัวซ่อม คู่มือ ประกาศ ของระบบเลือกจำนวน (กฎหมวด 1)

/* ===== รอบที่ 5 ส่วน F: ตัวตรวจ ตัวซ่อม คู่มือ ประกาศ ของระบบเลือกจำนวน (กฎหมวด 1) ===== */
try{
 CHK.push(()=>{const o=[];
  if(typeof qtyMenu!=='function'||typeof consumeN!=='function'||typeof dropN!=='function'||typeof stoneGo!=='function'||typeof remN!=='function'||typeof invItems!=='function')o.push('ระบบเลือกจำนวน: ฟังก์ชันหาย');
  if(QTY.open&&mode==='play'&&Date.now()-QTY.t>5000)o.push('ระบบเลือกจำนวน: หน้าต่างเลือกจำนวนค้าง');
  if(Array.isArray(S.ground)&&S.ground.some(g=>g&&g.mine&&!(Number(g.q)>=1)))o.push('ทิ้งของ: ของที่ทิ้งไว้จำนวนผิด');
  if(Array.isArray(S.inv)&&S.inv.some(a=>!a||!(Number.isInteger(a.q)&&a.q>0)))o.push('กระเป๋า: จำนวนของไม่ใช่จำนวนเต็มบวก');
  return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(QTY.open&&!['menu','input','confirm'].includes(mode)){QTY.open=false;QTY.buf='';fx.push(['qty','หน้าต่างเลือกจำนวนค้าง ล้างให้แล้ว'])}
  if(Array.isArray(S.ground))S.ground.forEach(g=>{if(g&&g.mine&&g.id&&!(Number(g.q)>=1)){g.q=1;fx.push(['dropq','ของที่ทิ้งไว้จำนวนผิด ตั้งเป็น 1'])}})});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{
  [1,2,3,7,12,100,9999].forEach(h=>{const L=qtyOpts(h,[{n:Math.ceil(h/3),t:'x'}]);const ns=L.map(o=>o.n);if(!ns.length||ns[0]!==1||ns.some(n=>!(Number.isInteger(n)&&n>=1&&n<=h))||new Set(ns).size!==ns.length||!ns.includes(h))is.push('ระบบเลือกจำนวน: ตัวเลือกผิดเมื่อมี '+h+' ชิ้น')});
  Object.keys(I).forEach(id=>{const d=I[id];if(CONS(d)&&!(Number(d.v)>0))is.push('ของกิน '+id+' ไม่มีค่าฟื้นหรือแต้ม')});
  const AU=window.__AUDIO;['eat','sip'].forEach(r=>{if(AU&&AU.SEQ&&!AU.SEQ[r])is.push('เสียงกิน: ไม่มีชุดเสียง '+r)})});
 TIPS.push('กระเป๋า กด I แล้ว Enter ที่ของกิน เลือกจำนวนได้ มีตัวเลือกจนเลือดเต็มคำนวณให้ กด Delete ทิ้งของ ใส่จำนวนได้ กดตัวเลขบนแป้นใส่จำนวนได้เลย');
 NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-10-31',c:[C_ITEM,C_SYS],h:'ทิ้งของ กินโอสถ และดูดซับหินวิญญาณ เลือกจำนวนได้',t:'ในกระเป๋า Enter ที่ของกินหรือหินวิญญาณ และ Delete ที่ของที่จะทิ้ง มีหน้าต่างเลือกจำนวน กดตัวเลขใส่จำนวนได้ทันที',x:[
  'กด I เปิดกระเป๋า เลือกโอสถหรือของกินแล้วกด Enter ถ้ามีหลายชิ้นจะถามจำนวน 1 จนเลือดเต็ม 5 10 ครึ่งหนึ่ง ทั้งหมด หรือพิมพ์จำนวนเอง กดตัวเลข 0 ถึง 9 ใส่จำนวนได้เลยแล้วกด Enter',
  'กินโอสถฟื้นเลือดหรือลมปราณหลายเม็ด หยุดเองเมื่อเต็ม เม็ดที่เหลือไม่เสีย เก็บไว้ในกระเป๋า เลือดเต็มอยู่แล้วกดกินจะไม่เสียโอสถ',
  'กด Delete ที่ของที่จะทิ้ง เลือกจำนวนแล้วกด Enter ยืนยัน ของวางกองไว้ตรงที่ยืน กด Enter ตรงนั้นเก็บคืนได้',
  'หินวิญญาณทุกระดับดูดซับทีละหลายก้อนได้ ตั้งแต่ 10 ก้อนขึ้นไปถามยืนยันก่อนเพราะหินวิญญาณเป็นเงินด้วย',
  'กินผลไม้ สมุนไพร หน่อไผ่ และเห็ด มีเสียงเคี้ยวกินจริง ดื่มน้ำค้างวิญญาณมีเสียงดื่ม โอสถยังเป็นเสียงเปิดจุกขวดแล้วดื่ม',
  'แก้บั๊ก กด Enter ที่บรรทัดสวมอยู่ในกระเป๋าแล้วหินวิญญาณหายไป 1 ก้อน ตอนนี้บอกรายละเอียดเกราะแทน']});
}catch(e){console.error('R5ITEMS',e);try{bugLog('รอบที่ 5','ระบบเลือกจำนวนเริ่มไม่สำเร็จ '+e.message)}catch(x){}}

//#endregion [game 001450]

//#region [game 001470] PATCH 39 (รอบที่ 12, 6 พ.ย. 2569) ร้านและครูระดับแก่นทองคำกับวิญญาณแรกเริ่ม + วางผู้… | R12NPC R12SHOP place12

/* ===== PATCH 39 (รอบที่ 12, 6 พ.ย. 2569) ร้านและครูระดับแก่นทองคำกับวิญญาณแรกเริ่ม + วางผู้ขายในเมืองหลวง + ตัวตรวจ/ตัวซ่อม/ประกาศ (กฎเหล็กหมวด 1 และ 11) =====
   ข้อมูลไอเทม วิชา คำอธิบาย สูตร อยู่ในตารางต้นฉบับแล้ว (I SK SKT LV SHOP RECIPES IDESC SKD ตั้งแต่ PATCH 8) ครูอยู่ในตาราง TEACH9 ของ PATCH 9
   ส่วนนี้ทำสามอย่างที่ต้องรู้พิกัดเมืองหลวงหลังขยายแล้ว: ลงทะเบียนร้าน วางผู้ขายและครู และตรวจ (ไม่ห่อฟังก์ชันเดิม) */
const R12NPC=[
 /* [คีย์, ชื่อที่แสดง, ห่างจากขอบซ้ายเมืองหลวง, ห่างจากขอบบน, ข้อความบอกหน้าที่] ระดับสร้างรากฐานเพิ่มต่อจากครูกลุ่มและครูรักษาเดิมบนถนนกลาง
    กติกาตำแหน่ง (กฎเหล็กหมวด 11): ทุกคนต้องอยู่คนละแนวตั้งและคนละแนวนอน (ต่างกันอย่างน้อย 2 ช่อง) กับผู้คนอื่นทั้งหมดในเมืองหลวง และห่างทุกจุดอย่างน้อย 7 ช่อง
    เพราะเดินอัตโนมัติ (M แล้ว Enter) เดินตรงแนวเดียวกับเป้าหมาย ถ้ามีคนยืนขวางในแนวนั้นจะเดินวนแล้วหยุด ผู้เล่นตาบอดจะไปไม่ถึง ห้องโถงจึงเรียงเป็นขั้นบันไดเฉียงลงใต้ ไม่เรียงเป็นแถวตรง */
 ['tsword_1','ครูวิชาต่อสู้เดี่ยวระดับสร้างรากฐาน ท่านอาวุโสเซียวหยุน',108,22,'เรียนวิชาต่อสู้เดี่ยวระดับสร้างรากฐาน'],
 ['tdef_1','ครูวิชาป้องกันระดับสร้างรากฐาน ท่านอาวุโสถังหมิง',123,24,'เรียนวิชาป้องกันระดับสร้างรากฐาน'],
 /* ห้องโถงระดับแก่นทองคำ (เรียงจากตะวันตกไปตะวันออก ลงใต้ทีละนิด) */
 ['smith_2','ร้านศาสตราระดับแก่นทองคำ ปรมาจารย์เจียงหลง',135,52,'ซื้ออาวุธระดับแก่นทองคำ และสร้างอาวุธระดับแก่นทองคำจากวัตถุดิบอสูรแก่นทองคำ (กด Enter คุย)'],
 ['armor_2','ร้านชุดเกราะระดับแก่นทองคำ ปรมาจารย์ฉินเยว่',152,55,'ซื้อชุดเกราะระดับแก่นทองคำ และสร้างชุดเกราะระดับแก่นทองคำจากวัตถุดิบอสูรแก่นทองคำ (กด Enter คุย)'],
 ['herb_2','ร้านโอสถระดับแก่นทองคำ เภสัชกรเฝิงอวี้',169,58,'ซื้อโอสถระดับแก่นทองคำ'],
 ['tsword_2','ครูวิชาต่อสู้เดี่ยวระดับแก่นทองคำ ท่านผู้อาวุโสหลัวเฉิน',186,60,'เรียนวิชาต่อสู้เดี่ยวระดับแก่นทองคำ'],
 ['tgroup_2','ครูวิชากลุ่มระดับแก่นทองคำ ท่านผู้อาวุโสหวงเหลย',203,64,'เรียนวิชากลุ่มระดับแก่นทองคำ'],
 ['tdef_2','ครูวิชาป้องกันระดับแก่นทองคำ ท่านผู้อาวุโสเจียงซาน',220,67,'เรียนวิชาป้องกันระดับแก่นทองคำ'],
 ['healer_2','ครูวิชารักษาระดับแก่นทองคำ ท่านผู้อาวุโสไป๋หลิง',237,70,'เรียนวิชารักษาระดับแก่นทองคำ'],
 /* ห้องโถงระดับวิญญาณแรกเริ่ม (ทางใต้ของห้องโถงแก่นทองคำ เรียงแบบเดียวกัน) */
 ['smith_3','ร้านศาสตราระดับวิญญาณแรกเริ่ม ปรมาจารย์ตงฟางอู๋จี๋',140,80,'ซื้ออาวุธระดับวิญญาณแรกเริ่ม'],
 ['armor_3','ร้านชุดเกราะระดับวิญญาณแรกเริ่ม ปรมาจารย์ซือหม่าชิง',157,83,'ซื้อชุดเกราะระดับวิญญาณแรกเริ่ม'],
 ['herb_3','ร้านโอสถระดับวิญญาณแรกเริ่ม เภสัชกรอวี๋เหวินซิน',174,86,'ซื้อโอสถระดับวิญญาณแรกเริ่ม'],
 ['tsword_3','ครูวิชาต่อสู้เดี่ยวระดับวิญญาณแรกเริ่ม ท่านผู้อาวุโสหลงเทียน',191,89,'เรียนวิชาต่อสู้เดี่ยวระดับวิญญาณแรกเริ่ม'],
 ['tgroup_3','ครูวิชากลุ่มระดับวิญญาณแรกเริ่ม ท่านผู้อาวุโสเยี่ยฟาน',208,92,'เรียนวิชากลุ่มระดับวิญญาณแรกเริ่ม'],
 ['tdef_3','ครูวิชาป้องกันระดับวิญญาณแรกเริ่ม ท่านผู้อาวุโสเมิ่งซาน',225,95,'เรียนวิชาป้องกันระดับวิญญาณแรกเริ่ม'],
 ['healer_3','ครูวิชารักษาระดับวิญญาณแรกเริ่ม ท่านผู้อาวุโสเซี่ยวหลาน',242,98,'เรียนวิชารักษาระดับวิญญาณแรกเริ่ม'],
 /* รอบที่ 19: ห้องโถงระดับเทพแปลงกาย (ใต้ห้องโถงวิญญาณแรกเริ่ม เรียงขั้นบันไดแบบเดียวกัน) */
 ['tsword_4','ครูวิชาต่อสู้เดี่ยวระดับเทพแปลงกาย ท่านเทพอาวุโสเทียนหลิง',148,110,'เรียนวิชาต่อสู้เดี่ยวระดับเทพแปลงกาย'],
 ['tgroup_4','ครูวิชากลุ่มระดับเทพแปลงกาย ท่านเทพอาวุโสเหลยเจิ้น',165,113,'เรียนวิชากลุ่มระดับเทพแปลงกาย'],
 ['tdef_4','ครูวิชาป้องกันระดับเทพแปลงกาย ท่านเทพอาวุโสคุนซาน',182,116,'เรียนวิชาป้องกันระดับเทพแปลงกาย'],
 ['healer_4','ครูวิชารักษาระดับเทพแปลงกาย ท่านเทพอาวุโสหลิวหลี',199,119,'เรียนวิชารักษาระดับเทพแปลงกาย']];
const R12SHOP=[['smith_2',2],['armor_2',2],['herb_2',2],['smith_3',3],['armor_3',3],['herb_3',3]];
/* วางผู้ขาย/ครูหนึ่งคน (ไม่วางซ้ำถ้ามีอยู่แล้ว) ใช้ pushNpc9 ต้นฉบับซึ่งหาช่องว่างห่างคนอื่นให้เอง */
const place12=sp=>{const c=Z.find(z=>z.id==='c');if(!c||W.some(w=>w.npc===sp[0]))return false;
 pushNpc9({z:'c',n:sp[1],x:c.r[0]+sp[2],y:c.r[1]+sp[3],npc:sp[0]});NPCDO[sp[0]]=sp[4];
 const b=sp[0].replace(/_[1-4]$/,'');if(VD['npc_'+b]!=null)VD['npc_'+sp[0]]=VD['npc_'+b];return true};
try{
 R12SHOP.forEach(([k,t])=>regShop9(k,k,t));
 R12NPC.forEach(sp=>{if(!place12(sp))console.error('R12 วางผู้คนไม่สำเร็จ',sp[0])});
}catch(e){console.error('R12 ร้านและผู้คน',e);bugLog('รอบที่ 12','ลงทะเบียนร้านหรือวางผู้คนไม่สำเร็จ: '+e)}

//#endregion [game 001470]

//#region [game 001560] รอบที่ 17: ยันต์เปลี่ยนชื่อ (ราคา 10,000 หินวิญญาณต่ำ ทุกคนซื้อและใช้ได้ที่ร้านของชำท…

/* ===== รอบที่ 17: ยันต์เปลี่ยนชื่อ (ราคา 10,000 หินวิญญาณต่ำ ทุกคนซื้อและใช้ได้ที่ร้านของชำทุกเมือง) =====
   ใช้ยันต์ 1 แผ่น เปลี่ยนชื่อตัวละครได้ 1 ครั้ง ชื่อใหม่ถูกบันทึกลงบัญชี (เข้าสู่ระบบใช้แค่อีเมลกับรหัสผ่าน รอบ 277)
   ถ้าบันทึกชื่อขึ้นเซิร์ฟเวอร์ไม่สำเร็จ ยันต์ไม่หาย */
try{
{
 const RN_RE=/^[\u0E00-\u0E7Fa-zA-Z0-9 ]{2,20}$/;
 const RN={busy:0,t:0};
 /* รอบ 316: ถามเซิร์ฟเวอร์ก่อนใช้ยันต์ว่าชื่อว่างไหม ซ้ำหรือฟังเหมือนชื่อของคนอื่นไม่เสียยันต์ (0 ไม่ว่าง 1 ว่าง -1 ถามไม่ได้ ทำต่อตามเดิม เซิร์ฟเวอร์ใส่เลขต่อท้ายให้ถ้าซ้ำ) */
 const rnFree=async n=>{let k=0;try{const T=window.__TH267,b=T&&T.m&&typeof T.m.thaiState==='function'?String(T.m.thaiState().base||''):'';if(!b)return -1;const V=HOOK.vc&&HOOK.vc(),U=V&&V.MP&&V.MP.auth&&V.MP.auth.currentUser,c=new AbortController();k=setTimeout(()=>c.abort(),5000);const d=await (await fetch(b+'/name?n='+encodeURIComponent(n)+'&u='+encodeURIComponent(U?U.uid:''),{cache:'no-store',signal:c.signal})).json();return d&&(d.free===0||d.free===1)?d.free:-1}catch(e){return -1}finally{clearTimeout(k)}};
 CHK.push(()=>RN.busy&&Date.now()-RN.t>60000?['ยันต์เปลี่ยนชื่อ: ค้างระหว่างบันทึกชื่อ']:[]);
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(RN.busy&&Date.now()-RN.t>60000){RN.busy=0;fx.push(['rn316','ยันต์เปลี่ยนชื่อค้างระหว่างบันทึกชื่อ ปลดให้แล้ว'])}});
 I.rename_card={n:'ยันต์เปลี่ยนชื่อ',u:'rn',p:10000};
 IDESC.rename_card='ใช้เปลี่ยนชื่อตัวละครได้ 1 ครั้ง ใช้แล้วยันต์หมด ชื่อใหม่ยาว 2 ถึง 20 ตัวอักษร ใช้ภาษาไทย อังกฤษ ตัวเลข และเว้นวรรคเท่านั้น ชื่อที่มีคนใช้แล้วใช้ไม่ได้ แต่ยันต์ไม่หาย';
 try{if(Array.isArray(SHOP.gen)&&!SHOP.gen.includes('rename_card'))SHOP.gen.push('rename_card')}catch(e){}
 try{if(SH9.gen&&Array.isArray(SH9.gen.list)&&!SH9.gen.list.includes('rename_card'))SH9.gen.list.push('rename_card')}catch(e){}
 const rnErr=n=>{
  if(!RN_RE.test(n))return 'ชื่อต้องยาว 2 ถึง 20 ตัวอักษร ใช้ภาษาไทย อังกฤษ ตัวเลข และเว้นวรรคเท่านั้น';
  if(n.toLowerCase()===String(S.pname||'').toLowerCase())return 'ชื่อนี้เป็นชื่อปัจจุบันของเจ้าอยู่แล้ว';
  if(/ผู้ดูแล|ผู้พัฒนา|แอดมิน|ระบบ|admin|\bgm\b|system/i.test(n))return 'ชื่อนี้ใช้ไม่ได้ เพราะอาจทำให้สับสนกับผู้ดูแลเกม';
  return ''};
 A.renameCard=function(id){
  try{
   if(!S.inv.some(a=>a.id==='rename_card'))return say('ไม่มียันต์เปลี่ยนชื่อในกระเป๋าแล้ว');
   if(typeof window.__RENAME!=='function')return say('ระบบเปลี่ยนชื่อยังไม่พร้อม ลองใหม่อีกครั้ง');
   if(RN.busy)return say('กำลังเปลี่ยนชื่ออยู่ รอสักครู่');
   ask('เปลี่ยนชื่อตัวละคร ชื่อตอนนี้ '+(S.pname||'ผู้ฝึกตน')+' พิมพ์ชื่อใหม่ 2 ถึง 20 ตัวอักษร ใช้ภาษาไทย อังกฤษ ตัวเลข เว้นวรรค แล้วกด Enter (กด Escape เพื่อยกเลิก)',v=>{
    const nm=String(v==null?'':v).replace(/\s+/g,' ').trim();
    const er=rnErr(nm);if(er){say(er);return A.renameCard(id)}
    conf('ยืนยันเปลี่ยนชื่อจาก '+(S.pname||'ผู้ฝึกตน')+' เป็น '+nm+' ยันต์จะถูกใช้หมด',async()=>{
     try{
      if(RN.busy)return;
      if(!S.inv.some(a=>a.id==='rename_card'))return say('ไม่มียันต์เปลี่ยนชื่อในกระเป๋าแล้ว');
      RN.busy=1;RN.t=Date.now();say('กำลังบันทึกชื่อใหม่ รอสักครู่');
      if(await rnFree(nm)===0){RN.busy=0;return say('ชื่อนี้มีคนใช้แล้ว ลองชื่ออื่น ยันต์ยังอยู่ในกระเป๋า')}
      let e2='';try{e2=await window.__RENAME(nm)}catch(x){e2='เปลี่ยนชื่อไม่สำเร็จ'}
      RN.busy=0;
      if(e2)return say(e2+' ยันต์ยังอยู่ในกระเป๋า');
      const old=S.pname||'ผู้ฝึกตน';rem('rename_card','ren');S.pname=nm;try{save()}catch(x){}
      try{sfx('levelup')}catch(x){}
      say('เปลี่ยนชื่อสำเร็จ เป็น '+nm);
      try{if(mode==='menu'&&mn&&(mn.bag||mn.t==='กระเป๋า'))invMenu(true)}catch(x){}
     }catch(x){RN.busy=0;try{bugLog('ยันต์เปลี่ยนชื่อ','ผิดพลาด '+(x&&x.message))}catch(y){}say('เปลี่ยนชื่อไม่สำเร็จ ยันต์ยังอยู่ในกระเป๋า')}
    })})
  }catch(x){try{bugLog('ยันต์เปลี่ยนชื่อ','ผิดพลาด '+(x&&x.message))}catch(y){}say('ใช้ยันต์เปลี่ยนชื่อไม่สำเร็จ')}
 };
 try{TIPS.push('ซื้อยันต์เปลี่ยนชื่อที่ร้านของชำ ราคา 10,000 หินวิญญาณต่ำ แล้วใช้จากกระเป๋าเพื่อเปลี่ยนชื่อตัวละคร')}catch(e){}
}
}catch(e){console.error('R17 ยันต์เปลี่ยนชื่อ',e);try{bugLog('รอบที่ 17','ใส่ยันต์เปลี่ยนชื่อไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001560]

//#region [game 001580] รอบที่ 19 ท้ายสคริปต์: ร้านอาหารเหรียญทอง อู่เรือเหาะ ฟื้นต่อเนื่อง ทารกวิญญาณหนีร่า…

/* ===== รอบที่ 19 ท้ายสคริปต์: ร้านอาหารเหรียญทอง อู่เรือเหาะ ฟื้นต่อเนื่อง ทารกวิญญาณหนีร่าง ตัวตรวจ ===== */
try{
 const c19=Z.find(z=>z.id==='c');
 if(!W.some(w=>w.npc==='food18'&&w.z==='v'))pushNpc9({z:'v',n:'ร้านอาหารริมลำธาร ป้าหวัง (จ่ายด้วยเหรียญทอง)',x:268,y:300,npc:'food18'});
 if(c19&&!W.some(w=>w.npc==='food18'&&w.z==='c'))pushNpc9({z:'c',n:'โรงเตี๊ยมอาหารเหรียญทอง เถ้าแก่หลี่',x:c19.r[0]+60,y:c19.r[1]+130,npc:'food18'});
 if(c19&&!W.some(w=>w.npc==='ship18'))pushNpc9({z:'c',n:'อู่เรือเหาะ ช่างต่อเรือหลู่ (ขายเรือเหาะทุกระดับ)',x:c19.r[0]+90,y:c19.r[1]+140,npc:'ship18'});
 NPCDO.food18='ซื้อของกินด้วยเหรียญทอง กินแล้วเก่งขึ้นชั่วคราว (กด Enter คุย)';NPCDO.ship18='ซื้อเรือเหาะระดับต่ำ กลาง สูง สูงสุด ด้วยหินวิญญาณ (กด Enter คุย)';
 if(VD.npc_gen!=null)VD.npc_food18=VD.npc_gen;if(VD.npc_smith!=null)VD.npc_ship18=VD.npc_smith;
 const _talk19=A.talk;A.talk=function(){const n=npcNear();if(n&&n.npc==='food18')return foodShop(n);if(n&&n.npc==='ship18')return shipShop(n);return _talk19.apply(this,arguments)};
 /* ฟื้นเลือดและลมปราณต่อเนื่อง (วิชาและของกิน) ทุกวินาที และดูแลสถานะเรือเหาะ */
 let fdSaid={},crT=0;
 setInterval(()=>{try{const now=Date.now();
  if(S.hp>0&&!TB.on){let fh=0,fq=0;if(SPT18.rg&&SPT18.rg.until>now)fh+=SPT18.rg.v;else delete SPT18.rg;fh+=fdB('rg')/500;fq+=fdB('rq')/500;
   if(fh>0&&S.hp<mhp())S.hp=Math.min(mhp(),S.hp+mhp()*fh);if(fq>0&&S.qi<mqi())S.qi=Math.min(mqi(),S.qi+mqi()*fq)}
  if(S.food&&typeof S.food==='object')Object.keys(S.food).forEach(k=>{const e=S.food[k];if(!e||!(e.t>now)){delete S.food[k];if(!fdSaid[k]&&e&&e.t>now-5000)say('ผลของอาหาร '+FXN18[k]+' หมดแล้ว');fdSaid[k]=0}});
  if(S.boat&&(!S.fl||!I[S.boat]||!S.inv.some(a=>a&&a.id===S.boat))){const was=S.fl;S.boat=0;if(was){S.fl=false;say('ไม่มีเรือเหาะในกระเป๋าแล้ว ลงมายืนบนพื้น');flyFx(false)}}
  if(S.boat&&S.fl&&I[S.boat]){const id=S.boat,d=I[id],L=bfOf(id),nv=Math.max(0,L-d.burn*([.5,.75,1][((window.__SHENG||{}).lv||3)-1]||1));bfSet(id,nv);const sec=nv/d.burn;
   if(!(nv>0)){S.boat=0;S.fl=false;flyFx(false);snd18('creaktree',.7);try{if(window.__SHIP)window.__SHIP.land(id,1)}catch(e){}say('หินวิญญาณในเรือหมดแล้ว เรือลงจอด เติมหินใหม่จากกระเป๋า');try{save()}catch(e){}}
   else{[600,300,60,10].forEach(t=>{if(sec<=t&&(L/d.burn)>t)say('หินวิญญาณในเรือเหลือบินได้อีก '+bfTime(id)+(t<=60?' รีบเติมหรือลงจอด':''))})}}
  if(S.boat&&S.fl&&now-crT>4000+Math.random()*3000){crT=now;snd18(Math.random()<.6?'hullcreak':'creaktree',.22)}/* เรือไม้ลั่นเบาๆ ระหว่างบิน */
 }catch(e){bugLog('รอบที่ 19',e.message)}},1000);
 /* ทารกวิญญาณหนีร่าง: ตะขอรอดตาย (ไม่ทำงานระหว่างทัณฑ์สายฟ้า) */
 DIEH.push(m=>{try{const k=SK.soulflee18;if(!k||!Array.isArray(S.known)||!S.known.includes('soulflee18')||TB.on)return false;const now=Date.now();if(now<(S.sfT||0))return false;
  S.sfT=now+k.rcd*1000;S.hp=Math.max(1,Math.round(mhp()*k.hp));delete S.poison;S.fear=0;S.med=false;LEV18=now+4000;let mv=0;
  try{const z0=zoneAt(S.x,S.y);if(z0&&!S.fl&&!(altFix()>0))for(let a=0;a<30&&!mv;a++){const ang=Math.random()*6.283,r=10-Math.floor(a/5),x=Math.round(S.x+Math.cos(ang)*r),y=Math.round(S.y+Math.sin(ang)*r),zz=zoneAt(x,y);if(r<3)break;if(zz&&zz.id===z0.id&&!solidAt(x,y)&&!(heightAt(x,y)>0)&&!(window.__AUDIO&&window.__AUDIO.waterSurf&&window.__AUDIO.waterSurf(x,y))&&!MS.some(m=>!m.dead&&m.x===x&&m.y===y)){mv=Math.round(Math.hypot(x-S.x,y-S.y));mp18('tpo');posAllow(2500);S.x=x;S.y=y;posNote()}}}catch(e){}
  snd18('bossimp',.6);snd18('levit',.7,.25);snd18('portal',.8,.5);snd18('tp_in',.6,1.1);setTimeout(()=>mp18('rev'),400);
  say('ร่างกายถูกทำลาย ทารกวิญญาณสร้างร่างใหม่ รอดตาย เลือด '+hpN()+' ใช้ได้อีกใน '+Math.round(k.rcd/60)+' นาที');return true}catch(e){return false}});
 /* โหลดเสียงที่ระบบใหม่ใช้ไว้ล่วงหน้า */
 setTimeout(()=>{try{const AU=window.__AUDIO;if(AU&&AU.knWant&&AU.rs)['levit','blink','portal','whoosh','cast_heal','imp_heal','ward','buff','gong','throll','swell','swish','eat','drink','creaktree','coins','tp_in'].forEach(k=>{const L=AU.rs(k);if(L.length)AU.knWant(L)})}catch(e){}},4000);
 CHK.push(()=>{const o=[];
  SP18.forEach(id=>{if(!SK[id]||!SKT[id])o.push('วิชารอบ 19: ไม่พบ '+id);else{if(!SKD[id])o.push('วิชารอบ 19: '+id+' ไม่มีคำอธิบาย');if(SK[id].sp&&!SPF18[SK[id].sp]&&SK[id].sp!=='soulflee')o.push('วิชารอบ 19: '+id+' ไม่มีตัวทำงาน');
   if(!Object.keys(TC9).some(t=>TC9[t].ids&&TC9[t].ids.includes(id)))o.push('วิชารอบ 19: '+id+' ไม่มีครูสอน')}});
  ['tsword_4','tgroup_4','tdef_4','healer_4'].forEach(k=>{if(!TC9[k]||TC9[k].tier!==4)o.push('ครูเทพแปลงกาย '+k+' ระดับผิด')});
  FOODS18.concat(SHIPS18).forEach(id=>{if(!I[id]||!IDESC[id])o.push('ของรอบ 19: '+id+' ข้อมูลไม่ครบ')});
  ['food18','ship18'].forEach(k=>{if(!W.some(w=>w.npc===k))o.push('ผู้คนรอบ 19: ไม่พบ '+k)});
  if(S.boat&&!I[S.boat])o.push('เรือเหาะ: สถานะเรือผิด');if(S.bfuel!=null&&(typeof S.bfuel!=='object'||Array.isArray(S.bfuel)||Object.keys(S.bfuel).some(k=>!I[k]||!(Number(S.bfuel[k])>=0))))o.push('เรือเหาะ: หินวิญญาณในเรือผิดปกติ');if(S.boat&&S.fl&&!(bfOf(S.boat)>0))o.push('เรือเหาะ: บินอยู่แต่ไม่มีหินวิญญาณ');if(S.food!=null&&(typeof S.food!=='object'||Array.isArray(S.food)))o.push('ของกิน: สถานะผลอาหารผิด');
  return o});
 try{TIPS.push('ร้านอาหารในหมู่บ้านและเมืองหลวงขายของกินด้วยเหรียญทอง กินแล้วป้องกันหรือพลังโจมตีเพิ่มชั่วคราว','อู่เรือเหาะในเมืองหลวงขายเรือเหาะ 4 ระดับ ใครมีหินวิญญาณพอซื้อได้ทุกระดับ ใช้จากกระเป๋าเพื่อขึ้นเรือและเดินทางไกล')}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-10',c:[C_SYS],h:'วิชาใหม่ทุกขั้น ของกินเหรียญทอง และเรือเหาะ',t:'เพิ่มวิชาตามความสามารถของแต่ละขั้น ของกินที่ซื้อด้วยเหรียญทอง และเรือเหาะ 4 ระดับ',x:[
  'หลอมรวมลมปราณ: วิชาลอยตัวเบาปราณ (ลอยขึ้นเหนือพื้น 3 วินาที อสูรประชิดตีไม่ถึง) และปราณขับพิษชำระกาย',
  'สร้างรากฐาน: ก้าวลมพันลี้ (พุ่งไปข้างหน้า 5 ก้าว) และปราณฟื้นฟูรากฐาน (ฟื้นเลือดต่อเนื่อง)',
  'แก่นทองคำ: แรงกดดันแก่นทองสะกดอสูร (อสูรรอบตัวขยับไม่ได้) และแก่นทองหมุนเวียนปราณ',
  'วิญญาณแรกเริ่ม (ทารกวิญญาณ): เคลื่อนย้ายพริบตา 12 ก้าว และทารกวิญญาณหนีร่าง (รอดตายอัตโนมัติทุก 10 นาที)',
  'เทพแปลงกาย: ครูใหม่ 4 คนในเมืองหลวง สอนกระบี่เทพ อัสนีเทพ อาณาเขตเทพ กายาเทพ ธารทิพย์ และดูดปราณฟ้าดิน',
  'ร้านอาหารเหรียญทองในหมู่บ้านและเมืองหลวง กินแล้วป้องกัน พลังโจมตี หรือฟื้นเลือดและลมปราณเพิ่มชั่วคราว',
  'อู่เรือเหาะในเมืองหลวง เรือระดับต่ำ กลาง สูง สูงสุด ราคาแพงมาก ไม่จำกัดขั้นพลัง ต้องใส่หินวิญญาณขับเคลื่อน หินไหลออกตลอดเวลาที่บิน หมดแล้วเรือลงพื้น ต้องเติมใหม่']})}catch(e){}
}catch(e){console.error('R19',e);try{bugLog('รอบที่ 19','ตั้งระบบใหม่ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001580]

//#region [game 001600] รอบที่ 22 ท้ายสคริปต์: ช่องอุปกรณ์ ช่างหลอมศาสตรา ร้านเครื่องประดับ กระดานภารกิจค่าห…

/* ===== รอบที่ 22 ท้ายสคริปต์: ช่องอุปกรณ์ ช่างหลอมศาสตรา ร้านเครื่องประดับ กระดานภารกิจค่าหัว (กฎหมวด 16 17) ===== */
try{(()=>{
 const F=v=>Math.round(v).toLocaleString('en-US'),sd=(k,g,at)=>{try{return HOOK.snd18&&HOOK.snd18(k,g,at)}catch(e){return false}};
 const TN=t=>ACT22[Math.max(0,Math.min(4,t))],myT=()=>Math.max(0,Math.min(4,Math.floor(S.step/10)));
 /* ----- เมนูอุปกรณ์ (C) ครบ 8 ช่อง ----- */
 const SLOTS=[['wpn','อาวุธ'],['arm','เกราะ']].concat(ACSK.map(k=>[k,ACSL[k]]));
 const slotId=k=>k==='wpn'||k==='arm'?(S[k]&&I[S[k]]?S[k]:null):accOf(k);
 A.equip=function(){menu('อุปกรณ์ พลังรวม '+F(POW123(atk(),defn(),mhp0(),mqi(),S.step))+' โจมตี '+F(atk())+' ป้องกัน '+dfN(defn()),SLOTS.map(([k,n])=>{const id=slotId(k);return{t:n+': '+(id?shortN(id)+enTxt(id)+' ตอนนี้ '+stTxt(id)+' (หลอมได้ถึง +'+ecap(id)+')':'ไม่ได้สวม')+(slSock()[k]?' วิญญาณ '+slLine(slSock()[k]).replace(/^วิญญาณ/,'')+(id?'':' ยังไม่ทำงาน'):''),k}}),{ent:x=>slSlotMenu(x.k,null,unequip22)})};
 /* รอบ 164: ถอดของในช่อง (เดิมอยู่ใน Enter ของเมนู C ตอนนี้เป็นรายการแรกของเมนูช่อง) */
 const unequip22=k=>{const id=slotId(k);mode='play';mn=null;if(!id)return say('ช่องนี้ว่าง');const P0=window.__EQP121?window.__EQP121():null;
   add(id,1,'eqp,-,'+id);if(k==='wpn'||k==='arm')S[k]=null;else delete S.acc[k];try{save()}catch(e){}say('ถอด'+I[id].n+'เข้ากระเป๋าแล้ว'+(P0&&window.__EQD121?' '+window.__EQD121(P0):'')+(slSock()[k]?' วิญญาณยังอยู่ในช่องนี้':''))};HOOK.unequip22=unequip22;/* รอบ 121: บอกค่าก่อนและหลังถอด */
 /* ----- หลอมยกระดับ ----- */
 const FEE=[100,2000,40000,1000000,20000000],cnt=id=>(S.inv.find(a=>a&&a.id===id)||{q:0}).q;
 const need=(id)=>{const L=enh(id)+1,t=etier(id);return{L,t,rf:stoneId(slotOfId(id)||'wpn',t),nrf:1+Math.floor(L/2),rc:L%5===0?'rc'+t:null,lk:(()=>{for(let k=t;k<5;k++)if(cnt('lk'+k)>0)return 'lk'+k;return 'lk'+t})(),fee:FEE[t]*L,ch:Math.min(100,(L<=3?100:Math.max(3,Math.round(100*Math.pow(.86,L-3))))+(window.__PRMFG?window.__PRMFG(id):0))}};/* รอบ 128 ชุดเกราะเซียนหลอมสำเร็จง่ายขึ้น 10% / รอบ 160 ตามระดับ ยอดเยี่ยม 10 สวรรค์ 15 ตำนาน 20 */
 function enhOne(id,host){const cap=ecap(id),cur=enh(id);if(cur>=cap){mode='play';mn=null}if(cur>=cap)return say(I[id].n+' หลอมถึงขั้นสูงสุด +'+cap+' แล้ว');
  const q=need(id),lack=[];if(cnt(q.rf)<q.nrf)lack.push(I[q.rf].n+' '+cnt(q.rf)+'/'+q.nrf);if(q.rc&&cnt(q.rc)<1)lack.push(I[q.rc].n+' 0/1');
  const txt='หลอม '+I[id].n+' +'+cur+' เป็น +'+q.L+' ใช้ '+I[q.rf].n+' '+q.nrf+' ก้อน'+(q.rc?' และ'+I[q.rc].n+' 1 ก้อน':'')+' ค่าหลอม '+priceFull(q.fee)+' ค่าพลัง '+stTxt(id,cur)+' เป็น '+stTxt(id,cur+1)+' โอกาส '+q.ch+'% พลาดเสียวัตถุดิบและค่าหลอม ระดับไม่ลด';
  if(lack.length){mode='play';mn=null;return say('วัตถุดิบไม่พอ '+lack.join(' '))}
  const lc=Math.min(100,q.ch+15),ops=[];if(q.ch<100&&cnt(q.lk)>0)ops.push({t:'เริ่มหลอมพร้อมแปะ'+I[q.lk].n+' (มี '+cnt(q.lk)+' แผ่น) โอกาสสำเร็จ '+lc+'%',a:'luck'});ops.push({t:'เริ่มหลอมโดยไม่แปะยันต์ โอกาสสำเร็จ '+q.ch+'%',a:'go'});if(q.ch<100&&cnt(q.lk)<1)ops.push({t:'ไม่มียันต์ฟ้าประทานโชคขั้น'+ACT22[q.t]+'ขึ้นไป ซื้อได้ที่ช่างหลอมศาสตรา',a:'x'});/* รอบ 141: หินหลอมจากร้านหยก (สวรรค์ 100% / เสริมโชค +15% / รักษาวัตถุดิบ) */const PC9=window.__PCON;if(PC9&&q.ch<100){const hl=cnt(q.lk)>0,nm=id=>I[id].n.replace(' (ร้านหยก)','')+' (มี '+PC9.cnt(id)+' ก้อน)';PC9.fg().forEach(ps=>{
   if(ps==='cfgsure')ops.unshift({t:'ใช้'+nm(ps)+' สำเร็จแน่นอน 100%',a:'p',ps});
   if(ps==='cfg15'){ops.unshift({t:'ใช้'+nm(ps)+' โอกาสสำเร็จ '+Math.min(100,q.ch+15)+'%',a:'p',ps});if(hl)ops.unshift({t:'ใช้'+nm(ps)+' และแปะ'+I[q.lk].n+' โอกาสสำเร็จ '+Math.min(100,q.ch+30)+'%',a:'p',ps,L:1})}
   if(ps==='cfgsafe'){ops.unshift({t:'ใช้'+nm(ps)+' โอกาส '+q.ch+'% ถ้าล้มเหลววัตถุดิบได้คืน',a:'p',ps});if(hl)ops.unshift({t:'ใช้'+nm(ps)+' และแปะ'+I[q.lk].n+' โอกาส '+lc+'% ถ้าล้มเหลววัตถุดิบและยันต์ได้คืน',a:'p',ps,L:1})}})}
  ops.push({t:'ยกเลิก',a:'x'});
  menu(txt,ops,{ent:x=>{if(x.a==='x'){mode='play';mn=null;return say('ยกเลิก')}if(window.__FORGING){mode='play';mn=null;return say('เตาหลอมกำลังทำงาน รอให้หลอมชิ้นเดิมเสร็จก่อน')}const useL=x.a==='luck'||!!x.L,ps=x.ps||'';
   payMenu(q.fee,'ค่าหลอมศาสตรา',()=>{mode='play';mn=null;if(window.__FORGING||cnt(q.rf)<q.nrf||(q.rc&&cnt(q.rc)<1)||(useL&&cnt(q.lk)<1)||(ps&&!(window.__PCON&&window.__PCON.cnt(ps)>0))||enh(id)!==cur||(window.__SD342&&window.__SD342.busy())){payBack(q.fee,'forge');return say('วัตถุดิบเปลี่ยนไประหว่างหลอม ยกเลิกการหลอม คืนค่าหลอมแล้ว')}
    if(ps&&!window.__PCON.use(ps)){payBack(q.fee,'forge');return say('ใช้หินหลอมไม่ได้ ยกเลิกการหลอม คืนค่าหลอมแล้ว')}
    /* รอบ 342: เซิร์ฟเวอร์เป็นคนสุ่มผล เปิดอยู่ก็ส่งไปถาม ไม่ได้เปิดค่อยสุ่มในเครื่อง */const D342=window.__SD342;if(D342&&D342.forge({k:'e',id,L:q.L,lk:useL?1:0,ps,cur,ch:ps==='cfgsure'?100:Math.min(100,(useL?lc:q.ch)+(ps==='cfg15'?15:0)),m:[[q.rf,q.nrf]].concat(q.rc?[[q.rc,1]]:[],useL?[[q.lk,1]]:[])}))return forgeShow(id,cur,q.L,null,ps==='cfgsure'?100:Math.min(100,(useL?lc:q.ch)+(ps==='cfg15'?15:0)),useL?q.lk:null,ps==='cfgsafe'?1:0,ps);
    remN(q.rf,q.nrf);if(q.rc)remN(q.rc,1);if(useL)remN(q.lk,1);const ch=ps==='cfgsure'?100:Math.min(100,(useL?lc:q.ch)+(ps==='cfg15'?15:0)),ok=Math.random()*100<ch;if(ok)S.enh[id]=q.L;
    let sv=0;if(!ok&&ps==='cfgsafe'){add(q.rf,q.nrf);if(q.rc)add(q.rc,1);if(useL)add(q.lk,1);sv=1}try{save()}catch(e){}forgeShow(id,cur,q.L,ok,ch,useL?q.lk:null,sv,ps)},()=>{mode='play';mn=null},'forge,'+id+','+q.L)}})}
 /* การหลอม: สุ่มเวลา 2.5 ถึง 6 วินาที เสียงเครื่องสูบลม ไฟปะทุ ค้อนตีทั่งเป็นจังหวะสุ่ม แล้วจึงเฉลยผล (ผลถูกบันทึกทันทีตั้งแต่เริ่ม กันรีเฟรชหนี) */
 function forgeShow(id,cur,L,ok,ch,lk,sv,ps){window.__FORGING=1;const D=2500+Math.random()*3500,T=[];const at=(ms,f)=>T.push(setTimeout(()=>{try{f()}catch(e){}},ms));
  sd('bellows',.7);at(250,()=>sd('crackle',.5));at(500,()=>sd('firechg',.45));mp18('craft');say('เริ่มหลอม '+shortN(id)+' +'+cur+' ไป +'+L+' โอกาส '+ch+'%');
  let t=700,n=0;while(t<D-500){const k=n%3===2?'hammer':'anvil';at(t,()=>sd(k,.55+Math.random()*.2));t+=300+Math.random()*550;n++}
  at(D*.55,()=>sd('bellows',.5));at(D-350,()=>sd('swell',.5));
  const end=()=>{window.__FORGING=0;if(ok){sd('ring',.75);sd('levelup',.6);if(L%5===0)at(300,()=>sd('gong',.7));mp18('capdone');say('หลอมสำเร็จ '+shortN(id)+' +'+L+' '+stTxt(id,cur)+' เป็น '+stTxt(id,L)+' โจมตีรวม '+F(atk())+' ป้องกันรวม '+dfN(defn()));BQ.ev('enh')}
   else{sd('iceshat',.7);at(150,()=>sd('thud_b',.6));at(350,()=>sd('fizzle',.7));mp18('brkfail');say('หลอมล้มเหลว '+shortN(id)+' ยังเป็น +'+cur+(sv?' วัตถุดิบ'+(lk?'และยันต์':'')+'ได้คืนครบ':' วัตถุดิบและค่าหลอมหาย'))}};
  /* รอบ 342: ok = null คือรอผลจากเซิร์ฟเวอร์ มาก่อนเสียงจบก็เฉลยตรงเวลาเดิม มาช้ากว่าก็เฉลยทันทีที่มาถึง */let wt=0;const see=()=>{if(ok===null){const r=window.__SD342.res;if(!r){if(++wt===12)say('รอผลหลอมจากเซิร์ฟเวอร์');return setTimeout(see,250)}window.__SD342.res=null;if(r.w){window.__FORGING=0;return say(r.w)}ok=!!r.v}end()};at(D,see);
  if(ok!==null)at(D+8000,()=>{window.__FORGING=0})}
 function enhMenu(host){const L=SLOTS.map(([k,n])=>({k,n,id:slotId(k)})).filter(x=>x.id);if(!L.length)return say('ยังไม่ได้สวมอุปกรณ์');
  menu((host&&host.n||'ช่างหลอมศาสตรา')+' เลือกชิ้นที่จะหลอม',L.map(x=>({t:x.n+': '+shortN(x.id)+' +'+enh(x.id)+' จาก +'+ecap(x.id)+' ตอนนี้ '+stTxt(x.id),id:x.id})),{ent:x=>enhOne(x.id,host)})}
 window.__ENH={menu:enhMenu,need};
 /* ----- ร้านของรอบที่ 22 ----- */
 function buyQty(id,back){const d=I[id];if(!lvOk(id,1))return;let wl=0;try{ST9.forEach(x=>{wl+=(Number(CUR[x.k][1]())||0)*x.u})}catch(e){}const mx=Math.min(1e9,Math.floor(wl/Math.max(1,d.p)));if(mx<1)return say('หินวิญญาณไม่พอซื้อ'+shortN(id)+' ราคาชิ้นละ '+priceFull(d.p));/* รอบที่ 55: ซื้อได้เท่าที่เงินพอ ไม่จำกัด 99 */qtyMenu('ซื้อ'+shortN(id)+' กี่ชิ้น ชิ้นละ '+priceFull(d.p),mx,'ชิ้น',null,q=>{q=Math.floor(Number(q));if(!(q>=1))return say('ยกเลิก');
  payMenu(d.p*q,shortN(id)+' '+q+' ชิ้น',()=>{add(id,q);mode='play';mn=null;try{save()}catch(e){}say('ซื้อ'+shortN(id)+' '+q+' ชิ้นแล้ว')},()=>{mode='play';mn=null},'shop,'+id+','+q)})}
 function shopList(n,title,ids){menu(n.n+' '+title,ids.map(id=>({t:I[id].n+' ราคา '+priceFull(I[id].p)+(LV[id]>S.step?' (ต้องถึง'+realmName(LV[id])+')':''),id})),{ent:x=>buyQty(x.id)})}
 const accIds=maxT=>{const o=[];for(let t=0;t<=maxT;t++)ACSK.forEach(sl=>o.push('ac_'+sl+t));return o};
 const stT=t=>ESK.map(sl=>stoneId(sl,t)).concat(['rc'+t,'lk'+t]);
 const FGHL=['หลอมได้ทุกชิ้นที่สวมอยู่ แต่ละชั้นค่าพลังเพิ่ม 10%','หลอมได้ถึง +5 ที่ขั้นหลอมรวมลมปราณ สร้างรากฐาน +10 แก่นทองคำ +15 วิญญาณแรกเริ่ม +20 เทพแปลงกาย +25','อาวุธใช้ศิลาหลอมศาสตรา เกราะใช้เกล็ดเหล็กหลอมเกราะ','หมวกใช้ผลึกหลอมมงกุฎ รองเท้าใช้ขนวิหคหลอมรองเท้า','เข็มขัดใช้เอ็นอสูรหลอมเข็มขัด กำไลใช้หยกหลอมกำไล','แหวนใช้ผลึกดาราหลอมแหวน สร้อยคอใช้ไข่มุกหลอมสร้อยคอ','วัตถุดิบต้องเป็นขั้นเดียวกับของ','ชั้นที่ 5 10 15 20 25 ใช้แก่นหลอมสวรรค์เพิ่ม','หลอมถึง +3 สำเร็จแน่นอน จากนั้นยิ่งสูงยิ่งยาก','โอกาสที่ +5 ราว 74% +10 ราว 35% +15 ราว 16% +20 ราว 8% +25 ราว 4%','ล้มเหลวเสียวัตถุดิบและค่าหลอม แต่ระดับไม่ลด','แปะยันต์ฟ้าประทานโชค โอกาสเพิ่ม 15%','ศิลาหลอมได้จากอสูร บอส หีบสมบัติลับ และภารกิจค่าหัว'];
 function forgeNpc(n,village){const st=stT(0);
  menu(n.n,[{t:'หลอมยกระดับอุปกรณ์ที่สวมอยู่',a:'up'},{t:'ย่อยอุปกรณ์ที่ไม่ใช้ ได้วิญญาณอุปกรณ์หรือเศษหินล้างวิญญาณ',a:'sldis'},{t:'ย่อยชุดร้านหยกที่ไม่ใช้ ได้วิญญาณระดับยอดเยี่ยม สวรรค์ หรือตำนานแน่นอน',a:'pdis'},{t:'หลอมเศษหินล้างวิญญาณ '+SLEX+' ก้อน เป็นหินล้างวิญญาณ 1 ก้อน (มีเศษ '+slF(slCnt('slsh'))+' ก้อน)',a:'slex'},{t:'ซื้อศิลาหลอม แก่นหลอมสวรรค์ และยันต์ฟ้าประทานโชค',a:'buy'},{t:'ฟังวิธีหลอม',a:'help'},{t:'ฟังวิธีใช้วิญญาณอุปกรณ์',a:'slh'}],{ent:x=>{
   if(x.a==='sldis')return slDisMenu(n);if(x.a==='pdis')return window.__PFEQ?window.__PFEQ.dis(n):say('ระบบชุดร้านหยกยังไม่พร้อม');if(x.a==='slex')return slExMenu();if(x.a==='slh')return readL('วิธีใช้วิญญาณอุปกรณ์',SLHELP,()=>forgeNpc(n,village));/* รอบ 164 */
   if(x.a==='up')return enhMenu(n);if(x.a==='buy'){if(village)return shopList(n,'วัตถุดิบหลอมระดับหลอมรวมลมปราณ',st);return menu(n.n+' เลือกระดับวัตถุดิบหลอม',[0,1,2,3,4].map(t=>({t:'วัตถุดิบหลอมระดับ'+TN(t),tr:t})),{ent:y=>shopList(n,'วัตถุดิบหลอมระดับ'+TN(y.tr),stT(y.tr))})/* รอบที่ 62: เดิมคีย์ t ซ้ำ ชื่อรายการกลายเป็นเลข 0 ถึง 4 */}
   readL('วิธีหลอม',FGHL,()=>forgeNpc(n,village))}})}
 function gearNpc(n,village){if(village)return shopList(n,'เครื่องประดับระดับหลอมรวมลมปราณ',accIds(0));
  menu(n.n,[0,1,2,3,4].map(t=>({t:'เครื่องประดับระดับ'+TN(t),tr:t})).concat([{t:'อาวุธและเกราะระดับเทพแปลงกาย',d:1}]),{ent:x=>{if(x.d)return shopList(n,'อาวุธและเกราะระดับเทพแปลงกาย',['wpn_d1','wpn_d2','wpn_d3','arm_d1','arm_d2','arm_d3']);shopList(n,'เครื่องประดับระดับ'+TN(x.tr),ACSK.map(sl=>'ac_'+sl+x.tr))}})}
 /* ----- กระดานภารกิจค่าหัว ----- */
 const rnd=seed=>{let h=2166136261;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);h^=h>>>16;return(h>>>0)/4294967296}};
 const zT=z=>Math.max(0,Math.min(4,Math.floor((z.min||0)/10)));
 const huntZ=t=>Z.filter(z=>!z.mk&&z.mons&&z.mons.length&&!/^bd_/.test(z.id)&&!z.nl77&&zT(z)===t&&(z.min||0)<=S.step);/* รอบที่ 77: ดินแดนใจกลางมีกระดานภารกิจของตัวเอง *//* รอบที่ 24: เฉพาะเขตที่ขั้นปัจจุบันเข้าได้ */
 const zOk=q=>{if(!q.z)return true;const z=Z.find(a=>a.id===q.z);return !!z&&(z.min||0)<=S.step};
 const dropsOf=k=>{const L=[];(BOSS_DROP[k]||[]).forEach(e=>{if(e&&e.id&&I[e.id]&&I[e.id].u==='m')L.push(e.id)});((MD[k]&&MD[k].it)||[]).forEach(id=>{if(I[id]&&I[id].u==='m')L.push(id)});return[...new Set(L)]};
 const RW=[60,1000,20000,500000,10000000],CW=[100,600,3000,15000,80000];
 function genTasks(){const T=myT(),r=rnd(dayKey()+'|'+(S.pname||'')+'|'+T),L=[];let n=0;
  const mk=(t,k)=>{const Zs=huntZ(t);if(!Zs.length)return;const z=Zs[Math.floor(r()*Zs.length)];const ty=r();const id='b'+(n++);
   if(ty<.4){const mk=z.mons[Math.floor(r()*z.mons.length)];if(!MD[mk])return;const q=mk==='rab'?10+Math.floor(r()*11):15+Math.floor(r()*26);L.push({id,ty:'kill',t,k:mk,z:z.id,n:q,m:1+q/40,p:0})}
   else if(ty<.6){const dk=dropsOf(z.mons[0]);if(!dk.length)return mk(t);const it=dk[Math.floor(r()*dk.length)];L.push({id,ty:'give',t,k:it,z:z.id,n:3+Math.floor(r()*6),m:1,p:0})}
   else if(ty<.75){const lm=W.filter(w=>w.lm&&w.z===z.id&&!w.sh&&!w.pso&&!w.ps);/* รอบ 278: ไม่ส่งไปสำรวจป้ายสำนักของผู้เล่น เจ้าของย้ายหรืออัปเกรดเมื่อไรป้ายก็หายหรือเปลี่ยนชื่อ */if(!lm.length)return mk(t);const w=lm[Math.floor(r()*lm.length)];L.push({id,ty:'go',t,k:w.n,z:z.id,x:w.x,y:w.y,n:1,m:.8,p:0})}
   else if(ty<.87||!z.boss){L.push({id,ty:'med',t,n:180+60*Math.floor(r()*5),m:.7,p:0})}
   else L.push({id,ty:'boss',t,k:z.boss[0],z:z.id,n:1,m:4,p:0})};
  for(let i=0;i<9;i++)mk(T);if(T>0)for(let i=0;i<4;i++)mk(T-1);L.push({id:'b'+(n++),ty:'enh',t:T,n:2,m:1.2,p:0});L.forEach(q=>{q.ss=ESK[Math.floor(r()*ESK.length)]});return L}
 const BQ={get(){const d=dayKey();if(!S.bq||typeof S.bq!=='object'||S.bq.d!==d||S.bq.T!==myT()||!Array.isArray(S.bq.L)){const keep=S.bq&&S.bq.d===d&&Array.isArray(S.bq.L)?S.bq.L.filter(q=>q&&q.acc):[];S.bq={d,T:myT(),L:keep.concat(genTasks().filter(q=>!keep.some(k=>k.id===q.id)))}}if(S.bq.L.some(q=>!q.got&&!zOk(q)))S.bq.L=S.bq.L.filter(q=>q.got||zOk(q));return S.bq},
  ev(kind,a){try{const B=BQ.get();B.L.forEach(q=>{if(!q.acc||q.got||q.p>=q.n)return;if((kind==='kill'&&q.ty==='kill'&&q.k===a)||(kind==='kill'&&q.ty==='boss'&&q.k===a)||(kind==='enh'&&q.ty==='enh')||(kind==='med'&&q.ty==='med')||(kind==='go'&&q.ty==='go'&&q.id===a)){q.p=Math.min(q.n,q.p+1);if(q.p>=q.n){sd('questdone',.6);say('ภารกิจค่าหัวสำเร็จ: '+tTxt(q,1)+' กลับไปส่งที่กระดาน')}}})}catch(e){bugLog('ภารกิจค่าหัว',e.message)}}};
 const zn=id=>(Z.find(z=>z.id===id)||{n:''}).n;
 function tTxt(q,short){const pr=q.ty==='give'?'มี '+Math.min(q.n,cnt(q.k))+'/'+q.n:q.ty==='med'?Math.floor(q.p/60)+'/'+Math.floor(q.n/60)+' นาที':q.p+'/'+q.n;
  const s=q.ty==='kill'?'ล่า'+MD[q.k].n+' '+q.n+' ตัว ที่'+zn(q.z):q.ty==='boss'?'ปราบ'+MD[q.k].n+' ที่'+zn(q.z)+' (รวมตี้)':q.ty==='give'?'ส่ง'+shortN(q.k)+' '+q.n+' ชิ้น (ได้จากอสูรที่'+zn(q.z)+')':q.ty==='go'?'สำรวจ'+q.k+' ที่'+zn(q.z):q.ty==='med'?'นั่งสมาธิ '+Math.floor(q.n/60)+' นาที':'หลอมยกระดับอุปกรณ์สำเร็จ '+q.n+' ครั้ง';
  return short?s:s+' ['+TN(q.t)+'] ความคืบหน้า '+pr}
 const rwOf=q=>({l:Math.round(RW[q.t]*q.m),c:Math.round(CW[q.t]*q.m),x:Math.round(R[Math.min(R.length-1,q.t*10+5)][3]*.02*q.m),sid:stoneId(ESL[q.ss]?q.ss:'wpn',q.t),rf:q.ty==='boss'?4:1,rc:q.ty==='boss'?1:0,ch:q.ty==='boss'?1:0});
 const rwTxt=q=>{const w=rwOf(q);return 'รางวัล หินต่ำ '+F(w.l)+' เหรียญทอง '+F(w.c)+' แต้มฝึกฝน '+F(w.x)+' '+I[w.sid].n+' '+w.rf+(w.rc?' '+I['rc'+q.t].n+' 1':'')+(w.ch?' '+I['ch'+q.t].n+' 1':'')};
 const ready=q=>q.ty==='give'?cnt(q.k)>=q.n:q.p>=q.n;
 function claim(q){if(q.got)return say('ส่งภารกิจนี้ไปแล้ว');if(!ready(q))return say('ภารกิจยังไม่เสร็จ '+tTxt(q));const w=rwOf(q);if(!mny('bnty,'+q.t+','+q.ty+','+q.n+','+dayKey()+','+(q.ty==='give'?q.k:'-'),()=>{if(q.ty==='give'&&remN(q.k,q.n)<q.n)return 0;S.gold+=w.l*100;S.coin=(S.coin||0)+w.c;add(w.sid,w.rf);if(w.rc)add('rc'+q.t,1);if(w.ch)add('ch'+q.t,1);return 1}))return say('ของไม่พอ');q.got=1;xpg('bnx,'+q.t+','+q.ty+','+q.n+','+dayKey(),()=>{S.exp+=w.x});sd('questdone',.7);sd('coins',.6,.4);mp18('capdone');try{save()}catch(e){}
  say('ส่งภารกิจสำเร็จ '+tTxt(q,1)+' ได้ '+rwTxt(q).replace(/^รางวัล /,''))}
 window.__BQ54={BQ,tTxt:(q,sh)=>tTxt(q,sh),ready:q=>ready(q)};/* รอบที่ 58: แก้บั๊ก ชื่อ __BQ ถูกระบบภารกิจรอบหลังใช้ทับ สมุดภารกิจจึงไม่เห็นภารกิจค่าหัว *//* รอบที่ 54: สมุดภารกิจบนป้ายผู้ฝึกตนอ่านภารกิจค่าหัว */
 function board(n){const B=BQ.get(),act=B.L.filter(q=>q.acc&&!q.got),open=B.L.filter(q=>!q.acc),done=B.L.filter(q=>q.got).length,rd=act.filter(ready);
  const it=[{t:'ภารกิจที่รับไว้ '+act.length+'/6 พร้อมส่ง '+rd.length+' ส่งแล้ววันนี้ '+done,a:'act'},{t:'รับภารกิจใหม่ เหลือ '+open.length+' ภารกิจ (เปลี่ยนชุดใหม่ทุกวัน)',a:'new'},{t:S.whl===dayKey()?'วงล้อโชคชะตา วันนี้หมุนแล้ว พรุ่งนี้หมุนได้อีก':'หมุนวงล้อโชคชะตาประจำวัน ฟรีวันละครั้ง',a:'whl'}];if(rd.length)it.unshift({t:'ส่งภารกิจที่เสร็จแล้วทั้งหมด '+rd.length+' ภารกิจ',a:'all'});
  menu(n.n,it,{ent:x=>{if(x.a==='all'){mode='play';mn=null;rd.forEach(claim);return}if(x.a==='whl'){mode='play';mn=null;return wheel()}
   if(x.a==='act'){if(!act.length){mode='play';return say('ยังไม่ได้รับภารกิจ')}return menu('ภารกิจที่รับไว้',act.map(q=>({t:(ready(q)?'พร้อมส่ง: ':'')+tTxt(q),q})),{ent:y=>{const q=y.q;if(ready(q)){mode='play';mn=null;return claim(q)}
     menu(tTxt(q),[{t:'ฟังทางไปและวิธีทำ',a:'way'},{t:'ฟังรางวัล',a:'rw'},{t:'ยกเลิกภารกิจนี้',a:'drop'}],{ent:z=>{mode='play';mn=null;if(z.a==='way')return say(wayTxt(q,1));if(z.a==='rw')return say(rwTxt(q));q.acc=0;q.p=0;say('ยกเลิกภารกิจแล้ว รับใหม่ได้')}})}})}
   if(!open.length){mode='play';return say('วันนี้ไม่มีภารกิจเหลือ พรุ่งนี้มีชุดใหม่')}
   menu('เลือกภารกิจที่จะรับ',open.map(q=>({t:tTxt(q,1)+' ['+TN(q.t)+'] '+rwTxt(q),q})),{ent:y=>{mode='play';mn=null;if(B.L.filter(q=>q.acc&&!q.got).length>=6)return say('รับภารกิจได้พร้อมกันไม่เกิน 6 ภารกิจ ส่งหรือยกเลิกก่อน');
    y.q.acc=1;y.q.p=0;try{sfx('scroll')}catch(e){}try{save()}catch(e){}say('รับภารกิจ '+tTxt(y.q,1)+' '+wayTxt(y.q,1))}})}})}
 /* ----- ของรางวัลสุ่ม: วงล้อโชคชะตาและหีบสมบัติลับ ----- */
 function giveR(L,t,wy){const o=[];L.forEach(([k,v])=>{if(k==='l'){mny(wy+','+t+',l',()=>{S.gold+=v*100});o.push('หินต่ำ '+F(v))}else if(k==='c'){mny(wy+','+t+',c',()=>{S.coin=(S.coin||0)+v});o.push('เหรียญทอง '+F(v))}else if(k==='x'){xpg('fwx,'+t,()=>{S.exp+=v});o.push('แต้มฝึกฝน '+F(v))}else if(I[k])o.push(shortN(k)+' '+v)});itx(wy+','+t+',i',()=>L.forEach(([k,v])=>{if(!/^[lcx]$/.test(k)&&I[k])add(k,v)}));try{save()}catch(e){}return o.join(' ')}
 function roll(T,tb){let r=Math.random()*tb.reduce((a,b)=>a+b[0],0);for(const e of tb){r-=e[0];if(r<0)return e}return tb[tb.length-1]}
 function wheel(){if(window.__SPIN)return say('วงล้อกำลังหมุนอยู่');if(S.whl===dayKey())return say('วันนี้หมุนวงล้อโชคชะตาไปแล้ว พรุ่งนี้มาใหม่');const t=myT();S.whl=dayKey();
  const e=roll(t,[[30,'วัตถุดิบหลอม',[[rStone(t),2]]],[20,'หินวิญญาณ',[['l',Math.round(RW[t]*.6)]]],[15,'เหรียญทอง',[['c',Math.round(CW[t]*.8)]]],[12,'ยันต์โชค',[['lk'+t,1]]],[10,'หีบสมบัติลับ',[['ch'+t,1]]],[8,'แก่นหลอมสวรรค์',[['rc'+t,1]]],[5,'แต้มฝึกฝน',[['x',Math.round(R[Math.min(R.length-1,t*10+5)][3]*.03)]]],[2,'รางวัลใหญ่',[['ch'+t,3],['rc'+t,2],['lk'+t,2]]]]);
  const got=giveR(e[2],t,'fwhl');window.__SPIN=1;sd('twirl',.6);say('หมุนวงล้อโชคชะตา');let d=0,g=90;for(let i=0;i<14;i++){d+=g;g*=1.17;const dd=d;setTimeout(()=>sd('tick',.5),dd)}
  setTimeout(()=>{window.__SPIN=0;if(e[1]==='รางวัลใหญ่'){sd('gong',.8);sd('coins',.6)}else{sd('ring',.6);sd('coinpick',.6)}mp18('rare');say('วงล้อหยุดที่ '+e[1]+' ได้รับ '+got)},d+250);setTimeout(()=>{window.__SPIN=0},d+6000)}
 window.__BOX=function(id){const t=+String(id).slice(2);if(!/^ch[0-4]$/.test(id))return;if(window.__SPIN)return say('รอหีบใบเดิมเปิดเสร็จก่อน');if(remN(id,1,'bxop,'+t)<1)return say('ไม่มีหีบนี้แล้ว');mode='play';mn=null;
  const L=[[rStone(t),1+Math.floor(Math.random()*2)],[rStone(t),1+Math.floor(Math.random()*2)]],e=roll(t,[[38,'h',[['l',Math.round(RW[t]*1.5)]]],[22,'h',[['lk'+t,1]]],[15,'h',[['rc'+t,1]]],[15,'h',[['c',Math.round(CW[t]*1.2)]]],[6,'a',[['ac_'+ACSK[Math.floor(Math.random()*6)]+t,1]]],[4,'j',[['rc'+t,2],['lk'+t,2],['l',Math.round(RW[t]*4)]]]]);
  const got=giveR(L.concat(e[2]),t,'box');window.__SPIN=1;sd('chestopen',.7);mp18('pick');say('เปิด'+shortN(id));[400,650,900].forEach(ms=>setTimeout(()=>sd('tick',.5),ms));
  setTimeout(()=>{window.__SPIN=0;if(e[1]!=='h'){sd('gong',.75);sd('levelup',.5)}else sd('coinpick',.7);setTimeout(()=>sd('chestclose',.4),500);say((e[1]==='j'?'แจ็กพอตหีบสมบัติ ':e[1]==='a'?'โชคดีได้เครื่องประดับ ':'')+'ได้รับ '+got)},1250);setTimeout(()=>{window.__SPIN=0},6000)};
 const dk342=m=>{try{if(!m||!MD[m.k])return;const R=m.R;if(!R&&!m.late)BQ.ev('kill',m.k);if(m.sd===1)return;/* รอบ 342: ของตัวนี้รอผลจากเซิร์ฟเวอร์ (server-dice.js เรียกซ้ำพร้อม m.R) *//* วัตถุดิบหลอม: อสูรธรรมดา 6% บอสได้แน่นอน */
  const t=Math.max(0,Math.min(4,Math.floor((MRM[m.k]||0)/10)));const s=R&&R.s||{},sk=Object.keys(s).find(k=>!/^(rc|ch)\d$/.test(k));if(BOSSES.includes(m.k)){const q=R?s[sk]:3+Math.floor(Math.random()*3),bs=R?sk:rStone(t),c=R?!!s['rc'+t]:Math.random()<.35,h=R?!!s['ch'+t]:Math.random()<.3;if(!I[bs])return;itx('kbos,'+m.k+','+t,()=>{add(bs,q);if(c)add('rc'+t,1);if(h)add('ch'+t,1)});if(h)setTimeout(()=>sd('chestclose',.5),300);say('ได้รับ '+I[bs].n+' '+q+' ชิ้น'+(c?' และ'+I['rc'+t].n+' 1 ก้อน':'')+(h?' และ'+I['ch'+t].n+' 1 ใบ':''))}
  else if(R?s['ch'+t]:Math.random()<.008){add('ch'+t,1,'kmon,'+m.k+','+t);setTimeout(()=>sd('chestclose',.5),300);say('อสูรทิ้ง'+I['ch'+t].n+'ไว้ 1 ใบ')}else if(R?I[sk]:Math.random()<.06){const ns=R?sk:rStone(t);add(ns,1,'kmon,'+m.k+','+t);say('ได้รับ '+I[ns].n+' 1 ชิ้น')}}catch(e){bugLog('ภารกิจค่าหัว',e.message)}};KILLH.push(dk342);HOOK.dropH=(HOOK.dropH||[]).concat(dk342);
 let medC=0;setInterval(()=>{try{if(!S.bq||!Array.isArray(S.bq.L))return;if(S.med)BQ.ev('med');const z=zoneAt(S.x,S.y);if(z)S.bq.L.forEach(q=>{if(q.acc&&!q.got&&q.ty==='go'&&q.p<q.n&&q.z===z.id&&Math.hypot(S.x-q.x,S.y-q.y)<=4)BQ.ev('go',q.id)})}catch(e){}},1000);
 /* ----- วางผู้คนใหม่ ----- */
 const c=Z.find(z=>z.id==='c');
 const put=(o)=>{if(!W.some(w=>w.npc===o.npc&&w.z===o.z))pushNpc9(o)};
 put({z:'v',n:'กระดานภารกิจค่าหัวหมู่บ้าน ผู้ดูแลเฉิน',x:300,y:296,npc:'bounty22'});put({z:'v',n:'ช่างหลอมศาสตราหมู่บ้าน ลุงเถี่ย',x:240,y:300,npc:'forge22v'});put({z:'v',n:'ร้านเครื่องประดับหมู่บ้าน ป้าจู',x:270,y:318,npc:'gear22v'});
 if(c){put({z:'c',n:'กระดานภารกิจค่าหัวเมืองหลวง ท่านผู้ตรวจหลี่',x:c.r[0]+85,y:c.r[1]+30,npc:'bounty22'});put({z:'c',n:'ช่างหลอมศาสตราเมืองหลวง ปรมาจารย์โอวหยาง',x:c.r[0]+100,y:c.r[1]+30,npc:'forge22'});put({z:'c',n:'หอเครื่องประดับหมื่นสมบัติ (เครื่องประดับทุกระดับ อาวุธและเกราะเทพแปลงกาย)',x:c.r[0]+115,y:c.r[1]+30,npc:'gear22'})}
 Object.assign(NPCDO,{bounty22:'รับและส่งภารกิจค่าหัว (กด Enter คุย)',forge22:'หลอมยกระดับอุปกรณ์ และขายศิลาหลอม (กด Enter คุย)',forge22v:'หลอมยกระดับอุปกรณ์ และขายศิลาหลอมระดับหลอมรวมลมปราณ (กด Enter คุย)',gear22:'ขายเครื่องประดับทุกระดับ อาวุธและเกราะเทพแปลงกาย (กด Enter คุย)',gear22v:'ขายเครื่องประดับระดับหลอมรวมลมปราณ (กด Enter คุย)'});
 ['bounty22','forge22','forge22v','gear22','gear22v'].forEach(k=>{VD['npc_'+k]=.5});
 const _talk22=A.talk;A.talk=function(){const n=npcNear();if(n){if(n.npc==='bounty22')return board(n);if(n.npc==='forge22'||n.npc==='forge22v')return forgeNpc(n,n.npc==='forge22v');if(n.npc==='gear22'||n.npc==='gear22v')return gearNpc(n,n.npc==='gear22v')}return _talk22.apply(this,arguments)};
 /* ----- ผู้พัฒนา: เสกของทุกอย่างใส่กระเป๋าตัวเอง ----- */
 GMREG.push({t:'เสกของใส่กระเป๋าตัวเอง ทุกอย่างในเกม เลือกหมวด เลือกของ ใส่จำนวน',a:'self22',f:()=>{if(!isGM())return say('เฉพาะผู้พัฒนา');gmCat22(ids=>menu('เลือกของที่จะเสก',ids.map(id=>({t:I[id].n,id})),{ent:y=>ask('เสก '+I[y.id].n+' กี่ชิ้น พิมพ์จำนวนเท่าไรก็ได้ ไม่จำกัด',v=>{const n=numIn(v);mode='play';if(!(n>=1&&n<=1e15))return say('ยกเลิก จำนวนไม่ถูกต้อง พิมพ์เป็นตัวเลข');/* รอบ 179: ไม่จำกัด */add(y.id,n,'gm');try{save()}catch(e){}say('เสก '+I[y.id].n+' '+n+' ชิ้นเข้ากระเป๋าแล้ว')})}))}});
 /* ----- ตัวซ่อมและตัวตรวจ ----- */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(S.acc&&typeof S.acc==='object'){ACSK.forEach(k=>{const id=S.acc[k];if(id&&!(I[id]&&I[id].u==='acc'&&I[id].slot===k)){delete S.acc[k];fx.push(['acc22','เครื่องประดับช่อง'+ACSL[k]+'ผิดปกติ นำออกแล้ว'])}});Object.keys(S.acc).forEach(k=>{if(!ACSL[k])delete S.acc[k]})}
  if(S.enh&&typeof S.enh==='object')Object.keys(S.enh).forEach(id=>{const v=S.enh[id];if(!I[id]||!Number.isInteger(v)||v<0||v>ecap(id)){if(I[id]&&Number.isFinite(v))S.enh[id]=Math.max(0,Math.min(ecap(id),Math.floor(v)));else delete S.enh[id];fx.push(['enh22','ระดับหลอม '+id+' ผิดปกติ ปรับแล้ว'])}})});
 CHK.push(()=>{const o=[];ACSK.forEach(k=>{for(let t=0;t<5;t++){const id='ac_'+k+t;if(!I[id]||!IDESC[id]||!(LV[id]>=0))o.push('เครื่องประดับ '+id+' ข้อมูลไม่ครบ')}});for(let t=0;t<5;t++){['rf','rc','lk','ch'].forEach(p=>{if(!I[p+t]||!IDESC[p+t])o.push('ของหลอม '+p+t+' หาย')});ESK.forEach(sl=>{const id=stoneId(sl,t);if(!I[id]||!IDESC[id])o.push('วัตถุดิบหลอม '+id+' หาย')})}
  ['bounty22','forge22','gear22','forge22v','gear22v'].forEach(k=>{if(!W.some(w=>w.npc===k))o.push('ผู้คนรอบ 22: ไม่พบ '+k)});
  if(!Number.isFinite(atk())||!Number.isFinite(defn()))o.push('ค่าพลังรวมจากอุปกรณ์ผิดปกติ');try{const B=BQ.get();if(B.L.some(q=>!q||!q.ty||!(q.n>0)))o.push('ภารกิจค่าหัว: ข้อมูลภารกิจผิด')}catch(e){o.push('ภารกิจค่าหัว: '+e.message)}return o});
 try{TIPS.push('กระดานภารกิจค่าหัวในหมู่บ้านและเมืองหลวงมีภารกิจใหม่ทุกวัน ส่งแล้วได้หินวิญญาณ เหรียญทอง แต้มฝึกฝน และศิลาหลอม','ช่างหลอมศาสตราหลอมยกระดับอุปกรณ์ที่สวมอยู่ได้ทุกชิ้น ของขั้นสูงหลอมได้สูงกว่า','กด C ดูอุปกรณ์ครบ 8 ช่อง อาวุธ เกราะ หมวก รองเท้า เข็มขัด กำไล แหวน สร้อยคอ')}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-10',c:[C_SYS],h:'หลอมยกระดับอุปกรณ์ เครื่องประดับ 6 ช่อง และกระดานภารกิจค่าหัว',t:'อุปกรณ์ทุกชิ้นหลอมยกระดับได้ เพิ่มหมวก รองเท้า เข็มขัด กำไล แหวน สร้อยคอ ทุกขั้นใหญ่ และภารกิจค่าหัวใหม่ทุกวัน',x:[
  'ช่องสวมใส่ 8 ช่อง กด C ดู: อาวุธ เกราะ หมวก รองเท้า เข็มขัด กำไล แหวน สร้อยคอ เครื่องประดับมีครบทุกขั้นใหญ่ ซื้อที่ร้านเครื่องประดับหมู่บ้านและหอเครื่องประดับหมื่นสมบัติในเมืองหลวง',
  'หลอมยกระดับที่ช่างหลอมศาสตรา: ของขั้นหลอมรวมลมปราณได้ถึง +5 สร้างรากฐาน +10 แก่นทองคำ +15 วิญญาณแรกเริ่ม +20 เทพแปลงกาย +25 หลอมแต่ละชั้นแกร่งขึ้น 10%',
  'แต่ละช่องใช้วัตถุดิบหลอมคนละอย่าง อาวุธ ศิลาหลอมศาสตรา เกราะ เกล็ดเหล็กหลอมเกราะ หมวก ผลึกหลอมมงกุฎ รองเท้า ขนวิหคหลอมรองเท้า เข็มขัด เอ็นอสูรหลอมเข็มขัด กำไล หยกหลอมกำไล แหวน ผลึกดาราหลอมแหวน สร้อยคอ ไข่มุกหลอมสร้อยคอ ต้องขั้นเดียวกับของ จำนวนเพิ่มตามชั้น ชั้นที่ 5 10 15 20 25 ใช้แก่นหลอมสวรรค์เพิ่ม และค่าหลอม เวลาหลอมสุ่ม 2.5 ถึง 6 วินาทีพร้อมเสียงค้อนตีทั่ง หลอมถึง +3 สำเร็จแน่นอน จากนั้นยิ่งสูงยิ่งยาก +10 ราว 35% +25 ราว 4% ล้มเหลววัตถุดิบหายแต่ระดับไม่ลด',
  'ยันต์ฟ้าประทานโชคเพิ่มโอกาสหลอมสำเร็จ 15% หีบสมบัติลับตกจากบอสและอสูร เปิดแล้วสุ่มรางวัล วงล้อโชคชะตาที่กระดานภารกิจค่าหัวหมุนฟรีวันละครั้ง',
  'ศิลาหลอม: อสูรธรรมดามีโอกาสตก บอสตกแน่นอนพร้อมโอกาสได้แก่นหลอมสวรรค์ ส่งภารกิจค่าหัวก็ได้ หรือซื้อจากช่างหลอม',
  'อาวุธและเกราะขั้นเทพแปลงกาย 6 ชิ้นใหม่ ที่หอเครื่องประดับหมื่นสมบัติ',
  'กระดานภารกิจค่าหัว: ภารกิจใหม่ทุกวัน ล่าอสูร ปราบบอส ส่งวัตถุดิบ สำรวจจุดสำคัญ นั่งสมาธิ หลอมอุปกรณ์ รับได้พร้อมกัน 6 ภารกิจ']})}catch(e){}
 /* ----- รอบที่ 24: บอกทางไปทำภารกิจ ----- */
 function wayTxt(q,setG){const z=q.z&&Z.find(a=>a.id===q.z),here=zoneAt(S.x,S.y),inZ=!!(z&&here&&here.id===z.id);
  if(q.ty==='med')return 'นั่งสมาธิที่ไหนก็ได้ กด Z นับเวลาเฉพาะตอนนั่งสมาธิ';if(q.ty==='enh')return 'ไปที่ช่างหลอมศาสตราในหมู่บ้านหรือเมืองหลวง หรือห้องหลอมศาสตราในเรือเหาะ หลอมสำเร็จครบแล้วภารกิจเสร็จ';
  if(!z)return '';const zt='เขต '+z.n+' (เข้าได้ตั้งแต่'+realmName(z.min||0)+')';
  if(q.ty==='go'){if(inZ){if(setG){goal={x:q.x,y:q.y,n:'จุดสำรวจภารกิจ '+q.k,z:z.id};GQ[q.id]=dayKey()}return 'จุดสำรวจ '+q.k+' '+rel(q.x-S.x,q.y-S.y)+(setG?hintS('bqgo','กด Shift N เดินไป',''):'')}
   return 'จุดสำรวจ '+q.k+' อยู่ใน'+zt+' ไปที่เขตนั้นก่อน'}
  const mk=q.ty==='give'?'อสูรในเขตนั้น':MD[q.k]?MD[q.k].n:'อสูร';return (q.ty==='give'?'เก็บ'+shortN(q.k)+'จาก'+mk:(q.ty==='boss'?'ปราบ':'ล่า')+mk)+' ที่'+(inZ?'เขตนี้':zt)+(q.ty==='give'?' แล้วนำมาส่งที่กระดาน':'')}
 const GQ={};let lastZ='';
 setInterval(()=>{try{if(mode!=='play'||!S.bq||!Array.isArray(S.bq.L))return;const z=zoneAt(S.x,S.y);if(!z){lastZ='';return}if(z.id===lastZ)return;lastZ=z.id;
  const L=S.bq.L.filter(q=>q.acc&&!q.got&&q.p<q.n&&q.z===z.id);if(!L.length)return;const g=L.find(q=>q.ty==='go');
  setTimeout(()=>{try{if(g&&!goal){say('ภารกิจค่าหัว: '+wayTxt(g,1))}else say('ภารกิจค่าหัวในเขตนี้ '+L.map(q=>tTxt(q,1)).join(' / ')+(g?' '+wayTxt(g,0):''))}catch(e){}},150)}catch(e){}},300);
 CHK.push(()=>{const o=[];try{const B=BQ.get();B.L.forEach(q=>{if(q.got)return;if(!zOk(q))o.push('ภารกิจค่าหัว: '+tTxt(q,1)+' อยู่ในเขตที่ยังเข้าไม่ได้');
   if((q.ty==='kill'||q.ty==='boss')&&!MS.some(m=>m.z===q.z&&m.k===q.k))o.push('ภารกิจค่าหัว: ไม่มี'+(MD[q.k]?MD[q.k].n:q.k)+'ในเขต '+q.z);
   if(q.ty==='go'){const w=W.find(w=>w.n===q.k&&w.z===q.z),zz=zoneAt(q.x,q.y);if((!w&&!/\(ปิดรับแขก\)$/.test(q.k))||!zz||zz.id!==q.z)o.push('ภารกิจค่าหัว: จุดสำรวจ '+q.k+' ไม่อยู่ในเขต')}
   if(q.ty==='give'&&!I[q.k])o.push('ภารกิจค่าหัว: ของ '+q.k+' ไม่มีในเกม')})}catch(e){o.push('ภารกิจค่าหัว: '+e.message)}return o});
 window.__BQ=BQ;window.__BQW=wayTxt;window.__LOC=locXY;
})()}catch(e){console.error('R22',e);try{bugLog('รอบที่ 22','ระบบอุปกรณ์และภารกิจไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001600]

//#region [game 001660] รอบที่ 26 (11 พ.ย. 2569): สูตรสร้างอาวุธและเกราะขั้นวิญญาณแรกเริ่มกับเทพแปลงกาย ใช้ว…

/* ===== รอบที่ 26 (11 พ.ย. 2569): สูตรสร้างอาวุธและเกราะขั้นวิญญาณแรกเริ่มกับเทพแปลงกาย ใช้วัตถุดิบจากอสูรขั้นนั้น ===== */
try{(()=>{
 const NEW=[['wpn_n1',{leo_scale:15,gold_ore:12}],['wpn_n2',{wolf_fur:15,gold_ore:15,king_fang:3}],['wpn_n3',{phx_feather:15,phx_down:10,king_core:2}],['wpn_n4',{lion_core:2,lion_ember:2,king_blood:1,gold_ore:20}],
  ['wpn_d1',{m_blackiron:15,bear_crystal:10,snake_fang:5}],['wpn_d2',{snake_fang:15,m_blackiron:15,bsnake_pearl:1}],['wpn_d3',{m_voidink:2,lion_core:3,king_core:2,m_blackiron:20}]];
 const NEWA=[['arm_n1',{wolf_fur:12,leo_scale:10}],['arm_n2',{phx_down:12,gold_ore:12}],['arm_n3',{king_blood:2,wolf_fur:15,phx_feather:10}],['arm_n4',{lion_ember:2,king_core:1,phx_down:15}],
  ['arm_d1',{bear_crystal:15,m_blackiron:10,venom:10}],['arm_d2',{snake_fang:12,snake_gall:2,bear_crystal:12}],['arm_d3',{m_voidink:2,king_core:3,bsnake_pearl:1,m_blackiron:20}]];
 const ok=([o,m])=>I[o]&&Object.keys(m).every(k=>I[k]);
 const put=(key,L)=>{const R=RECIPES[key];if(!Array.isArray(R))return;L.filter(ok).forEach(([o,m])=>{if(!R.some(r=>r.o===o))R.push({o,m})})};
 put('forge',NEW);put('royalarm',NEWA);if(RECIPES.tailorc!==RECIPES.royalarm)put('tailorc',NEWA);
 RECIPES.shipforge=RECIPES.forge.concat(RECIPES.royalarm);
 CHK.push(()=>{const o=[];NEW.concat(NEWA).forEach(([id,m])=>{if(!ok([id,m]))o.push('สูตรรอบ 26: '+id+' วัตถุดิบไม่มีในเกม');else if(!RECIPES.shipforge.some(r=>r.o===id))o.push('สูตรรอบ 26: '+id+' ไม่อยู่ในรายการสร้าง')});
  ['wpn_d3','arm_d3'].forEach(id=>{if(!(eStat(id,'atk',25)>0||eStat(id,'def',25)>0))o.push('หลอมยกระดับ: '+id+' คำนวณค่าพลังผิด')});return o});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-11',c:[C_SYS],h:'สร้างอาวุธและเกราะเทพแปลงกายได้ และแก้หลอมยกระดับที่ค่าพลังเพิ่มน้อยเกินไป',t:'สมาคมนักหลอมอาวุธและร้านชุดเกราะหลวงสร้างของขั้นวิญญาณแรกเริ่มและเทพแปลงกายได้ หลอมยกระดับทุกชั้นเห็นค่าพลังเพิ่มชัดเจน',x:[
  'สมาคมนักหลอมอาวุธ: เพิ่มสูตรอาวุธขั้นวิญญาณแรกเริ่ม 4 อย่าง และอาวุธเทพแปลงกาย 3 อย่าง กระบี่เทพแปลงกายตัดภพ ทวนเทพอสนีผ่าฟ้า กระบี่เทพจักรวาลไร้ขอบ',
  'ร้านชุดเกราะหลวง: เพิ่มสูตรเกราะขั้นวิญญาณแรกเริ่ม 4 อย่าง และเกราะเทพแปลงกาย 3 อย่าง วัตถุดิบมาจากอสูรและบอสขั้นนั้น',
  'ห้องหลอมศาสตราในเรือเหาะระดับสูงสุด สร้างได้ทั้งอาวุธและเกราะ',
  'แก้บั๊ก: หลอมยกระดับเกราะหรืออาวุธเกรดต่ำแล้วค่าพลังแทบไม่ขึ้น เพราะเพิ่มแค่ 10% ของค่าเดิม เช่น เกราะป้องกัน 6 หลอมแล้วได้แค่ 0.6 ตอนนี้ทุกชั้นได้อย่างน้อยค่าขั้นต่ำตามขั้นใหญ่ของของ',
  'เมนูอุปกรณ์ (C) เมนูหลอม และข้อความหลอมสำเร็จ บอกค่าพลังจริงของชิ้นนั้นก่อนและหลังหลอม',
  'ทัณฑ์สายฟ้าตรวจอาวุธและเกราะด้วยค่าหลังหลอม หลอมของให้แกร่งขึ้นช่วยให้ผ่านเกณฑ์ได้']})}catch(e){}
})()}catch(e){console.error('R26',e);try{bugLog('รอบที่ 26','สูตรใหม่ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001660]

//#region [game 001750] รอบที่ 38: หินเคลื่อนย้ายความเข้ม ย้ายระดับหลอมจากอุปกรณ์ชิ้นเก่าไปชิ้นใหม่ที่เป็นช่…
try{(()=>{/* รอบที่ 38: หินเคลื่อนย้ายความเข้ม ย้ายระดับหลอมจากอุปกรณ์ชิ้นเก่าไปชิ้นใหม่ที่เป็นช่องเดียวกัน แล้วหลอมต่อได้เลย */
 const XID='xfer22',XP=1000000;I[XID]={n:'หินเคลื่อนย้ายความเข้ม',u:'m',p:XP};LV[XID]=0;IDESC[XID]='ใช้ที่ช่างหลอมศาสตรา ย้ายระดับหลอมจากอุปกรณ์ชิ้นเก่าไปชิ้นใหม่ที่เป็นช่องเดียวกัน ใช้ครั้งละ 1 ก้อน ซื้อจากช่างหลอมศาสตรา หรือได้จากบอส';
 const SLN={wpn:'อาวุธ',arm:'เกราะ'};Object.keys(ACSL).forEach(k=>SLN[k]=ACSL[k]);
 const cnt=id=>{const a=S.inv.find(q=>q.id===id);return a?a.q:0};
 const own=id=>cnt(id)>0||S.wpn===id||S.arm===id||(S.acc&&Object.keys(S.acc).some(k=>S.acc[k]===id));
 const snd=(k,g,at)=>{try{snd18(k,g,at)}catch(e){}};
 function buy(n){ask('ซื้อหินเคลื่อนย้ายความเข้มกี่ก้อน ก้อนละ '+priceTxt(XP)+' พิมพ์จำนวนเท่าไรก็ได้',v=>{const q=Math.floor(numIn(v));mode='play';if(!(q>=1&&q<=1e9))return say('ยกเลิก');const tot=XP*q*100;
   if(!((Number(S.gold)||0)>=tot))return say('หินวิญญาณไม่พอ ต้องใช้ '+priceTxt(XP*q));mny('xfer,'+q,()=>{S.gold-=tot;add(XID,q)});try{sfx('pick')}catch(e){}try{save()}catch(e){}say('ซื้อหินเคลื่อนย้ายความเข้ม '+q+' ก้อน จ่าย '+priceTxt(XP*q)+' มี '+cnt(XID)+' ก้อน')})}
 function xfer(n){if(cnt(XID)<1&&!(window.__PRMX&&window.__PRMX()))return say('ต้องมีหินเคลื่อนย้ายความเข้ม 1 ก้อน ซื้อก้อนละ '+priceTxt(XP));
  const src=Object.keys(S.enh||{}).filter(id=>I[id]&&enh(id)>0&&own(id)&&slotOfId(id));
  if(!src.length){mode='play';mn=null;return say('ไม่มีอุปกรณ์ที่หลอมแล้วให้ย้ายความเข้ม')}
  menu('เลือกอุปกรณ์ต้นทาง ที่จะย้ายความเข้มออก',src.map(id=>({t:SLN[slotOfId(id)]+' '+shortN(id)+' +'+enh(id),id})),{ent:x=>{const a=x.id,sl=slotOfId(a),la=enh(a);
   const ids=[S.wpn,S.arm].concat(S.acc?Object.keys(S.acc).map(k=>S.acc[k]):[]).concat(S.inv.map(q=>q.id)).filter((id,i,A)=>id&&I[id]&&A.indexOf(id)===i&&id!==a&&slotOfId(id)===sl&&enh(id)<la);
   if(!ids.length){mode='play';mn=null;return say('ไม่มี'+SLN[sl]+'ชิ้นอื่นที่หลอมต่ำกว่า +'+la)}
   menu('ย้ายความเข้ม +'+la+' จาก '+shortN(a)+' ไปชิ้นไหน',ids.map(id=>{const nl=Math.min(la,ecap(id));return{t:shortN(id)+' ตอนนี้ +'+enh(id)+' ย้ายแล้วเป็น +'+nl+' (หลอมได้ถึง +'+ecap(id)+')'+(nl<la?' ส่วนเกิน '+(la-nl)+' ชั้นหายไป':''),id}}),{ent:y=>{const t=y.id,nl=Math.min(la,ecap(t));mode='play';mn=null;
    const fr128=!!(window.__PRMX&&window.__PRMX(t));if(enh(a)!==la||!own(a)||!own(t)||(!fr128&&cnt(XID)<1))return say(!fr128&&cnt(XID)<1?'ต้องใช้หินเคลื่อนย้ายความเข้ม 1 ก้อน':'ข้อมูลเปลี่ยนไป ยกเลิกการย้าย');
    if(!fr128&&remN(XID,1,'xfu')<1)return say('ไม่มีหินเคลื่อนย้ายความเข้ม');S.enh[t]=nl;delete S.enh[a];window.__XFERT=Date.now();/* รอบที่ 55: ย้ายทุกอย่างของชิ้นนั้น ระดับจารึกอักขระย้ายไปด้วย */try{const IN=S.ins;if(IN&&typeof IN==='object'&&(+IN[a]||0)>0){const cp=5+etier(t);IN[t]=Math.max(Math.min(Math.floor(+IN[a]),cp),Math.floor(+IN[t]||0));delete IN[a]}}catch(e){}try{save()}catch(e){}
    snd('anvil',.7);snd('buff',.6,.35);snd('levelup',.6,.8);try{mp18('capdone')}catch(e){}
    say('ย้ายสำเร็จ '+shortN(t)+' เป็น +'+nl+(S.ins&&S.ins[t]?' อักขระชั้น '+S.ins[t]:'')+' '+shortN(a)+' กลับเป็น +0 โจมตีรวม '+atk().toLocaleString('en-US')+' ป้องกันรวม '+dfN(defn()))}})}})}
 /* ร้านรับซื้อคืน (รีไซเคิล): ขายของทุกอย่างในกระเป๋าที่มีราคา ได้ครึ่งหนึ่งของราคาซื้อ */
 function recy(n){const L=S.inv.filter(a=>a&&I[a.id]&&I[a.id].p>0&&a.q>0).map(a=>({t:I[a.id].n+(enh(a.id)>0?' +'+enh(a.id):'')+' มี '+a.q+' ชิ้น รับซื้อชิ้นละ '+priceTxt(Math.floor(I[a.id].p*.5)),id:a.id}));
  if(!L.length){mode='play';mn=null;return say('ไม่มีของในกระเป๋าที่ร้านรับซื้อได้ ของที่สวมอยู่ต้องถอดก่อน')}
  menu('รับซื้อคืน ได้ครึ่งราคา มี '+wallet9(),L,{ent:y=>{const id=y.id,h=cnt(id);ask('ขาย '+shortN(id)+' กี่ชิ้น มี '+h+' ชิ้น พิมพ์จำนวน',v=>{const q=Math.floor(+v);if(!(q>=1&&q<=cnt(id))){mode='play';return say('ยกเลิก หรือมีไม่พอ')}
    let got=0,tot=0;mny(()=>'recy,'+id+','+got,()=>{got=remN(id,q);tot=Math.floor(I[id].p*.5)*got;S.gold+=tot*100});if(got<1){mode='play';return say('ขายไม่สำเร็จ')}if(cnt(id)<1&&!own(id)&&S.enh)delete S.enh[id];try{sfx('buy')}catch(e){}try{save()}catch(e){}
    say('ขาย '+shortN(id)+' '+got+' ชิ้น ได้ '+priceTxt(tot));recy(n)})}})}
 const _t=A.talk;A.talk=function(){const r=_t.apply(this,arguments);try{const n=npcNear();if(n&&(n.npc==='forge22'||n.npc==='forge22v')&&mode==='menu'&&mn&&Array.isArray(mn.items)&&!mn.items.some(x=>x&&x._xf)){const oe=mn.ent;
   mn.items.push({t:'ย้ายความเข้ม ย้ายระดับหลอมจากชิ้นเก่าไปชิ้นใหม่ (ใช้หินเคลื่อนย้ายความเข้ม 1 ก้อน มี '+cnt(XID)+' ก้อน)',_xf:1},{t:'ซื้อหินเคลื่อนย้ายความเข้ม ก้อนละ '+priceTxt(XP),_xf:2},{t:'ขายคืนของที่ไม่ใช้ ร้านรับซื้อทุกอย่างในกระเป๋า ได้ครึ่งราคา',_xf:3});
   mn.ent=function(x){if(x&&x._xf===1)return xfer(n);if(x&&x._xf===2)return buy(n);if(x&&x._xf===3)return recy(n);return oe.apply(this,arguments)}}}catch(e){}return r};
 const dx342=m=>{try{if(m&&m.sd!==1&&BOSSES.includes(m.k)&&(m.R?m.R.x:Math.random()<.2)){add(XID,1,'kbx,'+m.k);say('ได้รับ หินเคลื่อนย้ายความเข้ม 1 ก้อน')}}catch(e){}};KILLH.push(dx342);HOOK.dropH=(HOOK.dropH||[]).concat(dx342);
 CHK.push(()=>{const o=[];if(!I[XID]||!IDESC[XID])o.push('หินเคลื่อนย้ายความเข้ม: ข้อมูลของหาย');return o});
 window.__XFER={xfer,buy,recy};
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-11',c:[C_ITEM],h:'หินเคลื่อนย้ายความเข้ม ย้ายระดับหลอมไปอุปกรณ์ชิ้นใหม่ได้',t:'เปลี่ยนชุดใหม่ไม่ต้องหลอมใหม่ตั้งแต่ต้น',x:[
  'ไปหาช่างหลอมศาสตราที่หมู่บ้านหรือเมืองหลวง กด Enter คุย เลือกย้ายความเข้ม เลือกชิ้นเก่า แล้วเลือกชิ้นใหม่ที่เป็นช่องเดียวกัน เช่น เกราะไปเกราะ แหวนไปแหวน',
  'ระดับหลอมทั้งหมดย้ายไปชิ้นใหม่ ชิ้นเก่ากลับเป็น +0 แล้วหลอมชิ้นใหม่ต่อจากระดับนั้นได้เลย ชิ้นปลายทางอยู่ในกระเป๋าหรือสวมอยู่ก็ได้',
  'ใช้หินเคลื่อนย้ายความเข้มครั้งละ 1 ก้อน ซื้อจากช่างหลอมศาสตรา ก้อนละ 1 ล้านหินต่ำ หรือได้จากบอส โอกาส 20 เปอร์เซ็นต์','ร้านรับซื้อคืน: คุยกับช่างหลอมศาสตรา เลือกขายคืนของที่ไม่ใช้ ขายได้ทุกอย่างในกระเป๋าที่มีราคา ทั้งอุปกรณ์ วัตถุดิบ ศิลาหลอม และโอสถ ได้ครึ่งหนึ่งของราคาซื้อ ของที่สวมอยู่ต้องถอดก่อน']})}catch(e){}
})()}catch(e){console.error('R38',e)}

//#endregion [game 001750]

//#region [game 002050] รอบ 121: ตัวตรวจสวมอุปกรณ์ตลอดเวลา ทุกครั้งที่สวมอาวุธ เกราะ หรือเครื่องประดับ ถ้าขอ…



/* รอบ 121: ตัวตรวจสวมอุปกรณ์ตลอดเวลา ทุกครั้งที่สวมอาวุธ เกราะ หรือเครื่องประดับ ถ้าของใหม่ค่าสูงกว่าของเดิมแต่พลังโจมตีรวมหรือป้องกันรวมไม่ขึ้น จด bugLog และขึ้นในตัวตรวจ (รายงานรายเครื่องส่งให้เอง)
   ทดสอบอุปกรณ์ทุกชิ้น 508 ชิ้นแล้วค่าขึ้นทุกชิ้น ตัวตรวจนี้ไว้จับกรณีที่เกิดเฉพาะบางคน */
try{(()=>{const EQ121={n:0,bad:0,last:'',lastT:0};window.__EQ121=EQ121;let dep=0;
 const cur=d=>d.u==='eq'?S.wpn:d.u==='arm'?S.arm:(S.acc&&typeof S.acc==='object'?S.acc[d.slot]:null);
 const F121=v=>Math.round(v).toLocaleString('en-US'),pw0=()=>({a:atk(),d:defn(),p:POW123(atk(),defn(),mhp0(),mqi(),S.step)});
 const dl=P0=>{const P1=pw0(),f=(n,a,b,g)=>{const t=g||F121;return n+' '+t(a)+(b===a?' เท่าเดิม':' เป็น '+t(b)+(b>a?' เพิ่ม ':' ลด ')+t(Math.abs(b-a)))};const rc=d=>Math.round(1000*PW304.thr(d,S.step))/10;/* รอบ 320 (B320-01): ส่วนที่โดนใช้สูตรกลาง เดิมบอกตามสูตรเก่า 100/(100+ป้องกัน) ที่เลิกใช้ตั้งแต่รอบ 304 */return [f('โจมตีรวม',P0.a,P1.a),f('ป้องกันรวม',P0.d,P1.d,v=>dfN(v)),f('พลังรวม',P0.p,P1.p)].join(' ')+(rc(P1.d)!==rc(P0.d)?' โดนคนขั้นเดียวกันตี เข้า '+rc(P0.d)+' เป็น '+rc(P1.d)+' ส่วนร้อย':'')};window.__EQP121=pw0;window.__EQD121=dl;
 const st=(id,k)=>{try{return id&&I[id]&&I[id][k]?Math.round(eStat(id,k)*(k==='atk'?hvMulOf(id):1)):0}catch(e){return 0}};/* รอบ 168: นับตัวคูณอาวุธหนัก เดิมเทียบค่าดิบ เปลี่ยนจากอาวุธหนักเป็นอาวุธเบาที่ค่าดิบสูงกว่าเล็กน้อย จดบั๊กปลอม */
 const chk=(id,f,self,args)=>{const d=I[id];if(dep||!d||!['eq','arm','acc'].includes(d.u))return f.apply(self,args);dep++;let r;
  try{const P0=pw0(),old=cur(d),a0=atk(),d0=defn(),ga=st(id,'atk')-st(old,'atk'),gd=st(id,'def')-st(old,'def');r=f.apply(self,args);
   try{if(cur(d)===id&&old!==id){EQ121.n++;const a1=atk(),d1=defn();try{const P1=pw0(),xm=(typeof XF167==='object'&&XF167.msg)||'';const why=(P1.p<P0.p&&!xm&&old&&enh(old)>enh(id))?' ชิ้นเดิมหลอมไว้ +'+enh(old)+' ชิ้นนี้ +'+enh(id):'';say('สวม'+d.n+(enh(id)?' +'+enh(id):'')+' แล้ว'+xm+' '+dl(P0)+why);if(typeof XF167==='object')XF167.msg=''}catch(e){}if((ga>0&&!(a1>a0))||(gd>0&&!(d1>d0))){EQ121.bad++;EQ121.last=d.n+' โจมตีรวม '+a0+' เป็น '+a1+' ป้องกันรวม '+d0+' เป็น '+d1;EQ121.lastT=Date.now();bugLog('สวมอุปกรณ์','ค่าพลังไม่ขึ้น '+EQ121.last)}}}catch(e){}}
  finally{dep--}return r};
 const ou=useItem;useItem=function(id){return chk(id,ou,this,arguments)};const oa=equipAcc;equipAcc=function(id){return chk(id,oa,this,arguments)};
 CHK.push(()=>{const o=[];if(EQ121.bad&&Date.now()-EQ121.lastT<600000)o.push('สวมอุปกรณ์แล้วค่าพลังไม่ขึ้น: '+EQ121.last);return o});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if(useItem===ou||equipAcc===oa)is.push('ตัวตรวจสวมอุปกรณ์: ไม่ได้ห่อฟังก์ชันสวม')}catch(e){is.push('ตัวตรวจสวมอุปกรณ์พัง '+e.message)}});
})()}catch(e){console.error('R121eq',e)}

/* รอบ 122: ช่างหลอมทุกนครในดินแดนใจกลางสร้างอาวุธและชุดเกราะได้ทุกชั้น (เดิมสร้างได้แค่ 6 นครที่มีโรงหลอม นครละชั้นเดียว)
   ร้านของเลี้ยงสัตว์อสูรทุกนครในดินแดนใจกลาง (เดิมมีแค่หมู่บ้านกับเมืองหลวง) ขายโอสถเลี้ยงอสูรและแหวนเก็บอสูร ราคาเดียวกับทวีปรอบนอก */
try{(()=>{const E122={err:0,shop:0,city:0};window.__E122=E122;
 const nlCity=n=>{try{const z=n&&(n.z||((zoneAt(n.x,n.y)||{}).id));return /^nlc_/.test(String(z||''))}catch(e){return false}};
 const _t=A.talk;A.talk=function(){const r=_t.apply(this,arguments);try{const n=npcNear();if(n&&n.npc==='forge22'&&nlCity(n)&&mode==='menu'&&mn&&Array.isArray(mn.items)&&!mn.items.some(x=>x&&x._nl122!=null)){const oe=mn.ent;
   for(let k=0;k<=5;k++){const R9=RECIPES['nlforge'+k];if(R9&&R9.length)mn.items.push({t:'สร้างอาวุธและชุดเกราะดินแดนใจกลางชั้นที่ '+(k+1)+(k===5?' ขั้นหลอมความว่างเปล่า':'')+' '+R9.length+' สูตร',_nl122:k})}
   mn.ent=function(x){if(x&&x._nl122!=null)return craftMenu('nlforge'+x._nl122,n);return oe.apply(this,arguments)}}}catch(e){E122.err++}return r};
 try{['fur','hide','scale','ore'].forEach(k=>{if(I[k]&&typeof I[k].p!=='number'){const sp=(typeof SELLP==='object'&&SELLP&&SELLP[k]>0)?SELLP[k]:{fur:4,hide:30,scale:30,ore:60}[k];I[k].p=sp*2;(window.__PETMAT122=window.__PETMAT122||{})[k]=1}})}catch(e){E122.err++}/* ราคาซื้อ 2 เท่าของราคาขาย ขายคืนที่ช่างหลอมได้ครึ่งราคา เท่ากับราคาขายเดิมพอดี ไม่เกิดช่องทำเงิน ผู้พัฒนาสั่งให้มีร้านขายวัตถุดิบอัปสัตว์อสูร ของพวกนี้จึงซื้อได้ที่ร้านของเลี้ยงสัตว์อสูรเท่านั้น และยังตกจากอสูรเหมือนเดิม */
 const PL=['pet_pill','fur','hide','scale','ore','ring_beast','ring_beast2','ring_beast3','ring_beast4'].filter(id=>I[id]&&typeof I[id].p==='number');
 SHOP.nlpet122=PL.slice();SH9.nlpet122={tier:4,list:PL.slice(),lab:'ของเลี้ยงและอัปสัตว์อสูร'};
 NPC7.nls_nlpet122=n=>shop9(n,'nlpet122');NPCDO.nls_nlpet122='ขายโอสถเลี้ยงอสูร วัตถุดิบอัปสัตว์อสูร และแหวนเก็บอสูร (กด Enter คุย)';try{VD.npc_nls_nlpet122=.5}catch(e){}
 const cities=[...new Set(W.filter(w=>w.npc==='forge22'&&/^nlc_/.test(String(w.z||''))).map(w=>w.z))];
 cities.forEach(zid=>{E122.city++;if(W.some(w=>w.z===zid&&w.npc==='nls_nlpet122'))return;const f=W.find(w=>w.z===zid&&w.npc==='forge22');if(!f)return;const zn=(Z.find(q=>q.id===zid)||{}).n||'';
   const o={z:zid,n:'ร้านของเลี้ยงสัตว์อสูร'+zn+' (โอสถเลี้ยงอสูร วัตถุดิบอัป แหวนเก็บอสูร)',x:f.x+3,y:f.y+3,npc:'nls_nlpet122'};try{if(typeof pushNpc9==='function')pushNpc9(o);else W.push(o)}catch(e){W.push(o)}const q=zoneAt(o.x,o.y);if(!q||q.id!==zid){W.splice(W.indexOf(o),1);E122.err++}else E122.shop++});
 CHK.push(()=>{const o=[];try{if(E122.err>3)o.push('ร้านดินแดนใจกลางรอบ 122: ผิดพลาด '+E122.err+' ครั้ง')}catch(e){}return o});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if(PL.length<5)is.push('ร้านของเลี้ยงสัตว์อสูร: สินค้าไม่ครบ');if(E122.city&&E122.shop<E122.city&&W.filter(w=>w.npc==='nls_nlpet122').length<E122.city)is.push('ร้านของเลี้ยงสัตว์อสูร: วางได้ '+W.filter(w=>w.npc==='nls_nlpet122').length+' จาก '+E122.city+' นคร');
   W.filter(w=>w.npc==='nls_nlpet122').forEach(w=>{const q=zoneAt(w.x,w.y);if(!q||q.id!==w.z)is.push('ร้านของเลี้ยงสัตว์อสูร: หลุดเขต '+w.z)});for(let k=0;k<=5;k++)if(!(RECIPES['nlforge'+k]&&RECIPES['nlforge'+k].length))is.push('สูตรศาสตราดินแดนใจกลางชั้น '+(k+1)+' หาย');
   if(SHOP.nlpet122.length!==SH9.nlpet122.list.length)is.push('ร้านของเลี้ยงสัตว์อสูร: SHOP กับ SH9 ไม่ตรงกัน')}catch(e){is.push('รอบ 122 ร้าน: ตัวตรวจพัง '+e.message)}});
 const G122=()=>[{t:'ทีม: ทุกเครื่องประกาศว่าอยู่ทีมไหน หัวหน้าตรวจรายชื่อทุก 15 วินาที คนที่ไม่ได้อยู่ทีมแล้วถูกเอาชื่อออกเอง สมาชิกที่ทีมถูกยุบไปแล้วออกจากทีมเอง ทีมที่ยังเล่นด้วยกันไม่หมดอายุ'},
  {t:'ทีม: เพื่อนร่วมทีมตีกันไม่ได้ในโหมดทั้งหมดและโหมดทีม ส่วนโหมดสำนัก ทุกคนเป็นศัตรูรวมเพื่อนร่วมทีม (กด Shift F3 เลือกโหมด)'},
  {t:'เขตปลอดภัย: เหลือเฉพาะจุดเกิด จุดที่วงเวทย์ ประตู หรือเรือพามาถึง และหน้าประตูแผนที่อสูร ในรัศมี 9 ก้าว ในเมือง หมู่บ้าน และที่อื่นสู้กันได้ คนที่ไม่อยากสู้ กด Shift F3 เลือกโหมดสันติภาพ'},
  {t:'ข้อความบอกเหตุผลที่ตีผู้เล่นคนหนึ่งไม่ได้ พูดครั้งเดียวต่อคนต่อเหตุผลใน 2 นาที ไม่พูดซ้ำทุกครั้งที่ฟัน'},
  {t:'หมวดข้อความ ผู้คน: คำตอบของผู้คนในเกมเมื่อเจ้าพิมพ์แชท และบทสนทนาที่ผู้คนคุยกันเองในนครทุก 4 นาที แยกจากแชทโลกของผู้เล่นจริง กดจุดหรือจุลภาคเปลี่ยนหมวด แล้วกดวงเล็บเหลี่ยมเลื่อนอ่าน บทสนทนาที่คุยกันเองไม่อ่านออกเสียง'},
  {t:'ผู้คนคุยกันเฉพาะเรื่องที่เกิดขึ้นจริงกับเขา เช่น ทะลวงขั้นวันนี้ บาดเจ็บ ฝึกเสริมกาย ระดับหลอม สิ่งที่กำลังทำ และขั้นที่ตัน'},
  {t:'ผู้คนฝึกตัวเองจริง เก็บเงินจากงาน ซื้ออุปกรณ์ หลอม แล้วฝึกเสริมกายได้ถึง 40 ขั้น ขั้นละ 6 เปอร์เซ็นต์ทุกค่า ผู้นำของดินแดนฝึกมาแล้ว 30 ถึง 40 ขั้น ดูได้จากการคุยกับเขา'},
  {t:'ห้องหลอมศาสตราในบ้าน: คฤหาสน์สร้างอาวุธและชุดเกราะดินแดนใจกลางชั้น 1 ถึง 3 วังเซียนลอยฟ้าสร้างได้ครบ 6 ชั้นถึงขั้นหลอมความว่างเปล่า'},
  {t:'ช่างหลอมศาสตราทุกนครในดินแดนใจกลางสร้างอาวุธและชุดเกราะได้ทุกชั้น และทุกนครมีร้านของเลี้ยงสัตว์อสูร ขายโอสถเลี้ยงอสูร วัตถุดิบอัป และแหวนเก็บอสูร'},
  {t:'สวมหรือถอดอุปกรณ์ เกมบอกค่าก่อนและหลัง โจมตีรวม ป้องกันรวม พลังรวม และเปอร์เซ็นต์ความเสียหายที่ได้รับ พลังรวมนับเกราะตามส่วนที่กันความเสียหายได้ ใส่เกราะดีขึ้นพลังรวมขึ้นชัดเจน'}];
 try{GUIDE.r122=G122}catch(e){}
 try{window.__GOPEN.r122=()=>{try{menu('คู่มือของใหม่วันที่ 19 พฤศจิกายน',G122().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){E122.err++}}}catch(e){}
})()}catch(e){console.error('R122',e);try{bugLog('รอบ 122','ตั้งระบบไม่สำเร็จ '+e)}catch(x){}}

//#endregion [game 002050]

//#region [game 002140] รอบ 160 (22 พ.ย. 2569): ระดับของอุปกรณ์ 6 ระดับ (ผู้บงการสั่ง) ของในเกม: ทั่วไป ดี ห…
/* ===== รอบ 160 (22 พ.ย. 2569): ระดับของอุปกรณ์ 6 ระดับ (ผู้บงการสั่ง) =====
   ของในเกม: ทั่วไป ดี หายาก / ของร้านหยกเซียน: ยอดเยี่ยม สวรรค์ ตำนาน (คิดในระบบเติมเกมรอบ 126)
   วิธีคิดของในเกม: เทียบค่าพลังกับของที่ซื้อได้ในร้านค้าที่แรงที่สุดในช่องเดียวกันที่ขั้นนั้นใส่ได้ (ขั้นของชิ้นนั้นหรือต่ำกว่า)
     ไม่ถึง 1.15 เท่า = ทั่วไป (ของร้านค้าเองเป็นทั่วไปเสมอ) / 1.15 ถึง 1.6 เท่า = ดี / ตั้งแต่ 1.6 เท่า = หายาก / ช่องที่ไม่มีของร้านให้เทียบ = ดี
   ชื่อ: ใส่คำว่า ระดับX หลังชื่อ ก่อนวงเล็บค่าพลัง เช่น กระบี่เหล็กกล้า ระดับทั่วไป (ศาสตรา...) คำย่อชื่อ (shortN) จึงยังบอกระดับ ชื่อชนิดอาวุธไม่เปลี่ยน
   คิดครั้งเดียวตอนเริ่ม คิดใหม่เมื่อจำนวนของเปลี่ยน ตัวติดป้ายวิ่งทุก 5 วินาที แก้เฉพาะชื่อที่ป้ายหายหรือผิด (ชื่อที่ระบบอื่นเขียนใหม่) */
try{(()=>{
 const RKN=['','ทั่วไป','ดี','หายาก','ยอดเยี่ยม','สวรรค์','ตำนาน'],RX=/ ระดับ(?:ทั่วไป|ดี|หายาก|ยอดเยี่ยม|สวรรค์|ตำนาน)(?= \(|$)/g,GX=/เกรด(?:สูงสุด|สุดยอด|ต่ำ|กลาง|สูง)(?=\))/g;/* เกรดเดิมในวงเล็บชื่ออาวุธ (ต่ำ กลาง สูง สูงสุด สุดยอด) ซ้อนกับระดับใหม่และขัดกันได้ จึงเอาออกจากชื่อ เหลือชนิดศาสตรา เช่น (ศาสตราอาคม) */
 const GR=window.__GR160={rk:{},cnt:-1,n:0,fix:0,err:0,last:'',T1:1.15,T2:1.6};
 const er=(w,e)=>{GR.err++;GR.last=w+': '+String(e&&e.message||e).slice(0,80);try{bugLog('ระดับอุปกรณ์',GR.last)}catch(x){}};
 const isG=id=>{const d=I[id];return !!d&&(d.u==='eq'||d.u==='arm'||d.u==='acc')};
 const grp=d=>d.u==='acc'?'acc_'+String(d.slot||''):d.u,stv=d=>(+d.atk||0)+(+d.def||0),lvOf=id=>Math.max(0,Number(LV[id])||0);
 const PRM=()=>window.__PRM126||null;
 const shopIds=()=>{const o=new Set(),put=a=>{if(Array.isArray(a))a.forEach(id=>{if(typeof id==='string')o.add(id)})};try{Object.keys(SHOP).forEach(k=>put(SHOP[k]))}catch(e){}try{Object.keys(SH9).forEach(k=>put(SH9[k]&&SH9[k].list))}catch(e){}return o};
 const rankAll=()=>{try{const ids=Object.keys(I).filter(isG),sh=shopIds(),B={};
   ids.forEach(id=>{const d=I[id];if(d.prm||!sh.has(id))return;const g=grp(d);(B[g]=B[g]||[]).push([lvOf(id),stv(d)])});
   Object.keys(B).forEach(g=>{B[g].sort((a,b)=>a[0]-b[0]);let m=0;B[g].forEach(r=>{m=Math.max(m,r[1]);r[1]=m})});
   const base=(g,L)=>{const a=B[g];if(!a)return 0;let lo=0,hi=a.length-1,r=-1;while(lo<=hi){const mid=(lo+hi)>>1;if(a[mid][0]<=L){r=mid;lo=mid+1}else hi=mid-1}return r<0?0:a[r][1]};
   const rk={};ids.forEach(id=>{const d=I[id];if(d.prm){const P9=PRM(),t=P9&&P9.tierOf?P9.tierOf(id):0;rk[id]=t?3+t:4;return}
    const v=stv(d);if(sh.has(id)||!(v>0)){rk[id]=1;return}const b=base(grp(d),lvOf(id));if(!(b>0)){rk[id]=2;return}const r=v/b;rk[id]=r<GR.T1?1:r<GR.T2?2:3});
   GR.rk=rk;GR.n++;return rk}catch(e){er('คิดระดับ',e);return GR.rk}};
 const rankOf=id=>{if(!isG(id))return 0;if(!GR.rk[id])rankAll();return GR.rk[id]||0};
 const want=id=>{const d=I[id],k=rankOf(id);if(!k)return null;const n0=String(d.n||'').replace(RX,'').replace(GX,''),t=' ระดับ'+RKN[k],i=n0.indexOf(' (');return i>0?n0.slice(0,i)+t+n0.slice(i):n0+t};
 /* ติดป้าย: ของร้านหยกระบบเติมเกมเขียนชื่อพร้อมระดับเอง (คิดค่าพลังทุก 3 วินาที) ข้ามไป */
 /* รอบ 291 (B291-11): GR.wr = จำนวนป้ายที่พบว่าผิดทั้งที่ระดับเท่าเดิมและเคยติดครบแล้ว คือมีอะไรมาแก้ชื่อ (เรื่องซ่อมจริง) ส่วนป้ายที่เปลี่ยนตามระดับที่คิดใหม่เป็นงานปกติทุกครั้งที่เข้าเกมราว 142 ชิ้น f = คิดระดับใหม่ด้วย */
 const label=f=>{let n=0;try{const ids=Object.keys(I).filter(isG),sync=ids.length===GR.cnt&&GR.ln===GR.n,k0=GR.rk;if(!sync||f===1)rankAll();const same=sync&&(k0===GR.rk||ids.every(id=>k0[id]===GR.rk[id]));ids.forEach(id=>{const d=I[id];if(d.prm)return;const w=want(id);if(w&&d.n!==w){d.n=w;n++}});GR.cnt=ids.length/* จำนวนที่ติดป้ายครบแล้ว ตั้งที่นี่ที่เดียว: ตัวตรวจตอนเริ่มเรียก rankAll ก่อนถึงรอบติดป้าย ตัวตรวจเบื้องหลังจึงฟ้องปลอม 142 ชิ้น (B284-02) */;GR.ln=GR.n/* ป้ายตรงกับระดับที่คิดครั้งที่เท่าไร (B281-11) */;if(same)GR.wr=(GR.wr||0)+n}catch(e){er('ติดป้ายระดับ',e)}GR.fix+=n;return n};
 GR.rankOf=rankOf;GR.label=label;GR.rankAll=rankAll;GR.name=k=>RKN[k]||'';HOOK.grank=rankOf;window.__GRANK=id=>RKN[rankOf(id)]||'';
 label();setTimeout(()=>label(),0);setTimeout(()=>label(),3000);setInterval(()=>label(),5000);
 /* ตัวตรวจทุก 4 วินาที */
 CHK.push(()=>{const o=[];try{if(GR.err>3)o.push('ระดับอุปกรณ์: ผิดพลาด '+GR.err+' ครั้ง ล่าสุด '+GR.last);let bad=0,first='';const gids=Object.keys(I).filter(isG);if(gids.length!==GR.cnt||GR.ln!==GR.n)return o;/* รอบ 281 (B281-11): เพิ่งคิดระดับใหม่แต่ยังไม่ถึงรอบติดป้าย ไม่ใช่ป้ายผิด จำนวนของเท่าเดิมก็เกิดได้ (วัดจริง 142 ชิ้นเปลี่ยนระดับราว 5 วินาทีหลังเกมเริ่ม) ป้ายตามทันภายใน 5 วินาที *//* รอบ 168: ตารางของเพิ่งเปลี่ยน (ตอนเข้าเกมระบบอื่นเพิ่มของ) ป้ายระดับคิดใหม่ภายใน 5 วินาที ยังไม่ตัดสิน เดิมฟ้องปลอม 142 ชิ้นทุกครั้งที่เข้าเกม */gids.forEach(id=>{const d=I[id],m=String(d.n||'').match(RX)||[],k=GR.rk[id];if(!k)return;
    if(m.length!==1||m[0]!==' ระดับ'+RKN[k]){bad++;if(!first)first=id}});if(bad>5)o.push('ระดับอุปกรณ์: ชื่อไม่บอกระดับหรือระดับผิด '+bad+' ชิ้น เช่น '+first)}catch(e){o.push('ระดับอุปกรณ์ ตัวตรวจพัง '+e.message)}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{label(1);const w=(GR.wr||0)-(GR.wr0||0);if(w>0){GR.wr0=GR.wr;fx.push(['grank160','ติดป้ายระดับอุปกรณ์ใหม่ '+w+' ชิ้น'])}}catch(e){er('ตัวซ่อม',e)}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{const rk=rankAll(),c=[0,0,0,0,0,0,0];Object.keys(rk).forEach(id=>c[rk[id]]++);[1,2,3].forEach(k=>{if(!c[k])is.push('ระดับอุปกรณ์: ไม่มีของระดับ'+RKN[k]+' ในเกม')});[4,5,6].forEach(k=>{if(c[k]!==8)is.push('ระดับอุปกรณ์: ของร้านหยกระดับ'+RKN[k]+' มี '+c[k]+' ชิ้น ต้องมี 8')});
   const sh=shopIds();Object.keys(rk).forEach(id=>{if(sh.has(id)&&!I[id].prm&&rk[id]!==1)is.push('ระดับอุปกรณ์: ของร้านค้า '+id+' ไม่ใช่ระดับทั่วไป')});
   ['sw_iron','arm_hide'].forEach(id=>{if(I[id]&&!(window.__GRANK(id)))is.push('ระดับอุปกรณ์: '+id+' ไม่มีระดับ')})}catch(e){is.push('ระดับอุปกรณ์ ตัวตรวจตอนเริ่มพัง '+e.message)}});
 /* ข่าว คู่มือ */
 const GL=()=>[{t:'อุปกรณ์ทุกชิ้นมีระดับ บอกท้ายชื่อ ก่อนค่าพลังในวงเล็บ เช่น กระบี่เหล็กกล้า ระดับทั่วไป'},{t:'ของที่หาได้ในเกมมี 3 ระดับ ทั่วไป ดี หายาก คิดจากความแรงเทียบกับของที่ซื้อได้ในร้านค้าขั้นเดียวกัน ของร้านค้าคือทั่วไป แรงกว่าของร้านตั้งแต่ 15 ส่วนร้อยคือดี แรงกว่าตั้งแต่ 60 ส่วนร้อยคือหายาก ของที่ตีเอง ตัดเย็บเอง หีบ และสำนักจึงมักเป็นดีหรือหายาก'},{t:'ชื่ออาวุธเดิมที่เคยมีคำว่า เกรดต่ำ เกรดกลาง เกรดสูง เกรดสูงสุด และเกรดสุดยอด ในวงเล็บ เอาคำว่าเกรดออกแล้ว เหลือชนิดศาสตรา เช่น ศาสตราอาคม ใช้ระดับใหม่แทน จะได้ไม่ขัดกัน'},
  {t:'ของร้านหยกเซียนมี 3 ระดับ ยอดเยี่ยม สวรรค์ ตำนาน แต่ละระดับมีชุดเกราะ 7 ชิ้นและกระบี่ 1 เล่ม กด F7 เลือก ชุดเกราะและกระบี่ร้านหยก'},{t:'ยอดเยี่ยม ชุดเซียนนภาเก้าชั้น แรงกว่าชิ้นดีที่สุดที่หาได้ในขั้นของเจ้า 80% / สวรรค์ ชุดเทพสวรรค์ชั้นฟ้า แรงกว่า 150% / ตำนาน ชุดจักรพรรดิบรรพกาล แรงกว่า 250%'},
  {t:'ของร้านหยกทุกระดับแรงขึ้นเองทุกครั้งที่ทะลวงขั้น ใส่ได้ทุกคนทุกขั้น ไม่ต้องเปลี่ยนชุดเมื่อขึ้นขั้นใหม่ ขั้นพลังใหม่ที่เพิ่มในอนาคตมีของใหม่ ชุดก็ไล่ตามเอง ค่าที่หลอมไว้อยู่ครบ'},{t:'หลอมสำเร็จง่ายขึ้น ยอดเยี่ยม 10% สวรรค์ 15% ตำนาน 20% ย้ายความเข้มเข้าของร้านหยกไม่ต้องใช้หิน ของผูกกับบัญชี ขาย ทิ้ง ส่งต่อไม่ได้ หายแล้วเกมคืนให้เอง'},
  {t:'ราคา ยอดเยี่ยม ครบชุด 6,990 หยก แยกชิ้น 990 ถึง 1,990 กระบี่ 1,990 / สวรรค์ ครบชุด 12,990 หยก แยกชิ้น 1,790 ถึง 3,490 กระบี่ 3,490 / ตำนาน ครบชุด 19,990 หยก แยกชิ้น 2,790 ถึง 5,490 กระบี่ 5,490 ซื้อชุดครบถูกกว่าซื้อแยก'}];
 try{GUIDE.r160=GL}catch(e){}try{(window.__GOPEN=window.__GOPEN||{}).r160=()=>{try{menu('คู่มือระดับอุปกรณ์ และชุดเกราะกระบี่ร้านหยก 3 ระดับ รอบ 160',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}}}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-22',c:[C_SYS],gd:'r160',h:'อุปกรณ์มีระดับ ทั่วไป ดี หายาก ยอดเยี่ยม สวรรค์ ตำนาน ร้านหยกมีชุดเกราะและกระบี่ระดับสวรรค์และตำนาน รอบ 160',b:GL().map(x=>x.t)})}catch(e){}
})()}catch(e){console.error('R160',e);try{bugLog('รอบ 160','ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002140]

//#region [game 002180] รอบ 164 (23 พ.ย. 2569): วิญญาณอุปกรณ์ ส่วนปุ่ม ตัวตรวจ ตัวซ่อม คู่มือ ข่าว แกนกลาง (…

/* ===== รอบ 164 (23 พ.ย. 2569): วิญญาณอุปกรณ์ ส่วนปุ่ม ตัวตรวจ ตัวซ่อม คู่มือ ข่าว =====
   แกนกลาง (ข้อมูล สูตร ฝัง ถอด ล้าง ย่อย หลอมเศษ) อยู่ติดกับ gearAtk gearDef / เมนู C ช่างหลอมศาสตรา กระเป๋า ตัวรับปุ่มเมนู แก้ที่ต้นฉบับ */
try{(()=>{
 A.soul=function(){try{if(mode!=='play'&&mode!=='menu')return;const K=slSock(),n=Object.keys(K).filter(k=>K[k]).length;
  const it=[{t:'ดูวิญญาณในกระเป๋า '+slBag().length+' ดวง ลูกศรขวาดูค่า ลูกศรซ้ายล้าง Delete สลาย',a:'bag'}].concat(slK().map(k=>{const id=slId(k),o=K[k];return{t:slN(k)+': '+(id?shortN(id):'ไม่ได้สวม')+(o?' วิญญาณ '+slLine(o).replace(/^วิญญาณ/,'')+(id?'':' ยังไม่ทำงาน'):' ยังไม่ฝังวิญญาณ')+' กด Enter ฝังหรือถอด',k}}));
  it.push({t:'หลอมเศษหินล้างวิญญาณ '+SLEX+' ก้อนเป็นหินล้าง 1 ก้อน มีเศษ '+slF(slCnt('slsh'))+' หินล้าง '+slF(slCnt('slst')),a:'ex'},{t:'ฟังวิธีใช้วิญญาณอุปกรณ์',a:'help'});
  menu('วิญญาณอุปกรณ์ ฝังอยู่ '+n+' จาก 8 ช่อง',it,{ent:x=>{if(!x)return;if(x.a==='help')return readL('วิธีใช้วิญญาณอุปกรณ์',SLHELP);if(x.a==='ex')return slExMenu();
    if(x.a==='bag'){const U=window.__BAGU;if(U&&typeof U.xCat==='function')return U.xCat(8);return invMenu()}/* รอบ 225: เปิดกระเป๋ากลางที่หมวดวิญญาณอุปกรณ์ */
    slSlotMenu(x.k,null,HOOK.unequip22)}})}catch(e){SLST.err++;SLST.last='เมนูรวม '+(e&&e.message);try{bugLog('วิญญาณอุปกรณ์',SLST.last)}catch(x){}}};
 if(KEYS['S+\\']&&KEYS['S+\\']!=='soul')bugLog('รอบ 164','ปุ่ม Shift \\ ชนกับ '+KEYS['S+\\']);KEYS['S+\\']='soul';
 MAIN.push(['วิญญาณอุปกรณ์ ฝัง ถอด ล้าง และหลอมเศษหิน (Shift \\)','S+Backslash']);
 try{const G=MOBG.find(x=>x[0]==='me');if(G&&Array.isArray(G[2])&&!G[2].includes('S+Backslash'))G[2].push('S+Backslash')}catch(e){}
 {const P=$('pad');if(P&&!P.querySelector('[data-code="S+Backslash"]')){const b=document.createElement('button');b.tabIndex=-1;b.dataset.code='S+Backslash';b.onmousedown=e=>e.preventDefault();b.textContent='วิญญาณอุปกรณ์';b.setAttribute('aria-label','ปุ่ม เมนูวิญญาณอุปกรณ์ ฝัง ถอด ล้าง และหลอมเศษหิน');b.onclick=()=>{if(mode==='input')return;handle({code:'Backslash',shiftKey:true});render()};P.appendChild(b)}}
 try{renderMob()}catch(e){}
 const bad164=()=>{const o=[];
  try{if(!I.slsh||I.slsh.u!=='slsh'||!I.slst||I.slst.u!=='slst')o.push('วิญญาณอุปกรณ์: ไม่มีเศษหินหรือหินล้างวิญญาณในตารางของ');
   if(KEYS['S+\\']!=='soul')o.push('วิญญาณอุปกรณ์: ปุ่ม Shift \\ ไม่ได้ผูก');if(!MAIN.some(m=>m[1]==='S+Backslash'))o.push('วิญญาณอุปกรณ์: ไม่มีในเมนูโทรศัพท์');const P=$('pad');if(P&&!P.querySelector('[data-code="S+Backslash"][aria-label]'))o.push('วิญญาณอุปกรณ์: ไม่มีในแผงปุ่มสัมผัส');
   if(!Array.isArray(S.souls)&&S.souls!=null)o.push('วิญญาณอุปกรณ์: ข้อมูลวิญญาณในกระเป๋าผิดรูป');if(S.sock!=null&&(typeof S.sock!=='object'||Array.isArray(S.sock)))o.push('วิญญาณอุปกรณ์: ข้อมูลวิญญาณที่ฝังผิดรูป');
   const bag=slBag(),K=slSock(),seen={};if(bag.length>SLMAX+8)o.push('วิญญาณอุปกรณ์: วิญญาณในกระเป๋าเกิน '+SLMAX+' ดวง');
   let bad=0,over=0,dup=0;slAll().forEach(x=>{const q=x.o;if(!slOk(q)){bad++;return}if(seen[q.u])dup++;seen[q.u]=1;const r=slRng(q.st,q.g);['a','d','h'].forEach(k=>{if(q[k]>r[k][1]*1.001+1)over++})});
   if(bad)o.push('วิญญาณอุปกรณ์: ข้อมูลวิญญาณเสีย '+bad+' ดวง');if(dup)o.push('วิญญาณอุปกรณ์: วิญญาณซ้ำ '+dup+' ดวง');if(over)o.push('วิญญาณอุปกรณ์: ค่าวิญญาณเกินเพดาน '+over+' ค่า');
   Object.keys(K).forEach(k=>{if(!slK().includes(k))o.push('วิญญาณอุปกรณ์: ช่องฝังไม่รู้จัก '+k)});
   const sa=slSum('a'),sd=slSum('d'),sh=slSum('h');if(![sa,sd,sh].every(Number.isFinite))o.push('วิญญาณอุปกรณ์: ผลรวมค่าวิญญาณไม่ใช่ตัวเลข');
   const ex=Math.round((R[S.step][1]+sh)*sectB('hp'));if(Math.abs(mhp0()-ex)>1||Math.abs(mhp()-ex*hpU())>hpU()+1)o.push('วิญญาณอุปกรณ์: เลือดสูงสุดไม่รวมเลือดของวิญญาณ');
   if(!Number.isFinite(POW123(atk(),defn(),mhp0(),mqi(),S.step)))o.push('วิญญาณอุปกรณ์: พลังรวมไม่ใช่ตัวเลข');
   if(SLST.err>5)o.push('วิญญาณอุปกรณ์: ผิดพลาด '+SLST.err+' ครั้ง ล่าสุด '+SLST.last)}catch(e){o.push('วิญญาณอุปกรณ์ ตัวตรวจพัง '+e.message)}
  return o};
 CHK.push(()=>{try{return bad164()}catch(e){return['วิญญาณอุปกรณ์ ตัวตรวจพัง '+e.message]}});
 /* ตัวซ่อม: ข้อมูลผิดรูปตั้งใหม่ ดวงที่เสียนำออก ค่าเกินช่วงบีบเข้าช่วง วิญญาณซ้ำเก็บดวงเดียว (ที่ฝังอยู่ก่อน) ช่องไม่รู้จักย้ายวิญญาณกลับกระเป๋า */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{let n=0;if(S.souls!=null&&!Array.isArray(S.souls)){S.souls=[];n++}if(S.sock!=null&&(typeof S.sock!=='object'||Array.isArray(S.sock))){S.sock={};n++}
   const K=slSock(),bag=slBag(),seen={};Object.keys(K).forEach(k=>{const q=K[k];if(!slK().includes(k)||!slOk(q)){delete K[k];n++;if(slOk(q))bag.push(q);return}seen[q.u]=1});
   for(let i=bag.length-1;i>=0;i--){const q=bag[i];if(!slOk(q)||seen[q.u]){bag.splice(i,1);n++;continue}seen[q.u]=1}
   slAll().forEach(x=>{const q=x.o,r=slRng(q.st,q.g);['a','d','h'].forEach(k=>{const v=Math.round(q[k]);const c=Math.max(r[k][0],Math.min(r[k][1],v));if(c!==q[k]){q[k]=c;n++}})});
   if(SLST.err>5)SLST.err=0;if(n){SLST.fix+=n;fx.push(['sl164','ข้อมูลวิญญาณอุปกรณ์ผิดปกติ ซ่อม '+n+' จุด']);try{bugLog('วิญญาณอุปกรณ์','ตัวซ่อมแก้ '+n+' จุด')}catch(e){}}}catch(e){SLST.err++}});
 /* ตัวตรวจตอนเริ่ม: สูตรช่วงค่า ระดับสูงกว่าต้องสูงกว่า ขั้นสูงกว่าต้องไม่ต่ำกว่า สุ่ม 300 ครั้งอยู่ในช่วง */
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{bad164().forEach(m=>is.push(m));
   for(let gr=1;gr<=6;gr++)for(let st=0;st<R.length;st++){const r=slRng(st,gr);['a','d','h'].forEach(k=>{if(!(r[k][0]>=1&&r[k][0]<=r[k][1]))is.push('วิญญาณอุปกรณ์: ช่วงค่า '+k+' ระดับ '+gr+' ขั้น '+st+' ผิด');if(st>0&&r[k][1]<slRng(st-1,gr)[k][1])is.push('วิญญาณอุปกรณ์: ค่าสูงสุด '+k+' ขั้น '+st+' ต่ำกว่าขั้นก่อน');if(gr>1&&r[k][1]<slRng(st,gr-1)[k][1])is.push('วิญญาณอุปกรณ์: ระดับ '+gr+' '+k+' ต่ำกว่าระดับก่อน')})}
   for(let i=0;i<300;i++){const q={u:'stest'+i,g:1+(i%6),st:i%R.length};slRoll(q);const r=slRng(q.st,q.g);if(!slOk(q)||['a','d','h'].some(k=>q[k]<r[k][0]||q[k]>r[k][1])){is.push('วิญญาณอุปกรณ์: สุ่มค่าออกนอกช่วง');break}}SLST.roll=Math.max(0,SLST.roll-300);
   if(typeof slSlotMenu!=='function'||typeof slDisMenu!=='function'||typeof slExMenu!=='function'||typeof HOOK.unequip22!=='function')is.push('วิญญาณอุปกรณ์: เมนูหาย')}catch(e){is.push('วิญญาณอุปกรณ์ ตัวตรวจตอนเริ่มพัง '+e.message)}});
 const GL=()=>{const r0=slRng(0,1),r20=slRng(20,3),r59=slRng(59,6);return [{t:'ของใหม่วันที่ 23 พฤศจิกายน รอบ 164 วิญญาณอุปกรณ์'},
  {t:'ย่อยอุปกรณ์ที่ไม่ใช้ที่ช่างหลอมศาสตรา เลือก ย่อยอุปกรณ์ที่ไม่ใช้ ได้วิญญาณอุปกรณ์ หรือได้เศษหินล้างวิญญาณ ของที่ย่อยหายถาวร ถามยืนยันก่อนทุกครั้ง ของร้านหยกย่อยไม่ได้ ชิ้นที่สวมอยู่ถอดก่อน'},
  {t:'โอกาสได้วิญญาณ ของระดับทั่วไปร้อยละ 10 ดีร้อยละ 22 หายากร้อยละ 40 ได้วิญญาณระดับเดียวกับของ และมีโอกาสได้สูงกว่าหนึ่งระดับร้อยละ 10 ต่อทอด ไปถึงยอดเยี่ยม สวรรค์ และตำนาน ไม่ได้วิญญาณได้เศษหิน ของระดับสูงและขั้นสูงได้เศษมากกว่า'},
  {t:'วิญญาณมีโจมตี ป้องกัน เลือด สุ่มแยกกันในช่วงต่ำสุดถึงสูงสุด ค่าสูงออกยากกว่าค่าต่ำ ช่วงขึ้นกับระดับวิญญาณและขั้นของอุปกรณ์ที่ย่อย เช่น ระดับทั่วไปของหลอมรวมลมปราณขั้น 1 โจมตี '+slF(r0.a[0])+' ถึง '+slF(r0.a[1])+' ป้องกัน '+dfN(r0.d[0],0)+' ถึง '+dfN(r0.d[1],0)+' เลือด '+slH(r0.h[0],0)+' ถึง '+slH(r0.h[1],0)+' ระดับหายากของแก่นทองคำขั้น 1 โจมตีสูงสุด '+slF(r20.a[1])+' ป้องกัน '+dfN(r20.d[1],20)+' เลือด '+slH(r20.h[1],20)+' ระดับตำนานของหลอมความว่างเปล่าขั้นสูงสุด โจมตีสูงสุด '+slF(r59.a[1])+' ป้องกัน '+dfN(r59.d[1],59)+' เลือด '+slH(r59.h[1],59)},
  {t:'ฝัง: กด C เลื่อนไปชิ้นที่สวมอยู่ กด Enter แล้วเลื่อนลงไปที่วิญญาณ ลูกศรขวาฟังค่าตอนนี้และช่วงต่ำสุดสูงสุด ลูกศรซ้ายล้างค่าใหม่ ใช้หินล้างวิญญาณ 1 ก้อน ถามยืนยันก่อน ล้างเสร็จกดขวาฟังค่าใหม่ได้ กด Enter ฝังเลย ฝังได้ชิ้นละ 1 ดวง 8 ชิ้น'},
  {t:'วิญญาณติดอยู่กับช่อง เปลี่ยนอาวุธหรือเกราะชิ้นใหม่ในช่องนั้น วิญญาณยังอยู่ ถอดของออกวิญญาณหยุดทำงานจนกว่าจะสวมใหม่ วิญญาณที่ฝังอยู่กด Enter ถอดคืนกระเป๋า ฝังดวงใหม่ทับ ดวงเดิมกลับเข้ากระเป๋า'},
  {t:'ค่าของวิญญาณรวมเข้าโจมตี ป้องกัน เลือดสูงสุด พลังรวมจึงขึ้นตาม ใครล้างได้ค่าสูง พลังรวมก็สูงขึ้น'},
  {t:'เศษหินล้างวิญญาณ '+SLEX+' ก้อน หลอมเป็นหินล้างวิญญาณ 1 ก้อน กด Enter ที่เศษในกระเป๋า ทำได้ทุกที่รวมในบ้าน หรือที่ช่างหลอมศาสตรา'},
  {t:'กระเป๋ามีหมวดวิญญาณอุปกรณ์ กด I แล้ว Tab ไปหมวดนั้น ลูกศรขวาดูค่า ลูกศรซ้ายล้าง Delete สลายวิญญาณที่ไม่ใช้ได้เศษหินคืน มีได้ '+SLMAX+' ดวง กด Shift \\ เปิดเมนูวิญญาณอุปกรณ์ บนโทรศัพท์อยู่หมวดตัวละคร กระเป๋า และฝึกตน'}]};
 try{GUIDE.r164=GL}catch(e){}try{(window.__GOPEN=window.__GOPEN||{}).r164=()=>{try{menu('คู่มือรอบ 164 วิญญาณอุปกรณ์',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}}}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-23',c:[C_SYS,C_ITEM],gd:'r164',h:'วิญญาณอุปกรณ์ ย่อยชุดที่ไม่ใช้ ฝังวิญญาณในชุด ล้างค่าด้วยหินล้างวิญญาณ พลังรวมขึ้นตาม รอบ 164',b:GL().map(x=>x.t)})}catch(e){}
 HOOK.sl164={SLST,slRng,slNew,slDisN,slExN,slEmbed,slOut,slDissolve,slSum,slFind,slAll,SLCH,SLUP};
})()}catch(e){console.error('R164',e);try{bugLog('รอบ 164','ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002180]

//#region [game 002210] รอบ 167 (23 พ.ย. 2569 ผู้บงการสั่ง): สวมชุดสูงกว่าแล้วพลังรวมลด / พลังรวมพองเกินจริง…



/* ===== รอบ 167 (23 พ.ย. 2569 ผู้บงการสั่ง): สวมชุดสูงกว่าแล้วพลังรวมลด / พลังรวมพองเกินจริง =====
   สาเหตุที่ 1: ค่าชิ้นร้านหยก = ชิ้นดีที่สุดของขั้นแบบยังไม่หลอม x 1.8 2.5 3.5 ชิ้นทั่วไปหลอม +25 ก็ได้ราว 3.5 เท่า ชิ้นตำนาน +0 จึงสูสีหรือต่ำกว่าชิ้นหายาก +25 สวมแล้วพลังรวมลด
     แก้ที่ต้นฉบับ: useItem (อาวุธ เกราะ) และ equipAcc เรียก eqXf167 ย้ายระดับหลอมจากชิ้นเดิมมาชิ้นร้านหยกเอง ไม่ใช้หิน (ชิ้นใหม่หลอมได้ถึง ไม่มีชั้นหาย) / ตัวบอกพลังตอนสวม (รอบ 121) บอกการย้าย และเหตุผลเมื่อพลังรวมลด
   สาเหตุที่ 2: POW123 รอบ 162 ส่วนของป้องกันขึ้นเป็นเส้นตรงไม่มีเพดาน ชุดตำนาน +25 พลังรวม 2.2 เท่าของสูตรเดิม แก้ที่ต้นฉบับ POW123 ส่วนที่เกินอ้างอิงใช้รากที่สอง
   บล็อกนี้: คู่มือ U ข่าว F5 ตัวตรวจ CHK ตัวตรวจตอนเริ่ม __R5DGH ตัวซ่อม __R5FXH */
try{(()=>{
 const F=v=>Math.round(+v||0).toLocaleString('en-US');
 const GL=()=>[{t:'ของใหม่วันที่ 23 พฤศจิกายน รอบ 167'},
  {t:'แก้แล้ว: สวมชุดร้านหยกแล้วพลังรวมลด เดิมชิ้นร้านหยกที่ยังไม่หลอมอ่อนกว่าชิ้นเดิมที่หลอมไว้สูง เพราะระดับหลอมค้างอยู่ที่ชิ้นเดิม'},
  {t:'ตอนนี้สวมชิ้นร้านหยกแทนชิ้นเดิมที่หลอมไว้สูงกว่า ระดับหลอมและอักขระที่จารึกย้ายมาให้เองทันที ไม่ใช้หิน ชิ้นเดิมกลับเป็น +0 (เหมือนเมนูย้ายความเข้มที่ช่างหลอมศาสตรา)'},
  {t:'ถ้าชิ้นใหม่หลอมได้ไม่ถึงระดับของชิ้นเดิม เกมไม่ย้ายให้ เพื่อไม่ให้ชั้นหลอมหาย บอกให้ย้ายเองที่ช่างหลอมศาสตรา เมนูย้ายความเข้ม'},
  {t:'ทุกครั้งที่สวมอุปกรณ์ เกมบอกโจมตีรวม ป้องกันรวม และพลังรวม ก่อนและหลัง ถ้าพลังรวมลดเพราะระดับหลอม เกมบอกเหตุผลและวิธีแก้'},
  {t:'พลังรวมไม่พองเกินจริงแล้ว ป้องกันที่เกินป้องกันอ้างอิงของขั้นขึ้นแบบรากที่สอง ป้องกัน 4 เท่าของอ้างอิง เลือดนับ 3 เท่า 9 เท่านับ 4 เท่า 16 เท่านับ 5 เท่า (รอบ 162 ขึ้นเป็นเส้นตรง 16 เท่านับ 17 เท่า)'},
  {t:'ตัวอย่างขั้นสูงสุด ไม่นับสำนัก วิญญาณ และพลังเสริมอื่น: ชุดดีที่สุดหลอมเต็ม สูงกว่าสูตรเดิมราว 1.2 เท่า ชุดตำนานหลอมเต็ม ราว 1.4 เท่า ไม่มีใครต่ำกว่าสูตรเดิม ชุดดีที่สุดของขั้นแบบยังไม่หลอมเท่าเดิม'},
  {t:'พลังรวมที่ผู้อื่นเห็น อันดับ F6 ปุ่ม L ปุ่ม C และการสู้ผู้เล่น ใช้สูตรเดียวกันทั้งหมด'},
  {t:'ประกาศ: ผู้พัฒนากำลังเร่งตรวจและแก้บั๊กทั่วทั้งเกมทีละระบบ จะพยายามแก้ให้ได้มากที่สุด พบสิ่งผิดปกติ เช่น ของหาย ค่าพลังแปลก เมนูค้าง เสียงหาย แจ้งผู้พัฒนาพร้อมบอกว่าทำอะไรอยู่ตอนนั้น'}];
 try{GUIDE.r167=GL}catch(e){}
 try{(window.__GOPEN=window.__GOPEN||{}).r167=()=>{try{menu('คู่มือรอบ 167 สวมชุดร้านหยกแล้วพลังรวมไม่ลด',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}}}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-23',c:[C_SYS,C_ITEM],gd:'r167',h:'แก้สวมชุดร้านหยกแล้วพลังรวมลด ระดับหลอมย้ายมาให้เอง และพลังรวมไม่พองเกินจริง รอบ 167',b:GL().map(x=>x.t)})}catch(e){}
 const TT='สวมชุดร้านหยกแล้วพลังรวมไม่ลด และพลังรวมไม่พองเกินจริง';
 const put=()=>{try{const G=window.__GDX;if(!Array.isArray(G)||G.some(x=>x&&x[0]===TT))return 0;const L=GL().map(x=>x.t).filter(t=>!/^ของใหม่วันที่/.test(t));G.unshift([TT,L]);return 1}catch(e){try{bugLog('รอบ 167','ใส่คู่มือไม่สำเร็จ '+e)}catch(x){}return 0}};
 put();setTimeout(put,3500);
 /* ตัวเฝ้าพลังรวมบนเครื่องผู้เล่นจริง (ผู้บงการแจ้ง: ย้ายความเข้มมาชุดตำนาน โจมตีและป้องกันขึ้น แต่พลังรวมลด ทดสอบในเครื่องทดสอบแล้วไม่เกิด จึงเฝ้าบนเครื่องจริง)
    ทุก 2 วินาที ถ้าโจมตี ป้องกัน เลือด ลมปราณ ไม่ลดเลย แต่พลังรวมลด = บั๊ก จดค่าทุกตัวและอุปกรณ์ที่สวมลงบันทึกบั๊ก (F8) และขึ้นในตัวตรวจ CHK 10 นาที */
 const PWM={n:0,bad:0,last:'',lastT:0,prev:null,f:()=>{const a=atk(),d=defn(),h=mhp0(),q=mqi();return [a,d,h,q,POW123(a,d,h,q,S.step)]}};window.__PWM167=PWM;
 const gearNow=()=>{try{return [S.wpn,S.arm].concat(ACSK.map(k=>accOf(k))).map(id=>id?id+'+'+enh(id):'-').join(',')}catch(e){return '?'}};
 setInterval(()=>{try{const v=PWM.f();if(!v.every(Number.isFinite))return;const p=PWM.prev;PWM.n++;
   if(p&&v[0]>=p[0]&&v[1]>=p[1]&&v[2]>=p[2]&&v[3]>=p[3]&&v[4]<p[4]-1){PWM.bad++;PWM.lastT=Date.now();PWM.last='โจมตี '+F(p[0])+' เป็น '+F(v[0])+' ป้องกัน '+F(p[1])+' เป็น '+F(v[1])+' เลือด '+F(p[2])+' เป็น '+F(v[2])+' แต่พลังรวม '+F(p[4])+' เป็น '+F(v[4])+' ขั้น '+S.step+' อุปกรณ์ '+gearNow();try{bugLog('พลังรวม','ค่าขึ้นแต่พลังรวมลด '+PWM.last,{p,v,st:S.step,g:gearNow()})}catch(e){}}
   PWM.prev=v}catch(e){}},2000);
 const old=(a,d,h,q)=>Math.round(a+d*2+(h/10)*(1+d/(100+d))+q/20);
 const bad167=()=>{const o=[];try{
   if(typeof eqXf167!=='function'||typeof XF167!=='object')return['รอบ 167: ไม่พบตัวย้ายระดับหลอมตอนสวม'];
   if(XF167.err>0)o.push('รอบ 167: ย้ายระดับหลอมตอนสวมผิดพลาด '+XF167.err+' ครั้ง');
   if(PWM.bad&&Date.now()-PWM.lastT<600000)o.push('พลังรวม: ค่าขึ้นแต่พลังรวมลด '+PWM.last);
   if(PWM.n>3&&!PWM.prev)o.push('รอบ 167: ตัวเฝ้าพลังรวมไม่ทำงาน');
   const st=Math.max(0,Math.min(R.length-1,S.step|0)),r=pw162Ref(st),h=R[st][1],aa=R[st][0],q=R[st][2];
   if(r>0){let prev=-1;[0,r*.5,r,r*2,r*4,r*9,r*16,r*40].forEach(d=>{const v=POW123(aa,d,h,q,st);if(!Number.isFinite(v)){o.push('รอบ 167: พลังรวมไม่ใช่ตัวเลข');return}
     if(v<prev)o.push('รอบ 167: พลังรวมลดลงเมื่อป้องกันเพิ่ม');prev=v;if(v<old(aa,d,h,q)-1)o.push('รอบ 167: พลังรวมต่ำกว่าสูตรเดิม');
     const x=d/(r+100),cap=Math.round(aa+d*2+(h/10)*(1+Math.max(d/(100+d),x<=1?x:Math.sqrt(x)))+q/20);if(v>cap+1)o.push('รอบ 167: พลังรวมพองเกินสูตรรากที่สอง')})}
   /* ไม่ตรวจหรือตัดระดับหลอมชิ้นร้านหยกเทียบเพดาน ตอนเพิ่งเข้าเกมเพดานของชิ้นร้านหยกยังเป็น +5 จนกว่าระบบร้านหยกคิดค่าเสร็จ enh() ตัดตอนอ่านอยู่แล้ว ห้ามเขียนทับ S.enh */
  }catch(e){o.push('รอบ 167 ตัวตรวจพัง '+e.message)}return o};
 CHK.push(()=>{try{return bad167()}catch(e){return['รอบ 167 ตัวตรวจพัง '+e.message]}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{bad167().forEach(m=>is.push(m));}catch(e){is.push('รอบ 167 ตัวตรวจตอนเริ่มพัง '+e.message)}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(typeof XF167==='object'){if(XF167.msg&&typeof XF167.msg!=='string')XF167.msg='';if(XF167.err>0){XF167.err=0;fx.push(['xf167','ล้างตัวนับผิดพลาดการย้ายระดับหลอมตอนสวม (บันทึกบั๊กเก็บไว้แล้ว)'])}}
   if(put())fx.push(['gd167','ใส่เรื่องรอบ 167 ในคู่มือละเอียดคืน'])}catch(e){}});
})()}catch(e){console.error('R167',e);try{bugLog('รอบ 167','ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002210]

//#region [game 002230] รอบ 170 (23 พ.ย. 2569 ผู้บงการแจ้ง): ย่อยชุดร้านหยกค้าง กำลังย่อยชิ้นก่อนหน้า / เศษห…
/* ===== รอบ 170 (23 พ.ย. 2569 ผู้บงการแจ้ง): ย่อยชุดร้านหยกค้าง กำลังย่อยชิ้นก่อนหน้า / เศษหินล้างวิญญาณได้มากขึ้น / ข่าว F5 คู่มือ U ประกาศ F4 ===== */
try{(()=>{
 const GL=()=>[{t:'ของใหม่วันที่ 23 พฤศจิกายน รอบ 170'},
  {t:'ย่อยชุดร้านหยกไม่ค้างแล้ว เดิมย่อยชิ้นแรกได้ ชิ้นต่อไปขึ้นว่ากำลังย่อยชิ้นก่อนหน้าอยู่ ย่อยต่อไม่ได้จนกว่าจะรีเฟรช เพราะรอเซิร์ฟเวอร์ไม่มีกำหนด'},
  {t:'ตอนนี้กด Enter ยืนยันย่อยแล้ว เกมบอกทันทีว่ากำลังย่อย รอเซิร์ฟเวอร์ยืนยัน ถ้าเกิน 20 วินาที เกมบอกว่าเซิร์ฟเวอร์ตอบช้า ชุดไม่หาย แล้วย่อยชิ้นอื่นต่อได้เลย'},
  {t:'ถ้าเซิร์ฟเวอร์บันทึกการย่อยทีหลัง เกมให้วิญญาณและเศษหินเองภายในราว 2 วินาทีที่ได้รับการยืนยัน ชิ้นที่เคยย่อยค้างก่อนรอบนี้ (ย่อยแล้วแต่ไม่ได้วิญญาณ) เกมคืนวิญญาณให้เองเมื่อออนไลน์ ทุกรายการได้ครั้งเดียว'},
  {t:'ย่อยชุดร้านหยกได้เศษหินล้างวิญญาณด้วย ยอดเยี่ยม 20 ก้อน สวรรค์ 40 ก้อน ตำนาน 80 ก้อน บวกขั้นพลังหารห้า'},
  {t:'ย่อยอุปกรณ์ทั่วไปที่ช่างหลอมศาสตรา ได้เศษมากขึ้น ธรรมดา 3 ก้อน ดี 6 ก้อน หายาก 12 ก้อน บวกขั้นของอุปกรณ์หารห้า และสุ่มเพิ่มอีก 0 ถึง 2 ก้อน ได้วิญญาณก็ยังได้เศษครึ่งหนึ่งด้วย'},
  {t:'สลายวิญญาณอุปกรณ์ได้เศษมากขึ้นตามระดับ 2 4 8 15 30 และ 60 ก้อน (ระดับต่ำไปสูง) บวก 2 ก้อนทุกสิบขั้นของวิญญาณ'}];
 try{GUIDE.r170=GL}catch(e){}
 try{(window.__GOPEN=window.__GOPEN||{}).r170=()=>{try{menu('คู่มือรอบ 170 ย่อยชุดร้านหยกและเศษหินล้างวิญญาณ',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}}}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-23',c:[C_SYS],gd:'r170',h:'ย่อยชุดร้านหยกไม่ค้าง และได้เศษหินล้างวิญญาณมากขึ้นหลายเท่า รอบ 170',b:GL().map(x=>x.t)})}catch(e){}
 const TT='ย่อยชุดร้านหยกไม่ค้าง และเศษหินล้างวิญญาณมากขึ้น';
 const put=()=>{try{const G=window.__GDX;if(!Array.isArray(G)||G.some(x=>x&&x[0]===TT))return 0;G.unshift([TT,GL().map(x=>x.t).filter(t=>!/^ของใหม่วันที่/.test(t))]);return 1}catch(e){return 0}};put();setTimeout(put,4000);
 const bad170=()=>{const o=[];try{
   if(!(Array.isArray(SLSH)&&SLSH[3]>=12&&Array.isArray(SLDS)&&SLDS[6]>=60))o.push('รอบ 170: จำนวนเศษหินล้างวิญญาณถูกลดลง');
   if(typeof slShOf!=='function'||typeof slDsOf!=='function')o.push('รอบ 170: ไม่พบตัวคิดเศษหิน');
   else{for(let r=1;r<=3;r++){const n=slShOf(r,30);if(!(Number.isInteger(n)&&n>=SLSH[r]))o.push('รอบ 170: เศษจากย่อยอุปกรณ์ระดับ '+r+' ผิด')}for(let g=1;g<=6;g++){const n=slDsOf({g,st:30});if(!(Number.isInteger(n)&&n>=SLDS[g]))o.push('รอบ 170: เศษจากสลายวิญญาณระดับ '+g+' ผิด')}}
   
  }catch(e){o.push('รอบ 170 ตัวตรวจพัง '+e.message)}return o};
 CHK.push(()=>{try{return bad170()}catch(e){return['รอบ 170 ตัวตรวจพัง '+e.message]}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{bad170().forEach(m=>is.push(m))}catch(e){is.push('รอบ 170 ตัวตรวจตอนเริ่มพัง '+e.message)}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(put())fx.push(['gd170','ใส่เรื่องรอบ 170 ในคู่มือละเอียดคืน'])}catch(e){}});
})()}catch(e){console.error('R170',e);try{bugLog('รอบ 170','ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002230]

//#region [game 002300] รอบ 185 ส่วน C (28 พ.ย. 2569): ล้างวิญญาณดวงเดียวกันไปเรื่อยๆ ได้ค่าเต็มทั้งสามค่าใน…


/* ===== รอบ 185 ส่วน C (28 พ.ย. 2569): ล้างวิญญาณดวงเดียวกันไปเรื่อยๆ ได้ค่าเต็มทั้งสามค่าในที่สุด =====
   คำสั่ง: "ถ้าอยากได้ค่าเต็มทั้งหมด ต้องกดไม่ต่ำกว่า 2,000 ครั้ง ประมาณ 2,000 ครั้งจะได้เลย" ทำตามเกมระดับโลก
   ผู้บงการเลือก (28 พ.ย. 08:55-08:58): ไม่ต้องบอกว่าทำไปกี่ครั้ง ให้ทำไปเรื่อยๆ ประมาณ 2,000 ขึ้นไปถึง 3,000 ครั้ง หินล้างใช้แล้วหมดไป
     เลือกแบบเลขลับต่อดวง (ข้อ 1 ก) และไม่บอกตัวเลขเลย (ข้อ 2 ค) / เท่ากันทุกระดับทุกขั้น เศษหินได้เท่าเดิม
   ต้นตอ: slRoll (รอบ 164) สุ่มสามค่าแยกกัน ค่าสูงออกยาก (u ยกกำลัง 1.4) ไม่มีตัวนับ โอกาสเต็มทั้งสามค่าต่อครั้ง
     ขั้น 0 ทั่วไป 1 ใน 23,098 / ขั้น 0 ตำนาน 1 ใน 7.9 ล้าน / ขั้น 20 ตำนาน 1 ใน 2.9 หมื่นล้าน / ขั้น 59 ตำนาน 1 ใน 1.5 x 10^21 (เป็นไปไม่ได้)
   แบบเกมระดับโลก: ตัวนับการันตีที่ผู้เล่นไม่เห็น (hidden pity) ตามเลขลับต่อของหนึ่งชิ้น
   แก้ในตัวเกมรอบ 164 ตรงจุด (ตัวสร้างไฟล์ patch185.py ไม่ห่อซ้อน):
    slTgt: เลขลับต่อดวง 2,000 ถึง 3,000 คิดจากรหัสวิญญาณ (FNV-1a) ดวงเดิมเลขเดิมทุกเครื่อง ไม่เก็บเพิ่มในเซฟ
    slRoll: ตัวนับ r ของดวงนั้นถึงเลขลับ = เต็มทั้งสามค่า / ยังไม่ถึง ออกเต็มทั้งสามค่าพร้อมกัน = สุ่มใหม่ทั้งชุด 64 รอบแล้วยังเต็ม ลดค่าหนึ่งลง 1
      ตอนย่อยได้วิญญาณใหม่ (ตัวนับ 0) ก็ได้เต็มทั้งสามค่าไม่ได้
    slReAsk (ทางเดียวที่ล้าง ทั้งเมนูอุปกรณ์และกระเป๋า): ตัวนับ r ทีละ 1 และตัวนับรวม S.slr185 (ค่าห้ามลด) ไม่บอกผู้เล่น
      วิญญาณที่เต็มทั้งสามค่าแล้วไม่ให้ล้าง ไม่เสียหิน (ตรวจตอนเปิดเมนูและตอนกดยืนยัน) ปุ่มยืนยันกดได้ครั้งเดียวต่อเมนู
      ได้เต็มทั้งสามค่า พูด "ล้างแล้ว ได้ค่าเต็มทั้งสามค่า" เสียงของหายาก (rare) เล่นเองและส่งให้คนรอบตัว เสียงล้างเดิม (capdone) คนรอบตัวได้ยินอยู่แล้ว
    slInfo: ดวงที่เต็มแล้วบอกว่าเต็ม ไม่ชวนกดล้าง / ไม่มีตัวนับ ไม่มีโอกาส ไม่มีครั้งที่
    ค่าห้ามลดตามกฎหมวด 24: monoSc itemSc (ตัวเลือกเซฟข้ามเครื่องในตัวโหลด) ivOf (สำรองตอนของมากสุด) mergeMax (F8 คืนค่าที่ลดลง และเซฟที่โหลดมาเก่ากว่าเครื่องนี้)
   ส่วนนี้: ตัวเฝ้าระหว่างเล่นทุก 3 วินาที (ตัวนับของแต่ละดวงและตัวนับรวมห้ามลดเอง) ตัวซ่อม ตัวตรวจ ตัวตรวจลึก
   ตัวนับเริ่มจาก 0 ตั้งแต่รอบนี้ / ไม่เปลี่ยนช่วงค่า เศษหิน ราคา พลังรวม เพดานต่อสู้ผู้เล่นรอบ 184 คิดวิญญาณตำนานค่าเต็มทุกช่องอยู่แล้ว */
try{(()=>{
 const X=window.__SL185={fix:0,err:0,last:'',dgh:0};
 const er=(w,e)=>{X.err++;X.last=w+': '+String(e&&(e.message||e)).slice(0,90)};
 const nI=v=>Math.max(0,Math.floor(+v||0));
 /* ---------- ตัวเฝ้าระหว่างเล่น: ตัวนับของวิญญาณแต่ละดวงและตัวนับรวม ห้ามลดลงเอง (แบบตัวเฝ้ารอบ 75) ---------- */
 const W={m:null,t:null};
 const snap=()=>{const m={};slAll().forEach(x=>{const q=x.o;if(q&&typeof q.u==='string'){const r=slRc(q);if(r>0)m[q.u]=r}});W.m=m;W.t=nI(S.slr185)};
 setTimeout(()=>{try{snap()}catch(e){er('เฝ้า',e)}setInterval(()=>{try{if(window.__DUP||window.__SAVE_LOCK||window.__FIXING)return;let f=0;const L=[];
   slAll().forEach(x=>{const q=x.o;if(!q||typeof q.u!=='string'||!W.m)return;const w=W.m[q.u];if(w>0&&slRc(q)<w){L.push(slLine(q)+' จาก '+w+' เป็น '+slRc(q));q.r=w;f++}});
   const t=nI(S.slr185);if(W.t!=null&&t<W.t){L.push('ตัวนับรวมจาก '+W.t+' เป็น '+t);S.slr185=W.t;f++}
   if(f){X.fix+=f;try{bugLog('วิญญาณอุปกรณ์','ตัวนับการล้างลดลงเอง คืนค่าให้แล้ว '+L.join(' / ').slice(0,300))}catch(e){}}
   snap()}catch(e){er('เฝ้า',e)}},3000)},7000);
 /* ---------- ตัวซ่อม: ตัวนับผิดรูปปัดเป็นจำนวนเต็มไม่ติดลบ ตัวนับรวมต้องไม่น้อยกว่าผลรวมของทุกดวง ---------- */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{let n=0,sum=0;slAll().forEach(x=>{const q=x.o;if(!q||q.r==null)return;const v=nI(q.r);if(v!==q.r){q.r=v;n++}sum+=v});
   if(S.slr185!=null&&nI(S.slr185)!==S.slr185){S.slr185=nI(S.slr185);n++}if(sum>nI(S.slr185)){S.slr185=sum;n++}
   if(X.err>5)X.err=0;if(n){X.fix+=n;fx.push(['sl185','ตัวนับการล้างวิญญาณผิดรูป ซ่อม '+n+' จุด'])}}catch(e){er('ซ่อม',e)}});
 /* ---------- ตัวตรวจขณะเล่น ---------- */
 CHK.push(()=>{const o=[];try{
   if(SLPMIN!==2000||SLPMAX!==3000)o.push('รอบ 185: ช่วงเลขลับการล้างวิญญาณไม่ใช่ 2,000 ถึง 3,000');
   if(typeof slRc!=='function'||typeof slTgt!=='function'||typeof slFull!=='function')o.push('รอบ 185: ตัวนับการล้างวิญญาณหาย');
   let bad=0,sum=0;slAll().forEach(x=>{const q=x.o;if(!q||q.r==null)return;if(!(Number.isInteger(q.r)&&q.r>=0))bad++;else sum+=q.r});
   if(bad)o.push('รอบ 185: ตัวนับการล้างวิญญาณผิดรูป '+bad+' ดวง');
   if(S.slr185!=null&&!(Number.isInteger(S.slr185)&&S.slr185>=0))o.push('รอบ 185: ตัวนับการล้างรวมผิดรูป');else if(sum>nI(S.slr185))o.push('รอบ 185: ตัวนับการล้างรวมน้อยกว่าผลรวมของวิญญาณ');
   if(X.err>5)o.push('รอบ 185 ล้างวิญญาณ: ผิดพลาด '+X.err+' ครั้ง ล่าสุด '+X.last)
  }catch(e){o.push('รอบ 185 ตัวตรวจพัง '+e.message)}return o});
 /* ---------- ตัวตรวจลึก: บังคับให้สุ่มออกสูงสุดทุกครั้ง ก่อนถึงเลขลับต้องไม่เต็มทั้งสามค่า ถึงแล้วต้องเต็ม ทุกระดับ ขั้นต่ำ กลาง สูงสุด
      เลขลับอยู่ในช่วง ดวงเดิมเลขเดิม กระจายทั้งช่วง / ข้อความที่ผู้เล่นได้ยินต้องไม่บอกตัวนับหรือตัวเลขกติกา ---------- */
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{const R0=Math.random;let n=0;try{
   const HI=1-Number.EPSILON,K=['a','d','h'];
   for(const g of [1,4,6])for(const st of [0,20,R.length-1]){const rg=slRng(st,g),u='stest185_'+g+'_'+st,T=slTgt({u});
     if(!(T>=2000&&T<=3000))is.push('รอบ 185: เลขลับหลุดช่วง '+T);
     Math.random=()=>HI;
     for(const r of [0,1,T-1]){const q={u,g,st,r};slRoll(q);n++;if(slFull(q))is.push('รอบ 185: ล้างครั้งที่ '+r+' ระดับ '+g+' ขั้น '+st+' ได้เต็มทั้งสามค่าก่อนถึงเลขลับ');if(K.some(k=>q[k]<rg[k][0]||q[k]>rg[k][1]))is.push('รอบ 185: ค่าวิญญาณหลุดช่วง ระดับ '+g+' ขั้น '+st)}
     {const seq=[HI,HI,HI,.5,.5,.5];Math.random=()=>seq.length?seq.shift():.5;const q={u,g,st,r:10};slRoll(q);n++;if(slFull(q)||K.some(k=>q[k]>=rg[k][1]))is.push('รอบ 185: ออกเต็มทั้งชุดแล้วไม่สุ่มใหม่ ระดับ '+g+' ขั้น '+st)}
     Math.random=()=>0;{const q={u,g,st,r:T};slRoll(q);n++;if(!slFull(q))is.push('รอบ 185: ล้างถึงเลขลับ ระดับ '+g+' ขั้น '+st+' ไม่ได้ค่าเต็ม')}}
   Math.random=R0;
   let lo=0,hi=0,mn=9e9,mx=0;for(let i=0;i<2000;i++){const T=slTgt({u:'t'+i.toString(36)+'x'+(i*7919).toString(36)});if(T<2500)lo++;else hi++;mn=Math.min(mn,T);mx=Math.max(mx,T)}
   if(mn<2000||mx>3000||lo<700||hi<700)is.push('รอบ 185: เลขลับกระจายผิด ต่ำสุด '+mn+' สูงสุด '+mx+' ครึ่งล่าง '+lo+' ครึ่งบน '+hi);
   if(slTgt({u:'abc'})!==slTgt({u:'abc'}))is.push('รอบ 185: เลขลับดวงเดิมไม่คงที่');
   const q={u:'stest185',g:6,st:R.length-1,r:5};q.a=q.d=q.h=1;const t=slInfo(q);
   if(/ล้างไปแล้ว|ล้างดวงนี้แล้ว|ครั้งที่|โอกาส|อีก [0-9,]+ ครั้ง/.test(t)||/2,000|3,000|2000|3000/.test(String(SLHELP)+String(IDESC.slst)))is.push('รอบ 185: ข้อความบอกตัวนับหรือตัวเลขกติกา');
   if(!/ในที่สุด/.test(String(SLHELP))||!/ในที่สุด/.test(String(IDESC.slst)))is.push('รอบ 185: คำอธิบายวิญญาณไม่บอกว่าล้างไปเรื่อยๆ ได้ค่าเต็ม')
  }catch(e){is.push('รอบ 185 ตัวตรวจลึกพัง '+e.message)}finally{Math.random=R0;try{SLST.roll=Math.max(0,SLST.roll-n)}catch(e){}X.dgh++}});
})()}catch(e){console.error('R185',e);try{bugLog('รอบ 185','ล้างวิญญาณไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002300]

//#region [game 002890] รอบ 288 (24 ธ.ค. 2569): ตรวจชื่อของทุกชิ้นว่าอ่านแล้วถูก ข่าว F5 และคู่มือ | NM288
/* ผู้บงการสั่ง 24 ธ.ค. 2569 17:17 หลังมีผู้เล่นแจ้งว่าชื่อไอเทมผิด (B288-01)
   ชื่อของส่วนมากเกมต่อคำเอง (ชนิดอาวุธกับชื่อต้นแบบ ชิ้นส่วนกับชื่ออสูร ชุดกับถิ่น) คำจึงชนกันได้ เดิมมี แส้พัดอัสนีทองคำ เศษวิญญาณวิญญาณน้ำแข็งเหมันต์ หมวกทะเลดาวดาวแกร่ง
   ตรวจทุกชื่อของทั้งสองโลกตอนเริ่มเกม ทุก 5 นาที และทุกครั้งที่จำนวนชนิดของเปลี่ยน: คำเดียวกันติดกันสองครั้ง / อาวุธสองชนิดในชื่อเดียว / ตัวเลขในชื่อไม่ตรงค่าจริง / ชื่อเดียวกันสองชิ้น / อาวุธที่ชื่อไม่บอกชนิด (รอบ 331 B331-01) รอบ 331 ดูชื่อเดียวกันสองชิ้นในโลกปัจจุบันด้วย (B331-02) รอบ 348 ดูคำสลับที่ของทั้งสองโลก (B348-01)
   ตัวซ่อมตัดคำที่ซ้ำ ตัดชนิดอาวุธที่เกิน และเขียนตัวเลขใหม่จากค่าจริง ไม่แตะรหัสของ ค่าพลัง และราคา */
{const NM288={err:0,k:-1,m:-1,t:0,L:[],fx:0};window.__NM288=NM288;
 const WW288=['กระบี่','ดาบ','ทวน','ง้าว','กระบอง','ค้อน','ขวาน','พัด','แส้','กรงเล็บ','ขลุ่ย','ระฆัง','กระจก'],OKD288=/เสือดาวดาวตก/g;/* เสือดาวดาวตก คือเสือดาวชนิดดาวตก ไม่ใช่คำซ้ำ */
 const NUM288=[['โจมตี','atk',['eq','acc']],['ฟื้นปราณ','v',['qi']],['เพิ่มแต้มฝึกฝน','v',['xp']]];
 const base288=n=>String(n).replace(/\s*(ระดับ(ทั่วไป|ดี|หายาก|ยอดเยี่ยม|สวรรค์|ตำนาน)|\(|\[).*$/,'').trim();
 const numRe=w=>new RegExp('('+w+' \\+?)([\\d,]+)');
 /* ชื่อเดียว: คืนเหตุที่ผิด '' คือถูก */
 const why288=(d,id)=>{const n=String(d&&d.n||'');if(!n.trim())return 'ไม่มีชื่อ';if(/([ก-๙]{3,})\1/.test(base288(n).replace(OKD288,'')))return 'มีคำซ้ำติดกัน';
  if(d.u==='eq'){const a=WW288.find(w=>n.startsWith(w));if(a&&WW288.some(w=>n.slice(a.length).startsWith(w)))return 'มีอาวุธสองชนิด';const K=window.__WKOF;if(K&&K.no&&K.no(d))return 'ไม่บอกชนิดอาวุธ'}
  if(!d.prm)for(const [w,k,U] of NUM288){if(!U.includes(d.u))continue;const m=numRe(w).exec(n);if(m&&+m[2].replace(/,/g,'')!==Math.round(+d[k]||0))return 'บอก'+w+' '+m[2]+' แต่ค่าจริง '+Math.round(+d[k]||0)}if(d.u==='hp'&&hpName(d)!==n)return 'บอก'+((HPNR.exec(n)||[])[0]||'ฟื้นเลือด')+' แต่ค่าจริง '+nShort(hpv(d),1);/* รอบ 317: ยาฟื้นเลือดตามขั้นของผู้กิน */if(!d.prm&&dfVal(d)&&dfName(d,id)!==n)return 'บอก'+((DFNR.exec(n)||[])[0]||'ป้องกัน')+' แต่ค่าจริง '+dfN(dfVal(d),dfStep(id));/* รอบ 320: เลขป้องกันตามขั้นของผู้สวม */return ''};
 const fix288=(d,id)=>{let n=String(d.n||'');if(d.u==='eq'){const a=WW288.find(w=>n.startsWith(w)),b=a&&WW288.find(w=>n.slice(a.length).startsWith(w));if(b)n=a+n.slice(a.length+b.length)}
  const b0=base288(n),b1=b0.replace(OKD288,'\u0001').replace(/([ก-๙]{3,})\1/g,'$1').replace(/\u0001/g,'เสือดาวดาวตก');if(b1!==b0)n=n.replace(b0,b1);
  if(!d.prm)for(const [w,k,U] of NUM288)if(U.includes(d.u)&&Number.isFinite(+d[k]))n=n.replace(numRe(w),(m,p)=>p+Math.round(+d[k]).toLocaleString('en-US'));if(d.u==='hp')n=hpName({n,v:d.v,u:'hp'});else if(!d.prm&&dfVal(d))n=dfName({n,def:dfVal(d)},id);return n};
 /* ของโลกปัจจุบัน (ตารางของในกระเป๋า และตารางสินค้าของร้านที่ชื่อเดียวกัน) คำซ้ำต้องยาว 4 ตัวขึ้นไป เพราะ ข้าวราดผัดผัก มีสามตัวซ้ำกันตามปกติของภาษา */
 const mw288=()=>{try{return window.__MW.sys.state.ST.MWI||{}}catch(e){return {}}},whyM288=d=>{const n=String(d&&d.n||'').trim();return !n?'ไม่มีชื่อ':/([ก-๙]{4,})\1/.test(n)?'มีคำซ้ำติดกัน':''};
 /* รอบ 348 (ผู้เล่นแจ้ง B348-01): สองชิ้นที่คำชุดเดียวกันแต่เรียงสลับกัน ฟังแล้วแยกไม่ออก เช่น แผงคอใบมีดความว่างราชสีห์ กับ แผงคอราชสีห์ใบมีดความว่าง หาคู่จากตัวอักษรที่เรียงแล้ว (จำไว้ ไม่เรียงซ้ำทุกครั้ง)
    swap288(a, b) คืน [ชิ้นที่ต้องแก้ 0 หรือ 1, ชื่อที่ตัดก้อนท้ายที่สลับออก] หรือ null ถ้าไม่ใช่คำสลับ ก้อนละ 3 ตัวอักษรขึ้นไป ตัดก้อนที่สั้นกว่าจากชิ้นที่ก้อนนั้นไปอยู่ข้างหลัง */
 const OK348=new Map(),key348=n=>{let k=OK348.get(n);if(k===undefined){if(OK348.size>6000)OK348.clear();const b=base288(n);k=[b,[...b].sort().join('')];OK348.set(n,k)}return k};
 const swap288=(a,b)=>{const N=a.length;if(N!==b.length||a===b)return null;let x=0,e=0;while(x<N&&a[x]===b[x])x++;while(e<N-x&&a[N-1-e]===b[N-1-e])e++;for(let i=x;i>=0;i--)for(let t=e;t>=0;t--){const p=a.slice(i,N-t),q=b.slice(i,N-t),k=(p+p).indexOf(q);if(k<3||p.length-k<3)continue;const h=a.slice(0,i),z=a.slice(N-t);return p.length-k<=k?[0,h+p.slice(0,k)+z]:[1,h+p.slice(k)+z]}return null};
 const pair348=(L,T,m)=>{const G=new Map(),all=new Set();Object.keys(T).forEach(id=>{const d=T[id];if(!d||!d.n||/^pwp_/.test(id))return;const [n,k]=key348(d.n);if(n.length<6||all.has(n))return;all.add(n);const g=G.get(k);if(!g)G.set(k,[[id,n,d]]);else{for(const o of g){const r=swap288(o[1],n);if(!r)continue;const w=r[0]?[id,n,d]:o,v=r[0]?o:[id,n,d];L.push([w[0],'คำสลับที่กับ '+v[1],w[2],m,w[2].n.replace(w[1],r[1])]);break}g.push([id,n,d])}})};
 /* แต่ละแถว: รหัส เหตุ ตัวของ เป็นของโลกปัจจุบันหรือไม่ และชื่อที่ถูก (เฉพาะคำสลับ) */
 const scan288=()=>{if(HPN317.s!==S.step||HPN317.u!==hpU())hpNames();/* รอบ 320: เพิ่งเปลี่ยนขั้น เขียนเลขในชื่อก่อนตรวจ */const L=[],seen=new Map();Object.keys(I).forEach(id=>{const d=I[id];if(!d)return;const w=why288(d,id);if(w)L.push([id,w,d,0]);const s=seen.get(d.n);if(s&&!/^pwp_/.test(id))L.push([id,'ชื่อเดียวกับ '+s,d,0]);else seen.set(d.n,id)});const M=mw288(),sm=new Map();Object.keys(M).forEach(id=>{const q=M[id],w=whyM288(q),n=String(q&&q.n||'').trim(),t=sm.get(n);if(w)L.push([id,w,q,1]);else if(t)L.push([id,'ชื่อเดียวกับ '+t,q,1]);else sm.set(n,id)});pair348(L,I,0);pair348(L,M,1);NM288.L=L;NM288.k=Object.keys(I).length;NM288.m=Object.keys(M).length;NM288.t=Date.now();return L};
 const mend288=([id,,d,m,to])=>{const o=d&&d.n,n=!d?'':to?(Object.values(m?mw288():I).some(q=>q&&q.n===to)?'':to):m?String(o||'').replace(/([ก-๙]{4,})\1/g,'$1'):fix288(d,id);if(!n||n===o)return '';d.n=n;if(m)try{const c=window.__MW.sys.goods.CAT[id];if(c&&c.n===o)c.n=n}catch(e){}return n};
 NM288.why=why288;NM288.fix=fix288;NM288.scan=scan288;NM288.base=base288;NM288.swap=swap288;
 const say288=x=>'ชื่อของ: '+((x[2]&&x[2].n)||x[0])+' '+x[1];
 const TT288='ชื่อของที่แก้แล้ว รอบ 288',GL288=['ผู้เล่นแจ้งว่าชื่อของผิด จึงตรวจชื่อของทั้งเกม แก้แล้ว 120 ชิ้น','อาวุธที่เคยมีสองชนิดในชื่อเดียว แส้พัดอัสนีทองคำ เปลี่ยนเป็น แส้อัสนีทองคำ','ชิ้นส่วนอสูรที่คำซ้ำ เศษวิญญาณวิญญาณน้ำแข็งเหมันต์ เปลี่ยนเป็น เศษวิญญาณน้ำแข็งเหมันต์','ของร้านดินแดนใจกลาง หมวกทะเลดาวดาวแกร่ง เปลี่ยนเป็น หมวกทะเลดาวแห่งดาวแกร่ง','ศิลาหลอมศาสตราเรียกตามขั้นพลังเหมือนของหลอมชิ้นอื่น เช่น ศิลาหลอมศาสตราขั้นวิญญาณแรกเริ่ม','เปลี่ยนแค่ชื่อ ของในกระเป๋าอยู่ครบ ค่าพลังและราคาเท่าเดิม','ข่าว F5 เปิดแล้วอ่านรายละเอียดครบทุกข่าว เดิมข่าวตั้งแต่ 14 พฤศจิกายน ได้ยินแค่หัวข้อ','ตัวกันบั๊กและตัวซ่อมทุกตัวของเกม ถ้าหายไประหว่างเล่น เกมใส่คืนเองภายใน 5 วินาที','เจอชื่อผิดอีก แจ้งทีมงานได้ตลอด กด Shift F7 หรือ G ป้ายหยก'];
 const old288=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !m||+m[1]<288},rdy288=()=>typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&NEWS.some(n=>n&&n.gd==='r273'),get288=()=>NEWS.find(n=>n&&n.gd==='r288'),top288=o=>Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&old288(n)?n.id:0));
 const nPut288=()=>{if(!rdy288())return 0;newsFix();const o=get288(),mx=top288(o);if(o){if(o.id>mx)return 0;o.id=mx+10;return 1}NEWS.push({id:mx+10,d:'2026-12-24',c:[C_ITEM],gd:'r288',h:'รอบ 288: แก้ชื่อของที่ผิดทั้งเกม และข่าว F5 อ่านรายละเอียดครบ',b:GL288.slice()});return 1};
 const gOpen288=()=>menu('คู่มือ '+TT288,GL288.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>x&&x.back?A.guide():say(x?x.t:'',1)});
 const gPut288=()=>{let f=0;const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r288!==gOpen288){G0.r288=gOpen288;f++}const GX=window.__GDX;if(Array.isArray(GX)&&!GX.some(x=>x&&x[0]===TT288)){GX.push([TT288,GL288.slice()]);f++}return f};
 /* ข่าวและคู่มือของรอบ 291 เป็นต้นมา เพิ่มรอบใหม่ = เพิ่มแถวเดียว [รอบ วันที่ หัวข้อคู่มือ หัวข้อข่าว รายละเอียด] ตัวตรวจกับตัวซ่อมใช้ร่วมกับรอบ 288 ข้างล่าง */
 const RN291=[[291,'2026-12-24','ค้นหาเพลงในรถ ปีนเขา เสียงชน และเกมเบาลง รอบ 291','รอบ 291: ค้นหาเพลงในรถกลับมา ปีนเขาพร้อมผู้ติดตามได้ และเกมเบาลง',['ค้นหาเพลงกับเพลงฮิตในเมนูเพลงในรถกลับมาแล้ว หายไปตั้งแต่ย้ายเซิร์ฟเวอร์ ผู้เล่นแจ้งเข้ามาจึงรู้ ขอบคุณมาก','มีผู้ติดตามอยู่ข้างตัวก็ปีนเขาได้แล้ว เดิมกด Page Up แล้วขึ้นไม่ได้','เดินชนเรือเหาะของคนอื่น หรือชนบ้านในโลกใบเล็ก ได้ยินเสียงผนังของสิ่งนั้น เดิมเป็นเสียงชนกลางๆ','ป้ายผ่านโลกใบเล็กที่ฝากในหีบบ้านไม่หายแล้ว หยิบออกมาใช้ได้','มีเรือหรือสำนักมาตั้ง อสูรตรงนั้นถูกดันออกไปรอบๆ ไม่กองทับกันหน้าประตู ไม่หายไปกลางการสู้','เป็นสมาชิกสำนักอื่นพร้อมมีสำนักของตัวเองได้ตามปกติ เกมไม่สร้างสำนักของเจ้าใหม่ซ้ำๆ อีก','เกมใช้แรงโทรศัพท์น้อยลง ส่วนที่คิดการเดินของอสูรเบาลงราวสองในสาม อสูรยังเดินไปทั่วเหมือนเดิม','เรื่องพวกนี้เกมเจอเองจากเครื่องของผู้เล่น ใครพบอะไรแปลกๆ แจ้งได้ตลอด']],
  [295,'2026-12-24','เสียงเท้าคนข้างๆ ครบทุกก้าว ผู้ติดตามบนเขา และพลังรวม รอบ 295','รอบ 295: เสียงเท้าคนข้างๆ ครบทุกก้าว ผู้ติดตามไม่หายบนเขา พลังรวมไม่ลดผิดๆ',['ได้ยินเสียงเท้าของผู้เล่นที่เดินอยู่ข้างๆ ครบทุกก้าวแล้ว เดิมพอผู้ติดตามของคนทั้งเกมขยับพร้อมกัน เสียงเท้าของคนใกล้ตัวหายเป็นช่วงๆ','ยืนอยู่บนเขาก็มีผู้ติดตามมาอยู่ข้างตัวแล้ว เดิมถ้าเข้าเกมตอนยืนบนเขา ผู้ติดตามไม่ขึ้นมาจนกว่าจะเดินลงเขา','ศิษย์หรือผู้อาวุโสที่กำลังรับทัณฑ์ยืนอยู่ที่จุดรับทัณฑ์จนจบ ไม่ถูกดึงไปมาตอนเจ้าเดินห่าง จบแล้วกลับมาข้างตัวเอง','พลังรวมไม่ลดลงแล้วเมื่อเลือดสูงสุดเพิ่ม เดิมฝังวิญญาณที่เพิ่มเลือด หรือได้เลือดจากสำนัก บางครั้งพลังรวมกลับลดลงได้ถึงหนึ่งในสิบ','พลังรวมคิดจากขั้นพลังจริงของเจ้าทุกที่ ทั้งเมนูอุปกรณ์ อันดับ และการประลอง คนที่เลือดสูงกว่าขั้นของตัวเองจะเห็นพลังรวมสูงขึ้นบ้าง','ส่วนของเกมที่หายหรือค่าเพี้ยนระหว่างเล่น เกมใส่คืนเองภายในไม่กี่วินาที ไม่ต้องรีเฟรช','เดินอัตโนมัติแล้วจุดหมายหายไป เกมหยุดเดินแล้วบอก','พบอะไรแปลกๆ แจ้งได้ตลอด']],
  [299,'2026-12-25','ปิดเสียงอ่านแต้มสงครามสำนักได้ รอบ 299','รอบ 299: ปิดเสียงอ่านแต้มสงครามสำนักแยกได้ และไม่แทรกตอนเปิดเมนู',['กด F6 หมวดอ่านข้อความ มีเรื่อง แต้มสงครามสำนัก ปิดได้โดยเรื่องอื่นยังอ่านครบ ผู้เล่นขอเข้ามา','เปิดกระเป๋าหรือเมนูอยู่ แต้มสงครามไม่อ่านแทรกรายการแล้ว ถึงไม่ได้ปิดหมวดนี้','ปิดแล้วแต้มยังเข้าเหมือนเดิม เสียงเหรียญยังดัง และอ่านย้อนหลังได้ในบันทึก']],
  [316,'2026-12-25','ยันต์เปลี่ยนชื่อและชื่อในแชท รอบ 316','รอบ 316: ยันต์เปลี่ยนชื่อบอกก่อนถ้าชื่อซ้ำกับคนอื่น ยันต์ไม่หาย',['ใช้ยันต์เปลี่ยนชื่อแล้วพิมพ์ชื่อที่คนอื่นใช้อยู่ เกมบอกว่าชื่อนี้มีคนใช้แล้ว ยันต์ยังอยู่ในกระเป๋า พิมพ์ชื่ออื่นได้เลย','ชื่อที่ต่างกันแค่เว้นวรรค จุด หรือตัวพิมพ์เล็กใหญ่ ถือว่าเป็นชื่อเดียวกัน เพราะฟังแล้วแยกไม่ออก','ชื่อที่ใช้อยู่แล้วไม่มีใครต้องเปลี่ยน ถึงจะซ้ำกับคนอื่น','เซิร์ฟเวอร์ดูแลชื่อในแชทแล้ว ต่อไปคนที่ตั้งชื่อใหม่ซ้ำกับคนอื่น ทุกคนจะได้ยินชื่อมีเลขต่อท้าย เช่น สมชาย 2 และมีข้อความส่วนตัวบอกเจ้าตัว']],
  [320,'2026-12-25','ป้องกัน ศิษย์ และสัตว์อสูร รอบ 320','รอบ 320: ป้องกันใหญ่เท่าโจมตี ศิษย์กับสัตว์อสูรเลือดใหญ่ขึ้นตามขั้น',['เลขป้องกันใหญ่เท่าพลังโจมตีแล้ว ทั้งของตัวเจ้า เกราะ เครื่องประดับ วิญญาณ อาหาร ศิษย์ และสัตว์อสูร','เปลี่ยนเฉพาะตัวเลขที่อ่าน ผู้เล่นสู้กันแพ้ชนะเท่าเดิม พลังรวมเท่าเดิม','เลขในชื่อเกราะคิดตามขั้นของเจ้า ของที่ขั้นยังไม่ถึง บอกเลขตอนที่ใส่ได้','สวมเกราะแล้วเกมบอกว่าคนขั้นเดียวกันตีเข้ากี่ส่วนร้อยตามจริง เดิมบอกน้อยกว่าจริงมาก','เลือดของศิษย์ ผู้อาวุโส และสัตว์อสูร ใหญ่ขึ้นตามขั้นของเขา ความเสียหายที่เขาโดนก็ใหญ่ขึ้นตามกัน','ผู้เล่นตีศิษย์และสัตว์อสูรใช้สูตรเดียวกับตีผู้เล่น คนขั้นต่ำกว่ามากตีเข้าน้อย คนขั้นสูงกว่ามากตีเข้ามาก','วิชาแรงของผู้เล่นอื่นเข้าศิษย์และผู้อาวุโสแบบเดียวกับเข้าผู้เล่น คนที่อัปเต็มแล้วไม่ล้มในครั้งเดียวเหมือนเดิม','สัตว์อสูรที่เลือดใกล้หมด เลือกเป็นเป้าและตีต่อได้แล้ว เดิมตีไม่ได้','เซิร์ฟเวอร์คิดความเสียหายที่ศิษย์และสัตว์อสูรโดนเทียบไปด้วย ตรงกันครบแล้วเซิร์ฟเวอร์เป็นคนตัดสินเอง']],
  [331,'2026-12-26','อาวุธ 5 ชิ้นตรงชนิด ของชื่อซ้ำแยกชื่อ และเกมไม่สะดุดทุก 3 วินาที รอบ 331','รอบ 331: อาวุธ 5 ชิ้นตรงชนิดแล้ว ของชื่อซ้ำแยกชื่อ และโทรศัพท์ช้าไม่สะดุดทุก 3 วินาที',['เคียวเหล็กวิญญาณเป็นดาบแล้ว ไม้คานเหล็กหามน้ำกับไม้พายเหล็กท่าเรือเป็นกระบอง ฉมวกแทงปลาเหล็กดำกับฉมวกมุกน้ำจืดเป็นทวน เดิมเกมนับทั้ง 5 ชิ้นเป็นกระบี่','เคียว ไม้คาน และไม้พาย เป็นอาวุธหนัก โจมตีของตัวอาวุธเพิ่มหนึ่งในสี่ ตีไกลขึ้น และแรงกระแทกโดนอสูรรอบตัว','ฉมวกแทงทะลุไปโดนอสูรตัวถัดไปด้วย แทนโอกาสเข้าจุดตายของกระบี่ ค่าโจมตีเท่าเดิม','วิชากระบี่ใช้กับ 5 ชิ้นนี้ไม่ได้แล้ว ใครใช้อยู่ให้ถือกระบี่ หรือเรียนวิชาของชนิดใหม่ที่ปรมาจารย์วิชาศาสตรา','โลกปัจจุบัน: แตงโม สับปะรด มะละกอสุก แคนตาลูปหั่นชิ้น และลอดช่องน้ำกะทิ ของตู้แช่ในร้านสะดวกซื้อ ต่อท้ายชื่อว่า แช่เย็น ไม่ซ้ำกับของในตลาดนัดแล้ว','โลกปัจจุบัน: แผงน้ำชงในตลาดนัดขาย ชาไทยโบราณเย็น และ โกโก้โบราณเย็น ชื่อไม่ซ้ำกับร้านกาแฟแล้ว','เปลี่ยนแค่ชื่อ ของในกระเป๋าอยู่ครบ ราคาและผลเท่าเดิม','โทรศัพท์ที่ช้าเคยสะดุดทุก 3 วินาทีตอนเกมตรวจและซ่อมข้อมูล ตอนนี้ทยอยทำทีละนิด ยังซ่อมครบเหมือนเดิม']],
  [348,'2026-12-26','ชื่อชิ้นส่วนอสูรที่คำสลับที่ รอบ 348','รอบ 348: แก้ชื่อชิ้นส่วนอสูร 3 ชิ้นที่คำสลับที่ ขอบคุณ เทพอะไรมารุ ที่แจ้ง',['ขอบคุณ เทพอะไรมารุ ที่แจ้งชื่อแผงคอที่คำสลับที่ เราจึงตรวจชื่อของทั้งสองโลก เจออีก 2 ชิ้นที่ผิดแบบเดียวกัน','แผงคอใบมีดความว่างราชสีห์ เปลี่ยนเป็น แผงคอใบมีดความว่าง ชิ้นนี้ใช้ตีชุดเกราะเงามิติ','งาทุ่งแดงพญาหมูป่า เปลี่ยนเป็น งาแดงพญาหมูป่า','ขนปีกเมฆฟ้าวิหคเจ้าขุนเขา เปลี่ยนเป็น ขนปีกเมฆฟ้าเจ้าขุนเขา','เดิมทั้ง 3 ชิ้นชื่อเกือบเหมือนชิ้นส่วนอีกชิ้นของอสูรตัวเดียวกัน ฟังแล้วแยกไม่ออก','เปลี่ยนแค่ชื่อ ของในกระเป๋าอยู่ครบ ราคาและวิธีใช้เท่าเดิม','ใครเจอชื่อผิดอีก แจ้งทีมงานได้ตลอด']]];
 const old291=(n,r)=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !m||+m[1]<r},get291=r=>NEWS.find(n=>n&&n.gd==='r'+r),top291=(o,r)=>Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&old291(n,r)?n.id:0)),OP291={};
 const nPut291=()=>{if(!rdy288())return 0;newsFix();/* ใส่ชิ้นเดิมคืนก่อนเสมอ (B294-08) */let f=0;RN291.forEach(([r,d,tt,h,L])=>{const o=get291(r),mx=top291(o,r);if(o){if(o.id>mx)return;o.id=mx+10}else NEWS.push({id:mx+10,d,c:[C_FIX],gd:'r'+r,h,b:L.slice()});f=1});return f};
 RN291.forEach(([r,d,tt,h,L])=>{OP291[r]=()=>menu('คู่มือ '+tt,L.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>x&&x.back?A.guide():say(x?x.t:'',1)})});
 const gPut291=()=>{let f=0;const G0=window.__GOPEN=window.__GOPEN||{},GX=window.__GDX;RN291.forEach(([r,d,tt,h,L])=>{if(G0['r'+r]!==OP291[r]){G0['r'+r]=OP291[r];f++}if(Array.isArray(GX)&&!GX.some(x=>x&&x[0]===tt)){GX.push([tt,L.slice()]);f++}});return f};
 CHK.push(()=>{const o=[];try{if(Object.keys(I).length!==NM288.k||Object.keys(mw288()).length!==NM288.m||Date.now()-NM288.t>300000)scan288();NM288.L.slice(0,3).forEach(x=>o.push(say288(x)));if(NM288.err>5)o.push('ชื่อของ: ตัวตรวจผิดพลาด '+NM288.err+' ครั้ง');
  const V=window.__MW;if(rdy288()&&V&&V.started&&Date.now()-V.started>25000){newsFix();/* เรียงก่อนดู ฟ้องเฉพาะตอนข่าวหาย (B294-08) */const n=get288();if(!n||n.id<=top288(n))o.push('รอบ 288: ข่าวรอบ 288 ไม่อยู่บนสุดของรอบเก่า');if(!newsBody(newsLast()).length)o.push('ข่าว: ข่าวล่าสุดมีแต่หัวข้อ ไม่มีรายละเอียด');if(!window.__GOPEN||window.__GOPEN.r288!==gOpen288)o.push('รอบ 288: คู่มือรอบ 288 หาย');RN291.forEach(([r])=>{const q=get291(r);if(!q||q.id<=top291(q,r))o.push('รอบ '+r+': ข่าวรอบ '+r+' ไม่อยู่บนสุดของรอบเก่า');if(window.__GOPEN&&window.__GOPEN['r'+r]!==OP291[r])o.push('รอบ '+r+': คู่มือรอบ '+r+' หาย')})}}catch(e){NM288.err++;o.push('ชื่อของ: ตัวตรวจทำงานพลาด '+e.message)}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{scan288().slice(0,40).forEach(x=>{const n=mend288(x);if(n){NM288.fx++;fx.push(['nm288_'+x[0],'ชื่อของ '+x[0]+' ผิด แก้เป็น '+n])}});if(NM288.L.length)scan288();nPut288();gPut288();nPut291();gPut291()}catch(e){NM288.err++}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{scan288().slice(0,8).forEach(x=>is.push(say288(x)));
  [[{n:'แส้พัดทดสอบ (ศาสตรา)',u:'eq',atk:1},'แส้ทดสอบ (ศาสตรา)'],[{n:'เศษวิญญาณวิญญาณทดสอบ',u:'m'},'เศษวิญญาณทดสอบ'],[{n:'เกราะทดสอบ (ป้องกัน +10)',u:'arm',def:1200},'เกราะทดสอบ (ป้องกัน +'+dfN(1200)+')']].forEach(([d,t])=>{if(!why288(d)||fix288(d)!==t)is.push('ชื่อของ: ตัวตรวจชื่อผิดเอง '+d.n)});
  if(newsBody({h:'ก',b:['ข','ค']}).length!==2||newsBody({h:'ก',x:['ข']}).length!==1)is.push('ข่าว: รายละเอียดข่าวอ่านไม่ครบ');if(why288({n:'หนังเสือดาวดาวตก',u:'m'})||why288({n:'กระบี่ทดสอบ (โจมตี +5)',u:'eq',atk:5})||swap288('แผงคอดาวตกขั้นเก้า','แผงคอราชสีห์ดาวตก'))is.push('ชื่อของ: ตัวตรวจฟ้องชื่อที่ถูก');if((swap288('แผงคอใบมีดทดสอบราชสีห์','แผงคอราชสีห์ใบมีดทดสอบ')||[])[1]!=='แผงคอใบมีดทดสอบ')is.push('ชื่อของ: ตัวตรวจจับคำสลับที่ไม่ได้')}catch(e){NM288.err++;is.push('ชื่อของ: ตัวตรวจตอนเริ่มพัง '+e.message)}});
 setTimeout(()=>{try{nPut288();gPut288();nPut291();gPut291()}catch(e){bugLog('ข่าวรอบ 288',e)}},7500);
}
//#endregion [game 002890]
