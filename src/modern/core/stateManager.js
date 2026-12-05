/* ===== รอบ 206 โลกปัจจุบัน ไฟล์ src/modern/core/stateManager.js ศูนย์กลางสถานะ (กฎหมวด 31 ข้อ 31.4.3)
   ข้อมูลโลกปัจจุบันของผู้เล่นอยู่ใน S.mw ก้อนเดียว แก้ได้ทางฟังก์ชันของไฟล์นี้เท่านั้น
   ST.set(ช่อง,ค่า) ตั้งค่าทีละช่อง ค่าเสียถูกปฏิเสธและฟ้อง / ST.tx(ฟังก์ชัน,ธุรกรรมใหญ่) ทำบนสำเนา ผ่านตัวตรวจครบทุกช่องจึงแทนของจริง ไม่ผ่านยกเลิกทั้งชุด ธุรกรรมใหญ่สั่งบันทึกทันที
   ทุกช่องมีสคีมา (ชนิด ช่วง ค่าเริ่มต้น) ช่องที่ไม่รู้จัก (มาจากเกมรุ่นใหม่กว่า) ไม่ลบทิ้ง และไม่ตรวจ
   เซฟเก่าที่ไม่มี S.mw = ยังไม่เคยมาโลกปัจจุบัน สร้างให้ตอนมาถึงครั้งแรกเท่านั้น (ST.ensure) ไม่สร้างให้คนที่ไม่เคยมา
   เวลาที่เก็บเป็นเวลาเซิร์ฟเวอร์ (ไม่ขึ้นกับนาฬิกาเครื่อง) ห้ามใช้ |0 กับตัวเลขที่อาจเกินสองพันล้าน ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const sNow=()=>{try{const v=HOOK.vc&&HOOK.vc(),n=v&&typeof v.srvNow==='function'?+v.srvNow():Date.now();return Number.isFinite(n)&&n>0?n:Date.now()}catch(e){return Date.now()}};
 const DAY=86400000,T0=1e12;/* เวลาที่ถูกต้องต้องหลังปี 2544 และไม่เกินเวลาเซิร์ฟเวอร์บวกหนึ่งวัน */
 const SCH={
  v:{t:'int',min:1,max:9,d:()=>1,n:'รุ่นของข้อมูล',fd:1},/* fd = ค่าเสียใช้ค่าเริ่มต้นเสมอ (ไม่ปัดรุ่นขึ้นเป็นรุ่นที่ยังไม่มี) */
  first:{t:'time',d:()=>sNow(),n:'เวลาที่มาถึงครั้งแรก'},
  last:{t:'time',d:()=>sNow(),n:'เวลาที่มาถึงครั้งล่าสุด'},
  visits:{t:'int',min:0,max:1e6,d:()=>0,n:'จำนวนครั้งที่มา'},
  steps:{t:'int',min:0,max:1e9,d:()=>0,n:'จำนวนก้าวที่เดินในโลกปัจจุบัน'}};
 const KS=Object.keys(SCH);
 const okv=(k,v)=>{const s=SCH[k];if(!s)return false;if(typeof v!=='number'||!Number.isFinite(v))return false;
  if(s.t==='int')return Number.isInteger(v)&&v>=s.min&&v<=s.max;if(s.t==='time')return v>=T0&&v<=sNow()+DAY;return false};
 const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
 /* ค่าเสียของช่องตัวเลข: ติดลบหรือเกินเพดาน ใช้ขอบที่ใกล้ที่สุด ไม่ใช่ตัวเลขใช้ค่าเริ่มต้น / เวลาเสียใช้เวลาตอนนี้ */
 const fixv=(k,v)=>{const s=SCH[k];if(s.t==='int'&&!s.fd&&typeof v==='number'&&Number.isFinite(v))return Math.max(s.min,Math.min(s.max,Math.round(v)));return s.d()};
 const auditO=(o,fix)=>{if(!isObj(o))return KS.length;let b=0;KS.forEach(k=>{if(!okv(k,o[k])){b++;if(fix)o[k]=fixv(k,o[k])}});if(fix&&o.first>o.last)o.first=o.last;return b+(o.first>o.last?1:0)};
 const ST={SCH,KS,okv,n:0,rej:0,rb:0};
 ST.has=()=>isObj(S.mw);
 ST.get=k=>ST.has()?S.mw[k]:undefined;
 ST.set=(k,v)=>{if(!SCH[k]){ST.rej++;MW.er('state','ตั้งค่าช่องที่ไม่มีในสคีมา '+k);return false}if(!ST.has()){ST.rej++;return false}
  if(!okv(k,v)){ST.rej++;MW.er('state','ปฏิเสธค่าเสีย '+k+' '+String(v).slice(0,24));return false}S.mw[k]=v;return true};
 ST.tx=(fn,big)=>{if(!ST.has())return false;let d;try{d=JSON.parse(JSON.stringify(S.mw))}catch(e){MW.er('state','คัดลอกสถานะก่อนทำธุรกรรม',e);return false}
  try{if(fn(d)===false){ST.rb++;return false}}catch(e){ST.rb++;MW.er('state','ธุรกรรม',e);return false}
  if(!isObj(d)||auditO(d,false)){ST.rb++;MW.er('state','ธุรกรรมถูกยกเลิกทั้งชุด มีค่าเสีย');return false}
  S.mw=d;ST.n++;if(big){try{save()}catch(e){MW.er('state','บันทึกหลังธุรกรรมใหญ่',e)}}return true};
 /* มาถึงครั้งแรก: สร้างข้อมูลตามค่าเริ่มต้น / ข้อมูลเสียทั้งก้อน (ไม่ใช่วัตถุ) ซ่อมเป็นค่าเริ่มต้น ไม่มีของผู้เล่นที่ถูกต้องอยู่ในก้อนที่เสียแบบนั้น */
 ST.ensure=()=>{if(S.mw===undefined){const o={};KS.forEach(k=>{o[k]=SCH[k].d()});S.mw=o;return 1}if(!ST.has()){MW.er('state','ข้อมูลโลกปัจจุบันเสียทั้งก้อน ซ่อมเป็นค่าเริ่มต้น');const o={};KS.forEach(k=>{o[k]=SCH[k].d()});S.mw=o;return 2}return 0};
 ST.audit=fix=>{if(S.mw===undefined)return 0;if(!ST.has()){if(fix)ST.ensure();return KS.length}return auditO(S.mw,fix)};
 /* ข้อทดสอบตัวเอง: ไม่แตะเซฟจริง ใช้ก้อนข้อมูลจำลอง */
 ST.selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};const BADV=[NaN,-1,1.5,1e99,'x',null,undefined,[],{},true,Infinity,-Infinity];
  const def=()=>{const o={};KS.forEach(k=>{o[k]=SCH[k].d()});return o};T(auditO(def(),false)===0,'ค่าเริ่มต้นไม่ผ่านตัวตรวจ');
  KS.forEach(k=>BADV.forEach((v,j)=>{const o=def();o[k]=v;const f=auditO(o,false);auditO(o,true);T(f>=1&&okv(k,o[k])&&auditO(o,false)===0,'ตัวซ่อม '+k+' กับค่าเสียแบบที่ '+j)}));
  {const o=def();o.zz={a:1};o.extra=5;auditO(o,true);T(o.extra===5&&o.zz&&o.zz.a===1,'ตัวซ่อมลบช่องที่ไม่รู้จัก')}
  {const o=def();o.first=o.last+5000;T(auditO(o,false)===1,'เวลามาครั้งแรกหลังเวลาล่าสุดไม่ถูกฟ้อง');auditO(o,true);T(o.first<=o.last,'ตัวซ่อมเวลามาครั้งแรกไม่ทำงาน')}
  T(okv('steps',0)&&!okv('steps',-1)&&!okv('steps',2.5)&&!okv('visits',1e7)&&!okv('nope',1),'ตัวตรวจค่าทีละช่องผิด');
  return F};
 MW.reg('state',{ST,sNow,
  dgh:is=>{try{ST.selfT().forEach(w=>is.push('โลกปัจจุบัน ศูนย์กลางสถานะ: '+w));if(KS.some(k=>!SCH[k].n||typeof SCH[k].d!=='function'||!okv(k,SCH[k].d())))is.push('โลกปัจจุบัน ศูนย์กลางสถานะ: สคีมาไม่ครบ')}catch(e){is.push('โลกปัจจุบัน ศูนย์กลางสถานะ: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 MW.rule('sv_obj','ข้อมูลโลกปัจจุบันในเซฟเป็นก้อนข้อมูลที่ถูกต้อง',()=>S.mw===undefined||ST.has(),()=>{ST.ensure()},{sys:'state'});
 KS.forEach(k=>MW.rule('sv_'+k,'ค่า '+SCH[k].n+' ในเซฟของโลกปัจจุบัน',()=>!ST.has()||okv(k,S.mw[k]),()=>{if(ST.has())S.mw[k]=fixv(k,S.mw[k])},{sys:'state'}));
 MW.rule('sv_order','เวลาที่มาครั้งแรกต้องไม่หลังเวลาที่มาครั้งล่าสุด',()=>!ST.has()||!(S.mw.first>S.mw.last),()=>{if(ST.has())S.mw.first=S.mw.last},{sys:'state'});
 MW.rule('sv_self','ข้อทดสอบตัวเองของศูนย์กลางสถานะ',()=>ST.selfT().length===0,null,{sys:'state',s:1});
})()}catch(e){console.error('R206 state',e);try{bugLog('รอบ 206','ศูนย์กลางสถานะโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('state','ตั้งไฟล์',e)}catch(x){}}
