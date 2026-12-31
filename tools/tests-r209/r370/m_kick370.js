// รอบ 370: ตัววัด (ไม่อยู่ในด่าน) ทำบั๊กเตะลงจากรถให้เกิดซ้ำ วางรถทับช่องที่คนเดินไม่ได้ในทุกเมืองที่รถขับได้ รอ 8 วินาที คนขับต้องยังอยู่ในรถ
// ใช้: IPO_TH=1 node tools/tests-r209/r370/m_kick370.js index.html   รุ่น 20cf36d หลุด 3 จาก 3 เมือง
process.env.IPO_PRIV='1';
const { boot, hear, rules, chk, setv, tx, tp, sleep } = require('../r218/lib218');
(async()=>{const f=process.argv[2];const {H,X}=await boot(f,[['คนขับลองตก','r370k@test.x'],['คนนั่งลองตก','r370l@test.x']]);const [A,B]=X;
await tp(A,300,326);await sleep(400);await setv(A,'cash',60000);await tx(A,'d.hun=900;d.thi=900;d.ene=900;d.crT=0;d.crE=0');
const CR='window.__MW.sys.car';await A.ev(`(${CR}.rent(0),1)`);await sleep(1200);
const zs=await A.ev(`(()=>{const D=window.__MW.sys.dist,o=[];(D.ZS||Object.values(D.ZM)).forEach(z=>{let c=null;try{c=D.cv(z.X0+5,z.Y0+5)}catch(e){}if(c)o.push(z.id)});return o})()`);console.log('เมือง',JSON.stringify(zs));
for(const id of (Array.isArray(zs)?zs:[])){
 const r=await A.ev(`(()=>{const D=window.__MW.sys.dist,z=(D.ZS||Object.values(D.ZM)).find(q=>q.id==='${id}'),V=D.cv(z.X0+5,z.Y0+5),C=${CR},c=C.C;
  for(let t=20;t<z.NH-20;t++)for(let l=20;l<z.NW-20;l++){const k=V.tileL(l,t);if(V.WK[k])continue;const x=z.X0+l,y=z.Y0+t;let ok=true;for(let i=-1;i<=5&&ok;i++)for(let j=-1;j<=2;j++){const kk=V.tileL(l+j,t+i);if([V.T.WALL,V.T.BLDG,V.T.DOOR,V.T.FLOOR,V.T.SDOOR,V.T.FIXT,V.T.CTILE,V.T.CWOOD,V.T.LOT,V.T.HEDGE].includes(kk))ok=false}if(!ok)continue;
   posAllow();c.x=x;c.y=y;c.h=0;c.on=1;c.v=0;c.has=1;c.ld=1;S.x=x;S.y=y;S.f=0;posNote();walk=false;return {x,y,k:V.TN[k],kick:D.D?D.D.kick:null}}return null})()`);
 if(!r||r.__err){console.log(id,'ไม่มีช่องแบบนี้',JSON.stringify(r));continue}
 const y=await hear(A,async()=>{await sleep(8000)},200);const e=await A.ev(`(()=>{const c=${CR}.C,D=window.__MW.sys.dist;return {on:!!c.on,sx:S.x,sy:S.y,cx:c.x,cy:c.y,kick:D.D?D.D.kick:null}})()`);
 console.log(id,JSON.stringify(r),'->',JSON.stringify(e),(e.on&&e.sx===r.x&&e.sy===r.y&&!y.some(t=>/ยืนอยู่ในจุดที่ยืนไม่ได้/.test(t)))?'อยู่ในรถ':'หลุดจากรถ',JSON.stringify(y.slice(0,4)))}
console.log('rules',JSON.stringify((await rules(A)).bad),JSON.stringify(await chk(A)).slice(0,200));process.exit(0)})().catch(e=>{console.error(e);process.exit(1)})
