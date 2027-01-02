/* ===== รอบ 379 โลกปัจจุบัน ไฟล์ src/modern/systems/peopleAskSystem.js พิมพ์ถามคนในเมืองแล้วเขาตอบเป็นเสียงตามเรื่องจริง
   ผู้บงการสั่ง 1 ม.ค. 2570 11:33 "ให้มันดาวน์โหลดเสียงเองโดยแบบ real time ใครพิมพ์อะไรถามอะไร ... เขาก็จะพูดแล้วแต่เหตุการณ์"
   ผู้เล่นพิมพ์แชทแผนที่ใกล้ชาวเมือง (6 ก้าว) หรือเอ่ยชื่อเล่นของเขา (20 ก้าว) เขาหยุดเดินแล้วตอบด้วยเสียงของตัวเอง ถามพนักงานร้านว่าของราคาเท่าไร ได้ราคาจริงจากตารางร้าน
   คำตอบทุกข้อมาจากสภาพจริง (เวลา อากาศ จราจร ของที่ซื้อ สิ่งที่ทำอยู่) เรื่องที่ไม่มีคำตอบจริงไม่ตอบมั่ว ถ้าเอ่ยชื่อเขา เขาถามกลับว่ามีอะไรอีกไหม
   ผู้เล่นคุยกันเองไม่แทรก: มีผู้เล่นคนอื่นใกล้คนพิมพ์กว่าชาวเมือง ต้องเอ่ยชื่อชาวเมืองก่อนจึงตอบ   ทุกเครื่องคิดคำตอบเองจากข้อความเดียวกัน ได้ประโยคเดียวกัน ไม่ส่งข้อมูลเพิ่ม
   ที่เรียก: window.__FOLCHAT (audio-engine.js) ผ่าน HOOK.askCz   เสียงและคิวพูดใช้ของ peopleSystem.js ทั้งหมด (กฎเหล็กข้อ 58 ห้ามเขียนตัวโหลดซ้ำ) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่พบแกนโลกปัจจุบัน');
 const AS={n:0,hit:0,txt:0,err:0,last:null},PP=()=>MW.sys.people,bad=(w,e)=>{AS.err++;MW.er('ask',w,e)},tell=(t,i)=>MW.tell(t,i);
 /* เจตนาของคำถาม เรียงจากเจาะจงที่สุด [รหัส รูปคำ] ภาษาไทยไม่เว้นวรรคจึงดูเป็นท่อน */
 const INT=[['name',/ชื่อ(อะไร|ไร|ว่าไง)|ใครน่ะ|เป็นใคร/],['price',/(เท่าไ(ห)?ร่?|กี่บาท|ราคา)/],['buy',/ซื้อ(อะไร|ไร)|ได้อะไรมา|ในถุง/],['rec',/กิน(อะไร|ไร)ดี|แนะนำ.{0,12}(กิน|อาหาร|ร้าน|เมนู)|อะไรอร่อย|ของอร่อย/],['fd',/กินข้าว(หรือ)?(ยัง|รึยัง|มา)|หิว(ไหม|มั้ย|หรือยัง|ยัง)/],
  ['like',/(ชอบ|รัก|เบื่อ).{0,6}งาน|งาน.{0,8}(สนุก|เหนื่อย|เป็นไง|เป็นยังไง)/],['job',/ทำงาน(อะไร|ไร|ที่ไหน)|อาชีพ|ทำมาหากิน/],['tr',/รถติด|การจราจร|ถนน.{0,6}(โล่ง|เป็นไง|เป็นยังไง)|รถเยอะ/],
  ['wx',/อากาศ|ฝน(ตก|จะ)|ร้อน(ไหม|มั้ย|จัง|เนอะ)|หนาว(ไหม|มั้ย|จัง)/],['do',/ไปไหน|มาจากไหน|ทำ(อะไร|ไร(?!่))|มาทำ|ธุระ/],['ty',/ขอบคุณ|ขอบใจ|แต๊ง/],['by',/ลาก่อน|ไปก่อน|ไปแล้วนะ|ไว้เจอกัน|บ๊ายบาย|(^|[^ส])บาย/],['gr',/สบายดี|สวัสดี|หวัดดี|ดีครับ|ดีค่ะ|ดีคับ|ฮัลโหล|เฮ้/]];
 const intent=m=>{for(const a of INT)if(a[1].test(m))return a[0];return ''};
 /* ป้ายเสียงของเจตนานั้นตามสภาพจริงของคน e คืน [] เมื่อไม่มีคำตอบจริง */
 const tagsFor=(k,e,pid,key)=>{const P=PP(),wx=P.wxS(),tr=P.trS(),rt=P.tags(pid,'rec.');let h=0;for(const c of key)h=(h*31+c.charCodeAt(0))>>>0;
  return k==='name'?['pl.name']:k==='job'?['job.is']:k==='like'?['job.like','job.t']:k==='buy'?(e.buy&&e.bought&&e.buy.g.length?['a.buy.'+e.buy.g[h%e.buy.g.length]]:[e.tag||'st.'+(e.act||'walk')]):k==='do'?[e.tag||'st.'+(e.act||'walk')]:k==='wx'?(wx?['wx.'+wx]:[]):k==='tr'?(tr?['tr.'+tr]:[]):
   k==='fd'?[e.c%2?'fd.y':'fd.n']:k==='rec'?(rt.length?[rt[h%rt.length]]:[]):k==='ty'?['pl.hi2']:k==='by'?['by']:k==='gr'?['gr.'+P.band()]:[]};
 /* ตำแหน่งของคนพิมพ์: ตัวเราเอง หรือผู้เล่นชื่อนั้นที่ออนไลน์อยู่ใกล้ที่สุด ไม่พบคืน null */
 const live=()=>{try{const v=HOOK.vc&&HOOK.vc(),L=v&&typeof v.liveList==='function'?v.liveList():[];return (L||[]).filter(q=>q&&Number.isFinite(q.x)&&Number.isFinite(q.y))}catch(e){return []}};
 const whoAt=who=>{const me=String(S.pname||'').slice(0,20);if(who===me)return {x:S.x,y:S.y,me:1};const q=live().filter(v=>String(v.n||v.name||'').slice(0,20)===who).sort((a,b)=>Math.hypot(a.x-S.x,a.y-S.y)-Math.hypot(b.x-S.x,b.y-S.y))[0];return q?{x:q.x,y:q.y,me:0}:null};
 /* ของในร้านที่เอ่ยถึง: ชื่อยาวที่สุดที่อยู่ในข้อความ */
 const goodIn=m=>{const SH=MW.sys.shop,PR=SH&&SH.PROD;if(!PR)return '';let b='',bl=0;const q=m.replace(/\s+/g,'');for(const k in PR){const n=String(SH.nm?SH.nm(k):PR[k].sn||'').replace(/\s+/g,'');if(n.length>=3&&n.length>bl&&PR[k].p>0&&q.includes(n)){b=k;bl=n.length}}return b};
 const say1=(o,own,ob,x,y,nm)=>{AS.hit++;AS.last={p:o.p,tag:o.tag,t:o.t,own:own?1:0};return PP().sayQ(o,x,y,{own:own?1:0,ob,ms:own?250:600,no:own?()=>{AS.txt++;tell(nm+'พูดว่า '+o.t)}:null})};
 /* ข้อความแชทแผนที่หนึ่งข้อความ คืน true เมื่อมีคนตอบแล้ว (ตัวตอบอื่นไม่ต้องตอบซ้ำ) */
 const hear=(who,msg,zid)=>{try{const P=PP();if(!MW.inMw||!P||!P.VX||zid!==MW.zid)return false;const m=String(msg||'').slice(0,120).trim(),w=String(who||'').slice(0,20);if(m.length<2||/ผู้ตรวจ/.test(m))return false;AS.n++;
   const at=whoAt(w);if(!at||Math.hypot(at.x-S.x,at.y-S.y)>44)return false;const k=intent(m),now=Date.now(),L=Object.keys(P.E).map(q=>P.E[q]).filter(e=>e.w&&e.z===zid).map(e=>({e,c:P.CIT[e.c],d:Math.hypot(e.x-at.x,e.y-at.y)})).sort((a,b)=>a.d-b.d);
   const nmd=L.find(q=>q.d<=20&&m.includes(q.c[1])),pl=live().filter(v=>String(v.n||v.name||'').slice(0,20)!==w).map(v=>Math.hypot(v.x-at.x,v.y-at.y));if(!at.me)pl.push(Math.hypot(S.x-at.x,S.y-at.y));const dp=pl.length?Math.min(...pl):1e9;
   if(k==='price'){const g=goodIn(m),A=P.stores(zid);if(g&&A.length){const st=A.map(s=>({s,d:Math.hypot(s.ox+336-at.x,s.oy+317-at.y)})).sort((a,b)=>a.d-b.d)[0];if(st.d<=26){const ck=P.clerkOf(st.s),pr=MW.sys.shop.PROD[g].p,ln=()=>P.line(ck,'ck.tot.'+pr,w+'|'+m),gv=o=>say1(o,at.me,null,st.s.ox+336,st.s.oy+317,'พนักงาน'),o=ln();if(o)return gv(o);if(!P.man(ck)){/* B392-06: เพิ่งเปลี่ยนกะ 22 หรือ 6 นาฬิกา บทพูดของพนักงานคนใหม่ยังโหลดไม่เสร็จ รอแล้วค่อยตอบ เดิมเงียบไปเลย */let n=0;const go=()=>{try{const q=ln();if(q)gv(q);else if(++n<16)setTimeout(go,400);else if(at.me)tell('พนักงานพูดว่า '+pr+' บาท')}catch(e){bad('รอบทพูดของพนักงาน',e)}};setTimeout(go,300);return true}}}if(!nmd)return false}
   const t=nmd||(L[0]&&L[0].d<=6&&L[0].d<=dp?L[0]:null);if(!t||(!k&&!nmd))return false;const pid=t.c[0],key=w+'|'+m+'|'+t.e.v;let T=k?tagsFor(k,t.e,pid,key):[];if(!T.length){if(!nmd)return false;T=['pl.hi2']}
   let o=null;for(const tg of T){o=P.line(pid,tg,key);if(o)break}if(!o){if(at.me)tell(P.nameOf(t.c)+'ยังไม่พร้อมคุย',1);return !!at.me}
   t.e.talkT=Math.max(t.e.talkT||0,now+Math.round(o.d*1000)+4200);return say1(o,at.me,t.e,0,0,P.nameOf(t.c))}catch(e){bad('ตอบคำถามที่พิมพ์',e);return false}};
 const put=()=>{HOOK.askCz=hear};
 const selfT=()=>{const F=[];[['คุณชื่ออะไร','name'],['ทำงานอะไรครับ','job'],['จะไปไหน','do'],['ซื้ออะไรมา','buy'],['วันนี้อากาศดีไหม','wx'],['รถติดไหม','tr'],['กินข้าวหรือยัง','fd'],['กินอะไรดี','rec'],['น้ำเปล่าเท่าไหร่','price'],['น้ำเปล่ากี่บาท','price'],['สวัสดีครับ','gr'],['ขอบคุณนะ','ty'],['ไปก่อนนะ','by'],['สบายดีไหม','gr'],['บายครับ','by'],['ทำไร่อ้อย',''],['ชอบงานที่ทำไหม','like'],['ทดสอบ',''],['อืม','']].forEach(a=>{if(intent(a[0])!==a[1])F.push('เข้าใจคำว่า '+a[0]+' ผิดเป็น '+intent(a[0]))});return F};
 MW.reg('ask',{AS,INT,intent,tagsFor,goodIn,hear,put,selfT,init:put,start:put,dgh:is=>{selfT().forEach(t=>is.push('พิมพ์ถามชาวเมือง: '+t));if(AS.err>3)is.push('พิมพ์ถามชาวเมือง: ผิดพลาด '+AS.err+' ครั้ง')}});
 MW.rule('ask_t','ตัวเข้าใจคำถามที่พิมพ์ถามชาวเมืองแยกเรื่องได้ถูก',()=>!selfT().length,null,{sys:'ask',s:1});
 MW.rule('ask_hk','แชทแผนที่ส่งถึงตัวตอบของชาวเมือง',()=>HOOK.askCz===hear,put,{sys:'ask'});
})()}catch(e){try{window.__MW.er('ask','โหลดไฟล์',e)}catch(x){}}
