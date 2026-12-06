 /* ---------- เสียง: เล่นเองด้วยเสียงบันทึกจริงของสิ่งนั้นเอง และส่งรหัสให้คนรอบตัว ----------
    รอบ 205 (ผู้บงการสั่ง "เสียงร้านเอาทุกอย่าง ต้องเสียงจริง เสียงของนั้นๆ"): ทุกเสียงของร้านชี้ไฟล์ที่ชื่อไฟล์ต้นฉบับตรงกับสิ่งที่เกิดจริง (ชุด r_s5 ฝังในชุดเสียงหลัก 58 ไฟล์ ที่มาอยู่ใน KNBY)
     เดิมรอบ 200 ถึง 204: น้ำเดือดใช้เสียงเป่าฟองในน้ำ ตักใบชาและงานเก็บเกี่ยวใช้เสียงธงสะบัด ปิดฝากาและวางถ้วยใช้เสียงแก้วและถ้วยโลหะ กระดิ่งลูกค้าใช้เสียงระฆังโรงเรียน แบกลังและขุดดินใช้เสียงร่างล้ม
    รูปแบบของหนึ่งเสียง: [ชื่อชุด หรือชื่อไฟล์ หรือรายชื่อไฟล์, ความดัง, เริ่มช้ากี่วินาที, ตำแหน่ง 0 = ประตูทางซ้าย ถึง 1 = ที่นั่งของลูกค้า (ไม่ใส่ = ตรงกลางที่เคาน์เตอร์), เล่นยาวกี่วินาที (ไม่ใส่ = ทั้งไฟล์)]
    STEPW = เสียงเท้าบนพื้นไม้ชุดเดียวกับที่เจ้าเดินในโรงน้ำชา SIPX = เสียงจิบน้ำจริง TEAL = เสียงของไอเทมใบชา (มือกำใบไม้แห้ง) */
 const STEPW=['r_st_wood_1','r_st_wood_2','r_st_wood_3','r_st_wood_4','r_st_wood_5','r_st_wood_6'],SIPX=['r_sipw_3','r_sipw_5','r_sipw_7'],TEAL=['r_leaves_41'];
 const SND={
  /* ชงชา */
  fire:[['s5kettle',.5,0],['crackle',.5,.3]],lift:[['s5kettle',.5,0]],boil:[['r_s5boil_1',.42,0]],rinse:[['s5rinse',.55,0]],leaf:[[TEAL,.7,0]],pour:[['s5pour',.6,0]],lid:[['s5lid',.55,0]],fill:[['s5fill',.6,0]],drop:[['s5drop',.5,0]],plate:[['s5plate',.5,0]],grind:[['grind',.55,0]],pot:[['s5pot',.55,0]],dump:[['s5dump',.5,0]],
  /* ลูกค้า */
  enter:[['s5bell',.5,0,0],[STEPW,.26,.45,.15],[STEPW,.26,.8,.5],[STEPW,.26,1.15,.85],['s5sit',.42,1.55,1]],leave:[['s5scrape',.4,0,1],[STEPW,.26,.5,.8],[STEPW,.24,.85,.45],[STEPW,.2,1.2,.1]],tap:[['s5tap',.5,0,1],['s5tap',.45,.2,1]],write:[['quill',.5,0]],
  serve:[['s5serve',.55,0,1],['coins',.45,.3,1]],tip:[['s5tip',.5,.55,1]],tip2:[['s5tip',.5,.55,1],['s5tip',.45,.8,1]],sip:[[SIPX,.5,1.5,1]],
  /* แผงและร้าน */
  clap:[['s5clap',.6,0],['s5clap',.55,.28]],open:[['s5open',.5,0],['coins',.45,1.1]],close:[['s5close',.5,0]],deliver:[['s5crate',.5,0],['coins',.45,.9]],timber:[['s5wood',.5,0],['s5wood',.45,.22]],flower:[['leaves',.5,0]],build:[['s5wood',.55,0],['s5wood',.5,.3],['s5wood',.55,.6],['coins',.45,1.1]],
  bell:[['s5bell',.5,0]],bath:[['s5bath',.55,0],['s5bathw',.45,2.6]],cloth:[['eq_cloth',.5,0]],
  /* งานในเมืองและโรงทำของ */
  bush:[['leaves',.5,0]],clay:[['s5clay',.5,0]],weave:[['s5weave',.5,0]],crate:[['s5crate',.5,0]],flame:[['crackle',.55,0]],simmer:[['r_s5boil_1',.5,0,null,2.4]],
  chop:[['hit_hack',.55,0]],splash:[['splash',.55,0]],cast:[['swish',.45,0]],bite:[['plop',.65,0]],flop:[['fishflop',.6,0]],paper:[['pageturn',.5,0]],coin:[['coins',.5,0]],bellnote0:[['bellnote',.5,0]],eat:[['eat',.55,0]],drink:[['drink',.55,0]],snip:[['scissors',.5,0]],horse:[['horse',.5,0]],thunder:[['thunder',.4,0]],
  /* รหัสของเกมรุ่นก่อนรอบ 205 (เครื่องที่เกมรุ่นเก่ายังค้างอยู่ยังส่งมาได้) เกมรุ่นนี้ไม่เรียกเองแล้ว เก็บไว้ให้ฝั่งรับมีเสียง */
  cup:[['s5pot',.55,0]],carry:[['s5crate',.5,0]],chat:[['talk',.45,0]]};
 const CODE={};Object.keys(SND).forEach(k=>{CODE[k]=k==='coin'?'coin':('rj'+k).slice(0,10)});
 try{const AU=window.__AUDIO||{},REG=AU.ACTREG,PA=AU.PLA;if(Array.isArray(REG)&&PA)Object.keys(SND).forEach(k=>{const c=CODE[k];if(c==='coin')return;if(!REG.includes(c))REG.push(c);PA[c]=SND[k].map(e=>[e[0],e[1],e[2]])})}catch(e){er('ทะเบียนเสียง',e)}
 /* ตัวเล่นเสียงร้าน: S5 = ตัวนับไว้ให้ตัวตรวจและชุดทดสอบดู (play เล่นได้ late ยังถอดรหัสไม่เสร็จ รอแล้วเล่นตาม miss รอแล้วยังไม่มีเสียง cut ตัดหางเสียงเก่า bl เปิดเสียงน้ำเดือด mt pt เวลาที่ไม่ดังและที่ดัง 40 ครั้งล่าสุด)
    เสียงที่ยังถอดรหัสไม่เสร็จ รอเสียงของตัวเอง 0.45 วินาทีแล้วเล่นตามหนึ่งครั้ง ไม่ยืมเสียงอื่นมาแทน (กฎหมวด 30 ข้อ 2)
    VO.brew = เสียงขั้นชงชาที่ดังอยู่ ขั้นใหม่ตัดหางขั้นเก่า เสียงจึงไม่ทับกัน (keep = เข้าช่องโดยไม่ตัดเสียงเดิม ใช้กับเสียงวางกาที่ตามหลังเสียงรินชา) */
 const DOORP=-.9,VO={brew:[]},LASTP={},S5={v:205,play:0,late:0,miss:0,cut:0,bl:0,blerr:0,pre:0,tx:0,log:[],mt:[],pt:[]};
 /* ส่งรหัสเสียงให้คนรอบตัว (tx = จำนวนที่ส่ง) รอบ 205 แก้บั๊กตั้งแต่รอบ 200: บล็อกนี้เคยเรียก mpAct ซึ่งมีอยู่เฉพาะในระบบเสียง มองไม่เห็นจากที่นี่ คำสั่งพังเงียบในตัวดักข้อผิดพลาด
    คนที่ยืนใกล้จึงไม่เคยได้ยินเสียงแผงชา งานในเมือง กิจการ และค่ายกลข้ามโลกของผู้เล่นคนอื่นเลย ตอนนี้ส่งผ่าน HOOK.mpAct ช่องเดียวกับที่ระบบเสียงใช้ ตัวตรวจเฝ้าว่าเสียงร้านที่ดังต้องส่งออกจริง */
 const mpAct=c=>{try{if(typeof HOOK.mpAct!=='function')return 0;HOOK.mpAct(c);S5.tx++;return 1}catch(e){return 0}};
 const s5T=a=>{a.push(Date.now());if(a.length>40)a.splice(0,a.length-40)};
 const sFiles=nm=>{try{const AU=window.__AUDIO;if(!AU||!AU.KN)return[];return Array.isArray(nm)?nm.filter(n=>AU.KN.url[n]):(typeof nm==='string'?(AU.KN.url[nm]?[nm]:AU.rs(nm)):[])}catch(e){return[]}};
 const sWant=nm=>{try{const AU=window.__AUDIO;if(!AU||typeof AU.knWant!=='function')return;sFiles(nm).forEach(n=>{try{AU.knWant(n,1)}catch(e){}})}catch(e){}};
 const s1=(nm,o,tr)=>{try{const E2=HOOK.eng2;if(!E2||!E2.c()||!HOOK.envK)return null;const F=sFiles(nm),R=F.filter(n=>E2.buf(n));
   if(!R.length){sWant(nm);if(!tr&&F.length){S5.late++;setTimeout(()=>{try{s1(nm,Object.assign({},o,{at:0}),1)}catch(e){}},450)}else{S5.miss++;s5T(S5.mt)}return null}
   let n=R[Math.floor(Math.random()*R.length)];const key=F[0];if(R.length>1&&LASTP[key]===n)n=R[(R.indexOf(n)+1)%R.length];LASTP[key]=n;
   const r=HOOK.envK(n,o);if(r){S5.play++;s5T(S5.pt)}else{S5.miss++;s5T(S5.mt)}return r}catch(e){S5.miss++;return null}};
 const cutCh=ch=>{try{const L=VO[ch];if(!L||!L.length)return;const E2=HOOK.eng2,c=E2&&E2.c();if(c){const T=c.currentTime;L.forEach(r=>{try{if(r&&r.end>T){r.g.gain.cancelScheduledValues(T);r.g.gain.setTargetAtTime(0,T,.02);r.s.stop(T+.12);S5.cut++}}catch(e){}})}L.length=0}catch(e){}};
 /* เวลาที่เสียงขั้นชงชาล่าสุดยังดังเหลืออยู่ (วินาที ไม่เกิน 2.5) ใช้เลื่อนเสียงวางกาให้ดังหลังเสียงรินชาจบ */
 const brewTail=()=>{try{const E2=HOOK.eng2,c=E2&&E2.c();if(!c)return 0;let t=0;VO.brew.forEach(r=>{if(r&&r.end>c.currentTime)t=Math.max(t,r.end-c.currentTime)});return Math.min(2.5,t)}catch(e){return 0}};
 const fxs=(k,sp,ch,dl,keep)=>{try{const L=SND[k];if(!L)return;if(ch&&!keep)cutCh(ch);
   L.forEach(e=>{try{const o={g:e[1],at:(e[2]||0)+(dl>0?dl:0),att:.005,rel:.06,bus:'skill',pan:(sp==null||e[3]==null)?0:DOORP+(sp-DOORP)*e[3]};if(e[4]>0){o.dur=e[4];o.rel=.35}
     const r=s1(e[0],o);if(ch&&r&&VO[ch])VO[ch].push(r);if(S5.log.push([Date.now(),k,Array.isArray(e[0])?e[0][0]:e[0],r?1:0,Math.round(o.pan*100)/100])>80)S5.log.splice(0,30)}catch(x){}});
   try{mpAct(CODE[k])}catch(x){}}catch(e){er('เสียง',e)}};
 /* ที่นั่งของลูกค้า: ประตูอยู่ทางซ้าย ที่นั่งเรียงจากซ้ายไปขวา คนมาใหม่นั่งโต๊ะซ้ายสุดที่ว่าง เสียงของลูกค้าแต่ละคนดังจากที่นั่งของเขา */
 const seatFree=()=>{const cap=sesCap(),used={};if(SES)SES.cust.forEach(c=>{if(Number.isInteger(c.seat))used[c.seat]=1});for(let i=0;i<cap;i++)if(!used[i])return i;return 0};
 const seatPan=c=>{const cap=sesCap(),i=c&&Number.isInteger(c.seat)&&c.seat>=0&&c.seat<cap?c.seat:0;return cap>1?Math.round((-.7+1.4*i/(cap-1))*100)/100:0};
 let tapT=0;
 /* เสียงน้ำเดือด: ดังต่อเนื่องตั้งแต่น้ำเดือดจนยกกาลง (เดิมเป็นเสียงสั้นทุก 2.6 วินาที) เดือดเกิน 4 วินาทีเสียงดังขึ้น เตือนว่าใกล้เดือดนานเกิน (เกิน 6 วินาทีน้ำแก่) มีได้เสียงเดียวแม้ตั้งกาหลายใบ
    ดังเฉพาะตอนเมนูของแผงเปิดอยู่ (ตอนถอยออกจากเคาน์เตอร์ แผงพัก เวลาไม่เดิน) ตัวเดินเวลาทุกครึ่งวินาทีเรียก blSync ตัวตรวจและตัวซ่อมเฝ้าไม่ให้ค้าง
    คนรอบตัวได้ยินผ่านรหัส rjboil ทุก 4.7 วินาที (ยาวเท่าไฟล์ เสียงจึงต่อกันพอดี ไม่ทับกัน) */
 let BL=null,blTx=0;const BLG=.5,BLN='r_s5boil_1';
 const blWant=()=>{if(!SES)return 0;const now=Date.now();let w=0;SES.cust.forEach(c=>{if(c.st==='brew'&&c.boil&&!c.boil.off&&now>=c.boil.ready)w=Math.max(w,now>=c.boil.ready+4000?2:1)});return w};
 const blStart=()=>{try{if(BL)return;const E2=HOOK.eng2,c=E2&&E2.c();if(!c)return;const b=E2.buf(BLN);if(!b){E2.want(BLN);return}
   const s=c.createBufferSource(),g=c.createGain(),lp=E2.lp(BLN);s.buffer=b;s.loop=true;if(lp&&lp[1]>lp[0]&&lp[1]<=b.duration){s.loopStart=lp[0];s.loopEnd=lp[1]}
   g.gain.value=0;s.connect(g);g.connect(E2.bus(c,'skill'));s.onended=()=>{try{s.disconnect();g.disconnect()}catch(e){}};s.start(c.currentTime,lp?lp[0]:0);
   g.gain.setTargetAtTime(BLG,c.currentTime,.15);BL={s,g,c,t:Date.now(),lv:1};S5.bl++}catch(e){S5.blerr++;er('เสียงน้ำเดือด',e)}};
 const blStop=()=>{const v=BL;BL=null;blTx=0;if(!v)return;try{const T=v.c.currentTime;v.g.gain.cancelScheduledValues(T);v.g.gain.setTargetAtTime(0,T,.07);v.s.stop(T+.5)}catch(e){}};
 const blOn=()=>(mine('th')||mine('yn'))?blWant():0;
 const blSync=()=>{try{const w=blOn();if(!w)return blStop();blStart();if(BL&&BL.lv!==w){BL.lv=w;BL.g.gain.setTargetAtTime(w>1?.8:BLG,BL.c.currentTime,.5)}const now=Date.now();if(now-blTx>=4700){blTx=now;try{mpAct(CODE.boil)}catch(e){}}}catch(e){}};
 /* เตรียมเสียงไว้ล่วงหน้า (ทุก 5 วินาที ทั้งสั่งถอดรหัสและบอกว่ายังใช้อยู่ เสียงจึงไม่ถูกคืนหน่วยความจำกลางรอบ) ในโรงน้ำชาเตรียมเสียงแผงชาและเสียงเหตุการณ์ในร้าน (ม้า ฟ้าร้อง) ในเมืองเตรียมเสียงงานเก็บเกี่ยวทุกงานและเสียงโรงทำของที่ใช้บ่อย
    เสียงที่นานๆ ใช้ครั้ง (ประดับดอกไม้ เรียนสูตร ทอผ้า) ไม่เตรียมไว้ เพื่อไม่กินหน่วยความจำโทรศัพท์ ครั้งแรกดังช้ากว่าคำบอกไม่เกินครึ่งวินาที ออกจากดาวแล้วเกมคืนหน่วยความจำเองตามปกติ */
 const TEAK=['s5kettle','s5rinse','s5pour','s5fill','s5lid','s5pot','s5serve','s5tap','s5plate','s5drop','s5bell','s5sit','s5tip','s5clap','s5dump','s5scrape','s5open','s5close','s5crate','s5wood',BLN,'crackle','quill','coins','grind','horse','thunder'].concat(STEPW,SIPX,TEAL);
 const CITYK=['s5clay','s5weave','s5crate','s5bath','s5bathw','s5wood',BLN,'crackle','scissors','coins','leaves','hit_hack','splash','grind'].concat(TEAL);
 let preT=0;
 const preTick=now=>{try{if(now-preT<5000)return;const z=zNow();if(!z||!z.rj)return;preT=now;const AU=window.__AUDIO;if(!AU||typeof AU.knWant!=='function')return;(z.id===ZT?TEAK:CITYK).forEach(k=>sFiles(k).forEach(n=>{try{AU.knWant(n)}catch(e){}}));S5.pre++}catch(e){}};
