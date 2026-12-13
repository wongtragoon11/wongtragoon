 /* ---------- รอบ 225 (13 ธ.ค. 2569) กระเป๋าแบบเดียวกันทุกโลก (กระเป๋ากลาง window.__BAGU) ----------
    ผู้บงการสั่ง "ทำกระเป๋าทุกโลกก่อน" ต่อจากคำสั่ง 02:21 (กระเป๋าแบบเกมต้นแบบ มีเสียงเปิดกระเป๋า จัดหมวด ใช้เมนูเดียวกันทุกโลกให้ง่าย ไม่ใช้ปุ่มเต็มไปหมด)
    แทนกระเป๋าแบ่งหมวดเดิมตรงนี้ (เดิมห่อ invItems invEnt invDel invMenu ทับกันและมีปุ่ม Tab แยก) แก้ที่ต้นฉบับ invMenu useAsk ตัวรับปุ่มเมนู ไม่ห่อทับ (ตัวสร้าง build225.py)
    ทุกโลกใช้ตัวเดียวกัน แต่ละโลกส่งข้อมูลรูปแบบเดียวกัน P: w รหัสโลก / t หัวกระเป๋า / empty / cats [[รหัส ชื่อหมวด]] / money(full) / all() [{id n t c}] / acts(x) [{t f u stay}]
     money(full) {t n pg L} pg = มีหน้าเงิน L ส่งมาเมื่อขอ full เท่านั้น / โลกผู้ฝึกตน PX อยู่ที่นี่ / โลกปัจจุบันและดาวเหรินเจียนอยู่ใน src/modern/systems/bodySystem.js (PVM PVR)
    หน้า 1 หน้าแรก: เงิน / ของที่ใช้บ่อย 10 อย่าง (นับต่อโลกใน S.bg225 เซฟเก่าไม่มีช่องนี้ สร้างตอนใช้ครั้งแรก) / ของทั้งหมด / หมวดที่มีของ / ค้นหาของในกระเป๋า (ของตั้งแต่ 5 อย่าง จับเฉพาะชื่อ)
    หน้า 2 ของในหมวด บรรทัดละชื่อกับจำนวน / หน้า 3 เมนูของชิ้นนั้น (ใช้ กิน สวม ฟังรายละเอียด ส่งให้ผู้เล่น ทิ้ง ตามชนิด) ของที่ทำได้อย่างเดียว Enter ทำเลย
    ปุ่มหลัก ลูกศรขึ้นลง Enter Esc (ย้อนทีละหน้า หน้าแรกปิด) บนโทรศัพท์มีปุ่มกลับ / ปุ่มลัดเดิม Tab Shift Tab หมวดถัดไป ก่อนหน้า ตัวอักษรกระโดดหา (PATCH 40) โลกผู้ฝึกตน Delete ทิ้ง Space ส่งให้ผู้เล่น
    ทำของเสร็จแล้วกลับหน้าหมวดเดิมที่ของชิ้นเดิมเงียบๆ (invMenu(id) ของเดิม) ได้ยินแค่ผลลัพธ์ / หน้ากระเป๋าทุกหน้ามีธง mn.bag (1 2 3) หัวขึ้นต้นด้วย กระเป๋า เสียงเปิด เลื่อน ปิด จึงเป็นเสียงกระเป๋า */
 const BGU={n:0,P:null,lv:0,g:null,cur:null,i2:0,q:'',err:0,last:'',use:0};
 const bErr=(w,e)=>{BGU.err++;BGU.last=w+' '+((e&&e.message)||e);try{bugLog('กระเป๋า',BGU.last)}catch(x){}};
 const BQN=5,bStr=t=>typeof t==='string'&&!!t.trim()&&!/undefined|NaN|\[object/.test(t),bNorm=t=>String(t==null?'':t).replace(/\s+/g,'').toLowerCase();
 const BUOK=o=>!!o&&typeof o==='object'&&!Array.isArray(o)&&!!o.u&&typeof o.u==='object'&&!Array.isArray(o.u);
 const BUKEY=/^(x|mw|rj):\S{1,60}$/,BUV=v=>Number.isInteger(v)&&v>0&&v<=1e6;
 const bUsed=(w,id)=>{try{const k=w+':'+id;if(!BUKEY.test(k))return;if(!BUOK(S.bg225))S.bg225={u:{}};const u=S.bg225.u;u[k]=Math.min(1e6,(BUV(u[k])?u[k]:0)+1);BGU.use++;
   const ks=Object.keys(u);if(ks.length>60)ks.sort((a,b)=>u[a]-u[b]).slice(0,ks.length-60).forEach(z=>{delete u[z]})}catch(e){bErr('นับของที่ใช้บ่อย',e)}};
 const bAll=P=>{let L=[];try{L=P.all();if(!Array.isArray(L))L=[]}catch(e){bErr('อ่านของ '+P.w,e);L=[]}return L.filter(x=>x&&typeof x.id==='string'&&bStr(x.t))};
 const bMoney=(P,full)=>{try{const m=P.money(full);return m&&bStr(m.t)?m:null}catch(e){bErr('อ่านเงิน '+P.w,e);return null}};/* full = ขอรายการในหน้าเงินด้วย (โลกผู้ฝึกตน) ตัวตรวจไม่ขอ จึงไม่ต้องสร้างคำอธิบายของทุกชิ้นทุก 4 วินาที */
 const bGrp=(P,g,all)=>{all=all||bAll(P);if(g.k==='all')return all;
  if(g.k==='fav'){const u=BUOK(S.bg225)?S.bg225.u:{},f=x=>BUV(u[P.w+':'+x.id])?u[P.w+':'+x.id]:0;return all.filter(x=>f(x)>0).sort((a,b)=>f(b)-f(a)).slice(0,10)}
  if(g.k==='q'){const n=bNorm(g.q);return n?all.filter(x=>bNorm(x.n||x.t).includes(n)):[]}
  if(g.k==='$'){const m=bMoney(P,1);return m&&Array.isArray(m.L)?m.L.filter(x=>x&&typeof x.id==='string'&&bStr(x.t)):[]}
  return all.filter(x=>x.c===g.c)};
 const bName=(P,g)=>g.k==='all'?'ของทั้งหมด':g.k==='fav'?'ของที่ใช้บ่อย':g.k==='q'?'ผลค้นหา '+g.q:g.k==='$'?((bMoney(P)||{}).n||'เงิน'):((P.cats.find(c=>c[0]===g.c)||[0,'ของอื่นๆ'])[1]);
 const bSame=(a,b)=>!!a&&!!b&&a.k===b.k&&a.c===b.c&&a.q===b.q;
 const bL1=P=>{const all=bAll(P),L=[],m=bMoney(P);if(m)L.push({t:m.t,a:'$'});
  const fav=bGrp(P,{k:'fav'},all);if(fav.length)L.push({t:'ของที่ใช้บ่อย '+fav.length+' อย่าง',a:'g',g:{k:'fav'}});
  if(all.length){L.push({t:'ของทั้งหมด '+all.length+' อย่าง',a:'g',g:{k:'all'}});P.cats.forEach(c=>{const n=all.filter(x=>x.c===c[0]).length;if(n)L.push({t:c[1]+' '+n+' อย่าง',a:'g',g:{k:'c',c:c[0]}})})}
  if(all.length>=BQN)L.push({t:'ค้นหาของในกระเป๋า พิมพ์ชื่อบางส่วน',a:'find'});return L};
 const bX=P=>!!P&&P.w==='x',bSnd=n=>{try{sfx(n||'bagmove')}catch(e){}};
 const bSet=(P,lv,t,items,i,o)=>{mode='menu';mn=Object.assign({t,items,i:Math.max(0,Math.min(i|0,items.length-1)),bag:lv},o||{});
  if(bX(P)){mn.bagX=1;mn.bk=()=>{const y=mn&&mn.items[mn.i];if(y&&y.id)invDel({id:y.id})}}/* Delete ทิ้งของ (ตัวรับปุ่มเรียก mn.bk เมื่อไม่มี mn.del เมนูโทรศัพท์จึงไม่ขึ้นแผงเลือกแบบเดิม) */
  BGU.P=P;BGU.lv=lv;try{setTimeout(renderMob,0)}catch(e){}};
 const pg1=(P,sel,how,msg)=>{const L=bL1(P);BGU.g=null;BGU.cur=null;
  if(!L.length){if(mode==='menu'&&mn&&mn.bag){mode='play';mn=null}return say((msg?msg+' ':'')+P.empty,1)}
  const o={ent:x=>e1(P,x)};if(bX(P))o.bagX=1;
  if(how==='open'){BGU.n++;BGU.P=P;BGU.lv=1;o.bag=1;return menu(P.t,L,o)}
  let i=0;if(sel){const j=L.findIndex(x=>x.a===sel.a&&(sel.a!=='g'||bSame(x.g,sel.g)));if(j>=0)i=j}
  bSet(P,1,P.t,L,i,o);if(how){bSnd();say((msg?msg+' ':'')+'หน้าแรกของกระเป๋า '+mn.items[mn.i].t,1)}};
 const pg2=(P,g,keep,how,snd)=>{const all=bAll(P),G=bGrp(P,g,all),nm=bName(P,g);
  if(!G.length){const msg=g.k==='q'?'ไม่พบ '+g.q+' ในกระเป๋า':how==='go'?'ไม่มีของใน'+nm:'';return pg1(P,g.k==='q'?{a:'find'}:g.k==='$'?{a:'$'}:{a:'g',g:{k:'all'}},how||msg?'back':'',msg)}
  const L=G.map(x=>({t:x.t,id:x.id,x}));let i=0;
  if(how!=='go'&&bSame(BGU.g,g))i=(mode==='menu'&&mn&&mn.bag===2)?mn.i:(BGU.i2|0);
  if(typeof keep==='string'){const j=L.findIndex(y=>y.id===keep);if(j>=0)i=j}
  BGU.g=g;BGU.cur=null;
  bSet(P,2,'กระเป๋า '+nm,L,i,{ent:y=>e2(P,y),back:()=>pg1(P,g.k==='q'?{a:'find'}:g.k==='$'?{a:'$'}:{a:'g',g},'back'),backT:'กลับหน้าแรกของกระเป๋า'});
  if(how==='go'){bSnd(snd);say(nm+' '+L.length+' อย่าง '+mn.items[mn.i].t,1)}else if(how==='back'){bSnd();say('กลับ'+nm+' '+mn.items[mn.i].t,1)}};
 const e1=(P,x)=>{if(!x)return;if(x.a==='$'){const m=bMoney(P);if(m&&m.pg)return pg2(P,{k:'$'},null,'go');return say(x.t,1)}
  if(x.a==='g')return pg2(P,x.g,null,'go');if(x.a==='find')return bFind(P)};
 const e2=(P,y)=>{if(!y)return;const x=y.x||y;BGU.i2=mn?mn.i|0:0;
  if(bX(P)&&BGU.g&&BGU.g.k==='$'){BGU.cur=x;return invEnt({id:x.id})}/* เงินและหินวิญญาณ ทำงานแบบเดิม (แลกเหรียญ ดูดซับหิน เลือกจำนวน) */
  let A=[];try{A=(P.acts(x)||[]).filter(a=>a&&bStr(a.t)&&typeof a.f==='function')}catch(e){bErr('เมนูของ '+P.w,e)}
  if(!A.length)return say(x.t,1);if(A.length===1)return bRun(P,x,A[0]);return pg3(P,x,A)};
 const pg3=(P,x,A)=>{BGU.cur=x;bSet(P,3,'กระเป๋า '+x.t,A.map(a=>({t:a.t,id:x.id,a})),0,{ent:z=>{if(z&&z.a)bRun(P,x,z.a)},back:()=>pg2(P,BGU.g||{k:'all'},x.id,'back'),backT:'กลับรายการของ'});
  BGU.cur=x;bSnd();say(x.t+' เลือกสิ่งที่จะทำ '+A.length+' อย่าง '+A[0].t,1)};
 const bRun=(P,x,a)=>{try{BGU.cur=x;if(a.u)bUsed(P.w,x.id);if(bX(P))QTY.back={id:x.id,i:BGU.i2|0};a.f(x)}catch(e){bErr('ทำ '+String(a.t),e);return say('ทำไม่สำเร็จ ลองใหม่อีกครั้ง',1)}
  if(!a.stay&&!bX(P)&&mode==='menu'&&mn&&mn.bag)pg2(P,BGU.g||{k:'all'},x.id,'')};/* โลกผู้ฝึกตนกลับหน้าหมวดผ่าน invMenu(id) ของเดิม โลกอื่นกลับตรงนี้ เงียบๆ */
 const bFind=P=>{try{BGU.q='';ask('พิมพ์ชื่อของที่จะหาในกระเป๋า บางส่วนก็ได้ แล้วกด Enter',v=>{try{const q=String(v==null?'':v).trim().slice(0,40);BGU.q=q;
    if(!q)return pg1(P,{a:'find'},'back','ยกเลิกการค้นหา');return pg2(P,{k:'q',q},null,'go')}catch(e){bErr('ค้นของในกระเป๋า',e)}},{ok:'ค้นหา'})}catch(e){bErr('ค้นของในกระเป๋า',e)}};
 const bTab=dir=>{const P=BGU.P;if(!P)return;const all=bAll(P),C=P.cats.filter(c=>all.some(x=>x.c===c[0]));if(!C.length)return say('ยังไม่มีของในกระเป๋า',1);
  const g=mn.bag>=2?BGU.g:(mn.items[mn.i]&&mn.items[mn.i].g);let k=g&&g.k==='c'?C.findIndex(c=>c[0]===g.c):-1;
  k=k<0?(dir>0?0:C.length-1):(k+dir+C.length)%C.length;pg2(P,{k:'c',c:C[k][0]},null,'go')};
 document.addEventListener('keydown',e=>{try{if(e.key!=='Tab'||e.ctrlKey||e.metaKey||e.altKey)return;if(!(mode==='menu'&&mn&&mn.bag))return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;bTab(e.shiftKey?-1:1)}catch(x){bErr('ปุ่ม Tab ในกระเป๋า',x)}},true);
 /* ตัวตรวจข้อมูลที่แต่ละโลกส่งมา (ตัวตรวจ CHK ของโลกนี้ และกฎ b_bag225 ของโลกปัจจุบันเรียก) */
 const bOk=P=>{try{if(!P||!/^(x|mw|rj)$/.test(P.w)||!bStr(P.t)||!bStr(P.empty)||!Array.isArray(P.cats)||typeof P.all!=='function'||typeof P.acts!=='function'||typeof P.money!=='function')return false;
   const ks=P.cats.map(c=>c&&c[0]);if(new Set(ks).size!==ks.length||P.cats.some(c=>!Array.isArray(c)||!bStr(c[1])))return false;
   const L=P.all();if(!Array.isArray(L))return false;for(const x of L){if(!x||typeof x.id!=='string'||!x.id||!bStr(x.t)||ks.indexOf(x.c)<0)return false}
   for(const x of L.slice(0,12)){const A=P.acts(x);if(!Array.isArray(A)||A.some(a=>!a||!bStr(a.t)||typeof a.f!=='function'))return false}
   const m=P.money();if(m!=null&&(!bStr(m.t)||m.L!==undefined))return false;return true}catch(e){return false}};
 /* ---------- โลกผู้ฝึกตน ---------- */
 const XC=[[2,'อาวุธ'],[3,'ชุดเกราะและเครื่องประดับ'],[4,'โอสถ สมุนไพร และของกิน'],[5,'วัตถุดิบ'],[6,'คัมภีร์วิชา'],[7,'ของอื่นๆ เช่น ยันต์ หีบ เรือ โฉนด'],[8,'วิญญาณอุปกรณ์ หินล้างวิญญาณ และเศษหิน']];
 const xCat=id=>{if(id==='$a')return 3;if(id.indexOf('$sl')===0)return 8;const d=I[id];if(!d)return 7;const u=d.u;if(u==='slsh'||u==='slst')return 8;if(u==='eq')return 2;if(u==='arm'||u==='acc')return 3;if(u==='hp'||u==='qi'||u==='xp'||u==='fd')return 4;if(u==='m')return 5;if(u==='sk')return 6;return 7};
 const XV={fd:'กิน',acc:'สวมเครื่องประดับ',box:'เปิดหีบ',slsh:'หลอมเศษเป็นหินล้างวิญญาณ',arm:'สวมชุดเกราะ',eq:'ถืออาวุธนี้',ps:'ตั้งสำนักตรงนี้',psmv:'ย้ายสำนักมาตรงนี้',esc:'ใช้ยันต์',ward:'ใช้ยันต์',sk:'อ่านคัมภีร์เรียนวิชา'};
 const xMon=id=>id==='$c'||id==='$s'||STN23.some(q=>q[0]===id);
 const PX={w:'x',t:'กระเป๋า',empty:'กระเป๋าว่างเปล่า',cats:XC,
  money:full=>{let t='เงินและหินวิญญาณ เหรียญทอง '+S.coin+' เหรียญ หินวิญญาณ '+Math.floor(S.gold/100)+' ก้อน';STN23.forEach(s=>{const n=S[s[2]]||0;if(n>0)t+=' '+s[1]+' '+n+' ก้อน'});
   const m={t,n:'เงินและหินวิญญาณ',pg:1};if(full)m.L=invItems().filter(x=>x&&xMon(x.id));return m},
  all:()=>{const L=[];if(S.arm&&I[S.arm])L.push({id:'$a',n:I[S.arm].n,t:'สวมอยู่ '+I[S.arm].n,c:3});
   (Array.isArray(S.inv)?S.inv:[]).forEach(s=>{const d=s&&I[s.id];if(!d)return;L.push({id:s.id,n:d.n,t:d.n+' จำนวน '+s.q+(d.u==='eq'?' โจมตี +'+d.atk:''),c:xCat(s.id)})});
   try{slBag().forEach(o=>{if(slOk(o)){const t=slLine(o);L.push({id:'$sl'+o.u,n:t,t:t+(S.step<o.st?' ต้องถึง'+realmName(o.st):''),c:8})}})}catch(e){bErr('อ่านวิญญาณอุปกรณ์',e)}return L},
  acts:x=>{const id=x.id;if(id==='$a')return [{t:'ฟังรายละเอียด',f:()=>invEnt({id:'$a'})}];
   if(id.indexOf('$sl')===0)return [{t:'ฝังในอุปกรณ์ที่สวมอยู่',f:()=>slBagEnt(id)},{t:'ดูค่าและช่วงต่ำสุดสูงสุด',stay:1,f:()=>slBagLR('right',{id})},
    {t:'ล้างค่าใหม่ ใช้หินล้างวิญญาณ 1 ก้อน',f:()=>slBagLR('left',{id})},{t:'สลายวิญญาณ ได้เศษหินคืน',f:()=>slDisAsk(id)}];
   const d=I[id],s=Array.isArray(S.inv)&&S.inv.find(a=>a&&a.id===id);if(!d||!s)return [];const A=[],info=d.u==='m'||d.u==='slst'||d.u==='pf'||/^lk\d$/.test(id);
   if(!info)A.push({t:CONS(d)?verbOf(id)+(s.q>=2?' เลือกจำนวนได้':''):(XV[d.u]||'ใช้'),u:1,f:()=>useAsk(id)});
   A.push({t:'ฟังรายละเอียด',stay:1,f:()=>say(d.n+' จำนวน '+s.q+' '+descOf(id),1)});
   if(window.__XFG)A.push({t:'ส่งให้ผู้เล่นที่ยืนใกล้',f:()=>window.__XFG.bag({id})});A.push({t:'ทิ้ง',f:()=>invDel({id})});return A}};
 const bDir=P=>{BGU.n++;return bAll(P).length?pg2(P,{k:'all'},null,'go','bagopen'):pg1(P,null,'open')};/* รอบ 231: กด I เจอรายการของทั้งหมดเลย หน้าแรกอยู่หลัง Esc */
 const bX1=keep=>{const P=PX;if(!keep)return bDir(P);if(BGU.P===P&&BGU.lv>=2&&BGU.g)return pg2(P,BGU.g,typeof keep==='string'?keep:(BGU.cur&&BGU.cur.id),'');
  return pg1(P,(mode==='menu'&&mn&&mn.bag===1)?mn.items[mn.i]:null,'')};
 window.__BAGU={v:225,BGU,PX,BQN,ok:bOk,L1:bL1,grp:bGrp,norm:bNorm,used:bUsed,tab:bTab,
  open:P=>{try{if(!P||typeof P.all!=='function')throw new Error('ข้อมูลกระเป๋าไม่ครบ');return bDir(P)}catch(e){bErr('เปิดกระเป๋า',e);throw e}},
  x:keep=>{try{return bX1(keep)}catch(e){bErr('กระเป๋าโลกผู้ฝึกตน',e);throw e}},
  xCat:c=>{try{BGU.P=PX;return pg2(PX,{k:'c',c},null,'go','bagopen')}catch(e){bErr('เปิดหมวด',e);return invMenu()}}};
 /* ---------- ตัวตรวจ ตัวซ่อม ตัวตรวจตอนเริ่ม ---------- */
 const BUBAD=()=>{const b=S.bg225;return b!==undefined&&(!BUOK(b)||Object.keys(b.u).length>60||Object.keys(b.u).some(k=>!BUKEY.test(k)||!BUV(b.u[k])))};
 CHK.push(()=>{const o=[];try{if(BGU.err)o.push('กระเป๋า: ผิดพลาด '+BGU.err+' ครั้ง '+BGU.last);if(typeof S!=='undefined'&&S&&BUBAD())o.push('กระเป๋า: ข้อมูลของที่ใช้บ่อยในเซฟเสีย');
   if(mode==='menu'&&mn&&mn.bag){if(!Array.isArray(mn.items)||!mn.items.length||mn.items.some(x=>!x||!bStr(x.t)))o.push('กระเป๋า: หน้ากระเป๋าว่างหรือมีบรรทัดเสีย');if(!BGU.P)o.push('กระเป๋า: ไม่รู้ว่าเป็นกระเป๋าของโลกไหน');
    if(mn.bag>=2&&(!BGU.g||typeof mn.back!=='function'))o.push('กระเป๋า: หน้าหมวดไม่รู้หมวดหรือไม่มีทางย้อนกลับ');if(!/^กระเป๋า/.test(String(mn.t)))o.push('กระเป๋า: หัวหน้ากระเป๋าไม่ขึ้นต้นด้วย กระเป๋า')}
   if(typeof S!=='undefined'&&S&&Array.isArray(S.inv)&&!bOk(PX))o.push('กระเป๋าโลกผู้ฝึกตน: ข้อมูลของไม่ครบหรือหมวดผิด');}catch(e){o.push('กระเป๋า: ตัวตรวจพัง '+e.message)}return o});/* ข่าว F5 และคู่มือละเอียดรอบ 225 อยู่ใน src/modern/systems/bodySystem.js (วางหลังเกมเริ่ม กฎ b_news225 b_guide225) */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(BGU.err){BGU.err=0;fx.push(['bag225','กระเป๋าเคยผิดพลาด ล้างตัวนับแล้ว '+BGU.last])}
   if(typeof S!=='undefined'&&S&&BUBAD()){if(!BUOK(S.bg225))S.bg225={u:{}};else{const u=S.bg225.u;Object.keys(u).forEach(k=>{if(!BUKEY.test(k)||!BUV(u[k]))delete u[k]});const ks=Object.keys(u);if(ks.length>60)ks.sort((a,b)=>u[a]-u[b]).slice(0,ks.length-60).forEach(k=>{delete u[k]})}fx.push(['bag225b','ซ่อมข้อมูลของที่ใช้บ่อยในเซฟ'])}
   if(mode==='menu'&&mn&&mn.bag&&(!Array.isArray(mn.items)||!mn.items.length||!BGU.P)){mode='play';mn=null;fx.push(['bag225c','ปิดหน้ากระเป๋าที่ว่างหรือไม่รู้โลก'])}}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if(typeof invMenu!=='function'||!String(invMenu).includes('__BAGU'))is.push('กระเป๋า: invMenu ไม่ได้ใช้กระเป๋ากลาง');
   if(typeof useAsk!=='function'||!String(useAsk).includes('!mn.bag'))is.push('กระเป๋า: useAsk ยังดูแค่ชื่อหัวกระเป๋า');if(!bOk(PX))is.push('กระเป๋าโลกผู้ฝึกตน: ข้อมูลไม่ครบ');
   const L=bL1(PX);if(!L.length||L[0].a!=='$')is.push('กระเป๋า: หน้าแรกไม่มีบรรทัดเงิน');if(typeof invItems!=='function'||invItems().some(x=>x&&x.id==='$cat'))is.push('กระเป๋า: ตัวห่อแบ่งหมวดเดิมยังอยู่');
   if(window.__BAGC!==undefined)is.push('กระเป๋า: ตัวแปรกระเป๋าแบ่งหมวดเดิมยังอยู่')}catch(e){is.push('กระเป๋า: ตัวตรวจตอนเริ่มพัง '+e.message)}});
