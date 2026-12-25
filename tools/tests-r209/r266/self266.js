// รอบ 266 ตัวส่องเร็ว (ราว 1 นาที): เปิดเกมแบบผู้เล่นจริง แล้วเรียกข้อทดสอบตัวเองของทุกระบบในโลกปัจจุบัน ตัวกันทุกข้อ และข้อความทั้งหมดที่ระบบประกาศไว้
// ใช้: node tools/tests-r209/r266/self266.js index.html   ใช้หลังแก้ข้อความหรือตัวเลขในหลายระบบพร้อมกัน ก่อนรันชุดทดสอบยาว
process.env.IPO_PRIV = '1';
const { boot, chk, sleep, L } = require('../r218/lib218');
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r266/self266.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ผู้ส่องระบบ', 'r266s@test.x']]); const A = X[0]; await sleep(2500);
  const r = await A.ev(`(()=>{const o={self:{},all:{},g:[],e:{},long:[]};const S9=window.__MW.sys;Object.keys(S9).forEach(n=>{const s=S9[n];
    if(typeof s.selfT==='function'){try{const F=s.selfT();if(F&&F.length)o.self[n]=F.map(String)}catch(e){o.self[n]=['พัง '+(e&&e.message)]}}
    if(typeof s.ALLT==='function'){try{const L=s.ALLT();if(!Array.isArray(L))o.all[n]=['ไม่ใช่รายการ'];else{const b=L.map((t,i)=>typeof t!=='string'?i+':'+typeof t+(Array.isArray(t)?' รายการ '+String(t[0]).slice(0,40):''):!t.trim()?i+':ว่าง':/undefined|NaN|\\[object/.test(t)?i+':'+t.slice(0,80):'').filter(Boolean);if(b.length)o.all[n]=b.slice(0,8)}}catch(e){o.all[n]=['พัง '+(e&&e.message)]}}});
    window.__MW.run('all').forEach(q=>o.g.push(q.id+' '+q.w));Object.keys(window.__MW.E).forEach(k=>{if(window.__MW.E[k])o.e[k]=window.__MW.E[k]});o.last=window.__MW.last||'';o.er=(window.__MW.log||[]).slice(-6);return o})()`);
  // รอบ 322 (B322-09): ตัวกันนับว่าฟ้องเมื่อเป็นเท็จนานเกินช่วงผ่อนของมันเอง (g) แบบเดียวกับที่เกมใช้ ชั่วโมงในโลกปัจจุบันยาว 150 วินาทีจริง คนในย่านเข้าออกตามชั่วโมง ตัววางคนเดินวินาทีละครั้ง ถามตรงเส้นชั่วโมงพอดีจึงเป็นเท็จได้ชั่วครู่
  if (r.g.length) { const ms = await A.ev(`Math.max(0,...window.__MW.run('all').map(q=>+((window.__MW.G.find(x=>x.id===q.id)||{}).g)||0))`); await sleep((+ms || 2500) + 500); const g2 = await A.ev("window.__MW.run('all').map(q=>q.id+' '+q.w)"); const gone = r.g.filter(t => !g2.includes(t)); gone.forEach(t => console.log('วัดได้ ตัวกันเป็นเท็จชั่วครู่แล้วหายเองในช่วงผ่อน ' + t.slice(0, 120))); r.g = r.g.filter(t => g2.includes(t)); }
  const c = await chk(A); let bad = 0;
  Object.keys(r.self).forEach(n => r.self[n].forEach(t => { bad++; console.log('ตก ข้อทดสอบตัวเอง ' + n + ' :: ' + t.slice(0, 420)) }));
  Object.keys(r.all).forEach(n => { bad++; console.log('ตก ข้อความที่ประกาศ ' + n + ' :: ' + r.all[n].join(' | ').slice(0, 420)) });
  r.g.forEach(t => { bad++; console.log('ตก ตัวกัน ' + t.slice(0, 300)) }); c.forEach(t => { bad++; console.log('ตก CHK ' + String(t).slice(0, 300)) });
  if (Object.keys(r.e).length) { bad++; console.log('ผิดพลาดสะสม', JSON.stringify(r.e), String(r.last).slice(0, 300)) }
  console.log('== ส่องข้อทดสอบตัวเองทุกระบบ ' + (bad ? 'ไม่ผ่าน ' + bad + ' เรื่อง' : 'ผ่านทั้งหมด')); try { await H.close() } catch (e) { } process.exit(bad ? 1 : 0);
})().catch(e => { console.log('พัง', e && e.stack || e); process.exit(3) });
