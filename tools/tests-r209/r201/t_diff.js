// รอบ 201 ถึง 202: เทียบพฤติกรรมในโลกเดิมระหว่างไฟล์รุ่นก่อนกับไฟล์รุ่นใหม่ (ข่าวของรอบ 201 เป็นต้นไปไม่นับ รอบ 206: เขต จุด ปุ่ม และเมนูโทรศัพท์ของโลกปัจจุบันไม่นับ) (เขตปลอดภัย การเหาะ การใช้วิชา จำนวนข้อมูล และตัวตรวจ) (ทดสอบเท่านั้น)
const { Harness } = require('../ffb/harness');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PROBE = `(()=>{const out={};
 const pts=[];Z.forEach(z=>{if(z.rj||z.mw)return;const r=z.r;[[.5,.5],[.1,.1],[.9,.9],[.02,.5],[.5,.98]].forEach(f=>pts.push([Math.floor(r[0]+(r[2]-r[0])*f[0]),Math.floor(r[1]+(r[3]-r[1])*f[1])]))});
 out.safe=pts.map(p=>safeAt9(p[0],p[1])?1:0).join('');out.n=pts.length;
 const s0=S.step,k0=S.known,b0=S.boat,f0=S.fl;const fly=[];[0,5,9,10,15,19,20,30].forEach(st=>{S.step=st;S.known=['fly'];fly.push(canFly()?1:0);S.known=[];fly.push(canFly()?1:0)});S.step=s0;S.known=k0;S.boat=b0;S.fl=f0;out.fly=fly.join('');
 out.cnt=[Z.filter(z=>!z.rj&&!z.mw).length,Object.keys(I).length,Object.keys(SK).length,Object.keys(MD).length,W.filter(w=>!w.rj200&&!w.mw).length,Object.keys(KEYS).filter(k=>k!=='S+Equal').length,MAIN.filter(m=>m[1]!=='S+Equal').length,NEWS.filter(n=>!/^r2(0[1-9]|[1-9][0-9])[a-z]?$/.test(String(n.gd||''))).length/* รอบ 208: ข่าวของรอบ 201 เป็นต้นไปไม่นับ (เดิมไล่ชื่อทีละรอบ ต้องแก้ทุกรอบ) รอบ 222: รวมข่าวที่แบ่งตอนแบบ r222b */,R.length];
 out.keys=Object.keys(KEYS).filter(k=>k!=='S+Equal').map(k=>k+'='+KEYS[k]).join(',');out.sav=Object.keys(S).filter(k=>k!=='rj200').sort().join(',');
 return out})()`;
const ACT = `(()=>{const o={};S.step=25;S.qi=mqi();S.hp=mhp();o.z=(zoneAt(S.x,S.y)||{}).id;A.fly();o.up=!!S.fl;A.fly();o.down=!S.fl;
 S.slots[0]=(S.known&&S.known.find(k=>SK[k]&&!SK[k].passive))||'qpalm';if(!S.known.includes(S.slots[0]))S.known.push(S.slots[0]);const n0=window.__SAYS.length;let r;try{r=useSlot(0)}catch(e){r='ERR '+e.message}o.use=typeof r;o.said=window.__SAYS.slice(n0).map(x=>x[1]).join(' | ').slice(0,200);return o})()`;
(async () => {
  const out = [];
  for (const f of [process.argv[2], process.argv[3]]) {
    const H = new Harness({ file: f }); await H.start();
    const A = await H.client('ทดสอบเทียบ', 'd@test.x'); await sleep(1500);
    const p = await A.ev(PROBE), a = await A.ev(ACT); await sleep(5000);
    const t = await A.ev("(()=>{const t0=performance.now();for(let i=0;i<5;i++)CHK.forEach(g=>{try{g()}catch(e){}});return Math.round((performance.now()-t0)/5)})()");
    const chk = await A.ev('CHK.map(f=>{try{return f()}catch(e){return ["ERR "+e.message]}}).flat()');
    // รอบ 204: ช่องในเซฟบางช่อง (arena bq cq7 shpm fo100) ถูกสร้างตอนตัวตรวจเบื้องหลังรอบแรกทำงาน (ทุก 4 วินาที) เดิมเก็บรายชื่อช่องที่ 1.5 วินาทีหลังเข้าเกม ผลจึงขึ้นกับว่ารอบแรกทำงานแล้วหรือยัง ตอนนี้เก็บหลังรอ 5 วินาทีและหลังรันตัวตรวจครบทุกตัวแล้ว
    p.sav = await A.ev("Object.keys(S).filter(k=>k!=='rj200').sort().join(',')");
    out.push({ p, a, t, chk, errs: A.errors.filter(e => !/404/.test(e)).length, warns: A.warns.length }); await H.close();
  }
  const same = out[0].p.safe === out[1].p.safe && out[0].p.fly === out[1].p.fly && JSON.stringify(out[0].a) === JSON.stringify(out[1].a) && JSON.stringify(out[0].p.cnt) === JSON.stringify(out[1].p.cnt) && out[0].p.keys === out[1].p.keys && out[0].p.sav === out[1].p.sav;
  console.log('จุดตรวจเขตปลอดภัย', out[0].p.n, out[1].p.n, 'ตรงกัน', out[0].p.safe === out[1].p.safe, '| canFly', out[0].p.fly, out[1].p.fly);
  console.log('จำนวน เขต ไอเทม วิชา อสูร จุด ปุ่ม เมนูโทรศัพท์ ข่าว ขั้นพลัง', JSON.stringify(out[0].p.cnt), JSON.stringify(out[1].p.cnt), 'ปุ่มตรงกัน', out[0].p.keys === out[1].p.keys, 'ช่องในเซฟตรงกัน', out[0].p.sav === out[1].p.sav);
  console.log('เดิม', JSON.stringify(out[0].a)); console.log('ใหม่', JSON.stringify(out[1].a)); console.log('errors', out[0].errs, out[1].errs, 'warns', out[0].warns, out[1].warns, 'CHK', JSON.stringify(out[0].chk), JSON.stringify(out[1].chk), 'เวลา CHK หนึ่งรอบ ms', out[0].t, out[1].t);
  console.log(same ? 'ผ่าน: พฤติกรรมในโลกเดิมเหมือนเดิม' : 'ไม่ผ่าน: พฤติกรรมต่างจากเดิม'); process.exit(same ? 0 : 1);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
