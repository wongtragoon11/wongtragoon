// ส่องกล้องดูเพื่อน (รอบ 318 ผู้บงการสั่ง 25 ธ.ค. 2569 12:13 "สามารถส่องกล้องหากันได้ มีเสียงส่องกล้อง เสียงหยุดดูกล้อง ดูว่าเพื่อนตัวเองอยู่ที่ไหน")
// ระบบเพื่อน (คำขอ รับ ไม่รับ รายชื่อ เมนูใน F6) อยู่ที่ sect-npc-system.js ส่วน 002410 ไฟล์นี้มีแต่การส่องกล้อง
// วิธีทำงาน: เซิร์ฟเวอร์ตัดสินว่าส่องได้หรือไม่และบอกว่าเพื่อนอยู่ไหน (server/src/friends.js คำสั่ง cam) เครื่องนี้ย้ายเฉพาะหูไปที่เพื่อน (EAR ใน audio-engine.js ส่วน 000435)
//   ตัวยังยืนที่เดิม ตำแหน่งที่ส่งขึ้นเซิร์ฟเวอร์ เซฟ การต่อสู้ และเมนูอื่นไม่ถูกแตะ
// ได้ยินอะไร: เสียงของสถานที่ เพลง อากาศ อสูร รถ และผู้คนรอบเพื่อน จากช่องตำแหน่ง 9 ช่องรอบเพื่อน แบบเดียวกับที่ฟังรอบตัวเอง (คัดลอกวิธีอ่านแถวจาก subNear กับ psFol ใน security-guard.js)
// ส่องอยู่ได้ตราบที่เมนูส่องกล้องยังเปิด ทุกทางที่จบ (กดหยุด ถูกโจมตี เน็ตหลุด เพื่อนปิด เพื่อนออก) ผ่าน stop() ที่เดียว จึงไม่มีทางที่หูค้างอยู่ที่เพื่อน

//#region [game 003060] รอบ 318: ส่องกล้องดูเพื่อน | window.__CM318 HOOK.cam318 HOOK.camL
try{(()=>{
 const N='ส่องกล้อง',TT='เพื่อนและส่องกล้อง รอบ 318',CELL=/^-?\d{1,4}_-?\d{1,4}$/;
 const CM=window.__CM318={on:0,busy:0,u:'',n:'',c:'',x:0,y:0,z:'',zs:0,a:'',t:0,seen:0,hp:1,ask:0,mn:null,mg:0,re:null,up:0,subs:{},data:{},h0:0,st:0,en:0,rx:0,mv:0,err:0,last:'',fix:0,tk:Date.now(),wk:Date.now(),lg:Date.now(),t0:Date.now(),iv:0};
 const er=(w,e)=>{CM.err++;CM.last=w+': '+String(e&&(e.message||e)).slice(0,90);try{bugLog(N,CM.last)}catch(x){}};
 const FR=()=>HOOK.fr318||null,snd=(k,g)=>{try{return HOOK.snd18?HOOK.snd18(k,g||.8):false}catch(e){return false}};
 const net=()=>{try{const v=HOOK.vc&&HOOK.vc(),M=v&&v.MP;return M&&M.ready&&!M.failed&&!window.__MP_OFF&&!window.__DUP&&M.rt&&M.rdb&&M.auth&&M.auth.currentUser?M:null}catch(e){return null}};
 const thai=()=>{try{const T=window.__TH267,m=T&&T.on&&T.m;return m&&typeof m.thaiState==='function'?m.thaiState():null}catch(e){return null}};
 /* ---------- ช่องตำแหน่งรอบเพื่อน ---------- */
 const cellOf=(x,y)=>Math.floor(x/40)+'_'+Math.floor(y/40),around=c=>{const a=String(c).split('_').map(Number),L=[];if(!CELL.test(String(c)))return L;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)L.push((a[0]+i)+'_'+(a[1]+j));return L};
 const num=(v,d)=>typeof v==='number'&&Number.isFinite(v)?v:d,str=(v,k)=>typeof v==='string'?v.slice(0,k):'';
 /* แถวเดียวกับที่ subNear อ่าน ยกเว้นช่องที่มีผลกับการต่อสู้ (bd pv pw) เพราะเราไม่ได้อยู่ที่นั่นจริง cam = มาจากการส่อง */
 const rowOf=(id,v,c)=>v&&typeof v==='object'&&typeof v.x==='number'&&typeof v.y==='number'&&typeof v.t==='number'&&Number.isFinite(v.x)&&Number.isFinite(v.y)?{id,n:String(v.n||'ผู้ฝึกตน').slice(0,20),x:v.x,y:v.y,t:v.t,c,a:str(v.a,48),q:num(v.q,0)>0?v.q:0,lv:num(v.lv,-1),pv:0,z:str(v.z,20),sb:v.sb||null,bd:null,hl:v.hl||null,pw:0,sh:str(v.sh,40),pg:str(v.pg,40),ch:str(v.ch,90),pt:Array.isArray(v.pt)?v.pt.slice(0,13):(v.pt&&typeof v.pt==='object'?[0,1,2,3,4,5,6,7,8,9,10,11,12].map(i=>v.pt[i]):null),cam:1}:null;
 const folOf=(m,id,v,c)=>{if(!v||!Array.isArray(v.fl)||typeof v.sn!=='string')return;const cl=(t,k)=>String(t).replace(/[^฀-๿a-zA-Z0-9 ]/g,'').trim().slice(0,k),ow=cl(v.n||'ผู้ฝึกตน',20)||'ผู้ฝึกตน',sn=cl(v.sn,16);if(!sn)return;
  v.fl.slice(0,12).forEach((f,j)=>{if(!Array.isArray(f)||typeof f[0]!=='string'||!(num(f[2],-1)>=0&&num(f[3],-1)>=0))return;const n=cl(f[0],16);if(n)m[id+'~'+j]={id:id+'~'+j,n,x:f[2],y:f[3],t:v.t,c,a:'',q:0,lv:num(f[4],-1),pv:0,z:str(f[5],20)||str(v.z,20),md:str(f[6],6)||'fol',npc:1,sn,rk:f[1]==='e'?'e':'d',ow,sh:str(v.sh,40),cam:1}})};
 const cams=()=>{if(!CM.on)return [];const o={};Object.keys(CM.data).forEach(c=>{const m=CM.data[c];Object.keys(m).forEach(id=>{const v=m[id];if(!o[id]||v.t>o[id].t)o[id]=v})});return Object.values(o)};
 /* ฝั่งคนถูกส่อง: แถวธงเก่าหมดอายุ (t 0 ไม่มีระบบไหนนับเป็นคน) ทำให้ตัวส่งตำแหน่งรู้ว่ามีคนฟังก้าวของเราอยู่ เดินคนเดียวก็ส่งทุกก้าว (nobody ใน security-guard.js ไม่มีใครในรายชื่อส่งวินาทีละครั้ง) */
 const WT={},SEEN={id:'~cam',cam:2,t:0,x:0,y:0},seenBy=()=>Object.keys(WT).some(u=>WT[u].w==='on'),camL=()=>cams().concat(seenBy()?[SEEN]:[]);
 const feed=()=>{try{window.__XLIVE=(Array.isArray(window.__XLIVE)?window.__XLIVE:[]).filter(v=>v&&!v.cam).concat(camL());if(HOOK.liveRefresh)HOOK.liveRefresh()}catch(e){er('ส่งคนรอบเพื่อนให้ระบบเสียง',e)}};
 const drop=c=>{const f=CM.subs[c];delete CM.subs[c];delete CM.data[c];if(typeof f==='function')try{f()}catch(e){}};
 const got=(c,sn)=>{try{if(!CM.on||!CM.subs[c])return;const m={};sn.forEach(us=>{const id=String(us.key),v=us.val(),r=rowOf(id,v,c);if(r){m[id]=r;folOf(m,id,v,c)}});CM.data[c]=m;CM.rx++;if(m[CM.u])follow(m[CM.u]);feed()}catch(e){er('รับตำแหน่งรอบเพื่อน',e)}};
 const aim=c=>{const M=net();if(!M||!CELL.test(String(c)))return false;const L=around(c);CM.c=c;Object.keys(CM.subs).forEach(k=>{if(!L.includes(k))drop(k)});
  L.forEach(k=>{if(CM.subs[k])return;CM.subs[k]=1;const un=M.rt.onValue(M.rt.ref(M.rdb,'presence/'+k),sn=>got(k,sn),e=>er('ฟังช่องรอบเพื่อน',e));if(CM.subs[k])CM.subs[k]=un;else if(typeof un==='function')un()});return true};
 /* ---------- หูตามเพื่อน: ก้าวเดียวขยับเสียงยาวทันทีแบบเดียวกับที่ตัวเองเดิน ข้ามเขตหรือย้ายไกลจัดเสียงของที่ใหม่ทั้งชุด ---------- */
 const whole=()=>{try{if(HOOK.ear&&HOOK.ear.go)HOOK.ear.go()}catch(e){er('จัดเสียงสถานที่',e)}try{const M=window.__MW;if(M&&typeof M.tick==='function')M.tick()}catch(e){er('จัดเสียงโลกปัจจุบัน',e)}};
 const steps=()=>{CM.mv++;(Array.isArray(HOOK.stepAu)?HOOK.stepAu:[]).forEach(f=>{if(f&&f.ear!==0)try{f()}catch(e){}})};/* f.ear===0 = งานของตัวเอง ไม่ใช่ของหู */
 const zN=(x,y)=>{try{const z=zoneAt(x,y);return z?[z.id,String(z.n||'')]:['','']}catch(e){return ['','']}};
 const follow=v=>{if(!(v.t>=CM.t))return;CM.t=v.t;CM.a=v.a||'';CM.seen=Date.now();const mv=v.x!==CM.x||v.y!==CM.y,far=Math.hypot(v.x-CM.x,v.y-CM.y)>30;CM.x=v.x;CM.y=v.y;const h=EAR.h,z0=CM.z;EAR.set(v.x,v.y,S.f,/^F/.test(CM.a)?1:0);
  const z=zN(v.x,v.y),nx=z[0]!==z0;CM.z=z[0];const c=cellOf(v.x,v.y);if(c!==CM.c)aim(c);if(nx||far||EAR.h!==h)whole();else if(mv)steps();
  if(nx&&z0&&z[1]&&Date.now()-CM.zs>1500){CM.zs=Date.now();say(CM.n+' ไปที่ '+z[1])}};
 /* ---------- ส่องได้ไหมจากฝั่งเรา: ตัวต้องยืนอยู่เฉยๆ ในที่ไม่มีใครไล่ตี ---------- */
 const ride=()=>{if(S.fl||S.boat)return true;const M=window.__MW,s=M&&M.sys;return !!s&&['car','bike','train','rail','isle'].some(k=>{try{return !!(s[k]&&typeof s[k].on==='function'&&s[k].on())}catch(e){return false}})};
 const threat=()=>{try{const z=zoneAt(S.x,S.y);if(!z||z.safe||z.mw)return null;return MS.find(m=>m&&!m.dead&&m.z===z.id&&m.ai&&m.ai.st==='chase'&&MD[m.k]&&Math.hypot(m.x-S.x,m.y-S.y)<=14)||null}catch(e){return null}};
 const pvp=()=>{try{return !!(HOOK.jd&&HOOK.jd.pvpNow&&HOOK.jd.pvpNow())}catch(e){return false}};
 const noCam=()=>{if(!(S.hp>0))return 'ตอนนี้ส่องกล้องไม่ได้';if(TB.on)return 'กำลังรับทัณฑ์สายฟ้า ส่องกล้องไม่ได้';if(CAST.on)return 'กำลังร่ายวิชา รอสักครู่';if(S.fl||S.boat)return 'ลงถึงพื้นก่อน จึงส่องกล้องได้';if(ride())return 'ลงจากรถก่อน จึงส่องกล้องได้';if(pvp())return 'เพิ่งสู้กับผู้เล่น รอสิบวินาทีก่อน';const m=threat();return m?'มี'+MD[m.k].n+'ไล่อยู่ ส่องกล้องไม่ได้':''};
 const hpR=()=>{try{const m=mhp();return m>0&&Number.isFinite(S.hp)?S.hp/m:1}catch(e){return 1}};
 /* ---------- เริ่ม ---------- */
 const start=async(u,n,re)=>{const F=FR();if(!F)return say('ส่องกล้องใช้ไม่ได้ตอนนี้',1);n=F.clean(n,20)||'เพื่อน';if(CM.busy)return;const w=noCam();if(w)return say(w,1);if(!net())return say(F.wtx('off'),1);
  if(CM.on)stop('swap');CM.busy=Date.now();const h=mn,late=setTimeout(()=>{if(CM.busy)say('กำลังเปิดกล้อง',1)},700);let r=null;try{r=await F.call({o:'cam',a:'on',u})}catch(e){er('ขอส่องกล้อง',e)}finally{clearTimeout(late);CM.busy=0}
  if(!r||r.ok!==1)return say(F.wtx(r&&r.w,n),1);
  const w2=noCam(),gone=!(mode==='menu'&&mn===h)&&mode!=='play';/* ระหว่างรอผู้เล่นไปพิมพ์หรือยืนยันอย่างอื่นแล้ว ไม่เปิดกล้องขึ้นมาขวาง */
  if(w2||gone||!net()||!Number.isFinite(r.x)||!Number.isFinite(r.y)){F.call({o:'cam',a:'off'});return w2?say(w2,1):undefined}
  begin(u,F.clean(r.n,20)||n,r,re)};
 const begin=(u,n,r,re)=>{const z=zN(r.x,r.y),st=thai();Object.assign(CM,{on:1,u,n,c:'',x:r.x,y:r.y,z:z[0],zs:Date.now(),a:'',t:0,seen:Date.now(),hp:hpR(),h0:+S.hp||0,ask:0,re:typeof re==='function'?re:null,up:st?st.upAt:0,data:{},mg:0});CM.st++;
  EAR.set(r.x,r.y,S.f,0);EAR.on=1;aim(CELL.test(String(r.c))?r.c:cellOf(r.x,r.y));whole();feed();snd('r_camon_1',.8);openM(0);say(n+' '+place()+hint(),1)};
 const place=()=>{const F=FR();return F?F.place(CM.x,CM.y,CM.u):''},hint=()=>{try{return window.__MW.hint('cam318','กด Esc หยุดดู','แตะ หยุดดู เมื่อพอแล้ว')}catch(e){return ''}};
 /* ---------- เมนูระหว่างส่อง: R บอกที่อยู่ของเพื่อน Esc หยุด บนโทรศัพท์คือปุ่ม หยุดดู ---------- */
 const live=()=>{if(CM.on)return true;if(mode==='menu'){mode='play';mn=null}say('หยุดส่องกล้องแล้ว',1);return false};/* กล้องหยุดไประหว่างพิมพ์ข้อความ เมนูเก่าที่กลับขึ้นมาต้องปิดได้เสมอ */
 const openM=ix=>{menu(N+' '+CM.n,[{t:'อยู่ที่ไหน'+(isMob?'':' (R)'),a:'w'},{t:'ใครอยู่ใกล้เขา',a:'n'},{t:'ส่งข้อความส่วนตัว',a:'pm'}].concat(isMob?[]:[{t:'หยุดดู (Esc)',a:'off'}]),{i:ix|0,back:()=>{if(live())stop('me')},backT:'หยุดดู',pos:()=>{if(live())say(CM.n+' '+place(),1)},ent:x=>{try{if(!live())return;
    if(x.a==='off')return stop('me');if(x.a==='w')return say(CM.n+' '+place(),1);if(x.a==='n')return say(nearT(),1);
    const P=HOOK.pm28,u=CM.u,n=CM.n;if(!P||typeof P.send!=='function')return say('ส่งข้อความไม่ได้ตอนนี้',1);CM.ask=Date.now();ask('พิมพ์ข้อความถึง '+n,t=>{CM.ask=0;if(!CM.on){mode='play';mn=null}P.send({id:u,n},t);if(CM.on&&mode==='play'){mode='menu';mn=CM.mn}})}catch(e){er('เมนูส่องกล้อง',e);say('ทำรายการไม่สำเร็จ ลองใหม่',1)}}});CM.mn=mn;CM.mg=0};
 const nearT=()=>{const me=net()?net().auth.currentUser.uid:'',z=CM.z,F=FR(),L=cams().filter(v=>!v.npc&&v.id!==CM.u&&v.id!==me&&zN(v.x,v.y)[0]===z).map(v=>({n:F?F.clean(v.n,20)||'ผู้เล่น':'ผู้เล่น',d:Math.hypot(v.x-CM.x,v.y-CM.y)})).filter(v=>v.d<=39).sort((a,b)=>a.d-b.d);return L.length?'ใกล้ '+CM.n+' มี '+L.length+' คน '+L.slice(0,3).map(v=>v.n+' ห่าง '+Math.max(1,Math.round(v.d))+' ก้าว').join(', ')+(L.length>3?' และคนอื่นอีก':''):'ไม่มีผู้เล่นอื่นใกล้ '+CM.n};
 /* ---------- จบ: ที่เดียว คืนทุกอย่างในจังหวะเดียว ---------- */
 const WHY={hurt:()=>'หยุดส่องกล้อง เลือดกำลังลด',pvp:()=>'หยุดส่องกล้อง มีผู้เล่นโจมตี',net:()=>'สายหลุด หยุดส่องกล้องแล้ว',gone:n=>n+' ออกจากเกมแล้ว หยุดส่องกล้อง',perm:n=>n+' ปิดไม่ให้ส่องกล้องแล้ว',cut:n=>'เลิกเป็นเพื่อนกับ '+n+' แล้ว หยุดส่องกล้อง',priv:n=>n+' เข้าที่ส่วนตัว หยุดส่องกล้อง',off:n=>'หยุดดู '+n+' แล้ว'};
 const stop=(w,m)=>{if(!CM.on)return false;const n=CM.n,u=CM.u,re=CM.re,own=mode==='menu'&&mn===CM.mn,srv=w==='gone'||w==='perm'||w==='cut'||w==='priv'||w==='off';CM.on=0;CM.en++;CM.ask=0;CM.re=null;EAR.on=0;Object.keys(CM.subs).forEach(drop);CM.data={};
  try{window.__XLIVE=(window.__XLIVE||[]).filter(v=>v&&!v.cam)}catch(e){}whole();feed();snd('r_camoff_1',.8);if(own){mode='play';mn=null}CM.mn=null;const F=FR();if(!srv&&F)F.call({o:'cam',a:'off'});
  if(w==='swap'||w==='menu')return true;if(w==='me'){try{if(re)re();else if(F)F.back(u)}catch(e){er('กลับเมนูเพื่อน',e)}say(WHY.off(n),1);return true}
  say(w==='mon'?'หยุดส่องกล้อง มี'+(m&&MD[m.k]?MD[m.k].n:'อสูร')+'เข้ามา':(WHY[w]||WHY.off)(n),1);return true};
 /* ---------- เรื่องที่เซิร์ฟเวอร์บอกเอง: ฝั่งคนส่อง (at end) และฝั่งคนถูกส่อง (on off ได้ยินเสียงกับชื่อทุกครั้ง ส่องรัวๆ บอกไม่เกินครั้งละ 3 วินาที) ---------- */
 const wOut=o=>{o.t=Date.now();o.k=o.w;snd(o.k==='on'?'r_camon_1':'r_camoff_1',.7);say(o.n+(o.k==='on'?' ส่องกล้องดูอยู่':' หยุดส่องกล้องแล้ว'))};
 const tellW=(u,n,k)=>{const o=WT[u]||(WT[u]={t:0,k:'off',q:0});o.n=n;const c=o.w!==k;o.w=k;if(c)feed();if(o.q||o.k===k)return;const d=o.t+3000-Date.now();if(d<=0)return wOut(o);o.q=setTimeout(()=>{o.q=0;if(o.w!==o.k)wOut(o)},d)};
 /* ต่อสายใหม่แล้วเซิร์ฟเวอร์บอกรายชื่อคนที่ยังส่องอยู่ คนที่หยุดไประหว่างสายหลุดล้างเงียบๆ */
 const syncW=L=>{let c=0;Object.keys(WT).forEach(u=>{const o=WT[u];if(o.w==='on'&&!L.some(e=>e.u===u)){o.w='off';o.k='off';clearTimeout(o.q);o.q=0;c++}});if(c)feed()};
 const rx=(m,n)=>{if(m.k==='on'||m.k==='off')return tellW(String(m.u),n,m.k);if(!CM.on||m.u!==CM.u)return;if(m.k==='end')return void stop(WHY[m.w]?m.w:'off');
  if(m.k==='at'&&CELL.test(String(m.c))){if(Number.isFinite(m.X)&&Number.isFinite(m.Y))follow({x:m.X,y:m.Y,t:CM.t,a:CM.a});if(CM.on&&CM.c!==m.c)aim(m.c);feed()}};
 /* ---------- ลูป 0.25 วินาที: เมนูปิดเมื่อไรหยุดเมื่อนั้น ถูกโจมตี มีอสูรไล่ เน็ตหลุด หรือไม่ได้ข้อมูลของเพื่อน ---------- */
 const tick=()=>{const now=Date.now();if(now-CM.lg>4000)CM.wk=now;CM.lg=now;CM.tk=now;if(!CM.on)return;
  if(CM.ask){if(mode==='input')return safe(now);const back=mode==='play'&&mn===CM.mn;CM.ask=0;if(back){mode='menu';say('ยังดู '+CM.n+' อยู่')}}/* พิมพ์ข้อความแล้วกดยกเลิก กลับมาส่องต่อ */
  if(!(mode==='menu'&&mn===CM.mn))return void stop('menu');safe(now)};
 const safe=now=>{const r=hpR(),hit=!(S.hp>0)||(S.hp<CM.h0-.5&&r<CM.hp-.0005);CM.hp=r;CM.h0=S.hp;/* เลือดสูงสุดเปลี่ยนเพราะฤทธิ์ของหมด ไม่ใช่ถูกตี ดูทั้งเลือดจริงและส่วนของเลือด */if(hit)return void stop('hurt');if(pvp())return void stop('pvp');const m=threat();if(m)return void stop('mon',m);if(ride()||TB.on)return void stop('menu');
  const st=thai();if(!net()||(st&&(!st.up||st.upAt!==CM.up)))return void stop('net');if(now-CM.seen>25000&&now-CM.wk>25000&&!Object.keys(CM.data).some(c=>CM.data[c][CM.u]))return void stop('gone')};
 const arm=()=>{clearInterval(CM.iv);CM.tk=Date.now();CM.iv=setInterval(()=>{try{tick()}catch(e){er('ลูป',e);if(CM.on)try{stop('menu')}catch(x){}}},250)};arm();
 /* ---------- ข่าว F5 และคู่มือ (คัดลอกแบบจากส่วน 003030) ---------- */
 const GL=['กด F6 เปิดตั้งค่า แบ่งเป็นหมวด เพื่อน อ่านข้อความ เสียง อันดับและบันทึก บนโทรศัพท์คือปุ่ม ตั้งค่าและเพื่อน','กด Shift F1 เลื่อนฟังชื่อผู้เล่นที่ออนไลน์ กด Enter ที่ชื่อ แล้วเลือกดูข้อมูล ส่งข้อความ หรือขอเป็นเพื่อน','ขอเป็นเพื่อนแล้วเขาได้ยินเสียง เลือกรับหรือไม่รับ รับแล้วเป็นเพื่อนกันทั้งสองฝั่ง','เพื่อนส่องกล้องดูกันได้ ได้ยินเสียงรอบตัวเพื่อนเหมือนยืนอยู่ตรงนั้น ตัวเองยังยืนที่เดิม','ระหว่างส่อง กด R ฟังว่าเพื่อนอยู่ที่ไหน กด Esc หยุดดู บนโทรศัพท์แตะ หยุดดู','เพื่อนได้ยินเสียงและรู้ชื่อคนที่ส่องทุกครั้ง ปิดไม่ให้ใครส่องได้ที่ F6 หมวดเพื่อน ตั้งค่าเพื่อน','เพื่อนที่อยู่ในเรือ บ้าน หรือสำนักส่วนตัว ส่องไม่ได้','ถ้าเลือดลด มีอสูรไล่ หรือสายหลุด เกมหยุดส่องให้เอง','ยันต์เรียกสหายในร้านหยกเปลี่ยนชื่อเป็น ยันต์เรียกเพื่อน ใช้ได้เหมือนเดิม'];
 const NL=['ปุ่มเท่ากับเลิกใช้แล้ว รายชื่อเพื่อนย้ายไปอยู่ที่ F6 หมวดเพื่อน','F6 เป็นเมนูตั้งค่าแบ่งหมวด เพื่อน อ่านข้อความ เสียง อันดับและบันทึก','Shift F1 เลื่อนฟังแค่ชื่อผู้เล่น กด Enter ที่ชื่อเพื่อดูข้อมูล ส่งข้อความ หรือขอเป็นเพื่อน','เป็นเพื่อนกันต้องส่งคำขอ อีกฝ่ายได้ยินเสียงแล้วเลือกรับหรือไม่รับ','เพื่อนส่องกล้องดูกันได้ รู้ว่าเพื่อนอยู่ที่ไหนและได้ยินเสียงรอบตัวเขา','คนที่ถูกส่องรู้ทุกครั้ง และปิดไม่ให้ส่องได้','สหายที่เคยจดไว้ยังอยู่ครบ ส่งคำขอได้ที่ F6 หมวดเพื่อน'];
 const old=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !m||+m[1]<318},rdy=()=>typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&NEWS.some(n=>n&&n.gd==='r273'),get=()=>NEWS.find(n=>n&&n.gd==='r318'),top=o=>Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&old(n)?n.id:0));
 const nPut=()=>{if(!rdy())return 0;newsFix();const o=get(),mx=top(o);if(o){if(o.id>mx)return 0;o.id=mx+10;return 1}NEWS.push({id:mx+10,d:'2026-12-25',c:[C_SYS],gd:'r318',h:'รอบ 318: เพื่อน ส่องกล้อง และเมนูตั้งค่าแบบแบ่งหมวด',b:NL.slice()});return 1};
 const gOpen=()=>menu('คู่มือ '+TT,GL.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>x&&x.back?A.guide():say(x?x.t:'',1)});
 const gPut=()=>{let f=0;const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r318!==gOpen){G0.r318=gOpen;f++}const GX=window.__GDX;if(Array.isArray(GX)&&!GX.some(x=>x&&x[0]===TT)){GX.push([TT,GL.slice()]);f++}return f};
 const nBad=()=>{if(!rdy()||Date.now()-CM.t0<20000)return '';newsFix();const n=get();if(!n||n.id<=top(n))return 'ข่าวหายหรือไม่อยู่บนสุดของรอบเก่า';return !window.__GOPEN||window.__GOPEN.r318!==gOpen?'คู่มือหาย':''};
 gPut();setTimeout(()=>{try{nPut();gPut()}catch(e){er('ข่าว',e)}},9000);
 /* ---------- ต่อเข้ากับเกม ---------- */
 const API=Object.freeze({start,stop,rx,CM,WT,camL,syncW,seenBy,rowOf,folOf,around,cellOf,follow,noCam,threat,openM,nearT,tick,arm,WHY,nPut,gPut,nBad,GL,NL,tellW});
 const plug=()=>{HOOK.cam318=API;HOOK.camL=camL};plug();
 /* ---------- ตัวตรวจ ตัวซ่อม และตัวตรวจตอนเริ่ม ---------- */
 const SNDS=['r_camon_1','r_camoff_1','r_frask_1','r_fryes_1'],sBad=()=>{try{const K=window.__AUDIO&&window.__AUDIO.KN;return K&&K.pack?SNDS.find(k=>!K.url[k])||'':''}catch(e){return ''}};
 CHK.push(()=>{const o=[];try{const now=Date.now();if(now-CM.lg>4000)CM.wk=now;CM.lg=now;
   if(!CM.on&&EAR.on)o.push(N+': หยุดส่องแล้วแต่หูยังอยู่ที่เพื่อน');if(CM.on&&!EAR.on)o.push(N+': ส่องอยู่แต่หูไม่ได้ย้าย');if(EAR.in)o.push(N+': สลับตำแหน่งหูค้าง');
   if(now-Math.max(CM.tk,CM.wk)>12000)o.push(N+': ลูปหยุดเดิน');if(CM.busy&&now-CM.busy>20000)o.push(N+': ขอเปิดกล้องค้าง');
   if(CM.on){if(Object.keys(CM.subs).length!==9)o.push(N+': ฟังช่องรอบเพื่อนไม่ครบ 9 ช่อง');if(!CM.ask&&!(mode==='menu'&&mn===CM.mn)){if(!CM.mg)CM.mg=now;else if(now-CM.mg>3000)o.push(N+': เมนูปิดแล้วแต่ยังส่องอยู่')}else CM.mg=0}
   else{if(Object.keys(CM.subs).length)o.push(N+': หยุดส่องแล้วแต่ยังฟังช่องของเพื่อน');if((window.__XLIVE||[]).some(v=>v&&v.cam===1))o.push(N+': หยุดส่องแล้วแต่คนรอบเพื่อนยังอยู่ในรายชื่อ')}
   if(HOOK.cam318!==API||HOOK.camL!==camL)o.push(N+': ตัวเชื่อมหาย');const s=sBad();if(s)o.push(N+': ไม่มีเสียง '+s);const m=nBad();if(m)o.push(N+': '+m);if(CM.err>5)o.push(N+': ผิดพลาด '+CM.err+' ครั้ง '+CM.last)}catch(e){o.push(N+': ตัวตรวจพัง '+(e&&e.message))}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const now=Date.now(),ear0=()=>{EAR.on=0;whole();feed()};
   if(HOOK.cam318!==API||HOOK.camL!==camL){plug();fx.push(['cam_plug',N+': ใส่ตัวเชื่อมคืน'])}
   if(now-Math.max(CM.tk,CM.wk)>12000){arm();fx.push(['cam_loop',N+': เริ่มลูปใหม่'])}
   if(CM.busy&&now-CM.busy>20000){CM.busy=0;fx.push(['cam_busy',N+': ล้างการขอเปิดกล้องที่ค้าง'])}
   if(!CM.on&&EAR.on){ear0();fx.push(['cam_ear',N+': พาหูกลับมาที่ตัว'])}
   if(CM.on&&!EAR.on){stop('off');fx.push(['cam_ear',N+': หูไม่ได้ย้าย หยุดส่องให้'])}
   if(CM.on&&CM.mg&&now-CM.mg>3000){stop('menu');fx.push(['cam_menu',N+': เมนูปิดแล้ว หยุดส่องให้'])}
   if(CM.on&&Object.keys(CM.subs).length!==9){aim(cellOf(CM.x,CM.y));fx.push(['cam_sub',N+': ฟังช่องรอบเพื่อนใหม่ให้ครบ'])}
   if(!CM.on&&(Object.keys(CM.subs).length||(window.__XLIVE||[]).some(v=>v&&v.cam===1))){Object.keys(CM.subs).forEach(drop);CM.data={};feed();fx.push(['cam_sub',N+': เลิกฟังช่องของเพื่อน'])}
   if(now-CM.t0>12000){if(nPut())fx.push(['cam_news',N+': ใส่ข่าวคืน']);if(gPut())fx.push(['cam_guide',N+': ใส่คู่มือคืน'])}
   if(CM.err>5&&!CM.on){CM.err=0;fx.push(['cam_err',N+': ล้างตัวนับความผิดพลาด'])}}catch(e){er('ตัวซ่อม',e)}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{
   if(around('5_7').join()!=='4_6,4_7,4_8,5_6,5_7,5_8,6_6,6_7,6_8'||around('x').length||cellOf(79,40)!=='1_1')is.push(N+': คิดช่องรอบเพื่อนผิด');
   const v={x:5,y:6,t:9,n:'ก',a:'G:1',lv:3,bd:['x',1,0,2],pv:1,pw:99,sn:'ส',fl:[['ข','e',7,8,2,'fa','fol'],['ค','d',-1,3]]},r=rowOf('u1',v,'0_0'),m={};folOf(m,'u1',v,'0_0');if(!r||r.bd!==null||r.pv!==0||r.pw!==0||r.cam!==1||r.a!=='G:1'||rowOf('u1',{x:1},'0_0')!==null||rowOf('u1',null,'0_0')!==null||Object.keys(m).join()!=='u1~0'||m['u1~0'].npc!==1)is.push(N+': อ่านแถวของคนรอบเพื่อนผิด');
   const x=S.x,y=S.y,k={on:EAR.on,x:EAR.x,y:EAR.y,f:EAR.f,fl:EAR.fl};try{EAR.set(x+7,y+3,2,0);EAR.on=1;const q=EAR.at(()=>[S.x-x,S.y-y,S.f]);let th=0;try{EAR.at(()=>{throw new Error('ลอง')})}catch(e){th=1}if(q.join()!=='7,3,2'||!th||S.x!==x||S.y!==y||EAR.in)is.push(N+': ย้ายหูแล้วตำแหน่งตัวไม่กลับที่เดิม')}finally{EAR.set(k.x,k.y,k.f,k.fl);EAR.on=k.on}
   if(!Object.keys(WHY).every(w=>{const t=WHY[w]('ก'.repeat(20));return t.length<=60&&!/undefined|NaN/.test(t)}))is.push(N+': ข้อความตอนหยุดยาวเกินหรือเสีย');if(GL.concat(NL).some(t=>typeof t!=='string'||t.length>120))is.push(N+': คู่มือหรือข่าวยาวเกิน')}catch(e){is.push(N+': ตัวตรวจตอนเริ่มพัง '+(e&&e.message))}});
})()}catch(e){console.error('CM318',e);try{bugLog('ส่องกล้อง','ตั้งระบบไม่สำเร็จ: '+e)}catch(x){}}
//#endregion [game 003060]
