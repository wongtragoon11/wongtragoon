/* ===== รอบ 211 ไฟล์ src/modern/systems/homeSystem.js คอนโดรื่นรมย์ เรสซิเดนซ์ เปิดให้เช่า ห้องของเจ้า สระว่ายน้ำ และห้องฟิตเนส (กฎหมวด 31 ส่วนเพิ่มรอบ 211 เอกสารโปรเจกต์ rules/modern-world-add-r211.md)
   ผู้บงการสั่ง 7 ธ.ค. 2569 09:33: "เพิ่มบ้าน เพิ่มคอนโด ทำหลายๆอย่าง ในกรุงเทพฯ ต้องมีอะไรให้ทำเยอะ ไม่ให้ผู้เล่นเบื่อ ... ทุกอย่างต้องมีเสียงเป็นของตัวเอง แม้กระทั่งเสียงของสิ่งของ ... การเดินตรงไหนเป็นเสียงยังไงในโลกจริง"
   วิธีทำ (ห้องส่วนตัวแบบเกมเสียงที่เล่นด้วยตัวอ่านหน้าจอ):
     (รอบ 211 ถึง 216 ร่างยืนที่ประตูล็อบบี้ ข้างในเป็นจุดเดินด้วยเมนู รอบ 217 เปลี่ยนเป็นห้องจริงบนกริด ดูหัวข้อรอบ 217 ข้างล่าง)
       ล็อบบี้ ทางเดิน ห้องน้ำ มุมครัว ระเบียง ขอบสระ ห้องฟิตเนส = กระเบื้อง (ชุด mwtile) / โซฟาและเตียงในห้อง = พื้นไม้ (ชุด wood ของเกม)
     ห้องของแต่ละคนเป็นห้องส่วนตัว คนอื่นเข้าไม่ได้ เสียงที่ทำในอาคารไม่ส่งให้คนข้างนอกได้ยิน ในอาคารเสียงรถข้างนอกเบาเหมือนในร้านสะดวกซื้อ ระเบียงและสระกลางแจ้งได้ยินเสียงเมือง
     ลูกศรทั้ง 4 ทิศ และ Enter ระหว่างอยู่ในอาคาร = เปิดเมนูของที่ที่ยืนอยู่ (ไม่เดินในโลก) / กด M เดินอัตโนมัติไปที่อื่น = เดินออกจากคอนโดไปเลย
   ข้อมูลใน S.mw (สคีมาในศูนย์กลางสถานะ เซฟเก่าได้ค่าเริ่มต้น 0): hmT ชนิดห้อง hmN เลขห้อง hmD วันสุดท้ายของสัญญา (นับวันตามเวลาไทย) hmP วันที่ซื้อสิทธิ์ใช้สระ fr ของในตู้เย็น
   ราคา (ข้อเสนอของหัวหน้าวิศวกร อิงค่าเช่าคอนโดเก่าย่านชานเมืองกรุงเทพฯ ปรับได้ที่ PLAN): สตูดิโอรายสัปดาห์ 1,500 รายเดือน 4,500 หนึ่งห้องนอนรายเดือน 7,500 บาท ไม่เก็บเงินประกัน คนนอกใช้สระและฟิตเนสวันละ 100 บาท
   ห้ามมีระบบบัตร (คำสั่งผู้บงการ 16 พ.ย. 2569): ล็อบบี้เข้าด้วยลายนิ้วมือ ห้องเข้าด้วยรหัสกลอนประตูดิจิทัล คนนอกได้สายรัดข้อมือ ===== */
/* ===== รอบ 217 (ผู้บงการสั่ง 11 ธ.ค. 2569 01:01 "คอนโดต้องกด Enter เข้าไปแล้วเดินเองได้เหมือนบ้าน กด Tab ชั้นล่างเจอของในล็อบบี้ ชั้นอื่นเจอห้องต่างๆ ห้องเช่าตัวเองเจอของในห้อง") กฎ rules/modern-world-add-r217.md
   ข้างในคอนโดเป็นห้องจริงบนกริดของเขต (ตาราง CZ ในระบบแผนที่ worldSystem.js) ร่างเดินเองด้วยลูกศร ชนผนังและของตั้ง เสียงเท้าตามพื้นจริง (กระเบื้อง mwc พื้นไม้ในห้อง mww)
   ของทุกชิ้นเป็นจุดในโลก (ป้าย ci = โซน ck = รหัสของ ไม่มีป้าย npc ตัวเดินอัตโนมัติของเกมจึงเดินถึงช่องของสิ่งนั้นพอดี ไม่หยุดห่าง 2 ก้าวแบบเป้าที่เป็นคน) ปุ่ม Tab ปุ่ม A และ Shift N ของโลกปัจจุบันจึงใช้ข้างในได้ กด Enter = ใช้สิ่งที่ยืนติด (รอบ 266: ทำได้อย่างเดียวทำเลย หลายอย่างขึ้นเมนู รายการเดินไปซ้ำกับปุ่ม M และ Tab เอาออก)
   ลิฟต์และประตูห้อง = ย้ายร่างไปโซนอื่นด้วยลำดับเสียงเดิม / ข้ามเขตย่อยในห้อง (ห้องน้ำ ระเบียง ห้องนอน) = เสียงเปิดปิดไฟและประตูดังเอง / ตรรกะเช่า นอน อาบน้ำ ตู้เย็น ว่ายน้ำ ฟิตเนส ไม่เปลี่ยน
   ล็อบบี้กับชั้น 8 เป็นที่ส่วนกลาง (คนในโซนเดียวกันเห็นและได้ยินกัน) ทางเดิน ห้อง และในลิฟต์เป็นที่ส่วนตัว / ปิดเกมตอนอยู่ในคอนโด เข้าเกมใหม่มายืนหน้าประตูล็อบบี้ (สถานะในอาคารไม่ลงเซฟ) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const STM=()=>MW.sys.state&&MW.sys.state.ST,AUS=()=>MW.sys.audio,LF=()=>MW.sys.life,TM=()=>MW.sys.time,AU=()=>window.__AUDIO;
 const CN='คอนโดรื่นรมย์ เรสซิเดนซ์',DOORL=[489,89],DOORT=[489,88],/* รอบ 212: อยู่ในคอนโด ร่างยืนบนช่องประตูล็อบบี้ (ในตัวอาคาร) คนข้างนอกจึงไม่เห็นไม่ได้ยิน ออกแล้วกลับมายืนหน้าประตู */STEPMS=470,DAYMS=86400000,TZ=25200000,FRMAX=30,PASS=100,NOOD=180000;
 const RT={1:'ห้องสตูดิโอ 24 ตารางเมตร',2:'ห้องหนึ่งห้องนอน 35 ตารางเมตร'};
 const PLAN=[{id:'w1',t:1,d:7,p:1500,n:'ห้องสตูดิโอ 24 ตารางเมตร สัญญารายสัปดาห์ 7 วัน'},{id:'m1',t:1,d:30,p:4500,n:'ห้องสตูดิโอ 24 ตารางเมตร สัญญารายเดือน 30 วัน'},{id:'m2',t:2,d:30,p:7500,n:'ห้องหนึ่งห้องนอน 35 ตารางเมตร สัญญารายเดือน 30 วัน'}];
 const SWIM=[{id:'s4',n:'ว่ายน้ำ 4 รอบสระ',lap:4,g:2,c:{hun:-10,thi:-25,ene:-30}},{id:'s10',n:'ว่ายน้ำ 10 รอบสระ',lap:10,g:4,c:{hun:-25,thi:-60,ene:-70}}],LAPMS=22000;
 /* รอบ 217: ชื่อของในอาคาร ชื่อโซน และชื่อเขตย่อย (ตำแหน่งอยู่ในตาราง CZ ของระบบแผนที่) */
 const ON={door:'ประตูกระจกล็อบบี้',desk:'เคาน์เตอร์นิติบุคคล',mail:'ตู้จดหมาย',lift:'ลิฟต์',panel:'แผงปุ่มในลิฟต์',rdoor:'ประตูห้อง ทางออกไปทางเดิน',bath:'ห้องน้ำ',kitch:'มุมครัว',sofa:'โซฟาและโทรทัศน์',bed:'เตียง',balc:'ระเบียง',pool:'บันไดลงสระว่ายน้ำ',pshw:'ฝักบัวข้างสระ',gym:'เครื่องออกกำลังกายในห้องฟิตเนส'};
 const ZN9={lobby:'ล็อบบี้ชั้น 1',fac:'ชั้น 8 สระว่ายน้ำกลางแจ้งและห้องฟิตเนส'},SPK={lobby:'lobby',cab:'cab',hall:'hall',r1:'room',r2:'room',fac:'fac'};
 const AN={bath:'ในห้องน้ำ',balc:'ที่ระเบียง',bedr:'ในห้องนอน',land:'ตรงโถงหน้าลิฟต์',gym:'ในห้องฟิตเนส',deck:'ที่ลานริมสระกลางแจ้ง'};
 const H={in:0,sp:'',z:'',ak:'',nw:0,at:0,fl:1,x:0,y:0,busy:'',tok:0,tm:0,bt:0,lx:'',tv:0,lift:1,n:0,err:0,ent:0,ext:0,rent:0,swim:0,shw:0,fx:0,lastShw:0,lastFace:0,seq:0,area:0,kick:0};
 const bad=(w,e)=>{H.err++;MW.er('home',w,e)};
 const WD=()=>MW.sys.world;
 const mvTo=p=>{try{const W0=WD();posAllow();S.x=W0.X0+p[0];S.y=W0.Y0+p[1];posNote();try{walk=false;if(goal&&goal.mwP)goal.mwP=null}catch(e){}H.x=S.x;H.y=S.y}catch(e){bad('ย้ายตำแหน่งในคอนโด',e)}};
 const inBd=()=>{try{const W0=WD();return !!W0&&!!MW.zone(S.x,S.y)&&W0.inR(S.x-W0.X0,S.y-W0.Y0,W0.CONDO.b)}catch(e){return false}};
 const ST0=()=>{const ST=STM();return ST&&ST.has()?ST:null};
 const g=k=>{const ST=ST0(),v=ST?ST.get(k):undefined;return Number.isInteger(v)?v:0};
 const today=()=>{try{const L9=LF();return L9&&L9.dayNo?L9.dayNo():0}catch(e){return 0}};
 const sNow=()=>{try{return MW.sys.state.sNow()}catch(e){return Date.now()}};
 const thHour=()=>{try{return TM().parts().h}catch(e){return Math.floor(((sNow()+TZ)%DAYMS)/3600000)}};/* รอบ 213: ชั่วโมงของนาฬิกาในเกม (1 ชั่วโมงจริง = 1 วันในเกม) */
 const active=()=>{const d=today();return d>0&&g('hmT')>0&&g('hmD')>=d};
 const left=()=>active()?g('hmD')-today()+1:0;
 const fre=()=>{try{const e=HOOK.jdLeft?HOOK.jdLeft('rm'):0;return e>0?e:0}catch(e){return 0}};/* รอบ 294 สิทธิ์ห้องพักฟรี คืนเวลาที่เหลือ (มิลลิวินาที) */
 const passOk=()=>active()||fre()>0||(g('hmP')>0&&g('hmP')===today());
 const poolOpen=()=>{const h=thHour();return h>=6&&h<21};
 const hsh=s=>{let h=2166136261;for(const c of String(s||'')){h^=c.codePointAt(0);h=Math.imul(h,16777619)>>>0}return h>>>0};
 const unitNo=(t,nm)=>{const h=hsh(nm!==undefined?nm:(typeof S!=='undefined'&&S&&S.pname)||'ผู้เล่น');return (9+h%20)*100+(t===2?17+((h>>>8)%8):1+((h>>>8)%16))};
 const unOk=(n,t)=>{const f=Math.floor(n/100),u=n%100;return f>=9&&f<=28&&(t===2?u>=17&&u<=24:u>=1&&u<=16)};
 const myFl=()=>Math.floor(g('hmN')/100)||0;
 const roomNm=()=>'ห้อง '+g('hmN')+' ชั้น '+myFl();
 const dayTxt=d=>{try{const T9=TM();return T9.dateTxt(T9.parts(d*DAYMS-TZ+43200000))}catch(e){return ''}};
 const leaseTxt=()=>{const t=g('hmT');if(!t)return 'คุณยังไม่ได้เช่าห้องใน'+CN;if(!active())return 'สัญญาเช่า'+roomNm()+' หมดแล้ว';
  return roomNm()+' เหลือ '+left()+' วัน ถึง'+dayTxt(g('hmD'))};
 /* ---------- เสียง ---------- */
 const fx=(k,dl,gn)=>{try{const A9=AUS();H.fx++;return !!(A9&&A9.fx(k,dl,gn))}catch(e){return false}};
 const cashFx=(amt,dl)=>{try{const A9=AUS();return A9&&A9.cash?A9.cash(amt,dl):0}catch(e){return 0}};/* รอบ 220: เสียงเงินสดตามจำนวนจริง (แบงก์และเหรียญ) คืนค่าวินาทีที่เสียงใช้ */
 const one=(n,gn)=>{try{const A9=AUS();H.fx++;return !!(A9&&A9.play(n,{g:gn||.75,bus:'sfx',att:.005,rel:.08}))}catch(e){return false}};
 const foot=f=>{try{const A9=AUS();if(A9&&A9.stepNow)A9.stepNow(.55)}catch(e){}};/* รอบ 226: ก้าวในฉากคอนโด (เข้าออกล็อบบี้ ลิฟต์ ห้องพัก) ใช้ชุดเสียงเท้าของพื้นที่ยืนอยู่ตามที่ผู้บงการเลือก */
 const GL=()=>{try{return AUS().GRP9}catch(e){return null}};
 const loopOn=k=>{try{if(typeof HOOK.bedSet!=='function')return;const G9=GL(),q=G9&&G9[k];if(!q)return;const U=AU();HOOK.bedSet('mwhx','r_'+k+'_1',q[2]*(U&&U.med?U.med():1),0,20000,1,.4);H.lx=k}catch(e){bad('ลูปเสียงของใช้',e)}};
 const loopOff=()=>{if(!H.lx)return;H.lx='';try{if(typeof HOOK.bedSet==='function')HOOK.bedSet('mwhx',null,0)}catch(e){}};
 const MINE=['mwfscan','mwlatch','mwkey','mwdopn','mwdcls','mwlfto','mwlftc','mwding','mwvent','mwmbox','mwshwr','mwtap','mwflush','mwfill','mwclick','mwlton','mwltof','mwbed','mwrise','mwsofa','mwtvon','mwtvof','mwbalo','mwbalc','mwpool','mwswim','mwfrdg','mwmwo','mwmwc','mwmwh'];
 const prep=()=>{try{const U=AU(),G9=GL();if(!U||!U.knWant||!G9)return 0;const L=[];MINE.forEach(k=>{const q=G9[k];if(q)for(let i=1;i<=q[0];i++)L.push('r_'+k+'_'+i)});
   ['r_mwac_1','r_mwmicro_1','r_mwpour_1','r_mwbox_1','r_mwput_1','r_mwput_2','r_mwpickb_1','r_mwrcpt_1'].forEach(n=>L.push(n));try{const A9=AUS();if(A9&&A9.FS&&U.FT)['m5plaza_condo','m5lobby','m5cab','m5hall','m5room_wood','m5room_tile','m5room_bath','m5room_balc','m5fac_land','m5fac_deck','m5fac_gym'].forEach(k=>(U.FT[A9.FS[k]]||[]).forEach(n=>{if(!L.includes(n))L.push(n)}))}catch(x){}/* รอบ 226: ชุดเสียงเท้าของทุกพื้นที่ในคอนโด */
   U.knWant(L,1);return L.length}catch(e){bad('เตรียมเสียงคอนโด',e);return 0}};
 /* ---------- ลำดับเหตุการณ์ (ทุกตัวจับเวลาผูกกับเลขลำดับ ออกจากอาคารหรือหยุดแล้วลำดับเก่าหยุดทันที) ---------- */
 const run=(label,steps,done)=>{try{walk=false}catch(e){}const tok=++H.tok;clearTimeout(H.tm);H.busy=label||'';H.bt=Date.now();H.seq++;let i=0;
  const nx=()=>{if(tok!==H.tok)return;if(!(H.in||H.ho)||!MW.inMw){H.busy='';return}if(i>=steps.length){H.busy='';try{if(done)done()}catch(e){bad('จบลำดับเหตุการณ์',e)}return}
   const s=steps[i++];try{if(s[1])s[1]()}catch(e){bad('ลำดับเหตุการณ์',e)}H.tm=setTimeout(nx,Math.max(0,s[0]|0))};nx()};
 const stop=say=>{const was=H.busy;H.tok++;clearTimeout(H.tm);H.busy='';loopOff();if(say&&was)MW.tell('หยุด'+was+'แล้ว')};
 /* ---------- รอบ 217: โซน ของ และเขตย่อย อ่านจากช่องที่ร่างยืนอยู่จริง ---------- */
 const zNow=()=>{try{const W0=WD();return MW.zone(S.x,S.y)?W0.czAt(S.x-W0.X0,S.y-W0.Y0):null}catch(e){return null}};
 const zById=id=>{try{return WD().CZ.find(z=>z.id===id)||null}catch(e){return null}};
 const sync=()=>{const z=H.in?zNow():null;H.z=z?z.id:'';H.sp=z?SPK[z.id]||'':'';return z};
 const areaK=()=>{try{const z=zNow();if(!z)return '';const W0=WD(),l=S.x-W0.X0,t=S.y-W0.Y0,a=z.ar.find(q=>l>=q[1]&&l<=q[3]&&t>=q[2]&&t<=q[4]);return a?a[0]:''}catch(e){return ''}};
 const HI=()=>EAR.in?!!zNow():!!H.in,HZ=()=>{if(!EAR.in)return H.z;const z=zNow();return z?z.id:''};/* รอบ 318: ตอนฟังแทนเพื่อนที่ส่องกล้องอยู่ ดูจากช่องที่เขายืน */
 const isRoom=()=>HZ()==='r1'||HZ()==='r2';
 const OB=[];
 /* รอบ 302 สัตว์เลี้ยงในคอนโดของร้านหยก (ผู้บงการสั่ง 25 ธ.ค. 2569 03:07 และ 05:28 ให้ทำก่อน): แมวกับสุนัขเป็นจุดในห้องของเจ้าของ เห็นเฉพาะคนที่ซื้อแล้ว ห้องเป็นห้องส่วนตัว จึงไม่มีข้อมูลออกเครือข่าย
    ตำแหน่งเป็นช่องพื้นไม้ที่เดินได้ในห้องแต่ละแบบ [โซน ชนิด คอลัมน์ แถว] ความเป็นเจ้าของมาจากบันทึกการซื้อที่เซิร์ฟเวอร์ตรวจ (HOOK.jdHas) ไม่มีช่องเซฟใหม่ */
 const PETS=[['r1','pcat',428,60],['r1','pdog',427,60],['r2','pcat',434,58],['r2','pdog',433,59]],PETG={pcat:'jp_cat',pdog:'jp_dog'},PETN={pcat:'แมว',pdog:'สุนัข'},PT={T:0,n:0,amb:0,err:0},r2=()=>1+Math.floor(Math.random()*2),pfx=c=>{try{HOOK.jd.fx(c)}catch(e){PT.err++;bad('เสียงสัตว์เลี้ยง',e)}};/* เสียงเล่นผ่านตารางเสียงของร้านหยก (SND ใน topup-system.js) ไฟล์ r_mwpt ไม่อยู่ในชุดเสียงชีวิตในเมืองที่นับจำนวนแยกตามรอบ */
 const petHas=k=>{try{return !!(PETG[k]&&typeof HOOK!=='undefined'&&HOOK.jdHas&&HOOK.jdHas(PETG[k]))}catch(e){return false}},hid=w=>!!(w&&w.pet&&!petHas(w.ck));
 const petDo=(k,a)=>{try{const c=k==='pcat';PT.n++;if(a==='pet'){pfx(c?'ptcp':'ptdp');MW.tell('ลูบ'+PETN[k]+'แล้ว')}else if(a==='feed'){pfx(c?'ptcf':'ptdf');MW.tell('ให้อาหาร'+PETN[k]+'แล้ว')}else{pfx((c?'ptcm':'ptdb')+r2());MW.tell('เรียก'+PETN[k]+'แล้ว')}}catch(e){PT.err++;bad('สัตว์เลี้ยงในคอนโด',e)}};
 const petAmb=now=>{try{if(!H.in||H.busy||(H.z!=='r1'&&H.z!=='r2')){PT.T=0;return}const L=['pcat','pdog'].filter(petHas);if(!L.length){PT.T=0;return}if(!PT.T){PT.T=now+20000+Math.random()*30000;return}if(now<PT.T)return;PT.T=now+25000+Math.random()*35000;const k=L[Math.floor(Math.random()*L.length)];pfx((k==='pcat'?'ptcq':'ptdq')+r2());PT.amb++}catch(e){PT.err++;bad('เสียงสัตว์เลี้ยงในคอนโด',e)}};
 const isU=w=>/^u\d+$/.test(String(w&&w.ck));
 const uNo=w=>H.fl*100+(+String(w.ck).slice(1));
 const mine=w=>isU(w)&&g('hmT')>0&&g('hmN')===uNo(w);
 const oName=w=>w.pet?PETN[w.ck]+'ของคุณ':isU(w)?'ประตูห้อง '+uNo(w)+(mine(w)?' ห้องของคุณ':''):(w.ck==='door'?ON.door+' ทางออกจากคอนโด':ON[w.ck]||'ของในคอนโด');
 const nmOf=w=>String((w&&w.n)||'').replace(/ \(กด.*$/,'');
 const obPut=()=>{let f=0;try{const W0=WD();if(!OB.length)W0.CZ.forEach(z=>z.ob.forEach(o=>OB.push({z:W0.ZID,n:'',x:W0.X0+o[1],y:W0.Y0+o[2],mw:1,fk:1,obj:1,ci:z.id,ck:o[0],px:W0.X0+o[1],py:W0.Y0+o[2]})));if(OB.length&&!OB.some(w=>w.pet))PETS.forEach(p=>OB.push({z:W0.ZID,n:'',x:W0.X0+p[2],y:W0.Y0+p[3],mw:1,fk:1,obj:1,pet:1,ci:p[0],ck:p[1],px:W0.X0+p[2],py:W0.Y0+p[3]}));
   OB.forEach(w=>{if(hid(w)){const i=W.indexOf(w);if(i>=0){W.splice(i,1);f++}return}const n=oName(w)+' (กด Enter)';if(w.n!==n){w.n=n;f++}if(w.x!==w.px||w.y!==w.py||w.z!==W0.ZID){w.x=w.px;w.y=w.py;w.z=W0.ZID;f++}if(!W.includes(w)){W.push(w);f++}})}catch(e){bad('ลงของในคอนโด',e)}return f};
 const obOk=()=>{try{const W0=WD();return OB.length>0&&OB.filter(w=>w.pet).length===PETS.length&&OB.every(w=>hid(w)?!W.includes(w):w.x===w.px&&w.y===w.py&&w.z===W0.ZID&&w.n===oName(w)+' (กด Enter)'&&W.includes(w))}catch(e){return false}};
 const dOf=w=>Math.hypot(w.x-S.x,w.y-S.y);
 const zOb=()=>OB.filter(w=>w.ci===H.z&&!hid(w)).sort((a,b)=>dOf(a)-dOf(b));
 /* ของที่ใช้ได้ตอนนี้: ยืนบนช่องของสิ่งไหนพอดี ได้สิ่งนั้นอย่างเดียว ไม่อย่างนั้นได้ทุกอย่างที่อยู่ติดตัว (ห่างไม่เกิน 1 ช่อง) */
 const nearOb=()=>{const L=zOb().filter(w=>Math.max(Math.abs(w.x-S.x),Math.abs(w.y-S.y))<=1),here=L.filter(w=>w.x===S.x&&w.y===S.y);return here.length?here:L};
 const cur=()=>nearOb()[0]||null;
 const spotK=()=>{const c=cur();return c?c.ck:''};
 const spName=()=>isRoom()?'ใน'+roomNm():H.z==='hall'?'ทางเดินชั้น '+H.fl:H.z==='cab'?'ในลิฟต์':ZN9[H.z]||'';
 const inB=()=>!!H.in;
 const quiet=()=>HI()&&HZ()!=='lobby'&&HZ()!=='fac';
 const isOut=()=>{const k=areaK();return k==='balc'||k==='deck'};
 const indoor=()=>HI()&&!isOut();
 const amb=()=>{if(!HI())return null;const k=areaK();if(k==='balc')return null;if(k==='deck')return ['r_mwpool_1',.45];if(isRoom())return ['r_mwac_1',.22];if(HZ()==='fac')return ['r_mwvent_1',.3];return ['r_mwvent_1',HZ()==='lobby'?.32:.22]};
 const whereTxt=()=>{sync();const c=cur(),k=areaK();return 'อยู่'+spName()+(AN[k]?' '+AN[k]:'')+(c?' ตรง'+nmOf(c):'')+(H.busy?' กำลัง'+H.busy:'')};
 const hint=k=>({desk:'เช่าห้อง ต่อสัญญา และซื้อสิทธิ์ใช้สระได้ที่นี่',mail:'เปิดตู้จดหมายได้',lift:'กดเรียกลิฟต์ได้',panel:'เลือกชั้นได้',rdoor:'ออกจากห้องได้ที่นี่',bath:'อาบน้ำ ล้างหน้า และเข้าห้องน้ำได้',kitch:'มีตู้เย็น กาต้มน้ำ และไมโครเวฟ',sofa:'นั่งพักและเปิดโทรทัศน์ได้',bed:'นอนหลับได้',balc:'ได้ยินเสียงเมืองข้างนอก',pool:'ลงว่ายน้ำได้',pshw:'อาบน้ำล้างตัวหลังว่ายน้ำได้',gym:'ออกกำลังกายได้',door:'ออกจากคอนโดได้'})[k]||(/^u\d+$/.test(String(k))?'ห้องของคุณกดรหัสกลอนประตูเข้าได้':'');
 /* ---------- เข้าและออกจากอาคาร ---------- */
 const nearDoor=()=>{try{const W0=MW.sys.world;return !!W0&&MW.inMw&&Math.abs(S.x-(W0.X0+DOORL[0]))<=2&&Math.abs(S.y-(W0.Y0+DOORL[1]))<=2}catch(e){return false}};
 const busyOut=()=>{const J=MW.sys.job,L9=LF();if(L9&&L9.L&&L9.L.ex)return 'กำลังออกกำลังกายอยู่ ทำให้ครบชุดก่อน';if(J&&J.J&&J.J.k&&J.J.k!=='del')return 'คุณกำลังทำงานอยู่ เลิกงานก่อนค่อยเข้าคอนโด กด G ดูงาน';try{const CR=MW.sys.career;if(CR&&CR.on&&CR.on())return 'คุณกำลังทำงานอยู่ เลิกงานก่อนค่อยเข้าคอนโด กด G ดูงาน'}catch(e){}/* รอบ 218: อาชีพของระบบอาชีพ */return ''};
 const goalOff=()=>{try{walk=false;if(goal&&!goal.mon)goal=null}catch(e){}};/* เป้าหมายเดินอัตโนมัติของอีกฝั่งประตูใช้ต่อไม่ได้ */
 const enter=vis=>{try{if(H.in)return false;if(!nearDoor()){MW.tell('ต้องยืนหน้าประตูกระจกล็อบบี้'+CN+'ก่อน');return false}const w=busyOut();if(w){MW.tell(w);return false}
   {const BK=MW.sys.bike;if(BK&&BK.on&&BK.on()){MW.tell('ลงจากรถก่อนค่อยเข้าคอนโด กด Esc ลงจากรถ');return false}}
   const z=zById('lobby');if(!z){bad('เข้าคอนโด',new Error('ไม่มีผังล็อบบี้'));return false}
   const L9=LF();if(L9&&L9.L&&L9.L.sit&&!L9.L.sit.home)L9.sitEnd(0);
   H.in=1;H.fl=1;H.ent++;H.tv=0;prep();goalOff();mvTo(z.e);sync();obPut();H.ak=areaK();
   const st=vis?[[900,()=>fx('mwkey')],[2600,()=>MW.tell('เจ้าหน้าที่เปิดประตูให้')],[700,()=>fx('mwlatch',0,.7)]]:[[600,()=>fx('mwfscan')],[500,()=>one('r_mwlatch_1')]];
   st.push([650,()=>one('r_mwdopn_1')],[STEPMS,()=>foot('tile')],[STEPMS,()=>foot('tile')],[700,()=>foot('tile')],[300,()=>one('r_mwdcls_2')]);
   run('เดินเข้าคอนโด',st,()=>{MW.tell('เข้าล็อบบี้แล้ว'+(active()&&left()<=2?' '+leaseTxt():''));MW.vo('hin',{act:active()})});return true}catch(e){bad('เข้าคอนโด',e);return false}};
 const reset=()=>{stop(0);loopOff();const L9=LF();try{if(L9&&L9.L&&L9.L.sit&&L9.L.sit.home)L9.L.sit=null}catch(e){}H.in=0;H.sp='';H.z='';H.ak='';H.at=0;H.tv=0};
 const exit=()=>{if(!H.in)return;stop(0);standUp(0);MW.vo('hot');run('เดินออกจากคอนโด',[[650,()=>one('r_mwdopn_1')],[STEPMS,()=>foot('tile')],[STEPMS,()=>foot('tile')],[700,()=>foot('tile')],[400,()=>one('r_mwdcls_2')]],()=>{reset();goalOff();mvTo(DOORL);H.ext++;MW.tell('ออกจากคอนโดแล้ว')})};
 /* ข้ามเขตย่อยด้วยการเดิน: ไฟห้องน้ำ ประตูระเบียง ประตูห้องนอน ดังเอง และบอกว่าเข้ามาที่ไหน (การย้ายโซนด้วยลิฟต์และประตูห้องตั้งเขตย่อยเอง ไม่ผ่านตรงนี้) */
 const area=(a,k)=>{try{H.area++;if(a==='bath'){fx('mwltof');MW.tell('ออกจากห้องน้ำ ปิดไฟ')}if(a==='balc'){fx('mwbalc');MW.tell('กลับเข้าห้อง ปิดประตูระเบียง')}
   if((a==='bedr')!==(k==='bedr')){one('r_mwdopn_1');setTimeout(()=>{if(H.in)one('r_mwdcls_1')},700);MW.tell(k==='bedr'?'เปิดประตูเข้าห้องนอน':'ออกจากห้องนอน ปิดประตู')}
   if(k==='bath'){fx('mwlton');MW.tell('เข้าห้องน้ำ เปิดไฟ')}
   if(k==='balc'){fx('mwbalo');MW.tell('ออกมาที่ระเบียงแล้ว')}
   if(k==='deck')MW.tell('ออกมาริมสระแล้ว'+(poolOpen()?'':' สระปิด'));if(k==='land')MW.tell('เข้ามาที่โถงหน้าลิฟต์');if(k==='gym')MW.tell('เข้าห้องฟิตเนส')}catch(e){bad('ข้ามเขตย่อย',e)}};
 /* ทุกรอบของลูปเกม: ร่างต้องอยู่บนช่องเดินได้ของโซนในคอนโด ไม่อย่างนั้นถือว่าออกจากอาคารแล้ว (ถูกย้ายตำแหน่งจากเหตุอื่น) */
 const watch=()=>{if(!H.in){if(MW.inMw&&inBd()){H.kick++;goalOff();mvTo(DOORL);MW.tell('กลับมายืนหน้าประตูล็อบบี้แล้ว')}return}if(!MW.inMw){reset();return}const z=sync(),W0=WD();
  if(!z||!W0.WK[W0.tileAt(S.x,S.y)]){const ins=inBd();reset();goalOff();H.ext++;H.kick++;if(ins)mvTo(DOORL);MW.tell('คุณออกจาก'+CN+'แล้ว');return}
  H.x=S.x;H.y=S.y;const k=areaK();if(k!==H.ak){const a=H.ak;H.ak=k;area(a,k)}
  if(H.tv&&!isRoom())H.tv=0;};
 /* ---------- ลุกจากเตียงหรือโซฟา ---------- */
 const sitting=()=>{const L9=LF();return L9&&L9.L&&L9.L.sit&&L9.L.sit.home?L9.L.sit:null};
 const standUp=sayIt=>{const s=sitting();if(!s)return false;try{LF().sitEnd(sayIt?1:0)}catch(e){bad('ลุกขึ้น',e)}return true};
 const rose=s=>{try{if(!s)return;if(s.bed){one('r_mwrise_1');if(H.in&&H.sp==='room')fx('mwlton',.9)}else fx('mwgetup')}catch(e){}};
 /* ---------- เดินไปหาของ (เดินอัตโนมัติของเกม ตัวหาเส้นทางบนกริด) และย้ายโซน ---------- */
 const tp=(zid,k)=>{const z=zById(zid);if(!z){bad('ย้ายโซน',new Error(String(zid)));return false}let p=z.e;if(k){const o=z.ob.find(b=>b[0]===k);if(o)p=[o[1],o[2]]}goalOff();mvTo(p);sync();H.ak=areaK();return true};
 const doorTxt=()=>{try{const d=OB.find(w=>w.ci==='hall'&&mine(w));return d?'อยู่'+rel(d.x-S.x,d.y-S.y):'อยู่บนทางเดินนี้'}catch(e){return 'อยู่บนทางเดินนี้'}};
 /* ---------- ลิฟต์ ---------- */
 const floors=()=>{const o=[[1,'ชั้น 1 ล็อบบี้'],[8,'ชั้น 8 สระว่ายน้ำและห้องฟิตเนส']];if(active())o.push([myFl(),'ชั้น '+myFl()+' ห้องของคุณ '+g('hmN')]);return o};
 const call=()=>{if(H.busy)return;const f0=1+Math.floor(Math.random()*28),wait=1500+Math.min(30,Math.abs(f0-H.fl))*900;
  run('รอลิฟต์',[[400,()=>fx('mwkey')],[700,()=>MW.tell('ลิฟต์อยู่ชั้น '+f0+' กำลังมา')],[wait,null],[900,()=>one('r_mwding_1')],[1700,()=>one('r_mwlfto_1')],[STEPMS,()=>foot('tile')],[700,()=>foot('tile')],[300,()=>{tp('cab')}]],()=>liftMenu())};
 const ride=f=>{if(H.busy||H.z!=='cab')return;const fr=H.fl;
  if(f===fr){run('ออกจากลิฟต์',[[1700,()=>one('r_mwlfto_1')],[STEPMS,()=>foot('tile')],[600,()=>foot('tile')]],()=>arrive(f,0));return}
  if(f===8&&!passOk()){MW.tell('ชั้น 8 ต้องมีสิทธิ์ ซื้อที่เคาน์เตอร์ชั้น 1 '+PASS+' บาท');return}
  if(f>8&&!(active()&&f===myFl())){MW.tell('ขึ้นชั้นนี้ไม่ได้');return}
  if(f!==1&&f!==8&&!(f>=9&&f<=28))return;
  const T1=Math.max(3000,Math.abs(f-fr)*1300);
  run('ลิฟต์กำลังไปชั้น '+f,[[500,()=>fx('mwkey')],[2600,()=>one('r_mwlftc_1')],[T1,()=>MW.tell('ไปชั้น '+f+' อีก '+Math.round(T1/1000)+' วินาที')],[900,()=>{H.fl=f;one('r_mwding_1')}],[1700,()=>one('r_mwlfto_1')],[STEPMS,()=>foot('tile')],[600,()=>foot('tile')]],()=>arrive(f,1))};
 const arrive=(f,moved)=>{H.fl=f;tp(f===1?'lobby':f===8?'fac':'hall','lift');obPut();setTimeout(()=>{if(H.in&&H.z!=='cab')one('r_mwlftc_1',.5)},1500);
  MW.tell((moved?'ถึงชั้น ':'ชั้น ')+f+(f===8?(poolOpen()?' สระเปิด':' สระปิด'):f===1?' ล็อบบี้':' ห้อง '+g('hmN')+' '+doorTxt()))};
 function liftMenu(){try{const it=floors().filter(x=>x[0]!==H.fl).map(x=>({t:x[1],a:'fl',f:x[0]}));it.push({t:'ออกจากลิฟต์',a:'fl',f:H.fl},{t:'ปิดเมนู',a:'x'});
   menu('ลิฟต์ ชั้น '+H.fl,it,{mw:'condo',ent:x=>{if(!x)return;mode='play';mn=null;if(x.a==='fl')ride(x.f);else MW.tell('ปิดเมนู')}})}catch(e){bad('เมนูลิฟต์',e)}}
 /* ---------- ห้อง ---------- */
 const inRoom=()=>{if(!active()){MW.tell(g('hmT')?'สัญญาเช่าหมดแล้ว ต่อที่เคาน์เตอร์ชั้น 1':'คุณยังไม่ได้เช่าห้อง');return}
  run('เปิดประตูห้อง',[[260,()=>one('r_mwkey_1')],[260,()=>one('r_mwkey_2')],[260,()=>one('r_mwkey_1')],[600,()=>one('r_mwkey_3')],[900,()=>one('r_mwlatch_2')],[600,()=>one('r_mwdopn_1')],[STEPMS,()=>foot('tile')],[600,()=>foot('tile')],[500,()=>one('r_mwdcls_1')],[400,()=>fx('mwlton')]],()=>{tp(g('hmT')===2?'r2':'r1');
   MW.tell('เข้าห้องแล้ว')})};
 const outRoom=()=>{run('ออกจากห้อง',[[400,()=>fx('mwltof')],[600,()=>one('r_mwdopn_1')],[STEPMS,()=>foot('tile')],[600,()=>foot('tile')],[700,()=>one('r_mwdcls_1')],[500,()=>one('r_mwlatch_2',.6)]],()=>{if(!(H.fl>=9&&H.fl<=28))H.fl=myFl()||9;tp('hall','u'+(g('hmN')%100));obPut();MW.tell('ออกจากห้องแล้ว')})};
 const shower=()=>{const n0=Date.now(),fr=n0-H.lastShw>1800000;run('อาบน้ำ',[[300,()=>loopOn('mwshwr')],[25000,null],[600,()=>loopOff()],[1200,()=>fx('mwcloth')]],()=>{H.shw++;H.lastShw=Date.now();if(fr){const L9=LF();if(L9)L9.add({ene:80})}
  MW.tell('อาบน้ำเสร็จแล้ว '+st())})};
 const face=()=>{const fr=Date.now()-H.lastFace>600000;run('ล้างหน้า',[[6800,()=>fx('mwtap')]],()=>{H.lastFace=Date.now();if(fr){const L9=LF();if(L9)L9.add({ene:20})}MW.tell('ล้างหน้าแล้ว'+(fr?' สดชื่นขึ้น 2':''))})};
 const toilet=()=>run('เข้าห้องน้ำ',[[4000,()=>MW.tell('เข้าห้องน้ำ')],[9000,()=>fx('mwflush')],[4500,()=>fx('mwtap',0,.5)]],null);
 const st=()=>{try{return LF().statusLine()}catch(e){return ''}};
 /* ตู้เย็น: ของกินในกระเป๋าย้ายเข้าออกทีละชิ้น ผ่านธุรกรรมของศูนย์กลางสถานะ (ของไม่หาย ไม่งอก) บะหมี่ที่เติมน้ำร้อนแล้วเก็บไม่ได้ */
 const nm=id=>{const ST=STM(),d=ST&&ST.MWI&&ST.MWI[id];return d?d.n:id},un=id=>{const ST=STM(),d=ST&&ST.MWI&&ST.MWI[id];return d?d.u:'ชิ้น'};
 const frTot=()=>{const f=STM()&&STM().has()?STM().get('fr'):null;return f&&typeof f==='object'?Object.keys(f).reduce((a,k)=>a+(f[k]|0),0):0};
 const frList=()=>{const f=STM()&&STM().has()?STM().get('fr'):null;return f&&typeof f==='object'?Object.keys(f).filter(k=>f[k]>0).map(k=>[k,f[k]]):[]};
 const canFr=id=>{try{const L9=LF();return id!=='noodleh'&&!!(L9&&(L9.FOOD[id]||id==='noodle'))}catch(e){return false}};
 const frPut=id=>{const ST=ST0();if(!ST)return false;if(!canFr(id)){MW.tell('ของชิ้นนี้เก็บในตู้เย็นไม่ได้');return false}if(frTot()>=FRMAX){MW.tell('ตู้เย็นเต็มแล้ว ใส่ได้ไม่เกิน '+FRMAX+' ชิ้น');return false}{const mx=(ST.MWI&&ST.MWI[id]&&ST.MWI[id].mx)||9999,f0=ST.get('fr')||{};if((f0[id]|0)>=mx){MW.tell('ตู้เย็นใส่'+nm(id)+'ได้ไม่เกิน '+mx+' '+un(id));return false}}
  const ok=ST.tx(d=>{if(!((d.bag[id]|0)>0))return false;if(!d.fr||typeof d.fr!=='object')d.fr={};if(!d.fr[id]&&Object.keys(d.fr).length>=60)return false;ST.why('mfrg,in,'+id);d.bag[id]--;if(!d.bag[id])delete d.bag[id];d.fr[id]=(d.fr[id]|0)+1},true);
  if(ok){{const GD=MW.sys.goods,dd=GD&&GD.isnd?GD.isnd(id,'d',0):0;fx('mwput',dd>0?dd:0)}/* รอบ 252: หยิบของออกจากกระเป๋า (เสียงตามวัสดุ) แล้ววางในตู้ */MW.tell('เก็บ'+nm(id)+' 1 '+un(id)+'เข้าตู้เย็น ในตู้มี '+frTot()+' ชิ้น')}else MW.tell('เก็บเข้าตู้เย็นไม่สำเร็จ ของยังอยู่ในกระเป๋า');return ok};
 const frTake=id=>{const ST=ST0();if(!ST)return false;const mx=ST.mxOf(id);
  const ok=ST.tx(d=>{if(!d.fr||!((d.fr[id]|0)>0))return false;if((d.bag[id]|0)>=mx)return false;if(!d.bag[id]&&Object.keys(d.bag).length>=ST.kmax())return false;ST.why('mfrg,out,'+id);d.fr[id]--;if(!d.fr[id])delete d.fr[id];d.bag[id]=(d.bag[id]|0)+1},true);
  if(ok){{const GD=MW.sys.goods;if(!(GD&&GD.isnd&&GD.isnd(id,'g',0)>0))fx('mwpickb')}/* รอบ 252: หยิบจากตู้เย็นเข้ากระเป๋า เสียงตามวัสดุของชิ้นนั้น */MW.tell('หยิบ'+nm(id)+'แล้ว')}else MW.tell('หยิบไม่ได้ กระเป๋าเต็มหรือของหมด');return ok};
 function fridge(){try{loopOn('mwfrdg');const L9=LF(),eb=(L9?L9.edible():[]).filter(a=>canFr(a[0])),fl=frList();
   const it=fl.map(a=>({t:'หยิบ'+nm(a[0])+' ในตู้มี '+a[1]+' '+un(a[0]),a:'tk',id:a[0]})).concat(eb.map(a=>({t:'เก็บ'+nm(a[0])+' เข้าตู้เย็น ในกระเป๋ามี '+a[1]+' '+un(a[0]),a:'pt',id:a[0]})));
   if(!it.length)it.push({t:'ในตู้เย็นว่าง และในกระเป๋าไม่มีของกินที่เก็บได้',a:'i'});it.push({t:'ปิดตู้เย็น',a:'x'});
   menu('ตู้เย็น'+(frTot()?' มีของ '+frTot()+' ชิ้น':' ว่าง'),it,{mw:'condo',ent:x=>{if(!x){loopOff();return}if(x.a==='i')return MW.tell(x.t,1);if(x.a==='tk'){frTake(x.id);return fridge()}if(x.a==='pt'){frPut(x.id);return fridge()}mode='play';mn=null;loopOff();MW.tell('ปิดตู้เย็น')}})}catch(e){bad('เมนูตู้เย็น',e)}}
 const kettle=()=>{const ST=ST0();if(!ST)return;const b=ST.get('bag')||{},mx=(ST.MWI.noodleh&&ST.MWI.noodleh.mx)||3;if(!((b.noodle|0)>0)){MW.tell('ไม่มีบะหมี่ถ้วย ซื้อที่ร้านสะดวกซื้อ');return}if((b.noodleh|0)>=mx){MW.tell('ถือบะหมี่ที่เติมน้ำแล้วได้ไม่เกิน '+mx+' ถ้วย');return}
  run('ต้มน้ำ',[[4600,()=>fx('mwfill')],[700,()=>fx('mwclick')],[1500,()=>MW.tell('ต้มน้ำแล้ว รอ 40 วินาที')],[38000,null],[900,()=>fx('mwclick')],[1300,()=>fx('mwbox')],[2600,()=>fx('mwpour')]],()=>{
   const L9=LF(),ok=ST.tx(d=>{if(!(d.bag.noodle>0))return false;ST.why('mwnd');d.bag.noodle--;if(!d.bag.noodle)delete d.bag.noodle;d.bag.noodleh=(d.bag.noodleh|0)+1},true);
   if(!ok){MW.tell('เติมน้ำร้อนไม่สำเร็จ บะหมี่ถ้วยยังอยู่ในกระเป๋า');return}if(L9&&L9.L)L9.L.noodT=Date.now()+NOOD;const tk=H.tok;
   MW.tell('น้ำเดือด เทใส่บะหมี่แล้ว รอ 3 นาที');setTimeout(()=>{try{const T2=STM();if(MW.inMw&&T2&&T2.has()&&((T2.get('bag')||{}).noodleh|0)>0&&(!L9||Date.now()>=L9.L.noodT-800))MW.tell('บะหมี่พร้อมกินแล้ว')}catch(e){}},NOOD)})};
 const MEALS=['rice','friedrice'],nm0=id=>nm(id).replace(/ อุ่นแล้ว$/,'');
 const micro=id=>{const ST=ST0();if(!ST)return;{const L9=LF();if(L9&&L9.get&&L9.get('hun')>=950){MW.tell('อิ่มมากแล้ว ตอนนี้กินไม่ลง เก็บข้าวกล่องไว้อุ่นทีหลัง');return}}if(!(((ST.get('bag')||{})[id]|0)>0)){MW.tell('คุณไม่มี'+nm(id)+'ในกระเป๋า');return}
  run('อุ่นอาหาร',[[900,()=>one('r_mwmwo_1')],[800,()=>fx('mwput')],[800,()=>one('r_mwmwc_1')],[350,()=>fx('mwkey')],[500,()=>fx('mwkey')],[30000,()=>{loopOn('mwmwh');MW.tell('อุ่น'+nm0(id)+' 30 วินาที')}],[600,()=>loopOff()],[1800,()=>fx('mwmicro')],/* รอบ 217 บั๊ก B217-02 (เป็นมาตั้งแต่รอบ 211 ผู้บงการแจ้ง 11 ธ.ค. 2569 "ไมโครเวฟต้องทำยาวๆ บอก 30 วิ ก็ต้องตั้ง"): ลำดับเหตุการณ์ทำคำสั่งก่อนแล้วจึงรอ เดิมเสียงเครื่องดัง 0.3 วินาทีแล้วเงียบ 30 วินาที ตอนนี้เสียงเครื่องดังตลอด 30 วินาทีจนเสียงเตือน */[1200,()=>one('r_mwmwo_1')],[800,null]],()=>{
   const L9=LF();if(L9&&L9.eat(id)){L9.add({ene:20});MW.tell('อุ่นเสร็จ กินแล้ว สดชื่นขึ้น 2')}})};
 function microMenu(){try{const ST=ST0(),b=ST?ST.get('bag')||{}:{},it=MEALS.filter(k=>(b[k]|0)>0).map(k=>({t:'อุ่นแล้วกิน'+nm0(k)+' มี '+b[k]+' '+un(k),a:'m',id:k}));if(!it.length)it.push({t:'ไม่มีข้าวกล่อง ซื้อที่ร้านสะดวกซื้อ',a:'i'});it.push({t:'ปิดเมนู',a:'x'});
   menu('ไมโครเวฟ',it,{mw:'condo',ent:x=>{if(!x)return;if(x.a==='i')return MW.tell(x.t,1);mode='play';mn=null;if(x.a==='m')micro(x.id);else MW.tell('ปิดเมนู')}})}catch(e){bad('เมนูไมโครเวฟ',e)}}
 const sofa=()=>{const s=sitting();if(s){standUp(1);return}const L9=LF();if(!L9)return;if(L9.sitStart(0,{w:'โซฟา'})){fx('mwsofa');MW.tell('นั่งโซฟาแล้ว')}};
 const bed=()=>{const s=sitting();if(s){standUp(1);return}const L9=LF();if(!L9)return;if(L9.sitStart(1,{w:'เตียง',bed:1})){fx('mwbed');fx('mwbed',.7);fx('mwltof',1.6);
   MW.tell('นอนแล้ว ความสดชื่น '+L9.pct('ene')+' เปอร์เซ็นต์')}};
 /* รอบ 266: ข่าวสั้นทีละข่าว เปิดใหม่ได้ข่าวถัดไป (เดิมอ่านรวด 228 ตัวอักษร) */
 const TVN=['คอนโดรื่นรมย์เปิดให้เช่าห้องแล้ว','สระว่ายน้ำชั้น 8 เปิด 6 ถึง 21 นาฬิกา','ร้านสะดวกซื้อรับสมัครแคชเชียร์','สวนสาธารณะรับคนเก็บขยะ','ร้านกาแฟรับสมัครบาริสต้า'];
 const tv=()=>{if(H.tv){fx('mwtvof');H.tv=0;MW.tell('ปิดโทรทัศน์');return}H.tv=1;fx('mwtvon');
  setTimeout(()=>{if(H.tv&&(H.in||H.ho))MW.tell('ข่าว '+TVN[(H.tvi=((H.tvi|0)+1)%TVN.length)],1)},1800)};
 const view=()=>{MW.tell('ชั้น '+myFl()+' ลมพัด เสียงเมืองอยู่ทางใต้',1)};
 const mail=()=>{if(!active()&&!g('hmT')){MW.tell('คุณยังไม่ได้เช่าห้อง');return}run('เปิดตู้จดหมาย',[[1200,()=>fx('mwmbox')],[600,()=>fx('mwrcpt')]],()=>{MW.tell('ใบแจ้งจากนิติบุคคล '+leaseTxt(),1);setTimeout(()=>{if(H.in)fx('mwmbox',0,.6)},1500)})};
 /* ---------- นิติบุคคล: เช่า ต่อสัญญา ย้ายออก สิทธิ์ใช้สระ ---------- */
 const cash=()=>g('cash');
 const rent=pl=>{const ST=ST0();if(!ST||!pl)return false;const F9=fre(),P9=F9?0:pl.p,D9=F9?Math.max(1,Math.min(pl.d,Math.ceil(F9/86400000))):pl.d;/* มีสิทธิ์: ไม่เสียค่าเช่า อยู่ได้ไม่เกินวันหมดสิทธิ์ */if(cash()<P9){MW.tell('เงินสดไม่พอ ค่าเช่า '+pl.p+' บาท มี '+cash()+' บาท');return false}
  const t0=g('hmT'),was=active(),same=was&&t0===pl.t,nn=unitNo(pl.t);let dd=0;
  const ok=ST.tx(d=>{const td=today();if(!(td>0)||!(d.cash>=P9))return false;if(P9){ST.why('mrent,'+pl.id);d.cash=d.cash-P9}if(same)d.hmD=F9?Math.max(d.hmD,td+D9-1):Math.min(99999,d.hmD+pl.d);else{d.hmT=pl.t;d.hmN=nn;d.hmD=td+D9-1}dd=d.hmD},true);
  if(!ok){MW.tell('ทำสัญญาไม่สำเร็จ ยังไม่เสียเงิน');return false}H.rent++;obPut();const ct=P9?cashFx(P9,0):0;/* รอบ 220: นับแบงก์จ่ายค่าเช่าก่อนรับใบเสร็จ */fx('mwrcpt',ct);if(!t0||t0!==pl.t)fx('mwfscan',ct+1.4);
  MW.tell((same?'ต่อสัญญาแล้ว ':'เช่าแล้ว ')+roomNm()+' '+(P9?P9+' บาท':'ฟรี')+' ถึง'+dayTxt(dd));return true};
 const priceL=()=>PLAN.map(p=>p.n+' '+p.p+' บาท').concat(['ไม่เก็บเงินประกัน','คนนอกใช้สระและฟิตเนสวันละ '+PASS+' บาท','สระเปิด 6 ถึง 21 นาฬิกา ฟิตเนสเปิดตลอด']);
 function rentMenu(){try{const it=PLAN.map(p=>{const ext=active()&&g('hmT')===p.t;return {t:(ext?'ต่อสัญญา ':'เช่า ')+p.n+(fre()?' ฟรี':' ราคา '+p.p+' บาท'),a:'p',p}});it.push({t:'เงินสดของคุณ '+cash()+' บาท',a:'i'},{t:'ปิดเมนู',a:'x'});
   menu('เช่าห้อง',it,{mw:'condo',ent:x=>{if(!x)return;if(x.a==='i')return MW.tell(x.t,1);if(x.a==='p'&&active()&&g('hmT')!==x.p.t)return confirmMove(x.p);mode='play';mn=null;if(x.a==='p')rent(x.p);else MW.tell('ปิดเมนู')}})}catch(e){bad('เมนูเช่าห้อง',e)}}
 function confirmMove(p){try{menu('ย้ายห้อง',[{t:'ยืนยัน ย้ายไป'+RT[p.t]+' ไม่คืนเงิน '+left()+' วันที่เหลือ',a:'y'},{t:'ยกเลิก',a:'x'}],{mw:'condo',ent:x=>{if(!x)return;mode='play';mn=null;if(x.a==='y')rent(p);else MW.tell('ยกเลิก')}})}catch(e){bad('เมนูย้ายห้อง',e)}}
 const moveOut=()=>{const ST=ST0();if(!ST||!g('hmT')){MW.tell('คุณยังไม่ได้เช่าห้อง');return false}if(frTot()>0){MW.tell('ในตู้เย็นยังมีของ '+frTot()+' ชิ้น เอาออกก่อน');return false}
  const ok=ST.tx(d=>{d.hmT=0;d.hmN=0;d.hmD=0},true);if(ok){obPut();fx('mwrcpt');MW.tell('ย้ายออกแล้ว')}return ok};
 const buyPass=()=>{const ST=ST0();if(!ST)return;if(passOk()){MW.tell(active()||fre()?'คุณใช้ได้ฟรี':'ซื้อสิทธิ์แล้ว ใช้ได้ถึงเที่ยงคืน');return}if(cash()<PASS){MW.tell('เงินสดไม่พอ ต้องใช้ '+PASS+' บาท มี '+cash()+' บาท');return}
  const ok=ST.tx(d=>{const td=today();if(!(td>0)||!(d.cash>=PASS))return false;ST.why('mpass');d.cash=d.cash-PASS;d.hmP=td},true);if(ok){fx('mwrcpt',cashFx(PASS,0));MW.tell('ได้สิทธิ์ชั้น 8 ถึงเที่ยงคืน จ่าย '+PASS+' บาท')}else MW.tell('ซื้อไม่สำเร็จ ยังไม่เสียเงิน')};
 function deskMenu(){try{const it=[{t:active()?'ต่อสัญญาเช่า หรือย้ายห้อง':'เช่าห้อง',a:'rent'},{t:'สัญญาเช่าของคุณ',a:'lease'},{t:'ราคา',a:'pr'}];
   if(!active())it.push({t:'ซื้อสิทธิ์ใช้สระและฟิตเนส 1 วัน '+PASS+' บาท',a:'pass'});if(g('hmT'))it.push({t:'แจ้งย้ายออก',a:'out'});it.push({t:'ปิดเมนู',a:'x'});
   menu('เคาน์เตอร์นิติบุคคล',it,{mw:'condo',ent:x=>{if(!x)return;if(x.a==='pr')return MW.read('ราคา',priceL(),'condo',deskMenu);if(x.a==='lease')return MW.tell(leaseTxt(),1);if(x.a==='rent')return rentMenu();
    if(x.a==='out')return menu('แจ้งย้ายออก',[{t:'ยืนยัน ย้ายออก ไม่คืนเงิน',a:'y'},{t:'ยกเลิก',a:'x'}],{mw:'condo',ent:y=>{if(!y)return;mode='play';mn=null;if(y.a==='y')moveOut();else MW.tell('ยกเลิก')}});
    mode='play';mn=null;if(x.a==='pass')buyPass();else MW.tell('ปิดเมนู')}});MW.vo('hdsk')}catch(e){bad('เมนูนิติบุคคล',e)}}
 /* ---------- สระว่ายน้ำและห้องฟิตเนส ---------- */
 const canEx=()=>{const L9=LF();const w=L9&&L9.canDo?L9.canDo():'';if(w){MW.tell(w);return false}if(L9&&L9.L&&L9.L.ex){MW.tell('กำลังออกกำลังกายอยู่');return false}return true};
 const swim=x=>{if(!H.ho&&!poolOpen()){MW.tell('สระปิดแล้ว เปิด 6 ถึง 21 นาฬิกา');return}if(!H.ho&&!passOk()){MW.tell('ต้องซื้อสิทธิ์ใช้สระก่อน');return}if(!canEx())return;
  const q=[[1500,()=>one('r_mwswim_1')],[1200,()=>MW.tell('เริ่ม'+x.n)]];
  for(let l=1;l<=x.lap;l++){for(let k=0;k<11;k++)q.push([2000,()=>fx('mwswim',0,.45)]);if(l<x.lap)q.push([300,()=>MW.tell('รอบที่ '+l)])}
  q.push([1400,()=>one('r_mwswim_2')],[1000,()=>fx('mwgetup')]);
  run(x.n,q,()=>{const L9=LF();let gn=0;try{const ST=ST0();if(ST)ST.set('exn',Math.min(1e6,g('exn')+1));gn=L9.gain(x.g);L9.add(x.c)}catch(e){bad('จบว่ายน้ำ',e)}H.swim++;
   MW.tell('ว่ายครบ '+x.lap+' รอบแล้ว '+(L9?L9.gainTxt(gn):''))})};
 const rinse=()=>run('อาบน้ำล้างตัว',[[10000,()=>loopOn('mwshwr')],[800,()=>loopOff()],[600,()=>fx('mwcloth')]],/* รอบ 217 บั๊ก B217-02 แบบเดียวกับไมโครเวฟ: เดิมเสียงฝักบัวดัง 0.3 วินาที ตอนนี้ดังตลอด 10 วินาที */()=>MW.tell('อาบน้ำล้างตัวแล้ว'));
 const gymEx=id=>{if(!passOk()){MW.tell('ต้องซื้อสิทธิ์ใช้ฟิตเนสก่อน');return}const L9=LF();if(L9)L9.exStart(id)};
 /* ---------- เมนูในอาคาร ---------- */
 const ACT={door:()=>[{t:'ออกจากคอนโด',a:'exit'}],desk:()=>[{t:'คุยกับเจ้าหน้าที่นิติบุคคล',a:'desk'}],mail:()=>[{t:'เปิดตู้จดหมาย',a:'mail'}],lift:()=>[{t:'กดเรียกลิฟต์',a:'call'}],panel:()=>[{t:'เลือกชั้น',a:'liftm'}],rdoor:()=>[{t:'ออกจากห้อง',a:'outroom'}],
  unit:w=>mine(w)?[{t:'กดรหัสกลอนประตูดิจิทัล เข้าห้อง '+uNo(w),a:'inroom'}]:[{t:'ห้อง '+uNo(w)+' เป็นห้องของลูกบ้านคนอื่น ประตูล็อกอยู่',a:'i'}],
  bath:()=>[{t:'อาบน้ำ ประมาณ 25 วินาที',a:'shower'},{t:'ล้างหน้าที่อ่างล้างหน้า',a:'face'},{t:'เข้าห้องน้ำ',a:'toilet'}],
  kitch:()=>[{t:'เปิดตู้เย็น',a:'fridge'},{t:'ต้มน้ำร้อนด้วยกาต้มน้ำ เติมบะหมี่ถ้วย',a:'kettle'},{t:'อุ่นข้าวกล่องด้วยไมโครเวฟแล้วกิน',a:'micro'}],
  sofa:()=>[{t:sitting()?'ลุกจากโซฟา':'นั่งพักบนโซฟา',a:'sofa'},{t:H.tv?'ปิดโทรทัศน์':'เปิดโทรทัศน์ดูข่าว',a:'tv'}],
  pcat:()=>[{t:'ลูบแมว',a:'pcpet'},{t:'ให้อาหารแมว',a:'pcfeed'},{t:'เรียกแมว',a:'pccall'}],pdog:()=>[{t:'ลูบสุนัข',a:'pdpet'},{t:'ให้อาหารสุนัข',a:'pdfeed'},{t:'เรียกสุนัข',a:'pdcall'}],
  bed:()=>[{t:sitting()?'ลุกจากเตียง':'นอนหลับบนเตียง',a:'bed'}],balc:()=>[{t:'ยืนรับลมฟังเสียงเมือง',a:'view'}],
  pool:()=>SWIM.map(x=>({t:x.n+' ประมาณ '+Math.round(x.lap*LAPMS/60000*10)/10+' นาที',a:'swim',x})),pshw:()=>[{t:'อาบน้ำล้างตัวที่ฝักบัว',a:'rinse'}],
  gym:()=>{const L9=LF();return (L9&&L9.EX?L9.EX:[]).map(x=>({t:x.n+' ประมาณ '+x.sec+' วินาที',a:'ex',id:x.id}))}};
 const acts=w=>{try{const f=isU(w)?ACT.unit:ACT[w.ck];return f?f(w):[]}catch(e){bad('เมนูของสิ่งของ',e);return []}};
 const DOA={exit,desk:deskMenu,mail,call,liftm:()=>liftMenu(),inroom:inRoom,outroom:outRoom,shower,face,toilet,fridge,kettle,micro:microMenu,sofa,tv,bed,view,rinse,pcpet:()=>petDo('pcat','pet'),pcfeed:()=>petDo('pcat','feed'),pccall:()=>petDo('pcat','call'),pdpet:()=>petDo('pdog','pet'),pdfeed:()=>petDo('pdog','feed'),pdcall:()=>petDo('pdog','call')};
 /* กด Enter ในอาคาร (รอบ 266 ผู้บงการสั่ง 22 ธ.ค. 2569 13:55 ปุ่มเดียวก็จบ): ของที่ยืนติดทำได้อย่างเดียว = ทำเลย ทำได้หลายอย่าง = เมนูของสิ่งนั้น กำลังทำอะไรอยู่ = หยุด
    รายการเดินไปและรายการฟังว่าอยู่ตรงไหนเอาออก เพราะปุ่ม M และ Tab เดินไป ปุ่ม R บอกตำแหน่ง ปุ่ม H บอกร่างกาย มีอยู่แล้วทุกอัน */
 const nearIt=()=>{const U=nearOb(),it=[];U.forEach(w=>acts(w).forEach(x=>it.push(U.length>1?Object.assign({},x,{t:nmOf(w)+': '+x.t}):x)));return {U,it}};
 const doIt=x=>{if(!x)return;if(x.a==='i')return MW.tell(x.t,1);
   if(x.a==='desk'||x.a==='micro'||x.a==='fridge'||x.a==='liftm')return DOA[x.a]();mode='play';mn=null;
   if(x.a==='swim')return swim(x.x);if(x.a==='ex')return gymEx(x.id);if(DOA[x.a])return DOA[x.a]();MW.tell('ปิดเมนู')};
 const entTxt=()=>{try{if(!H.in)return '';if(H.busy)return 'หยุด'+H.busy;if(H.z==='cab')return 'เลือกชั้น';const n=nearIt();return n.it.length===1?String(n.it[0].t):n.it.length&&n.U[0]?nmOf(n.U[0]):''}catch(e){bad('ป้ายปุ่มโต้ตอบในคอนโด',e);return ''}};/* โทรศัพท์: บอกว่าปุ่มโต้ตอบจะทำอะไร */
 function bMenu(){try{if(!H.in)return outMenu();sync();if(H.busy)return stop(1);if(H.z==='cab')return liftMenu();const n=nearIt(),it=n.it;
   if(!it.length)return MW.tell('ตรงนี้ไม่มีอะไรให้กด',1);if(it.length===1)return doIt(it[0]);
   const c=cur();menu(spName()+(c?' ตรง'+nmOf(c):''),it.concat([{t:'ปิดเมนู',a:'x'}]),{mw:'condo',ent:doIt})}catch(e){bad('เมนูในคอนโด',e)}}
 function outMenu(){try{const it=[];if(active())it.push({t:'เข้าคอนโด',a:'in'});else it.push({t:'กดกริ่ง ขอเข้าไปเช่าห้องหรือใช้สระ',a:'vis'});
   it.push({t:'อ่านป้ายหน้าตึก',a:'i'},{t:'ปิดเมนู',a:'x'});
   menu('ประตูล็อบบี้',it,{mw:'condo',ent:x=>{if(!x)return;if(x.a==='i')return MW.read('ป้ายหน้าตึก',priceL(),'condo',outMenu);mode='play';mn=null;if(x.a==='in')enter(0);else if(x.a==='vis')enter(1);else MW.tell('ปิดเมนู')}})}catch(e){bad('เมนูหน้าคอนโด',e)}}
 /* ปุ่มระหว่างอยู่ในอาคาร (ระบบร่างคนธรรมดาถามก่อนทำทุกคำสั่ง คืน true = จัดการแล้ว):
    Enter = เมนูในอาคาร / ลูกศร = เดินจริงบนกริด (ระหว่างลำดับเหตุการณ์ เช่น อาบน้ำ รอลิฟต์ อุ่นอาหาร เดินไม่ได้ ต้องหยุดก่อน นั่งหรือนอนอยู่ = ลุกก่อน) / ปุ่มบอกตำแหน่งและปุ่ม A บอกของในโซน
    ปุ่ม Tab N W และ Shift N ทำงานตามปกติกับของในโซน / ปุ่มติดตามใกล้สุด และติดตามผู้เล่น ใช้กับข้างนอก (รอบ 212 ผู้บงการสั่ง "เข้าไปคือไม่เกี่ยวกับโลกภายนอก")
    รอบ 218 (ผู้บงการสั่ง 11 ธ.ค. 2569 11:02 เมนู M ในอาคารต้องเห็นเฉพาะข้างในและประตู): ปุ่มแผนที่ M ในคอนโดใช้ได้แล้ว เลือกได้เฉพาะของในโซนที่ยืนอยู่ (ระบบแผนที่กรองให้ MW.mapOk) ระหว่างลำดับเหตุการณ์หรือนั่งอยู่ ใช้กฎเดียวกับการเดิน */
 const MOVE={fwd:1,back:1,left:1,right:1},KOUT={trackNear:1,ptrack:1};
 /* รอบ 266: ปุ่ม A ในคอนโดบอกทีละอย่างจากใกล้ไปไกล กดซ้ำไปอย่างถัดไป แบบเดียวกับข้างนอก (เดิมอ่านของทั้งชั้นรวดเดียว) */
 const radarIn=()=>{sync();if(H.z==='cab')return 'ในลิฟต์ ชั้น '+H.fl;const L=zOb().filter(w=>!isU(w)||mine(w)||dOf(w)<=6).sort((a,b)=>dOf(a)-dOf(b));if(!L.length)return 'ไม่มีอะไรรอบตัว';
  const now=Date.now();H.rai=now-(H.raT||0)<8000?((H.rai|0)+1)%L.length:0;H.raT=now;const w=L[H.rai];return nmOf(w)+(w.x===S.x&&w.y===S.y?' อยู่ตรงนี้':' '+rel(w.x-S.x,w.y-S.y))};/* rel ของเกมบอกทิศพร้อมจำนวนก้าวอยู่แล้ว */
 const key=a=>{try{if(!H.in)return false;sync();if(a==='enter'||a==='talk'){bMenu();return true}
   if(MOVE[a]||a==='go'||a==='map'){if(H.busy){MW.tell('กำลัง'+H.busy+' กด Enter เพื่อหยุด',1);return true}if(sitting()){standUp(1);return true}return false}
   if(a==='pos'){MW.tell(whereTxt(),1);return true}if(a==='radar'){MW.tell(radarIn(),1);return true}
   if(KOUT[a]){MW.tell('ในคอนโดใช้ปุ่มนี้ไม่ได้',1);return true}}catch(e){bad('ปุ่มในคอนโด',e)}return false};
 /* ---------- ข่าว F5 และคู่มือ U ของรอบ 211 ---------- */
 const HEAD11='คอนโดรื่นรมย์ เรสซิเดนซ์ เปิดให้เช่าห้องแล้ว มีห้องของตัวเอง สระว่ายน้ำ และห้องฟิตเนส ทุกอย่างมีเสียงจริง รอบ 211';
 const NB11=['คอนโดรื่นรมย์ เรสซิเดนซ์ในหมู่บ้านรื่นรมย์ เปิดแล้ว กด M เลือก ประตูล็อบบี้คอนโดรื่นรมย์ เรสซิเดนซ์ เดินไปแล้วกด Enter',
  'เช่าห้องสตูดิโอรายสัปดาห์ 1,500 บาท รายเดือน 4,500 บาท หรือห้องหนึ่งห้องนอนรายเดือน 7,500 บาท ที่เคาน์เตอร์นิติบุคคลชั้น 1 ไม่เก็บเงินประกัน เข้าล็อบบี้ด้วยลายนิ้วมือ เข้าห้องด้วยรหัสกลอนประตูดิจิทัล',
  'ในห้องอาบน้ำ ล้างหน้า เข้าห้องน้ำ เก็บของกินในตู้เย็น ต้มน้ำร้อนเติมบะหมี่ถ้วย อุ่นข้าวกล่องด้วยไมโครเวฟ นั่งโซฟาดูข่าว นอนหลับบนเตียงที่ฟื้นความสดชื่นเร็วกว่างีบบนม้านั่ง และออกไปฟังเสียงเมืองที่ระเบียง',
  'ชั้น 8 มีสระว่ายน้ำกลางแจ้ง เปิด 6 โมงเช้าถึง 3 ทุ่ม และห้องฟิตเนสเปิดตลอด ลูกบ้านใช้ฟรี คนนอกจ่ายวันละ 100 บาท ว่ายน้ำและออกกำลังกายแล้วร่างกายแข็งแรงขึ้น',
  'ในคอนโดใช้ลูกศรหรือ Enter เปิดเมนู เดินไปแต่ละจุดมีเสียงเท้าตามพื้นจริง พื้นกระเบื้องกับพื้นไม้เสียงต่างกัน ประตู ลิฟต์ ฝักบัว ชักโครก ตู้เย็น ไมโครเวฟ เตียง โซฟา และน้ำในสระ ใช้เสียงบันทึกจริงทั้งหมด'];
 const TT11='คอนโดรื่นรมย์ เรสซิเดนซ์ รอบ 211';
 const G11=['คอนโดรื่นรมย์ เรสซิเดนซ์อยู่ในหมู่บ้านรื่นรมย์ ระหว่างซอยรื่นรมย์ 1 กับซอย 2 กด M เลือก ประตูล็อบบี้คอนโดรื่นรมย์ เรสซิเดนซ์ เดินไปแล้วกด Enter',
  'คนที่ยังไม่ได้เช่า กดกริ่งเรียกนิติบุคคล เจ้าหน้าที่เปิดประตูให้ เดินไปเคาน์เตอร์นิติบุคคลเพื่อเช่าห้อง หรือซื้อสิทธิ์ใช้สระว่ายน้ำและห้องฟิตเนสวันละ 100 บาท',
  'ลูกบ้านสแกนลายนิ้วมือเข้าได้เลย ห้องของแต่ละคนเป็นห้องส่วนตัว คนอื่นเข้าไม่ได้',
  'ในอาคาร เดินเองได้ด้วยลูกศร กด Tab เลือกของรอบตัวแล้วกด Shift N เดินไปเอง ยืนติดของแล้วกด Enter ใช้สิ่งนั้น ของที่ทำได้หลายอย่างขึ้นเมนูให้เลือก กด R ฟังว่าอยู่ตรงไหน',
  'ขึ้นลงชั้นด้วยลิฟต์ กดเรียกลิฟต์ที่หน้าลิฟต์ รอกริ่งลิฟต์ดัง ประตูเปิด แล้วเลือกชั้น ชั้น 1 ล็อบบี้ ชั้น 8 สระว่ายน้ำและห้องฟิตเนส และชั้นห้องของคุณ',
  'หน้าห้องกดรหัสกลอนประตูดิจิทัลเข้าห้อง ออกจากห้องแล้วประตูล็อกเอง',
  'ห้องน้ำ: อาบน้ำ 25 วินาที สดชื่นขึ้น 8 คะแนน (ทุกครึ่งชั่วโมง) ล้างหน้า สดชื่นขึ้น 2 คะแนน เข้าห้องน้ำ / มุมครัว: ตู้เย็นเก็บของกินได้ 30 ชิ้น กาต้มน้ำเติมบะหมี่ถ้วย ไมโครเวฟอุ่นข้าวกล่องแล้วกิน',
  'โซฟาและโทรทัศน์: นั่งพัก เปิดโทรทัศน์ฟังเวลาและข่าวเมือง / เตียง: นอนหลับ ความสดชื่นเพิ่มชั่วโมงละ 20 คะแนนตามเวลาจริง หลับเต็มอิ่มแล้วตื่นเอง / ระเบียง: ฟังเสียงเมือง',
  'สระว่ายน้ำ ว่าย 4 รอบหรือ 10 รอบ สมรรถภาพเพิ่มเหมือนออกกำลังกาย หิวและกระหายขึ้น ห้องฟิตเนสมีท่าออกกำลังกายชุดเดียวกับลานในสวน',
  'ค่าเช่าจ่ายเป็นเงินสดบาทของร่างในโลกปัจจุบัน ต่อสัญญาก่อนหมดได้ วันที่ต่อนับต่อจากวันหมดเดิม สัญญาหมดแล้วเข้าห้องไม่ได้ แต่ของในตู้เย็นยังอยู่ แจ้งย้ายออกได้เมื่อตู้เย็นว่าง',
  'ปุ่มแผนที่ M ในคอนโดเลือกได้เฉพาะของในชั้นที่ยืนอยู่ จะไปที่อื่นให้เดินไปที่ประตูกระจกล็อบบี้ชั้น 1 แล้วกด Enter เลือก ออกจากคอนโด'];
 let NO11=null;
 const nPut11=()=>{try{if(NEWS.some(n=>n&&n.gd==='r211'))return 0;const A9=MW.sys.act;if(!NEWS.some(n=>n&&n.gd==='r210')&&A9&&A9.nPut10)A9.nPut10();if(NO11){NEWS.push(NO11);return 1}
   NO11={id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-12-07',c:[C_MAP,C_SYS],gd:'r211',h:HEAD11,b:NB11.slice()};NEWS.push(NO11);return 1}catch(e){bad('ข่าวรอบ 211',e)}return 0};
 const newsOk11=()=>{const n=NEWS.find(x=>x&&x.gd==='r211');return !!n&&!NEWS.some(x=>x&&x!==n&&/^r2(0\d|10)$/.test(String(x.gd||''))&&x.id>=n.id)};
 const gOpen11=()=>{try{menu('คู่มือ '+TT11,G11.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'guide11',ent:x=>{if(x&&x.back){try{const A9=MW.sys.act;if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}say(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 211',e)}};
 const gPut11=()=>{let f=0;try{const O=window.__GOPEN=window.__GOPEN||{};if(O.r211!==gOpen11){O.r211=gOpen11;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT11);if(!e){G.push([TT11,G11.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==G11.length||e[1].some((t,i)=>t!==G11[i])){e[1]=G11.slice();f++}}}catch(e){}return f};
 /* ---------- ข่าว F5 ของรอบ 217 (ลงหลังข่าวรอบ 216 ของระบบรถ) ---------- */
 const H17='รอบ 217: คอนโดเดินเองได้ทุกที่ ล็อบบี้ ทางเดิน ห้องของคุณ สระว่ายน้ำ และห้องฟิตเนส';
 const NB17=['กด Enter ที่ประตูล็อบบี้คอนโดรื่นรมย์ เรสซิเดนซ์ เข้าไปแล้วเดินเองได้ด้วยลูกศรเหมือนในร้านสะดวกซื้อ ไม่ต้องเลือกจากเมนูอย่างเดียวอีกแล้ว',
  'กด Tab เลือกของรอบตัวทีละอย่าง ชั้นล่างเจอเคาน์เตอร์นิติบุคคล ตู้จดหมาย ลิฟต์ และประตูทางออก ชั้นห้องพักเจอประตูห้องทุกห้องบนทางเดิน ในห้องของคุณเจอห้องน้ำ มุมครัว โซฟา เตียง และระเบียง เลือกแล้วกด Shift N เดินไปเอง',
  'ยืนติดของแล้วกด Enter เปิดเมนูของสิ่งนั้น เมนูเดียวกันบอกของทุกอย่างในชั้นนั้นพร้อมระยะ เลือกแล้วเดินไปเอง',
  'ห้องมีขนาดจริง ห้องสตูดิโอ 24 ตารางเมตร ห้องหนึ่งห้องนอน 35 ตารางเมตร เดินชนเตียง โซฟา หรือเคาน์เตอร์ครัว เกมบอกว่าชนอะไร เข้าห้องน้ำไฟเปิดเอง ออกระเบียงประตูกระจกเปิด ได้ยินเสียงเมือง',
  'ล็อบบี้และชั้น 8 เป็นที่ส่วนกลาง ผู้เล่นที่อยู่ที่เดียวกันเห็นและได้ยินกัน ทางเดินชั้นห้องพักและในห้องเป็นที่ส่วนตัว ไม่มีใครเห็น',
  'แก้เสียงประตูอัตโนมัติของร้านสะดวกซื้อ คนที่ยืนหน้าร้านได้ยินตอนคนอื่นเดินเข้าออกร้านแล้ว',
  'ประกาศโดย รักษ์ขนม'];
 const old17=x=>{const m=/^r(2\d\d)$/.exec(String((x&&x.gd)||''));return !!m&&+m[1]<217};
 const nPut17=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r216'))return 0;
   const mx=Math.max(0,...NEWS.map(n=>n&&n.gd!=='r217'&&Number.isFinite(n.id)&&(old17(n)||!/^r[2-9]\d\d$/.test(String(n.gd||'')))?n.id:0)),o=NEWS.find(n=>n&&n.gd==='r217');if(o){if(o.id<=mx&&NEWS.some(n=>old17(n)&&n.id>=o.id)){o.id=mx+1;return 1}return 0}
   NEWS.push({id:mx+1,d:'2026-12-11',c:[C_MAP,C_SYS],gd:'r217',h:H17,b:NB17.slice()});return 1}catch(e){bad('ข่าวรอบ 217',e)}return 0};
 const newsOk17=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r217');return !!n&&!NEWS.some(x=>x&&x!==n&&old17(x)&&x.id>=n.id)};
 const TT17='คอนโดเดินเองได้ รอบ 217',G17=NB17.slice(0,6).map(t=>/^ยืนติดของแล้วกด Enter/.test(t)?'ยืนติดของแล้วกด Enter ใช้สิ่งนั้นเลย ของที่ทำได้หลายอย่างขึ้นเมนูให้เลือก อยากเดินไปที่ของชิ้นอื่น กด Tab หรือ M เลือก':t);/* รอบ 266 */
 const gOpen17=()=>{try{menu('คู่มือ '+TT17,G17.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'guide17',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}say(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 217',e)}};
 const gPut17=()=>{let f=0;try{const O=window.__GOPEN=window.__GOPEN||{};if(O.r217!==gOpen17){O.r217=gOpen17;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT17);if(!e){G.push([TT17,G17.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==G17.length||e[1].some((t,i)=>t!==G17[i])){e[1]=G17.slice();f++}}}catch(e){}return f};
 /* ---------- ข้อความทั้งหมด ข้อทดสอบตัวเอง และการลงทะเบียน ---------- */
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/;
 const HK=['desk','mail','lift','panel','rdoor','bath','kitch','sofa','bed','balc','pool','pshw','gym','door'];
 const ALLT=()=>[HEAD11,TT11,CN,H17,TT17].concat(NB11,G11,NB17,Object.values(RT),PLAN.map(p=>p.n),SWIM.map(x=>x.n),Object.values(ON),Object.values(ZN9),Object.values(AN),
  HK.filter(k=>k!=='gym').map(k=>ACT[k]().map(x=>x.t)).reduce((a,b)=>a.concat(b),[]),HK.map(hint),[hint('u1')]);
 const selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};
  T(PLAN.every(p=>RT[p.t]&&p.d>0&&p.p>0&&Number.isInteger(p.p))&&new Set(PLAN.map(p=>p.id)).size===PLAN.length,'ตารางราคาเช่าผิด');
  T(['สมชาย','ดาวเหนือ','a','จักรพรรดิอสูร',''].every(n=>unOk(unitNo(1,n),1)&&unOk(unitNo(2,n),2)&&unitNo(1,n)===unitNo(1,n)),'เลขห้องคอนโดออกนอกช่วง');
  T(!unOk(805,1)&&!unOk(2917,1)&&!unOk(1217,1)&&unOk(1217,2)&&!unOk(1216,2)&&unOk(901,1),'ตัวตรวจเลขห้องผิด');
  T((()=>{try{const W0=WD();return W0.CZ.length===6&&W0.CZ.every(z=>!!SPK[z.id]&&z.ob.every(o=>/^u\d+$/.test(o[0])||(!!ON[o[0]]&&typeof ACT[o[0]]==='function'&&!!hint(o[0]))))&&W0.HD.length===24&&new Set(W0.HD.map(d=>d[0])).size===24&&W0.HD.every(d=>d[0]>=1&&d[0]<=24)&&W0.czCheck().length===0}catch(e){return false}})(),'ผังข้างในคอนโดผิด');
  T(SWIM.every(x=>x.lap>0&&x.g>0&&x.g<=15&&Object.keys(x.c).every(k=>x.c[k]<0)),'ตารางว่ายน้ำผิด');
  T(G11.length===11&&NB11.length===5&&NB17.length===7,'คู่มือหรือข่าวของคอนโดไม่ครบ');
  ALLT().forEach(t=>{if(typeof t!=='string'||!t.trim()||BAD.test(t))F.push('ข้อความเสีย '+String(t).slice(0,30))});
  return F};
 const HND={mwcondo:()=>{if(H.in)bMenu();else outMenu()}},DO={mwcondo:'เข้าคอนโด เช่าห้อง และใช้สระว่ายน้ำ'};
 const put=()=>MW.npcPut(HND,DO)+obPut();
 const sndOk=()=>{const G9=GL();return !!G9&&MINE.every(k=>G9[k]&&G9[k][0]>0&&typeof G9[k][1]==='string')};
 const ptOk=()=>{try{const W0=MW.sys.world;return !!W0&&W0.PT.some(p=>p.npc==='mwcondo'&&p.x===W0.X0+DOORL[0]&&p.y===W0.Y0+DOORL[1])}catch(e){return false}};
 const surfOk=()=>{try{const A=AUS();return !!A&&typeof A.fsurfOk==='function'&&A.fsurfOk()&&['m5lobby','m5cab','m5hall','m5room_wood','m5room_tile','m5room_bath','m5room_balc','m5fac_land','m5fac_deck','m5fac_gym'].every(k=>!!A.FS[k])}catch(e){return false}};/* รอบ 226: พื้นในคอนโดแยก 10 พื้นที่ ชุดเสียงเท้าตามที่ผู้บงการเลือก ตรวจผ่านระบบเสียง */
 let tT=0;
 /* รอบ 383: ของใช้ในบ้านของเมืองหลวง (estateSystem.js) ใช้ลำดับเสียงและผลชุดเดียวกับในคอนโด H.ho = 1 กำลังใช้ของในบ้าน ไม่เกี่ยวกับสัญญาเช่าคอนโด */
 const house={go:(k,x)=>{H.ho=1;if(k==='swim')swim(x);else if(DOA[k])DOA[k]()},busy:()=>H.ho&&!H.in?H.busy:'',stop:s=>{if(H.ho&&!H.in){stop(s?1:0);H.ho=0;H.tv=0}},tv:()=>!!H.tv,SWIM};
 MW.reg('home',{house,PETS,PT,petHas,petDo,petAmb,H,CN,RT,PLAN,SWIM,ON,ZN9,AN,OB,MINE,MOVE,KOUT,HEAD11,NB11,TT11,G11,H17,NB17,active,left,passOk,poolOpen,unitNo,unOk,leaseTxt,dayTxt,cur,nearOb,zOb,zNow,areaK,radarIn,watch,spotK,spName,inB,quiet,indoor,isOut,amb,whereTxt,goIn:enter,exit,reset,tp,call,ride,liftMenu,
  inRoom,outRoom,shower,face,toilet,frPut,frTake,frTot,frList,fridge,kettle,micro,microMenu,sofa,bed,tv,view,mail,rent,rentMenu,moveOut,buyPass,deskMenu,swim,rinse,gymEx,bMenu,entTxt,nearIt,doIt,outMenu,key,rose,standUp,stop,run,
  nPut11,newsOk11,gOpen11,gPut11,nPut17,newsOk17,TT17,G17,gOpen17,gPut17,selfT,ALLT,HND,DO,put,obPut,obOk,sndOk,ptOk,surfOk,
  init:()=>{put();gPut11();gPut17()},start:()=>{nPut11();gPut11();gPut17();setTimeout(()=>{gPut11();gPut17()},4000)},
  enter:()=>{put();if(!H.in&&inBd())mvTo(DOORL)},leave:()=>{if(H.in)reset()},/* โหลดเกมมาแล้วร่างยังอยู่ในตัวอาคาร (ปิดเกมตอนอยู่ในคอนโด หรือเซฟของรุ่นก่อนรอบ 217 ที่ยืนบนช่องประตู) กลับมายืนหน้าประตูล็อบบี้ */
  tick:now=>{watch();petAmb(now);if(H.lx==='mwfrdg'&&!(typeof mode!=='undefined'&&mode==='menu'&&mn&&/^ตู้เย็น/.test(String(mn.t||''))))loopOff();if(H.busy&&now-H.bt>420000){stop(0);MW.note('ลำดับเหตุการณ์ในคอนโดค้างเกิน 7 นาที หยุดให้')}
   if(now-tT>=2000){tT=now;gPut11();gPut17();obPut();if(!H.nw&&MW.started){nPut17();H.nw=newsOk17()?1:0}}},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน คอนโด: '+w))}catch(e){is.push('โลกปัจจุบัน คอนโด: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'home'},o||{}));
 const kickOut=()=>{if(H.in)reset();goalOff();if(MW.inMw&&inBd())mvTo(DOORL)};
 R('hm_pt','ประตูล็อบบี้คอนโดอยู่ในโลกและกด Enter ได้',()=>!MW.inMw||(ptOk()&&NPC7.mwcondo===HND.mwcondo),()=>{put()},{g:2000});
 R('hm_pos','อยู่ในคอนโดได้เฉพาะตอนร่างยืนบนช่องของโซนในคอนโด และคนที่ไม่ได้อยู่ในคอนโดไม่ยืนค้างในตัวอาคาร',()=>H.in?(MW.inMw&&!!zNow()):(!MW.inMw||!inBd()),()=>{kickOut()},{g:3000});
 R('hm_sp','โซนและชั้นที่อยู่ในคอนโดตรงกัน',()=>{if(!H.in)return true;sync();return ['lobby','hall','r1','r2','fac','cab'].indexOf(H.z)>=0&&(H.z!=='hall'||(H.fl>=9&&H.fl<=28))&&(H.z!=='fac'||H.fl===8)&&(H.z!=='lobby'||H.fl===1)},()=>{kickOut()});
 R('hm_room','อยู่ในห้องได้เฉพาะห้องชนิดที่เช่า',()=>!H.in||!isRoom()||g('hmT')===(H.z==='r2'?2:1),()=>{kickOut()});
 R('hm_pet','สัตว์เลี้ยงในคอนโด: ช่องที่สัตว์อยู่เดินถึงได้ และเสียงของสัตว์เล่นได้ไม่มีข้อผิดพลาด',()=>{try{const W0=WD();return PT.err===0&&OB.filter(w=>w.pet).every(w=>!!W0.WK[W0.tileAt(w.px,w.py)])}catch(e){return false}},()=>{PT.err=0;put()},{g:2500});
 R('hm_ob','ของในคอนโดอยู่ครบ ชื่อและตำแหน่งถูก กด Enter ได้',()=>obOk(),()=>{put()},{g:2500});
 R('hm_grid','ผังข้างในคอนโดถูกต้อง ของครบทุกชิ้น',()=>{const W0=WD();return !!W0&&W0.czCheck().length===0&&OB.filter(w=>!w.pet).length===W0.CZ.reduce((a,z)=>a+z.ob.length,0)},null,{s:1});
 R('hm_surf','พื้นทุกพื้นที่ในคอนโดมีชุดเสียงเท้าตามที่ผู้บงการเลือก (รอบ 226)',()=>surfOk(),()=>{try{AUS().fsFix()}catch(e){}},{g:5000});
 R('hm_loop','เสียงฝักบัว ตู้เย็น และไมโครเวฟดังเฉพาะตอนใช้อยู่ในคอนโด',()=>!H.lx||((H.in||H.ho)&&(!!H.busy||(H.lx==='mwfrdg'&&mode==='menu'))),()=>{loopOff()},{g:3000});
 /* รอบ 383 (B383-06): เตียงและโซฟาในบ้านของเมืองหลวงใช้การนั่งนอนชุดเดียวกัน ตัวกันเดิมถอดทิ้งทุก 4 วินาทีเพราะคิดว่าอยู่นอกห้องคอนโด */
 const inHs=()=>{try{const E=MW.sys.estate;return !!(E&&E.inH&&E.inH())}catch(e){return false}};
 R('hm_sit','นั่งหรือนอนในห้องคอนโดได้เฉพาะตอนอยู่ในห้อง',()=>{const s=sitting();return !s||(H.in&&isRoom())||inHs()},()=>{try{LF().L.sit=null}catch(e){}});
 R('hm_busy','ลำดับเหตุการณ์ในคอนโดไม่ค้าง',()=>!H.busy||Date.now()-H.bt<420000,()=>{stop(0)});
 R('hm_lease','ข้อมูลห้องเช่าในเซฟถูกต้อง (ชนิดห้อง เลขห้อง วันหมดสัญญา)',()=>{const ST=STM();if(!ST||!ST.has())return true;const t=g('hmT');return t===0?g('hmN')===0&&g('hmD')===0:(t===1||t===2)&&unOk(g('hmN'),t)&&g('hmD')>0},
  ()=>{const ST=ST0();if(!ST)return;const t=g('hmT');if(t===0){ST.set('hmN',0);ST.set('hmD',0)}else if(t===1||t===2){if(!unOk(g('hmN'),t))ST.set('hmN',unitNo(t));if(!(g('hmD')>0))ST.set('hmD',today())}});
 R('hm_fr','ของในตู้เย็นเป็นของกินที่เก็บได้ และไม่เกิน '+FRMAX+' ชิ้น',()=>{const L=frList();return L.every(a=>canFr(a[0]))&&frTot()<=FRMAX},null,{s:1});
 R('hm_snd','ชุดเสียงคอนโดครบทุกชุดในตารางเสียง',()=>sndOk(),null,{s:1});
 R('hm_news','ข่าว F5 ของรอบ 211 อยู่และเป็นข่าวล่าสุดของรอบ 200 ถึง 211',()=>!MW.started||newsOk11(),()=>{nPut11()},{g:2000});
 R('hm_news17','ข่าว F5 ของรอบ 217 อยู่และอยู่เหนือข่าวรอบ 200 ถึง 216',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r216')||newsOk17(),()=>{nPut17()},{g:2500});
 R('hm_guide17','คู่มือละเอียดของรอบ 217',()=>!!window.__GOPEN&&window.__GOPEN.r217===gOpen17&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT17&&Array.isArray(x[1])&&x[1].length===G17.length),()=>{gPut17()},{g:5000});
 R('hm_guide','คู่มือคอนโดรื่นรมย์ เรสซิเดนซ์',()=>!!window.__GOPEN&&window.__GOPEN.r211===gOpen11&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT11&&Array.isArray(x[1])&&x[1].length===G11.length),()=>{gPut11()},{g:5000});
})()}catch(e){console.error('R211 home',e);try{bugLog('รอบ 211','ระบบคอนโดโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('home','ตั้งไฟล์',e)}catch(x){}}
