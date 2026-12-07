/* ===== รอบ 211 ไฟล์ src/modern/systems/homeSystem.js คอนโดรื่นรมย์ เรสซิเดนซ์ เปิดให้เช่า ห้องของเจ้า สระว่ายน้ำ และห้องฟิตเนส (กฎหมวด 31 ส่วนเพิ่มรอบ 211 เอกสารโปรเจกต์ rules/modern-world-add-r211.md)
   ผู้บงการสั่ง 7 ธ.ค. 2569 09:33: "เพิ่มบ้าน เพิ่มคอนโด ทำหลายๆอย่าง ในกรุงเทพฯ ต้องมีอะไรให้ทำเยอะ ไม่ให้ผู้เล่นเบื่อ ... ทุกอย่างต้องมีเสียงเป็นของตัวเอง แม้กระทั่งเสียงของสิ่งของ ... การเดินตรงไหนเป็นเสียงยังไงในโลกจริง"
   วิธีทำ (ห้องส่วนตัวแบบเกมเสียงที่เล่นด้วยตัวอ่านหน้าจอ):
     ร่างยืนที่หน้าประตูล็อบบี้ในโลก (จุด mwcondo พิกัดในเขต 489,89) ข้างในอาคารเป็นจุดต่างๆ เดินไปด้วยเมนู ทุกก้าวมีเสียงเท้าตามพื้นจริง
       ล็อบบี้ ทางเดิน ห้องน้ำ มุมครัว ระเบียง ขอบสระ ห้องฟิตเนส = กระเบื้อง (ชุด mwtile) / โซฟาและเตียงในห้อง = พื้นไม้ (ชุด wood ของเกม)
     ห้องของแต่ละคนเป็นห้องส่วนตัว คนอื่นเข้าไม่ได้ เสียงที่ทำในอาคารไม่ส่งให้คนข้างนอกได้ยิน ในอาคารเสียงรถข้างนอกเบาเหมือนในร้านสะดวกซื้อ ระเบียงและสระกลางแจ้งได้ยินเสียงเมือง
     ลูกศรทั้ง 4 ทิศ และ Enter ระหว่างอยู่ในอาคาร = เปิดเมนูของที่ที่ยืนอยู่ (ไม่เดินในโลก) / กด M เดินอัตโนมัติไปที่อื่น = เดินออกจากคอนโดไปเลย
   ข้อมูลใน S.mw (สคีมาในศูนย์กลางสถานะ เซฟเก่าได้ค่าเริ่มต้น 0): hmT ชนิดห้อง hmN เลขห้อง hmD วันสุดท้ายของสัญญา (นับวันตามเวลาไทย) hmP วันที่ซื้อสิทธิ์ใช้สระ fr ของในตู้เย็น
   ราคา (ข้อเสนอของหัวหน้าวิศวกร อิงค่าเช่าคอนโดเก่าย่านชานเมืองกรุงเทพฯ ปรับได้ที่ PLAN): สตูดิโอรายสัปดาห์ 1,500 รายเดือน 4,500 หนึ่งห้องนอนรายเดือน 7,500 บาท ไม่เก็บเงินประกัน คนนอกใช้สระและฟิตเนสวันละ 100 บาท
   ห้ามมีระบบบัตร (คำสั่งผู้บงการ 16 พ.ย. 2569): ล็อบบี้เข้าด้วยลายนิ้วมือ ห้องเข้าด้วยรหัสกลอนประตูดิจิทัล คนนอกได้สายรัดข้อมือ ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const STM=()=>MW.sys.state&&MW.sys.state.ST,AUS=()=>MW.sys.audio,LF=()=>MW.sys.life,TM=()=>MW.sys.time,AU=()=>window.__AUDIO;
 const CN='คอนโดรื่นรมย์ เรสซิเดนซ์',DOORL=[489,89],DOORT=[489,88],/* รอบ 212: อยู่ในคอนโด ร่างยืนบนช่องประตูล็อบบี้ (ในตัวอาคาร) คนข้างนอกจึงไม่เห็นไม่ได้ยิน ออกแล้วกลับมายืนหน้าประตู */STEPMS=470,DAYMS=86400000,TZ=25200000,FRMAX=30,PASS=100,NOOD=180000;
 const RT={1:'ห้องสตูดิโอ 24 ตารางเมตร',2:'ห้องหนึ่งห้องนอน 35 ตารางเมตร'};
 const PLAN=[{id:'w1',t:1,d:7,p:1500,n:'ห้องสตูดิโอ 24 ตารางเมตร สัญญารายสัปดาห์ 7 วัน'},{id:'m1',t:1,d:30,p:4500,n:'ห้องสตูดิโอ 24 ตารางเมตร สัญญารายเดือน 30 วัน'},{id:'m2',t:2,d:30,p:7500,n:'ห้องหนึ่งห้องนอน 35 ตารางเมตร สัญญารายเดือน 30 วัน'}];
 const SWIM=[{id:'s4',n:'ว่ายน้ำ 4 รอบสระ',lap:4,g:2,c:{hun:-10,thi:-25,ene:-30}},{id:'s10',n:'ว่ายน้ำ 10 รอบสระ',lap:10,g:4,c:{hun:-25,thi:-60,ene:-70}}],LAPMS=22000;
 /* จุดในอาคาร: [รหัส ชื่อ ตำแหน่งเป็นก้าว พื้น] ระยะเดินระหว่างจุด = ผลต่างตำแหน่ง อย่างน้อย 2 ก้าว */
 const SPC={lobby:{n:'ล็อบบี้ชั้น 1',fl:1,s:[['door','ประตูกระจกล็อบบี้',0,'tile'],['desk','เคาน์เตอร์นิติบุคคล',6,'tile'],['mail','ตู้จดหมาย',9,'tile'],['lift','หน้าลิฟต์',13,'tile']]},
  fac:{n:'ชั้น 8 สระว่ายน้ำกลางแจ้งและห้องฟิตเนส',fl:8,s:[['lift','หน้าลิฟต์',0,'tile'],['pool','ขอบสระว่ายน้ำ',8,'tile'],['pshw','ฝักบัวข้างสระ',11,'tile'],['gym','ห้องฟิตเนส',18,'tile']]}};
 const R1=[['rdoor','ประตูห้อง',0,'tile'],['bath','ห้องน้ำ',2,'tile'],['kitch','มุมครัว',4,'tile'],['sofa','โซฟาและโทรทัศน์',7,'wood'],['bed','เตียง',9,'wood'],['balc','ระเบียง',12,'tile']];
 const R2=[['rdoor','ประตูห้อง',0,'tile'],['bath','ห้องน้ำ',3,'tile'],['kitch','มุมครัว',5,'tile'],['sofa','โซฟาและโทรทัศน์',8,'wood'],['balc','ระเบียง',11,'tile'],['bed','เตียงในห้องนอน',15,'wood']];
 const OUTK={balc:1,pool:1,pshw:1};
 const H={in:0,sp:'',at:0,fl:1,x:0,y:0,busy:'',tok:0,tm:0,bt:0,lx:'',tv:0,lift:1,n:0,err:0,ent:0,ext:0,rent:0,swim:0,shw:0,fx:0,lastShw:0,lastFace:0,seq:0};
 const bad=(w,e)=>{H.err++;MW.er('home',w,e)};
 const mvTo=p=>{try{const W0=MW.sys.world;posAllow();S.x=W0.X0+p[0];S.y=W0.Y0+p[1];posNote()}catch(e){bad('ย้ายตำแหน่งในคอนโด',e)}};
 const atT=()=>{try{const W0=MW.sys.world;return !!W0&&S.x===W0.X0+DOORT[0]&&S.y===W0.Y0+DOORT[1]}catch(e){return false}};
 const ST0=()=>{const ST=STM();return ST&&ST.has()?ST:null};
 const g=k=>{const ST=ST0(),v=ST?ST.get(k):undefined;return Number.isInteger(v)?v:0};
 const today=()=>{try{const L9=LF();return L9&&L9.dayNo?L9.dayNo():0}catch(e){return 0}};
 const sNow=()=>{try{return MW.sys.state.sNow()}catch(e){return Date.now()}};
 const thHour=()=>{try{return TM().parts().h}catch(e){return Math.floor(((sNow()+TZ)%DAYMS)/3600000)}};/* รอบ 213: ชั่วโมงของนาฬิกาในเกม (1 ชั่วโมงจริง = 1 วันในเกม) */
 const active=()=>{const d=today();return d>0&&g('hmT')>0&&g('hmD')>=d};
 const left=()=>active()?g('hmD')-today()+1:0;
 const passOk=()=>active()||(g('hmP')>0&&g('hmP')===today());
 const poolOpen=()=>{const h=thHour();return h>=6&&h<21};
 const hsh=s=>{let h=2166136261;for(const c of String(s||'')){h^=c.codePointAt(0);h=Math.imul(h,16777619)>>>0}return h>>>0};
 const unitNo=(t,nm)=>{const h=hsh(nm!==undefined?nm:(typeof S!=='undefined'&&S&&S.pname)||'ผู้เล่น');return (9+h%20)*100+(t===2?17+((h>>>8)%8):1+((h>>>8)%16))};
 const unOk=(n,t)=>{const f=Math.floor(n/100),u=n%100;return f>=9&&f<=28&&(t===2?u>=17&&u<=24:u>=1&&u<=16)};
 const myFl=()=>Math.floor(g('hmN')/100)||0;
 const roomNm=()=>'ห้อง '+g('hmN')+' ชั้น '+myFl();
 const dayTxt=d=>{try{const T9=TM();return T9.dateTxt(T9.parts(d*DAYMS-TZ+43200000))}catch(e){return ''}};
 const leaseTxt=()=>{const t=g('hmT');if(!t)return 'เจ้ายังไม่ได้เช่าห้องใน'+CN;if(!active())return 'สัญญาเช่า'+RT[t]+' '+roomNm()+' หมดแล้วเมื่อสิ้น'+dayTxt(g('hmD'))+' ต่อสัญญาได้ที่เคาน์เตอร์นิติบุคคลชั้น 1';
  return 'เจ้าเช่า'+RT[t]+' '+roomNm()+' สัญญาใช้ได้ถึงสิ้น'+dayTxt(g('hmD'))+' เหลืออีก '+left()+' วัน'};
 /* ---------- เสียง ---------- */
 const fx=(k,dl,gn)=>{try{const A9=AUS();H.fx++;return !!(A9&&A9.fx(k,dl,gn))}catch(e){return false}};
 const one=(n,gn)=>{try{const A9=AUS();H.fx++;return !!(A9&&A9.play(n,{g:gn||.75,bus:'sfx',att:.005,rel:.08}))}catch(e){return false}};
 const foot=f=>{try{const U=AU(),A9=AUS();if(!A9)return;let n='r_mwtile_'+(1+Math.floor(Math.random()*8));if(f==='wood'&&U&&U.FT&&Array.isArray(U.FT.wood)&&U.FT.wood.length)n=U.FT.wood[Math.floor(Math.random()*U.FT.wood.length)];A9.play(n,{g:.55,bus:'sfx',att:.004,rel:.05})}catch(e){}};
 const GL=()=>{try{return AUS().GRP9}catch(e){return null}};
 const loopOn=k=>{try{if(typeof HOOK.bedSet!=='function')return;const G9=GL(),q=G9&&G9[k];if(!q)return;const U=AU();HOOK.bedSet('mwhx','r_'+k+'_1',q[2]*(U&&U.med?U.med():1),0,20000,1,.4);H.lx=k}catch(e){bad('ลูปเสียงของใช้',e)}};
 const loopOff=()=>{if(!H.lx)return;H.lx='';try{if(typeof HOOK.bedSet==='function')HOOK.bedSet('mwhx',null,0)}catch(e){}};
 const MINE=['mwfscan','mwlatch','mwkey','mwdopn','mwdcls','mwlfto','mwlftc','mwding','mwvent','mwmbox','mwshwr','mwtap','mwflush','mwfill','mwclick','mwlton','mwltof','mwbed','mwrise','mwsofa','mwtvon','mwtvof','mwbalo','mwbalc','mwpool','mwswim','mwfrdg','mwmwo','mwmwc','mwmwh'];
 const prep=()=>{try{const U=AU(),G9=GL();if(!U||!U.knWant||!G9)return 0;const L=[];MINE.forEach(k=>{const q=G9[k];if(q)for(let i=1;i<=q[0];i++)L.push('r_'+k+'_'+i)});
   ['r_mwac_1','r_mwmicro_1','r_mwpour_1','r_mwbox_1','r_mwput_1','r_mwput_2','r_mwpickb_1','r_mwrcpt_1'].forEach(n=>L.push(n));for(let i=1;i<=8;i++)L.push('r_mwtile_'+i);if(U.FT&&Array.isArray(U.FT.wood))U.FT.wood.forEach(n=>L.push(n));
   U.knWant(L,1);return L.length}catch(e){bad('เตรียมเสียงคอนโด',e);return 0}};
 /* ---------- ลำดับเหตุการณ์ (ทุกตัวจับเวลาผูกกับเลขลำดับ ออกจากอาคารหรือหยุดแล้วลำดับเก่าหยุดทันที) ---------- */
 const run=(label,steps,done)=>{const tok=++H.tok;clearTimeout(H.tm);H.busy=label||'';H.bt=Date.now();H.seq++;let i=0;
  const nx=()=>{if(tok!==H.tok)return;if(!H.in||!MW.inMw){H.busy='';return}if(i>=steps.length){H.busy='';try{if(done)done()}catch(e){bad('จบลำดับเหตุการณ์',e)}return}
   const s=steps[i++];try{if(s[1])s[1]()}catch(e){bad('ลำดับเหตุการณ์',e)}H.tm=setTimeout(nx,Math.max(0,s[0]|0))};nx()};
 const stop=say=>{const was=H.busy;H.tok++;clearTimeout(H.tm);H.busy='';loopOff();if(say&&was)MW.tell('หยุด'+was+'แล้ว')};
 /* ---------- ที่และจุด ---------- */
 const spots=()=>H.sp==='room'?(g('hmT')===2?R2:R1):H.sp==='hall'?[['lift','หน้าลิฟต์',0,'tile'],['rdoor','หน้าห้อง '+g('hmN'),6+g('hmN')%12,'tile']]:((SPC[H.sp]&&SPC[H.sp].s)||[]);
 const cur=()=>spots()[H.at]||null;
 const spotK=()=>{const c=cur();return c?c[0]:''};
 const spName=()=>H.sp==='room'?'ใน'+roomNm():H.sp==='hall'?'ทางเดินชั้น '+H.fl:H.sp==='cab'?'ในลิฟต์':(SPC[H.sp]?SPC[H.sp].n:'');
 const inB=()=>!!H.in;
 const indoor=()=>!!H.in&&!OUTK[spotK()];
 const amb=()=>{if(!H.in)return null;const k=spotK();if(OUTK[k])return k==='balc'?null:['r_mwpool_1',.45];if(H.sp==='room')return ['r_mwac_1',.22];if(H.sp==='fac')return ['r_mwvent_1',.3];return ['r_mwvent_1',H.sp==='hall'?.22:.32]};
 const whereTxt=()=>{const c=cur();return 'เจ้าอยู่'+spName()+' '+CN+(c?' ตรง'+c[1]:'')+(H.busy?' กำลัง'+H.busy:'')+' กด Enter หรือลูกศรเปิดเมนู'};
 const hint=k=>({desk:'เช่าห้อง ต่อสัญญา และซื้อสิทธิ์ใช้สระได้ที่นี่',mail:'เปิดตู้จดหมายได้',lift:'กดเรียกลิฟต์ได้',rdoor:H.sp==='room'?'ออกจากห้องได้ที่นี่':'กดรหัสกลอนประตูเข้าห้องได้',bath:'อาบน้ำ ล้างหน้า และเข้าห้องน้ำได้',kitch:'มีตู้เย็น กาต้มน้ำ และไมโครเวฟ',sofa:'นั่งพักและเปิดโทรทัศน์ได้',bed:'นอนหลับได้',balc:'ได้ยินเสียงเมืองข้างนอก',pool:'ลงว่ายน้ำได้',pshw:'อาบน้ำล้างตัวหลังว่ายน้ำได้',gym:'ออกกำลังกายได้',door:'ออกจากคอนโดได้'})[k]||'';
 /* ---------- เข้าและออกจากอาคาร ---------- */
 const nearDoor=()=>{try{const W0=MW.sys.world;return !!W0&&MW.inMw&&Math.abs(S.x-(W0.X0+DOORL[0]))<=2&&Math.abs(S.y-(W0.Y0+DOORL[1]))<=2}catch(e){return false}};
 const busyOut=()=>{const J=MW.sys.job,L9=LF();if(L9&&L9.L&&L9.L.ex)return 'กำลังออกกำลังกายอยู่ ทำให้ครบชุดก่อน';if(J&&J.J&&J.J.k&&J.J.k!=='del')return 'เจ้ากำลังทำงานอยู่ เลิกงานก่อนค่อยเข้าคอนโด กด G ดูงาน';return ''};
 const enter=vis=>{try{if(H.in)return false;if(!nearDoor()){MW.tell('ต้องยืนหน้าประตูกระจกล็อบบี้'+CN+'ก่อน');return false}const w=busyOut();if(w){MW.tell(w);return false}
   const L9=LF();if(L9&&L9.L&&L9.L.sit&&!L9.L.sit.home)L9.sitEnd(0);
   H.in=1;H.sp='lobby';H.at=0;H.fl=1;H.x=S.x;H.y=S.y;H.ent++;H.tv=0;prep();
   const st=vis?[[900,()=>fx('mwkey')],[2600,()=>MW.tell('เจ้ากดกริ่ง เจ้าหน้าที่นิติบุคคลกดปลดกลอนประตูให้')],[700,()=>fx('mwlatch',0,.7)]]:[[600,()=>fx('mwfscan')],[500,()=>one('r_mwlatch_1')]];
   st.push([650,()=>one('r_mwdopn_1')],[STEPMS,()=>foot('tile')],[STEPMS,()=>foot('tile')],[700,()=>foot('tile')],[300,()=>one('r_mwdcls_2')]);
   run('เดินเข้าคอนโด',st,()=>{MW.tell('เจ้าเข้ามาในล็อบบี้'+CN+' พื้นกระเบื้อง แอร์เย็น เสียงรถข้างนอกเบาลง ตอนนี้ยืนตรงประตูกระจก กด Enter หรือลูกศรเปิดเมนู เดินไปเคาน์เตอร์นิติบุคคล ตู้จดหมาย หรือลิฟต์ได้'+(active()&&left()<=2?' '+leaseTxt():''))});return true}catch(e){bad('เข้าคอนโด',e);return false}};
 const reset=()=>{stop(0);loopOff();const L9=LF();try{if(L9&&L9.L&&L9.L.sit&&L9.L.sit.home)L9.L.sit=null}catch(e){}H.in=0;H.sp='';H.at=0;H.tv=0};
 const exit=()=>{if(!H.in)return;stop(0);standUp(0);run('เดินออกจากคอนโด',[[650,()=>one('r_mwdopn_1')],[STEPMS,()=>foot('tile')],[STEPMS,()=>foot('tile')],[700,()=>foot('tile')],[400,()=>one('r_mwdcls_2')]],()=>{reset();mvTo(DOORL);H.ext++;MW.tell('เจ้าเดินออกจาก'+CN+' มายืนที่ลานหน้าล็อบบี้ กลับเข้าได้ที่ประตูกระจก กด Enter')})};
 /* ร่างในโลกขยับ (กด M เดินอัตโนมัติ หรือถูกย้ายตำแหน่ง) หรือออกจากโลกปัจจุบัน = ออกจากอาคารทันที */
 /* รอบ 212 (ผู้บงการสั่ง 7 ธ.ค. 2569 11:46 "คอนโดผมมันเด้งตลอดเวลา"): ร่างขยับเล็กน้อยโดยไม่ได้เดินเอง (ไม่เกิน 2 ช่อง) ยังอยู่ในคอนโด ไม่เด้งออก ออกเฉพาะตอนกด M เดินอัตโนมัติหรือถูกย้ายไกล */
 const watch=()=>{if(!H.in)return;if(!MW.inMw){reset();return}if(S.x!==H.x||S.y!==H.y){const d=Math.max(Math.abs(S.x-H.x),Math.abs(S.y-H.y));if(!(typeof walk!=='undefined'&&walk)&&d<=2){H.x=S.x;H.y=S.y;H.nudge=(H.nudge|0)+1;return}reset();H.ext++;MW.tell('เจ้าเดินออกจาก'+CN+'แล้ว')}};
 /* ---------- ลุกจากเตียงหรือโซฟา ---------- */
 const sitting=()=>{const L9=LF();return L9&&L9.L&&L9.L.sit&&L9.L.sit.home?L9.L.sit:null};
 const standUp=sayIt=>{const s=sitting();if(!s)return false;try{LF().sitEnd(sayIt?1:0)}catch(e){bad('ลุกขึ้น',e)}return true};
 const rose=s=>{try{if(!s)return;if(s.bed){one('r_mwrise_1');if(H.in&&H.sp==='room')fx('mwlton',.9)}else fx('mwgetup')}catch(e){}};
 /* ---------- เดินระหว่างจุด ---------- */
 const goTo=i=>{const L=spots(),a=L[H.at],b=L[i];if(!a||!b||i===H.at)return;standUp(0);loopOff();const n=Math.max(2,Math.abs(a[2]-b[2])),st=[];
  if(a[0]==='bath')st.push([500,()=>fx('mwltof')]);if(a[0]==='balc')st.push([1600,()=>fx('mwbalc')]);if(H.tv&&a[0]==='sofa')st.push([600,()=>{fx('mwtvof');H.tv=0}]);
  const bd=H.sp==='room'&&g('hmT')===2&&((a[0]==='bed')!==(b[0]==='bed')),mid=Math.floor(n/2);
  for(let j=0;j<n;j++){if(bd&&j===mid)st.push([600,()=>one('r_mwdopn_1')]);st.push([STEPMS,()=>foot(j<n/2?a[3]:b[3])]);if(bd&&j===mid)st.push([400,()=>one('r_mwdcls_1')])}
  if(b[0]==='bath')st.push([450,()=>fx('mwlton')]);if(b[0]==='balc')st.push([1500,()=>fx('mwbalo')]);
  run('เดินไป'+b[1],st,()=>{H.at=i;const ex=b[0]==='balc'?' เปิดประตูกระจกออกมาที่ระเบียง ลมพัด ได้ยินเสียงรถและเสียงเมืองข้างล่างจากชั้น '+myFl():b[0]==='pool'?' สระกลางแจ้ง ได้ยินเสียงน้ำและเครื่องปั๊มน้ำ':'';MW.tell('ถึง'+b[1]+ex+' '+hint(b[0]))})};
 /* ---------- ลิฟต์ ---------- */
 const floors=()=>{const o=[[1,'ชั้น 1 ล็อบบี้'],[8,'ชั้น 8 สระว่ายน้ำและห้องฟิตเนส']];if(active())o.push([myFl(),'ชั้น '+myFl()+' ห้องของเจ้า '+g('hmN')]);return o};
 const call=()=>{if(H.busy)return;const f0=1+Math.floor(Math.random()*28),wait=1500+Math.min(30,Math.abs(f0-H.fl))*900;
  run('รอลิฟต์',[[400,()=>fx('mwkey')],[700,()=>MW.tell('เจ้ากดปุ่มเรียกลิฟต์ ลิฟต์อยู่ชั้น '+f0+' กำลังมา')],[wait,null],[900,()=>one('r_mwding_1')],[1700,()=>one('r_mwlfto_1')],[STEPMS,()=>foot('tile')],[700,()=>foot('tile')],[300,()=>{H.sp='cab';H.at=0}]],()=>liftMenu())};
 const ride=f=>{if(H.busy||H.sp!=='cab')return;const fr=H.fl;
  if(f===fr){run('ออกจากลิฟต์',[[1700,()=>one('r_mwlfto_1')],[STEPMS,()=>foot('tile')],[600,()=>foot('tile')]],()=>arrive(f,0));return}
  if(f===8&&!passOk()){MW.tell('ชั้น 8 สำหรับลูกบ้านและคนที่ซื้อสิทธิ์ใช้สระวันนี้ ลิฟต์ไม่รับคำสั่ง ซื้อสิทธิ์ได้ที่เคาน์เตอร์นิติบุคคลชั้น 1 ราคา '+PASS+' บาท');return}
  if(f>8&&!(active()&&f===myFl())){MW.tell('ชั้นนี้ลิฟต์ไม่รับคำสั่ง ต้องเป็นลูกบ้านของชั้นนั้น');return}
  const T1=Math.max(3000,Math.abs(f-fr)*1300);
  run('ลิฟต์กำลังไปชั้น '+f,[[500,()=>fx('mwkey')],[2600,()=>one('r_mwlftc_1')],[T1,()=>MW.tell('ลิฟต์เคลื่อนไปชั้น '+f+' ประมาณ '+Math.round(T1/1000)+' วินาที')],[900,()=>{H.fl=f;one('r_mwding_1')}],[1700,()=>one('r_mwlfto_1')],[STEPMS,()=>foot('tile')],[600,()=>foot('tile')]],()=>arrive(f,1))};
 const arrive=(f,moved)=>{H.fl=f;H.sp=f===1?'lobby':f===8?'fac':'hall';const L=spots();H.at=Math.max(0,L.findIndex(s=>s[0]==='lift'));setTimeout(()=>{if(H.in&&H.sp!=='cab')one('r_mwlftc_1',.5)},1500);
  MW.tell((moved?'ถึงชั้น '+f+' ':'')+'เจ้าออกจากลิฟต์ ตอนนี้อยู่'+spName()+' หน้าลิฟต์ '+(f===8?(poolOpen()?'สระเปิด 6 โมงเช้าถึง 3 ทุ่ม ':'ตอนนี้สระปิดแล้ว เปิดอีกที 6 โมงเช้า ')+'ห้องฟิตเนสเปิดตลอด 24 ชั่วโมง':f===1?'ล็อบบี้':'ห้องของเจ้าอยู่สุดทางเดิน')+' กด Enter เปิดเมนู')};
 function liftMenu(){try{const it=floors().filter(x=>x[0]!==H.fl).map(x=>({t:'กดปุ่ม'+x[1],a:'fl',f:x[0]}));it.push({t:'ออกจากลิฟต์ที่ชั้น '+H.fl,a:'fl',f:H.fl},{t:'ปิดเมนู ยืนอยู่ในลิฟต์',a:'x'});
   menu('ในลิฟต์ '+CN+' ตอนนี้ชั้น '+H.fl,it,{mw:'condo',ent:x=>{if(!x)return;mode='play';mn=null;if(x.a==='fl')ride(x.f);else MW.tell('ปิดเมนู ยังยืนอยู่ในลิฟต์ กด Enter เลือกชั้น')}})}catch(e){bad('เมนูลิฟต์',e)}}
 /* ---------- ห้อง ---------- */
 const inRoom=()=>{if(!active()){MW.tell(g('hmT')?'สัญญาเช่าหมดแล้ว กลอนประตูไม่รับรหัส ต่อสัญญาที่เคาน์เตอร์นิติบุคคลชั้น 1':'เจ้ายังไม่ได้เช่าห้อง');return}
  run('เปิดประตูห้อง',[[260,()=>one('r_mwkey_1')],[260,()=>one('r_mwkey_2')],[260,()=>one('r_mwkey_1')],[600,()=>one('r_mwkey_3')],[900,()=>one('r_mwlatch_2')],[600,()=>one('r_mwdopn_1')],[STEPMS,()=>foot('tile')],[600,()=>foot('tile')],[500,()=>one('r_mwdcls_1')],[400,()=>fx('mwlton')]],()=>{H.sp='room';H.at=0;
   MW.tell('เจ้ากดรหัสกลอนประตูดิจิทัล เปิดประตูเข้า'+roomNm()+' แล้วเปิดไฟ ในห้องมีห้องน้ำ มุมครัว โซฟาและโทรทัศน์ เตียง และระเบียง แอร์ทำงานเบาๆ กด Enter เปิดเมนู')})};
 const outRoom=()=>{run('ออกจากห้อง',[[400,()=>fx('mwltof')],[600,()=>one('r_mwdopn_1')],[STEPMS,()=>foot('tile')],[600,()=>foot('tile')],[700,()=>one('r_mwdcls_1')],[500,()=>one('r_mwlatch_2',.6)]],()=>{H.sp='hall';H.at=1;MW.tell('เจ้าปิดไฟ ออกจากห้อง ประตูล็อกเอง ตอนนี้อยู่ทางเดินชั้น '+H.fl+' หน้าห้อง '+g('hmN'))})};
 const shower=()=>{const n0=Date.now(),fr=n0-H.lastShw>1800000;run('อาบน้ำ',[[300,()=>loopOn('mwshwr')],[25000,null],[600,()=>loopOff()],[1200,()=>fx('mwcloth')]],()=>{H.shw++;H.lastShw=Date.now();if(fr){const L9=LF();if(L9)L9.add({ene:80})}
  MW.tell('เจ้าอาบน้ำเสร็จ ปิดฝักบัว เช็ดตัวด้วยผ้าเช็ดตัว '+(fr?'ตัวสะอาด สดชื่นขึ้น 8 คะแนน':'เพิ่งอาบไปเมื่อไม่นาน ตัวสะอาดอยู่แล้ว')+' '+st())})};
 const face=()=>{const fr=Date.now()-H.lastFace>600000;run('ล้างหน้า',[[6800,()=>fx('mwtap')]],()=>{H.lastFace=Date.now();if(fr){const L9=LF();if(L9)L9.add({ene:20})}MW.tell('เจ้าล้างหน้าที่อ่างล้างหน้า น้ำเย็นๆ '+(fr?'หายง่วงไปนิด สดชื่นขึ้น 2 คะแนน':'หน้ายังสดชื่นอยู่'))})};
 const toilet=()=>run('เข้าห้องน้ำ',[[4000,()=>MW.tell('เจ้าเข้าห้องน้ำ')],[9000,()=>fx('mwflush')],[4500,()=>fx('mwtap',0,.5)]],()=>MW.tell('เจ้ากดชักโครกแล้วล้างมือเรียบร้อย'));
 const st=()=>{try{return LF().statusLine()}catch(e){return ''}};
 /* ตู้เย็น: ของกินในกระเป๋าย้ายเข้าออกทีละชิ้น ผ่านธุรกรรมของศูนย์กลางสถานะ (ของไม่หาย ไม่งอก) บะหมี่ที่เติมน้ำร้อนแล้วเก็บไม่ได้ */
 const nm=id=>{const ST=STM(),d=ST&&ST.MWI&&ST.MWI[id];return d?d.n:id},un=id=>{const ST=STM(),d=ST&&ST.MWI&&ST.MWI[id];return d?d.u:'ชิ้น'};
 const frTot=()=>{const f=STM()&&STM().has()?STM().get('fr'):null;return f&&typeof f==='object'?Object.keys(f).reduce((a,k)=>a+(f[k]|0),0):0};
 const frList=()=>{const f=STM()&&STM().has()?STM().get('fr'):null;return f&&typeof f==='object'?Object.keys(f).filter(k=>f[k]>0).map(k=>[k,f[k]]):[]};
 const canFr=id=>{try{const L9=LF();return id!=='noodleh'&&!!(L9&&(L9.FOOD[id]||id==='noodle'))}catch(e){return false}};
 const frPut=id=>{const ST=ST0();if(!ST)return false;if(!canFr(id)){MW.tell('ของชิ้นนี้เก็บในตู้เย็นไม่ได้');return false}if(frTot()>=FRMAX){MW.tell('ตู้เย็นเต็มแล้ว ใส่ได้ไม่เกิน '+FRMAX+' ชิ้น');return false}{const mx=(ST.MWI&&ST.MWI[id]&&ST.MWI[id].mx)||9999,f0=ST.get('fr')||{};if((f0[id]|0)>=mx){MW.tell('ตู้เย็นใส่'+nm(id)+'ได้ไม่เกิน '+mx+' '+un(id));return false}}
  const ok=ST.tx(d=>{if(!((d.bag[id]|0)>0))return false;if(!d.fr||typeof d.fr!=='object')d.fr={};if(!d.fr[id]&&Object.keys(d.fr).length>=60)return false;d.bag[id]--;if(!d.bag[id])delete d.bag[id];d.fr[id]=(d.fr[id]|0)+1},true);
  if(ok){fx('mwput');MW.tell('เก็บ'+nm(id)+' 1 '+un(id)+'เข้าตู้เย็น ในตู้มี '+frTot()+' ชิ้น')}else MW.tell('เก็บเข้าตู้เย็นไม่สำเร็จ ของยังอยู่ในกระเป๋า');return ok};
 const frTake=id=>{const ST=ST0();if(!ST)return false;const mx=(ST.MWI&&ST.MWI[id]&&ST.MWI[id].mx)||9999;
  const ok=ST.tx(d=>{if(!d.fr||!((d.fr[id]|0)>0))return false;if((d.bag[id]|0)>=mx)return false;if(!d.bag[id]&&Object.keys(d.bag).length>=64)return false;d.fr[id]--;if(!d.fr[id])delete d.fr[id];d.bag[id]=(d.bag[id]|0)+1},true);
  if(ok){fx('mwpickb');MW.tell('หยิบ'+nm(id)+' 1 '+un(id)+'จากตู้เย็นใส่กระเป๋า กด V กินหรือดื่มได้')}else MW.tell('หยิบไม่สำเร็จ กระเป๋าใส่'+nm(id)+'เพิ่มไม่ได้แล้ว หรือในตู้ไม่มีแล้ว');return ok};
 function fridge(){try{loopOn('mwfrdg');const L9=LF(),eb=(L9?L9.edible():[]).filter(a=>canFr(a[0])),fl=frList();
   const it=fl.map(a=>({t:'หยิบ'+nm(a[0])+' ในตู้มี '+a[1]+' '+un(a[0]),a:'tk',id:a[0]})).concat(eb.map(a=>({t:'เก็บ'+nm(a[0])+' เข้าตู้เย็น ในกระเป๋ามี '+a[1]+' '+un(a[0]),a:'pt',id:a[0]})));
   if(!it.length)it.push({t:'ในตู้เย็นว่าง และในกระเป๋าไม่มีของกินที่เก็บได้',a:'i'});it.push({t:'ปิดตู้เย็น',a:'x'});
   menu('ตู้เย็น'+(frTot()?' มีของ '+frTot()+' ชิ้น':' ว่าง'),it,{mw:'condo',ent:x=>{if(!x){loopOff();return}if(x.a==='i')return MW.tell(x.t,1);if(x.a==='tk'){frTake(x.id);return fridge()}if(x.a==='pt'){frPut(x.id);return fridge()}mode='play';mn=null;loopOff();MW.tell('ปิดตู้เย็น')}})}catch(e){bad('เมนูตู้เย็น',e)}}
 const kettle=()=>{const ST=ST0();if(!ST)return;const b=ST.get('bag')||{},mx=(ST.MWI.noodleh&&ST.MWI.noodleh.mx)||3;if(!((b.noodle|0)>0)){MW.tell('เจ้าไม่มีบะหมี่ถ้วยที่ยังไม่ได้เติมน้ำร้อน ซื้อได้ที่ร้านสะดวกซื้อ');return}if((b.noodleh|0)>=mx){MW.tell('เจ้าถือบะหมี่ที่เติมน้ำร้อนแล้วได้ไม่เกิน '+mx+' ถ้วย กินของเดิมก่อน');return}
  run('ต้มน้ำ',[[4600,()=>fx('mwfill')],[700,()=>fx('mwclick')],[1500,()=>MW.tell('เจ้าเติมน้ำใส่กาต้มน้ำ กดสวิตช์ น้ำกำลังเดือด รอประมาณ 40 วินาที')],[38000,null],[900,()=>fx('mwclick')],[1300,()=>fx('mwbox')],[2600,()=>fx('mwpour')]],()=>{
   const L9=LF(),ok=ST.tx(d=>{if(!(d.bag.noodle>0))return false;d.bag.noodle--;if(!d.bag.noodle)delete d.bag.noodle;d.bag.noodleh=(d.bag.noodleh|0)+1},true);
   if(!ok){MW.tell('เติมน้ำร้อนไม่สำเร็จ บะหมี่ถ้วยยังอยู่ในกระเป๋า');return}if(L9&&L9.L)L9.L.noodT=Date.now()+NOOD;const tk=H.tok;
   MW.tell('น้ำเดือดแล้ว กาตัดไฟเอง เจ้าเปิดฝาบะหมี่ถ้วยแล้วเทน้ำร้อน รอ 3 นาทีเส้นจะนุ่ม');setTimeout(()=>{try{const T2=STM();if(MW.inMw&&T2&&T2.has()&&((T2.get('bag')||{}).noodleh|0)>0&&(!L9||Date.now()>=L9.L.noodT-800))MW.tell('บะหมี่ถ้วยครบ 3 นาทีแล้ว เส้นนุ่มกำลังดี กด V เลือกกินได้')}catch(e){}},NOOD)})};
 const MEALS=['rice','friedrice'],nm0=id=>nm(id).replace(/ อุ่นแล้ว$/,'');
 const micro=id=>{const ST=ST0();if(!ST)return;{const L9=LF();if(L9&&L9.get&&L9.get('hun')>=950){MW.tell('อิ่มมากแล้ว ตอนนี้กินไม่ลง เก็บข้าวกล่องไว้อุ่นทีหลัง');return}}if(!(((ST.get('bag')||{})[id]|0)>0)){MW.tell('เจ้าไม่มี'+nm(id)+'ในกระเป๋า');return}
  run('อุ่นอาหาร',[[900,()=>one('r_mwmwo_1')],[800,()=>fx('mwput')],[800,()=>one('r_mwmwc_1')],[350,()=>fx('mwkey')],[500,()=>fx('mwkey')],[300,()=>{loopOn('mwmwh');MW.tell('เจ้าใส่'+nm0(id)+'ในไมโครเวฟ ตั้งเวลา อุ่นประมาณ 30 วินาที')}],[30000,()=>loopOff()],[1800,()=>fx('mwmicro')],[1200,()=>one('r_mwmwo_1')],[800,null]],()=>{
   const L9=LF();if(L9&&L9.eat(id)){L9.add({ene:20});MW.tell('อาหารร้อนกำลังดี กินแล้วอุ่นท้อง สดชื่นขึ้นอีก 2 คะแนน')}})};
 function microMenu(){try{const ST=ST0(),b=ST?ST.get('bag')||{}:{},it=MEALS.filter(k=>(b[k]|0)>0).map(k=>({t:'อุ่น'+nm0(k)+' ให้ร้อนอีกครั้งแล้วกิน มี '+b[k]+' '+un(k),a:'m',id:k}));if(!it.length)it.push({t:'เจ้าไม่มีข้าวกล่องในกระเป๋า ซื้อได้ที่ตู้แช่ข้าวกล่องในร้านสะดวกซื้อ',a:'i'});it.push({t:'ปิดเมนู',a:'x'});
   menu('ไมโครเวฟ',it,{mw:'condo',ent:x=>{if(!x)return;if(x.a==='i')return MW.tell(x.t,1);mode='play';mn=null;if(x.a==='m')micro(x.id);else MW.tell('ปิดเมนู')}})}catch(e){bad('เมนูไมโครเวฟ',e)}}
 const sofa=()=>{const s=sitting();if(s){standUp(1);return}const L9=LF();if(!L9)return;if(L9.sitStart(0,{w:'โซฟา'})){fx('mwsofa');MW.tell('เจ้านั่งลงบนโซฟา พักผ่อน ไม่เหนื่อยเพิ่ม เดินไปที่อื่นเมื่อไรก็ลุกเอง')}};
 const bed=()=>{const s=sitting();if(s){standUp(1);return}const L9=LF();if(!L9)return;if(L9.sitStart(1,{w:'เตียง',bed:1})){fx('mwbed');fx('mwbed',.7);fx('mwltof',1.6);
   MW.tell('เจ้าล้มตัวลงนอนบนเตียง จัดหมอน ปิดไฟ หลับสบาย นอนบนเตียงความสดชื่นเพิ่มชั่วโมงละ 20 คะแนนตามเวลาจริง มากกว่างีบบนม้านั่ง หลับเต็มอิ่มแล้วตื่นเอง เลือก ลุกจากเตียง ในเมนูเมื่อไรก็ได้ ตอนนี้ความสดชื่น '+L9.pct('ene')+' เปอร์เซ็นต์')}};
 const tv=()=>{if(H.tv){fx('mwtvof');H.tv=0;MW.tell('ปิดโทรทัศน์');return}H.tv=1;fx('mwtvon');let c='';try{c=TM().clockTxt(undefined,true)}catch(e){}
  setTimeout(()=>{if(H.tv&&H.in)MW.tell('โทรทัศน์รายงานข่าว '+c+' ข่าวเมือง: '+CN+' เปิดให้เช่าห้องแล้ว มีสระว่ายน้ำกลางแจ้งชั้น 8 และห้องฟิตเนส ร้านสะดวกซื้อรื่นรมย์เปิด 24 ชั่วโมง รับสมัครพนักงานแคชเชียร์และคนส่งของ สวนสาธารณะรื่นรมย์รับคนเก็บขยะ',1)},1800)};
 const view=()=>{let c='';try{c=TM().clockTxt(undefined,true)}catch(e){}MW.tell('เจ้ายืนรับลมที่ระเบียงชั้น '+myFl()+' ได้ยินรถวิ่งในซอยรื่นรมย์ข้างล่าง เสียงเมืองกรุงเทพฯ ดังมาจากถนนเลียบเมืองทางทิศใต้ '+c,1)};
 const mail=()=>{if(!active()&&!g('hmT')){MW.tell('ตู้จดหมายเป็นของลูกบ้าน เจ้ายังไม่ได้เช่าห้อง');return}run('เปิดตู้จดหมาย',[[1200,()=>fx('mwmbox')],[600,()=>fx('mwrcpt')]],()=>{MW.tell('ในตู้จดหมายของห้อง '+g('hmN')+' มีใบแจ้งจากนิติบุคคล: '+leaseTxt(),1);setTimeout(()=>{if(H.in)fx('mwmbox',0,.6)},1500)})};
 /* ---------- นิติบุคคล: เช่า ต่อสัญญา ย้ายออก สิทธิ์ใช้สระ ---------- */
 const cash=()=>g('cash');
 const rent=pl=>{const ST=ST0();if(!ST||!pl)return false;if(cash()<pl.p){MW.tell('เงินสดไม่พอ ค่าเช่า '+pl.p+' บาท เจ้ามี '+cash()+' บาท ทำงานในเมืองหาเงินก่อน กด G ดูงาน');return false}
  const t0=g('hmT'),was=active(),same=was&&t0===pl.t,nn=unitNo(pl.t);let dd=0;
  const ok=ST.tx(d=>{const td=today();if(!(td>0)||!(d.cash>=pl.p))return false;d.cash=d.cash-pl.p;if(same)d.hmD=Math.min(99999,d.hmD+pl.d);else{d.hmT=pl.t;d.hmN=nn;d.hmD=td+pl.d-1}dd=d.hmD},true);
  if(!ok){MW.tell('ทำสัญญาไม่สำเร็จ ยังไม่เสียเงิน ลองใหม่อีกครั้ง');return false}H.rent++;fx('mwrcpt');if(!t0||t0!==pl.t)fx('mwfscan',1.4);
  MW.tell((same?'ต่อสัญญาแล้ว ':'ทำสัญญาเช่าแล้ว ')+pl.n+' จ่ายเงินสด '+pl.p+' บาท ได้ใบเสร็จ '+(same?'':'ลงทะเบียนลายนิ้วมือเข้าประตูล็อบบี้ และรับรหัสกลอนประตูห้องแล้ว ')+'ห้องของเจ้าคือ'+roomNm()+' สัญญาใช้ได้ถึงสิ้น'+dayTxt(dd)+' ขึ้นลิฟต์ไปห้องได้เลย เงินสดเหลือ '+cash()+' บาท');return true};
 function rentMenu(){try{const it=PLAN.map(p=>{const ext=active()&&g('hmT')===p.t;return {t:(ext?'ต่อสัญญา ':'เช่า ')+p.n+' ราคา '+p.p+' บาท',a:'p',p}});it.push({t:'เงินสดของเจ้า '+cash()+' บาท',a:'i'},{t:'ปิดเมนู',a:'x'});
   menu('เช่าห้องหรือต่อสัญญา ไม่เก็บเงินประกัน',it,{mw:'condo',ent:x=>{if(!x)return;if(x.a==='i')return MW.tell(x.t,1);if(x.a==='p'&&active()&&g('hmT')!==x.p.t)return confirmMove(x.p);mode='play';mn=null;if(x.a==='p')rent(x.p);else MW.tell('ปิดเมนู')}})}catch(e){bad('เมนูเช่าห้อง',e)}}
 function confirmMove(p){try{menu('ย้ายห้อง',[{t:'ยืนยัน ย้ายไป'+RT[p.t]+' สัญญาเดิมที่เหลือ '+left()+' วัน ไม่คืนเงิน',a:'y'},{t:'ยกเลิก',a:'x'}],{mw:'condo',ent:x=>{if(!x)return;mode='play';mn=null;if(x.a==='y')rent(p);else MW.tell('ยกเลิก ยังอยู่ห้องเดิม')}})}catch(e){bad('เมนูย้ายห้อง',e)}}
 const moveOut=()=>{const ST=ST0();if(!ST||!g('hmT')){MW.tell('เจ้ายังไม่ได้เช่าห้อง');return false}if(frTot()>0){MW.tell('ในตู้เย็นยังมีของ '+frTot()+' ชิ้น ขึ้นไปเอาของออกก่อนแจ้งย้ายออก');return false}
  const ok=ST.tx(d=>{d.hmT=0;d.hmN=0;d.hmD=0},true);if(ok){fx('mwrcpt');MW.tell('แจ้งย้ายออกแล้ว นิติบุคคลยกเลิกลายนิ้วมือและรหัสประตูห้องของเจ้า เช่าใหม่ได้ทุกเมื่อ')}return ok};
 const buyPass=()=>{const ST=ST0();if(!ST)return;if(passOk()){MW.tell(active()?'เจ้าเป็นลูกบ้าน ใช้สระและห้องฟิตเนสได้ฟรี':'วันนี้เจ้าซื้อสิทธิ์ใช้สระแล้ว ใช้ได้ถึงเที่ยงคืน');return}if(cash()<PASS){MW.tell('เงินสดไม่พอ ค่าใช้สระและฟิตเนส '+PASS+' บาท เจ้ามี '+cash()+' บาท');return}
  const ok=ST.tx(d=>{const td=today();if(!(td>0)||!(d.cash>=PASS))return false;d.cash=d.cash-PASS;d.hmP=td},true);if(ok){fx('mwrcpt');MW.tell('จ่าย '+PASS+' บาท ได้สายรัดข้อมือเข้าสระว่ายน้ำและห้องฟิตเนสชั้น 8 ใช้ได้ถึงเที่ยงคืนวันนี้ ขึ้นลิฟต์ไปชั้น 8 ได้เลย เงินสดเหลือ '+cash()+' บาท')}else MW.tell('ซื้อไม่สำเร็จ ยังไม่เสียเงิน')};
 function deskMenu(){try{const it=[{t:active()?'ต่อสัญญาเช่า หรือย้ายห้อง':'เช่าห้อง',a:'rent'},{t:'ฟังสถานะสัญญาเช่า',a:'lease'},{t:'ป้ายราคา: '+PLAN.map(p=>p.n+' '+p.p+' บาท').join(' / ')+' / คนนอกใช้สระและฟิตเนสวันละ '+PASS+' บาท',a:'i'}];
   if(!active())it.push({t:'ซื้อสิทธิ์ใช้สระว่ายน้ำและห้องฟิตเนสวันนี้ '+PASS+' บาท',a:'pass'});if(g('hmT'))it.push({t:'แจ้งย้ายออก',a:'out'});it.push({t:'ปิดเมนู',a:'x'});
   menu('เคาน์เตอร์นิติบุคคล '+CN,it,{mw:'condo',ent:x=>{if(!x)return;if(x.a==='i')return MW.tell(x.t,1);if(x.a==='lease')return MW.tell(leaseTxt(),1);if(x.a==='rent')return rentMenu();
    if(x.a==='out')return menu('แจ้งย้ายออก',[{t:'ยืนยัน ย้ายออก ค่าเช่าที่จ่ายแล้วไม่คืน',a:'y'},{t:'ยกเลิก',a:'x'}],{mw:'condo',ent:y=>{if(!y)return;mode='play';mn=null;if(y.a==='y')moveOut();else MW.tell('ยกเลิก')}});
    mode='play';mn=null;if(x.a==='pass')buyPass();else MW.tell('ปิดเมนู')}})}catch(e){bad('เมนูนิติบุคคล',e)}}
 /* ---------- สระว่ายน้ำและห้องฟิตเนส ---------- */
 const canEx=()=>{const L9=LF();const w=L9&&L9.canDo?L9.canDo():'';if(w){MW.tell(w);return false}if(L9&&L9.L&&L9.L.ex){MW.tell('กำลังออกกำลังกายอยู่ ทำให้ครบชุดก่อน');return false}return true};
 const swim=x=>{if(!poolOpen()){MW.tell('สระว่ายน้ำปิดแล้ว เปิด 6 โมงเช้าถึง 3 ทุ่ม ห้องฟิตเนสเปิดตลอด');return}if(!passOk()){MW.tell('ต้องเป็นลูกบ้านหรือซื้อสิทธิ์ใช้สระวันนี้ก่อน');return}if(!canEx())return;
  const q=[[1500,()=>one('r_mwswim_1')],[1200,()=>MW.tell('เจ้าลงบันไดสระ เริ่ม'+x.n+' สระยาว 25 เมตร')]];
  for(let l=1;l<=x.lap;l++){for(let k=0;k<11;k++)q.push([2000,()=>fx('mwswim',0,.45)]);if(l<x.lap)q.push([300,()=>MW.tell('ครบรอบที่ '+l)])}
  q.push([1400,()=>one('r_mwswim_2')],[1000,()=>fx('mwgetup')]);
  run(x.n,q,()=>{const L9=LF();let gn=0;try{const ST=ST0();if(ST)ST.set('exn',Math.min(1e6,g('exn')+1));gn=L9.gain(x.g);L9.add(x.c)}catch(e){bad('จบว่ายน้ำ',e)}H.swim++;
   MW.tell('เจ้าว่ายครบ '+x.lap+' รอบสระ ขึ้นจากสระแล้ว '+(L9?L9.gainTxt(gn):'')+' อาบน้ำล้างตัวที่ฝักบัวข้างสระได้ '+st())})};
 const rinse=()=>run('อาบน้ำล้างตัว',[[300,()=>loopOn('mwshwr')],[10000,()=>loopOff()],[800,()=>fx('mwcloth')]],()=>MW.tell('เจ้าอาบน้ำล้างคลอรีนออกจากตัวที่ฝักบัวข้างสระ เช็ดตัวเรียบร้อย'));
 const gymEx=id=>{if(!passOk()){MW.tell('ต้องเป็นลูกบ้านหรือซื้อสิทธิ์ใช้ห้องฟิตเนสวันนี้ก่อน');return}const L9=LF();if(L9)L9.exStart(id)};
 /* ---------- เมนูหลักในอาคาร ---------- */
 const ACT={door:()=>[{t:'ออกจากคอนโด',a:'exit'}],desk:()=>[{t:'คุยกับเจ้าหน้าที่นิติบุคคล',a:'desk'}],mail:()=>[{t:'เปิดตู้จดหมาย',a:'mail'}],lift:()=>[{t:'กดเรียกลิฟต์',a:'call'}],
  rdoor:()=>H.sp==='room'?[{t:'ออกจากห้อง',a:'outroom'}]:[{t:'กดรหัสกลอนประตูดิจิทัล เข้าห้อง '+g('hmN'),a:'inroom'}],
  bath:()=>[{t:'อาบน้ำ ประมาณ 25 วินาที',a:'shower'},{t:'ล้างหน้าที่อ่างล้างหน้า',a:'face'},{t:'เข้าห้องน้ำ',a:'toilet'}],
  kitch:()=>[{t:'เปิดตู้เย็น',a:'fridge'},{t:'ต้มน้ำร้อนด้วยกาต้มน้ำ เติมบะหมี่ถ้วย',a:'kettle'},{t:'อุ่นข้าวกล่องด้วยไมโครเวฟแล้วกิน',a:'micro'}],
  sofa:()=>[{t:sitting()?'ลุกจากโซฟา':'นั่งพักบนโซฟา',a:'sofa'},{t:H.tv?'ปิดโทรทัศน์':'เปิดโทรทัศน์ดูข่าว',a:'tv'}],
  bed:()=>[{t:sitting()?'ลุกจากเตียง':'นอนหลับบนเตียง',a:'bed'}],balc:()=>[{t:'ยืนรับลมฟังเสียงเมือง',a:'view'}],
  pool:()=>SWIM.map(x=>({t:x.n+' ประมาณ '+Math.round(x.lap*LAPMS/60000*10)/10+' นาที',a:'swim',x})),pshw:()=>[{t:'อาบน้ำล้างตัวที่ฝักบัว',a:'rinse'}],
  gym:()=>{const L9=LF();return (L9&&L9.EX?L9.EX:[]).map(x=>({t:x.n+' ประมาณ '+x.sec+' วินาที',a:'ex',id:x.id})).concat([{t:'ฟังสมรรถภาพร่างกาย',a:'fit'}])}};
 const DOA={exit,desk:deskMenu,mail,call,inroom:inRoom,outroom:outRoom,shower,face,toilet,fridge,kettle,micro:microMenu,sofa,tv,bed,view,rinse};
 function bMenu(){try{if(!H.in)return outMenu();if(H.sp==='cab'&&!H.busy)return liftMenu();const L=spots(),c=cur(),it=[];
   if(H.busy)it.push({t:'กำลัง'+H.busy+' เลือกเพื่อหยุด',a:'stop'});else if(c){(ACT[c[0]]?ACT[c[0]]():[]).forEach(x=>it.push(x));L.forEach((s,i)=>{if(i!==H.at)it.push({t:'เดินไป'+s[1]+' ประมาณ '+Math.max(2,Math.abs(s[2]-c[2]))+' ก้าว',a:'go',i})})}
   it.push({t:'ฟังว่าอยู่ตรงไหน และค่าของร่างกาย',a:'where'},{t:'ปิดเมนู',a:'x'});
   menu(CN+' '+spName()+(c?' ตรง'+c[1]:''),it,{mw:'condo',ent:x=>{if(!x)return;if(x.a==='where')return MW.tell(whereTxt()+' '+st(),1);if(x.a==='fit'){try{return MW.tell(LF().bodyLine(),1)}catch(e){return}}
    if(x.a==='desk'||x.a==='micro'||x.a==='fridge')return DOA[x.a]();mode='play';mn=null;
    if(x.a==='stop')return stop(1);if(x.a==='go')return goTo(x.i);if(x.a==='swim')return swim(x.x);if(x.a==='ex')return gymEx(x.id);if(DOA[x.a])return DOA[x.a]();MW.tell('ปิดเมนู')}})}catch(e){bad('เมนูในคอนโด',e)}}
 function outMenu(){try{const it=[];if(active())it.push({t:'สแกนลายนิ้วมือ เปิดประตูเข้าคอนโด',a:'in'});else it.push({t:'กดกริ่งเรียกนิติบุคคล ขอเข้าไปเช่าห้องหรือใช้สระ',a:'vis'});
   it.push({t:'อ่านป้ายหน้าตึก: '+CN+' เปิดให้เช่าห้องแล้ว '+PLAN.map(p=>p.n+' '+p.p+' บาท').join(' / ')+' ไม่เก็บเงินประกัน มีสระว่ายน้ำกลางแจ้งและห้องฟิตเนสชั้น 8',a:'i'},{t:'ปิดเมนู',a:'x'});
   menu('ประตูกระจกล็อบบี้ '+CN,it,{mw:'condo',ent:x=>{if(!x)return;if(x.a==='i')return MW.tell(x.t,1);mode='play';mn=null;if(x.a==='in')enter(0);else if(x.a==='vis')enter(1);else MW.tell('ปิดเมนู')}})}catch(e){bad('เมนูหน้าคอนโด',e)}}
 /* ปุ่มระหว่างอยู่ในอาคาร (ระบบร่างคนธรรมดาถามก่อนทำทุกคำสั่ง): ลูกศรและ Enter เปิดเมนู ปุ่มบอกตำแหน่งบอกที่ในอาคาร ปุ่มอื่นทำงานตามปกติ */
 const KEYM={fwd:1,back:1,left:1,right:1,enter:1,talk:1};
 /* รอบ 212 (ผู้บงการสั่ง 7 ธ.ค. 2569 11:46 "เข้าไปคือไม่เกี่ยวกับโลกภายนอก ... หาแต่สิ่งที่อยู่ในนั้น ไม่ใช่หาสิ่งภายนอกได้"): ในคอนโด ปุ่ม A รอบตัว บอกเฉพาะจุดในที่ที่อยู่ ปุ่มที่ใช้กับโลกข้างนอก (M แผนที่ N นำทาง W หันหาเป้า Shift N ไปเป้าหมาย Shift A ติดตามใกล้สุด) ไม่ทำงาน บอกให้ออกจากคอนโดก่อน */
 const KOUT={map:1,nav:1,snap:1,go:1,trackNear:1,ptrack:1};
 const radarIn=()=>{const L=spots(),c=cur();if(H.sp==='cab')return 'รอบตัวในลิฟต์ ตอนนี้ชั้น '+H.fl+' กด Enter เลือกชั้น';return 'รอบตัวใน'+spName()+': '+L.map((s,i)=>s[1]+(i===H.at?' เจ้าอยู่ตรงนี้':' ห่าง '+Math.max(2,Math.abs(s[2]-(c?c[2]:0)))+' ก้าว')).join(' / ')};
 const key=a=>{try{if(!H.in)return false;if(KEYM[a]){bMenu();return true}if(a==='pos'){MW.tell(whereTxt(),1);return true}if(a==='radar'){MW.tell(radarIn(),1);return true}if(KOUT[a]){MW.tell('เจ้าอยู่ใน'+CN+' ปุ่มนี้ใช้กับข้างนอก ข้างในกดลูกศรหรือ Enter เปิดเมนู ออกจากคอนโดได้ที่ประตูกระจกล็อบบี้',1);return true}}catch(e){bad('ปุ่มในคอนโด',e)}return false};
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
  'ในอาคาร กดลูกศรหรือ Enter เปิดเมนูของที่ที่ยืนอยู่ เมนูมีสิ่งที่ทำได้ตรงนั้น และจุดอื่นที่เดินไปได้พร้อมระยะเป็นก้าว กดปุ่มบอกตำแหน่งเพื่อฟังว่าอยู่ตรงไหน',
  'ขึ้นลงชั้นด้วยลิฟต์ กดเรียกลิฟต์ที่หน้าลิฟต์ รอกริ่งลิฟต์ดัง ประตูเปิด แล้วเลือกชั้น ชั้น 1 ล็อบบี้ ชั้น 8 สระว่ายน้ำและห้องฟิตเนส และชั้นห้องของเจ้า',
  'หน้าห้องกดรหัสกลอนประตูดิจิทัลเข้าห้อง ออกจากห้องแล้วประตูล็อกเอง',
  'ห้องน้ำ: อาบน้ำ 25 วินาที สดชื่นขึ้น 8 คะแนน (ทุกครึ่งชั่วโมง) ล้างหน้า สดชื่นขึ้น 2 คะแนน เข้าห้องน้ำ / มุมครัว: ตู้เย็นเก็บของกินได้ 30 ชิ้น กาต้มน้ำเติมบะหมี่ถ้วย ไมโครเวฟอุ่นข้าวกล่องแล้วกิน',
  'โซฟาและโทรทัศน์: นั่งพัก เปิดโทรทัศน์ฟังเวลาและข่าวเมือง / เตียง: นอนหลับ ความสดชื่นเพิ่มชั่วโมงละ 20 คะแนนตามเวลาจริง หลับเต็มอิ่มแล้วตื่นเอง / ระเบียง: ฟังเสียงเมือง',
  'สระว่ายน้ำ ว่าย 4 รอบหรือ 10 รอบ สมรรถภาพเพิ่มเหมือนออกกำลังกาย หิวและกระหายขึ้น ห้องฟิตเนสมีท่าออกกำลังกายชุดเดียวกับลานในสวน',
  'ค่าเช่าจ่ายเป็นเงินสดบาทของร่างในโลกปัจจุบัน ต่อสัญญาก่อนหมดได้ วันที่ต่อนับต่อจากวันหมดเดิม สัญญาหมดแล้วเข้าห้องไม่ได้ แต่ของในตู้เย็นยังอยู่ แจ้งย้ายออกได้เมื่อตู้เย็นว่าง',
  'กด M เดินอัตโนมัติไปที่อื่นระหว่างอยู่ในคอนโด เท่ากับเดินออกจากคอนโด'];
 let NO11=null;
 const nPut11=()=>{try{if(NEWS.some(n=>n&&n.gd==='r211'))return 0;const A9=MW.sys.act;if(!NEWS.some(n=>n&&n.gd==='r210')&&A9&&A9.nPut10)A9.nPut10();if(NO11){NEWS.push(NO11);return 1}
   NO11={id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-12-07',c:[C_MAP,C_SYS],gd:'r211',h:HEAD11,b:NB11.slice()};NEWS.push(NO11);return 1}catch(e){bad('ข่าวรอบ 211',e)}return 0};
 const newsOk11=()=>{const n=NEWS.find(x=>x&&x.gd==='r211');return !!n&&!NEWS.some(x=>x&&x!==n&&/^r2(0\d|10)$/.test(String(x.gd||''))&&x.id>=n.id)};
 const gOpen11=()=>{try{menu('คู่มือ '+TT11,G11.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'guide11',ent:x=>{if(x&&x.back){try{const A9=MW.sys.act;if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}say(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 211',e)}};
 const gPut11=()=>{let f=0;try{const O=window.__GOPEN=window.__GOPEN||{};if(O.r211!==gOpen11){O.r211=gOpen11;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT11);if(!e){G.push([TT11,G11.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==G11.length||e[1].some((t,i)=>t!==G11[i])){e[1]=G11.slice();f++}}}catch(e){}return f};
 /* ---------- ข้อความทั้งหมด ข้อทดสอบตัวเอง และการลงทะเบียน ---------- */
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/;
 const ALLT=()=>[HEAD11,TT11,CN].concat(NB11,G11,Object.values(RT),PLAN.map(p=>p.n),SWIM.map(x=>x.n),R1.map(s=>s[1]),R2.map(s=>s[1]),SPC.lobby.s.map(s=>s[1]),SPC.fac.s.map(s=>s[1]),
  Object.keys(ACT).filter(k=>k!=='gym').map(k=>ACT[k]().map(x=>x.t)).reduce((a,b)=>a.concat(b),[]),['desk','mail','lift','rdoor','bath','kitch','sofa','bed','balc','pool','pshw','gym','door'].map(hint));
 const selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};
  T(PLAN.every(p=>RT[p.t]&&p.d>0&&p.p>0&&Number.isInteger(p.p))&&new Set(PLAN.map(p=>p.id)).size===PLAN.length,'ตารางราคาเช่าผิด');
  T(['สมชาย','ดาวเหนือ','a','จักรพรรดิอสูร',''].every(n=>unOk(unitNo(1,n),1)&&unOk(unitNo(2,n),2)&&unitNo(1,n)===unitNo(1,n)),'เลขห้องคอนโดออกนอกช่วง');
  T(!unOk(805,1)&&!unOk(2917,1)&&!unOk(1217,1)&&unOk(1217,2)&&!unOk(1216,2)&&unOk(901,1),'ตัวตรวจเลขห้องผิด');
  T(R1.length===6&&R2.length===6&&R1.every(s=>s[3]==='tile'||s[3]==='wood')&&R2.every(s=>s[3]==='tile'||s[3]==='wood')&&R1[0][0]==='rdoor'&&R2[0][0]==='rdoor','ผังห้องผิด');
  T(SWIM.every(x=>x.lap>0&&x.g>0&&x.g<=15&&Object.keys(x.c).every(k=>x.c[k]<0)),'ตารางว่ายน้ำผิด');
  T(G11.length===11&&NB11.length===5,'คู่มือหรือข่าวรอบ 211 ไม่ครบ');
  ALLT().forEach(t=>{if(typeof t!=='string'||!t.trim()||BAD.test(t))F.push('ข้อความเสีย '+String(t).slice(0,30))});
  return F};
 const HND={mwcondo:()=>{if(H.in)bMenu();else outMenu()}},DO={mwcondo:'เข้าคอนโด เช่าห้อง และใช้สระว่ายน้ำ'};
 const put=()=>MW.npcPut(HND,DO);
 const sndOk=()=>{const G9=GL();return !!G9&&MINE.every(k=>G9[k]&&G9[k][0]>0&&typeof G9[k][1]==='string')};
 const ptOk=()=>{try{const W0=MW.sys.world;return !!W0&&W0.PT.some(p=>p.npc==='mwcondo'&&p.x===W0.X0+DOORL[0]&&p.y===W0.Y0+DOORL[1])}catch(e){return false}};
 let tT=0;
 MW.reg('home',{H,CN,RT,PLAN,SWIM,SPC,R1,R2,MINE,KEYM,HEAD11,NB11,TT11,G11,active,left,passOk,poolOpen,unitNo,unOk,leaseTxt,dayTxt,spots,cur,radarIn,KOUT,watch,spotK,spName,inB,indoor,amb,whereTxt,enter,exit,reset,goTo,call,ride,liftMenu,
  inRoom,outRoom,shower,face,toilet,frPut,frTake,frTot,frList,fridge,kettle,micro,microMenu,sofa,bed,tv,view,mail,rent,rentMenu,moveOut,buyPass,deskMenu,swim,rinse,gymEx,bMenu,outMenu,key,rose,standUp,stop,run,
  nPut11,newsOk11,gOpen11,gPut11,selfT,ALLT,HND,DO,put,sndOk,ptOk,
  init:()=>{put();gPut11()},start:()=>{nPut11();gPut11();setTimeout(gPut11,4000)},
  enter:()=>{put();if(!H.in&&atT())mvTo(DOORL)},leave:()=>{if(H.in)reset()},/* รอบ 212: โหลดเกมมาแล้วร่างยังยืนบนช่องประตูล็อบบี้ (ปิดเกมตอนอยู่ในคอนโด) กลับมายืนหน้าประตู */
  tick:now=>{watch();if(H.lx==='mwfrdg'&&!(typeof mode!=='undefined'&&mode==='menu'&&mn&&/^ตู้เย็น/.test(String(mn.t||''))))loopOff();if(H.busy&&now-H.bt>420000){stop(0);MW.note('ลำดับเหตุการณ์ในคอนโดค้างเกิน 7 นาที หยุดให้')}if(now-tT>=2000){tT=now;gPut11()}},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน คอนโด: '+w))}catch(e){is.push('โลกปัจจุบัน คอนโด: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'home'},o||{}));
 R('hm_pt','ประตูล็อบบี้คอนโดอยู่ในโลกและกด Enter ได้',()=>!MW.inMw||(ptOk()&&NPC7.mwcondo===HND.mwcondo),()=>{put()},{g:2000});
 R('hm_pos','อยู่ในคอนโดได้เฉพาะตอนร่างยืนบนช่องประตูล็อบบี้ในโลกปัจจุบัน และคนที่ไม่ได้อยู่ในคอนโดไม่ยืนค้างบนช่องประตู',()=>(!H.in||(MW.inMw&&S.x===H.x&&S.y===H.y))&&(H.in||!MW.inMw||!atT()),()=>{if(H.in)reset();else mvTo(DOORL)},{g:3000});
 R('hm_sp','ที่และจุดในคอนโดถูกต้อง',()=>!H.in||(['lobby','hall','room','fac','cab'].indexOf(H.sp)>=0&&(H.sp==='cab'||(H.at>=0&&H.at<spots().length))),()=>{H.sp='lobby';H.at=0;H.fl=1});
 R('hm_loop','เสียงฝักบัว ตู้เย็น และไมโครเวฟดังเฉพาะตอนใช้อยู่ในคอนโด',()=>!H.lx||(H.in&&(!!H.busy||(H.lx==='mwfrdg'&&mode==='menu'))),()=>{loopOff()},{g:3000});
 R('hm_sit','นั่งหรือนอนในห้องคอนโดได้เฉพาะตอนอยู่ในห้อง',()=>{const s=sitting();return !s||(H.in&&H.sp==='room')},()=>{try{LF().L.sit=null}catch(e){}});
 R('hm_busy','ลำดับเหตุการณ์ในคอนโดไม่ค้าง',()=>!H.busy||Date.now()-H.bt<420000,()=>{stop(0)});
 R('hm_lease','ข้อมูลห้องเช่าในเซฟถูกต้อง (ชนิดห้อง เลขห้อง วันหมดสัญญา)',()=>{const ST=STM();if(!ST||!ST.has())return true;const t=g('hmT');return t===0?g('hmN')===0&&g('hmD')===0:(t===1||t===2)&&unOk(g('hmN'),t)&&g('hmD')>0},
  ()=>{const ST=ST0();if(!ST)return;const t=g('hmT');if(t===0){ST.set('hmN',0);ST.set('hmD',0)}else if(t===1||t===2){if(!unOk(g('hmN'),t))ST.set('hmN',unitNo(t));if(!(g('hmD')>0))ST.set('hmD',today())}});
 R('hm_fr','ของในตู้เย็นเป็นของกินที่เก็บได้ และไม่เกิน '+FRMAX+' ชิ้น',()=>{const L=frList();return L.every(a=>canFr(a[0]))&&frTot()<=FRMAX},null,{s:1});
 R('hm_snd','ชุดเสียงคอนโดครบทุกชุดในตารางเสียง',()=>sndOk(),null,{s:1});
 R('hm_news','ข่าว F5 ของรอบ 211 อยู่และเป็นข่าวล่าสุดของรอบ 200 ถึง 211',()=>!MW.started||newsOk11(),()=>{nPut11()},{g:2000});
 R('hm_guide','คู่มือคอนโดรื่นรมย์ เรสซิเดนซ์',()=>!!window.__GOPEN&&window.__GOPEN.r211===gOpen11&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT11&&Array.isArray(x[1])&&x[1].length===G11.length),()=>{gPut11()},{g:5000});
})()}catch(e){console.error('R211 home',e);try{bugLog('รอบ 211','ระบบคอนโดโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('home','ตั้งไฟล์',e)}catch(x){}}
