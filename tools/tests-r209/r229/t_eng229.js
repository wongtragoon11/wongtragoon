// รอบ 229: เจ้าของลงจากรถทิ้งเครื่องติดแล้วเดินไป เสียงเครื่องที่คนอื่นได้ยินอยู่ที่ตัวรถ ตามความยาวรถ ไม่ตามเจ้าของ (ผู้บงการสั่ง 13 ธ.ค. 2569 16:07)
// ใช้: node r229/t_eng229.js ไฟล์เกม   ผู้เล่น 2 คน ราว 1 นาที
const { T, done } = require('../r201/lib');
const { boot, key, tx, tp, ac, rules, chk, sleep, J } = require('../r218/lib218');
const CR = 'window.__MW.sys.car';
(async () => {
  const { H, X } = await boot(process.argv[2], [['เจ้าของรถ', 'e229a@test.x'], ['คนฟังรถ', 'e229b@test.x']]); const A = X[0], B = X[1];
  await tx(A, 'd.cash=30000;d.crT=0;d.crE=0'); await A.ev(`(${CR}.rent(3),1)`); await sleep(800);
  const car = await A.ev(`(()=>{const C=${CR}.C;posAllow();S.x=C.x-1;S.y=C.y;posNote();return [C.x,C.y]})()`);
  await key(A, 'Enter', 1500); await key(A, 'Digit3', 3800); await key(A, 'Escape', 1200);
  await tp(A, car[0] - 12000 - 6, car[1] - 40000 - 2); await tp(B, car[0] - 12000 + 2, car[1] - 40000 + 6);/* ลานคอนกรีตของร้านเช่ารถ เดินได้ทุกช่องรอบช่องรับรถ B ยืนข้างท้ายรถบรรทุก */ await ac(A); await sleep(4500);
  const L = await A.ev('window.__AC.slice()'), ca = await A.ev(`(()=>{const C=${CR}.C;return {on:C.on,eng:C.eng,x:C.x,y:C.y,sx:S.x,sy:S.y}})()`);
  T('ก1 ลงจากรถบรรทุกทิ้งเครื่องติดแล้วเดินห่าง 9 ก้าว เครื่องยังส่งเสียงให้คนรอบตัวต่อ ไม่ส่งรหัสเครื่องดับ (crx)', ca.on === 0 && ca.eng === 1 && L.some(c => /^cr3\d$/.test(c)) && !L.includes('crx'), { ca, L });
  const r = await B.ev(`(()=>{const C9=${CR},o=[];C9.RV.forEach((v,k)=>{const p=C9.rxPos(v,k),q=HOOK.spAt(k.x,k.y,v.T.rx);o.push({car:p?Math.round(p.g*100)/100:0,own:q?Math.round(q.g*100)/100:0,ox:k.x,oy:k.y})});return {o,sx:S.x,sy:S.y}})()`);
  T('ก2 คนยืนข้างท้ายรถได้ยินเสียงเครื่องดังจากตัวรถ (ดังกว่าถ้าเสียงอยู่ที่เจ้าของซึ่งเดินห่างไปแล้ว)', r.o.length === 1 && r.o[0].car > 0.05 && r.o[0].car > r.o[0].own, r);
  const ru = await rules(A), rb = await rules(B), ce = (await chk(A)).concat(await chk(B));
  T('ก3 กฎในทะเบียนผ่านทุกข้อทั้งสองเครื่อง ไม่มีข้อผิดพลาดในคอนโซล', ru.bad.length === 0 && rb.bad.length === 0 && ce.length === 0, { a: ru.bad, b: rb.bad, ce: ce.slice(0, 3) });
  await H.close(); done('r229_eng');
})().catch(e => { console.error(e); process.exit(1) });
