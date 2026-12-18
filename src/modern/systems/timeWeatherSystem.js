/* ===== รอบ 206 โลกปัจจุบัน ไฟล์ src/modern/systems/timeWeatherSystem.js เวลา วันที่ ช่วงของวัน ไฟถนน ช่วงเวลาเร่งด่วน (กฎหมวด 31 ข้อ 31.4.6)
   ใช้เวลาจริงของประเทศไทยจากนาฬิกาเซิร์ฟเวอร์ (ทุกเครื่องเห็นเวลาเดียวกัน เลื่อนนาฬิกาเครื่องไม่มีผล) ปีเป็นพุทธศักราช
   ช่วงของวัน 5 ช่วง: ดึก 23:00 ถึง 04:59 / รุ่งเช้า 05:00 ถึง 06:59 / กลางวัน 07:00 ถึง 16:59 / เย็น 17:00 ถึง 18:59 / ค่ำ 19:00 ถึง 22:59
   ไฟถนนเปิด 18:00 ปิด 06:00 / ช่วงเวลาเร่งด่วน วันจันทร์ถึงศุกร์ 07:00 ถึง 08:59 และ 16:30 ถึง 19:29 (ตัวคิดของเฟส 1 ใช้ปรับความถี่ของเสียงรถ)
   อยากให้เวลาในเกมเดินเร็วกว่าจริง แก้ค่าคงที่ RATE ที่เดียว (1 = เท่าเวลาจริง) สภาพอากาศเริ่มในเฟส 3 ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const RATE=24,TZ=25200000,EPOCH=1798736400000,G0=Date.UTC(2026,11,6,17,0),E0=Date.UTC(2026,11,7,6,0);/* รอบ 213 (ผู้บงการสั่ง 7 ธ.ค. 2569 13:15): ทุกอย่างในโลกปัจจุบันใช้วันของเกม 1 ชั่วโมงจริง = 1 วันในเกม ต้นชั่วโมงจริงคือเที่ยงคืนในเกม (13:00 น. จริงของ 7 ธ.ค. 2569 = 00:00 น. 7 ธ.ค. ในเกม) ยกเว้นเช็คอินและหยกของโลกผู้ฝึกตนยังนับวันจริง *//* TZ = 7 ชั่วโมง / EPOCH ใช้เฉพาะตอน RATE ไม่เท่า 1 */
 const DAYN=['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์'];
 const MON=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
 const PH=[['ดึก',0,300],['รุ่งเช้า',300,420],['กลางวัน',420,1020],['เย็น',1020,1140],['ค่ำ',1140,1380],['ดึก',1380,1440]];/* ชื่อ นาทีเริ่ม นาทีจบ (ไม่รวม) */
 const sNow=()=>{try{const v=HOOK.vc&&HOOK.vc(),n=v&&typeof v.srvNow==='function'?+v.srvNow():Date.now();return Number.isFinite(n)&&n>0?n:Date.now()}catch(e){return Date.now()}};
 const gOf=n=>RATE===1?n:G0+(n-E0)*RATE;const gNow=()=>gOf(sNow());
 /* แยกส่วนของเวลาไทย จากเวลาสากลบวก 7 ชั่วโมง (ไม่พึ่งเขตเวลาของเครื่อง) */
 const parts=t=>{const d=new Date((Number.isFinite(t)?t:gNow())+TZ);return{y:d.getUTCFullYear(),by:d.getUTCFullYear()+543,mo:d.getUTCMonth()+1,d:d.getUTCDate(),wd:d.getUTCDay(),h:d.getUTCHours(),mi:d.getUTCMinutes(),s:d.getUTCSeconds()}};
 const phaseOf=p=>{const m=p.h*60+p.mi;for(const x of PH)if(m>=x[1]&&m<x[2])return x[0];return 'ดึก'};
 const lightsOn=p=>p.h>=18||p.h<6;
 const rushOf=p=>{if(p.wd===0||p.wd===6)return '';const m=p.h*60+p.mi;if(m>=420&&m<540)return 'เช้า';if(m>=990&&m<1170)return 'เย็น';return ''};
 const hm=p=>p.h+' นาฬิกา'+(p.mi?' '+p.mi+' นาที':'ตรง');
 const dateTxt=p=>'วัน'+DAYN[p.wd]+'ที่ '+p.d+' '+MON[p.mo-1]+' พ.ศ. '+p.by;
 /* รอบ 218 (B218-07 เป็นมาตั้งแต่รอบ 213): นาฬิกาเคยบอกเวลาของเกม (1 ชั่วโมงจริง = 1 วัน) แล้วพูดว่า เวลาประเทศไทย ทั้งในหมู่บ้านและในโลกปัจจุบัน ตอนนี้นอกโลกปัจจุบันบอกเวลาประเทศไทยจริง ในโลกปัจจุบันบอกเวลาของที่นั่นและพูดว่า ตามนาฬิกาของโลกปัจจุบัน */
 const clockTxt=(t,inMw)=>{const gm=!!inMw&&RATE!==1,p=parts(Number.isFinite(t)?t:(inMw?gNow():sNow())),r=rushOf(p);let s='ตอนนี้เวลา '+hm(p)+' '+dateTxt(p)+' ช่วง'+phaseOf(p)+(gm?' ตามนาฬิกาของโลกปัจจุบัน':' เวลาประเทศไทย');
  if(inMw)s+=(lightsOn(p)?' ไฟถนนเปิดอยู่':' ไฟถนนปิดอยู่')+(r?' ช่วงเวลาเร่งด่วนตอน'+r+' รถบนถนนเลียบเมืองหนาแน่น':'');return s};
 const shortTxt=t=>{const p=parts(t);return 'ตอนนี้ '+hm(p)+' ช่วง'+phaseOf(p)+(lightsOn(p)?' ไฟถนนเปิดอยู่':'')};
 /* แจ้งเมื่อไฟถนนเปิดปิด และเมื่อเข้าออกช่วงเวลาเร่งด่วน ระหว่างที่อยู่ในโลกปัจจุบัน (จำค่าล่าสุด แจ้งเฉพาะตอนเปลี่ยน) */
 const TS={lt:null,rush:null,n:0,lastT:0};
 /* รอบ 243 บั๊ก B243-01 (ผู้บงการแจ้ง 19 ธ.ค. 2569 05:26): ประกาศเหล่านี้ดังทุกที่ในโลกปัจจุบัน ห้ามเอ่ยชื่อย่าน ถนน หรือสถานที่ บอกแค่มืด สว่าง รถติด รถโล่ง (ข้อทดสอบตัวเองจับชื่อสถานที่) */
 const TXT={dk:'ฟ้าเริ่มมืดแล้ว',lt:'ฟ้าสว่างแล้ว',rj:'รถเริ่มติดแล้ว',rc:'รถโล่งแล้ว'};
 const tick=now=>{if(!MW.inMw){TS.lt=null;TS.rush=null;return}if(now-TS.lastT<1000)return;TS.lastT=now;const p=parts(),l=lightsOn(p),r=rushOf(p);
  if(TS.lt===null){TS.lt=l;TS.rush=r;return}
  if(l!==TS.lt){TS.lt=l;TS.n++;try{say(l?TXT.dk:TXT.lt)}catch(e){}}
  if(r!==TS.rush){const was=TS.rush;TS.rush=r;TS.n++;try{say(r?TXT.rj:was?TXT.rc:'')}catch(e){}}};
 /* ข้อทดสอบตัวเอง: เวลาที่รู้คำตอบแน่นอน */
 const selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};const at=(y,mo,d,h,mi)=>Date.UTC(y,mo-1,d,h,mi)-TZ;
  {const p=parts(at(2026,12,5,23,15));T(p.by===2569&&p.mo===12&&p.d===5&&p.wd===6&&p.h===23&&p.mi===15,'แยกส่วนเวลาไทยผิด (วันที่ 5 ธันวาคม 2569 เป็นวันเสาร์)')}
  {const p=parts(at(2027,1,1,0,0));T(p.by===2570&&p.d===1&&p.mo===1&&p.h===0,'ข้ามปีผิด (ห้าทุ่มกว่าของวันที่ 31 ตามเวลาสากลต้องเป็นวันที่ 1 ของไทย)')}
  T(phaseOf(parts(at(2026,12,7,4,59)))==='ดึก'&&phaseOf(parts(at(2026,12,7,5,0)))==='รุ่งเช้า'&&phaseOf(parts(at(2026,12,7,7,0)))==='กลางวัน'&&phaseOf(parts(at(2026,12,7,17,0)))==='เย็น'&&phaseOf(parts(at(2026,12,7,19,0)))==='ค่ำ'&&phaseOf(parts(at(2026,12,7,23,0)))==='ดึก','ช่วงของวันผิด');
  T(lightsOn(parts(at(2026,12,7,18,0)))&&!lightsOn(parts(at(2026,12,7,17,59)))&&lightsOn(parts(at(2026,12,7,5,59)))&&!lightsOn(parts(at(2026,12,7,6,0))),'เวลาเปิดปิดไฟถนนผิด');
  T(rushOf(parts(at(2026,12,7,7,0)))==='เช้า'&&rushOf(parts(at(2026,12,7,9,0)))===''&&rushOf(parts(at(2026,12,7,16,30)))==='เย็น'&&rushOf(parts(at(2026,12,7,19,30)))===''&&rushOf(parts(at(2026,12,5,8,0)))==='','ช่วงเวลาเร่งด่วนผิด (วันที่ 7 ธันวาคม 2569 เป็นวันจันทร์ วันที่ 5 เป็นวันเสาร์)');
  {const t=clockTxt(at(2026,12,7,18,0),true);T(/^ตอนนี้เวลา 18 นาฬิกาตรง วันจันทร์ที่ 7 ธันวาคม พ.ศ. 2569 ช่วงเย็น (ตามนาฬิกาของโลกปัจจุบัน|เวลาประเทศไทย) ไฟถนนเปิดอยู่ ช่วงเวลาเร่งด่วนตอนเย็น/.test(t)&&/ เวลาประเทศไทย$/.test(clockTxt(at(2026,12,7,18,0),false))&&!/undefined|NaN/.test(t),'ข้อความนาฬิกาผิด '+t)}
  T(Object.values(TXT).every(t=>typeof t==='string'&&t.length>3&&!/ย่าน|ถนน|ซอย|รื่นรมย์|เลียบเมือง|แสงตะวัน|อยุธยา|เกาะเมือง|สถานี/.test(t)),'ประกาศฟ้ามืด ฟ้าสว่าง รถติด รถโล่ง ห้ามเอ่ยชื่อย่านหรือสถานที่');
  return F};
 const TW={RATE,gOf,parts,phaseOf,lightsOn,rushOf,clockTxt,shortTxt,dateTxt,hm,sNow,gNow,TS,TXT,selfT,DAYN,MON};
 MW.reg('time',Object.assign({},TW,{tick,
  leave:()=>{TS.lt=null;TS.rush=null},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน เวลา: '+w))}catch(e){is.push('โลกปัจจุบัน เวลา: ตัวตรวจตอนเริ่มพัง '+e.message)}}}));
 MW.rule('t_clock','นาฬิกาของโลกปัจจุบันอ่านเวลาได้ (ไม่มีค่าเสีย)',()=>{const p=parts();return [p.by,p.mo,p.d,p.h,p.mi].every(Number.isFinite)&&p.by>=2569&&!/undefined|NaN/.test(clockTxt(undefined,true))},null,{sys:'time'});
 MW.rule('t_self','ข้อทดสอบตัวเองของนาฬิกา',()=>selfT().length===0,null,{sys:'time',s:1});
 MW.rule('t_rate','ความเร็วเวลาในเกมเป็นตัวเลขบวก',()=>RATE>0&&Number.isFinite(RATE),null,{sys:'time',s:1});
})()}catch(e){console.error('R206 time',e);try{bugLog('รอบ 206','เวลาโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('time','ตั้งไฟล์',e)}catch(x){}}
