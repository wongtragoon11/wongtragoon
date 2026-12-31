// ผู้สุ่มของเซิร์ฟเวอร์ ฝั่งเกม (รอบ 342 ผู้บงการสั่ง 26 ธ.ค. 2569 13:50 ให้เซิร์ฟเวอร์เป็นคนสุ่มของตก การหลอม และการจารึก)
// เกมบอกแค่ว่าล้มอสูรชนิดไหน หรือหลอมชิ้นไหนชั้นไหน server/src/dice.js สุ่มแล้วตอบ เกมใส่ของตามคำตอบด้วยรหัสเหตุเดิม ข้อความและเสียงเดิม
// เรื่องที่ยังไม่ได้คำตอบอยู่ในเซฟ (S.sdw รอส่ง S.sdp ส่งแล้วรอคำตอบ S.sdf หลอมหรือจารึกที่รอผล) เน็ตหลุดหรือเปิดเกมใหม่แล้วขอต่อด้วยเลขเดิม ได้ผลเดิม
// เซิร์ฟเวอร์บอกว่าไม่ได้เปิด (รุ่นเก่า หรือปิดด้วยสวิตช์) = สุ่มในเครื่องตามเดิมทั้งหมด รวมเรื่องที่ค้างอยู่ ไม่มีใครเสียของ   ราชันโลกใบเล็ก (pwboss) สุ่มในเครื่องตามเดิม

//#region [game 003155] รอบ 342: ขอผลสุ่มของตก หลอม และจารึกจากเซิร์ฟเวอร์ ตัวกันและตัวซ่อม
{
 const D=window.__SD342={res:null,cb:null,err:0,last:'',at:0,wait:0,fail:0,fly:0,ff:0,fw:0,tm:0,old:0,hs:null,GAP:400,MAX:60,n:{ask:0,sent:0,got:0,late:0,fg:0,loc:0,hk:0}};
 /* รอบ 367 (B367-03): เกมที่หยุดไว้แล้ว (window.__HALTED) ไม่ขอสุ่มอะไรจากเซิร์ฟเวอร์อีก การล้มบนหน้านั้นไม่มีวันลงเซฟ เซิร์ฟเวอร์จึงนับเป็นการขอสุ่มที่ไม่มีการล้มจริง */
 const halt=()=>!!window.__HALTED;
 const ob=v=>!!v&&typeof v==='object'&&!Array.isArray(v),rid=()=>(Date.now().toString(36)+Math.random().toString(36).slice(2,8)+'000000').slice(0,14),oops=e=>{D.err++;D.last=String(e&&e.message||e).slice(0,90)};
 const net=()=>{const T=window.__TH267,m=T&&T.on&&T.m;return m&&typeof m.thaiDice==='function'&&typeof m.thaiState==='function'?m:null};
 /* 1 เซิร์ฟเวอร์สุ่มให้  0 ไม่ได้เปิด  -1 ยังไม่รู้ (เพิ่งต่อสาย) เก็บเรื่องไว้ก่อน */
 const st=()=>{try{const m=net();return m?m.thaiState().sd:0}catch(e){return 0}};
 const okE=e=>Array.isArray(e)&&typeof e[0]==='string'&&!!MD[e[0]]&&typeof e[1]==='string'&&Number.isInteger(e[2])&&e[2]>0&&e[2]<=5000;
 const Q=()=>{if(!Array.isArray(S.sdw))S.sdw=[];return S.sdw},okP=()=>ob(S.sdp)&&typeof S.sdp.r==='string'&&Array.isArray(S.sdp.k)&&S.sdp.k.length>0&&S.sdp.k.every(okE),okF=()=>ob(S.sdf)&&typeof S.sdf.r==='string'&&!!I[S.sdf.id]&&S.sdf.L>0&&Array.isArray(S.sdf.m);
 const flags=m=>{const z=HOOK.mjz342?HOOK.mjz342(m):0;return(pcOn('lk')?'l':'')+(z>=1&&z<=5?'m'+z:'')+(m.pw?'w':'')+(Array.isArray(S.sec)&&S.sec.includes('sense')?'n':'')};
 /* อสูรตายหนึ่งตัว  คืนจริง = รับเรื่องไว้แล้ว เกมไม่ต้องสุ่มเอง */
 D.ask=m=>{try{if(halt()){D.n.hk++;return true}if(st()===0||/^pwboss/.test(m.k))return false;const q=Q(),f=flags(m),u=HOOK.uq?1:0,e=q.find(x=>x[0]===m.k&&x[1]===f&&x[3]===u&&!x[4]);if(e&&e[2]<5000)e[2]++;else q.push([m.k,f,1,u]);D.n.ask++;if(!D.old)D.old=Date.now();go();return true}catch(e){oops(e);return false}};
 const go=()=>{if(D.tm||D.fly||halt())return;const t=Date.now();D.tm=setTimeout(()=>{D.tm=0;send()},Math.max(0,D.at+D.GAP-t,D.wait-t))};
 /* ใส่ของของอสูรหนึ่งตัวตามผล R  ไม่มี R = เซิร์ฟเวอร์ไม่ได้เปิดแล้ว สุ่มในเครื่องด้วยทางเดิม (late = แต้มและภารกิจนับไปแล้วตอนล้ม) */
 const one=(k,f,R,u)=>{if(!MD[k])return;const z=/m(\d)/.exec(f),M={k,sd:2,R,late:1,mz:z?+z[1]:0,pw:f.includes('w')?1:0,x:S.x,y:S.y},run=()=>{dropG(M);autoLoot(M);(HOOK.dropH||[]).forEach(h=>{try{h(M)}catch(e){oops(e)}})};if(u)uqRun(run);else run()};
 const local=L=>L.forEach(e=>{if(okE(e))for(let i=0;i<e[2];i++){D.n.late++;try{one(e[0],e[1],undefined,e[3])}catch(x){oops(x)}}});
 const send=async()=>{if(D.fly||halt())return;const s=st();if(s===0){const L=(okP()?S.sdp.k:[]).concat(Q());S.sdp=null;S.sdw=[];D.old=0;return local(L)}if(s!==1)return;
  if(!okP()){S.sdp=null;const t=Date.now(),q=Q(),k=[];let n=0;for(let i=0;i<q.length&&n<D.MAX;i++){const e=q[i];if(!okE(e)){q.splice(i--,1);continue}if(e[4]>t)continue;const c=Math.min(e[2],D.MAX-n);k.push([e[0],e[1],c,e[3]?1:0]);n+=c;if(c===e[2])q.splice(i--,1);else e[2]-=c}if(!k.length)return;S.sdp={r:rid(),k}}
  const P=S.sdp;D.fly=D.at=Date.now();D.n.sent++;let v=null;try{v=await net().thaiDice({r:P.r,k:P.k.map(e=>e.slice(0,3))})}catch(e){}D.fly=0;if(!S.sdp||S.sdp.r!==P.r)return;
  if(v&&v.ok===1&&v.r===P.r&&Array.isArray(v.l)){D.fail=0;D.wait=0;S.sdp=null;const U=[];P.k.forEach(e=>{for(let i=0;i<e[2];i++)U.push(e[3])});v.l.forEach((x,i)=>{D.n.got++;try{one(x[0],x[1],ob(x[2])?x[2]:{},U[i])}catch(e){oops(e)}});D.old=Q().length?Date.now():0;if(D.old)go();return}
  if(v&&v.w==='mob'){S.sdp=null;const t=Date.now()+60000;P.k.forEach(e=>Q().push(e[0]===v.u?e.slice(0,4).concat(t):e));return go()}/* เซิร์ฟเวอร์ยังไม่รู้จักอสูรตัวนี้ ขอใหม่ทุกนาที */
  if(v&&v.w==='bad'){S.sdp=null;oops('เซิร์ฟเวอร์ไม่รับคำขอของตก');return local(P.k)}
  D.fail++;D.wait=Date.now()+Math.min(15000,1000*Math.pow(2,Math.min(4,D.fail)))};
 /* หลอมหรือจารึกหนึ่งครั้ง จ่ายเงินแล้วเท่านั้น  o: k ชนิด id ชิ้น L ชั้นที่จะได้ lk แปะยันต์ ps หินหลอม cur ชั้นเดิม ch โอกาส m วัตถุดิบ  หินรักษาวัตถุดิบ: เสียของเมื่อสำเร็จเท่านั้น */
 D.busy=()=>okF();const lose=o=>itx('forge,'+o.id+','+o.L,()=>o.m.forEach(x=>remN(x[0],x[1]))),cntI=id=>S.inv.reduce((a,x)=>a+(x&&x.id===id?x.q:0),0);
 D.forge=(o,cb)=>{if(st()!==1||okF())return false;o.r=rid();D.res=null;D.cb=cb||null;S.sdf=o;if(o.ps!=='cfgsafe'&&o.m.length)lose(o);D.n.fg++;D.fw=0;try{save()}catch(e){}ask2();return true};
 const ask2=async()=>{const o=S.sdf;if(D.ff||!okF()||halt())return;const s=st();if(s<0)return;let v=null;if(s===0)v={w:'off'};else{D.ff=Date.now();try{v=await net().thaiDice({r:o.r,f:[o.k,o.id,o.L,o.lk?1:0,o.ps||'']})}catch(e){}D.ff=0}if(!S.sdf||S.sdf.r!==o.r)return;
  if(v&&v.ok===1&&v.r===o.r)return fin(o,v.v?1:0);if(v&&(v.w==='off'||v.w==='bad')){D.n.loc++;return fin(o,Math.random()*100<(+o.ch||0)?1:0)}D.fw=Date.now()+2000};
 const fin=(o,v)=>{if(!ob(S.enh))S.enh={};if(!ob(S.ins))S.ins={};const e=o.k==='e',T=e?S.enh:S.ins,cb=D.cb;let w='';S.sdf=null;D.cb=null;if((T[o.id]|0)!==(o.cur|0)){v=0;w='ชั้นของชิ้นนี้เปลี่ยนไป ยกเลิกผลครั้งนี้'}
  if(e&&v&&o.ps==='cfgsafe'){if(o.m.every(x=>cntI(x[0])>=x[1]))lose(o);else{v=0;w='วัตถุดิบไม่ครบแล้ว การหลอมจึงไม่สำเร็จ'}}
  if(!e&&cb&&!w)return cb(v);if(v)T[o.id]=o.L;try{save()}catch(x){}if(e&&window.__FORGING){D.res={v,w};return}
  say(w||(e?'หลอม':'จารึก')+(v?'สำเร็จ ':'ล้มเหลว ')+I[o.id].n+(v?' ชั้น '+o.L:' ยังเป็นชั้น '+(o.cur|0)))};/* เปิดเกมใหม่ระหว่างรอผล บอกผลเมื่อได้คำตอบ */
 /* ตัวเดิน: ส่งเรื่องที่ค้าง */
 const tick=()=>{const t=Date.now();D.beat=t;if(halt()){if(D.hs==null)D.hs=D.n.sent;return}if(!S||!(S.hp>=0))return;if((okP()||Q().length)&&!D.fly&&!D.tm&&t>=D.wait)go();if(okF()&&!D.ff&&t>=(D.fw||0))ask2()};D.tick=tick;D.go=send;D.one=one;D.st=st;
 D.arm=()=>{clearInterval(D.iv);D.beat=Date.now();D.iv=setInterval(()=>{try{tick()}catch(e){oops(e)}},1000)};D.arm();
 const bad=()=>{const o=[],t=Date.now();if((HOOK.dropH||[]).length!==5)o.push('ตัวใส่ของตกไม่ครบ '+(HOOK.dropH||[]).length+' จาก 5');if(S.sdp&&!okP())o.push('เรื่องที่ส่งไปผิดรูป');if(S.sdw!=null&&(!Array.isArray(S.sdw)||S.sdw.some(e=>!okE(e))))o.push('เรื่องที่รอส่งผิดรูป');if(S.sdf&&!okF())o.push('การหลอมที่รอผลผิดรูป');if((D.fly&&t-D.fly>30000)||(D.ff&&t-D.ff>30000))o.push('คำขอค้าง');if(t-D.beat>30000&&t-(D.seen||t)<9000)o.push('ตัวเดินหยุด');D.seen=t;if(D.err>20)o.push('ผิดพลาด '+D.err+' ครั้ง '+D.last);if(halt()&&(D.tm||(D.hs!=null&&D.n.sent>D.hs)))o.push('เกมหยุดแล้วยังขอสุ่ม');return o};D.bad=bad;
 const hk=HOOK.dropH;D.fix=()=>{if((HOOK.dropH||[]).length!==5)HOOK.dropH=hk.slice();if(S.sdp&&!okP())S.sdp=null;if(!Array.isArray(S.sdw))S.sdw=[];S.sdw=S.sdw.filter(okE);if(S.sdf&&!okF()){S.sdf=null;D.res={v:0,w:'ผลหลอมเสียหาย ยกเลิกครั้งนี้'}}const t=Date.now();if(D.fly&&t-D.fly>30000)D.fly=0;if(D.ff&&t-D.ff>30000)D.ff=0;if(D.err>20)D.err=0;if(t-D.beat>30000)D.arm();if(halt()){if(D.tm){clearTimeout(D.tm);D.tm=0}D.hs=D.n.sent}};
 CHK.push(()=>bad().map(x=>'ผู้สุ่มของเซิร์ฟเวอร์: '+x));
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{const o=bad();if(!o.length)return;D.fix();if(!bad().length)fx.push(['sd342','ผู้สุ่มของเซิร์ฟเวอร์: '+o[0]+' ซ่อมแล้ว'])});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if((HOOK.dropH||[]).length!==5)is.push('ผู้สุ่มของเซิร์ฟเวอร์: ตัวใส่ของตกไม่ครบ');if(!/^[a-z0-9]{14}$/.test(rid()))is.push('ผู้สุ่มของเซิร์ฟเวอร์: เลขคำขอผิดรูป');if(!/^l?(m[1-5])?w?n?$/.test(flags({x:S.x,y:S.y})))is.push('ผู้สุ่มของเซิร์ฟเวอร์: ธงของอสูรผิดรูป')}catch(e){is.push('ผู้สุ่มของเซิร์ฟเวอร์: ตรวจไม่ได้ '+e.message)}});
}
//#endregion [game 003155]
