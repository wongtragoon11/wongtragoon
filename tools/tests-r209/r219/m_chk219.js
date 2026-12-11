// รอบ 219: วัดเวลาตัวตรวจเบื้องหลัง (CHK) หนึ่งรอบ เทียบไฟล์เดิมกับไฟล์ใหม่ สลับกันหลายครั้ง และแยกรายตัวตรวจ (เครื่องมือวัด ไม่ใช่ข้อทดสอบ)
// ใช้: node r219/m_chk219.js ไฟล์เดิม ไฟล์ใหม่
const { Harness } = require('../ffb/harness');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const M = `(()=>{const one=()=>{const t0=performance.now();for(let i=0;i<5;i++)CHK.forEach(g=>{try{g()}catch(e){}});return (performance.now()-t0)/5};one();const a=[];for(let i=0;i<7;i++)a.push(one());a.sort((x,y)=>x-y);
 const per=CHK.map((g,i)=>{const t0=performance.now();for(let k=0;k<10;k++){try{g()}catch(e){}}return [i,(performance.now()-t0)/10,String(g).slice(0,70).replace(/\\s+/g,' ')]}).sort((x,y)=>y[1]-x[1]).slice(0,6).map(x=>[x[0],Math.round(x[1]*10)/10,x[2]]);
 return {n:CHK.length,med:Math.round(a[3]*10)/10,min:Math.round(a[0]*10)/10,max:Math.round(a[6]*10)/10,per}})()`;
(async () => {
  for (let r = 0; r < 2; r++) for (const f of [process.argv[2], process.argv[3]]) {
    const H = new Harness({ file: f }); await H.start();
    const A = await H.client('ทดสอบวัด', 'm@test.x'); await sleep(6000);
    const v = await A.ev(M); console.log(f.split('/').pop(), JSON.stringify(v));
    await H.close();
  }
})().catch(e => { console.error('ERR', e.message); process.exit(1) });
