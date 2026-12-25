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
  const c = await chk(A); let bad = 0;
  // รอบ 323 (B323-08): วินาทีที่ชั่วโมงในเกมเปลี่ยน (ทุก 150 วินาที) ระบบยังไม่ทันจัดของตามชั่วโมงใหม่ ตัวกันทุกข้อต้องไม่ฟ้องเท็จในเสี้ยววินาทีนั้น เดิมชุดไหนถามตัวกันพอดีก็ตกแบบสุ่ม
  for (const k of [12, 6, 18]) { await sleep(900); const o = await A.ev(`(()=>{const M=window.__MW,T=M.sys.time,o=T.parts,h0=o().h,h=(h0+${k})%24,b=new Set(M.run('all').map(r=>r.id)),t0=Date.now();M.sys.citizen.sync();T.parts=t=>Object.assign({},o(t),{h});let L=[];try{L=M.run('all').filter(r=>!b.has(r.id)).map(r=>r.id+' '+r.w)}finally{T.parts=o}return {h0,h,L,ms:Date.now()-t0}})()`);
    if (!o || !Array.isArray(o.L)) { bad++; console.log('ตก ถามตัวกันตอนชั่วโมงเปลี่ยนไม่ได้ ' + JSON.stringify(o).slice(0, 300)) } else o.L.forEach(t => { bad++; console.log('ตก ตัวกันฟ้องเท็จตอนชั่วโมงในเกมเปลี่ยนจาก ' + o.h0 + ' เป็น ' + o.h + ' (ใช้ ' + o.ms + ' มิลลิวินาที) ' + t.slice(0, 260)) }) }
  Object.keys(r.self).forEach(n => r.self[n].forEach(t => { bad++; console.log('ตก ข้อทดสอบตัวเอง ' + n + ' :: ' + t.slice(0, 420)) }));
  Object.keys(r.all).forEach(n => { bad++; console.log('ตก ข้อความที่ประกาศ ' + n + ' :: ' + r.all[n].join(' | ').slice(0, 420)) });
  r.g.forEach(t => { bad++; console.log('ตก ตัวกัน ' + t.slice(0, 300)) }); c.forEach(t => { bad++; console.log('ตก CHK ' + String(t).slice(0, 300)) });
  if (Object.keys(r.e).length) { bad++; console.log('ผิดพลาดสะสม', JSON.stringify(r.e), String(r.last).slice(0, 300)) }
  console.log('== ส่องข้อทดสอบตัวเองทุกระบบ ' + (bad ? 'ไม่ผ่าน ' + bad + ' เรื่อง' : 'ผ่านทั้งหมด')); try { await H.close() } catch (e) { } process.exit(bad ? 1 : 0);
})().catch(e => { console.log('พัง', e && e.stack || e); process.exit(3) });
