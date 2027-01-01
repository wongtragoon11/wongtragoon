// รอบ 245: งานขับรถรับส่งผู้โดยสาร (แอปในโทรศัพท์ ใช้รถเช่า) และสมรรถภาพร่างกายไม่ลดตามเวลา
// ใช้: node tools/tests-r209/r245/t_dv245.js index.html   ผู้เล่น 1 คน เปิดเกมแบบเดียวกับที่ผู้เล่นเจอจริง (ช่องส่วนตัวปิด) กดปุ่มจริง H C Enter 3 Esc เลือกรายการในเมนูโทรศัพท์
// โครงคัดลอกจาก r244/t_br244.js ข้อที่เร่งเวลา (หมดเวลากดรับ ทิ้งผู้โดยสารเกิน 2 นาที) ตั้งเวลาของงานในหน่วยความจำแทนการรอจริง
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, key, hear, wait, pick, playMode, tp, setv, tx, rules, chk, badSay, sl, sleep } = require('../r218/lib218');
const PH = 'window.__MW.sys.phone', CR = 'window.__MW.sys.car', LF = 'window.__MW.sys.life';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r245/t_dv245.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['คนขับรอบสองสี่ห้า', 'r245a@test.x']]); const A = X[0];
  const ALL = []; const hearA = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  const hw = async (cond, ms) => { let ok = false; await hearA(async () => { ok = await wait(A, cond, ms) }, 300); return ok };
  const app = async () => { await playMode(A); await key(A, 'c', 450); return pick(A, /^แอปงานขับรถ/) };
  const dv = () => A.ev(`(()=>{const D=${PH}.DV,C=${CR}.C;return {on:D.on,off:!!D.off,ph:D.acc?D.acc.ph:'',n:D.n,got:D.got,fare:D.acc?D.acc.j.fare:(D.off?D.off.j.fare:0),cash:window.__MW.sys.state.ST.get('cash'),drv:!!C.on,eng:!!C.eng,v:C.v,x:S.x,y:S.y}})()`);
  const health = async () => { const r = await rules(A), c = await chk(A), e = await A.ev(`(window.__MW.E.phone|0)+(window.__MW.E.car|0)+(window.__MW.E.life|0)+(window.__MW.E.job|0)`); return { ok: r.bad.length === 0 && r.err === 0 && c.length === 0 && e === 0, r, c, e } };
  await tp(A, 300, 326); await sleep(500); await setv(A, 'cash', 60000); await tx(A, 'd.hun=900;d.thi=900;d.ene=900;d.crT=0;d.crE=0');
  // ---------- ก สมรรถภาพร่างกายไม่ลดตามเวลา ----------
  await tx(A, `d.fit=600;d.fitD=Math.max(1,${LF}.dayNo()-30)`); let y = await hearA(() => key(A, 'h', 500), 300);
  let r = await A.ev(`({f:${LF}.fitNow(),s:window.__MW.sys.state.ST.get('fit')})`);
  T('ก1 ไม่ออกกำลังกาย 30 วันในเกม สมรรถภาพยัง 60 จาก 100 เท่าเดิม กด H ได้ยินค่าเดิม', r.f === 600 && r.s === 600 && y.some(t => /สมรรถภาพ 60 /.test(t)), { r, y: y.slice(-2) });
  await tx(A, `d.fit=350;d.fitD=0`);
  // ---------- ข ยังไม่มีรถ ----------
  await app(); y = await hearA(() => pick(A, /^เปิดรับงาน/), 400); r = await dv();
  T('ข1 ไม่มีรถเช่า เปิดรับงานไม่ได้ เกมบอกให้เช่ารถก่อน', !r.on && y.some(t => /ต้องมีรถยนต์ก่อน/.test(t)), { r, y });
  // ---------- ค เช่ารถ ขึ้นนั่งที่คนขับ สตาร์ท เปิดรับงาน ----------
  await A.ev(`(${CR}.rent(0),1)`); await sleep(1200);
  const dc = await A.ev(`${CR}.doorCell()`); await A.ev(`(walk=false,posAllow(),S.x=${dc[0]},S.y=${dc[1]},posNote(),mode='play',mn=null,1)`); await sleep(400);
  await hearA(() => key(A, 'Enter', 1500), 300); await hearA(() => key(A, '3', 1200), 300); r = await dv();
  T('ค1 เดินไปที่ประตูรถเช่า กด Enter ขึ้นนั่งที่คนขับ กด 3 สตาร์ทเครื่อง', r.drv && r.eng, r);
  await A.ev(`(${PH}.DV.far=0,1)`); /* รอบ 380 (B380-07): ชุดนี้วัดงานในเมืองเดียวแบบชุด t_car246 ตั้งแต่มีเมืองหลวง งานสุ่มไปไกลได้ 5 แผนที่ รถถึงหลัง 200 วินาทีที่ชุดรอ งานข้ามเมืองวัดในชุด t_job374 กับ t_town368 */
  await app(); y = await hearA(() => pick(A, /^เปิดรับงาน/), 500); r = await dv();
  T('ค2 เปิดรับงานในแอปขับรถรับส่งผู้โดยสาร เกมบอกวิธีรับงาน', r.on === 1 && y.some(t => /เปิดรับงานขับรถแล้ว .*ได้งานรับส่งผู้โดยสาร/.test(t)), { r, y });
  await playMode(A); await key(A, 'c', 450); await pick(A, /^แอปไรเดอร์ส่งอาหาร/); y = await hearA(() => pick(A, /^เปิดรับงาน/), 400);
  r = await A.ev(`${PH}.O.on`);
  T('ค3 เปิดรับงานขับรถอยู่ เปิดแอปไรเดอร์ซ้อนไม่ได้ เกมบอกเหตุผล', !r && y.some(t => /^ปิดรับงานขับรถก่อน/.test(t)), { r, y });
  await playMode(A);
  // ---------- ง งานเด้ง กดรับ ----------
  await sl(A); let ok = await wait(A, `!!${PH}.DV.off`, 30000); const ring = await sl(A); y = ALL.slice(-6);
  r = await A.ev(`(()=>{const L=[];${PH}.ctx((t,f,id)=>L.push(id));return L})()`);
  y = await hearA(async () => { }, 200); const off = await A.ev(`${PH}.DV.off?${PH}.DV.off.j:null`);
  T('ง1 นั่งที่คนขับไม่นานงานเด้ง โทรศัพท์ดัง ข้อความบอกจุดรับ ที่หมาย ระยะทาง และค่าโดยสาร ปุ่มบนมือถือมีปุ่มรับงาน', ok && !!off && off.fare >= 40 && off.pl && off.dl && ring.some(s => /mwphring|mwphvib/.test(s)) && r.includes('mwdvok'), { ok, off, ring: ring.slice(0, 6), r });
  await playMode(A); await key(A, 'c', 450); y = await hearA(() => pick(A, /^มีงานขับรถรอกดรับ/), 500); r = await dv();
  T('ง2 กด C เลือกงานที่รอกดรับ รับงานแล้ว เกมบอกทางไปจุดรับ', r.ph === 'pick' && y.some(t => /^รับงานแล้ว จุดรับ/.test(t)), { r, y });
  // ---------- จ นำทางไปจุดรับ ผู้โดยสารขึ้นรถ ----------
  await sl(A); await playMode(A); await key(A, 'c', 450); y = await hearA(() => pick(A, /^นำทางไปจุดรับผู้โดยสารที่/), 800);
  const nav1 = y.some(t => /^ขับไป|อยู่ในระยะของ/.test(t));
  ok = await hw(`${PH}.DV.acc&&${PH}.DV.acc.ph==='ride'`, 200000); await sleep(1500); let snd = await sl(A); r = await dv();
  const DK = await A.ev(`${CR}.drOf(${CR}.C.t,'p')`); /* รอบ 248: เสียงประตูตามรุ่นรถเช่า (รถคันนี้คือรถเก๋งเล็ก) */
  T('จ1 เลือกนำทาง รถขับไปเอง จอดใกล้จุดรับ ผู้โดยสารเดินมาขึ้นรถ เสียงเปิดและปิดประตูรถดัง', nav1 && ok && r.ph === 'ride' && ALL.some(t => /ขึ้นรถแล้ว ไป/.test(t)) && DK[0] === 'r_mwcdeo_1' && snd.includes(DK[0]) && snd.includes(DK[1]), { nav1, ok, r, y: y.slice(0, 2), DK, snd: snd.filter(s => /lncd|mwcd|mwcs/.test(s)) });
  // ---------- ฉ นำทางไปส่ง จ่ายค่าโดยสาร ----------
  const c0 = r.cash, fare = r.fare; await playMode(A); await key(A, 'c', 450); y = await hearA(() => pick(A, /^นำทางไปส่งผู้โดยสารที่/), 800);
  ok = await hw(`!${PH}.DV.acc&&${PH}.DV.n===1`, 200000); await sleep(1500); snd = await sl(A); r = await dv();
  T('ฉ1 ไปส่งถึงที่หมาย ผู้โดยสารจ่ายเงินสดเท่าค่าโดยสารที่แจ้ง เงินเข้า ลงจากรถ แอปรองานถัดไป', ok && r.cash === c0 + fare && r.got === fare && r.on === 1 && ALL.some(t => /^ถึง.+ ได้ \d+ บาท/.test(t)) && snd.includes(DK[0]), { ok, r, c0, fare, y: y.slice(0, 2) });
  // ---------- ช ไม่กดรับ 3 งานติดกัน (เร่งเวลา) ----------
  await hearA(async () => { for (let i = 0; i < 3; i++) { await A.ev(`(${PH}.DV.next=0,1)`); await wait(A, `!!${PH}.DV.off`, 15000); await A.ev(`(${PH}.DV.off&&(${PH}.DV.off.exp=Date.now()-1),1)`); await sleep(1300) } }, 300);
  r = await dv();
  T('ช1 งานเด้งแล้วไม่กดรับ 3 งานติดกัน แอปปิดรับงานให้ เกมบอกเหตุผลและสรุปรายได้', !r.on && ALL.some(t => /ไม่ได้กดรับ 3 งานติดกัน/.test(t)) && ALL.some(t => /ปิดรับงานขับรถแล้ว ได้ 1 เที่ยว/.test(t)), r);
  // ---------- ซ ทิ้งผู้โดยสารไว้ในรถ (เร่งเวลา) ----------
  await app(); await pick(A, /^เปิดรับงาน/); await A.ev(`(${PH}.DV.next=0,1)`); await wait(A, `!!${PH}.DV.off`, 15000);
  await playMode(A); await key(A, 'c', 450); await pick(A, /^มีงานขับรถรอกดรับ/);
  await A.ev(`(()=>{const a=${PH}.DV.acc;if(a){a.j.p.x=S.x;a.j.p.y=S.y;const far=w=>Math.max(Math.abs(w.x-S.x),Math.abs(w.y-S.y));if(far(a.j.d)<80){const w=${PH}.dvPts(window.__MW.zid).filter(w=>far(w)>=80).sort((p,q)=>far(p)-far(q))[0];if(w){a.j.d.x=w.x;a.j.d.y=w.y}}}return 1})()`);/* ผู้โดยสารรอตรงที่รถจอด รอบ 380 (B380-07): ย้ายจุดรับมาที่รถแล้ว ที่หมายต้องยังห่างจุดรับไม่น้อยกว่า 80 ก้าวเหมือนที่เกมสุ่มเอง (DVMIN) ไม่อย่างนั้นรถที่จอดอยู่ใกล้ที่หมายส่งถึงทันที ข้อนี้จึงไม่มีผู้โดยสารให้ทิ้ง (ตก 2 จาก 10 เครื่อง) */
  ok = await hw(`${PH}.DV.acc&&${PH}.DV.acc.ph==='ride'`, 30000); const c1 = (await dv()).cash;
  await playMode(A); y = await hearA(() => key(A, 'Escape', 1500), 400); r = await dv();
  const warn = y.some(t => /^ยังส่งไม่ถึง กลับมานั่งที่คนขับใน 2 นาที$/.test(t));
  await hearA(async () => { await A.ev(`(${PH}.DV.out=Date.now()-121000,1)`); await sleep(1300) }, 300); r = await dv();
  T('ซ1 มีผู้โดยสารในรถ กด Esc ลงจากรถ เกมเตือนให้กลับภายใน 2 นาที เกินแล้วผู้โดยสารลงไป ไม่ได้เงิน', ok && !r.drv && warn && r.ph === '' && r.cash === c1 && ALL.some(t => /รอนานเกินไป/.test(t)), { ok, r, warn, y });
  const dc2 = await A.ev(`${CR}.doorCell()`); await A.ev(`(walk=false,posAllow(),S.x=${dc2[0]},S.y=${dc2[1]},posNote(),mode='play',mn=null,1)`); await sleep(300); await key(A, 'Enter', 1500);
  await app(); y = await hearA(() => pick(A, /^ปิดรับงาน/), 400); r = await dv();
  T('ซ2 ขึ้นรถอีกครั้ง ปิดรับงานได้ เกมบอกว่าปิดแล้ว', r.drv && !r.on && y.some(t => /ปิดรับงานขับรถแล้ว/.test(t)), { r, y });
  // ---------- ฌ รถที่รับงานไม่ได้ และตัวกัน ----------
  r = await A.ev(`(()=>{const C=${CR}.C,t0=C.t,P=${PH},o={};try{C.t=3;o.trk=P.dvPick();C.t=5;o.spt=P.dvPick();C.t=2;o.van=P.dvPick()}finally{C.t=t0}return o})()`);
  T('ฌ1 งานตามชนิดรถ รถบรรทุกได้งานขนของ ค่าขนส่ง 350 บาทขึ้นไป รถสปอร์ตได้งานส่งพัสดุ รถตู้ได้งานผู้โดยสารเป็นกลุ่ม ราคาต่อคัน 100 บาท', r.trk && r.trk.kd === 'cargo' && r.trk.fare >= 350 && !!r.trk.g && r.spt && r.spt.kd === 'parcel' && r.spt.fare >= 60 && r.van && r.van.kd === 'grp' && r.van.np >= 2 && r.van.fare >= 100, r);
  r = await A.ev(`(()=>{const P=${PH},N=typeof NEWS!=='undefined'&&Array.isArray(NEWS)?NEWS.find(n=>n&&n.gd==='r245'):null;return {self:P.selfT(),lself:${LF}.selfT(),n:!!N,ok:P.newsOk245(),b:N?N.b.length:0,g:!!(window.__GDX||[]).find(x=>x&&x[0]===P.TT245),st:P.dvSt()}})()`);
  T('ฌ2 ข้อทดสอบตัวเองของโทรศัพท์และชีวิตประจำวันผ่าน ข่าวรอบ 245 อยู่บนสุดของรอบก่อน มีคู่มือ สถานะงานถูกต้อง', r.self.length === 0 && r.lself.length === 0 && r.n && r.ok && r.b === 5 && r.g && r.st, r);
  // ---------- ญ งานขนของและส่งพัสดุ ทั้งเส้นทาง (ใส่งานที่จุดรับและที่หมายอยู่ตรงที่รถจอด เพื่อไม่ต้องเช่ารถบรรทุกใหม่) ----------
  const job = (kd, g, fare) => A.ev(`(()=>{const D=${PH}.DV;D.on=1;D.off=null;D.out=0;D.bd=0;D.n=0;D.got=0;D.acc={ph:'pick',by:Date.now()+300000,j:{id:900,kd:'${kd}',k:'x',pn:'คุณแอน',rn:'คุณบี',np:1,g:'${g}',p:{x:S.x,y:S.y,n:'จุดรับทดสอบ'},d:{x:S.x,y:S.y,n:'ที่หมายทดสอบ'},pl:'จุดรับทดสอบ',dl:'ที่หมายทดสอบ',m:300,fare:${fare}}};return 1})()`);
  let c2 = (await dv()).cash; await sl(A); 
  ok = false; await hearA(async () => { await job('cargo', 'ลังผลไม้ 40 ลัง', 380); ok = await wait(A, `!${PH}.DV.acc&&${PH}.DV.n===1`, 60000) }, 300); snd = await sl(A); r = await dv();
  const RK = await A.ev(`${CR}.drOf(3,'r')`), PK = await A.ev(`${CR}.drOf(2,'p')`); /* รอบ 248: รถบรรทุกมีประตูท้าย รถตู้ผู้โดยสารใช้ประตูสไลด์ */
  T('ญ1 รถบรรทุก งานขนของ จอดที่จุดรับ คนงานยกของขึ้นราว 20 วินาที ถึงที่หมายยกลงราว 15 วินาที ได้ค่าขนส่งเงินสดครบ มีเสียงยกลัง', ok && r.cash === c2 + 380 && ALL.some(t => /^ถึงจุดรับทดสอบแล้ว กำลังขนของขึ้น 20 วินาที$/.test(t)) && ALL.some(t => /บอกว่าได้รับ.+ครบแล้ว ได้ 380 บาท$/.test(t)) && snd.filter(x => /^r_mwcbx[ab]_1$/.test(x)).length >= 3 && Array.isArray(RK) && RK.join() === 'r_mwcrto_1,r_mwcrtc_1,mwrcrto,mwrcrtc' && Array.isArray(PK) && PK[0] === 'r_mwcsvo_1', { ok, r, c2, RK, PK, snd: snd.slice(0, 12) });
  c2 = r.cash; ok = false; await hearA(async () => { await job('parcel', 'ซองเอกสารด่วน', 60); ok = await wait(A, `!${PH}.DV.acc&&${PH}.DV.n===1`, 30000) }, 300); r = await dv();
  T('ญ2 รถสปอร์ต งานส่งพัสดุ เปิดฝาท้ายให้ผู้ส่งวางของ ผู้รับบอกว่าได้รับแล้ว ได้ค่าส่งเงินสดครบ', ok && r.cash === c2 + 60 && ALL.some(t => /บอกว่าฝาก.+ด้วย$/.test(t)) && ALL.some(t => /บอกว่าได้รับ.+ครบแล้ว ได้ 60 บาท$/.test(t)), { ok, r });
  await A.ev(`(${PH}.dvOff('ทดสอบ'),1)`);
  // ---------- จบ ----------
  await playMode(A); await sleep(2500); const hl = await health(), bs = badSay(ALL);
  T('จบ1 ตัวกันทุกข้อผ่าน ไม่มีข้อผิดพลาดของโทรศัพท์ รถ ชีวิตประจำวัน และงาน ไม่มีข้อความเสียที่ถูกอ่านออกไป', hl.ok && bs.length === 0 && ALL.every(t => !/undefined|NaN|ในเกม|ของจริง/.test(t)), { hl, bs: bs.slice(0, 4) });
  await H.close(); process.exit(done('รอบ 245 งานขับรถตามชนิดรถ 17 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
