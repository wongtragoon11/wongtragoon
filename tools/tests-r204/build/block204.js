/* ===== รอบ 204 (5 ธ.ค. 2569 ผู้บงการสั่ง "ไปค้นเสียงในเว็บฟรี แล้วก็เสียงพื้นใหม่ด้วย เสียงมันแปลกๆ") เสียงเท้าก้าวเต็มทั้งก้าว
   สาเหตุที่พบ: ตั้งแต่รอบ 188 ถึง 189 เสียงเท้าบนใบไม้แห้ง ใบไม้แห้งกรอบ พื้นป่า และในน้ำ เป็นเศษที่ตัดจากไฟล์ยาว เหลือ 0.04 ถึง 0.19 วินาที (ไฟล์ต้นฉบับยาว 0.35 ถึง 0.85 วินาที) พื้นป่าเบากว่าพื้นอื่นราว 9 เดซิเบล
   เสียงในน้ำตัดจากไฟล์ water rocks ซึ่งไม่ใช่เสียงเท้า เสียงเท้าดินและหญ้าไม่ได้ถอดรหัสไว้ล่วงหน้า ก้าวแรกจึงเงียบได้ และรอบ 203 กดค้างเดินบนโทรศัพท์ 0.17 วินาทีต่อก้าว ตรงกับเส้นแบ่งเดินเร็วพอดี ความดังจึงสลับไปมา
   พื้นไม้ในนครของดินแดนใจกลางและโรงน้ำชาดาวเหรินเจียน 5 แบบ ใช้เสียงเท้า Kenney ยาว 0.07 ถึง 0.2 วินาที ดังกว่าพื้นอื่น 6 ถึง 10 เดซิเบล เปลี่ยนเป็นชุดรองเท้าบนพื้นไม้จริงชุดเดียวกับพื้นในอาคาร พื้นปูนและพรมลดความดังให้เท่าพื้นอื่น (ตารางพื้นของรอบ 77)
   ตัวโค้ดเสียงเท้าแก้ที่ต้นฉบับ ไม่ห่อทับ (หัวข้อ FOOT: FT204 ftN FT ตัวเลือกชุดของกฎหมวด 30 stepPlay knEagerList KNBY KN_TOTAL) ไฟล์เสียงใหม่ 45 ไฟล์ฝังในชุดเสียงหลัก (sfxpack)
   บล็อกนี้มีเฉพาะ ตัวตรวจ CHK ตัวซ่อม __R5FXH ตัวตรวจตอนเริ่ม __R5DGH ข่าว F5 และคู่มือ U
   ไม่มีช่องใหม่ในเซฟ ไม่มีปุ่มใหม่ ไม่มีคำสั่งใหม่ใน MAIN ไม่มีช่องใหม่ในฐานข้อมูล ไม่มีไฟล์ .bin ใหม่ ===== */
try{(()=>{
 const Q=window.__FT204={v:204,err:0,fix:0,last:''};
 const er=(w,e)=>{Q.err++;Q.last=w+' '+((e&&e.message)||e);try{bugLog('รอบ 204',Q.last)}catch(x){}};
 const WANT={dirt:8,grass:8,leaves:8,dryleaf:8,woods:8,water:5,wade:5,splash:6};
 const TH={dirt:'ดิน',grass:'หญ้า',leaves:'ใบไม้แห้ง',dryleaf:'ใบไม้แห้งกรอบ',woods:'พื้นป่า',water:'น้ำตื้น',wade:'น้ำกระเซ็นตอนลุยน้ำ',splash:'น้ำกระเซ็นตอนก้าวลงน้ำ'};
 const NEWN=/^r_st_(dirt|grass|leaves|dryleaf|woods|water)_2\d\d$/;
 const AU=()=>window.__AUDIO;
 /* พื้นในนคร: [ชุดเสียงเท้า, ความดัง] สำเนาของตารางพื้นรอบ 77 ที่แก้ในรอบนี้ ให้ตัวตรวจและตัวซ่อมเทียบ */
 const CITY={'พื้นไม้เรือนแพ':['wood',.56],'พื้นไม้โรงเตี๊ยม':['wood',.56],'พื้นไม้สำนักยันต์':['wood',.54],'พื้นไม้หอโอสถ':['wood',.54],'พื้นไม้หอการค้า':['wood',.54],'พื้นปูนโรงหลอม':['street77',.36],'พื้นปูนโรงกลั่น':['street77',.36],'พรมห้องประมูล':['carpet77',.3]};
 /* ตัววัดเสียงที่เล่นจริง: วัดความดัง (ค่าสูงสุดของช่วง 50 มิลลิวินาที หน่วยเดซิเบล) และความยาวของไฟล์เสียงเท้าที่ถอดรหัสแล้ว ครั้งเดียวต่อไฟล์ รอบละไม่เกิน 8 ไฟล์ เริ่มวัดหลังชุดเสียงหลักถอดรหัสเสร็จ
    แล้วคิดความดังที่ได้ยินจริงของแต่ละพื้น (ค่ากลางของชุด บวกความดังของพื้น) พื้นไหนต่างจากค่ากลางของทุกพื้นเกิน 6 เดซิเบล หรือมีไฟล์สั้นกว่า 0.2 วินาที ตัวตรวจฟ้อง */
 const LV={},HARD={street77:1,carpet77:1};/* HARD = พื้นแข็งและพรม เสียงกระทบสั้นตามธรรมชาติของไฟล์ ไม่ใช่เศษที่ตัดจากไฟล์ยาว */
 const lvOne=b=>{const d=b.getChannelData(0),n=d.length,w=Math.max(1,Math.floor(b.sampleRate*.05));let s=0,best=0;/* ผลรวมกำลังสองแบบหน้าต่างเลื่อน ไม่จองหน่วยความจำเพิ่ม */
  if(n<=w){for(let i=0;i<n;i++)s+=d[i]*d[i];best=s/Math.max(1,n)}else{for(let i=0;i<w;i++)s+=d[i]*d[i];best=s;for(let i=w;i<n;i++){s+=d[i]*d[i]-d[i-w]*d[i-w];if(s>best)best=s}best/=w}
  return 10*Math.log10(Math.max(best,1e-12))};
 const lvScan=max=>{let c=0;try{const U=AU();if(!U||!U.KN||!U.KN.pack||!U.FSURF||!U.FT)return 0;const seen={};Object.keys(U.FSURF).forEach(k=>{const P=U.FSURF[k];(U.FT[P&&P.set]||[]).forEach(n=>{if(c>=max||seen[n])return;seen[n]=1;const b=U.KN.buf[n];if(b&&LV[n]===undefined){LV[n]=[Math.round(lvOne(b)*10)/10,b.duration];c++}})})}catch(e){er('วัดความดัง',e)}return c};
 const lvEff=()=>{const eff={},U=AU(),md=a=>{a=a.slice().sort((x,y)=>x-y);return a[Math.floor(a.length/2)]};if(!U||!U.FSURF||!U.FT)return eff;Object.keys(U.FSURF).forEach(k=>{const P=U.FSURF[k],L=U.FT[P&&P.set]||[];if(!P||!L.length||!(P.g>0))return;const M=L.map(n=>LV[n]).filter(Boolean);if(M.length>=Math.min(3,L.length))eff[k]=Math.round((md(M.map(x=>x[0]))+20*Math.log10(P.g))*10)/10});return eff};
 const lvBad=()=>{const o=[];try{const U=AU();if(!U||!U.KN||!U.KN.pack||!U.FSURF||!U.FT)return o;const sd={};
   Object.keys(U.FSURF).forEach(k=>{const P=U.FSURF[k],L=U.FT[P&&P.set]||[];if(!P||HARD[P.set]||sd[P.set])return;const sh=L.filter(n=>LV[n]&&LV[n][1]<.2);if(sh.length){sd[P.set]=1;o.push('รอบ 204: เสียงเท้าชุด '+P.set+' (พื้น '+k+') มีไฟล์สั้นกว่า 0.2 วินาที '+sh.length+' ไฟล์ เป็นเศษเสียง ไม่ใช่ก้าวเต็ม')}});
   const eff=lvEff(),ks=Object.keys(eff);if(ks.length>=8){const a=ks.map(k=>eff[k]).sort((x,y)=>x-y),c=a[Math.floor(a.length/2)];ks.forEach(k=>{const dl=eff[k]-c;if(Math.abs(dl)>6)o.push('รอบ 204: เสียงเท้าของพื้น '+k+(dl>0?' ดังกว่า':' เบากว่า')+'พื้นอื่น '+Math.round(Math.abs(dl))+' เดซิเบล')})}
  }catch(e){o.push('รอบ 204 ตัววัดความดังพัง '+e.message)}return o};
 Q.lv=LV;Q.lvScan=lvScan;Q.lvEff=lvEff;Q.lvBad=lvBad;Q.city=CITY;
 /* ข่าว F5 */
 const NB=['เสียงเดินบนพื้นดิน หญ้า ใบไม้แห้ง ใบไม้แห้งกรอบ และพื้นป่า เปลี่ยนเป็นเสียงก้าวเต็มทั้งก้าว เดิมบางพื้นได้ยินแค่เศษเสียงสั้นๆ และเบากว่าพื้นอื่น',
  'เสียงเดินในน้ำตื้นกลับมาเป็นเสียงเท้าย่ำน้ำจริง ก้าวแรกที่ลงน้ำมีเสียงน้ำกระเซ็นเต็มเสียง',
  'ทุกพื้นดังเท่ากันแล้ว เดินจากดินเข้าป่าหรือลงน้ำ เสียงเท้าไม่วูบเบา',
  'เสียงเท้าพร้อมตั้งแต่ก้าวแรก ไม่มีก้าวเงียบตอนเพิ่งเข้าเกมหรือเพิ่งเปลี่ยนที่',
  'บนโทรศัพท์ กดค้างปุ่มเดินแล้วเสียงเท้าดังสม่ำเสมอ ไม่ดังสลับเบาทีละก้าว',
  'พื้นไม้ในโรงน้ำชา โรงเตี๊ยม หอโอสถ หอการค้า สำนักยันต์ และเรือนแพ เปลี่ยนเป็นเสียงรองเท้าบนพื้นไม้จริง เดิมเป็นเสียงกระแทกสั้นและดังกว่าพื้นอื่นมาก พื้นปูนโรงหลอม โรงกลั่น และพรมห้องประมูล ดังเท่าพื้นอื่นแล้ว',
  'พื้นหิน กรวด โคลน ทราย หิมะ พงหญ้าสูง และพื้นไม้ในอาคารทั่วไป ใช้เสียงเดิม'];
 try{if(!NEWS.some(n=>n&&n.gd==='r204'))NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-12-05',c:[C_FIX],gd:'r204',h:'เสียงเดินชุดใหม่ ก้าวเต็มทั้งก้าว ดังเท่ากันทุกพื้น รอบ 204',b:NB.slice()})}catch(e){er('ข่าว',e)}
 /* คู่มือ U */
 const GT='เสียงเดินตามพื้น รอบ 204',GLN=['เสียงเท้าเปลี่ยนตามพื้นที่เหยียบจริง ดินอัดแน่น หญ้า ใบไม้แห้ง พื้นป่า กรวด หิน ไม้ โคลน ทราย หิมะ และน้ำตื้น',
  'เดินหนึ่งก้าว มีเสียงเท้าหนึ่งครั้ง กดเดินทีละก้าวจะได้ยินเสียงก้าวเต็มทั้งก้าว',
  'กดค้างเดินเร็ว ก้าวใหม่ตัดหางเสียงของก้าวเก่า เสียงเท้าจึงไม่ทับกัน',
  'ฟังเสียงเท้าเพื่อรู้ว่ายืนอยู่บนพื้นแบบไหน เสียงใบไม้กรอบแปลว่าเข้าชายป่าแล้ว เสียงน้ำกระเซ็นแปลว่าลงลำธารแล้ว',
  'ริมน้ำเป็นพื้นโคลนก่อน ก้าวแรกที่ลงน้ำมีเสียงน้ำกระเซ็นแรงหนึ่งครั้ง เดินในน้ำเป็นเสียงเท้าย่ำน้ำ บางก้าวมีน้ำกระเซ็นซ้อน',
  'ขี่กระบี่เหาะอยู่ ไม่มีเสียงเท้า ได้ยินเสียงลมแทน'];
 const gOpen=()=>{try{menu('คู่มือ '+GT,GLN.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x&&x.back)return A.guide();say(x?x.t:'',1)}})}catch(e){er('เปิดคู่มือ',e)}};
 const gPut=()=>{let f=0;try{const O=window.__GOPEN=window.__GOPEN||{};if(O.r204!==gOpen){O.r204=gOpen;f++}}catch(e){er('คู่มือละเอียด',e)}try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===GT)){G.unshift([GT,GLN.slice()]);f++}}catch(e){er('คู่มือ',e)}return f};
 gPut();
 /* ตัวตรวจ: stat = ตรวจเฉพาะตารางและข้อมูลไฟล์ (ตอนเริ่ม) ไม่ตรวจเสียงที่ถอดรหัสแล้ว */
 const bad=stat=>{const o=[];try{
   const U=AU();if(!U||!U.FT||!U.FT204||!U.KN||!U.KNBY){o.push('รอบ 204: ระบบเสียงเท้าไม่พร้อม');return o}
   const F=U.FT204,KN=U.KN,seen={};
   if(Object.keys(F).length!==Object.keys(WANT).length)o.push('รอบ 204: ตารางชุดเสียงเท้าก้าวเต็มมีจำนวนชุดผิด');
   Object.keys(WANT).forEach(k=>{const L=F[k];
    if(!Array.isArray(L)||L.length!==WANT[k]||L.some(n=>typeof n!=='string'||!n)){o.push('รอบ 204: ชุดเสียงเท้า '+TH[k]+' จำนวนไฟล์ผิด');return}
    L.forEach(n=>{if(seen[n])o.push('รอบ 204: ไฟล์เสียงเท้า '+n+' อยู่สองชุด');seen[n]=1});
    if(!KN.pack)return;
    L.forEach(n=>{if(!KN.url[n]){o.push('รอบ 204: ไม่มีไฟล์เสียงเท้า '+n);return}
     if(!KN.bytes[n])o.push('รอบ 204: เสียงเท้า '+n+' ไม่ได้ฝังในชุดเสียงหลัก ก้าวแรกอาจเงียบ');
     if(typeof U.KNBY[n]!=='string'||!U.KNBY[n].trim())o.push('รอบ 204: เสียงเท้า '+n+' ไม่มีบันทึกที่มา');
     const d=+KN.dur[n];if(!(d>=.2&&d<=.9))o.push('รอบ 204: เสียงเท้า '+n+' ยาวผิดปกติ ('+d+' วินาที ก้าวเต็มต้องยาว 0.2 ถึง 0.9)');
     if(!stat&&KN.buf[n]){const bd=KN.buf[n].duration;if(!(bd>=.2&&bd<=.95))o.push('รอบ 204: เสียงเท้า '+n+' ถอดรหัสแล้วยาวผิดปกติ ('+(Math.round(bd*1000)/1000)+' วินาที)')}});
    if(k!=='wade'&&k!=='splash'&&L.some(n=>!NEWN.test(n)))o.push('รอบ 204: ชุดเสียงเท้า '+TH[k]+' มีไฟล์ที่ไม่ใช่ก้าวเต็มของรอบ 204');
    const A=U.FT[k];if(!Array.isArray(A)||A.length!==L.length||A.some((n,i)=>n!==L[i]))o.push('รอบ 204: ชุดเสียงเท้า '+TH[k]+' ที่ใช้จริงไม่ตรงกับชุดก้าวเต็ม');});
   if(!stat&&KN.pack&&KN.done&&U.KQ){const ms=[];Object.keys(WANT).forEach(k=>(F[k]||[]).forEach(n=>{if(KN.url[n]&&!KN.buf[n]&&!((U.KQ.fail[n]||0)>=3))ms.push(n)}));if(ms.length)o.push('รอบ 204: เสียงเท้าก้าวเต็มยังไม่ได้ถอดรหัส '+ms.length+' ไฟล์ ทั้งที่ชุดหลักถอดเสร็จแล้ว')}
   Object.keys(CITY).forEach(k=>{const P=U.FSURF&&U.FSURF[k];if(!P||P.set!==CITY[k][0]||P.g!==CITY[k][1])o.push('รอบ 204: พื้น '+k+' ไม่ได้ใช้ชุดเสียงเท้าหรือความดังตามตารางรอบ 204');else if(!Array.isArray(U.FT[P.set])||!U.FT[P.set].length)o.push('รอบ 204: พื้น '+k+' ชี้ไปชุดเสียงเท้าที่ว่าง')});
   if(U.FSURF)Object.keys(U.FSURF).forEach(k=>{const P=U.FSURF[k];if(P&&(P.set==='pier77'||P.set==='hall77'))o.push('รอบ 204: พื้น '+k+' ยังใช้เสียงเท้าสั้นและดังเกินของชุดเดิม')});
   if(!stat){if(KN.done)lvScan(8);/* วัดหลังชุดหลักถอดรหัสเสร็จ ไม่แย่งเวลาช่วงเปิดเกม */lvBad().forEach(x=>o.push(x))}
   if(!NEWS.some(n=>n&&n.gd==='r204'))o.push('รอบ 204: ข่าวของรอบหาย');
   if(Array.isArray(window.__GDX)&&!window.__GDX.some(x=>x&&x[0]===GT))o.push('รอบ 204: คู่มือเสียงเดินหาย');
   if(!window.__GOPEN||window.__GOPEN.r204!==gOpen)o.push('รอบ 204: คู่มือละเอียดของข่าวรอบ 204 หาย');
   if(Q.err>5)o.push('รอบ 204: ระบบเสียงเท้าผิดพลาด '+Q.err+' ครั้ง ล่าสุด '+Q.last);
  }catch(e){o.push('รอบ 204 ตัวตรวจพัง '+e.message)}
  return o};
 Q.bad=bad;
 CHK.push(()=>bad(false));
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{bad(true).forEach(x=>is.push(x));if(NB.concat(GLN).some(t=>typeof t!=='string'||!t.trim()||/undefined|NaN/.test(t)))is.push('รอบ 204: ข้อความข่าวหรือคู่มือเสีย');if(/นิยาย/.test(NB.concat(GLN).join(' ')))is.push('รอบ 204: มีคำต้องห้ามในข่าวหรือคู่มือ')}catch(e){is.push('รอบ 204 ตัวตรวจตอนเริ่มพัง '+e.message)}});
 /* ตัวซ่อม: ชุดที่ใช้จริงผิดไปจากชุดก้าวเต็ม คืนชุดให้ (เฉพาะเมื่อไฟล์ของชุดอยู่ครบ) เสียงที่ค้างไม่ถอดรหัส สั่งถอดใหม่ คู่มือหาย ใส่คืน */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{
   const U=AU();if(!U||!U.FT||!U.FT204||!U.KN||!U.KN.pack)return;const F=U.FT204,KN=U.KN,F2=(c,t)=>{Q.fix++;fx.push([c,t])};
   Object.keys(WANT).forEach(k=>{const L=F[k];if(!Array.isArray(L)||L.length!==WANT[k]||!L.every(n=>KN.url[n]))return;
    const A=U.FT[k];if(!Array.isArray(A)){U.FT[k]=L.slice();F2('f204'+k,'คืนชุดเสียงเท้า '+TH[k]);return}
    if(A.length!==L.length||A.some((n,i)=>n!==L[i])){A.length=0;L.forEach(n=>A.push(n));F2('f204'+k,'คืนชุดเสียงเท้า '+TH[k]+' เป็นชุดก้าวเต็ม')}});
   if(U.FSURF)Object.keys(CITY).forEach(k=>{const P=U.FSURF[k];if(!P){U.FSURF[k]={set:CITY[k][0],r:1,g:CITY[k][1]};F2('f204c','คืนพื้น '+k);return}if(P.set!==CITY[k][0]||P.g!==CITY[k][1]){P.set=CITY[k][0];P.g=CITY[k][1];F2('f204c','คืนชุดเสียงเท้าและความดังของพื้น '+k)}});
   if(KN.done&&U.KQ&&typeof U.knWant==='function'){const ms=[];Object.keys(WANT).forEach(k=>(F[k]||[]).forEach(n=>{if(KN.url[n]&&!KN.buf[n]&&!((U.KQ.fail[n]||0)>=3))ms.push(n)}));if(ms.length){U.knWant(ms,1);F2('f204d','สั่งถอดรหัสเสียงเท้าก้าวเต็มที่ค้าง '+ms.length+' ไฟล์')}}
   if(gPut())F2('f204u','คืนคู่มือเสียงเดิน');
  }catch(e){er('ตัวซ่อม',e)}});
})()}catch(e){console.error('R204',e);try{bugLog('รอบ 204','ตั้งระบบไม่สำเร็จ: '+e)}catch(x){}}
