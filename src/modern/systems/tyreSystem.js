/* ===== รอบ 335 ไฟล์ src/modern/systems/tyreSystem.js เสียงล้อรถตามพื้นจริง โช้ค แอ่งน้ำ แผ่นเหล็ก และยางลาก ของรถ 17 รุ่นทุกคัน ทุกโลก
   คำสั่งผู้บงการ 26 ธ.ค. 2569 04:03: รถเหยียบพื้นต่างๆ ต้องต่างกัน ห้ามมั่ว / ในรถกับนอกรถคนละเสียง / แต่ละคันไม่เหมือนกัน คันใหญ่คือคันใหญ่ คันเล็กคือคันเล็ก / หลุมบ่อกระแทกตามคัน มีเสียงโช้คโยก
     ฝนตกเหยียบน้ำตามพื้นที่ น้ำเยอะเหยียบเยอะ / ทางเหล็ก ล้อหน้าโดนก่อน ล้อหลังโดนทีหลัง / เบรกลากตามสถานที่ ยิ่งเร็วยิ่งลาก ยิ่งแรงน้ำยิ่งกระเด็น / ผู้เล่นทุกคนได้ยินเหมือนกัน คนนอกรถแบบหนึ่ง คนในรถแบบหนึ่ง (แกนกลาง)
   หลักการ: ตัวคิดเดียว (axle) ใช้กับรถทุกคัน ทั้งคันที่เราขับ คันที่เรานั่ง และคันของคนอื่นที่วิ่งผ่าน ทุกอย่างคิดจากช่องที่ล้อเหยียบ พื้นจริง และฝนตามเวลาเซิร์ฟเวอร์ ทุกเครื่องจึงได้หลุมเดียวกัน แอ่งเดียวกัน เสียงเดียวกัน
     ไม่ส่งข้อมูลออนไลน์เพิ่มแม้แต่ไบต์เดียว (ตำแหน่งรถส่งอยู่แล้ว ยางลากใช้รหัส mwrcbk เดิมของรอบ 228)
   1 ล้อ 4 จุด: เพลาหน้าและเพลาหลังห่างกันตามความยาวรถ ซ้ายขวาห่างตามความกว้างรถ แต่ละล้อถามพื้นของช่องตัวเอง ล้อหน้าขึ้นหญ้าก่อนล้อหลังตามมา เสียงค่อยๆ เปลี่ยนทีละล้อ
   2 เสียงบดพื้น (mix) เล่นวนตามพื้นใต้ล้อ ดังและสูงขึ้นตามความเร็ว / ในรถ = เสียงในห้องโดยสารจริง บวกเสียงข้างนอกที่ลอดตัวถังตามความเงียบของรถคันนั้น เปิดกระจกแล้วเสียงข้างนอกเข้ามา
   3 เสียงกระแทก (hit) หลุม แผ่นเหล็ก ฝาท่อ รอยต่อถนนคอนกรีต ขอบทางเท้า แผ่นไม้ แอ่งน้ำ ดังทีละเพลาตรงเวลาที่ล้อถึง ที่ตำแหน่งของล้อนั้น
   4 ยางลาก: ถนนแห้งยางร้อง ถนนเปียกไถลฟู่ กรวดและดินครูด ดังตั้งแต่เริ่มเบรกแรงจนรถหยุด หยุดแล้วโช้คโยกคืน
   ห้าม: Math.random กับสิ่งที่ทุกเครื่องต้องได้ยินตรงกัน / เล่นเสียงบดพื้นโดยไม่มีรถวิ่งอยู่ / อ่านตำแหน่งหูเอง (ใช้ HOOK.spAt เท่านั้น เพราะส่องกล้องได้) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const DXF=[0,1,1,1,0,-1,-1,-1],DYF=[-1,-1,0,1,1,1,0,-1];
 const TY={err:0,n:0,hits:0,drop:0,opn:0,cls:0,wT:0,sk:0,log:null};
 const bad=(w,e)=>{TY.err++;MW.er('tyre',w,e)};
 const CS=()=>MW.sys.car,WX=()=>MW.sys.wx,E2=()=>{try{return typeof HOOK!=='undefined'&&HOOK.eng2||null}catch(e){return null}};
 const cl=(v,a,b)=>v<a?a:v>b?b:v;
 const hs=(a,b,c)=>{let h=(Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,2246822519))|0;h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);return ((h^(h>>>16))>>>0)/4294967296};/* ตัวสุ่มจากพิกัดแบบเดียวกับระบบอากาศ ทุกเครื่องได้ผลเดียวกัน */
 /* ---------- รถแต่ละรุ่น (ชื่อรุ่นตรงกับ k ในตาราง CT ของ carSystem.js) ----------
    rr ความสูงของเสียงล้อ (ล้อใหญ่ทุ้ม) ge ดังนอกรถ gi ดังในรถ in เสียงห้องโดยสาร (1 รถเล็ก 2 รถใหญ่) hv ตัวหนัก (โครงเหล็ก) br ความสูงของเสียงกระแทก bg ความแรงของการกระแทก
    rb โช้คโยกคืนหลังกระแทกกี่วินาที (นิ่มช้า แข็งเร็ว) rg ความดังตอนโยกคืน sk แหนบหรือช่วงล่างร้องเอี๊ยด skr ความสูงของเสียงเอี๊ยด rt กระบะหรือโครงสั่น */
 const CAR={
  eco:{rr:1.14,ge:.8,gi:.95,in:1,hv:0,br:1.16,bg:.85,rb:.15,rg:.4,sk:.3,skr:1.15,rt:0},
  mid:{rr:1.02,ge:.86,gi:.72,in:1,hv:0,br:1,bg:.75,rb:.19,rg:.4,sk:.12,skr:1,rt:0},
  van:{rr:.88,ge:1,gi:.95,in:2,hv:.35,br:.86,bg:.95,rb:.22,rg:.5,sk:.3,skr:.86,rt:.22},
  trk:{rr:.68,ge:1.35,gi:1.1,in:2,hv:1,br:.74,bg:1.3,rb:.26,rg:.6,sk:.5,skr:.66,rt:.9},
  lux:{rr:.95,ge:.74,gi:.36,in:1,hv:0,br:.78,bg:.48,rb:.3,rg:.5,sk:0,skr:1,rt:0},
  spt:{rr:1.08,ge:1.12,gi:1.12,in:1,hv:0,br:1.3,bg:1.05,rb:.1,rg:.2,sk:0,skr:1,rt:0},
  bus:{rr:.75,ge:1.22,gi:.85,in:2,hv:.75,br:.8,bg:1.05,rb:.34,rg:.6,sk:.25,skr:.75,rt:.5},
  pkp:{rr:.86,ge:1.08,gi:1,in:2,hv:.45,br:.92,bg:1.1,rb:.17,rg:.5,sk:.6,skr:.92,rt:.45},
  suv:{rr:.92,ge:.98,gi:.55,in:1,hv:.15,br:.88,bg:.7,rb:.25,rg:.5,sk:.08,skr:.9,rt:0},
  /* รอบ 402 */
  rig:{rr:.6,ge:1.5,gi:1.05,in:2,hv:1,br:.66,bg:1.4,rb:.32,rg:.6,sk:.55,skr:.6,rt:1},
  dmp:{rr:.64,ge:1.42,gi:1.1,in:2,hv:1,br:.7,bg:1.35,rb:.28,rg:.6,sk:.5,skr:.63,rt:1},
  v8p:{rr:.85,ge:1.1,gi:.95,in:2,hv:.45,br:.9,bg:1.05,rb:.17,rg:.5,sk:.5,skr:.9,rt:.45},
  mus:{rr:1.04,ge:1.14,gi:1.05,in:1,hv:0,br:1.22,bg:1,rb:.12,rg:.25,sk:0,skr:1,rt:0},
  sup:{rr:1.12,ge:1.15,gi:1.15,in:1,hv:0,br:1.36,bg:1.1,rb:.08,rg:.15,sk:0,skr:1,rt:0},
  por:{rr:1.1,ge:1.1,gi:1.08,in:1,hv:0,br:1.32,bg:1.05,rb:.09,rg:.18,sk:0,skr:1,rt:0},
  ast:{rr:1,ge:1,gi:.55,in:1,hv:0,br:1.05,bg:.75,rb:.18,rg:.35,sk:0,skr:1,rt:0},
  tun:{rr:1.06,ge:.98,gi:1,in:1,hv:0,br:1.14,bg:.95,rb:.12,rg:.3,sk:.15,skr:1.05,rt:0}};
 const F=(k,i)=>'r_ty'+k+'_'+i;
 /* ---------- ชนิดพื้นใต้ล้อ: [ไฟล์ลูป ความดัง ความสูง ตัดแหลม กำลังของความเร็ว ความสะเทือนในรถ ยางลาก (sq ร้อง gb ครูด) โอกาสสะดุดต่อช่อง 2x2] ---------- */
 /* ลูปกรวด ดิน หญ้า ลุยน้ำ แอ่งใหญ่ และโช้คตอนข้ามขอบ เป็นไฟล์ชุดเดียวกับที่รถในจราจรและมอเตอร์ไซค์ใช้ (รอบ 334 336) ความดังตั้งตามค่าเฉลี่ยของแต่ละไฟล์ sl = ทางเท้าและลานกระเบื้อง แผ่นคอนกรีตมีร่องถี่ */
 const GV='r_mwtygvl_1',DT='r_mwtydrt_1',GA='r_mwtygra_1',MD='r_mwtymud_1',PD='r_mwtypud_1',SU='r_mwtysus_1',EXT=[GV,DT,GA,MD,PD,SU];
 const GR={rd:[F('rd',1),1,1,0,.95,1,'sq',.005],sl:[F('rd',1),.95,1.06,0,.85,1.15,'sq',.012],cb:[F('cb',1),.95,1,0,.8,1.25,'sq',.012],gv:[GV,1.47,1,0,.7,1.35,'gb',.05],dt:[DT,1.48,.92,7000,.7,1.2,'gb',.045],gr:[GA,.95,.95,0,.75,1.05,'gb',.04],
  sd:[DT,.87,.7,1900,.6,.8,'gb',.02],wd:[F('rd',1),.9,.8,1500,.9,1.2,'sq',0],md:[MD,1.44,.88,5000,.6,.9,'gb',.03],wa:[MD,1.4,.95,0,.7,.8,'gb',.02]};
 const WT=F('wt',1),SQ=F('sq',1),GB=F('gb',1),IN=[F('in',1),F('in',2)];
 const SETS={stone:'cb',dirt:'dt',grass:'gr',tallgrass:'gr',leaves:'gr',woods:'gr',dryleaf:'gr',gravel:'gv',wood:'wd',mud:'md',sand:'sd',snow:'sd',water:'wa',wade:'wa',splash:'wa'};
 const KC=new Map();/* ชื่อพื้น ไป ชนิดพื้นใต้ล้อ */
 const clsOf=k0=>{const k=String(k0||'').replace(/_[wp]$/,'');let c=KC.get(k);if(c)return c;
   const U=window.__AUDIO,P=U&&U.FSURF&&U.FSURF[k];if(!P)return 'rd';
   if(/^m[56]/.test(k))c=/grass|lawn/.test(k)?'gr':/gravel/.test(k)?'gv':/road|cross|yard|plaza_(?!condo)/.test(k)?'rd':/^m5(wod|hwd|dek)$/.test(P.set)?'wd':/brick/.test(k)?'cb':'sl';
   else{c=SETS[P.set]||'cb'}KC.set(k,c);return c};
 /* ---------- ของบนพื้น (ทุกเครื่องคิดได้จุดเดียวกัน): st แผ่นเหล็กขวางถนนเลียบเมืองแผ่นเดิมที่จราจรทับอยู่แล้ว (รอบ 220) และแผ่นเหล็กปิดท่อในซอย / mh ฝาท่อเหล็กบนถนน / ho หลุม (จุดต่ำของพื้นตัวเดียวกับแอ่งน้ำ ฝนตกหลุมจึงมีน้ำก่อน) ---------- */
 const low=(x,y)=>{const w=WX();return w&&w.low?w.low(x,y):hs(77,x>>1,y>>1)};
 const plX=()=>{const A=MW.sys.audio,W0=MW.sys.world;return A&&A.PLT&&W0?W0.X0+A.PLT.x:-9};
 const GC=new Map();let gcT=0;
 const ground=(x,y)=>{const now=Date.now();if(now-gcT>2500||GC.size>900){GC.clear();gcT=now}const key=x*65536+y;let g=GC.get(key);if(g)return g;
   const k=window.__SURF&&window.__SURF.at?String(window.__SURF.at(x,y)||''):'',b=k.replace(/_[wp]$/,''),c=clsOf(k),lo=low(x,y);let w=0,p=0;
   if(/^m[56]/.test(b)){const X=WX(),z=X&&X.OPEN&&X.OPEN[b]?X.cur(X.rgAt(x,y)):null;if(z){w=cl(z.W,0,1);if(/_p$/.test(k))p=cl((1-lo/Math.max(.02,z.U*.24))*.75+.25,.15,1)*(.45+.55*cl(z.U,0,1))}}/* p น้ำลึกแค่ไหน 0 ถึง 1: ยิ่งต่ำยิ่งลึก ฝนยิ่งสะสมยิ่งลึก */
   if(c==='wa'){w=1;p=.8}else if(c==='md')w=Math.max(w,.6);
   let f='';if(b==='m5road_main'&&x===plX())f='st';else if(/^m[56]road_(vil|soi)$/.test(b)&&hs(93,x>>1,y>>1)<.0035)f='st';else if((c==='rd'||c==='sl')&&!/plaza/.test(b)&&hs(91,x>>1,y>>1)<.006)f='mh';else if(lo<GR[c][7]*(/road_main/.test(b)?.6:/road_(vil|soi)/.test(b)?1.6:1))f='ho';
   g={k:b,c,w,p,f,id:f==='st'&&b==='m5road_main'?x:((x>>1)*65536+(y>>1)),lo,cc:c==='rd'&&/^m[56]road/.test(b)};GC.set(key,g);return g};
 /* ---------- เส้นทางของรถหนึ่งคัน ---------- */
 const TR=new Map(),MAXT=6,NHIT=14,NLP=18,NLO=12;let HN=[];/* NLP ลูปทั้งหมด NLO ของรถที่เราไม่ได้นั่ง รถที่เรานั่งจึงมีช่องว่างเสมอ */
 const mk=(id,k,T,o)=>Object.assign({id,k,T,Q:CAR[k]||CAR.mid,p:[],g:[null,null],v:0,x:NaN,y:NaN,h:0,lt:0,dt:200,hw:[],sk:0,skV:0,pk:0,vo:new Map(),ht:{},in:0,wp:0,own:0,seen:Date.now(),o:null},o||{});
 const axf=T=>T.fr,axr=T=>Math.max(1,T.L-T.fr-1-(T.L>=7?2:1));/* ช่องของเพลาหน้าและเพลาหลังนับจากที่นั่งคนขับ */
 const cab=(tr,q)=>{const c=tr.T.cab,o=cl(+tr.wp||0,0,1);return {g:c[0]+(1-c[0])*o*.9,lp:o>=.98?0:Math.round(c[1]+(14000-c[1])*o*o)}};
 /* เสียงหนึ่งครั้ง: ในรถ = ตรงหู ซ้ายขวาตามล้อ ทึบตามตัวรถ / นอกรถ = ที่ตำแหน่งของล้อ */
 const play=(tr,f,g,pr,lp,at,x,y,pan,lo)=>{const H=E2();if(!H||!(g>.008))return false;const now=Date.now();HN=HN.filter(t=>t>now);if(HN.length>=(tr.in?lo?8:NHIT:lo?5:NHIT-4)){TY.drop++;return false}
   if(!H.buf(f)){H.want(f);return false}let G=g,P=pan,L=lp||0,bus;
   if(tr.in){G*=H.med?H.med():1;bus='skill'}else{const p=HOOK.spAt?HOOK.spAt(x,y,tr.T.rx):null;if(!p||p.g<.02)return false;G*=p.g;P=cl(p.pan||0,-.9,.9);bus=tr.own?'amb':'pl'}
   const o={g:Math.min(1,G),pr:cl(pr,.45,2.2),pan:P,at:Math.max(0,at||0),att:.003,rel:.08,bus};if(L>0)o.lp=L;const h=H.env(f,o);if(!h)return false;HN.push(now+(at||0)*1000+350);TY.hits++;return true};
 const note=(tr,a)=>{if(TY.log&&TY.log.length<4000)TY.log.push(Object.assign({t:Date.now(),id:tr.id,k:tr.k,in:tr.in},a))};/* ชุดทดสอบเปิดใช้ */
 /* เหตุการณ์ของเพลาหนึ่งเพลา ax 0 หน้า 1 หลัง sd ล้อที่โดน -1 ซ้าย 1 ขวา 0 ทั้งคู่ s แรง 0 ถึง 1 at อีกกี่วินาที */
 const hit=(tr,kd,ax,sd,s,at,x,y,g)=>{const now=Date.now()+at*1000,kk=kd+ax,mg=kd==='wa'?85:kd==='jt'?110:55;if(now-(tr.ht[kk]||0)<mg)return;tr.ht[kk]=now;
   const Q=tr.Q,v=tr.v,sp=cl(.3+v/17,.3,1.5),pan=sd*.34,back=ax&&tr.in?.82:1,C9=tr.in?cab(tr):null,vr=hs(g?g.id:x*3+y,ax,5),big=Q.hv,W=Q.br;note(tr,{kd,ax,sd,s,at:now,v,x,y});
   const ex=(f,gg,pr,lp,dl,lo)=>play(tr,f,gg*(C9?Math.max(/^(wa|st|mh)$/.test(kd)?.45:.32,C9.g*1.7):1)*back,pr,C9?(C9.lp?Math.min(lp||20000,Math.max(900,C9.lp*1.5)):lp||0):lp||0,at+(dl||0),x,y,pan,lo);/* เสียงข้างนอกที่ลอดเข้าตัวรถ */
   const inn=(f,gg,pr,lp,dl)=>tr.in?play(tr,f,gg*back,pr,ax?Math.min(lp||20000,5200):lp||0,at+(dl||0),x,y,pan):false;/* เสียงโครงรถในห้องโดยสาร */
   const body=(q,ls)=>{const z=q*Q.bg*sp;/* แรงกระแทกขึ้นช่วงล่าง: ในรถได้ยินโช้ค นอกรถได้ยินล้อกระแทก รถหนักมีโครงเหล็ก */
     if(tr.in){inn(F('bp',vr<.5?1:2),.95*z*(1-.45*big),W,Q.bg<.6?1400:0);if(big>.3)inn(F('hv',1),.8*z*big,W*1.05,2600)}
     else{ex(F('bx',vr<.5?1:2),.95*z*(1-.4*big),W,0);if(big>.3)ex(F('hv',1),.95*z*big,W*1.05,0)}
     if(ls)return;if(Q.rt>0&&q>.35)(tr.in?inn:ex)(F('hv',2),.5*z*Q.rt,W*1.1,tr.in?3200:0,.03);
     if(q>.35){(tr.in?inn:ex)(tr.in?F('bp',3):F('bx',vr<.5?2:1),.4*z*Q.rg,W*.86,tr.in?1600:900,Q.rb);/* โช้คโยกคืน */
       if(Q.sk>0&&vr<.35+Q.sk*.6)(tr.in?inn:ex)(F('sk',vr<.3?1:2),.34*Q.sk*Math.min(1.1,z+.2),Q.skr,tr.in?5000:0,Q.rb*.6)}};
   if(kd==='ho')body(s);
   else if(kd==='st'){ex(F('pl',ax?2:1),.95*sp*(.75+.35*Q.bg),W<.9?.86:W>1.1?1.1:1,0);if(tr.in)inn(F('bp',1),.3*sp*Q.bg,W,1500)}
   else if(kd==='mh'){ex(F('mh',ax?2:1),.85*sp*(.7+.4*Q.bg),W<.9?.88:W>1.1?1.08:1,0);if(tr.in)inn(F('bp',1),.26*sp*Q.bg,W,1500)}
   else if(kd==='kb'){body(s,s<.4);if(tr.in)inn(SU,.5*Q.bg*sp*s,W,0,.015)}
   else if(kd==='jt'){if(v<34)(tr.in?inn:ex)(tr.in?F('bp',1):F('bx',1),(tr.in?1:1.13)*s*Math.min(1,sp)*Q.bg*(1+big*.4),W*.95,tr.in?1100:1000,0,1)}
   else if(kd==='pk'){(tr.in?inn:ex)(F('bx',ax?2:1),.3*Math.min(1.1,sp)*Q.bg,W*.84,tr.in?1000:2600,0,1)}
   else if(kd==='wa'){const q=s*cl(v/13,.12,1.25),f=q<.24?1:q<.62?2:3;ex(f===3?PD:F('sp',f),cl(.2+q*.9,.2,1.15)*(.85+.25*big),W<.9?.86:W>1.1?1.12:1,0);if(tr.in&&q>.3)inn(F('bp',2),.22*q*Q.bg,W*.8,700)}
   else if(kd==='rk'){body(s*.8,1);if(Q.sk>0)(tr.in?inn:ex)(F('sk',ax?1:2),.42*Q.sk,Q.skr*.95,tr.in?5000:0,.05);(tr.in?inn:ex)(tr.in?F('bp',3):F('bx',2),.3*Q.bg,W*.8,tr.in?1500:900,Q.rb)}};
 /* ล้อของเพลา ax มาถึงช่อง c (ล้อขวา) และล้อซ้าย เทียบกับพื้นก่อนหน้าของล้อเดียวกัน */
 const axle=(tr,ax,x,y,h,at)=>{const lx=x+DYF[h]*(tr.T.W-1),ly=y-DXF[h]*(tr.T.W-1),R=ground(x,y),L=ground(lx,ly),o=tr.g[ax];tr.g[ax]=[R,L];if(!o)return;
   const ent=[[R,o[0],1,x,y],[L,o[1],-1,lx,ly]],ev={};ent.forEach(e=>{const g=e[0],q=e[1];
     const add=(k,s)=>{const w=ev[k];if(w){w.s=Math.min(1,Math.max(w.s,s)*1.15);w.sd=0;w.x=(w.x+e[3])/2;w.y=(w.y+e[4])/2}else ev[k]={s,sd:e[2],x:e[3],y:e[4],g}};
     if(g.f&&!(q.f===g.f&&q.id===g.id))add(g.f,g.f==='ho'?cl(.45+.5*(1-g.lo/Math.max(.001,GR[g.c][7]*1.6))+(g.p?.1:0),.4,1):1);
     if(g.p>0&&!(q.p>0&&q.id===g.id))add('wa',g.p);
     if(g.c!==q.c&&(g.c==='rd'||q.c==='rd'))add('kb',/cb|sl/.test(g.c+q.c)?.5:g.c==='wa'||q.c==='wa'?.3:.38);
     if(g.c==='wd'&&((e[3]+e[4])&1)===0)add('pk',.6)});
   {const al=h===2||h===6?x:y;if(R.cc&&L.cc&&al%10===0)ev.jt={s:.3,sd:0,x,y,g:R};else if((R.c==='sl'||L.c==='sl')&&al%3===0)ev.jt={s:.17,sd:R.c===L.c?0:R.c==='sl'?1:-1,x,y,g:R}}/* รอยต่อถนนคอนกรีตทุก 10 เมตร ร่องแผ่นทางเท้าทุก 3 เมตร */
   if(ev.st||ev.mh||ev.ho)delete ev.jt;for(const k in ev){const e=ev[k];hit(tr,k,ax,e.sd,e.s,at,e.x,e.y,e.g)}};
 /* รถเลื่อนไปหนึ่งช่อง: เพลาหน้าคิดจากหัวรถ เพลาหลังตามทางที่รถผ่านมาจริง */
 const step=(tr,x,y,h,rear,at)=>{tr.p.push([x,y,h]);if(tr.p.length>14)tr.p.shift();tr.x=x;tr.y=y;tr.h=h;TY.n++;const T=tr.T,f=axf(T),r=axr(T);
   const q=rear||tr.p[tr.p.length-1-r]||[x-DXF[h]*r,y-DYF[h]*r,h];axle(tr,0,x+DXF[h]*f,y+DYF[h]*f,h,at);axle(tr,1,q[0],q[1],q[2],at)};
 /* ---------- ลูปเสียงบดพื้นและยางลากของรถหนึ่งคัน ---------- */
 const vStop=(o,q)=>{try{const t=o.c.currentTime;o.g.gain.cancelScheduledValues(t);o.g.gain.setTargetAtTime(0,t,q?.03:.1);o.s.stop(t+(q?.2:.7))}catch(e){}TY.cls++};
 const vOpen=(f,bus)=>{const H=E2(),c=H&&H.c();if(!c)return null;const b=H.buf(f);if(!b){H.want(f);return null}const s=c.createBufferSource(),l=c.createBiquadFilter(),g=c.createGain(),pn=c.createStereoPanner?c.createStereoPanner():null;s.buffer=b;s.loop=true;const lp=H.lp(f);if(lp&&lp[1]>lp[0]&&lp[1]<=b.duration){s.loopStart=lp[0];s.loopEnd=lp[1]}
   l.type='lowpass';l.frequency.value=20000;g.gain.value=0;s.connect(l);l.connect(g);(pn?g.connect(pn):g).connect(H.bus(c,bus));s.start(c.currentTime,lp?lp[0]+Math.random()*(lp[1]-lp[0])*.9:0);s.onended=()=>{try{s.disconnect();l.disconnect();g.disconnect();if(pn)pn.disconnect()}catch(e){}};TY.opn++;return {s,l,g,pn,c,f,bus,t:Date.now(),w:1}};
 const nLp=()=>{let n=0;TR.forEach(t=>{n+=t.vo.size});return n};
 /* ขอช่องลูปให้รถคันนี้ เต็มแล้วเอาลูปที่เบากว่าครึ่งของรถคันอื่นออก คันใกล้ได้ก่อนคันไกล */
 const room=(tr,g)=>{if(tr.in)return nLp()<NLP;let n=0,q=null;TR.forEach(t=>{if(t.in)return;n+=t.vo.size;t.vo.forEach((o,f)=>{if(!q||o.w<q.o.w)q={t,o,f}})});if(n<NLO)return true;if(!q||q.o.w>=g*.5)return false;vStop(q.o,1);q.t.vo.delete(q.f);return true};
 const want=(D,f,g,r,lp)=>{if(!(g>0))return;const o=D.get(f);if(o){const s=o.g+g;o.r=(o.r*o.g+r*g)/s;o.lp=o.lp&&lp?Math.max(o.lp,lp):0;o.g=s}else D.set(f,{g,r,lp:lp||0})};
 /* เสียงที่รถคันนี้ควรดังตอนนี้: ไฟล์ ไป ความดัง ความสูง ตัดแหลม (คิดอย่างเดียว ไม่เล่น ชุดทดสอบเรียกได้) */
 const mix=tr=>{const D=new Map(),v=tr.v,Q=tr.Q;if(!(v>.25))return D;const C9=tr.in?cab(tr):null,vis=C9?Math.min(1,C9.g*1.35):1,lpo=C9?C9.lp:0,vs=cl(v/20,0,1.7);let ru=0,wet=0,sq=0,gb=0;
   const W=[];[0,1].forEach(a=>{const g=tr.g[a];if(g)W.push(g[0],g[1])});if(!W.length)return D;const n=W.length;
   W.forEach(g=>{const q=GR[g.c],e=Math.pow(cl(v/16,0,1.75),q[4]),d=g.c==='rd'||g.c==='sl'||g.c==='cb'?g.w*.75:0;want(D,q[0],.4*q[1]*Q.ge*e*(1-d)*vis/n,q[2]*Q.rr*(.74+.42*vs),Math.min(q[3]||20000,lpo||20000)%20000);
     if(d>0)wet+=.46*Q.ge*Math.pow(cl(v/16,0,1.75),.85)*d*(1+g.p*.5)/n;if(g.p>0&&g.c!=='wa'&&g.c!=='md')want(D,MD,.42*Q.ge*g.p*cl(v/12,.15,1.2)*vis*1.7/n,.95*Q.rr*(.8+.35*vs),lpo);ru+=q[5]/n;
     if(tr.sk){const z=q[6]==='sq'?1-g.w*.85:0;sq+=z/n;gb+=(q[6]==='gb'?1:0)/n;if(z<1&&q[6]==='sq')wet+=.4*g.w*cl(v/15,.25,1.2)/n}});
   if(wet>0)want(D,WT,wet*vis,Q.rr*(.78+.45*vs)*(tr.sk?1.12:1),lpo);
   if(tr.sk){const k=cl(.3+v/24,.3,1.1),th=C9?Math.max(3200,lpo||20000)%20000:0,vg=C9?Math.max(.55,vis):1;if(sq>.02)want(D,SQ,.62*sq*k*vg,(.8+.3*cl(v/28,0,1.2))*(Q.hv>.6?.8:Q.rr>1.05?1.08:1),th);if(gb>.02)want(D,GB,.8*gb*k*vg,(.75+.4*cl(v/22,0,1.2))*(.6+.4*Q.rr),th)}
   if(tr.in)want(D,IN[Q.in-1],.5*Q.gi*ru*Math.pow(cl(v/17,0,1.6),.85),(.8+.34*vs)*(.55+.45*Q.rr),0);return D};
 const voices=tr=>{const D=mix(tr),bus=tr.in?'skill':tr.own?'amb':'pl',H=E2(),md=tr.in&&H&&H.med?H.med():1,now=Date.now();let p=null;if(!tr.in){p=HOOK.spAt?HOOK.spAt(tr.x,tr.y,tr.T.rx):null;tr.pg=p?p.g:0;if(!p||p.g<.015)D.clear()}
   D.forEach((d,f)=>{let o=tr.vo.get(f);if(o&&o.bus!==bus){vStop(o,1);tr.vo.delete(f);o=null}const g=Math.min(.95,d.g*(tr.in?md:p.g));if(!o){if(g<.012||!H||!H.buf(f)&&(H.want(f),1)||!room(tr,g))return;o=vOpen(f,bus);if(!o)return;tr.vo.set(f,o)}
     const t=o.c.currentTime;o.g.gain.setTargetAtTime(g,t,f===SQ||f===GB?.05:.09);o.s.playbackRate.setTargetAtTime(cl(d.r,.45,2.1),t,.12);o.l.frequency.setTargetAtTime(d.lp>0?cl(d.lp,300,20000):20000,t,.1);if(o.pn)o.pn.pan.setTargetAtTime(tr.in?0:cl(p.pan||0,-.9,.9),t,.1);o.t=now;o.w=g});
   tr.vo.forEach((o,f)=>{if(!D.has(f)){vStop(o);tr.vo.delete(f)}})};
 const kill=(id,q)=>{const t=TR.get(id);if(!t)return;t.vo.forEach(o=>vStop(o,q));t.vo.clear();TR.delete(id)};
 const all=()=>{Array.from(TR.keys()).forEach(k=>kill(k,1))};
 /* ---------- เบรกแรง: เริ่มลาก (sk) จนหยุดหรือปล่อยเบรก หยุดสนิทแล้วโช้คโยก ---------- */
 const skid=(tr,v0)=>{if(!tr)return false;const H=E2();if(!H||!H.buf(SQ)||!H.buf(GB)){if(H){H.want(SQ);H.want(GB)}return false}tr.skV=Math.max(tr.sk?tr.skV:0,v0||0,tr.v,4);if(!tr.sk){TY.sk++;tr.skD=0;tr.sk0=Date.now();note(tr,{kd:'sk',v:tr.skV})}tr.sk=Date.now();tr.skL=0;tr.skm=99;tr.skR=0;return true};
 const RLM=7,RLT=300;/* รถคนอื่น: เร็วกว่าที่รถรุ่นนั้นควรเหลือถ้ายังเบรกอยู่กี่เมตรต่อวินาที นานกี่มิลลิวินาที จึงถือว่าปล่อยเบรกแล้ว */
 /* ระยะที่รถซึ่งเบรกค้างอยู่ไปได้ไกลสุดตั้งแต่เริ่มลาก (รอบ 354): ตำแหน่งขาดช่วงแล้วความเร็วที่จำไว้ค้างสูง ไม่ใช่หลักฐานว่าปล่อยเบรก ต้องวิ่งไกลเกินระยะเบรกจริงด้วย */
 const brkD=(tr,ms)=>{const a=tr.T.ab,v=Math.max(4,tr.skV),t=Math.min(ms/1000,v/a);return v*t-a*t*t/2};
 const rock=tr=>{tr.sk=0;tr.skL=0;hit(tr,'rk',0,0,cl(tr.skV/16,.35,1),.02,tr.x+DXF[tr.h]*axf(tr.T),tr.y+DYF[tr.h]*axf(tr.T),null)};
 /* skL (รอบ 353 ช่วยรอบ 354 B354-07): เน็ตกระตุกตอนเริ่มเบรก ความเร็วที่จำไว้ต่ำกว่าจริง จึงคิดว่าปล่อยเบรกก่อนเวลาได้ จำไว้ก่อน ถ้ารถหยุดในเวลาและระยะเบรกจริง แปลว่าเบรกจนหยุด โช้คต้องโยก */
 const skEnd=(tr,now,br)=>{if(!tr.sk){if(tr.skL&&tr.v<=.6&&now-tr.skL<(tr.skV+RLM)/Math.max(3,tr.T.ab)*1000+2300&&tr.skD<=(tr.skV+RLM)*(tr.skV+RLM)/2/Math.max(3,tr.T.ab)+RLM)rock(tr);else if(tr.skL&&(tr.v<=.6||now-tr.skL>12000))tr.skL=0;return}if(br===undefined&&now-tr.sk<1500&&tr.v>tr.skV)tr.skV=tr.v;const mx=tr.skV/Math.max(3,tr.T.ab)*1000+(br===undefined?2300:500);tr.skm=Math.min(tr.skm||99,tr.v);if(br===undefined?tr.v>Math.max(0,tr.skV-tr.T.ab*(now-tr.sk)/1000)+RLM&&now-tr.lt<330&&tr.skD>brkD(tr,now-tr.sk0)+RLM:tr.v>tr.skm*1.3+1.5){if(!tr.skR)tr.skR=now;if(br!==undefined||now-tr.skR>RLT){if(br===undefined)tr.skL=tr.sk;tr.sk=0;tr.skR=0;return}}else tr.skR=0;/* ปล่อยเบรกแล้วเร่งต่อ (ตำแหน่งของรถคนอื่นมาเป็นก้อน ความเร็วที่วัดได้กระโดดชั่วครู่ ต้องเร็วขึ้นจริงต่อเนื่อง) */if(tr.v<=.6){rock(tr);return}if(br===0||(br===undefined&&now-tr.sk>mx)){tr.sk=0;tr.skR=0}};
 /* ---------- รถที่เราขับ: carSystem.js เรียกทุกช่องที่รถเลื่อน (ownStep) และทุก 50 มิลลิวินาที (ownTick) ---------- */
 const own=()=>{const C9=CS(),C=C9&&C9.C;if(!C||!C.has||!C.on)return null;const T=C9.TY();let t=TR.get('own');if(t&&t.k!==T.k){kill('own',1);t=null}if(!t){t=mk('own',T.k,T,{own:1,in:1});TR.set('own',t)}return t};
 const ownStep=(rear,i)=>{try{const t=own();if(!t)return;const C=CS().C;t.v=C.v;step(t,C.x,C.y,C.h,rear,C.v>0?i/C.v:0)}catch(e){bad('ล้อรถของเรา',e)}};
 const ownTick=(now,br)=>{try{const C9=CS(),C=C9&&C9.C;if(!C||!C.has||!C.on){if(TR.has('own'))kill('own');return}const t=own();t.v=C.v;t.wp=C.wp;t.seen=now;if(!t.g[0]&&Number.isFinite(C.x)&&C.v>0)step(t,C.x,C.y,C.h,null,0);skEnd(t,now,br>=3?1:0);voices(t)}catch(e){bad('เสียงล้อรถของเรา',e)}};
 const ownSkid=v=>{const t=own();return t?skid(t,v):false};
 /* ---------- รถของคนอื่น และรถที่เรานั่งเป็นผู้โดยสาร: คิดจากตำแหน่งที่ส่งมาอยู่แล้ว ก้าวระหว่างสองตำแหน่งกระจายตามเวลา ล้อจึงถึงแผ่นเหล็กทีละเพลาเหมือนเครื่องคนขับ ---------- */
 const follow=(t,x,y,now)=>{if(!Number.isFinite(x)||!Number.isFinite(y))return;x=Math.round(x);y=Math.round(y);t.seen=now;if(!Number.isFinite(t.x)){t.x=x;t.y=y;t.lt=now;return}
   let dx=x-t.x,dy=y-t.y;const n=Math.max(Math.abs(dx),Math.abs(dy)),m=Math.min(Math.abs(dx),Math.abs(dy));if(!n){const id=now-t.lt;if(t.sk){if(id>1100||id>330&&t.skV-t.T.ab*(now-t.sk)/1000<=.6){t.v=0;t.hw.length=0}}else if(id>Math.max(420,t.dt*2.4)){t.v*=.72;t.hw.length=0;if(t.v<.5)t.v=0}return}/* กำลังลากอยู่: ตำแหน่งขาดช่วงไม่ใช่รถหยุด ถือว่าหยุดเมื่อถึงเวลาที่รถรุ่นนั้นเบรกจากความเร็วนั้นจนหยุดได้ */
   if(t.sk||t.skL)t.skD=(t.skD||0)+n;const gap=cl(now-t.lt,45,1600);t.lt=now;if(n>90){t.x=x;t.y=y;t.p=[];t.g=[null,null];t.v=0;t.hw.length=0;return}/* เรียกรถหรือเคลื่อนย้าย ไม่ใช่วิ่ง */
   t.dt=t.dt*.6+gap*.4;{const W=t.hw;if(!W.length)W.push([now-gap,0]);W.push([now,W[W.length-1][1]+n]);while(W.length>2&&now-W[1][0]>=450)W.shift();const z=W[0],q=W[W.length-1],ve=Math.min(72,(q[1]-z[1])/Math.max(200,now-z[0])*1000);t.v=t.v>0?t.v+(ve-t.v)*.65:ve*.8}/* ความเร็วเฉลี่ยราวครึ่งวินาที ตำแหน่งมาเป็นก้อนได้ ห้ามคิดจากระยะห่างของสองตำแหน่งล่าสุด */
   const L=[],hx=()=>dx>0?2:6,hy=()=>dy>0?4:0,go=(ax,d)=>{L.push([ax==='x'||d?Math.sign(dx):0,ax==='y'||d?Math.sign(dy):0,ax==='x'?hx():hy()]);const q=L[L.length-1];dx-=q[0];dy-=q[1]};
   if(m>0&&m<=2)while(dx&&dy)go(Math.abs(dx)>=Math.abs(dy)?'x':'y',1);/* เปลี่ยนเลน */
   const f=t.h===2||t.h===6?'x':'y',o=f==='x'?'y':'x';while(f==='x'?dx:dy)go(f);while(o==='x'?dx:dy)go(o);/* เลี้ยว: วิ่งต่อทิศเดิมให้สุดก่อนแล้วจึงหัน */
   const sp=Math.min(.32,gap/1000)/L.length,q0=cl((t.qe||0)-now,0,240)/1000;t.qe=now+(q0+sp*L.length)*1000;L.forEach((q,i)=>step(t,t.x+q[0],t.y+q[1],q[2],null,q0+sp*i))};/* qe ก้าวชุดก่อนจบเมื่อไร ตำแหน่งมาไม่สม่ำเสมอ ชุดใหม่ต่อท้ายชุดเก่า ไม่ทับกัน ช้าได้ไม่เกิน 0.24 วินาที */
 const others=now=>{const C9=CS();if(!C9||!C9.RV)return;const live=new Set();
   C9.RV.forEach((r,o)=>{if(!r||!r.T||!CAR[r.T.k])return;live.add(o);let t=TR.get(o);if(t&&t.T!==r.T){kill(o,1);t=null}const x=o&&Number.isFinite(o.x)?o.x:r.x,y=o&&Number.isFinite(o.y)?o.y:r.y;if(!t){if(TR.size>=MAXT){let q=null;TR.forEach((a,k)=>{if(!a.in&&(!q||(a.pg||0)<(q[1].pg||0)))q=[k,a]});const p=HOOK.spAt?HOOK.spAt(x,y,r.T.rx):null;if(!q||!p||(q[1].pg||0)>=p.g*.6)return;kill(q[0],1)}/* เต็มแล้วเอาคันที่เบาที่สุดออก */t=mk(typeof o.id==='string'?o.id:'?',r.T.k,r.T,{o});TR.set(o,t)}
     const c=C9.carOf?C9.carOf(o):null;if(c&&c.s===0){t.v=0;voices(t);return}/* เจ้าของลงจากรถแล้ว เขาเดินอยู่ ไม่ใช่รถวิ่ง */follow(t,x,y,now);skEnd(t,now);voices(t)});
   TR.forEach((t,k)=>{if(k!=='own'&&k!=='ride'&&!live.has(k))kill(k)})};
 const ride=now=>{const C9=CS(),R=C9&&C9.RD,T=R&&R.on?C9.CT[R.t]:null;if(!T||!CAR[T.k]){if(TR.has('ride'))kill('ride');return}let t=TR.get('ride');if(t&&t.T!==T){kill('ride',1);t=null}if(!t){t=mk('ride',T.k,T,{in:1});TR.set('ride',t)}t.wp=+R.wp||0;{const O=(window.__AUDIO&&window.__AUDIO.SPA||{}).others||{};let o=t.o;if(!o||O[o.id]!==o){o=null;for(const k in O)if(String(k).split('~')[0]===R.o){o=O[k];break}t.o=o}if(o&&Number.isFinite(o.x))follow(t,o.x,o.y,now);else if(R.x||R.y)follow(t,R.x,R.y,now)}/* ตำแหน่งชุดเดียวกับที่คนข้างถนนใช้ มาถี่กว่าตำแหน่งในแถวรถ */skEnd(t,now);voices(t)};
 /* เบรกแรงของรถคนอื่น (รหัส mwrcbk): มีรถคันนั้นอยู่ในตัวคิดนี้ = ลากตามพื้นและความเร็วจริง ไม่มี = เสียงยางลากเดิมครั้งเดียว */
 const rxBrk=o=>{try{TY.rxN=(TY.rxN|0)+1;const C9=CS(),R=C9&&C9.RD,u=o&&typeof o.id==='string'?o.id.split('~')[0]:'';if(R&&R.on&&u&&u===R.o)return skid(TR.get('ride'));const t=TR.get(o);if(t&&skid(t))return true;const g=o&&Number.isFinite(o.x)?ground(Math.round(o.x),Math.round(o.y)):null;if(!g)return false;const f=GR[g.c][6]==='gb'?GB:g.w>.3?WT:'';/* ไกลเกินระยะได้ยินล้อ แต่ยังได้ยินเบรก (90 ก้าว): เล่นครั้งเดียวตามพื้น ถนนแห้งใช้ยางลากเดิม */return f?!!HOOK.sndAt(f,o.x,o.y,80,.5):false}catch(e){bad('ยางลากของรถคนอื่น',e);return false}};
 /* เตรียมเสียงไว้ก่อนล้อถึง */
 const LAB={r_tyrd_1:'ล้อรถบดถนนแห้ง',r_tywt_1:'ล้อรถบดถนนเปียก',r_tycb_1:'ล้อรถบดหินปูและอิฐ',r_tygb_1:'ล้อครูดกรวดและดินตอนเบรกแรง',r_tysq_1:'ยางลากบนถนนแห้ง',r_tyin_1:'เสียงล้อในห้องโดยสารรถเล็ก',r_tyin_2:'เสียงล้อในห้องโดยสารรถใหญ่',
  r_tybp_1:'โช้ครับแรงกระแทก ฟังในรถ แบบที่ 1',r_tybp_2:'โช้ครับแรงกระแทก ฟังในรถ แบบที่ 2',r_tybp_3:'โช้คโยกคืน ฟังในรถ',r_tybx_1:'ล้อกระแทกหลุม ฟังนอกรถ แบบที่ 1',r_tybx_2:'ล้อกระแทกหลุม ฟังนอกรถ แบบที่ 2',r_tyhv_1:'โครงรถใหญ่กระแทก',r_tyhv_2:'กระบะและโครงเหล็กรถใหญ่สั่น',r_tysk_1:'ช่วงล่างร้องเอี๊ยด แบบที่ 1',r_tysk_2:'ช่วงล่างร้องเอี๊ยด แบบที่ 2',
  r_typl_1:'ล้อหน้าทับแผ่นเหล็ก',r_typl_2:'ล้อหลังทับแผ่นเหล็ก',r_tymh_1:'ล้อหน้าทับฝาท่อ',r_tymh_2:'ล้อหลังทับฝาท่อ',r_tysp_1:'ล้อเหยียบแอ่งน้ำตื้น',r_tysp_2:'ล้อเหยียบแอ่งน้ำลึก'},FILES=Object.keys(LAB),SHOT=FILES.filter(n=>!/^r_ty(rd|wt|cb|gb|sq|in)_/.test(n)).concat([PD,SU]);
 const near=()=>{const C9=CS();return !!C9&&((C9.C&&C9.C.has&&C9.C.on)||(C9.RD&&C9.RD.on)||(C9.RV&&C9.RV.size>0))};
 const ready=now=>{if(now-TY.wT<2000)return;TY.wT=now;if(!near())return;try{const U=window.__AUDIO;if(!U||!U.knWant)return;const L=SHOT.concat([SQ,GB]),C9=CS();TR.forEach(t=>{t.vo.forEach((o,f)=>{L.push(f)});if(t.in)L.push(IN[t.Q.in-1]);[0,1].forEach(a=>{const g=t.g[a];if(g)g.forEach(q=>{L.push(GR[q.c][0]);if(q.w>0)L.push(WT);if(q.p>0)L.push(MD)})})});if(C9.C&&C9.C.on){L.push(GR.rd[0],IN[(CAR[C9.TY().k]||CAR.mid).in-1]);const X=WX(),c=X&&MW.inMw?X.cur(X.rgMe()):null;if(c&&c.W>.05)L.push(WT,MD)}U.knWant(L.filter((f,i)=>L.indexOf(f)===i))}catch(e){bad('เตรียมเสียงล้อ',e)}};
 const tick=now=>{try{ready(now);ride(now);if(TR.size||((CS()||{}).RV||{size:0}).size)EAR.at(others,now)}catch(e){bad('เสียงล้อรถรอบตัว',e)}};
 /* ---------- ลงทะเบียนเสียง ข่าว และคู่มือ ---------- */
 const sndPut=()=>{let f=0;try{const K=window.__KNUSE=window.__KNUSE||[],s=new Set(K.filter(Boolean).map(a=>a[0]+'\u0001'+a[1]));FILES.forEach(n=>{const t='รถยนต์: '+LAB[n];if(!s.has(n+'\u0001'+t)){K.push([n,t]);f++}})}catch(e){bad('ลงทะเบียนเสียง',e)}return f};
 const sndOk=()=>{const U=window.__AUDIO;return !!U&&!!U.KN&&(!U.KN.pack||FILES.concat(EXT).every(n=>!!U.KN.url[n]))};
 const H335='รอบ 335: เสียงล้อรถตามพื้นจริง หลุม แอ่งน้ำ แผ่นเหล็ก และโช้ค';
 const NB335=['รถทุกรุ่นมีเสียงล้อตามพื้นที่เหยียบ ถนน ทางเท้า กรวด ดิน หญ้า ทราย ไม้ หินปู และน้ำ เสียงไม่เหมือนกัน','รถใหญ่เสียงทุ้มหนัก รถเล็กเสียงเบาแหลม แต่ละรุ่นกระแทกและโยกไม่เหมือนกัน','ล้อหน้าทับแผ่นเหล็ก ฝาท่อ และหลุมก่อน แล้วล้อหลังตามมา ยิ่งเร็วยิ่งถี่','ฝนตก ล้อเหยียบน้ำตามจุดที่มีน้ำจริง น้ำลึกและขับเร็วกระเด็นแรง','เบรกแรง ถนนแห้งยางร้อง ถนนเปียกไถล กรวดและดินครูด ยิ่งเร็วยิ่งลากนาน','นั่งในรถได้ยินแบบในรถ เปิดกระจกแล้วเสียงข้างนอกเข้ามา คนนอกรถได้ยินเสียงจากล้อจริง ทุกคนได้ยินเหมือนกัน','รถที่วิ่งผ่านและมอเตอร์ไซค์มีเสียงล้อตามพื้นด้วย'];
 const G335=['ขับบนถนนคอนกรีต ได้ยินรอยต่อถนนเป็นจังหวะ ถี่ขึ้นตามความเร็ว','ล้อขึ้นทางเท้าหรือลงหญ้า ได้ยินสะดุดก่อน แล้วเสียงพื้นเปลี่ยน','หลุมอยู่ที่เดิมทุกครั้ง ทุกคนเจอหลุมเดียวกัน ฝนตกแล้วหลุมมีน้ำ','แผ่นเหล็กอยู่บนถนนเลียบเมือง ฝาท่ออยู่ตามถนนและทางเท้า','รถบรรทุก รถบัส และกระบะ มีเสียงโครงเหล็กสั่น รถหรูนุ่มสุด รถสปอร์ตแข็งสุด','เบรกแรงตั้งแต่ 30 กิโลเมตรต่อชั่วโมง ได้ยินยางลากจนรถหยุด แล้วโช้คโยกคืน','กด 5 เปิดกระจก ได้ยินเสียงล้อข้างนอกชัดขึ้น'];
 const gOpen335=()=>menu('คู่มือเสียงล้อรถ',G335.map(t=>({t})),{ent:x=>{if(x)MW.tell(x.t,1)}});
 const nPut335=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.length)return 0;if(NEWS.some(n=>n&&n.gd==='r335'&&n.h===H335))return 0;newsFix();NEWS.push({id:Math.max(0,...NEWS.filter(n=>n&&Number.isFinite(n.id)).map(n=>n.id))+10,d:'2026-12-26',c:[C_SYS],gd:'r335',h:H335,b:NB335.slice()});newsFix();return 1}catch(e){bad('ข่าวรอบ 335',e);return 0}};
 const gPut335=()=>{try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r335===gOpen335)return 0;G0.r335=gOpen335;return 1}catch(e){return 0}};
 const newsOk335=()=>{try{return NEWS.filter(n=>n&&n.gd==='r335').length===1}catch(e){return true}};
 const put=()=>{let f=0;if(window.__MWTYBK!==rxBrk){window.__MWTYBK=rxBrk;f++}return f+sndPut()+nPut335()+gPut335()};
 /* ---------- ทดสอบตัวเอง (ไม่เล่นเสียง) ---------- */
 const selfT=()=>{const L=[],T=(a,t)=>{if(!a)L.push(t)};try{const C9=CS(),CT=C9&&C9.CT||[];T(CT.length>0&&CT.every(t=>CAR[t.k]),'มีรถบางรุ่นที่ไม่มีเสียงล้อของตัวเอง');const sg=new Set(CT.map(t=>{const q=CAR[t.k];return q?[q.rr,q.br,q.bg,q.rb].join():t.k}));T(sg.size===CT.length,'รถสองรุ่นเสียงล้อเหมือนกัน');
    CT.forEach(t=>{T(axr(t)>=1&&axr(t)+axf(t)>=2&&axr(t)+axf(t)<t.L,'เพลารถอยู่นอกตัวรถ '+t.k);const G=(c,w,p)=>({c,w,p,id:1,f:'',lo:1}),m=(o,c,w,p,v)=>{const r=mk('t',t.k,t,Object.assign({v},o));r.g=[[G(c,w,p),G(c,w,p)],[G(c,w,p),G(c,w,p)]];return mix(r)},sum=D=>{let s=0;D.forEach(d=>{s+=d.g});return s};
      Object.keys(GR).forEach(c=>{[{},{in:1}].forEach(o=>{const a=m(o,c,0,0,5),b=m(o,c,0,0,20);T(sum(b)>sum(a)&&sum(a)>0,'เสียงล้อไม่ดังขึ้นตามความเร็ว '+t.k+' '+c);b.forEach((d,f)=>T((FILES.includes(f)||EXT.includes(f))&&[d.g,d.r,d.lp].every(Number.isFinite)&&d.g<=1.2,'ค่าเสียงล้อผิด '+t.k+' '+c+' '+f))})});
      T(m({},'rd',0,0,0).size===0,'รถจอดนิ่งยังมีเสียงล้อ');T(m({in:1},'rd',0,0,15).has(IN[CAR[t.k].in-1])&&!m({},'rd',0,0,15).has(IN[CAR[t.k].in-1]),'ในรถกับนอกรถไม่ต่างกัน '+t.k);T(m({},'rd',1,0,15).has(WT)&&!m({},'rd',0,0,15).has(WT),'ถนนเปียกไม่มีเสียงน้ำ '+t.k);T((m({},'rd',1,1,15).get(MD)||{g:0}).g>(m({},'rd',1,.3,15).get(MD)||{g:0}).g,'น้ำลึกไม่ดังกว่าน้ำตื้น '+t.k);
      T(m({sk:1},'rd',0,0,15).has(SQ)&&m({sk:1},'gv',0,0,15).has(GB)&&!m({sk:1},'gv',0,0,15).has(SQ),'ยางลากไม่ตามพื้น '+t.k)});
    T(NB335.concat(G335,[H335]).every(t=>!MW.txtBad(t)&&t.length<=130),'ข้อความเสียหรือยาวเกิน')}catch(e){L.push('ทดสอบเสียงล้อพัง '+e.message)}return L};
 MW.reg('tyre',{TY,CAR,GR,TR,FILES,EXT,LAB,clsOf,ground,step,axle,hit,mix,follow,mk,voices,skEnd,NLP,NLO,axf,axr,ownStep,ownTick,ownSkid,rxBrk,skid,tick,all,kill,nLp,selfT,clr:()=>{HN=[]},put,sndOk,H335,NB335,G335,gOpen335,nPut335,gPut335,newsOk335,low,
  init:()=>{put()},start:()=>{put();setTimeout(put,3000)},leave:()=>{GC.clear()},enter:()=>{GC.clear()},dgh:is=>{selfT().slice(0,4).forEach(w=>is.push('เสียงล้อรถ: '+w))}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'tyre'},o||{}));
 R('ty_self','ข้อทดสอบตัวเองของเสียงล้อรถ',()=>selfT().length===0,null,{s:1});
 R('ty_file','ไฟล์เสียงล้อรถครบทุกไฟล์',()=>{try{if(HOOK.sndWait&&HOOK.sndWait())return true}catch(e){}return sndOk()},()=>{sndPut()},{g:8000});
 R('ty_hook','ยางลากของรถคนอื่นผูกกับตัวรับเสียง',()=>window.__MWTYBK===rxBrk,()=>{window.__MWTYBK=rxBrk});
 R('ty_loop','เสียงล้อดังเฉพาะรถที่ยังอยู่และวิ่งอยู่',()=>{const now=Date.now(),C9=CS();let ok=nLp()<=NLP;TR.forEach((t,k)=>{if(![t.v,t.wp].every(Number.isFinite)||t.v<0)ok=false;if(now-t.seen>6000&&t.vo.size)ok=false;if(k==='own'&&!(C9&&C9.C&&C9.C.has&&C9.C.on)&&t.vo.size)ok=false});return ok},()=>{all()},{g:3000,e:1});
 R('ty_sk','ยางลากไม่ค้างหลังรถหยุด',()=>{let ok=true;TR.forEach(t=>{if(t.sk&&t.v<=.05&&Date.now()-t.sk>9000)ok=false});return ok},()=>{TR.forEach(t=>{t.sk=0})},{g:2000,e:1});
 R('ty_news335','ข่าวและคู่มือรอบ 335 ครบ',()=>!MW.started||Date.now()-MW.started<8000||(newsOk335()&&!!window.__GOPEN&&window.__GOPEN.r335===gOpen335),()=>{nPut335();gPut335()},{g:4000});
})()}catch(e){console.error('R335 tyre',e);try{bugLog('รอบ 335','เสียงล้อรถตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('tyre','ตั้งไฟล์',e)}catch(x){}}
