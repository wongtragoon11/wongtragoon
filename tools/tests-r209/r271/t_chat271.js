// รอบ 271: ชุดทดสอบคิวส่งแชทโลกและแชทแมพ (B271-01) และประกาศปราบราชันอสูรข้อความเดียว (B271-02)
// ใช้: node --no-warnings tools/tests-r209/r271/t_chat271.js index.html   เปิดเกมจริง 2 เครื่องกับเซิร์ฟเวอร์ไทยตัวทดสอบและกฎฐานข้อมูลจริง
process.env.IPO_PRIV='1';process.env.IPO_TH='1';
const LIB=require('../r201/lib'),{mk,wrap,sleep}=LIB;
const until=async(f,ms)=>{const t=Date.now();while(Date.now()-t<ms){try{if(await f())return Date.now()-t+1}catch(e){}await sleep(150)}return 0};
(async()=>{const H=await mk(process.argv[2],{});let ok=0,bad=0;const T=(n,c,i)=>{if(c)ok++;else bad++;console.log((c?'ผ่าน ':'ไม่ผ่าน ')+n+(i!==undefined?' | '+JSON.stringify(i):''))};
 const A=wrap(await H.client('เอสองเจ็ดหนึ่ง','c271a@test.x',{})),B=wrap(await H.client('บีสองเจ็ดหนึ่ง','c271b@test.x',{}));await sleep(5000);
 await A.ev("(mode='play',mn=null,1)");await B.ev("(mode='play',mn=null,1)");
 const got=()=>B.ev("S.chat[1].filter(x=>/เอสองเจ็ดหนึ่ง/.test(x)).map(x=>String(x))");
 const DN=[];{const od=H.th.engine.onDeny;H.th.engine.onDeny=(au,k,pa)=>{try{od&&od(au,k,pa)}catch(e){}DN.push(k+' '+String(pa).split('/').slice(0,2).join('/').replace(/\/[A-Za-z0-9]{8,}$/,'/<uid>'))}}
 // ก1 ส่ง 4 ข้อความติดกันทันที ต้องถึงครบตามลำดับ
 await A.ev("(['หนึ่ง271','สอง271','สาม271','สี่271'].forEach(t=>msg(1,'[โลก] คุณ: '+t)),1)");
 const w1=await until(async()=>{const g=await got();return ['หนึ่ง271','สอง271','สาม271','สี่271'].every(t=>g.some(x=>x.includes(t)))},15000);
 const g1=await got();const idx=['หนึ่ง271','สอง271','สาม271','สี่271'].map(t=>g1.findIndex(x=>x.includes(t)));
 T('ก1 ส่งแชทโลก 4 ข้อความติดกัน อีกเครื่องได้ครบ',w1>0,{ms:w1,n:g1.length});
 T('ก2 ลำดับตรงกับที่ส่ง',idx.every((v,i)=>v>=0&&(i===0||v>idx[i-1])),idx);
 // ก3 ข้อความยาว 260 ตัวอักษร ถูกแบ่งท่อน ต้องถึงครบทุกท่อน
 const UN='กขคงจฉชซ',long='ยาว271'+UN.repeat(32);
 await A.ev("(msg(1,'[โลก] คุณ: '+"+JSON.stringify(long)+"),1)");
 const w3=await until(async()=>{const g=(await got()).join('|');return g.includes('ยาว271')&&g.split('กขคงจฉชซ').length-1>=32},20000);
 const g3=(await got()).join('|');T('ก3 ข้อความยาว 262 ตัวอักษร อีกเครื่องได้ครบทุกท่อน',w3>0,{ms:w3,n:g3.split(UN).length-1});
 const q=await A.ev("(()=>{const c=window.__CQ271||{sent:-1,retry:0,drop:-1,w:{q:[]},m:{q:[]}};return {sent:c.sent,retry:c.retry,drop:c.drop,w:c.w.q.length,m:c.m.q.length}})()");
 T('ก4 คิวว่าง ไม่มีข้อความตกหล่น',q.drop===0&&q.w===0&&q.sent>=7,q);
 {const dc=DN.filter(x=>/worldchat|mapchat/.test(x)&&!/^od /.test(x));/* od = คำสั่งลบตอนหลุดที่ลงทะเบียนทันทีหลังเขียน ถูกกฎความถี่ปฏิเสธ เป็นของเดิมก่อนรอบ 271 ไม่ใช่การส่งข้อความ */T('ก5 เซิร์ฟเวอร์ปฏิเสธการเขียนแชทไม่เกินจำนวนที่คิวลองใหม่',dc.length<=q.retry,{chat:dc.length,retry:q.retry,kinds:[...new Set(DN)],other:[...new Set(DN.filter(x=>!/worldchat|mapchat/.test(x)))].slice(0,6)})}
 // ข แชทแมพ 3 ข้อความติดกัน (สองเครื่องอยู่จุดเกิดเดียวกัน)
 await A.ev("(['แมพหนึ่ง271','แมพสอง271','แมพสาม271'].forEach(t=>msg(2,'[แผนที่] คุณ: '+t)),1)");
 const w6=await until(async()=>{const g=await B.ev("S.chat[2].map(x=>String(x)).join('|')");return ['แมพหนึ่ง271','แมพสอง271','แมพสาม271'].every(t=>g.includes(t))},12000);
 T('ข1 ส่งแชทแมพ 3 ข้อความติดกัน อีกเครื่องได้ครบ',w6>0,{ms:w6});
 // ป ข้อความส่วนตัว
 const uB=await B.ev("HOOK.pm28?(window.__MPX&&window.__MPX.auth.currentUser.uid)||'':''"),P=()=>B.ev("S.chat[4].map(x=>String(x)).filter(x=>/^\\[ส่วนตัว\\] เอสองเจ็ดหนึ่ง/.test(x))");
 const idB=uB||H.hub&&(H.hub.users['c271b@test.x']||{}).uid;const to=JSON.stringify({id:idB,n:'บีสองเจ็ดหนึ่ง'});
 const W7=['พีหนึ่ง','พีสอง','พีสาม','พีสี่'],W8=['ค้างหนึ่ง','ค้างสอง','ค้างยาว'];/* คำที่ชุดทดสอบพิมพ์เอง */await A.ev("("+JSON.stringify(W7)+".forEach(t=>HOOK.pm28.send("+to+",t)),1)");
 const w7=await until(async()=>(await P()).length>=4,10000),p7=(await P()).map(x=>x.split(': ')[1]);
 T('ป1 ส่งข้อความส่วนตัว 4 ข้อความติดกัน ได้ครบตามลำดับ',p7.slice(0,4).join()===W7.join(),{ms:w7,p7});
 // ผู้รับไม่ได้ฟังอยู่ (ซ่อนหน้าเกม) แล้วกลับมา ต้องได้ครบ รวมข้อความยาว
 /* รอบ 295: ตัวซ่อม KP295 ตั้งให้เกมเห็นว่าจอติดเสมอภายใน 6 วินาที ชุดนี้จึงซ่อนซ้ำทุก 0.1 วินาทีจนถึงตอนที่ให้กลับมา (B295-09) รอบ 294: รอจนเซิร์ฟเวอร์เห็นว่าเครื่องผู้รับเลิกฟังจริง ไม่รอเป็นเวลาตายตัว */
 const lis=()=>H.th.engine.upViews(['pm',idB]),l0=await until(lis,8000);await B.ev("(window.__h271=setInterval(()=>Object.defineProperty(document,'hidden',{configurable:true,get:()=>true}),100),Object.defineProperty(document,'hidden',{configurable:true,get:()=>true}),1)");const td=await until(()=>!lis(),25000);console.log('วัดได้ ผู้รับเลิกฟังหลังซ่อนหน้าเกม '+td+' มิลลิวินาที');
 await A.ev("(async()=>{for(const t of ['ค้างหนึ่ง','ค้างสอง',"+JSON.stringify('ค้างยาว'+'กขคงจฉชซ'.repeat(32))+"])await HOOK.pm28.send("+to+",t);return 1})()");await sleep(800);const n8=(await P()).length;
 await B.ev("(clearInterval(window.__h271),delete document.hidden,1)");
 const w8=await until(async()=>(await P()).length>=n8+3,25000),p8=(await P()).slice(n8).map(x=>x.split(': ')[1]||'');
 T('ป2 ผู้รับไม่ได้ฟังอยู่ กลับมาได้ครบ 3 ข้อความตามลำดับ',l0>0&&td>0&&n8===p7.length&&W8.every((w,i)=>String(p8[i]||'').startsWith(w)),{ms:w8,l0,td,n8,p8:p8.map(x=>x.slice(0,10))});
 T('ป3 ข้อความส่วนตัวยาวมาเป็นข้อความเดียวครบทุกตัว',p8.length===3&&String(p8[2]).split(UN).length-1===32,{n:p8.length});
 const mine=await A.ev("S.chat[4].filter(x=>/ถึง บีสองเจ็ดหนึ่ง: ค้างยาว/.test(x)).length");T('ป4 ผู้ส่งเห็นข้อความยาวเป็นบรรทัดเดียว',mine===1,mine);
 const who=await B.ev("(()=>{const L=S.chat[4].filter(x=>/ค้างสอง/.test(x));const r=HOOK.pm28.who(L[0]);return r&&r.id})()"),uA=((H.hub&&H.hub.users['c271a@test.x'])||{}).uid;
 T('ป5 รหัสผู้ส่งสำหรับตอบกลับไม่มีเลขช่องติดมา',typeof who==='string'&&!/_[0-9]{2}$/.test(who)&&(!uA||who===uA),{who:String(who).length,known:!!uA});
 // ฎ กฎช่องข้อความส่วนตัว ตรวจกับตัวตรวจกฎตัวจริงของเซิร์ฟเวอร์
 {const fs=require('fs'),path=require('path'),R0=path.join(__dirname,'../../../'),{Rules}=require(R0+'server/src/rules.js'),core=require(R0+'server/src/core.js'),{Store}=core.Store?core:require(R0+'server/src/store.js');
  const J=JSON.parse(fs.readFileSync(R0+'firebase.rules','utf8')),mkR=j=>new Rules(j);
  const E=new core.Engine({rules:mkR(J),store:new Store({})}),v={n:'ก',m:'ข',t:{'.sv':'timestamp'}},w=(u,p,x)=>{try{E.write({uid:u,token:{}},[{p,v:x}]);return 1}catch(e){return e.code==='permission_denied'?0:'x '+e.message}};
  const r=[w('uAAA','pm/uBBB/uAAA_07',v),w('uAAA','pm/uBBB/uAAA',v),w('uAAA','pm/uBBB/uCCC_07',v),w('uAAA','pm/uBBB/uAAA_50',v),w('uAAA','pm/uBBB/uAAAx_07',v),w('uCCC','pm/uBBB/uAAA_07',null),w('uBBB','pm/uBBB/uAAA_07',null)];
  T('ฎ1 เขียนช่องของตัวเองได้ ปลอมเป็นคนอื่นไม่ได้ ช่องเกิน 50 ไม่ได้ ลบได้เฉพาะผู้รับ',r.join()==='1,1,0,0,0,0,1',r);
  const JO=JSON.parse(JSON.stringify(J)),c=JO.rules.pm.$to.$from;c['.write']=c['.write'].replace("(auth.uid === $from || ($from.beginsWith(auth.uid + '_') && $from.matches(/_[0-4][0-9]$/)))","auth.uid === $from");
  const keep=H.th.engine.rules;H.th.engine.rules=mkR(JO);const n0=(await P()).length;await A.ev("(async()=>{await HOOK.pm28.send("+to+",'กฎเก่า');return 1})()");
  const w9=await until(async()=>(await P()).some(x=>/กฎเก่า/.test(x)),6000),sl=await A.ev("S.pmSl");H.th.engine.rules=keep;
  T('ฎ2 เซิร์ฟเวอร์ยังใช้กฎเก่า ข้อความยังไปถึงทางช่องเดิม',w9>0&&!/beginsWith/.test(c['.write'])&&(await P()).length===n0+1,{ms:w9,sl})}
 // ค ประกาศปราบราชันอสูร: เรียกตัวประกาศตัวจริงด้วยของที่ได้หลายอย่าง แล้วนับที่อีกเครื่องได้รับและได้ยินจริง (เดิม 3 ข้อความ)
 {const N=()=>B.ev("S.chat[1].map(x=>String(x)).filter(x=>x.startsWith('[ประกาศโลก] เอสองเจ็ดหนึ่ง'))");await sleep(2200);const n0=(await N()).length,t0=await B.mark();
  await A.ev("(()=>{const f=window.__PW134.boss.annKill;f({k:'king'},123456789,30000,['ยาเร่งปราณสองเท่า 1','ค่ายกลเสริมโชค 1','ยาคืนกำลัง 2','ยันต์คืนชีพ 1','หินหลอมสวรรค์ 1'],50);return 1})()");
  const wk=await until(async()=>(await N()).length>n0,6000);await sleep(7000);const L=(await N()).slice(n0),hs=(await B.says(t0)).filter(x=>/ประกาศโลก/.test(String(x))).length;
  T('ค1 ปราบราชันอสูร อีกเครื่องได้ประกาศข้อความเดียวต่อคน',wk>0&&L.length===1,{ms:wk,n:L.length,hs});
  T('ค2 ข้อความเดียวนั้นบอกผู้ปราบ ชื่อราชัน และของที่ได้ ยาวไม่เกินเพดานของกฎ',L.length===1&&/ ปราบราชันอสูร /.test(L[0])&&/ ในโลกของ /.test(L[0])&&/หยกเซียน 50 /.test(L[0])&&L[0].length<=130,L)}
 const chk=await A.ev("(()=>{try{return CHK.map(f=>{try{return f()}catch(e){return ['พัง '+e.message]}}).flat().filter(x=>/คิวแชท/.test(String(x)))}catch(e){return ['x '+e.message]}})()");
 T('ง1 ตัวตรวจเบื้องหลังของคิวแชทเงียบ',Array.isArray(chk)&&chk.length===0,chk);
 console.log('== รอบ 271 คิวแชทและข้อความส่วนตัว 16 ข้อ ผ่าน '+ok+' ไม่ผ่าน '+bad);await H.close();process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
