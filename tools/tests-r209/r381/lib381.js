'use strict';
// รอบ 381 ตัวช่วยของชุดทดสอบคิว ธนาคาร โรงพยาบาล และสำนักงานของเมืองหลวง
// วางชุดอาคารจริงลงที่ดินว่างของเมืองหลวงด้วยแกนของรอบ 380 (MW.sys.capital.put)
// ผู้เล่นเดินด้วยปุ่มจริง กด Enter จริง เลือกเมนูจริง เซิร์ฟเวอร์คือตัวจริงของ server/src
const PLACE = `(hs)=>{const MW=window.__MW,C=MW.sys.capital,z=C.zones.get('mwc5')||[...C.zones.values()][4],out=[];C.load(z.id);
  for(const [k,kid] of hs){if(!MW.kits.get(k))return 'ไม่มีชุด '+k;let B=null;for(let t=10;t<590&&!B;t+=7)for(let l=10;l<590&&!B;l+=7)if(!C.fit(k,z.id,z.X0+l,z.Y0+t,0))B=C.put(k,z.id,z.X0+l,z.Y0+t,0,'',kid);if(!B||typeof B==='string')return 'วาง '+k+' ไม่ได้ '+B;out.push([k,kid,B.x,B.y])}
  /* ระบบจ่ายตามใบของรอบ 383 (capPaySystem.js) ยังไม่มา ใช้ตัวแทนที่ส่งรหัสเดียวกัน */
  if(typeof MW.capPay!=='function'){const ST=MW.sys.state.ST,done=window.__CP381={};MW.capPay=(id,n)=>ST.tx(d=>{if(d.cash<n)return false;ST.why('mvo,'+id+','+n);d.cash-=n},true);MW.capPull=async()=>{const r=await MW.srv('cap',{a:'list'});for(const q of (r&&r.v)||[]){if(done[q[0]])continue;done[q[0]]=1;ST.tx(d=>{ST.why('mvi,'+q[0]+','+q[1]);d.cash+=q[1]},true)}};window.__STUB381=1}
  return out}`;
/* ทุกจุดเดินถึงจากประตู และที่นั่งไม่บังทาง */
const REACH = `(k)=>{const MW=window.__MW,K=MW.K381[k],WK=MW.sys.world.WK,T=MW.sys.world.T,w=K.M[0].length,h=K.M.length,wk=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&(K.M[y][x]==='.'||WK[T[K.L[K.M[y][x]][0]]]),s=[Math.floor(w/2),h-1],seen=new Set([s.join()]),q=[s];for(let i=0;i<q.length;i++)for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){const a=q[i][0]+d[0],b=q[i][1]+d[1],c=a+','+b;if(!seen.has(c)&&wk(a,b)){seen.add(c);q.push([a,b])}}return K.P.filter(p=>!seen.has(p[0]+','+p[1])).map(p=>p[2]).concat(K.M.some(r=>r.length!==w)?['แถวยาวไม่เท่ากัน']:[],[...new Set(K.M.join(''))].filter(c=>c!=='.'&&!K.L[c]).map(c=>'ไม่รู้จัก '+c))}`;
module.exports = { PLACE, REACH };
