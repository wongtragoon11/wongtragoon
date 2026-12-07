// เสียงชีวิตในร้านสะดวกซื้อ: ดังในร้าน หยุดเมื่อออก ไม่มีข้อผิดพลาด
const path='/home/claude/wongtragoon/tools/tests-r209/';
const { mk, wrap, sleep } = require(path+'r201/lib');
(async()=>{
  const H=await mk(process.argv[2],{});
  const G=wrap(await H.client('ร้านมีชีวิต','store210@test.x',{}));
  await G.ev("(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null}}catch(e){}return 1})()");await G.focus();
  for(let i=0;i<80&&!(await G.ev('window.__AUDIO.KN.done'));i++)await sleep(250);
  await G.ev("(window.__MW.sys.act.go(),1)");await sleep(1500);
  const tp=async(l,t)=>G.ev(`(()=>{posAllow();S.x=12000+${l};S.y=40000+${t};S.f=0;posNote();return 1})()`);
  const sl=()=>G.ev("(()=>{const A=window.__MW.sys.audio;return {n:A.SL.n,ev:A.SL.ev,miss:A.SL.miss,skip:A.SL.skip,q:A.SL.q.length,err:A.SL.err,last:A.SL.last,in:A.slIn()}})()");
  await tp(360,330);await sleep(1000);const a=await sl();await sleep(45000);const b=await sl();
  await tp(334,321);await sleep(30000);const c=await sl();
  await tp(350,305);await sleep(800);const d=await sl();await sleep(15000);const e=await sl();
  console.log('ในร้าน เริ่ม',JSON.stringify(a));console.log('ในร้าน 45 วินาที',JSON.stringify(b));console.log('ยืนใกล้เคาน์เตอร์ 30 วินาที',JSON.stringify(c));console.log('ออกนอกร้าน',JSON.stringify(d),JSON.stringify(e));
  const z=await G.ev(`(()=>{const M=window.__MW;const chk=[];CHK.forEach(f=>{try{(f()||[]).forEach(x=>chk.push(x))}catch(e){chk.push('CHK พัง '+e.message)}});return {bad:M.run('all').map(r=>r.id),chk:chk.filter(x=>/โลกปัจจุบัน/.test(x)),err:M.err,E:M.E}})()`);
  console.log(JSON.stringify(z));console.log('ERRORS',JSON.stringify(G.errors.slice(0,10)));
  const ok=b.ev>a.ev&&b.err===0&&e.ev===d.ev&&e.q===0&&!d.in&&z.chk.length===0&&z.err===0&&G.errors.length===0;
  console.log(ok?'ผ่าน':'ไม่ผ่าน');
  await H.close();process.exit(ok?0:1);
})().catch(e=>{console.error(e);process.exit(1)});
