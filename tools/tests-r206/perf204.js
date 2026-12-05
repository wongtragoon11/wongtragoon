// รอบ 204: วัดเวลาต่อรอบของตัวคิดอสูรเดินเตร่ (p95 ของ 100 รอบล่าสุด) ช่วงเปิดเกม เทียบไฟล์สองรุ่น (ทดสอบเท่านั้น) ใช้: node perf204.js ไฟล์ [วินาที]
const { Harness } = require('./ffb/harness');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const f = process.argv[2], secs = +(process.argv[3] || 60);
  const H = new Harness({ file: f }); await H.start();
  const A = await H.client('ทดสอบเวลา', 'perf204@test.x');
  const P = "(()=>{const M=window.__MAI;if(!M||!Array.isArray(M.lat))return null;const L=M.lat.filter(Number.isFinite).sort((x,y)=>x-y);const q=p=>L.length?Math.round(L[Math.min(L.length-1,Math.floor(L.length*p))]*100)/100:0;return[L.length,q(.5),q(.95),q(.99),M.cfg?M.cfg.slow:null]})()";
  const out = []; let mx = 0;
  for (let t = 0; t < secs; t += 3) { await sleep(3000); const v = await A.ev(P); out.push(v); if (v && v[0] >= 100 && v[2] > mx) mx = v[2] }
  const chk = await A.ev('CHK.map(f=>{try{return f()}catch(e){return ["ERR "+e.message]}}).flat()');
  const done = await A.ev('[window.__AUDIO.KN.done,window.__AUDIO.KQ.eager.length,window.__FT204?Object.keys(window.__FT204.lv).length:-1]');
  console.log(f.split('/').slice(-2).join('/'), 'p95สูงสุดเมื่อครบ100รอบ', mx, 'ชุด[n,p50,p95,p99,slow]ทุก3วิ', JSON.stringify(out.map(v => v && [v[0], v[1], v[2], v[4]])), 'CHK', JSON.stringify(chk).slice(0, 200), 'เสียง', JSON.stringify(done));
  await H.close();
})().catch(e => { console.error('CRASH', e); process.exit(1) });
