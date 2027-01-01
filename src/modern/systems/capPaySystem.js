/* ===== รอบ 383 ไฟล์ src/modern/systems/capPaySystem.js ใบเงินของเมืองหลวงฝั่งเกม (ใช้ร่วมกันทั้งบ้าน ธนาคาร และธุรกิจ คู่กับ server/src/cap.js)
   MW.capPay(เลขใบ,ยอด[,เงียบ]) จ่ายตามใบที่เซิร์ฟเวอร์ออกให้ คืนจริงเมื่อหักเงินสดสำเร็จ เซิร์ฟเวอร์ทำเรื่องต่อเองเมื่อเซฟไปถึง ใบเดิมจ่ายซ้ำไม่ได้
   ใบรับเงิน (ขายบ้าน ค่าเช่า ถอนเงิน เงินคืน) มาเองจากเซิร์ฟเวอร์ เติมเข้ากระเป๋าเงินสดให้ทันที  เลขใบที่ใช้แล้วอยู่ใน S.mw.vc ก้อนเดียวกับเงินสด ธุรกรรมเดียวกัน เซฟย้อนก็ย้อนด้วยกัน จึงไม่มีทางรับสองรอบ
   MW.capUp(ตัวรับ) เรียกทุกครั้งที่ต่อเซิร์ฟเวอร์ติดใหม่ ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const P={up:0,try:0,open:[],n:0,got:0,err:0,T:0,L:[],busy:0,U:[]},bad=(w,e)=>{P.err++;MW.er('cpay',w,e)},STM=()=>MW.sys.state&&MW.sys.state.ST,ID=/^[bv][a-z0-9]{11}$/,NM={est:'บ้าน',bank:'ธนาคาร',biz:'ธุรกิจ',rf:'เงินคืน'};
 const T3=()=>{try{const T=window.__TH267,m=T&&T.on&&T.m;return m&&typeof m.thaiMw==='function'?m:null}catch(e){return null}};
 const fl=()=>{try{window.__CLOUD_FLUSH&&window.__CLOUD_FLUSH()}catch(e){}},fmt=n=>MW.sys.econ.fmt(n),cashFx=n=>{try{const A9=MW.sys.audio;return A9&&A9.cash?A9.cash(n,0):0}catch(e){return 0}};
 const tell=t=>{if(MW.inMw)MW.tell(t);else say(t)};
 MW.capPay=(id,amt,q)=>{try{const ST=STM();if(!ID.test(String(id))||id[0]!=='b'||!Number.isInteger(amt)||amt<1)return false;if(!ST||!ST.has()){tell('ต้องเข้าโลกปัจจุบันก่อน');return false}if(!T3()||window.__DUP||window.__SAVE_LOCK){tell('ใช้ได้เฉพาะตอนออนไลน์');return false}
   if((ST.get('vc')||{})[id])return false;if(!(ST.get('cash')>=amt)){tell('เงินสดไม่พอ ต้องใช้ '+fmt(amt)+' มี '+fmt(ST.get('cash')));return false}
   const ok=ST.tx(d=>{if(d.vc[id]||!(d.cash>=amt))return false;ST.why('mvo,'+id+','+amt);d.cash-=amt;d.vc[id]=1},true);if(!ok)return false;P.n++;fl();if(!q)cashFx(amt);return true}catch(e){bad('จ่ายตามใบ',e);return false}};
 /* รับใบรับเงินทุกใบที่ยังไม่เคยรับ คืนยอดรวม */
 const claim=L=>{let t=0;const W=[];try{const ST=STM();if(!ST||!ST.has()||window.__DUP||window.__SAVE_LOCK){P.open=L;return 0}for(const v of L){const id=v&&v[0],a=v&&v[1];if(!ID.test(String(id))||id[0]!=='v'||!Number.isInteger(a)||a<1||(ST.get('vc')||{})[id])continue;
    if(ST.tx(d=>{if(d.vc[id]||d.cash+a>1e12)return false;ST.why('mvi,'+id+','+a);d.cash+=a;d.vc[id]=1},true)){t+=a;P.got++;const w=String(v[3]||NM[v[2]]||'').slice(0,80);if(w&&!MW.txtBad(w)&&!W.includes(w))W.push(w)}}
   P.open=L.filter(v=>v&&!(ST.get('vc')||{})[v[0]]);if(t){fl();cashFx(t);tell('ได้รับ '+fmt(t)+(W.length?' '+W.slice(0,3).join(' และ '):''))}}catch(e){bad('รับเงินตามใบ',e)}return t};
 /* ขอรายการใบที่ค้าง แล้วลืมเลขใบที่เซิร์ฟเวอร์ปิดไปแล้ว */
 const pull=async()=>{if(P.busy||!MW.srv)return;P.busy=1;P.try=Date.now();try{const r=await MW.srv('cap',{a:'list'});if(!r||r.ok!==1)return;P.ok=1;P.at=Date.now();claim(Array.isArray(r.v)?r.v:[]);const ST=STM(),K=new Set((r.v||[]).concat(r.b||[]).map(v=>v[0])),vc=ST&&ST.has()?ST.get('vc')||{}:{},old=Object.keys(vc).filter(k=>!K.has(k)&&!P.L.includes(k));if(old.length)ST.tx(d=>{old.forEach(k=>delete d.vc[k])},false)}catch(e){bad('ขอรายการใบเงิน',e)}finally{P.busy=0}};
 const rx=m=>{try{if(!m)return;if(Array.isArray(m.v)){m.v.forEach(v=>{P.L.push(v[0])});P.L=P.L.slice(-40);claim(m.v)}if(m.paid){P.T=Date.now();P.U.forEach(f=>{try{if(f.p)f.p(m.paid,m.of)}catch(e){bad('แจ้งใบที่จ่ายแล้ว',e)}})}}catch(e){bad('รับใบเงิน',e)}};
 MW.capPull=()=>{pull()};/* ขอใบรับเงินที่ค้างทันที */
 MW.capUp=(up,p)=>{P.U.push({up,p})};
 const link=()=>{const n=T3();if(!n||!MW.srv||!MW.srvOn)return;const s=n.thaiState();if(P.on!==n){P.on=n;MW.srvOn('cap',rx)}if(!s.up)return;const now=Date.now();if(P.up!==s.upAt){P.up=s.upAt;P.ok=0;pull();P.U.forEach(f=>{try{if(f.up)f.up()}catch(e){bad('ต่อเซิร์ฟเวอร์ติดใหม่',e)}})}else if(!P.ok&&now-P.try>20000||now-(P.at||0)>300000&&now-P.try>60000)pull();else if(P.open.length&&now-(P.cT||0)>5000){P.cT=now;claim(P.open)}};
 MW.reg('cpay',{P,claim,pull,rx,link,tick:now=>{if(now-(P.lk||0)<1000)return;P.lk=now;try{link()}catch(e){bad('ต่อเซิร์ฟเวอร์',e)}}});
 MW.rule('cy_fn','ตัวจ่ายตามใบเงินของเมืองหลวงพร้อมใช้',()=>typeof MW.capPay==='function'&&P.err<20,()=>{P.err=0},{sys:'cpay'});
 MW.rule('cy_vc','เลขใบเงินที่จำไว้ไม่โตเกิน',()=>{const ST=STM();return !ST||!ST.has()||Object.keys(ST.get('vc')||{}).length<250},()=>{pull()},{sys:'cpay',g:30000});
})()}catch(e){console.error('R383 cpay',e);try{bugLog('รอบ 383','ใบเงินของเมืองหลวงตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('cpay','ตั้งไฟล์',e)}catch(x){}}
