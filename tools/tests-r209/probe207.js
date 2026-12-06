// รอบ 207: ตัวส่องเร็ว เปิดเกม เข้าบัญชีที่ได้รับอนุญาต แล้วดูข้อผิดพลาด ตัวตรวจ และทะเบียนตัวกัน (ใช้ระหว่างพัฒนา)
// ใช้: node probe207.js ไฟล์เกม (อยู่ในโฟลเดอร์ tools/tests-r207)
const { mk, wrap, sleep } = require('./r201/lib');
const DEVX=";try{if(localStorage.getItem('__t_dev')==='1'){GMV.acct=()=>true;DA.t=0}}catch(e){}";
(async()=>{
  const H=await mk(process.argv[2],{extra:DEVX});
  const ctx=await H.mkCtx();await ctx.addInitScript(()=>{try{localStorage.setItem('__t_dev','1')}catch(e){}});
  const G=wrap(await H.client('ส่องรอบสองศูนย์เจ็ด','p207@test.x',{ctx}));
  await G.ev("(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null}}catch(e){}return 1})()");
  await sleep(6000);
  for(let i=0;i<80&&!(await G.ev('window.__AUDIO.KN.done'));i++)await sleep(250);
  const r=await G.ev(`(()=>{const M=window.__MW;const chk=[];CHK.forEach(f=>{try{(f()||[]).forEach(x=>chk.push(x))}catch(e){chk.push('CHK พัง '+e.message)}});const dg=[];(window.__R5DGH||[]).forEach(f=>{try{f(dg)}catch(e){dg.push('DGH พัง '+e.message)}});
    return {v:M.v,sys:Object.keys(M.sys),fail:Object.keys(M.sys).filter(k=>M.sys[k].fail),err:M.err,E:M.E,last:M.last,rules:M.G.length,bad:M.run('all').map(r=>r.id+' '+r.w),chk,dg,unk:M.sys.body?M.sys.body.unk():null,src:M.sys.body?M.sys.body.srcOk():null,kn:window.__AUDIO.KN.n,news:NEWS.slice(-2).map(n=>[n.id,n.gd,n.h])}})()`);
  console.log(JSON.stringify(r,null,1));
  console.log('ERRORS',JSON.stringify(G.errors.slice(0,20),null,1));
  console.log('WARNS',JSON.stringify((G.warns||[]).slice(0,10)));
  process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
