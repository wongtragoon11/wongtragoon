// เครื่องมือวัดของรอบ 267 (ไม่อยู่ในด่าน ไม่ถูกโหลดโดยตัวเกม): เปิดเกมจริง 1 เครื่องต่อกับเซิร์ฟเวอร์ไทยตัวจริง กดปุ่มเดินจริง แล้วนับไบต์ที่เกมเขียนขึ้นเซิร์ฟเวอร์แยกตามช่องข้อมูล และไบต์รวมขาเข้าขาออกของเซิร์ฟเวอร์
// ใช้: STEPS=900 node --no-warnings tools/tests-r209/r267/probe_save267.js index.html   (STEPS = จำนวนครั้งที่กดปุ่มเดิน ครั้งละ 0.19 วินาที)
// ผลรอบ 267 (22 ธ.ค. 2569 ตัวละครใหม่ เดินคนเดียว 182 วินาที): เซฟ 6 ครั้ง ครั้งละราว 4,468 ไบต์ ขาเข้าเซิร์ฟเวอร์รวม 69,929 ไบต์ ขาออก 9,017 ไบต์ ไม่มีการโหลดเซฟเดิมหรือส่งเซฟย้อนกลับ (same 6)
process.env.IPO_PRIV='1';process.env.IPO_TH='1';
const LIB=require('../r201/lib'),{mk,wrap,sleep}=LIB;
(async()=>{const H=await mk(process.argv[2],{});const W=[];
 const ow=H.th.engine.onWrite;H.th.engine.onWrite=ops=>{try{ow&&ow(ops)}catch(e){}const t=Date.now();for(const op of ops){const top=op.p[0];W.push([t,top,op.p.join('/').slice(0,60),JSON.stringify(op.v===undefined?null:op.v).length])}};
 const A=wrap(await H.client('วัดเซฟ','ps1@test.x',{}));await sleep(4000);
 const s0=H.th.status();const t0=Date.now();W.length=0;
 await A.ev("(mode='play',mn=null,1)");
 const NS=+(process.env.STEPS||300);for(let i=0;i<NS;i++){await A.page.keyboard.press(i%2?'ArrowRight':'ArrowLeft');await sleep(190)}
 const dt=(Date.now()-t0)/1000,s1=H.th.status();
 const by={};for(const w of W){const k=w[1];by[k]=by[k]||{n:0,b:0};by[k].n++;by[k].b+=w[3]}
 console.log('วินาที',dt.toFixed(0));for(const k in by)console.log(k,'เขียน',by[k].n,'ครั้ง',by[k].b,'ไบต์ เฉลี่ย',Math.round(by[k].b/by[k].n));
 console.log('saves ops',W.filter(w=>w[1]==='saves').map(w=>((w[0]-t0)/1000).toFixed(1)+'s '+w[2]+' '+w[3]).join(' | '));
 console.log('ขาเข้าเซิร์ฟเวอร์',s1.bIn-s0.bIn,'ไบต์ ขาออก',s1.bOut-s0.bOut,'ไบต์ same',s1.same-s0.same,'reads',s1.reads-s0.reads,'ต่อวินาที เข้า',Math.round((s1.bIn-s0.bIn)/dt),'ออก',Math.round((s1.bOut-s0.bOut)/dt));
 await H.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
