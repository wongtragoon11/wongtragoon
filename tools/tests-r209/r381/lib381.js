'use strict';
// รอบ 381 ตัวช่วยของชุดทดสอบคิว ธนาคาร โรงพยาบาล และสำนักงานของเมืองหลวง
// วางชุดอาคารจริง (MW.K381) ลงบนที่ดินว่างของย่านรื่นรมย์ในหน้าเกมของเครื่องทดสอบ แล้วให้แกนเมืองหลวงของรอบ 380 (ถ้ายังไม่มา) ตอบว่าหลังไหนอยู่ตรงไหน
// ผู้เล่นเดินด้วยปุ่มจริง กด Enter จริง เลือกเมนูจริง เซิร์ฟเวอร์คือตัวจริงของ server/src
const PLACE = `(hs)=>{const MW=window.__MW,D=MW.sys.dist,W1=MW.sys.world,z=D.Z1o,WK=W1.WK,NW=z.NW,out=[];MW.kits=MW.kits||{};const HS=window.__H381=window.__H381||[];
  const free=(w,h)=>{for(let t=4;t<z.NH-h-4;t+=6)for(let l=4;l<NW-w-4;l+=6){const g0=z.G[t*NW+l];if(!WK[g0])continue;let ok=1;for(let b=0;b<h&&ok;b++)for(let a=0;a<w;a++)if(z.G[(t+b)*NW+l+a]!==g0){ok=0;break}if(!ok)continue;const X=l+z.X0,Y=t+z.Y0;if(W.some(q=>q.x>=X-2&&q.x<X+w+2&&q.y>=Y-2&&q.y<Y+h+2))continue;if(HS.some(q=>X<q.x+q.w+3&&X+w+3>q.x&&Y<q.y+q.h+3&&Y+h+3>q.y))continue;const c=zoneAt(X+1,Y+1);if(!c||c.id!=='mw1')continue;return [l,t]}return null};
  for(const [k,kid] of hs){const K=(MW.K381||{})[k];if(!K)return 'ไม่มีชุด '+k;const w=K.M[0].length,h=K.M.length,p=free(w,h);if(!p)return 'ไม่มีที่ว่างวาง '+k;K.M.forEach((r,b)=>[...r].forEach((c,a)=>{if(c==='.')return;z.G[(p[1]+b)*NW+p[0]+a]=K.L[c][0]}));
    const x=p[0]+z.X0,y=p[1]+z.Y0;K.P.forEach(q=>W.push(Object.assign({x:x+q[0],y:y+q[1],n:q[2],npc:q[3],z:'mw1',kid,kit:k},q[4]||{})));MW.kits[k]=K;const H={kid,k,z:'mw1',x,y,r:0,n:K.n,w,h};HS.push(H);out.push(H)}
  W1.W9.dyn=W1.gsum();const C=MW.sys.capital;if(!C||!C.houses)MW.sys.capital={houses:zz=>zz==='mw1'?HS:[],t381:1};else if(!C.o381){const o=C.houses;C.o381=o;C.houses=zz=>(o(zz)||[]).concat(zz==='mw1'?HS:[])}
  /* ระบบจ่ายตามใบของรอบ 383 (capPaySystem.js) ยังไม่มา ใช้ตัวแทนที่ส่งรหัสเดียวกัน */
  if(typeof MW.capPay!=='function'){const ST=MW.sys.state.ST,done=window.__CP381={};MW.capPay=(id,n)=>ST.tx(d=>{if(d.cash<n)return false;ST.why('mvo,'+id+','+n);d.cash-=n},true);MW.capPull=async()=>{const r=await MW.srv('cap',{a:'list'});for(const q of (r&&r.v)||[]){if(done[q[0]])continue;done[q[0]]=1;ST.tx(d=>{ST.why('mvi,'+q[0]+','+q[1]);d.cash+=q[1]},true)}};window.__STUB381=1}
  return out}`;
/* ทุกจุดเดินถึงจากประตู และที่นั่งไม่บังทาง */
const REACH = `(k)=>{const MW=window.__MW,K=MW.K381[k],WK=MW.sys.world.WK,w=K.M[0].length,h=K.M.length,wk=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&(K.M[y][x]==='.'||WK[K.L[K.M[y][x]][0]]),s=[Math.floor(w/2),h-1],seen=new Set([s.join()]),q=[s];for(let i=0;i<q.length;i++)for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){const a=q[i][0]+d[0],b=q[i][1]+d[1],c=a+','+b;if(!seen.has(c)&&wk(a,b)){seen.add(c);q.push([a,b])}}return K.P.filter(p=>!seen.has(p[0]+','+p[1])).map(p=>p[2]).concat(K.M.some(r=>r.length!==w)?['แถวยาวไม่เท่ากัน']:[],[...new Set(K.M.join(''))].filter(c=>c!=='.'&&!K.L[c]).map(c=>'ไม่รู้จัก '+c))}`;
module.exports = { PLACE, REACH };
