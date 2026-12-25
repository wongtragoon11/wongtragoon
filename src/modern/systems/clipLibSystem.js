/* ===== รอบ 323 ไฟล์ src/modern/systems/clipLibSystem.js คลังเพลงและคลิปในรถ (ผู้บงการสั่ง 25 ธ.ค. 2569 18:08 "ต้องเอามาเยอะๆ ... เวลาเขาค้นหามันก็ต้องเจอข้างนอกด้วย
   แล้วพอใครเจออันไหนปุ๊บมันก็จะเข้าไปอยู่ในคลัง ทุกคนก็เลื่อนฟังได้เลื่อนเจอได้เหมือนกัน" และ 18:23 ให้ขึ้นเว็บเป็นลำดับถัดไป) กฎอยู่ที่ docs/rules/modern-world-add-r323.md
   1 คลังอยู่บนเซิร์ฟเวอร์ (server/src/clips.js) เซิร์ฟเวอร์เป็นคนบอกว่ามีอะไร ชื่ออะไร เปิดได้ไหม เครื่องนี้ขอดูทีละ 20 คลิป (ราว 1.7 กิโลไบต์) ไม่โหลดทั้งคลัง ส่งได้แค่ ขอดู ขอค้น และรหัสคลิป
   2 ระบบอื่นเรียกผ่าน MW.sys.clip: cats() next(หมวด,1 หรือ -1) find(คำค้น) add(ชนิด,รหัส,ชื่อบัญชี) heard(คลิป) bad(คลิป) openCats(ตัวเลือก) คลิป = {s ชนิด y YouTube t TikTok, v รหัส, t ชื่อ, c ช่อง, d วินาที}
   3 ลำดับของแต่ละคนต่างกันและไม่ซ้ำจนครบหมวด เครื่องจำว่าฟังถึงไหน (ipo_clip323 ในเครื่อง ไม่ใช้ช่องเซฟ) ครบแล้วสุ่มลำดับใหม่
   4 ค้น: ในคลังก่อน เจอน้อยกว่า NEAR และไม่มีชื่อที่ตรงกับที่พิมพ์ จึงค้นข้างนอกต่อเอง ผลข้างนอกเข้าคลังทันทีที่เซิร์ฟเวอร์ ทุกคนเจอเหมือนกัน (YouTube ให้ค้นข้างนอกวันละ 100 ครั้งทั้งเกม)
   คัดลอกจากของเดิม (กฎเหล็กข้อ 10): ตัวเรียกเซิร์ฟเวอร์จากระบบเพื่อน (T3 call ของ sect-npc-system.js ส่วน 002410) ตัวทำความสะอาดและตัดชื่อ clean cut nm ของ radioSystem.js ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const LSK='ipo_clip323',PG=20,NEAR=4,KEEP=200,CTTL=600000,KRE=/^(?:y[A-Za-z0-9_-]{11}|t\d{15,22})$/,GRE=/^[a-z0-9]{2,5}$/;
 const R={err:0,call:0,nx:0,out:0,add:0,hd:0,bad:0,open:0,w9:'',badL:0};
 const bad=(w,e)=>{R.err++;MW.er('clip',w,e)};
 const tell=(t,f)=>{try{return MW.tell(t,f)}catch(e){return false}};
 const RD=()=>MW.sys.radio||null;
 const shut=()=>{try{mode='play';mn=null}catch(e){}};
 const playing=()=>{try{return typeof mode==='undefined'||mode==='play'}catch(e){return true}};
 /* ---------- เซิร์ฟเวอร์ ---------- */
 const T3=()=>{try{const T=window.__TH267,m=T&&T.on&&T.m;return m&&typeof m.thaiClip==='function'&&typeof m.thaiState==='function'?m:null}catch(e){return null}};
 const SV={ok:0,old:0,t:0};/* ok = เซิร์ฟเวอร์เคยตอบเรื่องคลังแล้ว (ยังไม่เคย = เมนูยังไม่ขึ้น ใช้ทางเดิมของเพลงในรถ) old = เวลาที่ตอบว่าไม่รู้จักคลัง ถามใหม่ทุก 5 นาที t = เวลาที่ถามครั้งล่าสุด */
 const upOk=()=>{try{const m=T3();return !!m&&m.thaiState().up===true&&Date.now()-SV.old>300000}catch(e){return false}};
 const on=()=>SV.ok===1&&upOk();
 const call=async(m,ms)=>{const n=T3();R.call++;if(!n)return{w:'off'};try{const r=await n.thaiClip(m,ms);if(!r||typeof r!=='object')return{w:'err'};if(r.ok===1)SV.ok=1;return r}catch(e){const c=String(e&&(e.code||''))+' '+String(e&&e.message||'');if(/invalid_op/.test(c)){SV.old=Date.now();SV.ok=0;return{w:'old'}}return{w:/offline/.test(c)?'off':/timeout/.test(c)?'net':'err'}}};
 const WHY={off:'ยังไม่ได้ต่อเซิร์ฟเวอร์',old:'คลังเพลงยังไม่เปิด',net:'ค้นข้างนอกไม่ได้ตอนนี้',err:'คลังเพลงขัดข้อง ลองใหม่',slow:'กดถี่ไป รอสักครู่',quota:'วันนี้ค้นข้างนอกครบแล้ว',mine:'วันนี้คุณค้นข้างนอกครบแล้ว',q:'พิมพ์อย่างน้อย 2 ตัวอักษร',
  gone:'คลิปนี้ไม่มีแล้ว',noembed:'คลิปนี้เจ้าของไม่ให้เปิดนอก YouTube',age:'คลิปนี้จำกัดอายุ',region:'คลิปนี้เปิดในไทยไม่ได้',live:'คลิปนี้กำลังถ่ายทอดสด',no:'คลิปนี้ไม่เหมาะกับเกม',full:'คลังเต็ม',bad:'ลิงก์ไม่ถูก',cat:'หมวดนี้ยังว่าง',none:'หมวดนี้ยังว่าง',auth:'ยังไม่ได้เข้าสู่ระบบ',who:'ไม่มีคลิปนี้ในคลัง'};
 const msgOf=w=>WHY[w]||WHY.err;
 const clean=t=>{const r=RD();return r&&r.clean?r.clean(t):String(t==null?'':t).replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,90)};
 const cut=(t,n)=>{const r=RD();return r&&r.cut?r.cut(t,n):String(t).slice(0,n)};
 const nm=t=>{const r=RD();return r&&r.nm?r.nm(t):t};
 const kOf=x=>x.s+x.v;
 const itOk=x=>!!x&&typeof x==='object'&&KRE.test(String(x.s)+x.v)&&typeof x.t==='string'&&!!x.t&&x.t.length<=90;
 const row=a=>{try{if(!Array.isArray(a)||typeof a[0]!=='string'||!KRE.test(a[0])||typeof a[1]!=='string'){R.badL++;return null}const t=clean(a[1]);return t?{s:a[0][0],v:a[0].slice(1),t,c:clean(a[2]).slice(0,40),d:Number.isInteger(a[3])&&a[3]>0?a[3]:0}:null}catch(e){return null}};
 /* ---------- หมวดและตำแหน่งที่ฟังค้างไว้ ---------- */
 const CT={L:null,t:0,n:0};
 const cats=async()=>{if(CT.L&&Date.now()-CT.t<CTTL)return CT.L;const r=await call({a:'cats'});if(r.w){R.w9=r.w;return CT.L||[]}CT.L=(Array.isArray(r.L)?r.L:[]).filter(c=>Array.isArray(c)&&GRE.test(String(c[0]))&&typeof c[1]==='string'&&Number.isInteger(c[2])&&c[2]>0).map(c=>({k:c[0],t:clean(c[1]).slice(0,30),n:c[2]}));CT.t=Date.now();CT.n=Number.isInteger(r.n)?r.n:0;return CT.L};
 /* POS คลิปที่ฟังล่าสุดของแต่ละหมวด [ลำดับสุ่ม, เลขของคลิปที่เซิร์ฟเวอร์ให้] เลขนับจากท้ายหมวด คลิปใหม่เข้าหน้าหมวดเสมอ จึงชี้คลิปเดิมตลอด  FS รายการที่โหลดแล้ว แถวละ {it คลิป i ตำแหน่ง sd ลำดับสุ่มของรอบนั้น} at แถวที่ฟังอยู่ nx ขอต่อจากคลิปเลขนี้ (-1 = หน้าสุด) p0 เริ่มจากไหนตอนเปิดเกม seen รหัสที่ฟังแล้วในรอบนี้ */
 const POS={},FS={};
 const posOk=p=>Array.isArray(p)&&p.length===2&&Number.isInteger(p[0])&&p[0]>0&&p[0]<4294967296&&Number.isInteger(p[1])&&p[1]>=0&&p[1]<1e6;
 const posLoad=()=>{try{const j=JSON.parse(localStorage.getItem(LSK)||'null');if(j&&typeof j==='object')Object.keys(j).slice(0,60).forEach(g=>{if(GRE.test(g)&&posOk(j[g]))POS[g]=j[g]})}catch(e){}};
 const posSave=()=>{try{localStorage.setItem(LSK,JSON.stringify(POS))}catch(e){}};
 const seed=()=>1+Math.floor(Math.random()*4294967290);
 const F=g=>{let f=FS[g];if(!f){const p=POS[g];f=FS[g]={sd:p?p[0]:seed(),nx:p?p[1]:-1,p0:p?p[1]:-1,L:[],at:-1,busy:null,seen:new Set(),ss:0,gen:0}}return f};
 const ask1=async(g,sd,p)=>{const r=await call({a:'feed',g,sd,p,n:PG});if(r.w)return r;return{L:(Array.isArray(r.L)?r.L:[]).map(a=>{const it=row(a);return it&&Number.isInteger(a[4])&&a[4]>=0?{it,i:a[4],sd}:null}).filter(Boolean),nx:Number.isInteger(r.nx)&&r.nx>=0?r.nx:-1,tot:r.tot>0?r.tot:0}};
 /* ขอเพิ่มอีก 20 คลิป คำขอเดียวต่อหมวด ครบหมวดแล้วสุ่มลำดับใหม่จากหน้าสุด คืนข้อความว่างเมื่อได้ ผู้เล่นเลือกคลิปอื่นระหว่างรอ (gen เปลี่ยน) ผลที่มาช้าทิ้ง */
 const fill=g=>{const f=F(g);if(f.busy)return f.busy;const p=f.busy=(async()=>{for(let k=0;k<2;k++){const gen=f.gen,r=await ask1(g,f.sd,f.nx);if(gen!==f.gen)return '';if(r.w)return r.w;if(r.nx>=0)f.nx=r.nx;else{f.sd=seed();f.nx=-1}
    if(r.L.length){f.L=f.L.concat(r.L);const c=f.L.length-KEEP;if(c>0&&f.at>=c){f.L=f.L.slice(c);f.at-=c}return ''}if(!r.tot)return 'none'}return 'none'})().catch(e=>{bad('ขอคลิปเพิ่ม',e);return 'err'}).finally(()=>{if(f.busy===p)f.busy=null});return p};
 const at=(g,f)=>{const x=f.L[f.at];if(!x)return null;if(f.ss!==x.sd){f.ss=x.sd;f.seen.clear()}f.seen.add(kOf(x.it));POS[g]=[x.sd,x.i];posSave();if(f.at+3>=f.L.length)fill(g);return x.it};
 const next=async(g,dir)=>{try{g=String(g||'');if(!GRE.test(g))return null;const f=F(g);R.nx++;if(dir===-1){if(f.at<=0)return null;f.at--;return at(g,f)}
   for(let n=0;n<KEEP;n++){for(let k=0;k<3&&f.at+1>=f.L.length;k++){const w=await fill(g);if(w){R.w9=w;return null}}if(f.at+1>=f.L.length)return null;f.at++;const x=f.L[f.at];if(x.sd===f.ss&&f.seen.has(kOf(x.it)))continue;/* อันดับถูกจัดใหม่ระหว่างฟัง คลิปที่ฟังแล้วในรอบนี้ข้าม */return at(g,f)}return null}catch(e){bad('คลิปถัดไป',e);return null}};
 /* 20 คลิปต่อจากที่ฟังค้างไว้ ใช้ทำรายการให้เลือก (af = แถวสุดท้ายที่แสดงแล้ว) ขอตรงจากเซิร์ฟเวอร์ ไม่แตะคิวที่กำลังเล่น ลำดับเดียวกับที่จะเล่นต่อ */
 const page=async(g,af)=>{const f=F(g),c=af||(f.at>=0?f.L[f.at]:null),y=f.L[f.at+1];let sd=c?c.sd:y?y.sd:f.sd,p=c?c.i:f.p0;for(let k=0;k<2;k++){const r=await ask1(g,sd,p);if(r.w){R.w9=r.w;return{L:[]}}if(r.L.length||!r.tot){if(!r.tot)R.w9='none';return{L:r.L,more:r.nx>=0}}sd=y&&y.sd!==sd?y.sd:f.sd!==sd?f.sd:seed();p=-1}return{L:[]}};
 const jump=(g,x)=>{const f=F(g);f.gen++;f.busy=null;f.L=[x];f.at=0;f.sd=x.sd;f.nx=x.i;at(g,f)};
 /* ---------- ค้น เพิ่ม และแจ้ง ---------- */
 const find=async(q,far)=>{try{const s=clean(q).slice(0,80);if(!s)return{items:null,msg:'ยกเลิก'};let A=[],fz=0;if(!far){const a=await call({a:'find',q:s});if(a.w)return{items:null,msg:msgOf(a.w),w:a.w};A=(a.L||[]).map(row).filter(Boolean);fz=a.fz?1:0;if((A.length>=NEAR||(A.length&&a.ex===1))&&!fz)return{items:A,msg:'',more:1}}
   const o=await call({a:'out',q:s});if(o.w)return A.length?{items:A,msg:'',w:o.w,more:0}:{items:null,msg:(far||/^(slow|q|auth|off|old|err)$/.test(o.w)?'':'ไม่พบในคลัง ')+msgOf(o.w),w:o.w};R.out++;const B=(o.L||[]).map(row).filter(Boolean),S=new Set(),L=(A.length&&!fz&&!far?A.concat(B):B.concat(A)).filter(x=>{const k=kOf(x);if(S.has(k))return false;S.add(k);return true});return{items:L.length?L:null,msg:L.length?'':'ไม่พบเพลง',more:0}}catch(e){bad('ค้นคลัง',e);return{items:null,msg:WHY.err,w:'err'}}};
 const add=async(s,v,c)=>{const k=String(s)+v;if(!KRE.test(k))return{w:'bad',msg:msgOf('bad')};const m={a:'add',k};if(s==='t')m.c=String(c||'').replace(/^@/,'').slice(0,24);const r=await call(m);R.add++;if(r.w)return{w:r.w,msg:msgOf(r.w)};return{ok:1,item:row(r.r),nu:r.nu?1:0}};
 /* เครื่องเจ้าของรถได้ยินคลิปนี้จริงแล้ว: นับครั้งที่เปิด คลังยังไม่รู้จักก็เพิ่มให้ ทุกคนจะเจอเหมือนกัน คืนหมวดของคลิป (เล่นแนวเดียวกันต่อ) หรือข้อความว่าง */
 const heard=async x=>{try{if(!x||!KRE.test(String(x.s)+x.v)||!on())return '';R.hd++;const k=kOf(x);let r=await call({a:'play',k});if(r.w==='who'){const a=await add(x.s,x.v,x.c);if(!a.ok)return '';r=await call({a:'play',k})}return typeof r.g==='string'&&GRE.test(r.g)?r.g:''}catch(e){return ''}};
 const badI=x=>{try{if(!x||!KRE.test(String(x.s)+x.v)||!on())return;R.bad++;call({a:'bad',k:kOf(x)}).catch(()=>{})}catch(e){}};
 const rep=async x=>{if(!x||!KRE.test(String(x.s)+x.v))return{w:'bad'};return call({a:'rep',k:kOf(x)})};
 /* ---------- เมนูคลัง ใช้ร่วมกันทั้งเมนูเพลงในรถและหน้า TikTok: o.skip หมวดที่ไม่แสดง o.only แสดงเฉพาะ o.pick(คลิป,หมวด) เลือกคลิป o.go(หมวด) เล่นเลย o.back ถอยไปไหน o.can ยังอยู่ในสภาพที่เปิดเมนูได้ไหม o.top บรรทัดเพิ่มข้างบน [{t,f}] o.ph 1 = เป็นหน้าของโทรศัพท์ในเกม (รอบ 322) ---------- */
 const UNIT={gh:'เรื่อง',talk:'เรื่อง',fun:'คลิป',sh:'คลิป',tt:'คลิป',new:'คลิป'};
 const big=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');
 const SQ={n:0};
 const wait=async(p,o)=>{const id=++SQ.n,t=setTimeout(()=>{if(id===SQ.n&&playing())tell('กำลังโหลด',1)},700);let r;try{r=await p}finally{clearTimeout(t)}return id===SQ.n&&playing()&&(!o||typeof o.can!=='function'||o.can())?[r]:null};
 const lab=x=>{let t=nm(cut(x.t,64));if(x.c&&!/ - |TikTok ของ/.test(x.t)&&x.t.length+x.c.length<56)t+=' ช่อง '+cut(x.c,18);if(x.d>=1200)t+=' ยาว '+Math.round(x.d/60)+' นาที';return cut(t,80)};
 const openCats=(o,at)=>{o=o||{};R.open++;shut();wait(cats(),o).then(w=>{try{if(!w)return;const L=(w[0]||[]).filter(c=>!(o.skip&&o.skip.indexOf(c.k)>=0)&&!(o.only&&o.only.indexOf(c.k)<0));if(!L.length){tell(msgOf(R.w9||'none'),1);return}
   const A9=(Array.isArray(o.top)?o.top:[]).map(x=>({t:x.t,f:x.f})).concat(L.map(c=>({t:c.t+' '+big(c.n)+' '+(UNIT[c.k]||'เพลง'),g:c.k,n:c.t})));menu(o.title||'คลังเพลง',A9,{mw:o.ph?'phlib':'cliplib',i:Math.max(0,A9.findIndex(c=>c.g===at)),back:typeof o.back==='function'?o.back:undefined,backT:'กลับ',ent:x=>{if(x&&x.g)openCat(o,x.g,x.n);else if(x&&typeof x.f==='function'){shut();x.f()}}})}catch(e){bad('เปิดหมวดของคลัง',e)}}).catch(e=>bad('เปิดคลัง',e))};
 const openCat=(o,g,name,af)=>{shut();wait(page(g,af),o).then(w=>{try{if(!w)return;const L=w[0].L,more=w[0].more;if(!L.length){tell(msgOf(R.w9||'none'),1);return}
   const it=[{t:'เล่นเลย แล้วเล่นต่อไปเรื่อยๆ',a:'go'}].concat(L.map(x=>({t:lab(x.it),x}))).concat(more?[{t:'ดูเพิ่ม',a:'more'}]:[]);
   menu(cut(name,40),it,{mw:o.ph?'phcat':'clipcat',i:af?1:0,back:()=>{if(o.one&&typeof o.back==='function')o.back();else openCats(o,g)},backT:'กลับ',ent:x=>{if(!x)return;if(x.a==='more'){openCat(o,g,name,L[L.length-1]);return}if(x.a==='go'){shut();if(typeof o.go==='function')o.go(g,name);return}if(x.x){shut();jump(g,x.x);if(typeof o.pick==='function')o.pick(x.x.it,g,name)}}})}catch(e){bad('เปิดรายการของหมวด',e)}}).catch(e=>bad('เปิดหมวด',e))};
 /* ---------- ข่าว F5 และคู่มือ U (คัดลอกแบบรอบ 319 ของ citizenSystem.js) ---------- */
 const TT323='คลังเพลงในรถ รอบ 323',H323='รอบ 323: คลังเพลงในรถ กว่าสี่หมื่นเพลงและคลิป';
 const NB323=['เพลงในรถมีคลังเพลงแล้ว กว่าสี่หมื่นเพลงและคลิป จากช่องทางการของค่ายเพลงและช่องดัง','มีลูกทุ่ง หมอลำ สตริง ร็อก เพื่อชีวิต แดนซ์ แรป สากล เกาหลี ญี่ปุ่น จีน ตลก เรื่องผี เล่าเรื่อง และคลิปสั้น','นั่งที่คนขับ กด 9 เลือก คลังเพลง แล้วเลือกหมวด บนโทรศัพท์แตะ เพลงในรถ','เพลงจบแล้วเกมเปิดเพลงต่อไปให้เอง ไม่ซ้ำ คนในรถได้ยินเพลงเดียวกัน','ค้นหาเพลง เกมหาในคลังก่อน พิมพ์ผิดเล็กน้อยก็เจอ ไม่มีในคลังเกมหาข้างนอกให้','เพลงที่คุณค้นเจอหรือวางลิงก์ เข้าคลังให้ทุกคนฟังด้วย อยู่ในหมวด ที่ผู้เล่นเพิ่งเจอ','คลังเพิ่มเพลงใหม่เองทุกวัน','ประกาศโดย รักษ์ขนม'];
 const GD323=['นั่งที่คนขับในรถของคุณ กด 9 หรือแตะ เพลงในรถ แล้วเลือก คลังเพลง','เลือกหมวด แล้วเลือกเพลงที่อยากฟัง หรือเลือก เล่นเลย','ดูเพิ่ม อยู่ท้ายรายการ ได้อีก 20 เพลง','เพลงจบแล้วเกมเปิดเพลงต่อไปในหมวดเดิมให้เอง ไม่ซ้ำจนครบหมวด','ไม่อยากให้เปิดต่อ เลือก เล่นต่อเอง ในเมนูเพลงในรถ กดอีกครั้งเปิดคืน','เปิด เล่นวน ไว้ เกมวนเพลงที่คุณเคยฟังแทน','ค้นหาเพลง พิมพ์ชื่อเพลงหรือชื่อคนร้อง ท้ายผลค้นมี หาเพิ่มจากข้างนอก','ค้นข้างนอกมีจำนวนจำกัดต่อวัน ครบแล้วใช้คลังเพลงหรือวางลิงก์','ลงจากรถแล้วคนในรถยังฟังต่อได้อีก 15 นาที','เพลงไหนไม่เหมาะ เลือก แจ้งว่าเพลงนี้ไม่เหมาะ ท้ายเมนูเพลงในรถ'];
 const old=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !m||+m[1]<323},rdy=()=>typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&NEWS.some(n=>n&&n.gd==='r273'),nGet=()=>NEWS.find(n=>n&&n.gd==='r323'),nTop=o=>Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&old(n)?n.id:0));
 const nPut=()=>{if(!rdy())return 0;newsFix();const o=nGet(),mx=nTop(o);if(o){if(o.id>mx)return 0;o.id=mx+10;return 1}NEWS.push({id:mx+10,d:'2026-12-25',c:[C_SYS],gd:'r323',h:H323,b:NB323.slice()});return 1};
 const gOpen=()=>menu('คู่มือ '+TT323,GD323.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'clguide',ent:x=>x&&x.back?A.guide():say(x?x.t:'',1)});
 const gPut=()=>{let f=0;const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r323!==gOpen){G0.r323=gOpen;f++}const GX=window.__GDX;if(Array.isArray(GX)&&!GX.some(x=>x&&x[0]===TT323)){GX.push([TT323,GD323.slice()]);f++}return f};
 const newsOk=()=>{if(!rdy())return true;const n=nGet();return !!n&&n.id>nTop(n)};
 const T0=Date.now(),NT={t:0};
 /* ---------- ตัวตรวจตอนเริ่ม ตัวกัน และตัวซ่อม ---------- */
 const selfT=()=>{const o=[];try{const a=row(['yAbCdEfGhIjK','เพลง\u0001ทดสอบ','ช่อง',200]);if(!a||a.v!=='AbCdEfGhIjK'||a.t!=='เพลง ทดสอบ'||a.d!==200)o.push('อ่านแถวคลิปผิด');if(row(['y123','ก','',0])||row([1,2])||row(null)||row(['t12','ก','',0]))o.push('รับแถวคลิปที่รูปผิด');R.badL=0;const b=row(['t7324662138297994503','TikTok ของ abc','abc',0]);if(!b||b.s!=='t'||b.d!==0)o.push('อ่านแถว TikTok ผิด');
   if(big(42302)!=='42,302'||big(999)!=='999')o.push('ตัวเลขจำนวนคลิปผิด');Object.keys(WHY).forEach(k=>{if(!WHY[k]||WHY[k].length>60)o.push('ข้อความ '+k+' ว่างหรือยาวเกิน')});[TT323,H323].concat(NB323,GD323).forEach(t=>{if(!t||t.length>120||/undefined|NaN|ผู้พัฒนา/.test(t))o.push('ข้อความข่าวหรือคู่มือรอบ 323 ผิด '+t.slice(0,20))});if(!posOk([1,0])||posOk([0,0])||posOk([5,-1])||posOk('x'))o.push('ตัวตรวจตำแหน่งที่ฟังค้างไว้ผิด')}catch(e){o.push('ตัวตรวจพัง '+e.message)}return o};
 const fsOk=()=>{for(const g in FS){const f=FS[g];if(!f||!Array.isArray(f.L)||!Number.isInteger(f.at)||f.at<-1||f.at>=f.L.length&&f.at!==-1||f.L.length>KEEP+PG||!Number.isInteger(f.nx)||f.nx<-1||!(f.sd>0)||!(f.seen instanceof Set))return false;if(f.L.length){const x=f.L[Math.max(0,f.at)];if(!itOk(x.it)||!(x.sd>0)||!Number.isInteger(x.i))return false}}return true};
 /* ถามเซิร์ฟเวอร์ครั้งแรกตอนเข้าโลกปัจจุบัน (ราว 700 ไบต์) เมนูเพลงในรถจึงรู้ก่อนเปิดว่ามีคลังหรือไม่ รอบ 322: ขึ้นรถในโลกไหนก็ถาม เดิมคนที่ขับรถในโลกผู้ฝึกตนโดยยังไม่เคยเข้าโลกปัจจุบันไม่มีคลังเพลง */
 const seat9=()=>{const r=RD();return !!(r&&r.seat&&r.seat())};
 const tick=now=>{if(!SV.ok&&now-SV.t>30000&&(MW.inMw===true||seat9())&&upOk()){SV.t=now;cats()}if(now-NT.t>=2000){NT.t=now;if(MW.started&&now-T0>9000){nPut();gPut()}}};
 MW.reg('clip',{R,SV,CT,FS,POS,T3,on,upOk,call,WHY,msgOf,row,itOk,kOf,cats,next,page,jump,fill,ask1,F,find,add,heard,bad:badI,rep,openCats,openCat,lab,big,posOk,posLoad,posSave,fsOk,selfT,NEAR,PG,
  TT323,H323,NB323,GD323,nPut,gOpen,gPut,newsOk,
  tick,init:()=>{posLoad();gPut()},start:()=>{},leave:()=>{},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน คลังเพลง: '+w))}catch(e){is.push('โลกปัจจุบัน คลังเพลง: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R9=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'clip'},o||{}));
 R9('cl_pos323','ตำแหน่งที่ฟังค้างไว้ของแต่ละหมวดถูกรูป (รอบ 323)',()=>Object.keys(POS).every(g=>GRE.test(g)&&posOk(POS[g])),()=>{Object.keys(POS).forEach(g=>{if(!GRE.test(g)||!posOk(POS[g]))delete POS[g]});posSave()});
 R9('cl_list323','รายการคลิปที่โหลดไว้ถูกรูปและไม่โตเกินเพดาน (รอบ 323)',fsOk,()=>{Object.keys(FS).forEach(g=>{delete FS[g]})},{g:2000});
 R9('cl_link323','ตัวเชื่อมเซิร์ฟเวอร์รู้จักคำสั่งของคลังเพลง (รอบ 323)',()=>{try{const T=window.__TH267,m=T&&T.on&&T.m;return !m||typeof m.thaiState!=='function'||typeof m.thaiClip==='function'}catch(e){return true}},null,{g:30000});
 R9('cl_news323','ข่าวและคู่มือรอบ 323 อยู่ครบ',()=>!MW.started||Date.now()-T0<25000||newsOk()&&!!window.__GOPEN&&window.__GOPEN.r323===gOpen,()=>{nPut();gPut()},{g:4000});
 R9('cl_self','ตัวอ่านแถวคลิปและข้อความของคลังเพลงถูกต้อง (รอบ 323)',()=>selfT().length===0,null,{s:1});
})()}catch(e){console.error('R323 clip',e);try{bugLog('รอบ 323','ระบบคลังเพลงตั้งไม่สำเร็จ '+e)}catch(x){}}
