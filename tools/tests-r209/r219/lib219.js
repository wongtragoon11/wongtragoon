// ตัวช่วยของรอบ 219 (ทดสอบเท่านั้น): รับงานส่งของแบบใหม่ผ่านแอปไรเดอร์ในโทรศัพท์ สำหรับชุดทดสอบเดิมที่ต้องมีงานส่งของ
// (รอบ 219 ผู้บงการสั่งให้รับงานส่งของผ่านโทรศัพท์ ป้ายในร้านไม่แจกงานเองแล้ว เป็นจุดรับถุงของออเดอร์ที่กดรับไว้)
'use strict';
const { sleep } = require('../r201/lib');
const PH = 'window.__MW.sys.phone', JB = 'window.__MW.sys.job';
// เปิดรับงาน เร่งให้ออเดอร์เด้งทันที (ของจริงรอ 6 ถึง 15 วินาที) แล้วกดรับ คืนออเดอร์ที่รับ ผู้เล่นต้องไม่เปิดเมนูค้าง
async function acceptOrder(A) {
  await A.ev(`(()=>{const P=${PH},J=${JB};mode='play';mn=null;if(!P.O.on)P.online();P.O.next=0;J.J.nextOrd=0;return 1})()`);
  for (let i = 0; i < 40; i++) { if (await A.ev(`!!${PH}.O.off`)) break; await A.ev(`(${PH}.O.next=0,${JB}.J.nextOrd=0,1)`); await sleep(200) }
  const ok = await A.ev(`${PH}.accept()`); await sleep(200);
  return ok ? A.ev(`(()=>{const o=${PH}.accOrd();return o?{pay:o.pay,lab:o.lab,m:o.m}:null})()`) : null;
}
// ปิดรับงาน (บริษัทเรียกรถคืน ถ้าไม่ได้กำลังส่งของ)
const offline = A => A.ev(`(${PH}.offline(''),1)`);
module.exports = { acceptOrder, offline, PH, JB };
