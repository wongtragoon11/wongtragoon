// รอบ 290 (B290-13): ตัวตรวจลำดับช่องเสียงรถ au_vpri ฟ้องเท็จในชั่วโมงเร่งด่วน (ด่านเต็ม 24 ธ.ค. 2569 20:47 t_foot264 ข้อ ค1 และเคยเห็นในรอบ 261 กับ 267)
// วัดจริงชั่วโมงเร่งด่วน 17:30 ถึง 18:30 ของเกม: รถที่เพิ่งเริ่มต้องการเสียงรอช่องหนึ่งรอบลูปเสียง 0.25 วินาทีทุกครั้ง ตัวตรวจมาดูทุก 4 วินาที เจอช่วงนั้นสองครั้งติดกันแม้คนละคันก็ฟ้อง
// เดินเวลาและลูปเสียงเองในคำสั่งเดียว ผลจึงไม่ขึ้นกับความเร็วเครื่องและนาทีที่รัน (แบบเดียวกับข้อ จ0 ของ r265/t_car265.js)
// ใช้: node tools/tests-r209/r290/t_vpri290.js index.html   ตั้งค่าช่องส่วนตัวแบบผู้เล่นจริงเอง (IPO_PRIV=1)
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0] + ' ' + JSON.stringify(i)); return LIB.T(n, c, i) };
const { boot, playMode, rules, chk, wait, sleep, J } = require('../r218/lib218');
const ROAM = /อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r290/t_vpri290.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ช่องเสียงรถสองเก้าศูนย์', 'r290v@test.x']]); const [A] = X; await playMode(A);
  // ไฟล์เสียงที่ใช้ต้องถอดรหัสเสร็จก่อน (ตัวจัดช่องข้ามรถที่ไฟล์ยังไม่พร้อม)
  const FN = ['r_mwtmid_1', 1, 2, 3, 4, 5, 6, 7].map(n => typeof n === 'number' ? 'r_mwcar_' + n : n); await A.ev(`(${J(FN)}.forEach(n=>HOOK.eng2.want(n)),1)`); const rdy = await wait(A, `${J(FN)}.every(n=>!!HOOK.eng2.buf(n))`, 30000);
  const o = await A.ev(`(()=>{const M=window.__MW,AU=M.sys.audio,T=M.sys.traffic,G=M.G.find(r=>r.id==='au_vpri'),D=Date.now,b0=D(),near=T.near,out={};let off=0,car=null,idle=6,far=0,ny=33,bike=null;const vo9=id=>AU.veh().some(v=>v.id===id&&v.k!=='eng');
    const lp=()=>{off+=300;AU.vehTick(Date.now())},R=()=>M.run('chk').some(r=>r.id==='au_vpri')?1:0,has=id=>AU.veh().some(v=>v.id===id),n=()=>AU.veh().filter(v=>v.k!=='eng').length;Date.now=()=>b0+off;
    const q=(id,dx,dy,o)=>Object.assign({id,t:'moto',snd:'moto',big:'',x:S.x+dx,y:S.y+dy,hx:1,hy:0,v:0,a:0,st:'stopped',ls:0,gp:0,mv:9e5,d:Math.hypot(dx,dy)},o||{}),go=id=>q(id,-12,3,{t:'car',snd:'car',v:9,st:'go'});
    T.near=()=>{const L=[];for(let i=0;i<idle;i++)L.push(q('zzm29'+i,-14+i*5,ny));if(far)L.push(q('zzfar',2,33));if(car)L.push(go(car));if(bike)L.push(q(bike,-12,3,{v:9,st:'go'}));return L};
    try{off=1000;for(let i=0;i<3;i++)lp();out.full=n();off+=3000;G.bad=0;
      out.g0=G.ok();car='zz9011';out.a1=R();lp();lp();out.got=has('zz9011');car=null;lp();lp();out.full2=n();off+=3400;car='zz9022';out.a2=R();lp();lp();out.got2=has('zz9022');car=null;lp();lp();
      off+=4000;out.a3=R();out.full3=n();car='zz9033';out.b0=R();AU.VV.lp+=3;off+=4000;out.b1=R();off+=4000;out.b2=R();G.fix();out.left=n();out.b3=R();lp();lp();out.got3=has('zz9033')||out.left<6;out.b4=R();
      /* ห้าคันจอดมานาน อีกคันที่ไกลที่สุดเพิ่งได้ช่อง แล้วมีมอเตอร์ไซค์วิ่งเข้ามา นับรอบลูปเสียงกว่าจะได้ช่อง (B293-06) รถเก๋งใช้ช่องเสียงเครื่องแยกต่างหาก จึงไม่ใช้ทดสอบข้อนี้ */car=null;AU.vehStopAll(.1);idle=5;ny=23;for(let i=0;i<3;i++)lp();off+=3000;far=1;lp();out.c1=[n(),has('zzfar')];bike='zzm9044';out.c2=0;for(let i=1;i<8&&!out.c2;i++){lp();if(vo9('zzm9044'))out.c2=i}out.c3=has('zzfar');far=0;bike=null}
    catch(e){out.err=String(e&&e.stack||e).slice(0,300)}finally{Date.now=D;T.near=near;AU.VV.T=0;M.G.forEach(r=>{r.bad=0})}return out})()`);
  T('ก1 ช่องเสียงเต็มด้วยรถจอดเดินเบา 6 คัน รถที่วิ่งเข้ามาได้ช่องในลูปเสียงรอบถัดไป', rdy && !o.err && o.full === 6 && o.got === true && o.full2 === 6 && o.got2 === true, o);
  T('ก2 รถคนละคันเพิ่งเริ่มต้องการเสียงตรงจังหวะตรวจสองครั้งติดกัน ตัวตรวจไม่ฟ้อง (เดิมฟ้อง)', !o.err && o.g0 === true && o.a1 === 0 && o.a2 === 0 && o.a3 === 0, o);
  T('ก4 เสียงเดินเบาที่ไกลที่สุดเพิ่งเริ่ม รถที่วิ่งเข้ามายังได้ช่องในลูปเสียงรอบถัดไป (เดิมรอ 4 รอบ)', !o.err && J(o.c1) === J([6, true]) && o.c2 === 1 && o.c3 === true, o);
  T('ก3 รถคันเดิมไม่ได้ช่องหลังลูปเสียงเดินไปแล้ว ยังฟ้อง ตัวซ่อมคืนช่องให้ แล้วเงียบ', !o.err && o.b2 === 1 && o.left === 5 && o.b3 === 0 && o.got3 === true && o.b4 === 0, o);
  await sleep(6000); const r = await rules(A), c = (await chk(A)).filter(t => !ROAM.test(String(t))), er = (A.errors || []).filter(e => !/404|Failed to load|ถอดรหัสเสียงค้างไว้มากเกินไป/.test(String(e)) && !ROAM.test(String(e)));
  T('ข1 ตัวตรวจว่าง ไม่มีข้อผิดพลาดในคอนโซล', r.bad.length === 0 && r.err === 0 && c.length === 0 && er.length === 0, { bad: r.bad, err: r.err, c, er: er.slice(0, 4) });
  await H.close(); process.exit(done('รอบ 290 ตัวตรวจลำดับช่องเสียงรถ 5 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
