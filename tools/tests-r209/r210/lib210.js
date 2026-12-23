// ตัวช่วยทดสอบรอบ 210 (ทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม): คุมเวลาเซิร์ฟเวอร์ ฟังข้อความตั้งแต่จุดที่จด รอเงื่อนไขแบบมีเวลาจำกัด เก็บสถานะทุกก้าว ฉีดความผิดพลาด วัดเวลาตัวตรวจ
// ที่มาของเวลาเซิร์ฟเวอร์ในเกม: srvNow=()=>Date.now()+(MP.off||0) และ HOOK.vc()=>({MP,liveList,srvNow}) ตัวช่วยนี้ตั้ง MP.off ที่เดียว ไม่ห่อฟังก์ชันของเกม
// ข้อจำกัดจากตัวกันของเกม: ค่าสัมบูรณ์ของ MP.off เกิน 1 วัน ตัวตรวจเบื้องหลังของระบบออนไลน์ฟ้อง และช่องเวลาในเซฟถูกต้องเมื่อไม่เกินเวลาเซิร์ฟเวอร์บวก 1 วัน จึงยอมเลื่อนไม่เกินบวกลบ 23.5 ชั่วโมง
// ยังไม่มีในไฟล์นี้ (แผน T210-test-plan.md ข้อ 3.3): faultLive costLive cmp2 clockSetAll hideFor devJump
'use strict';
const base = require('../r201/lib');
const { sleep } = base;
const J = JSON.stringify;
const DAY = 86400000, HR = 3600000, MIN = 60000, TZ = 25200000, LIM = 23.5 * HR;
/* B267-18: ชุดทดสอบรันกับเซิร์ฟเวอร์ไทยและกฎฐานข้อมูลจริงเมื่อ IPO_TH เป็น 1 หรือ 2 (r267/thmode.js) ขอบช่วงเวลาที่กฎรับ เผื่อไว้ 1 นาที */
const TH_ON = !!process.env.IPO_TH && process.env.IPO_TH !== '0', TH_FWD = HR - MIN, TH_BACK = -(48 * HR - MIN);
const BAD = /undefined|NaN|Infinity|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/;
const badSpeech = list => (list || []).filter(t => typeof t !== 'string' || !t.trim() || BAD.test(t));

// เรียกคำสั่งในหน้าเกม ถ้าคำสั่งพังให้โยนข้อผิดพลาดพร้อมบอกว่ากำลังทำอะไร (ไม่ปล่อยให้ผลเสียไหลต่อเงียบๆ)
async function ev(A, code, what) {
  const r = await A.ev(code);
  if (r && typeof r === 'object' && !Array.isArray(r) && r.__err !== undefined) throw new Error((what || 'คำสั่งในหน้าเกม') + ' พัง: ' + r.__err);
  return r;
}

// ---------- เวลาเซิร์ฟเวอร์ ----------
// ตัวคุมฝั่งหน้าเกม: เปลี่ยน MP.off เป็นช่องแบบคำนวณ ค่า = ฐาน + (อัตรา - 1) x เวลาเครื่องที่ผ่านไป ค่าที่ตัวจำลอง Firebase ส่งมาทีหลังถูกจดไว้ที่ srvOff ไม่ทับค่าที่ชุดทดสอบตั้ง
const CK = "(()=>{const v=HOOK.vc&&HOOK.vc();if(!v||!v.MP||typeof v.srvNow!=='function')throw new Error('ไม่มี HOOK.vc หรือ srvNow (ยังไม่ได้เข้าเกม)');const MP=v.MP;let C=window.__C210;" +
  "if(!C||C.MP!==MP){const cur=(typeof MP.off==='number'&&Number.isFinite(MP.off))?MP.off:0;C=window.__C210={MP,base:cur,t0:Date.now(),rate:1,srvOff:cur,sets:0,srvNow:v.srvNow};" +
  "Object.defineProperty(MP,'off',{configurable:true,enumerable:true,get(){return C.base+(C.rate-1)*(Date.now()-C.t0)},set(x){if(typeof x==='number'&&Number.isFinite(x)){C.srvOff=x;C.sets++}}})}return C})()";
// ประทับเวลาคิดค่าของร่างกายล่าสุดเป็นเวลาเซิร์ฟเวอร์ตอนนี้ (ระบบชีวิตประจำวันจะไม่ถือว่าผู้เล่นหายไปนาน)
const HB = "(()=>{try{const ST=window.__MW.sys.state.ST;if(ST&&ST.has())return ST.set('nt',+window.__C210.srvNow())?1:-1;return 0}catch(e){return -2}})()";

// อ่านค่าดิบก่อนตัวช่วยแตะอะไร (ใช้พิสูจน์ที่มาของเวลา)
const clockRaw = A => ev(A, "(()=>{const v=HOOK.vc(),d=Object.getOwnPropertyDescriptor(v.MP,'off'),g=f=>{try{return +f()}catch(e){return null}},dev=Date.now();return {keys:Object.keys(v).sort(),off:v.MP.off,offT:typeof v.MP.offT,plain:!!d&&!d.get,srv:+v.srvNow(),hook:g(()=>HOOK.srvNow()),same:HOOK.srvNow===v.srvNow,dev,mwT:g(()=>window.__MW.sys.time.sNow()),stT:g(()=>window.__MW.sys.state.sNow())}})()", 'อ่านที่มาของเวลา');
const clock = A => ev(A, `(()=>{const C=${CK},n=+C.srvNow(),p=new Date(n+${TZ});return {srv:n,dev:Date.now(),off:+C.MP.off,rate:C.rate,srvOff:C.srvOff,sets:C.sets,th:{y:p.getUTCFullYear(),mo:p.getUTCMonth()+1,d:p.getUTCDate(),wd:p.getUTCDay(),h:p.getUTCHours(),mi:p.getUTCMinutes(),s:p.getUTCSeconds()}}})()`, 'อ่านนาฬิกา');
const holdBody = A => ev(A, `(()=>{const C=${CK};return ${HB}})()`, 'ประทับเวลาของร่างกาย');

// ตั้งค่าเลื่อนของเวลาเซิร์ฟเวอร์ (มิลลิวินาที เทียบเวลาเครื่อง) o.force ข้ามเพดาน o.body===false ไม่ประทับเวลาของร่างกาย
async function clockOffSet(A, off, o) {
  o = o || {}; off = Math.round(+off);
  if (!Number.isFinite(off)) throw new Error('ค่าเลื่อนเวลาไม่ใช่ตัวเลข');
  /* B267-18: กับเซิร์ฟเวอร์ไทยของชุดทดสอบ (กฎฐานข้อมูลจริง) ช่องเวลา t ของตำแหน่งและรายชื่อออนไลน์ต้องล้ำหน้าเวลาจริงไม่ถึง 1 ชั่วโมง และช้ากว่าไม่เกิน 48 ชั่วโมง เลื่อนเกินนั้นเกมจะส่งตำแหน่งไม่ได้ทั้งชุด แจ้งทันทีตรงที่เลื่อน ไม่ปล่อยให้ไปตกทีหลังแบบหาเหตุยาก */
  if (TH_ON && (off > TH_FWD || off < TH_BACK)) throw new Error('เลื่อนเวลาเซิร์ฟเวอร์ ' + (off / MIN).toFixed(1) + ' นาที เกินช่วงที่กฎฐานข้อมูลจริงรับ (ล้ำหน้าไม่ถึง 1 ชั่วโมง ช้ากว่าไม่เกิน 48 ชั่วโมง) ค่าเลื่อนสะสมทุกครั้งที่เลื่อน ชุดที่เลื่อนนาฬิกาให้รันโหมดเดิม ไม่ตั้ง IPO_TH (B267-18)');
  if (!o.force && Math.abs(off) > LIM) throw new Error('เลื่อนเวลาเซิร์ฟเวอร์เกินบวกลบ 23.5 ชั่วโมงจากเวลาเครื่องไม่ได้ (ขอ ' + (off / HR).toFixed(2) + ' ชั่วโมง) เกิน 1 วันตัวตรวจ ออนไลน์: นาฬิกาเครื่องต่างจากเซิร์ฟเวอร์ จะฟ้อง และช่องเวลาในเซฟจะเสีย');
  return ev(A, `(()=>{const C=${CK};C.base=${off};C.t0=Date.now();const body=${o.body === false ? '0' : HB};return {off:+C.MP.off,srv:+C.srvNow(),rate:C.rate,body}})()`, 'ตั้งเวลาเซิร์ฟเวอร์');
}
// ตั้งเวลาเซิร์ฟเวอร์เป็นเวลาเป้าหมาย (มิลลิวินาทีสากล)
async function clockSet(A, target, o) { const now = await ev(A, 'Date.now()', 'อ่านเวลาเครื่อง'); return clockOffSet(A, target - now, o) }
// เลื่อนจากค่าปัจจุบันอีก delta มิลลิวินาที
async function clockOff(A, delta, o) { const c = await clock(A); return clockOffSet(A, c.off + delta, o) }
// หาเวลาเป้าหมายของ ชั่วโมง:นาที[:วินาที] เวลาไทย ที่ใกล้เวลาเครื่องที่สุด wd: 'weekday' 'weekend' เลขวัน (0 อาทิตย์) หรืออาร์เรย์ของเลขวัน คืน null ถ้าไม่มีวันที่ตรงในช่วงที่เลื่อนได้
function thaiTarget(now, hm, o) {
  o = o || {}; const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(hm); if (!m) throw new Error('รูปเวลาไม่ถูก ใช้ ชั่วโมง:นาที เช่น 07:30');
  const add = (+m[1]) * HR + (+m[2]) * MIN + (+(m[3] || 0)) * 1000, mid = Math.floor((now + TZ) / DAY) * DAY - TZ;
  const okWd = wd => o.wd == null ? true : o.wd === 'weekday' ? (wd >= 1 && wd <= 5) : o.wd === 'weekend' ? (wd === 0 || wd === 6) : Array.isArray(o.wd) ? o.wd.includes(wd) : wd === o.wd;
  const c = [-1, 0, 1].map(d => mid + d * DAY + add).filter(t => okWd(new Date(t + TZ).getUTCDay()) && Math.abs(t - now) <= LIM).sort((a, b) => Math.abs(a - now) - Math.abs(b - now));
  return c.length ? c[0] : null;
}
async function clockThai(A, hm, o) {
  const now = await ev(A, 'Date.now()', 'อ่านเวลาเครื่อง'), t = thaiTarget(now, hm, o);
  if (t === null) throw new Error('ไม่มีวันที่ตรงเงื่อนไข ' + J(o || {}) + ' ของเวลา ' + hm + ' ในช่วงบวกลบ 23.5 ชั่วโมงจากเวลาเครื่อง');
  return clockOffSet(A, t - now, o);
}
// เร่งเวลาเซิร์ฟเวอร์ rate เท่า (1 = ปกติ) ต่อเนื่องจากเวลาปัจจุบัน คืนเวลาจริงที่เหลือก่อนชนเพดาน 1 วัน
const clockRate = (A, rate) => ev(A, `(()=>{const C=${CK},cur=+C.MP.off,r=${+rate};if(!(r>0)||!Number.isFinite(r))throw new Error('อัตราเร่งต้องเป็นจำนวนบวก');C.base=cur;C.t0=Date.now();C.rate=r;return {rate:r,off:cur,leftMs:r>1?Math.round((${DAY}-cur)/(r-1)):null}})()`, 'ตั้งอัตราเร่งเวลา');
// คืน MP.off เป็นช่องธรรมดาที่มีค่าล่าสุดจากเซิร์ฟเวอร์
const clockReal = A => ev(A, "(()=>{const C=window.__C210;if(!C)return 0;const v=C.srvOff;delete C.MP.off;C.MP.off=v;window.__C210=null;return 1})()", 'คืนนาฬิกาจริง');
// ลองเลื่อนเวลาเกินช่วงในคำสั่งเดียว เรียกตัวตรวจทั้งเกม แล้วคืนค่าเดิมทันที (ลูปเกมไม่ทันเห็น) ใช้พิสูจน์ว่าตัวกันของเกมมีจริง
const guardProbe = (A, off) => ev(A, `(()=>{const C=${CK},b=C.base,t=C.t0,r=C.rate;let o=[];C.rate=1;C.base=${Math.round(+off)};C.t0=Date.now();try{o=CHK.map(f=>{try{return f()}catch(e){return ['ERR '+e.message]}}).flat().map(String).filter(x=>/ออนไลน์|โลกปัจจุบัน/.test(x))}finally{C.base=b;C.t0=t;C.rate=r}try{window.__MW.G.forEach(q=>{q.bad=0})}catch(e){}return o})()`, 'ลองเลื่อนเวลาเกินช่วง');

// ---------- ข้อความที่พูด ----------
// จดจุดเริ่มฟังด้วยจำนวนรายการสะสม (ไม่ใช้นาฬิกา จึงใช้ได้ตอนเลื่อนเวลา และทนการตัดรายการเก่าของตัวดัก)
const HK = "(()=>{const h=a=>{if(!a.__h210){let n=a.length;const p=a.push;Object.defineProperty(a,'__h210',{value:()=>n});a.push=function(){n+=arguments.length;return p.apply(a,arguments)}}return a.__h210()};return {s:h(window.__SAYS),k:h(window.__SPK)}})()";
const mark = A => ev(A, HK, 'จดจุดเริ่มฟัง');
// say = ข้อความที่เกมสั่งพูด / ra rp = ข้อความที่ขึ้นในช่องที่ตัวอ่านหน้าจออ่านจริง / bad = ข้อความที่มีค่าเสียหรือคำต้องห้าม / lost = รายการบางส่วนหลังจุดที่จดถูกตัดทิ้งไปแล้ว
async function heard(A, m) {
  const r = await ev(A, `(()=>{const f=(a,m)=>{const tot=a.__h210?a.__h210():a.length,gone=tot-a.length;return [a.slice(Math.max(0,m-gone)),m<gone]};const s=f(window.__SAYS,${+m.s}),k=f(window.__SPK,${+m.k});return {say:s[0].map(x=>x[1]),spk:k[0].map(x=>[x[1],x[2]]),lost:s[1]||k[1]}})()`, 'อ่านข้อความที่พูด');
  r.ra = r.spk.filter(x => x[0] === 'A').map(x => x[1]); r.rp = r.spk.filter(x => x[0] === 'P').map(x => x[1]);
  r.all = r.say.concat(r.ra, r.rp); r.bad = badSpeech(r.all); return r;
}
async function hearDo(A, fn, wait) { const m = await mark(A); await fn(); await sleep(wait == null ? 450 : wait); return heard(A, m) }

// ---------- รอเงื่อนไข ----------
// cond: โค้ดในหน้าเกม (ข้อความ) หรือฟังก์ชันฝั่งชุดทดสอบ ค่าที่ถือว่าสำเร็จคือค่าจริง (อาร์เรย์ว่างถือว่าจริง ให้คืนจำนวนหรือค่าจริงเท็จ) คืน {ok,v,ms,why}
async function until(A, cond, o) {
  o = Object.assign({ ms: 5000, every: 200, msg: 'เงื่อนไข' }, o || {}); const t0 = Date.now(); let v = null, n = 0;
  for (;;) {
    try { v = typeof cond === 'function' ? await cond() : await A.ev(cond) } catch (e) { v = { __err: String(e && e.message || e) } }
    n++;
    if (v && !(typeof v === 'object' && v.__err !== undefined)) return { ok: true, v, ms: Date.now() - t0, n };
    if (Date.now() - t0 >= o.ms) return { ok: false, v, ms: Date.now() - t0, n, why: 'รอ "' + o.msg + '" เกิน ' + o.ms + ' มิลลิวินาที (ถาม ' + n + ' ครั้ง) ค่าสุดท้าย ' + String(J(v)).slice(0, 300) };
    await sleep(o.every);
  }
}

// ---------- เก็บสถานะทุกก้าว ----------
// แต่ละก้าว: ตั้งเวลาเซิร์ฟเวอร์เป็น t0 + i x stepMs แล้วรัน step (คำสั่ง) อ่าน read (นิพจน์) กวาดค่าเสีย แล้วเรียก inv(cur,prev,i,t,acc) ซึ่งคืนข้อความที่ผิด (ข้อความ อาร์เรย์ หรือว่าง)
// ในโค้ด step read inv ใช้ได้: M (window.__MW) i (เลขก้าว) t (เวลาเซิร์ฟเวอร์ของก้าว) W.acc (ที่สะสมค่าข้ามก้าว) ค่าที่ read คืนถูกคัดลอกก่อนเก็บ
// คืน {n,nb,bad:[{i,t,w}],first,last,trace,acc,ms,per,t0,t1} o.restore (ค่าเริ่มต้นจริง) คืนนาฬิกากลับที่เดิมหลังจบ
async function sample(A, o) {
  o = Object.assign({ n: 100, stepMs: 250, t0: null, step: '', read: 'null', inv: "()=>''", chunk: 5000, keep: 0, restore: true, cap: 20, nul: true, force: false, body: true }, o || {});
  const init = await ev(A, `(()=>{const C=${CK},now=Date.now(),t0=${o.t0 == null ? '+C.srvNow()' : Math.round(o.t0)},t1=t0+${o.n}*${o.stepMs},lim=${o.force ? 'Infinity' : DAY - MIN};
    if(Math.abs(t0-now)>lim||Math.abs(t1-now)>lim)return {err:'ช่วงเวลาจำลองออกนอกบวกลบ 24 ชั่วโมงจากเวลาเครื่อง',t0,t1,now};
    const fin=(v,p,d)=>{if(typeof v==='number')return Number.isFinite(v)?'':p+' ไม่ใช่จำนวนจำกัด';if(v===undefined)return p+' เป็น undefined';if(v===null)return ${o.nul ? "''" : "p+' เป็น null'"};if(typeof v==='string')return /undefined|NaN|\\[object/.test(v)?p+' ข้อความเสีย '+v.slice(0,60):'';if(typeof v==='object'){if(d>6)return '';for(const k of Object.keys(v)){const r=fin(v[k],p+'.'+k,d+1);if(r)return r}}return ''};
    window.__S210={i:0,t0,dt:${o.stepMs},prev:null,first:null,bad:[],nb:0,cap:${o.cap},keep:${o.keep},trace:[],ms:0,acc:{},fin,sv:{base:C.base,t0:C.t0,rate:C.rate}};C.rate=1;return {t0,t1}})()`, 'เริ่มเก็บสถานะ');
  if (init.err) throw new Error(init.err + ' ' + J(init));
  for (let done = 0; done < o.n;) {
    const cnt = Math.min(o.chunk, o.n - done);
    await ev(A, `(()=>{const C=window.__C210,W=window.__S210,M=window.__MW,inv=(${o.inv}),P=performance;const add=(i,t,w)=>{W.nb++;if(W.bad.length<W.cap)W.bad.push({i,t,w:String(w).slice(0,200)})};const a=P.now();
      for(let k=0;k<${cnt};k++){const i=W.i++,t=W.t0+i*W.dt,now=Date.now();C.base=t-now;C.t0=now;let cur;
        try{${o.step}}catch(e){add(i,t,'ก้าวจำลองพัง '+e.message);continue}
        try{cur=(${o.read})}catch(e){add(i,t,'อ่านสถานะพัง '+e.message);continue}
        const nf=W.fin(cur,'สถานะ',0);if(nf)add(i,t,nf);
        try{cur=cur===undefined?null:JSON.parse(JSON.stringify(cur))}catch(e){add(i,t,'สถานะคัดลอกไม่ได้ '+e.message);continue}
        let r;try{r=inv(cur,W.prev,i,t,W.acc)}catch(e){r='ตัวตรวจข้อคงที่พัง '+e.message}
        if(r&&r.length)(Array.isArray(r)?r:[r]).forEach(w=>add(i,t,w));
        if(i===0)W.first=cur;if(W.keep&&i%W.keep===0)W.trace.push(cur);W.prev=cur}
      W.ms+=P.now()-a;${o.body ? HB + ';' : ''}return W.i})()`, 'เก็บสถานะ');
    done += cnt;
  }
  return ev(A, `(()=>{const C=window.__C210,W=window.__S210;${o.restore ? 'C.base=W.sv.base;C.t0=W.sv.t0;' : ''}C.rate=W.sv.rate;${o.body ? HB + ';' : ''}
    const r={n:W.i,nb:W.nb,bad:W.bad,first:W.first,last:W.prev,trace:W.trace,acc:W.acc,ms:+W.ms.toFixed(2),per:+(W.ms/Math.max(1,W.i)).toFixed(4),t0:W.t0,t1:W.t0+W.i*W.dt};window.__S210=null;return r})()`, 'จบการเก็บสถานะ');
}

// ---------- ฉีดความผิดพลาด ----------
// ของของผู้เล่นที่ต้องไม่เปลี่ยนจากการฉีดและการซ่อม
const KEEP0 = "[S.x,S.y,S.gold,S.coin,(S.inv||[]).length,S.mw?[S.mw.cash,S.mw.bag,S.mw.visits]:null]";
// ฉีดแบบตรง: ฉีด ตรวจ ซ่อม ตรวจซ้ำ ในคำสั่งเดียว (ข้ามช่วงรอของกฎด้วยการตั้งเวลาเริ่มผิดเป็นอดีต แบบ r209/t_life.js หมวด ฎ)
// o: {inj โค้ดที่ฉีด, re นิพจน์ของข้อความที่ตัวตรวจต้องฟ้อง (ข้อความ เช่น '/.../'), keep, noFix (กฎไม่มีตัวซ่อม), undo โค้ดคืนค่า}
async function faultDirect(A, o) {
  o = Object.assign({ keep: KEEP0, undo: '', noFix: false }, o || {});
  const r = await ev(A, `(()=>{const M=window.__MW,re=${o.re},keep=()=>JSON.stringify(${o.keep});M.G.forEach(r=>{r.bad=0});
    const pre=M.chk().filter(x=>re.test(x)),k0=keep(),f0=M.fix,e0=M.err,n0=M.ticks,t0=Date.now();
    ${o.inj};
    const ids=M.run('all').map(r=>r.id);M.chk();M.G.forEach(r=>{if(r.bad)r.bad=1});
    const a=M.chk().filter(x=>re.test(x)),fx=[];(window.__R5FXH||[]).forEach(f=>{try{f(fx)}catch(e){fx.push(['ERR',String(e.message)])}});
    const b=M.chk().filter(x=>re.test(x));
    ${o.undo};
    const c=M.chk().filter(x=>re.test(x));M.busy=0;M.tick();
    return {pre,a,b,c,ids,fx:fx.map(x=>x[0]).filter(x=>/^mw206|ERR/.test(x)),same:keep()===k0,fixN:M.fix-f0,errN:M.err-e0,alive:M.ticks>n0,win:[t0,Date.now()]}})()`, 'ฉีดความผิดพลาด');
  const why = [];
  if (r.pre.length) why.push('ก่อนฉีดตัวตรวจฟ้องอยู่แล้ว');
  if (!r.a.length) why.push('ตัวตรวจไม่เห็นความผิดพลาดที่ฉีด');
  if (!o.noFix && r.b.length) why.push('ตัวซ่อมซ่อมไม่ได้');
  if (!o.noFix && !r.fx.some(x => /^mw206_/.test(x))) why.push('ไม่มีรายการซ่อมของโลกปัจจุบัน');
  if (r.c.length) why.push('หลังจบตัวตรวจยังฟ้อง');
  if (!r.same) why.push('ของของผู้เล่นเปลี่ยน');
  if (!r.alive) why.push('ลูปเกมไม่เดิน');
  if (r.fx.includes('ERR')) why.push('ตัวซ่อมพัง');
  r.ok = why.length === 0; r.why = why.join(' / '); return r;
}

// ---------- วัดเวลา ----------
// เวลาเฉลี่ยของตัวตรวจทุกข้อของระบบหนึ่งต่อหนึ่งรอบ (ไม่รวมกฎข้อมูลคงที่) และของตัวตรวจโลกปัจจุบันทั้งก้อน หน่วยมิลลิวินาที
const costChk = (A, sys, n) => ev(A, `(()=>{const M=window.__MW,P=performance,N=${n || 100},R=M.G.filter(r=>r.sys===${J(sys)}&&!r.s);let a=P.now();for(let i=0;i<N;i++)for(const r of R){try{r.ok()}catch(e){}}const one=(P.now()-a)/N;a=P.now();for(let i=0;i<N;i++)M.chk();const all=(P.now()-a)/N;return {sys:${J(sys)},rules:R.length,stat:M.G.filter(r=>r.sys===${J(sys)}&&r.s).length,chkMs:+one.toFixed(4),mwChkMs:+all.toFixed(4)}})()`, 'วัดเวลาตัวตรวจ');

// ---------- เตรียมผู้เล่น ----------
const setup = A => ev(A, "(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null}}catch(e){}try{document.getElementById('app').focus()}catch(e){}return 1})()", 'เตรียมผู้เล่น');
// ทางลัดไปโลกปัจจุบัน (ไม่ใช่แบบผู้เล่น ใช้เฉพาะชุดที่ไม่ได้ทดสอบการเดินทาง)
async function goMw(A) { await ev(A, '(window.__MW.sys.act.go(),1)', 'ไปโลกปัจจุบัน'); return until(A, 'window.__MW.inMw===true', { ms: 6000, msg: 'เข้าโลกปัจจุบัน' }) }

module.exports = Object.assign({}, base, { ev, DAY, HR, MIN, TZ, LIM, BAD, badSpeech, clockRaw, clock, holdBody, clockOffSet, clockSet, clockOff, thaiTarget, clockThai, clockRate, clockReal, guardProbe, mark, heard, hearDo, until, sample, KEEP0, faultDirect, costChk, setup, goMw });
