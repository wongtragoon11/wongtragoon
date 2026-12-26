// server-panel.js รายการ จัดการเซิร์ฟเวอร์ ในเมนู F8 (รอบ 349 กฎเหล็กข้อ 47 ผู้บงการสั่ง 26 ธ.ค. 2569 23:18 "ทำไมไม่ให้ตัวหลักในเกมทำได้ด้วยเลย")
// ปุ่มทั้งหมดมาจากเซิร์ฟเวอร์ (server/panel/ops.js) ไฟล์นี้ไม่รู้จักปุ่มใดเลย เพิ่มปุ่มที่เซิร์ฟเวอร์แล้วขึ้นที่นี่เองโดยไม่ต้องลงเกมใหม่ หน้าเว็บแยกอยู่ที่ /panel ของเซิร์ฟเวอร์ ใช้ตอนเกมล่ม
// เซิร์ฟเวอร์เป็นคนตรวจว่าใช่บัญชีผู้บงการและรหัสชั้นที่สองถูก เครื่องนี้ส่งแค่ชื่อปุ่ม ใบผ่านของแผงอยู่ในหน่วยความจำ ปิดเกมแล้วหาย ไม่อยู่ในเซฟ
// คำตอบที่มาช้าไม่เปิดเมนูขวางตอนผู้เล่นเดินไปแล้ว (เช็คลิสต์ข้อ 103 และ 108)

//#region [game 003170] รอบ 349: เมนู F8 จัดการเซิร์ฟเวอร์ ปุ่มมาจากเซิร์ฟเวอร์ | SP349
{const SP={s:'',M:null,job:'',nm:'',busy:0,t:0,n:0,bad:0,last:''};HOOK.sp349=SP;const TT='จัดการเซิร์ฟเวอร์',WAIT=25000;
 const url=()=>{const t=window.__TH267;return t&&t.url?t.url+'/panel/api/':''};
 const api=async(a,b)=>{if(!url())return{w:'ไม่ได้เชื่อมต่อเซิร์ฟเวอร์',net:1};let r,j=null;try{r=await fetch(url()+a,{method:'POST',credentials:'omit',headers:Object.assign({'Content-Type':'application/json','x-panel':'1'},SP.s?{'x-ses':SP.s}:{}),body:JSON.stringify(b||{}),signal:AbortSignal.timeout(20000)});j=await r.json()}catch(e){return{w:'เซิร์ฟเวอร์ไม่ตอบ ลองใหม่อีกครั้ง',net:1}}if(!j||typeof j!=='object')return{w:'เซิร์ฟเวอร์ไม่ตอบ ลองใหม่อีกครั้ง',net:1};if(j.out){SP.s='';SP.M=null}return j};
 const tok=async()=>{const t=window.__TH267,m=t&&t.m;if(!m||typeof m.thaiToken!=='function')return'';try{return String(await m.thaiToken()||'')}catch(e){return''}};
 /* จำว่าตอนถามอยู่หน้าไหน คำตอบมาถึงแล้วยังอยู่หน้าเดิมจึงเปิดต่อ */
 const spot=()=>{const m=mode,k=mn;return()=>!window.__HALTED&&mode===m&&(m!=='menu'||mn===k)};
 const once=async f=>{if(SP.busy&&performance.now()-SP.t<WAIT)return;SP.busy=1;SP.t=performance.now();try{return await f()}catch(e){SP.bad++;try{bugLog(TT,String(e&&e.message||e).slice(0,120))}catch(x){}}finally{SP.busy=0}};
 const list=(t,L,bk)=>menu(String(t).slice(0,40),L.map(x=>({t:String(x)})),{back:bk,backT:'กลับ',ent:x=>{if(x)say(x.t)}});
 const enter=(pin,then)=>once(async()=>{const on=spot(),k=await tok();if(!k)return say('ยังไม่ได้เข้าสู่ระบบ');const r=await api('in',pin?{tok:k,pin}:{tok:k});if(r.s){SP.s=r.s;return setTimeout(then,0)}if(!on())return;
   if(r.need==='new'){if(r.w)say(r.w);return ask('ตั้งรหัสชั้นที่สอง อย่างน้อย 6 ตัว ห้ามเหมือนรหัสเกม',v=>{if(!v)return say('ไม่ได้ตั้ง');ask('ใส่รหัสใหม่อีกครั้ง',w=>{if(w!==v)return say('รหัสไม่ตรงกัน');enter(v,then)},{pw:'new'})},{pw:'new'})}
   if(r.need==='pin'&&!pin)return ask('รหัสชั้นที่สอง',v=>{if(v)enter(v,then)},{pw:'cur'});say(r.w||'เข้าไม่ได้')});
 const open=()=>{if(!SP.s)return enter('',open);return once(async()=>{const on=spot(),r=await api('menu');if(!on())return;if(r.out)return setTimeout(open,0);if(!Array.isArray(r.M))return say(r.w||'เปิดไม่ได้');SP.M=r.M;cats()})};
 const cats=()=>menu(TT,SP.M.map((c,i)=>({t:c.t,i9:i})),{ent:x=>{const c=x&&SP.M[x.i9];if(c)cat(c)}});
 const cat=(c,ix)=>menu(c.t,c.L.map(x=>({t:x.t,o9:x})),{i:ix|0,back:cats,backT:'กลับ',ent:x=>{if(x&&x.o9)press(c,x.o9,mn.i)}});
 /* ถามทีละช่อง เลือกจากรายการหรือพิมพ์ เว้นว่าง = ค่าที่เซิร์ฟเวอร์แนะนำ แล้วจึงยืนยันถ้ากระทบผู้เล่น */
 const press=(c,x,ix)=>{const A={},Q=x.ask||[],bk=()=>cat(c,ix),step=i=>{const q=Q[i];if(!q)return sure();if(q.ty==='pick')return menu(String(q.t).slice(0,40),q.o.map(o=>({t:o[1],v9:o[0]})),{back:bk,backT:'กลับ',ent:y=>{if(!y)return;A[q.k]=y.v9;step(i+1)}});ask(q.t+(q.def?' ไม่ใส่ใช้ '+q.def:''),v=>{A[q.k]=v||q.def||'';step(i+1)},q.ty==='pw'?{pw:'cur'}:{num:q.ty==='num'})};
   const sure=()=>{if(!x.hit&&!x.sure2)return go();once(async()=>{const on=spot(),r=await api('sure',{do:x.do,a:A});if(!on())return;if(r.w)return say(r.w);conf(x.t+' '+r.t,go)})};
   const go=()=>once(async()=>{const on=spot(),r=await api('go',{do:x.do,a:A});if(r.w)return say(r.w);if(r.id){SP.job=r.id;SP.nm=x.t;SP.n++;if(mode!=='play'&&on()){mode='play';mn=null}say('กำลังทำ '+x.t);follow(r.id,x.t,()=>cat(c,ix));return}
     if(!Array.isArray(r.L)||!on())return;if(x.copy){try{await navigator.clipboard.writeText(r.L.join('\n'));say('คัดลอกแล้ว วางในแชตได้เลย')}catch(e){say('คัดลอกไม่ได้ เครื่องนี้ไม่อนุญาต')}return}list(x.t,r.L,bk)});step(0)};
 /* ตามผลจนจบ ระหว่างเซิร์ฟเวอร์เริ่มใหม่ถามไม่ได้เป็นปกติ งานสั้นเปิดผลให้อ่านเลยถ้ายังยืนอยู่ที่เดิม งานยาวบอกผลเป็นเสียง ดูย้อนหลังได้ที่ บันทึกการกด */
 const follow=async(id,nm,bk)=>{const t0=performance.now();let last='';while(SP.job===id&&performance.now()-t0<2100000){await new Promise(r=>setTimeout(r,performance.now()-t0<9000?500:2500));if(SP.job!==id)return;const j=await api('job',{id});if(j.net)continue;if(j.out||!Array.isArray(j.L)){SP.job='';return}const l=String(j.L[j.L.length-1]||'');
     if(j.st==='run'){if(l&&l!==last&&!/^ส่งคำสั่งแล้ว/.test(l)){last=l;say(l)}continue}SP.job='';SP.last=j.st;if(performance.now()-t0<12000&&mode==='play'&&!window.__HALTED&&j.L.length>1)return list(nm+(j.st==='ok'?'':' ไม่สำเร็จ'),j.L,bk);return say((j.st==='ok'?'เสร็จแล้ว ':j.st==='stop'?'':'ไม่สำเร็จ ')+l)}SP.job=''};
 const reg=()=>{if(!GMREG.some(e=>e&&e.a==='sp349'))GMREG.push({t:()=>TT+(SP.job?' กำลังทำ '+SP.nm:''),a:'sp349',f:()=>{open()}})};reg();
 CHK.push(()=>{const o=[];if(!GMREG.some(e=>e&&e.a==='sp349'))o.push(TT+': รายการในเมนูหาย');if(SP.busy&&performance.now()-SP.t>WAIT+15000)o.push(TT+': รอคำตอบค้าง');if(SP.M!==null&&!Array.isArray(SP.M))o.push(TT+': รายการปุ่มผิดรูป');return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(!GMREG.some(e=>e&&e.a==='sp349')){reg();fx.push(['sp349m','ใส่รายการจัดการเซิร์ฟเวอร์คืน'])}if(SP.busy&&performance.now()-SP.t>WAIT+15000){SP.busy=0;fx.push(['sp349b','ปลดคำตอบที่ค้าง'])}if(SP.M!==null&&!Array.isArray(SP.M)){SP.M=null;fx.push(['sp349l','ล้างรายการปุ่มที่ผิดรูป'])}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{if(!GMREG.some(e=>e&&e.a==='sp349'))is.push(TT+': ไม่มีในเมนู F8')});
}
//#endregion [game 003170]
