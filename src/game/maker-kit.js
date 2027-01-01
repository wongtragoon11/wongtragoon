// ===== maker-kit.js : ชุดอาคารของเมืองหลวง ผู้บงการวาง คัดลอก หมุน ย้าย และถอนเองได้ด้วยปุ่ม F6 (รอบ 380 กฎเหล็กข้อ 54 และ 60 ผู้บงการสั่ง 1 ม.ค. 2570 14:57 ของใหม่ทุกอย่างคัดลอกวางเองได้) =====
// ชนิด k: อาคารทุกแบบในทะเบียนชุดอาคาร (MW.kit ของ src/modern/systems/capitalSystem.js) ธนาคาร โรงพยาบาล บ้านเจ็ดระดับ ร้าน และทุกชุดที่แชตอื่นลงทะเบียน ได้มาเองโดยไม่ต้องเขียนเมนูเพิ่ม
// วิธีวาง: ยืนบนทางเท้า หันหน้าเข้าหาที่ดินว่าง อาคารตั้งอยู่ข้างหน้า ประตูหันมาหาที่ยืน  คัดลอก: ยืนใกล้อาคารที่อยากได้ กดจำแบบ แล้วไปวางที่อื่น
// ต่อเข้าเครื่องมือสร้างของด้วย window.__MK350.ext ที่เดียว เซิร์ฟเวอร์ตรวจที่ server/src/maker-kit.js ผังลงโดยแกนเมืองหลวง (exPut) ผืนที่ยังไม่มีใครไปไม่ถูกปลุก

//#region [game 003226] รอบ 380 ชุดอาคารของเมืองหลวง วางและคัดลอกเองได้ด้วยปุ่ม F6 | window.__MKK380
{const N='ชุดอาคารที่วางเอง',B=window.__MKK380={err:0,es:'',fx:0,clip:''},M=window.__MK350,CP=()=>window.__MW&&window.__MW.sys&&window.__MW.sys.capital||null,er=(w,e)=>{B.err++;B.es=w+' '+((e&&e.message)||e);try{bugLog(N,B.es)}catch(x){}};
 const DW=['ใต้','ตะวันตก','เหนือ','ตะวันออก'],FT=['เหนือ','ตะวันออก','ใต้','ตะวันตก'],PER=60;/* DW[r] ทิศที่ประตูหัน  FT ทิศที่คนวางหันหน้า */
 /* กรอบของหลังเมื่อยืนหน้าประตูที่ x y แล้วหันหน้าเข้าหาที่ดินทางทิศ f (0 เหนือ 1 ตะวันออก 2 ใต้ 3 ตะวันตก) คืน {r,x,y,w,h} ประตูหันกลับมาหาที่ยืน */
 const frWH=(w,h,x,y,f)=>{const m=w>>1,n=w-1-m;return f===0?{r:0,x:x-m,y:y-h,w,h}:f===1?{r:1,x:x+1,y:y-m,w:h,h:w}:f===2?{r:2,x:x-n,y:y+1,w,h}:{r:3,x:x-h,y:y-n,w:h,h:w}},frame=(e,x,y,f)=>{const c=CP(),q=c&&c.sz(e,0);return q?frWH(q[0],q[1],x,y,f):null};
 const inQ=(x,y,d)=>x>=d.x&&y>=d.y&&x<d.x+d.w&&y<d.y+d.h,go=(x,y)=>{posAllow();S.x=x;S.y=y;S.med=false;walk=false;target=null;posNote()};
 /* จุดหน้าประตูของหลังที่ลงแล้ว */
 const front=d=>{const f=[2,3,0,1][d.r],m=f&1?d.h>>1:d.w>>1;return d.r===0?[d.x+m,d.y+d.h]:d.r===1?[d.x-1,d.y+m]:d.r===2?[d.x+(d.w-1-m),d.y-1]:[d.x+d.w,d.y+(d.h-1-m)]};
 M.ext(U=>{const {steps,askN,make,save1,tell,cl,draft}=U;
  const kn=e=>{const c=CP(),d=c&&c.KITS.get(e);return d?String(d.n):e},kits=()=>{const c=CP(),o=[];if(c)c.KITS.forEach((d,e)=>o.push({e,n:String(d.n),c:String(d.cat||d.g||''),w:d.M[0].length,h:d.M.length}));return o.sort((a,b)=>a.n.localeCompare(b.n,'th'))};
  const can=()=>{const c=CP();if(!c)return 'เมืองหลวงยังไม่พร้อม';if(S.fl||S.boat||S.alt>0)return 'ลงมายืนบนพื้นก่อน';const v=window.__MW.sys.car;if(v&&v.C&&v.C.on)return 'ลงจากรถก่อน';const z=zoneAt(S.x,S.y);return !z||!c.zones.has(z.id)?'ชุดอาคารวางได้ในเมืองหลวงและริมทางหลวงเข้าเมือง':''};
  /* ลองสี่ทิศจากที่ยืน ทิศที่หันหน้าอยู่มาก่อน คืนทิศที่วางได้ กับเหตุของทิศที่หันอยู่ */
  const spots=(e,skip)=>{const c=CP(),z=zoneAt(S.x,S.y),f0=(((S.f|0)%8+8)%8+1>>1)%4,L=[];let why='';for(let i=0;i<4;i++){const f=(f0+i)%4,q=frame(e,S.x,S.y,f);if(!q)continue;let w='';if(skip)c.exDel(skip.id);try{w=c.fit(e,z.id,q.x,q.y,q.r)}finally{if(skip)c.exPut(skip.id,skip.e,skip.z,skip.x,skip.y,skip.r,skip.n)}if(!w)L.push(Object.assign(q,{f}));else if(!i)why=w}return {L,why}};
  const whyT=w=>{const m=/ทับของเดิมที่ (\d+),(\d+)/.exec(w);if(!m)return w;const x=+m[1],y=+m[2];let t='';try{const a=window.__MW.sys.dist.arAt(x,y);t=a?String(a.bt||a.n).replace(/^ชน/,'').split(' ')[0]:''}catch(e){}return 'ติด'+(t||'ของเดิม')+' ห่าง '+Math.max(Math.abs(x-S.x),Math.abs(y-S.y))+' ก้าว'};
  const where=(e,skip,cb)=>{const w=can();if(w)return tell(w);const r=spots(e,skip);if(!r.L.length)return tell('ตรงนี้วาง'+kn(e)+'ไม่ได้ '+whyT(r.why||'ไม่มีที่ว่าง')+' ไปยืนบนทางเท้าที่ติดที่ดินว่าง แล้วหันหน้าเข้าหาที่ดิน');
   steps((r.why?'ข้างหน้า'+whyT(r.why)+' ':'')+'วาง'+kn(e)+'ทางไหน',r.L.map((q,i)=>({t:'ทาง'+FT[q.f]+' ประตูหัน'+DW[q.r]+'มาหาที่ยืน กว้าง '+q.w+' ลึก '+q.h+' ก้าว',v:i})),i=>cb(r.L[i]))};
  const nearK=()=>{const c=CP(),z=zoneAt(S.x,S.y);if(!c||!z||!c.zones.has(z.id))return null;let o=null,m=41;c.houses(z.id).forEach(b=>{const q=c.sz(b.k,b.r);if(!q)return;const dx=Math.max(b.x-S.x,0,S.x-(b.x+q[0]-1)),dy=Math.max(b.y-S.y,0,S.y-(b.y+q[1]-1)),r=Math.max(dx,dy);if(r<m){m=r;o={k:b.k,n:b.n,d:r}}});return o};
  const place=e=>where(e,null,q=>askN('k','',n=>make({k:'k',n,e,r:q.r,z:zoneAt(S.x,S.y).id,x:q.x,y:q.y,w:q.w,h:q.h})));
  const pickK=()=>{const w=can();if(w)return tell(w);const K=kits();if(!K.length)return tell('ยังไม่มีชุดอาคารในทะเบียน');const nb=nearK(),C=[...new Set(K.map(k=>k.c))].filter(Boolean),top=[];
   if(B.clip&&CP().KITS.has(B.clip))top.push({t:'วางแบบที่จำไว้ '+kn(B.clip),v:'='+B.clip});if(nb)top.push({t:'จำแบบของ'+cl(nb.n)+' ที่อยู่'+(nb.d?'ห่าง '+nb.d+' ก้าว':'ตรงนี้')+' ไว้วางที่อื่น',v:'+'+nb.k});
   const it=k=>({t:k.n+' กว้าง '+k.w+' ลึก '+k.h+' ก้าว',v:'='+k.e}),pick=v=>{if(v[0]==='+'){B.clip=v.slice(1);return tell('จำแบบ'+kn(B.clip)+'แล้ว ไปยืนที่ใหม่ หันหน้าเข้าหาที่ดินว่าง แล้วเปิดเมนูนี้เลือก วางแบบที่จำไว้')}if(v[0]==='#')return steps('หมวด'+v.slice(1)+' เลือกชุดอาคาร',K.filter(k=>k.c===v.slice(1)).map(it),pick,pickK);place(v.slice(1))};
   steps('ชุดอาคารของเมืองหลวง '+K.length+' แบบ',top.concat(C.length>1?C.map(c=>({t:'หมวด'+c+' '+K.filter(k=>k.c===c).length+' แบบ',v:'#'+c})).concat(K.filter(k=>!k.c).map(it)):K.map(it)),pick)};
  const put=d=>{const c=CP();if(!c)throw new Error('ไม่มีแกนเมืองหลวง');const w=c.exPut(d.id,d.e,d.z,d.x,d.y,d.r,d.n);if(w!==true)er('ลง '+d.id,w);if(inQ(S.x,S.y,d)){const f=front(d);go(f[0],f[1]);tell('มี'+d.n+'มาตั้งตรงนี้ คุณอยู่หน้าประตู')}};
  const off=ids=>{const c=CP();if(!c)return;ids.forEach(id=>{const d=M.D.get(id)||B.last&&B.last.get(id);if(!c.exDel(id))return;if(d&&d.k==='k'&&inQ(S.x,S.y,d)){const f=front(d);go(f[0],f[1]);tell(d.n+'ถูกถอนแล้ว คุณออกมาอยู่หน้าที่ดิน')}})};
  B.last=new Map();const keep=d=>{B.last.set(d.id,{id:d.id,k:'k',n:d.n,x:d.x,y:d.y,w:d.w,h:d.h,r:d.r})};
  const KD={k:{t:'ชุดอาคารของเมืองหลวง',mk:pickK,
   ed:d=>[{t:'แบบ'+kn(d.e)+' กว้าง '+d.w+' ลึก '+d.h+' ก้าว ประตูหัน'+DW[d.r],f:()=>tell('เปลี่ยนแบบไม่ได้ ลบแล้ววางแบบใหม่ หรือย้ายเพื่อหมุนประตู')},{t:'จำแบบนี้ไว้วางที่อื่น',f:()=>{B.clip=d.e;tell('จำแบบ'+kn(d.e)+'แล้ว')}},{t:'ไปหน้าประตู',f:()=>{const c=CP(),z=zoneAt(S.x,S.y);if(!c||!z||!c.zones.has(z.id))return tell('ไปจากตรงนี้ไม่ได้ เข้าเมืองหลวงก่อน');const f=front(d);go(f[0],f[1]);mode='play';mn=null;tell('อยู่หน้าประตู'+d.n+'แล้ว')}}],
   mv:(d,ix)=>where(d.e,d,q=>save1(d,{r:q.r,z:zoneAt(S.x,S.y).id,x:q.x,y:q.y,w:q.w,h:q.h},ix,'ย้ายแล้ว '))}};
  Object.assign(B,{frame,frWH,front,spots,kits,nearK,PER});
  return {PUT:{k:d=>{keep(d);put(d)}},KD,ORD:{k:2.2},off,stay:(a,b)=>['k','z','x','y','e','r','w','h'].every(k=>a[k]===b[k]),upd:d=>{keep(d);put(d)},WHY:{kmany:'ผืนนี้มีอาคารที่วางเองครบ '+PER+' หลังแล้ว',sold:'มีผู้เล่นเป็นเจ้าของ ยกเลิกสัญญาก่อน ที่ F6 บ้านในเมืองหลวง'},
   ok:d=>typeof d.e==='string'&&/^[a-z][a-z0-9_]{1,15}$/.test(d.e)&&[0,1,2,3].includes(d.r)&&[d.w,d.h].every(v=>Number.isInteger(v)&&v>=1&&v<=200),cnt:()=>0,nameBad:()=>'',hand:()=>{},bad:d=>{const c=CP();return c?c.exBad(d.id):'ไม่มีแกนเมืองหลวง'}}});
 /* ---------- ตัวกันและตัวซ่อม: อาคารที่แกนจำไว้ต้องตรงกับรายการของเครื่องมือสร้างของ ---------- */
 const left=()=>{const c=CP();if(!c||!c.exIds)return 'ไม่มีแกนเมืองหลวง';for(const id of c.exIds())if(!M.on.has(id))return 'อาคาร '+id+' ค้างอยู่ในเมือง';return ''};B.left=left;
 CHK.push(()=>{const o=[],b=left();if(b)o.push(N+': '+b);if(B.err>3)o.push(N+': ผิดพลาด '+B.err+' ครั้ง ล่าสุด '+B.es);return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{const b=left();if(!b)return;const c=CP();if(c&&c.exIds)c.exIds().forEach(id=>{if(!M.on.has(id))c.exDel(id)});B.fx++;fx.push(['mkk380',N+' '+b])});
 /* ตัวตรวจตอนเริ่ม: กรอบทั้งสี่ทิศต้องให้จุดหน้าประตูกลับมาที่ที่ยืน ตรงกับตัวหมุนของตัวสร้างเมือง และแกนเมืองหลวงมีตัวจำอาคารที่วางเองครบ */
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{const c=CP(),D=window.__MW&&window.__MW.sys&&window.__MW.sys.dist;if(!c||!['exPut','exDel','exBad','exIds','fit','sz','houses'].every(k=>typeof c[k]==='function'))is.push(N+': แกนเมืองหลวงไม่มีตัวจำอาคารที่วางเอง');if(!D||typeof D.brRot!=='function')return is.push(N+': ไม่มีตัวหมุนของตัวสร้างเมือง');
   [[5,3],[4,7],[1,1]].forEach(q=>{for(let f=0;f<4;f++){const a=frWH(q[0],q[1],100,200,f),p=front(a),b=D.brRot(a.r,q[0],q[1],q[0]>>1,q[1]);if(p[0]!==100||p[1]!==200||a.x+b[0]!==100||a.y+b[1]!==200||a.w!==(a.r&1?q[1]:q[0]))is.push(N+': กรอบทิศ '+f+' ของขนาด '+q.join('x')+' ไม่ตรงจุดหน้าประตู')}})}catch(e){is.push(N+': ตัวตรวจตอนเริ่มพัง '+e.message)}});
}
//#endregion [game 003226]
