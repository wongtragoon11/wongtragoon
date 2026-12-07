// รถเลี้ยวเข้าต้องรอคนที่ยืนในทางเลี้ยวหรือต้นช่องทาง (ไฟล์เกมปกติ ใช้ช่องสาธารณะ)
const path='/home/claude/wongtragoon/tools/tests-r209/';
const { mk, wrap, sleep } = require(path+'r201/lib');
(async()=>{
  const H=await mk(process.argv[2],{});
  const G=wrap(await H.client('รถเลี้ยวรอคน','turn210@test.x',{}));
  await G.ev("(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null}}catch(e){}return 1})()");await G.focus();
  for(let i=0;i<80&&!(await G.ev('window.__AUDIO.KN.done'));i++)await sleep(250);
  await G.ev(`(()=>{const M=HOOK.vc().MP;const want=Date.UTC(2026,11,7,4,0);M.off=(M.off||0)+(want-HOOK.vc().srvNow());return 1})()`);
  await G.ev("(window.__MW.sys.act.go(),1)");await sleep(1500);
  const tp=async(l,t)=>G.ev(`(()=>{posAllow();S.x=12000+${l};S.y=40000+${t};S.f=0;posNote();return 1})()`);
  const car=async id=>G.ev(`(()=>{const T=window.__MW.sys.traffic;const u=T.V.find(u=>u.id==='${id}');return u?[u.ln,+u.s.toFixed(1),+u.v.toFixed(1),u.j,u.why,u.pm||0]:null})()`);
  // ก) ยืนในทางเลี้ยวหน้าประตู (296,290) รถกลับบ้านเลี้ยวจาก mE0 เข้า vN ต้องรอ
  await tp(296,290);await sleep(600);
  const hk=await G.ev(`(()=>{const T=window.__MW.sys.traffic;return T.HOMES.findIndex(h=>h.soi===4&&h.side==='e')})()`);
  const id1=await G.ev(`(()=>{const T=window.__MW.sys.traffic;const u=T.add('car','mE0',380,8,{home:${hk},id:'tin1'});return u?u.id:''})()`);
  let mx=null;for(let i=0;i<24;i++){await sleep(500);const r=await car(id1);if(i%6===0)console.log('ก รถเลี้ยวเข้า ขณะยืนในทางเลี้ยว',JSON.stringify(r));if(r&&r[0]!=='mE0')mx=r}
  console.log('ก ผล: ระหว่างยืนอยู่ รถเลี้ยวเข้าไปแล้วหรือไม่',mx?'เลี้ยวแล้ว (ผิด) '+JSON.stringify(mx):'ยังรอ (ถูก)');
  await tp(290,284);let tr=null;for(let i=0;i<20;i++){await sleep(500);const r=await car(id1);if(r&&r[0]!=='mE0'){tr=r;break}}console.log('ก หลังผู้เล่นออก รถเลี้ยวเข้า',JSON.stringify(tr));
  // ข) ยืนที่ต้นช่องทาง s4ei (305,243) รถเลี้ยวขวาจาก vN เข้าซอย 4 ฝั่งตะวันออกต้องรอ ไม่หายไป
  let r2=null;for(let i=0;i<40;i++){await sleep(500);r2=await car(id1);if(!r2||r2[0]==='vN')break}
  await tp(305,243);await sleep(500);let saw=[];for(let i=0;i<30;i++){await sleep(500);const r=await car(id1);saw.push(r?r[0]+':'+r[3]+':'+r[4]:'หาย');}
  console.log('ข ระหว่างยืนที่ต้นซอย 4 ฝั่งตะวันออก',saw.filter((x,i)=>i%5===0).join(' | '));
  await tp(310,250);let fin=null;for(let i=0;i<30;i++){await sleep(500);fin=await car(id1);if(fin&&fin[0]==='s4ei')break}console.log('ข หลังผู้เล่นออก',JSON.stringify(fin));
  const z=await G.ev(`(()=>{const M=window.__MW;const chk=[];CHK.forEach(f=>{try{(f()||[]).forEach(x=>chk.push(x))}catch(e){chk.push('CHK พัง '+e.message)}});return {bad:M.run('all').map(r=>r.id),chk:chk.filter(x=>/โลกปัจจุบัน/.test(x)),err:M.err,TF:{pedOut:M.sys.traffic.TF.pedOut,fixN:M.sys.traffic.TF.fixN,err:M.sys.traffic.TF.err}}})()`);
  console.log(JSON.stringify(z));console.log('ERRORS',JSON.stringify(G.errors.slice(0,10)));
  await H.close();process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
