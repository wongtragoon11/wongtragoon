// thai-server.js ปุ่ม F1 เช็คปิง (รอบ 272) และตัวตรวจ ตัวซ่อม ตัวตรวจตอนเริ่ม ของตัวเลือกเซิร์ฟเวอร์ไทย (รอบ 267 ผู้บงการสั่ง 22 ธ.ค. 2569 17:28 อยากให้เกมมีเซิร์ฟเวอร์ไทยรับคนได้ 200 ถึง 300 คน)
// ตัวเลือกเซิร์ฟเวอร์อยู่ที่ security-guard.js ส่วน loader 000040 (window.__TH267) ตัวเชื่อมอยู่ที่ thai-db.js โปรแกรมเซิร์ฟเวอร์อยู่ที่ server/
// ขั้นที่ 3 ส่วนที่ 2ค (ผู้บงการสั่ง 23 ธ.ค. 2569 10:27 "ทุกคนใช้เซิร์ฟเวอร์ไทย ถ้าเซิร์ฟเวอร์ไทยล่มให้เกมหยุดรอแล้วกลับเข้าเกมเอง ไม่เด้งกลับ Firebase"): ไฟล์นี้ไม่มีทางสลับไป Firebase อีกแล้ว
//   เอาออก 3 อย่างของรุ่นทดลอง: ตัวซ่อมที่จดให้ข้ามเซิร์ฟเวอร์ไทย 10 นาที ตัวสลับไปเซิร์ฟเวอร์สำรองเอง (SW267) และตัวกดสลับในเมนู F6
// หน้าที่: ตรวจว่าตัวเลือกอยู่ในสภาพถูกต้อง ซ่อมค่าที่เพี้ยน และถ้าเกมเปิดอยู่โดยไม่ได้ใช้เซิร์ฟเวอร์ไทย (ไม่ควรเกิด) ตัดผู้เล่นออกด้วยหน้าหยุดเกมเดิม ให้เกมเข้าใหม่แล้วตัวเลือกตัดสินใหม่ ไม่ปล่อยให้เล่นบนที่เก็บเดิมซึ่งไม่ถูกบันทึกแล้ว
// เซิร์ฟเวอร์ไทยล่มกลางเกม: กติกาเดิมรอบ 178 และ 182 ทำงานเอง (หลุดเกิน 20 วินาทีตัดออกด้วยหน้าหยุดเกม net เชื่อมได้แล้วพากลับเองด้วย haltBack182) ล่มตอนเปิดเกม: ตัวเลือกรอและลองใหม่เองที่หน้าเข้าสู่ระบบ ไม่มีข้อความใหม่ในไฟล์นี้

//#region [game 002800] รอบ 267 เซิร์ฟเวอร์ไทย: ตัวตรวจ CHK ตัวซ่อม และตัวตรวจตอนเริ่ม ของตัวเลือกเซิร์ฟเวอร์ | TH267 thaiState ipo_th267_skip
{const T267=()=>window.__TH267,FBB267='https://wongtragoon-6123-default-rtdb.firebaseio.com';
 const st267=()=>{try{const T=T267();return T&&T.on&&T.m&&typeof T.m.thaiState==='function'?T.m.thaiState():null}catch(e){return null}};
 HOOK.th267=()=>{const T=T267(),s=st267();return{set:!!(T&&T.url),on:!!(T&&T.on),up:!!(s&&s.up),err:T?String(T.err||''):'',re:s?s.reconnects|0:0,downMs:s?s.downMs|0:0}};/* สถานะย่อ ใช้กับตัวตรวจและชุดทดสอบ */
 CHK.push(()=>{const o=[];try{const T=T267();if(!T||typeof T.db!=='function'||typeof T.want!=='function'){o.push('รอบ 267: ตัวเลือกเซิร์ฟเวอร์หาย');return o}
   if(typeof T.url!=='string'||(T.url&&!/^https:\/\//.test(T.url)))o.push('รอบ 267: ที่อยู่เซิร์ฟเวอร์ไทยผิดรูป');
   if(T.url&&!T.on)o.push('รอบ 267: เกมเปิดอยู่แต่ไม่ได้ใช้เซิร์ฟเวอร์ไทย');/* ส่วนที่ 2ค: ตั้งที่อยู่ไว้แล้วทุกเครื่องต้องใช้เซิร์ฟเวอร์ไทย */if(T.url&&T.base!==T.url)o.push('รอบ 267: ที่อยู่ทางสำรองของเซฟไม่ตรงกับเซิร์ฟเวอร์ที่ใช้อยู่');
   if(T.on){if(!T.m||typeof T.m.thaiState!=='function')o.push('รอบ 267: ใช้เซิร์ฟเวอร์ไทยอยู่แต่ตัวเชื่อมหาย');
    const s=st267();if(s&&!s.up&&s.downMs>90000)o.push('รอบ 267: เซิร์ฟเวอร์ไทยหลุดนานเกิน 90 วินาที');if(s&&s.pending>300)o.push('รอบ 267: คำขอค้างที่เซิร์ฟเวอร์ไทยมากผิดปกติ '+s.pending)}
   else if(!T.url&&T.base!==FBB267)o.push('รอบ 267: ไม่ได้ใช้เซิร์ฟเวอร์ไทย แต่ที่อยู่ทางสำรองของเซฟไม่ใช่ของเดิม')}catch(e){o.push('รอบ 267: ตัวตรวจเซิร์ฟเวอร์ไทยทำงานพลาด')}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{const T=T267();if(!T)return;
   if(!T.url&&!T.on&&T.base!==FBB267){T.base=FBB267;fx.push(['th267b','ที่อยู่ทางสำรองของเซฟเพี้ยน ตั้งกลับเป็นของเดิม'])}
   if(T.url&&T.base!==T.url){T.base=T.url;fx.push(['th267u','ที่อยู่ทางสำรองของเซฟไม่ตรงกับเซิร์ฟเวอร์ที่ใช้อยู่ ตั้งใหม่'])}
   if(T.url&&!T.on&&!window.__HALTED&&typeof window.__HALT==='function'){window.__HALT('net');fx.push(['th267f','เกมเปิดอยู่แต่ไม่ได้ใช้เซิร์ฟเวอร์ไทย ตัดออกเพื่อเข้าเกมใหม่'])}/* ส่วนที่ 2ค: ไม่ปล่อยให้เล่นบนที่เก็บเดิม หน้าหยุดเกมพากลับเองเมื่อเชื่อมได้ (ไม่เกิน 3 ครั้งใน 15 นาทีตามตัวกันวนเดิม) เข้าใหม่แล้วตัวเลือกตัดสินใหม่ */
});
 /* ส่วนที่ 2ค: ตัวกดสลับเซิร์ฟเวอร์ในเมนู F6 (A.th267 ของรุ่นทดลอง 23 ธ.ค. 2569 04:05) เอาออกแล้ว ทุกเครื่องใช้เซิร์ฟเวอร์ไทย ไม่มีอะไรให้สลับ */
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{const T=T267();if(!T||typeof T.db!=='function'||typeof T.want!=='function')is.push('รอบ 267: ตัวเลือกเซิร์ฟเวอร์หาย');else if(typeof T.url!=='string'||(T.url&&!/^https:\/\//.test(T.url)))is.push('รอบ 267: ที่อยู่เซิร์ฟเวอร์ไทยผิดรูป');else if(typeof T.fb!=='string'||T.fb!==FBB267)is.push('รอบ 267: ที่อยู่ Firebase ของตัวเลือกเซิร์ฟเวอร์ผิด');if(T&&T.url&&!T.on)is.push('รอบ 267: เริ่มเกมโดยไม่ได้ใช้เซิร์ฟเวอร์ไทย');if(typeof A.th267==='function')is.push('รอบ 267: ยังมีตัวกดสลับเซิร์ฟเวอร์ ทั้งที่ทุกเครื่องต้องใช้เซิร์ฟเวอร์ไทย');if(typeof haltGo!=='function'||typeof window.__HALT!=='function')is.push('รอบ 267: หน้าหยุดเกมหรือทางพากลับเข้าเกมหาย เซิร์ฟเวอร์ล่มแล้วเกมจะหยุดรอและกลับเองไม่ได้')}catch(e){is.push('รอบ 267: ตัวตรวจตอนเริ่มของเซิร์ฟเวอร์ไทยพลาด')}});
}
//#endregion [game 002800]

//#region [game 002810] รอบ 272 ปุ่ม F1 เช็คปิงของเซิร์ฟเวอร์ ตัวตรวจ ตัวซ่อม ข่าว F5 และคู่มือ U | PG272 A.ping HOOK.pg272
/* ผู้บงการสั่ง 24 ธ.ค. 2569 03:55 "ให้กด F1 เป็นเช็คปิงของเซิร์ฟเวอร์ว่าเป็นเท่าไหร่ คู่มือปุ่มไปอ่านในคู่มือก็ได้" (กฎเหล็กข้อ 24 docs/rules/standing-orders-r272.md)
   ปิง = เวลาไปกลับจริงหนึ่งครั้งที่วัดตอนกด (thaiPing ของ thai-db.js ใช้คำสั่ง ping เดิมที่เซิร์ฟเวอร์ตอบทันที ไม่อ่านไม่เขียนฐานข้อมูล) ไม่มีตัวจับเวลาค้าง ไม่ใช้ค่าเก่า
   กดรัวระหว่างรอคำตอบ = รอผลเดียวกัน ไม่ส่งซ้อน กดใหม่หลังได้ผลแล้ววัดใหม่ทันที ใช้ได้ตอนเดินเอง ตอนเมนูเปิดอยู่ (เมนูไม่ปิด) และในโลกปัจจุบัน
   คู่มือปุ่มเดิมอยู่ที่คู่มือ U รายการ คู่มือปุ่มทั้งหมด และ Shift ทับ (A.help ตัวเดิม) */
{const PG={busy:0,t:0,n:0,ms:-1,why:'',bad:0};HOOK.pg272=PG;
 const PGWAIT=3000,PGSLOW=700,PGOFF='ไม่ได้เชื่อมต่อเซิร์ฟเวอร์',PGNO='เซิร์ฟเวอร์ไม่ตอบ',PGM='กำลังวัดปิง';
 const pgTxt=ms=>Number.isFinite(ms)&&ms>=0?'ปิง '+Math.max(1,Math.round(ms)):PGNO;
 const pgSay=t=>{window.__UIN124=performance.now()+60;say(t,1)};/* คำตอบของปุ่ม อ่านในช่องอ่านด่วนแม้คำตอบมาช้ากว่า 0.45 วินาที */
 const pgMod=()=>{const T=window.__TH267;return T&&T.on&&T.m&&typeof T.m.thaiPing==='function'?T.m:null};
 /* รอบ 273 (ผู้บงการแจ้ง 24 ธ.ค. 2569 10:55 ตอนมีบอทปิง 10 พอบอทออกปิง 60 ถึง 100 ทั้งที่เซิร์ฟเวอร์ว่าง): ไวไฟและเน็ตมือถือพักตัวเองเมื่อไม่มีข้อมูลวิ่ง ครั้งแรกจึงรวมเวลาตื่น
    ครั้งแรกได้ 30 ถึง 220 วัดซ้ำทันทีอีก 2 ครั้ง บอกค่าที่มากกว่าของสองครั้งนั้น ซึ่งคือปิงตอนเล่นจริงที่ข้อมูลวิ่งตลอด ทุกค่าเป็นเวลาไปกลับที่วัดจริง ไม่มีค่าประมาณ */
 const pgMore=async(m,a)=>{PG.v=[a];if(!(a>30&&a<220))return a;try{for(let i=0;i<2;i++)PG.v.push(await m.thaiPing(PGWAIT));return Math.max(PG.v[1],PG.v[2])}catch(e){return a}};
 A.ping=function(){if(PG.busy&&Date.now()-PG.t<PGWAIT+1000)return;const m=pgMod();if(!m)return pgSay(PGOFF);
  const n=++PG.n;PG.busy=1;PG.t=Date.now();PG.why='';const w=setTimeout(()=>{if(PG.busy&&PG.n===n)pgSay(PGM)},PGSLOW),end=t=>{clearTimeout(w);if(PG.n!==n)return;PG.busy=0;pgSay(t)};
  let p;try{p=m.thaiPing(PGWAIT).then(a=>pgMore(m,a))}catch(e){p=Promise.reject(e)}
  p.then(ms=>{PG.ms=Number.isFinite(ms)?ms:-1;end(pgTxt(ms))},e=>{PG.ms=-1;PG.why=String(e&&e.message||e).slice(0,60);end(/^timeout/.test(PG.why)?PGNO:PGOFF)}).catch(e=>{PG.bad++;PG.busy=0;bugLog('F1',e)})};
 const pgKeys=()=>{(window.__GOPEN=window.__GOPEN||{}).keys=()=>A.help()};pgKeys();
 /* ข่าว F5 และคู่มือ (คัดลอกแบบรอบ 270 ใน radioSystem.js) ลงหลังข่าวรอบ 270 เรียงเลขให้อยู่บนสุดของรอบเก่า */
 const TT272='เช็คปิง และผู้ตรวจระบบตอบคำถาม รอบ 272',GL272=['กด F1 ฟังปิงของเซิร์ฟเวอร์ ตัวเลขยิ่งน้อยยิ่งลื่น','พิมพ์ถามเรื่องในเกมในแชทโลกหรือแชทแผนที่ ผู้ตรวจระบบตอบทันที ตลอดเวลา','ถามวิธีทำของ ที่หาของ ที่อยู่อสูร สถานที่ และปุ่ม เช่น กระบี่รอยร้าวนภาทำยังไง','โทรศัพท์ เปิดหมวด เสียง คู่มือ และบัญชี แล้วแตะ เช็คปิงของเซิร์ฟเวอร์','คู่มือปุ่มย้ายไปอยู่ในคู่มือ กด U เลือก คู่มือปุ่มทั้งหมด หรือกด Shift กับปุ่มทับ','กดได้ระหว่างเดิน และระหว่างเปิดเมนู เมนูไม่ปิด','ไม่ได้ยินตัวเลข แปลว่าเครื่องยังไม่ได้ต่อกับเซิร์ฟเวอร์ หรือเซิร์ฟเวอร์ไม่ตอบ'];
 const nOld272=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !m||+m[1]<272},nReady=()=>{const M=window.__MW;return !!(M&&M.started)&&typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&NEWS.some(n=>n&&n.gd==='r270')};
 const nTop=o=>Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&nOld272(n)?n.id:0)),nGet=()=>NEWS.find(n=>n&&n.gd==='r272');
 const nPut272=()=>{if(!nReady())return 0;newsFix();const o=nGet(),mx=nTop(o);if(o){if(o.id>mx)return 0;o.id=mx+10;return 1}NEWS.push({id:mx+10,d:'2026-12-24',c:[C_SYS],gd:'r272',h:'รอบ 272: กด F1 เช็คปิง และผู้ตรวจระบบตอบคำถามในแชท',b:GL272.slice(0,5)});return 1};
 const gOpen272=()=>menu('คู่มือ '+TT272,GL272.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>x&&x.back?A.guide():say(x?x.t:'',1)});
 const gPut272=()=>{let f=0;const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r272!==gOpen272){G0.r272=gOpen272;f++}const GX=window.__GDX;if(Array.isArray(GX)&&!GX.some(x=>x&&x[0]===TT272)){GX.push([TT272,GL272.slice()]);f++}return f};
 const pgBad=()=>{const o=[];if(typeof A.ping!=='function')o.push('คำสั่งเช็คปิงหาย');if(KEYS.F1!=='ping')o.push('ปุ่ม F1 ไม่ได้เช็คปิง');if(KEYS['S+/']!=='help'||typeof A.help!=='function'||!(window.__GOPEN&&typeof window.__GOPEN.keys==='function'))o.push('เปิดคู่มือปุ่มไม่ได้');if(!MAIN.some(x=>x&&x[1]==='F1'&&/ปิง/.test(x[0])))o.push('ปุ่มเช็คปิงไม่อยู่ในเมนูโทรศัพท์');return o};
 CHK.push(()=>{const o=[];try{pgBad().forEach(t=>o.push('รอบ 272: '+t));if(PG.busy&&Date.now()-PG.t>PGWAIT+6000)o.push('รอบ 272: เช็คปิงค้าง');const T=window.__TH267;if(T&&T.on&&T.m&&typeof T.m.thaiPing!=='function')o.push('รอบ 272: ตัวเชื่อมเซิร์ฟเวอร์ไม่มีคำสั่งวัดปิง');
   if(nReady()&&Date.now()-window.__MW.started>15000){newsFix();/* เรียงก่อนดู (B294-08) */const n=nGet();if(!n||n.id<=nTop(n))o.push('รอบ 272: ข่าวรอบ 272 ไม่อยู่บนสุดของรอบเก่า');if(!window.__GOPEN||window.__GOPEN.r272!==gOpen272)o.push('รอบ 272: คู่มือรอบ 272 หาย')}}catch(e){o.push('รอบ 272: ตัวตรวจเช็คปิงทำงานพลาด')}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(KEYS.F1!=='ping'&&typeof A.ping==='function'){KEYS.F1='ping';fx.push(['pg272k','ปุ่ม F1 เพี้ยน ตั้งกลับเป็นเช็คปิง'])}if(KEYS['S+/']!=='help'){KEYS['S+/']='help';fx.push(['pg272h','ปุ่มคู่มือปุ่มเพี้ยน ตั้งใหม่'])}
   if(!window.__GOPEN||typeof window.__GOPEN.keys!=='function'){pgKeys();fx.push(['pg272g','ทางเปิดคู่มือปุ่มในคู่มือหาย ใส่คืน'])}if(PG.busy&&Date.now()-PG.t>PGWAIT+2000){PG.busy=0;fx.push(['pg272b','เช็คปิงค้าง ปลดแล้ว'])}
   nPut272();gPut272()});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{pgBad().forEach(t=>is.push('รอบ 272: '+t));if(pgTxt(34.6)!=='ปิง 35'||pgTxt(0.2)!=='ปิง 1'||pgTxt(NaN)!==PGNO||pgTxt(-5)!==PGNO)is.push('รอบ 272: ข้อความปิงผิด')}catch(e){is.push('รอบ 272: ตัวตรวจตอนเริ่มของเช็คปิงทำงานพลาด')}});
 setTimeout(()=>{try{nPut272();gPut272()}catch(e){bugLog('ข่าวรอบ 272',e)}},6000);
}
//#endregion [game 002810]

//#region [game 002830] รอบ 273 เดินเรียลไทม์ทุกก้าว: ตัวตรวจและตัวซ่อมของตัวส่งก้าว ข่าว F5 และคู่มือ U | SP273
/* ตัวส่งก้าว stepFast อยู่ใน security-guard.js (ผู้บงการอนุญาตแก้ 24 ธ.ค. 2569 06:01) ตัวตรวจและตัวซ่อมอยู่ที่นี่ตามข้อบังคับโซนหวงห้ามข้อ 7
   ตัวเลขที่ดู: MP.fly ก้าวที่ส่งแล้วรอคำตอบ MP.stepT เวลาก้าวล่าสุด MP.stepN จำนวนก้าวที่ส่ง MP.stepE จำนวนที่ถูกปฏิเสธ */
{const mp273=()=>{try{const V=typeof HOOK.vc==='function'?HOOK.vc():null;return V&&V.MP||null}catch(e){return null}};
 const stuck=M=>!!M&&(M.fly|0)>=8&&Date.now()-(M.stepT||0)>15000,many=M=>!!M&&(M.stepN|0)>50&&(M.stepE|0)>(M.stepN|0)*.2;
 /* เน็ตหลุด ภาพคนรอบตัวในเครื่องค้างอยู่ แถวของเราในช่องเรดาร์เก่าจึงยังไม่หายจนกว่าจะต่อกลับ ไม่นับเวลา 5 วินาทีของตัวตรวจ ค้างซ้อน ระหว่างหลุดและ 3 วินาทีแรกหลังต่อกลับ (B273-02) */
 let dn273=0;setInterval(()=>{try{const M=mp273(),T=typeof HOOK.th267==='function'?HOOK.th267():null,n=Date.now();if(!M||!M.left||!T||!T.on)return;if(!T.up)dn273=n;if(n-dn273<3000)Object.keys(M.left).forEach(c=>{if(Number.isFinite(M.left[c])&&n-M.left[c]<60000)M.left[c]=n})}catch(e){}},1000);
 const TT273='เดินเรียลไทม์ทุกก้าว รอบ 273',GL273=['ทุกก้าวถึงคนรอบตัวทันที วิ่งสวนกันได้ยินครบทุกก้าว','เซิร์ฟเวอร์เริ่มใหม่เมื่อไร ทุกคนได้ยินเสียงกวาด แล้วเล่นต่อได้เลย','กด F1 เช็คปิง ปิงยิ่งน้อย คนอื่นยิ่งได้ยินก้าวของคุณเร็ว'];
 const old273=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !m||+m[1]<273},rdy=()=>typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&NEWS.some(n=>n&&n.gd==='r272'),get=()=>NEWS.find(n=>n&&n.gd==='r273'),top=o=>Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&old273(n)?n.id:0));
 const nPut273=()=>{if(!rdy())return 0;newsFix();const o=get(),mx=top(o);if(o){if(o.id>mx)return 0;o.id=mx+10;return 1}NEWS.push({id:mx+10,d:'2026-12-24',c:[C_SYS],gd:'r273',h:'รอบ 273: เดินเรียลไทม์ ทุกก้าวถึงคนอื่นทันที',b:GL273.slice(0,2)});return 1};
 const gOpen273=()=>menu('คู่มือ '+TT273,GL273.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>x&&x.back?A.guide():say(x?x.t:'',1)});
 const gPut273=()=>{let f=0;const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r273!==gOpen273){G0.r273=gOpen273;f++}const GX=window.__GDX;if(Array.isArray(GX)&&!GX.some(x=>x&&x[0]===TT273)){GX.push([TT273,GL273.slice()]);f++}return f};
 CHK.push(()=>{const o=[];try{const M=mp273();if(M&&typeof HOOK.stepNet!=='function')o.push('ออนไลน์: ตัวส่งก้าวเดินหาย');if(stuck(M))o.push('ออนไลน์: ส่งก้าวเดินค้าง '+M.fly+' ก้าว');if(many(M))o.push('ออนไลน์: ก้าวเดินถูกปฏิเสธบ่อย '+M.stepE+' จาก '+M.stepN);const V=window.__MW;if(rdy()&&V&&V.started&&Date.now()-V.started>25000){newsFix();const n=get();if(!n||n.id<=top(n))o.push('รอบ 273: ข่าวรอบ 273 ไม่อยู่บนสุดของรอบเก่า');if(!window.__GOPEN||window.__GOPEN.r273!==gOpen273)o.push('รอบ 273: คู่มือรอบ 273 หาย')}}catch(e){o.push('รอบ 273: ตัวตรวจก้าวเดินทำงานพลาด')}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{const M=mp273();if(stuck(M)){M.fly=0;M.sent=null;M.lastW=0;fx.push(['sp273f','ส่งก้าวเดินค้าง ล้างแล้วส่งตำแหน่งใหม่'])}if(many(M)){M.stepN=0;M.stepE=0;M.sent=null;fx.push(['sp273e','ก้าวเดินถูกปฏิเสธบ่อย กลับไปส่งตำแหน่งเต็มแล้วเริ่มนับใหม่'])}nPut273();gPut273()});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{const q={fly:9,stepT:Date.now()-20000,stepN:100,stepE:30};if(!stuck(q)||!many(q)||stuck({fly:9,stepT:Date.now()})||many({stepN:100,stepE:3}))is.push('รอบ 273: ตัวตรวจก้าวเดินตัดสินผิด')}catch(e){is.push('รอบ 273: ตัวตรวจตอนเริ่มทำงานพลาด')}});
 setTimeout(()=>{try{nPut273();gPut273()}catch(e){bugLog('ข่าวรอบ 273',e)}},7000);
}
//#endregion [game 002830]

//#region [game 002840] รอบ 273 เซิร์ฟเวอร์เริ่มใหม่ ทุกเครื่องได้ยินเสียงกวาดเดียวกับคำสั่งเก็บกวาดทั้งเซิร์ฟเวอร์ (Shift F9) | BT273
/* ผู้บงการสั่ง 24 ธ.ค. 2569 10:56 และ 10:57 "ให้มันมีเสียงด้วยสิ เหมือนเสียงฉันกด shift f9" "ตอนคุณ reboot"
   วิธีรู้: ต่อกลับแล้วอ่านหน้าสถานะของเซิร์ฟเวอร์หนึ่งครั้ง (ราว 3 กิโลไบต์) ถ้าเซิร์ฟเวอร์เปิดหลังจากที่เครื่องนี้หลุด แปลว่าเพิ่งเริ่มใหม่ เน็ตของเครื่องตัวเองหลุดจึงเงียบ
   เปิดมานานเกิน 90 วินาทีไม่บอก เพราะเป็นเรื่องที่ผ่านไปแล้ว (กฎเหล็กข้อ 15) */
{const BT={re:-1,ok:0,busy:0,n:0,net:0,err:0,b:0,t:Date.now(),iv:0},BTMAX=90;window.__BT273=BT;
 const btNew=(up,now,ok,b)=>Number.isFinite(up)&&Number.isFinite(now)&&ok>0&&up>=0&&up<BTMAX&&now-up*1000>ok-2500&&!(b&&Math.abs(now-up*1000-b)<3000);/* b = เวลาเริ่มของรอบที่บอกไปแล้ว รอบเดิมไม่บอกซ้ำ แม้เน็ตหลุดทันทีหลังรีบูท (B273-07) */
 const btAsk=async()=>{if(BT.busy)return;BT.busy=1;const ok=BT.ok;try{const T=window.__TH267,b=T&&T.m&&typeof T.m.thaiState==='function'?String(T.m.thaiState().base||''):'';if(!b)return;const r=await fetch(b+'/status',{cache:'no-store'}),d=await r.json();
  if(btNew(d&&d.up,d&&d.now,ok,BT.b)){BT.n++;BT.b=d.now-d.up*1000;snd18('r_lntr_1',.9);say('เซิร์ฟเวอร์เริ่มใหม่แล้ว')}else BT.net++}catch(e){BT.err++}finally{BT.busy=0}};
 const btTick=()=>{try{BT.t=Date.now();const T=typeof HOOK.th267==='function'?HOOK.th267():null;if(!T||!T.on||!T.up)return;if(BT.re>=0&&T.re!==BT.re)btAsk();BT.re=T.re;const V=typeof HOOK.vc==='function'?HOOK.vc():null;BT.ok=V&&typeof V.srvNow==='function'?V.srvNow():Date.now()}catch(e){BT.err++}};
 const btOn=()=>{clearInterval(BT.iv);BT.iv=setInterval(btTick,1000)};btOn();setTimeout(()=>{try{HOOK.eng2.want('r_lntr_1')}catch(e){}},9000);/* ถอดรหัสเสียงไว้ก่อน ถึงเวลาแล้วดังทันที */
 CHK.push(()=>Date.now()-BT.t>20000&&Date.now()-BT.t<600000?['รอบ 273: ตัวฟังว่าเซิร์ฟเวอร์เริ่มใหม่หยุดทำงาน']:[]);
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(Date.now()-BT.t>20000){btOn();btTick();fx.push(['bt273','ตัวฟังว่าเซิร์ฟเวอร์เริ่มใหม่หยุดทำงาน เปิดใหม่แล้ว'])}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{if(!btNew(5,1e6,993000)||btNew(5000,1e7,9990000)||btNew(120,1e6,8e5)||btNew(30,1e6,995000)||btNew(NaN,1e6,1)||btNew(5,1e6,0)||btNew(8,1e6,993000,991500)||!btNew(5,1e6,993000,9e5))is.push('รอบ 273: ตัวตัดสินว่าเซิร์ฟเวอร์เริ่มใหม่ตัดสินผิด')});
}
//#endregion [game 002840]
