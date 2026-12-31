// ===== maker-yield.js : ที่นั่งสมาธิและจุดเก็บสมุนไพรที่สร้างเพิ่ม (รอบ 373 กฎเหล็กข้อ 54 กติกาของผู้บงการ 1 ม.ค. 2570 02:07 อยู่ใน docs/rules/maker-r4-choices.md กลุ่ม ก) =====
// ชนิด q ที่นั่งสมาธิ: โบนัสไม่เกินจุดต่ำสุดที่เกมมี (.5 ห้องเงียบระดับแรก) รวมกับพื้นที่แล้วไม่เกินตาน้ำวิญญาณ (1.2) อยู่ในระยะของจุดอื่นอยู่แล้วได้ศูนย์ จึงซ้อนกันไม่ได้
// ชนิด e จุดเก็บสมุนไพร: ใช้ระบบสมุนไพรเดิมทั้งหมด (ND เก็บด้วย Enter ขึ้นใหม่ใน 60 วินาที) ชนิดของต้นมาจากรายการของแผนที่นั้น (NP) เลือกสูงกว่าไม่ได้ เพดานเก็บต่อวันอยู่ที่เซิร์ฟเวอร์เท่าเดิม
// ต่อเข้าเครื่องมือสร้างของด้วย window.__MK350.ext ที่เดียว เซิร์ฟเวอร์ตรวจที่ server/src/maker-yield.js

//#region [game 003210] รอบ 373 ที่นั่งสมาธิและจุดเก็บสมุนไพรที่สร้างเพิ่ม | window.__MY373
{const N='จุดที่สร้างเพิ่ม',B=window.__MY373={Q:new Map(),E:new Map(),err:0,es:'',fx:0},M=window.__MK350,er=(w,e)=>{B.err++;B.es=w+' '+((e&&e.message)||e);try{bugLog(N,B.es)}catch(x){}};
 /* ---------- ที่นั่งสมาธิ: โบนัสคิดจากฟังก์ชันเดียว ทั้งตัวเลขที่ได้ยินและแต้มที่ได้จริง (กฎของ medReg183) ---------- */
 const TOP=.5,SUM=1.2,zBon=z=>z?Math.max(0,Math.min(TOP,SUM-medZB183(z))):0,seatAt=()=>{if(!B.Q.size)return null;let o=null,m=2;for(const d of B.Q.values()){const r=Math.max(Math.abs(d.x-S.x),Math.abs(d.y-S.y));if(r<m){const z=zoneAt(S.x,S.y);if(z&&z.id===d.z){m=r;o=d}}}return o};
 const other=()=>{for(const p of MED183.P){if(p.k==='z'||p.k==='mkq')continue;let b=0;try{b=+p.f()||0}catch(e){}if(b>0)return true}return false};
 const medMk=()=>{const d=seatAt();return !d||!d.on||other()?0:zBon(zoneAt(S.x,S.y))};medReg183('mkq',()=>{const d=seatAt();return d?d.n:'ที่นั่งสมาธิ'},medMk);
 setInterval(()=>{try{if(!S.med)return;const b=medMk();if(b>0)medAdd183(medBase()*b*spd,'mkq')}catch(e){er('แต้มนั่งสมาธิ',e)}},1000);
 /* ---------- จุดเก็บสมุนไพร: ที่ขึ้นคิดจากที่ตั้ง เปิดเกมใหม่จึงขึ้นที่เดิม ---------- */
 const SZ=[[6,6],[12,9],[20,12]],SN=['เล็ก','กลาง','ใหญ่'],hsh=(s,k)=>{let h=2166136261;const t=s+':'+k;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,1274126177);h^=h>>>16;return (h>>>0)/4294967296};
 /* ชนิดตามแผนที่: รายการของแผนที่นั้นเอง แผนที่ที่สร้างใช้ของต้นแบบ ที่ไม่มีรายการได้ชุดพื้นฐาน */
 const kindL=zid=>{const d=M.D.get(zid),L=NP[d&&d.k==='z'?d.e:zid];return (Array.isArray(L)&&L.length?L:NP.f).filter(id=>I[id])};
 const fixed=zid=>{const s=new Set();for(const w of W)if(w.z===zid&&(w.npc||w.go)&&!w.fo&&!w.fk&&!w.crv&&!(w.mk&&((M.D.get(w.mk)||{}).R>0)))s.add(w.x+','+w.y);return s};
 const okC=(zid,x,y,F)=>{const z=zoneAt(x,y);return !!z&&z.id===zid&&!solidAt(x,y)&&!(heightAt(x,y)>0)&&!/^(water|bridge)$/.test(window.__SURF?window.__SURF.at(x,y):'')&&!F.has(x+','+y)};
 const plan=d=>{const [n,R]=SZ[d.s],L=kindL(d.z),F=fixed(d.z),o=[],key=d.z+d.x+','+d.y;for(let k=0;k<n*14&&o.length<n;k++){const a=Math.floor(hsh(key,'x'+k)*(2*R+1))-R,b=Math.floor(hsh(key,'y'+k)*(2*R+1))-R;if(Math.max(Math.abs(a),Math.abs(b))<2)continue;const x=d.x+a,y=d.y+b;if(o.some(q=>Math.max(Math.abs(q.x-x),Math.abs(q.y-y))<2)||!okC(d.z,x,y,F))continue;o.push({z:d.z,id:L[o.length%L.length],x,y,dead:0,mk:d.id})}return o};
 let nT=0,nL=0,nM=null;const nds=()=>{const t=Date.now();if(!nM||nL!==ND.length||t-nT>1500||t<nT){nT=t;nL=ND.length;nM=new Map();for(const n of ND)if(n.mk)nM.set(n.mk,(nM.get(n.mk)|0)+1)}return nM};/* นับต้นของทุกจุดในการไล่ครั้งเดียว */
 const need=s=>Math.ceil(SZ[s][0]*.7),cutN=f=>{nM=null;for(let i=ND.length-1;i>=0;i--)if(ND[i].mk&&f(ND[i]))ND.splice(i,1)};
 /* ต้นที่เก็บไปแล้วยังคงว่างอยู่จนถึงเวลาขึ้นใหม่ แม้ตัวซ่อมวางคืน */
 const grow=d=>{const was=B.E.get(d.id)||[],L=plan(d);L.forEach(n=>{const q=was.find(w=>w.x===n.x&&w.y===n.y);if(q)n.dead=q.dead});if(was.length)cutN(n=>n.mk===d.id);ND.push(...L);B.E.set(d.id,L);nM=null};
 M.ext(U=>{const {steps,askN,make,save1,tell,edit,wld,zOf,cl,draft,far}=U,A9=()=>typeof A!=='undefined'&&A;
  const nmH=id=>cl(I[id].n).replace(/ \(.*/,''),listH=zid=>kindL(zid).map(nmH).join(' '),pc=b=>medF183(b)+'%';
  const pt=(d,n)=>W.push({z:d.z,n,x:d.x,y:d.y,mk:d.id,npc:'mkp',vo:'none'}),putQ=d=>{pt(d,d.n+draft(d));B.Q.set(d.id,d)},putE=d=>{pt(d,'ป้าย'+d.n+draft(d));grow(d)};
  const off=(ids,keep)=>{ids.forEach(id=>{B.Q.delete(id);if(!(keep&&keep.has(id)))B.E.delete(id)});cutN(n=>ids.has(n.mk))},stay=(a,b)=>['k','z','x','y','s'].every(k=>a[k]===b[k]),upd=d=>{if(d.k==='q')return putQ(d);pt(d,'ป้าย'+d.n+draft(d))};
  /* ที่ตรงนี้ใช้ได้ไหม คืนข้อความเหตุ หรือว่าง */
  const seatBad=p=>{const z=zOf(p.z);return !z||wld(z)!=='x'?'ที่นั่งสมาธิวางได้ในโลกผู้ฝึกตน':!(zBon(z)>0)?'ที่นี่ปราณเข้มกว่าที่นั่งสมาธิแล้ว วางไปก็ไม่ได้เพิ่ม':''},herbBad=(p,s)=>{const z=zOf(p.z);if(!z||wld(z)!=='x'||z.inn)return 'สมุนไพรขึ้นได้กลางแจ้งในโลกผู้ฝึกตน';const n=plan(Object.assign({},p,{s})).length;return n<need(s)?'รอบๆ นี้มีที่ให้ขึ้นแค่ '+n+' ต้น ขยับไปที่โล่งกว่านี้':''};
  const at=(k,id,why,cb)=>{const p=M.site(k,id);if(typeof p==='string')return tell(p);const w=why(p);return w?tell(w):cb(p)},size=cb=>steps('ขึ้นกี่ต้น',SZ.map((q,i)=>({t:SN[i]+' '+q[0]+' ต้น ในระยะ '+q[1]+' ก้าว',v:i})),cb);
  const KD={
   q:{t:'ที่นั่งสมาธิ',mk:()=>at('q','',seatBad,p=>askN('q','',n=>make({k:'q',n,...p}))),ed:d=>[{t:'นั่งในระยะ 1 ก้าว ได้แต้มฝึกฝนเพิ่ม '+pc(zBon(zOf(d.z))),f:()=>tell('จุดนั่งสมาธิอื่นอยู่ในระยะ จะได้จากจุดนั้นอย่างเดียว ไม่บวกกัน')}],mv:(d,ix)=>at('q',d.id,seatBad,p=>save1(d,p,ix,'ย้ายแล้ว '))},
   e:{t:'จุดเก็บสมุนไพร',mk:()=>at('e','',p=>herbBad(p,0),p=>size(s=>{const w=herbBad(p,s);if(w)return tell(w);askN('e','',n=>make({k:'e',n,s,...p}))})),
    ed:d=>[{t:'ขึ้น '+SZ[d.s][0]+' ต้น ในระยะ '+SZ[d.s][1]+' ก้าว',f:ix=>size(s=>{const w=herbBad(d,s);if(w)return tell(w);save1(d,{s},ix)})},{t:'ชนิดตามแผนที่ '+listH(d.z),f:()=>tell('เลือกชนิดสูงกว่าแผนที่ไม่ได้ เก็บได้ต่อวันเท่าเดิม')}],mv:(d,ix)=>at('e',d.id,p=>herbBad(p,d.s),p=>save1(d,p,ix,'ย้ายแล้ว '))}};
  const hand=(w,d)=>{const a=A9();if(d.k==='e'){const L=(B.E.get(d.id)||[]).filter(n=>!n.dead);return tell(d.n+' มี'+listH(d.z)+' '+(L.length?'เก็บได้ '+L.length+' ต้น':'ถูกเก็บหมดแล้ว รอหนึ่งนาที'))}
   if(a&&a.med)a.med();if(!S.med)return;const b=medMk();tell(d.n+' '+(b>0?'ได้แต้มฝึกฝนเพิ่ม '+pc(b):!d.on?'ฉบับร่างยังไม่ให้แต้ม':other()?'มีจุดนั่งสมาธิอื่นอยู่แล้ว ไม่บวกเพิ่ม':'ที่นี่ปราณเข้มอยู่แล้ว ไม่ได้เพิ่ม'))};
  Object.assign(B,{SZ,TOP,zBon,seatAt,medMk,plan,need,kindL,seatBad,herbBad,off,okC,fixed,grow});
  return {PUT:{q:putQ,e:putE},KD,ORD:{q:2,e:9},off,stay,upd,WHY:{yq:'แผนที่นี้มีที่นั่งสมาธิที่สร้างครบ 5 ที่แล้ว',ye:'แผนที่นี้มีจุดเก็บสมุนไพรที่สร้างครบ 5 จุดแล้ว',yl:'ใกล้ที่นั่งสมาธิอีกที่เกินไป ห่างอย่างน้อย 5 ก้าว',yp:'ใกล้จุดเก็บสมุนไพรอีกจุดเกินไป ขยับออกไปอีก'},
   ok:d=>d.k==='q'||[0,1,2].includes(d.s),cnt:()=>1,nameBad:()=>'',hand,bad:d=>d.k==='q'?(B.Q.has(d.id)?'':'ที่นั่งสมาธิหาย'):(nds().get(d.id)|0)!==(B.E.get(d.id)||[]).length||!B.E.has(d.id)?'สมุนไพรหาย':''}});
 /* ---------- ตัวกันและตัวซ่อม (จุดในโลก ตัวกลางของ maker.js ตรวจและวางคืนให้ผ่าน bad กับ cnt ข้างบน) ---------- */
 const left=()=>{for(const n of ND)if(n.mk&&!M.on.has(n.mk))return 'สมุนไพรของ '+n.mk+' ค้างอยู่ในโลก';for(const id of B.Q.keys())if(!M.on.has(id))return 'ที่นั่งสมาธิ '+id+' ค้างอยู่';for(const id of B.E.keys())if(!M.on.has(id))return 'จุดเก็บ '+id+' ค้างอยู่';return MED183.P.some(p=>p.k==='mkq'&&p.f===medMk)?'':'ตัวคิดโบนัสที่นั่งสมาธิหาย'};
 /* มีคนหรืออาคารมาตั้งทับต้นไหน ต้นนั้นย้ายไปขึ้นที่ว่างแทน ดูเฉพาะแผนที่ที่ยืนอยู่ */
 const stuck=()=>{const z=zoneAt(S.x,S.y);if(!z||!B.E.size)return null;let F=null;for(const [id,L] of B.E){if(!L.length||L[0].z!==z.id)continue;F=F||fixed(z.id);if(L.some(n=>!okC(n.z,n.x,n.y,F)))return M.D.get(id)||null}return null};Object.assign(B,{left,stuck});
 CHK.push(()=>{const o=[],b=left();if(b)o.push(N+': '+b);if(B.err>3)o.push(N+': ผิดพลาด '+B.err+' ครั้ง ล่าสุด '+B.es);return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{const d=stuck();if(d){grow(d);nM=null;fx.push(['my373',N+' ย้ายสมุนไพรที่ถูกทับของ '+d.n])}const b=left();if(!b)return;cutN(n=>!M.on.has(n.mk));for(const T of [B.Q,B.E])[...T.keys()].forEach(id=>{if(!M.on.has(id))T.delete(id)});medReg183('mkq',()=>{const d=seatAt();return d?d.n:'ที่นั่งสมาธิ'},medMk);nM=null;B.fx++;fx.push(['my373',N+' '+b])});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if(![0,.6,.9,1,1.3].every(b=>{const v=zBon({b});return v>=0&&v<=TOP&&b+v<=Math.max(SUM,b)+1e-9}))is.push(N+': สูตรโบนัสเกินเพดาน');if(!NP.f||!NP.f.length||!kindL('ไม่มี').length)is.push(N+': ไม่มีรายการสมุนไพรพื้นฐาน');if(SZ.some(q=>q[0]>(2*q[1]+1)**2/9))is.push(N+': ขนาดของจุดเก็บแน่นเกินไป')}catch(e){is.push(N+': ตัวตรวจตอนเริ่มพัง '+e.message)}});
}
//#endregion [game 003210]
