// ===== jade-bag.js : ของร้านหยกในกระเป๋าของทุกโลก (รอบ 326 ผู้บงการสั่ง 25 ธ.ค. 2569 20:50 และ 20:51 กฎเหล็กข้อ 42 และ 43) =====
// "ของทุกอย่างที่ซื้อในร้านหยกมันต้องเข้าไปอยู่ในกระเป๋า ไม่ใช่เข้าไปกดใช้ในร้านหยก ไม่ว่าจะอยู่โลกไหนมันก็ตามไป ยกเว้นของที่กำหนดให้อยู่ในโลกนั้นๆ อยู่แล้ว"
// ของที่เป็นชิ้นใน S.inv อยู่ในกระเป๋าของโลกผู้ฝึกตนเอง ไฟล์นี้เพิ่มแถวของที่คิดจากบันทึกการซื้อ (ของแต่ง เครื่องดนตรี กลองชุด สิทธิ์ ฉายา) และของใช้กับกล่องในโลกอื่น
// เพิ่มของใหม่ในร้านต้องมีแถวใน TB (หรือเป็นชิ้นใน S.inv) และบอกโลกที่ใช้ได้ ไม่มีแล้วตัวตรวจตอนเริ่มฟ้อง ใช้ได้ไม่ครบทุกโลกต้องบอกเหตุใน ONLY

//#region [game 003130] รอบ 326 ของร้านหยกในกระเป๋าทุกโลก: เครื่องดนตรี กลองชุด ของแต่ง ลูกแก้ว ฉายา สิทธิ์ ของใช้ และกล่อง | HOOK.jbag
{const N='กระเป๋าของร้านหยก',P=window.__PRM126,CN='ของร้านหยก',W3={x:'x',mw:'m',rj:'r'},ALL='xmr',J={err:0,es:'',n:0},er=(w,e)=>{J.err++;J.es=w+' '+((e&&e.message)||e);try{bugLog(N,J.es)}catch(x){}};
 const own=g=>!!(P.own&&P.own.has(g)),SH=i=>P.SHI[i],cnt=id=>P.cntC(id),jg=()=>HOOK.jg,back=id=>()=>{const U=window.__BAGU;if(U&&U.back)U.back(id);else{mode='play';mn=null}},out=f=>()=>{mode='play';mn=null;f()},info=t=>[{t:'ฟังรายละเอียด',f:()=>say(t,1)}];
 /* ONLY: ของที่ใช้ได้ไม่ครบทุกโลก พร้อมเหตุ */
 const ONLY={rg:'โทรศัพท์มีในโลกมนุษย์',sw:'เหาะได้เฉพาะโลกผู้ฝึกตน',mo:'แต้มฝึกฝนมีในโลกผู้ฝึกตน',ps:'รถเช่า รถโดยสาร และคอนโดอยู่ในโลกมนุษย์',bg:'กระเป๋าเป้ขยายกระเป๋าของโลกมนุษย์',pet:'แมวกับสุนัขอยู่ในคอนโดของโลกมนุษย์',cwork:'งานรับจ้างอยู่ในโลกมนุษย์',cgrow:'แปลงผักอยู่ในโลกมนุษย์'};
 /* TB หนึ่งแถว: id รหัสแถว src ของในร้านที่ทำให้มีแถวนี้ w โลกที่ใช้ได้ (x ผู้ฝึกตน m โลกมนุษย์ r ดาวเหรินเจียน) why เหตุที่ใช้ได้ไม่ครบทุกโลก on มีอยู่ไหม t ข้อความ a สิ่งที่ทำได้ (รับรหัสแถว) */
 const TB=[],row=(id,src,on,t,a,w,why)=>TB.push({id:'$j'+id,src:[].concat(src),on,t,a,w:w||ALL,why:why||''});
 Object.keys(P.SHI).filter(i=>P.SHI[i].jg).forEach(i=>{const s=SH(i),[k,v]=s.jg,on=()=>own(s.g[0]),t=()=>jg().ownT(s);
  if(k==='in')row('n'+v,i,on,t,()=>[{t:jg().INS[v].act+jg().INS[v].n,u:1,stay:1,f:()=>jg().insMenu(v)}]);
  else if(k==='em')row('em',i,on,t,id=>[{t:'เลือกท่า',u:1,stay:1,f:()=>jg().emoMenu(back(id))}]);
  else if(k==='pl')row('pl',i,on,t,id=>[{t:'ตั้งข้อความบนป้าย',u:1,stay:1,f:()=>jg().plMenu(back(id))}]);
  else row(k+v,i,on,t,()=>[{t:jg().use(k)===v?'เลิกใช้':'ใช้',u:1,f:()=>jg().flip(s)}],ONLY[k]?k==='rg'?'m':'x':ALL,ONLY[k])});
 Object.keys(P.DKT.k).forEach(k=>row('dk'+k,Object.keys(P.SHI).filter(i=>P.SHI[i].dk&&(P.SHI[i].dk[0]===k||P.SHI[i].dk[0]==='0')),()=>!!HOOK.dk&&HOOK.dk.have(k)>0,()=>P.DKT.k[k].n+' '+HOOK.dk.cnt(k),id=>[{t:'หยิบมาตี',u:1,stay:1,f:()=>HOOK.dk.open(k,back(id))}]));
 row('orb','jorb',()=>own('jp_orb'),()=>HOOK.jd.orbT(),id=>[{t:'เลือกเสียง',u:1,stay:1,f:()=>HOOK.jd.orbMenu(back(id))}]);
 row('ttl',Object.keys(P.SHI).filter(i=>P.SHI[i].tt),()=>P.titles().length>0||!!(HOOK.fest&&HOOK.fest.ttOff&&HOOK.fest.ttOff()),()=>'ฉายา '+(P.curTitle()||'ยังไม่ได้ใช้'),id=>[{t:'เลือกฉายา',u:1,stay:1,f:()=>P.titleMenu(back(id))}]);
 row('mo','mo30',()=>P.srv()<P.mo,()=>P.moTxt(),()=>info(P.moTxt()+' แต้มฝึกฝนทุกทางเพิ่ม 30 ส่วนร้อย รับของรายวันได้ที่ F7'),'x',ONLY.mo);
 Object.keys(P.PSN).forEach(k=>row('ps'+k,P.MWS9.filter(a=>a.ps===k).map(a=>a.i),()=>!!P.pasT(k),()=>P.PSN[k]+' '+P.pasT(k),()=>info(P.PSN[k]+' '+P.pasT(k)+' ใช้ให้เองทุกครั้ง ไม่ต้องกด'),'m',ONLY.ps));
 row('bg',P.MWS9.filter(a=>a.bg).map(a=>a.i),()=>P.bagLv()>0,()=>'กระเป๋าเป้'+P.BGN[P.bagLv()]+' '+P.bgT(P.bagLv()),()=>info('กระเป๋าเป้'+P.BGN[P.bagLv()]+' '+P.bgT(P.bagLv())+' ใช้อยู่ตลอด'),'m',ONLY.bg);
 ['jcat','jdog'].filter(i=>SH(i)).forEach(i=>row(i.slice(1),i,()=>own(SH(i).g[0]),()=>SH(i).n+' อยู่ในห้องคอนโด',()=>info(SH(i).n+' อยู่ในห้องคอนโดของคุณ'),'m',ONLY.pet));
 /* ของใช้และกล่อง: โลกผู้ฝึกตนเห็นเป็นชิ้นใน S.inv อยู่แล้ว (inv) โลกอื่นใช้แถวนี้ ของชิ้นเดียวกัน จำนวนเดียวกัน */
 const CI=id=>P.CON.find(c=>c.i===id),con=(id,w,why)=>{const c=CI(id);if(!c)return;TB.push({id:'$j'+id,src:[id],inv:id,on:()=>cnt(id)>0,t:()=>c.n+' '+cnt(id)+' ชิ้น',a:()=>id==='cgrow'?info(c.n+' '+cnt(id)+' ถุง ใส่ได้ที่แปลงผัก'):[{t:'ใช้',u:1,f:id==='cwork'?()=>useItem(id):out(()=>useItem(id))},{t:'ฟังรายละเอียด',stay:1,f:()=>say(c.n+' '+(c.x||c.d),1)}],w,why:why||''})};
 con('cfire',ALL);con('cmega',ALL);con('cwork','xm',ONLY.cwork);con('cgrow','xm',ONLY.cgrow);
 const boxes=()=>P.bxL().map(b=>({id:'$j'+b.id,t:b.n+' '+b.q+(b.mp?' ใบ':' กล่อง'),b})),boxA=b=>[{t:b.mp?'ใช้แผนที่':'เปิด',u:1,f:b.mp?()=>HOOK.jg.map():()=>P.bxOpen(b.id)},{t:'ฟังรายละเอียด',stay:1,f:()=>say(b.n+' '+String(IDESC[b.id]||'').replace(/ ผูกกับ.*$/,''),1)}];
 const TB0=TB.slice();
 const all=w=>{const z=W3[w],L=[];if(!z)return L;TB.forEach(r=>{try{if(r.w.indexOf(z)<0||(z==='x'&&r.inv)||!r.on())return;const t=r.t();L.push({id:r.id,n:t,t})}catch(e){er('แถว '+r.id,e)}});if(z!=='x')try{boxes().forEach(b=>L.push({id:b.id,n:b.t,t:b.t}))}catch(e){er('กล่อง',e)}return L};
 /* โลกผู้ฝึกตน: ทำเสร็จแล้วกลับหน้าหมวดเดิมผ่าน invMenu ของกระเป๋ากลาง โลกอื่นกระเป๋ากลางกลับให้เอง (stay = เปิดเมนูของตัวเองต่อ) */
 const wrap=(w,id,L)=>w==='x'?L.map(a=>a.stay?a:{...a,f:()=>{a.f();if(mode==='menu'&&mn&&mn.bag)invMenu(id)}}):L;
 const acts=(w,id)=>{try{const z=W3[w];if(!z)return [];const r=TB.find(q=>q.id===id);if(r)return r.on()&&r.w.indexOf(z)>=0?wrap(w,id,r.a(id)):[];const b=boxes().find(q=>q.id===id);return b?wrap(w,id,boxA(b.b)):[]}catch(e){er('เมนูของ '+id,e);return []}};
 /* ของในร้านชิ้นนี้ซื้อแล้วอยู่ในกระเป๋าโลกไหนบ้าง ว่าง = ลืมใส่ */
 const SVC={pwmove:'ย้ายโลกใบเล็ก',hmmove:'ย้ายบ้าน'};/* บริการที่ทำเสร็จทันทีตอนซื้อ ไม่ใช่ของ */
 const inI=s=>s.g.some(g=>g.indexOf('jp_')!==0)||!!s.con||!!s.pk||!!s.swp||!!s.pwu,where=i=>{const s=SH(i);if(!s)return '';const w=new Set();TB.forEach(r=>{if(r.src.includes(i))[...r.w].forEach(z=>w.add(z))});if(s.pk)[...ALL].forEach(z=>w.add(z));if(inI(s))w.add('x');return [...ALL].filter(z=>w.has(z)).join('')};
 const API={v:326,all,acts,where,TB,ONLY,SVC,J,CN},put=()=>{HOOK.jbag=API};put();
 /* ---------- ตัวกันและตัวซ่อม ---------- */
 const cats=()=>{const U=window.__BAGU,M=window.__MW,B=M&&M.sys&&M.sys.body,L=[];if(U&&U.PX)L.push([U.PX,9]);if(B&&B.PVM)L.push([B.PVM,'jade']);if(B&&B.PVR)L.push([B.PVR,'jade']);return L},G9=(chk,fix)=>({n:N,chk,fix});
 grd({id:'jb_hook',...G9(()=>HOOK.jbag!==API?'ตัวเชื่อมของร้านหยกในกระเป๋าหาย':'',put)});
 grd({id:'jb_cat',...G9(()=>cats().some(([p,k])=>!p.cats.some(c=>c[0]===k&&c[1]===CN))?'หมวดของร้านหยกหายจากกระเป๋า':'',()=>cats().forEach(([p,k])=>{if(!p.cats.some(c=>c[0]===k))p.cats.unshift([k,CN])}))});
 grd({id:'jb_row',...G9(()=>{const e=J.err;for(const w of ['x','mw','rj']){const L=all(w);const b=L.find(r=>!r.t||/undefined|NaN|\[object/.test(r.t)||!acts(w,r.id).length);if(b)return 'แถว '+b.id+' ในกระเป๋าเสียหรือกดแล้วไม่มีอะไรให้ทำ';if(new Set(L.map(r=>r.id)).size!==L.length)return 'แถวของร้านหยกในกระเป๋าซ้ำกัน'}return J.err>e?'อ่านของร้านหยกในกระเป๋าไม่ได้ '+J.es:''},()=>{J.err=0;TB.length=0;TB.push(...TB0);if(HOOK.jbag!==API)put()})});
 CHK.push(()=>J.err>5?[N+' ผิดพลาด '+J.err+' ครั้ง ล่าสุด '+J.es]:[]);
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(HOOK.jbag!==API){put();fx.push(['jbag',N+' ใส่ตัวเชื่อมคืน'])}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{const no=Object.keys(P.SHI).filter(i=>!where(i)&&!SVC[i]);if(no.length)is.push(N+': ซื้อแล้วไม่มีในกระเป๋าโลกไหนเลย '+no.slice(0,5).join(' ')+' เพิ่มแถวใน TB ของ jade-bag.js');TB.forEach(r=>{if(r.w!==ALL&&!r.why)is.push(N+': '+r.id+' ใช้ได้ไม่ครบทุกโลกแต่ไม่ได้บอกเหตุ');if(!/^\$j[a-z0-9]{1,18}$/.test(r.id))is.push(N+': รหัสแถวผิดรูป '+r.id)});if(new Set(TB.map(r=>r.id)).size!==TB.length)is.push(N+': รหัสแถวซ้ำ')}catch(e){is.push(N+' ตัวตรวจตอนเริ่มพัง '+e.message)}});
}
//#endregion [game 003130]
