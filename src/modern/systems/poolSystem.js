/* ===== รอบ 389 ไฟล์ src/modern/systems/poolSystem.js น้ำที่ลงไปได้จริง (กฎเหล็กข้อ 63 ของทุกอย่างที่แตะได้ต้องใช้ได้เหมือนโลกจริง)
   ผู้บงการสั่ง 1 ม.ค. 2570 23:57 "สระว่ายน้ำมันต้องลงไปเล่นในน้ำได้ เดินในน้ำได้ ลงไปว่ายได้ ทุกสิ่งทุกอย่างที่ต้องสัมผัสต้องเหมือนโลกจริงทุกอย่าง ทำได้ทุกอย่าง" (พิมพ์ด้วยเสียง)
   เดิมสระทุกแห่งเป็นเมนู กดแล้วยืนรอฟังเสียง ตอนนี้ช่องน้ำ (T.POOLW) ของสถานที่ในตาราง PK ก้าวลงไปได้จริงทีละช่อง สระที่วางใหม่ด้วย F6 ใช้ได้เองเพราะดูจากชนิดช่อง ไม่ดูพิกัด
   ลง: เดินชนขอบสระแล้วกดทิศเดิมอีกครั้ง = กระโดดลง หรือกด Enter ที่บันไดสระ   ขึ้น: ว่ายไปแตะขอบแล้วกดทิศเดิมอีกครั้ง
   ในน้ำ: ลูกศรเดินหรือว่าย ช้าตามความลึก น้ำลึกเท้าไม่ถึงพื้นต้องว่าย  Enter = ท่าว่าย ดำน้ำ ตีน้ำเล่น ขึ้นจากสระ  Z = ลอยตัวพัก  R = ลึกแค่ไหน ขอบอยู่ทางไหน
   อยู่ในน้ำหรือไม่ คิดจากช่องที่ยืน (wAt) ไม่ได้จำเป็นธง โหลดเกมกลางสระหรือถูกย้ายตัวจึงไม่เพี้ยน   ความลึกคิดจากพิกัด ทุกเครื่องได้ค่าเดียวกัน เสียงก้าวในน้ำของคนอื่นจึงตรงกันทุกเครื่อง (กฎเหล็กข้อ 45)
   แกนที่ถามมาที่นี่: การชนและจังหวะก้าว gate (worldSystem blk) พื้น surf ที่อยู่ where ทางเดินอัตโนมัติ nav (worldSystem next) ปุ่ม key (bodySystem) เสียงอับใต้น้ำ muf (carSystem cabWant)
   ช่องเซฟใหม่ plP วันที่จ่ายค่าเข้าสระของเมืองหลวง ค่าเริ่มต้น 0 ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const W1=MW.sys.world,DS=MW.sys.dist;if(!W1||!DS||!DS.zAt||!DS.arAt)throw new Error('ไม่มีระบบแผนที่');
 const T=W1.T,WK=W1.WK,WAITM=W1.WAITM,D={err:0,in:0,out:0,st:0,dive:0,play:0,lap:0,gain:0,nav:0,load:0};
 const bad=(w,e)=>{D.err++;MW.er('pool',w,e)},tell=(t,i)=>MW.tell(t,i);
 const LF=()=>MW.sys.life,AUS=()=>MW.sys.audio,HM=()=>MW.sys.home,CPL=()=>MW.sys.cplace,STM=()=>MW.sys.state&&MW.sys.state.ST,BW=()=>{const X=MW.sys.wx;return X&&X.BW?X.BW:null};
 const shut=()=>{try{mode='play';mn=null}catch(e){}},fxi=(g,i,gn)=>{try{const A=AUS();return !!(A&&A.fxi&&A.fxi(g,i,0,gn))}catch(e){return false}},fx=(g,gn)=>{try{const A=AUS();return !!(A&&A.fx&&A.fx(g,0,gn))}catch(e){return false}},net=c=>{try{if(HOOK.mpAct)HOOK.mpAct(c)}catch(e){}};
 const inNet=()=>{try{if(typeof HOOK.stepNet==='function')HOOK.stepNet()}catch(e){}};
 /* ---------- สถานที่ที่ลงน้ำได้: n ชื่อ  d ความลึก [ต้น ปลาย] เมตรไล่ตามด้านยาว  b ตลิ่งลาด [ลึกที่ริม ลึกสุด ด้านที่เป็นตลิ่ง 1 ด้านสั้น 2 ทุกด้าน]  out กลางแจ้ง  pump มีเสียงปั๊มน้ำ
    ความลึกจริง: สระคอนโดและสระบ้านทั่วไป 0.9 ถึง 1.5 เมตร สระสาธารณะ 25 เมตร 1 ถึง 2 เมตร คลองและบึงในเมืองลาดจากตลิ่งไม่เกิน 2 เมตร ---------- */
 const PK={fac:{n:'สระว่ายน้ำ',d:[.9,1.5],out:1},ppool:{n:'สระว่ายน้ำ',d:[1,2],pump:1},khs6:{n:'สระในบ้าน',d:[.9,1.5],out:1,pump:1},khs7:{n:'สระในบ้าน',d:[.9,1.8],out:1,pump:1},
  pcanl:{n:'คลอง',b:[.5,1.8,1],out:1},pprk:{n:'บึงในสวน',b:[.4,2,2],out:1},ptmpl:{n:'สระน้ำวัด',b:[.5,1.6,2],out:1}};
 const isP=I=>!!PK[I.k].d;
 /* ---------- ช่องนี้เป็นน้ำที่ลงได้ไหม คืนข้อมูลของแหล่งน้ำ หรือ null ---------- */
 const INF=new Map(),F8=(()=>{const z=W1.CZ.find(q=>q.id==='fac'),f=z&&z.fx.find(a=>a[5]===T.POOLW);return f?{k:'fac',key:'fac',n:PK.fac.n,x0:W1.X0+f[0],y0:W1.Y0+f[1],x1:W1.X0+f[2],y1:W1.Y0+f[3]}:null})();
 const mkI=(z,a)=>{const B=z.kits&&z.kits.get(a.kid);if(!B||!B.ix)return null;let x0=1e9,y0=1e9,x1=-1,y1=-1;for(const i of B.ix){if(z.G[i]!==T.POOLW)continue;const l=i%z.NW,t=(i-l)/z.NW;if(l<x0)x0=l;if(l>x1)x1=l;if(t<y0)y0=t;if(t>y1)y1=t}
  if(x1<0)return null;return{k:a.kit,key:a.kid,kid:a.kid,B,n:PK[a.kit].n,x0:z.X0+x0,y0:z.Y0+y0,x1:z.X0+x1,y1:z.Y0+y1}};
 const wAt=(x,y)=>{try{if(!Number.isInteger(x)||!Number.isInteger(y))return null;const p=W1.loc(x,y);if(p)return F8&&x>=F8.x0&&x<=F8.x1&&y>=F8.y0&&y<=F8.y1&&W1.tileAt(x,y)===T.POOLW?F8:null;
   const z=DS.zAt(x,y);if(!z||!z.kits||!z.g)return null;if(z.g[(y-z.Y0)*z.NW+x-z.X0]!==T.POOLW)return null;const a=DS.arAt(x,y);if(!a||!a.kid||!PK[a.kit])return null;
   let I=INF.get(a.kid);const B=z.kits.get(a.kid);if(!I||I.B!==B){I=mkI(z,a);if(I)INF.set(a.kid,I);else INF.delete(a.kid)}return I||null}catch(e){bad('ดูช่องน้ำ',e);return null}};
 const land=(x,y)=>{try{const p=W1.loc(x,y);return p?!!WK[W1.tileAt(x,y)]:!!DS.walkAt(x,y)}catch(e){return false}};
 const dep=(I,x,y)=>{const q=PK[I.k],w=I.x1-I.x0,h=I.y1-I.y0,ax=w>=h;let d;if(q.d){const f=(ax?x-I.x0:y-I.y0)/Math.max(1,ax?w:h);d=q.d[0]+(q.d[1]-q.d[0])*Math.max(0,Math.min(1,f))}
  else{const a=Math.min(x-I.x0,I.x1-x),b=Math.min(y-I.y0,I.y1-y),m=q.b[2]===2?Math.min(a,b):ax?b:a;d=Math.min(q.b[1],q.b[0]+m*.25)}return Math.round(d*10)/10};
 const lvD=d=>d<.7?0:d<1.05?1:d<1.35?2:d<=1.5?3:4,LVT=['น้ำถึงเข่า','น้ำถึงเอว','น้ำถึงอก','น้ำถึงคอ','เท้าไม่ถึงพื้น'],mT=d=>String(d)+' เมตร';
 const len=I=>Math.max(I.x1-I.x0,I.y1-I.y0)+1;
 /* ---------- ท่าว่าย: [ชื่อ, เวลาต่อหนึ่งก้าว มิลลิวินาที, แรงที่ใช้เทียบท่ากบ] และจังหวะเดินลุยน้ำตามความลึก คนจริงเดินในน้ำระดับอกช้ากว่าบนบกราวสองเท่าครึ่ง ---------- */
 const STK={brs:['ท่ากบ',250,1],fre:['ท่าฟรีสไตล์',200,1.4],bak:['ท่ากรรเชียง',270,.9]},WADE=[190,240,300,340],DIVE=320,TWO=[250,6000];
 /* U สถานะในน้ำของเราเอง  on อยู่ในน้ำ  sw กำลังว่าย (ไม่ยืน)  stk ท่า  dv ดำน้ำตั้งแต่เมื่อไร  fl ลอยตัวพัก  mt ก้าวล่าสุด  kt เสียงแขนล่าสุด  ds ระยะที่ว่าย  ms เวลาที่ว่ายจริง  bz กำลังลงบันได  e ขอบที่เพิ่งแตะ */
 const U={on:0,sw:0,stk:'brs',dv:0,br:0,bw:0,fl:0,mt:0,kt:0,ds:0,lap:0,ms:0,mq:0,lv:-1,lt:0,bz:0,cl:0,e:{k:'',t:0},vo:null,st:null};
 const two=k=>{const n=Date.now(),e=U.e,ok=e.k===k&&n-e.t>=TWO[0]&&n-e.t<=TWO[1];e.k=ok?'':k;e.t=n;return ok};
 const bmp=(x,y,t)=>{const B=W1.BK;if(B){B.t='pool';B.x=x;B.y=y;B.at=Date.now()}return t};
 const meW=()=>wAt(S.x,S.y),inW=()=>MW.inMw===true&&!!meW();
 /* ---------- สิทธิ์และเวลา ---------- */
 const today=()=>{try{const L=LF();return L&&L.dayNo?L.dayNo():0}catch(e){return 0}},paid=()=>{const ST=STM(),v=ST&&ST.has()?ST.get('plP'):0;return v>0&&v===today()};
 const dirP=w=>{try{return w?' '+rel(w.x-S.x,w.y-S.y):''}catch(e){return ''}};
 const ptOf=(I,f)=>{let b=null,d=1e9;for(const w of W){if(!w||!w.npc||!f(w)||(I.kid?w.kid!==I.kid:false))continue;const q=Math.hypot(w.x-S.x,w.y-S.y);if(q<d){d=q;b=w}}return b};
 const no=I=>{try{if(I.k==='fac'){const H=HM();if(!H)return '';if(!H.poolOpen())return 'สระปิดแล้ว เปิด 6 ถึง 21 นาฬิกา';if(!H.passOk())return 'ต้องซื้อสิทธิ์ใช้สระก่อน ที่เคาน์เตอร์นิติบุคคลชั้น 1';return ''}
   if(I.k==='ppool'){const w=ptOf(I,q=>q.npc==='mwpsv'&&q.sv==='swim'),C=CPL(),s=w&&C&&C.shutTxt?C.shutTxt(w):'';if(s)return 'สระ'+s;if(!paid())return 'ต้องจ่ายค่าเข้าสระก่อน เคาน์เตอร์อยู่'+dirP(w)}return ''}catch(e){bad('สิทธิ์ลงสระ',e);return ''}};
 const busyT=()=>{try{const L=LF();if(L&&L.L){if(L.L.ex)return 'กำลังออกกำลังกายอยู่';if(L.L.sit)L.sitEnd(0)}const J=MW.sys.job;if(J&&J.active&&J.active())return 'เลิกงานก่อน กด G ดูงาน'}catch(e){}return ''};
 /* ---------- ลงและขึ้น ---------- */
 const wet=()=>{const b=BW();if(b){b.w=100;b.sw=1;if(!b.on){b.on=1;b.eT=Date.now()}}};/* sw = เปียกเพราะว่ายน้ำ ไม่ใช่ตากฝน จึงไม่ทำให้ป่วย */
 const begin=(I,how)=>{const d=dep(I,S.x,S.y),l=lvD(d);Object.assign(U,{on:1,sw:l>=4?1:0,dv:0,fl:0,mt:Date.now(),kt:0,ds:0,lap:0,ms:0,mq:0,lv:l,lt:Date.now(),cl:0});U.e.k='';wet();D.in++;
  if(how==='jump'){fx('mwpjmp');net('mwpji')}else if(how==='ladder'){/* เสียงลงบันไดดังไปแล้วตอนเริ่มลง */}else if(how==='load')D.load++;
  const H=MW.hint?MW.hint('pool','ลูกศรเดินในน้ำ Enter เลือกท่าว่าย Z ลอยตัวพัก','เดินในน้ำได้ ปุ่มโต้ตอบเลือกท่าว่าย'):'';tell((how==='load'?'อยู่ใน'+I.n:'ลง'+I.n+'แล้ว')+' '+LVT[l]+H,1)};
 const end=q=>{if(!U.on)return;if(U.dv)dvOff(1);U.on=0;U.sw=0;U.fl=0;U.lv=-1;U.e.k='';D.out++;wet();if(!q){fxi('mwswim',2);net('mwplo');tell('ขึ้นจากน้ำแล้ว ตัวเปียก',1)}};
 /* ก้าวข้ามขอบน้ำ: ตัวก้าวจดไว้ว่าลงหรือขึ้นแบบไหน (st) ใครมาถึงก่อนระหว่างตัวก้าวกับลูปของโลกก็บอกและมีเสียงเหมือนกัน (B389-08) */
 const stH=()=>{const s=U.st;U.st=null;return s&&s.x===S.x&&s.y===S.y&&Date.now()-s.t<1500?s.h:''};
 const settle=()=>{const I=meW();if(I){if(!U.on)begin(I,stH()||'load')}else if(U.on)end(stH()==='out'?0:1)};
 const step9=(x,y,h)=>{U.st={x,y,h,t:Date.now()};setTimeout(()=>{try{if(S.x===x&&S.y===y)settle()}catch(e){bad('ข้ามขอบน้ำ',e)}},0);return ''};
 /* กด Enter ที่บันไดสระ: ลงทีละขั้น มีเสียงน้ำ แล้วยืนในน้ำตรงเชิงบันได */
 const ladder=w=>{try{if(U.bz||inW())return false;let b=null,bd=9,I=null;for(let dx=-3;dx<=3;dx++)for(let dy=-3;dy<=3;dy++){const q=wAt(S.x+dx,S.y+dy),d=Math.hypot(dx,dy);if(q&&d<bd){bd=d;b=[S.x+dx,S.y+dy];I=q}}if(!b){tell('ยังไม่ถึงน้ำ เดินเข้าไปที่ขอบก่อน',1);return false}
   const s=no(I)||busyT();if(s){tell(s,1);return false}shut();try{walk=false}catch(e){}U.bz=Date.now();const x0=S.x,y0=S.y;fxi('mwswim',1);net('mwpli');
   setTimeout(()=>{try{U.bz=0;if(S.x!==x0||S.y!==y0||!MW.inMw)return;const J=wAt(b[0],b[1]);if(!J)return;posAllow();S.x=b[0];S.y=b[1];posNote();inNet();begin(J,'ladder')}catch(e){U.bz=0;bad('ลงบันไดสระ',e)}},900);return true}catch(e){U.bz=0;bad('บันไดสระ',e);return false}};
 /* ---------- ตัวเดินของเกมถามก่อนก้าวทุกครั้ง: null = ไม่เกี่ยวกับน้ำ ใช้กฎเดิม  ว่าง = ก้าวได้  ข้อความ = ก้าวไม่ได้ ---------- */
 /* go = ก้าวจริงของผู้เล่น  ถามเฉยๆ (ชาวเมืองหาเส้นทางผ่านช่องที่ผู้เล่นยืน ตัวเดินอัตโนมัติ) ต้องไม่จำอะไรและไม่ขยับจังหวะว่าย (B389-06) */
 const gate=(nx,ny,fx0,fy0,go)=>{try{if(fx0!==S.x||fy0!==S.y||Math.abs(nx-fx0)>1||Math.abs(ny-fy0)>1)return null;const fr=wAt(fx0,fy0),to=wAt(nx,ny);if(!fr&&!to)return null;if(MW.aboard())return null;if(go!==1)return !fr?null:to||land(nx,ny)?'':'ชนขอบสระ';
   const au=typeof walk!=='undefined'&&walk===true,now=Date.now();
   if(!fr){if(au)return null;if(U.bz)return WAITM;const s=no(to)||busyT();if(s)return bmp(nx,ny,s);
    if(to.k==='pcanl'&&MW.surf(fx0,fy0)==='m8rof')return bmp(nx,ny,'ชนราวสะพาน');
    const d=dep(to,nx,ny),pl=isP(to);if(!two('i'+to.key))return bmp(nx,ny,(pl?'ขอบสระ':'ริมน้ำของ'+to.n)+' ลึก '+mT(d)+' กดอีกครั้งเพื่อ'+(pl?'กระโดดลง':'ลงน้ำ'));
    return step9(nx,ny,pl?'jump':'walk')}
   if(to){const ms=paceMs(to,nx,ny);if(now-U.mt<ms){if(au)window.__MWWAIT=now;return WAITM}U.mt=now;const dg=nx!==fx0&&ny!==fy0;setTimeout(()=>{if(S.x===nx&&S.y===ny)moved(ms,dg)},0);return ''}
   /* จากน้ำขึ้นบก */
   if(!land(nx,ny))return bmp(nx,ny,isP(fr)?'ชนขอบสระ':'ชนตลิ่ง ขึ้นตรงนี้ไม่ได้');if(nx!==fx0&&ny!==fy0&&!au)return bmp(nx,ny,'ขอบอยู่ข้างๆ หันเข้าหาขอบแล้วขึ้น');
   if(!au){if(U.dv)dvOff();if(!two('o'+fr.key))return bmp(nx,ny,isP(fr)?'แตะขอบสระ กดอีกครั้งเพื่อขึ้น':'ถึงตลิ่ง กดอีกครั้งเพื่อขึ้น')}
   return step9(nx,ny,'out')}catch(e){bad('ก้าวในน้ำ',e);return null}};
 const tired=()=>{try{const L=LF();return !!(L&&L.canDo&&L.canDo())}catch(e){return false}};
 const paceMs=(I,x,y)=>{const l=lvD(dep(I,x,y));let m=U.dv?DIVE:U.sw||l>=4?STK[U.stk][1]:WADE[l];if(tired())m=Math.round(m*1.5);return m};
 /* หลังก้าวในน้ำหนึ่งก้าว: บอกเมื่อระดับน้ำเปลี่ยน เสียงแขนตามจังหวะท่า นับระยะ ใช้แรง และสมรรถภาพที่ได้ (เท่าเดิม: ว่ายครบ 88 วินาทีได้เท่าเมนูว่าย 4 รอบเดิม) */
 const moved=(ms,dg)=>{try{const I=meW();if(!I)return;settle();D.st++;U.fl=0;const now=Date.now(),l=lvD(dep(I,S.x,S.y));
   if(l!==U.lv){const up=l>=4&&!U.sw;if(up)U.sw=1;if(!U.dv)tell(LVT[l]+(up?' ว่าย'+STK[U.stk][0]:''));U.lv=l}
   if(U.dv){if(now-U.kt>1700){U.kt=now;fxi('mwswim',4,.5)}}else if(U.sw&&now-U.kt>1500){U.kt=now;fxi('mwswim',3,.45);net('mwpst')}
   if(!U.sw&&!U.dv)return;U.ds+=dg?1.41:1;U.ms+=ms;const n=Math.floor(U.ds/(2*len(I)));if(n>U.lap&&isP(I)){U.lap=n;D.lap++;tell('ครบ '+n+' รอบสระ')}
   const q=Math.floor(U.ms/22000);if(q>U.mq){U.mq=q;const L=LF(),f=STK[U.stk][2];if(L){L.add({hun:-3*f,thi:-7*f,ene:-8*f});if(q%4===0&&!tired()){const ST=STM();if(ST&&ST.has())ST.set('exn',Math.min(1e6,(ST.get('exn')|0)+1));D.gain++;tell(L.gainTxt(L.gain(2)))}}}}catch(e){bad('ว่ายน้ำ',e)}};
 /* ---------- ใต้น้ำ: เสียงข้างบนอับและเบา มีเสียงน้ำรอบตัว กลั้นหายใจได้ 20 ถึง 45 วินาทีตามสมรรถภาพ ---------- */
 const brMax=()=>{let f=350;try{const L=LF();f=L&&L.fitNow?L.fitNow():350}catch(e){}return Math.round(20+Math.max(0,Math.min(1000,f))/40)*1000};
 const muf=()=>U.dv&&U.on?{g:.3,lp:450}:null,cab=()=>{try{const C=MW.sys.car;if(C&&C.cabSet)C.cabSet(1)}catch(e){bad('เสียงใต้น้ำ',e)}};
 const und=on=>{try{const v=U.vo;if(!on){U.vo=null;if(v){const t=v.g.context.currentTime;v.g.gain.cancelScheduledValues(t);v.g.gain.setValueAtTime(v.g.gain.value,t);v.g.gain.linearRampToValueAtTime(0,t+.25);v.s.stop(t+.3)}return}
   if(v)return;const E=HOOK.eng2,N='r_mwpund_1';if(!E||typeof E.c!=='function')return;const c=E.c(),b=c&&E.buf(N);if(!b){E.want(N);return}const s=c.createBufferSource(),g=c.createGain(),r=E.lp(N);s.buffer=b;s.loop=true;if(r&&r[1]>r[0]&&r[1]<=b.duration){s.loopStart=r[0];s.loopEnd=r[1]}
   g.gain.value=0;s.connect(g);g.connect(E.bus(c,'sfx'));s.onended=()=>{try{s.disconnect();g.disconnect()}catch(e){}};s.start(c.currentTime,r?r[0]:0);g.gain.linearRampToValueAtTime(.7*(E.med?E.med():1),c.currentTime+.3);U.vo={s,g}}catch(e){U.vo=null;bad('ลูปใต้น้ำ',e)}};
 const dvOn=()=>{const I=meW();if(!I||U.dv)return;if(dep(I,S.x,S.y)<.9){tell('น้ำตื้นไป ดำไม่ได้',1);return}U.fl=0;U.dv=Date.now();U.br=brMax();U.bw=0;D.dive++;fxi('mwswim',4);net('mwpdi');cab();und(1);tell('ดำลงแล้ว กลั้นหายใจได้ '+Math.round(U.br/1000)+' วินาที'+(MW.hint?MW.hint('pooldv','Enter โผล่ขึ้น','ปุ่มโต้ตอบโผล่ขึ้น'):''),1)};
 const dvOff=q=>{if(!U.dv)return;U.dv=0;und(0);cab();if(!q){fx('mwpsrf');net('mwpsf')}};
 const surfUp=t=>{dvOff();tell(t||'โผล่ขึ้นแล้ว หายใจได้',1)};
 /* ---------- เล่นน้ำ ---------- */
 const splash=()=>{if(Date.now()-(U.pt||0)<120)return;U.pt=Date.now();D.play++;U.fl=0;try{const A=AUS();if(A&&A.fxc)A.fxc('mwpplay','pool');else fx('mwpplay')}catch(e){}net('mwpsp')};
 const float=()=>{if(U.dv)surfUp();U.fl=U.fl?0:1;if(U.fl){U.ft=Date.now();tell('ลอยตัวพักอยู่ กด Z อีกครั้งเพื่อเลิก',1)}else tell('เลิกลอยตัว',1)};
 const exitP=()=>{const I=meW();if(!I)return;const e=exits(I,null);if(!e)return tell('หาขอบขึ้นไม่เจอ',1);const z=zoneAt(e.x,e.y);goal={n:isP(I)?'ขอบสระ':'ตลิ่ง',x:e.x,y:e.y,z:z?z.id:'',plx:1};walk=true;tell('ไปที่'+goal.n,1)};
 const menu9=()=>{try{const I=meW();if(!I)return false;if(U.dv){surfUp();return true}const d=dep(I,S.x,S.y),l=lvD(d),it=[];Object.keys(STK).forEach(k=>{if(!(U.sw&&U.stk===k))it.push({t:'ว่าย'+STK[k][0],a:'s',k})});if(U.sw&&l<4)it.push({t:'ยืนเดินในน้ำ',a:'w'});if(d>=.9)it.push({t:'ดำน้ำ',a:'d'});it.push({t:'ตีน้ำเล่น',a:'p'},{t:isP(I)?'ขึ้นจากสระ':'ขึ้นจากน้ำ',a:'o'},{t:'ปิดเมนู',a:'x'});
   menu(I.n+' '+LVT[l],it,{mw:'pool',ent:x=>{if(!x)return;if(!inW()){shut();return}if(x.a==='p')return splash();/* เมนูเปิดค้าง กดซ้ำได้เรื่อยๆ */shut();if(x.a==='s'){U.stk=x.k;U.sw=1;U.fl=0;return tell('ว่าย'+STK[x.k][0]+' กดลูกศรว่ายไป',1)}if(x.a==='w'){U.sw=0;return tell('ยืนแล้ว '+LVT[lvD(dep(meW(),S.x,S.y))],1)}if(x.a==='d')return dvOn();if(x.a==='o')return exitP();tell('ปิดเมนู',1)}});return true}catch(e){bad('เมนูในน้ำ',e);return false}};
 /* ---------- ขึ้นไปทางไหนใกล้สุด และทางเดินอัตโนมัติจากในน้ำ ---------- */
 const D8=[[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]];
 const exits=(I,g)=>{const W8=70000,K=(x,y)=>y*W8+x,pv=new Map([[K(S.x,S.y),null]]),Q=[[S.x,S.y,0]];let b=null;for(let h=0;h<Q.length&&h<9000;h++){const c=Q[h];if(b&&!g&&c[2]>b.c)break;for(let i=0;i<8;i++){const x=c[0]+D8[i][0],y=c[1]+D8[i][1];if(pv.has(K(x,y)))continue;const q=wAt(x,y);if(q&&q.key===I.key){pv.set(K(x,y),[c[0],c[1]]);Q.push([x,y,c[2]+1])}else if(i<4&&!q&&land(x,y)){const s=c[2]+1+(g?Math.hypot(g.x-x,g.y-y):0);if(!b||s<b.c)b={x,y,c:s,f:[c[0],c[1]]}}}}
  if(!b)return null;let p=[b.x,b.y],q=b.f;while(q&&!(q[0]===S.x&&q[1]===S.y)){p=q;q=pv.get(K(q[0],q[1]))}b.s=[p[0]-S.x,p[1]-S.y];return b};
 const nav=g=>{try{const I=meW();if(!I||!g)return null;D.nav++;if(U.dv)dvOff();const e=exits(I,g.plx?null:g);return e?e.s:null}catch(e){bad('ทางขึ้นจากน้ำ',e);return null}};
 /* ---------- พื้นและที่อยู่ (ทุกเครื่องคิดเหมือนกันจากพิกัด) ---------- */
 const surf=(x,y)=>{const I=wAt(x,y);return I?lvD(dep(I,x,y))<=1?'water':'mwswm':''};
 const where=(x,y)=>{const I=wAt(x,y);return I?'อยู่ใน'+I.n+(I.B&&I.B.n&&I.B.n!==I.n?' '+I.B.n:''):''};
 const meTxt=()=>{const I=meW();if(!I)return '';const d=dep(I,S.x,S.y),e=exits(I,null);return 'อยู่ใน'+I.n+' '+(U.dv?'ใต้น้ำ':LVT[lvD(d)])+' ลึก '+mT(d)+(e?' ขอบ'+dirP(e):'')};
 /* ---------- ปุ่มระหว่างอยู่ในน้ำ คืน true = จัดการแล้ว ---------- */
 const key=a=>{try{if(!MW.inMw||!meW())return false;if(a==='enter'||a==='talk')return menu9();if(a==='med'){float();return true}if(a==='pos'){tell(meTxt(),1);return true}if(a==='equip'){tell('มือเปียก ขึ้นจากน้ำก่อนค่อยใช้โทรศัพท์',1);return true}}catch(e){bad('ปุ่มในน้ำ',e)}return false};
 const entTxt=()=>inW()?(U.dv?'โผล่ขึ้นเหนือน้ำ':'เลือกท่าว่ายและเล่นน้ำ'):'';
 /* ---------- เคาน์เตอร์สระของเมืองหลวง: ค่าเข้าจ่ายครั้งเดียวใช้ได้ถึงเที่ยงคืน ราคาเดิม ---------- */
 const desk=w=>{try{const C=CPL(),s=C.shutTxt(w);if(s){tell('สระ'+s,1);C.voice(w,'shut');return}C.voice(w,'hi');const ld=()=>{const q=ptOf({kid:w.kid},p=>p.npc==='mwpld');return q?' บันไดสระ'+dirP(q):''};if(paid())return tell('จ่ายค่าเข้าแล้ว'+ld(),1);const n=C.PRICE['swim.fre'];
   menu('เคาน์เตอร์สระว่ายน้ำ',[{t:'จ่ายค่าเข้าสระ '+n+' บาท ลงได้ถึงเที่ยงคืน',a:'y'},{t:'ที่มาของราคา',a:'s'},{t:'ปิดเมนู',a:'x'}],{mw:'pool',ent:x=>{if(!x)return;if(x.a==='s')return MW.read('ที่มาของราคา',C.SRC,'pool',()=>desk(w));shut();if(x.a!=='y')return tell('ปิดเมนู',1);if(Math.hypot(S.x-w.x,S.y-w.y)>3)return;const t=today();if(!(t>0))return tell('จ่ายไม่สำเร็จ ยังไม่เสียเงิน',1);if(C.pay(n,'mcap,swim.fre',d=>{d.plP=t}))tell('จ่ายค่าเข้าแล้ว '+n+' บาท'+ld(),1)}})}catch(e){bad('เคาน์เตอร์สระ',e)}};
 /* ---------- เสียงปั๊มน้ำของสระรอบตัว ได้ยินตั้งแต่ 25 ก้าว (สระคอนโดใช้ลูปเดิมของคอนโด) ---------- */
 const AM={t:0,on:0,near:null,nt:0},NR=14;
 const nearP=now=>{if(now-AM.nt<900)return AM.near;AM.nt=now;AM.near=null;try{if(F8&&W1.loc(S.x,S.y)){const H=HM();if(H&&H.inB&&H.inB())AM.near={I:F8,d:edgeD(F8)}}else{const z=DS.zAt(S.x,S.y);if(z&&z.kits&&z.g&&!z.pend)for(const B of z.kits.values()){if(!PK[B.k]||Math.hypot(B.x-S.x,B.y-S.y)>170)continue;let I=INF.get(B.kid);if(!I||I.B!==B){I=mkI(z,{kid:B.kid,kit:B.k});if(!I)continue;INF.set(B.kid,I)}const d=edgeD(I);if(!AM.near||d<AM.near.d)AM.near={I,d}}}}catch(e){bad('หาสระใกล้ตัว',e)}return AM.near};
 const cl=(v,a,b)=>v<a?a:v>b?b:v,nq=I=>[cl(S.x,I.x0,I.x1),cl(S.y,I.y0,I.y1)],edgeD=I=>{const q=nq(I);return Math.hypot(q[0]-S.x,q[1]-S.y)};
 const amb=now=>{if(now-AM.t<300)return;AM.t=now;const q=nearP(now),I=q&&q.I,ok=!!I&&PK[I.k].pump&&edgeD(I)<=25&&!document.hidden;try{if(ok){const e=nq(I),p=HOOK.spAt?HOOK.spAt(e[0],e[1],26):null,g=p?p.g*.5:0;HOOK.bedSet('mwpl','r_mwpool_1',Math.max(0,Math.min(.45,g)),p?p.pan:0,0,20000,1,.5);AM.on=1}else if(AM.on){HOOK.bedSet('mwpl',null,0);AM.on=0}}catch(e){bad('เสียงปั๊มสระ',e)}};
 const SND=['mwpjmp','mwpsrf','mwpplay','mwpstr','mwpund','mwswim'],sndNeed=()=>{try{if(!MW.inMw)return [];const q=AM.near;return U.on||q&&edgeD(q.I)<=NR?SND:[]}catch(e){return []}};
 /* ---------- ลูป ---------- */
 const tick=now=>{try{if(!(typeof EAR!=='undefined'&&EAR.on))amb(now);settle();const I=meW();if(!I)return;wet();
   if(U.dv){const el=now-U.dv;if(!U.vo)und(1);if(el>=U.br)surfUp('หมดลมหายใจ โผล่ขึ้นแล้ว');else if(!U.bw&&el>=U.br-8000){U.bw=1;tell('ใกล้หมดลมหายใจ อีก 8 วินาที')}}
   if(!U.cl&&isP(I)&&(I.k==='fac'||I.k==='ppool')&&/ปิด/.test(no(I))){U.cl=1;tell('สระปิดแล้ว ขึ้นจากสระได้เลย')}}catch(e){bad('ลูปในน้ำ',e)}};
 const leave=()=>{if(U.on)end(1);U.bz=0;und(0);if(AM.on)try{HOOK.bedSet('mwpl',null,0);AM.on=0}catch(e){}AM.near=null;AM.nt=0};
 /* ---------- ลงทะเบียน: พื้นน้ำลึก จุดบันไดสระ ชุดเสียง ---------- */
 const STR=[1,2,3,4,5,6].map(i=>'r_mwpstr_'+i),SF9={set:'mwpst9',r:1,g:.28},SN9='น้ำลึก';
 const HND={mwpld:w=>ladder(w)},DO={mwpld:'ลงบันไดสระ'};
 const put=()=>{let f=MW.npcPut(HND,DO);try{const A=window.__AUDIO;if(A&&A.FT&&A.FSURF){const s=A.FT[SF9.set];if(!Array.isArray(s)||s.length!==STR.length||s.some((n,i)=>n!==STR[i])){A.FT[SF9.set]=STR.slice();f++}const P=A.FSURF.mwswm;if(!P||P.set!==SF9.set||P.g!==SF9.g){A.FSURF.mwswm=Object.assign({},SF9);f++}}const N=window.__SURF&&window.__SURF.SURFN;if(N&&N.mwswm!==SN9){N.mwswm=SN9;f++}}catch(e){bad('ลงทะเบียนพื้นน้ำ',e)}
  const Q=MW.SNDQ=Array.isArray(MW.SNDQ)?MW.SNDQ:[];if(!Q.includes(sndNeed)){Q.push(sndNeed);f++}if(MW.inWater!==inW){MW.inWater=inW;f++}return f};
 const ok=()=>{try{const A=window.__AUDIO,N=window.__SURF&&window.__SURF.SURFN;return MW.npcOk(HND,DO)&&MW.inWater===inW&&Array.isArray(MW.SNDQ)&&MW.SNDQ.includes(sndNeed)&&(!A||!A.FT||!A.FSURF||(!!A.FSURF.mwswm&&A.FSURF.mwswm.set===SF9.set&&Array.isArray(A.FT.mwpst9)&&A.FT.mwpst9.length===STR.length))&&(!N||N.mwswm===SN9)}catch(e){return false}};
 const CODES=['mwpji','mwpli','mwplo','mwpst','mwpsp','mwpdi','mwpsf'];
 /* ---------- คู่มือและข่าว ---------- */
 const H389='รอบ 389: สระว่ายน้ำลงไปเล่นได้จริง เดินในน้ำ ว่าย ดำน้ำ และตีน้ำเล่น',TT389='สระว่ายน้ำและการลงน้ำ';
 const GD389=['ลงน้ำได้ที่สระคอนโด สระในบ้าน สระของเมืองหลวง คลองไม้ บึงในสวน และสระน้ำวัด','เดินไปชนขอบสระ เกมบอกความลึก กดทิศเดิมอีกครั้งเพื่อกระโดดลง','หรือกด Enter ที่บันไดสระ ค่อยๆ ลงทีละขั้น','ในน้ำใช้ลูกศรเดินเหมือนบนบก ยิ่งลึกยิ่งช้า น้ำท่วมหัวแล้วตัวคุณว่ายเอง','กด Enter ในน้ำ เลือกท่ากบ ท่าฟรีสไตล์ ท่ากรรเชียง ดำน้ำ ตีน้ำเล่น หรือขึ้นจากสระ','ตีน้ำเล่น กด Enter ซ้ำได้เรื่อยๆ คนรอบตัวได้ยินด้วย','ดำน้ำแล้วเสียงข้างบนจะอับลง กลั้นหายใจได้ 20 ถึง 45 วินาทีตามสมรรถภาพ','กด Z ลอยตัวพัก ความสดชื่นค่อยๆ กลับมา','กด R ฟังว่าลึกแค่ไหน และขอบใกล้สุดอยู่ทางไหน','ขึ้นจากสระ ว่ายไปแตะขอบแล้วกดทิศเดิมอีกครั้ง','ว่ายจริงแล้วสมรรถภาพเพิ่ม หิวและกระหายขึ้น ขึ้นมาแล้วตัวเปียก รอให้แห้งราว 4 นาที','สระเมืองหลวงจ่ายค่าเข้าที่เคาน์เตอร์ครั้งเดียว ลงได้ถึงเที่ยงคืน สระคอนโดใช้สิทธิ์เดิม'];
 const NB389=['เดินชนขอบสระแล้วกดทิศเดิมอีกครั้งเพื่อกระโดดลง หรือกด Enter ที่บันไดสระ','ในน้ำเดินและว่ายได้ทุกช่อง กด Enter เลือกท่าว่าย ดำน้ำ หรือตีน้ำเล่น กด Z ลอยตัวพัก','ใช้ได้ที่สระคอนโด สระในบ้าน สระของเมืองหลวง คลอง บึง และสระน้ำวัด'];
 const gOpen=()=>{try{menu('คู่มือ '+TT389,GD389.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'guide389',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}if(x)tell(x.t,1)}})}catch(e){bad('คู่มือสระ',e)}};
 const nPut=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.length)return 0;if(NEWS.some(n=>n&&n.gd==='r389'))return 0;newsFix();NEWS.push({id:Math.max(0,...NEWS.filter(n=>n&&Number.isFinite(n.id)).map(n=>n.id))+10,d:'2027-01-02',c:[C_SYS],gd:'r389',h:H389,b:NB389.slice()});newsFix();return 1}catch(e){bad('ข่าวรอบ 389',e);return 0}};
 const gPut=()=>{let f=0;try{const O=window.__GOPEN=window.__GOPEN||{};if(O.r389!==gOpen){O.r389=gOpen;f++}const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT389);if(!e){G.push([TT389,GD389.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD389.length){e[1]=GD389.slice();f++}}}catch(e){}return f};
 const gOk=()=>{try{const G=window.__GDX;return !!window.__GOPEN&&window.__GOPEN.r389===gOpen&&(!Array.isArray(G)||G.some(x=>x&&x[0]===TT389))}catch(e){return false}};
 const ALLT=()=>[H389,TT389,...NB389,...GD389,...LVT,...Object.keys(STK).map(k=>STK[k][0]),...Object.keys(PK).map(k=>PK[k].n)];
 /* ข้อทดสอบตัวเอง: ชุดอาคารทุกชุดที่มีช่องน้ำต้องอยู่ในตาราง PK (เพิ่มสระใหม่แล้วลืม = ฟ้อง) */
 const selfT=()=>{const F=[],Q=(c,w)=>{if(!c)F.push(w)};try{Q(!!F8,'ไม่พบสระของคอนโด');const P=MW.sys.cplan,C=MW.sys.capital,KS=C&&C.KITS?[...C.KITS.entries()]:P?Object.entries(P.K):[];KS.forEach(([k,d])=>{const w=Object.keys(d.L||{}).filter(c=>d.L[c][0]==='POOLW'||d.L[c][0]===T.POOLW);if(w.length&&d.M.some(r=>w.some(c=>r.includes(c))))Q(!!PK[k],'ชุด '+k+' มีน้ำแต่ลงไม่ได้ เพิ่มในตาราง PK')});
   Q([0,1,2,3,4].every(i=>!!LVT[i])&&lvD(.5)===0&&lvD(.9)===1&&lvD(1.2)===2&&lvD(1.5)===3&&lvD(1.6)===4,'ระดับน้ำผิด');const A=AUS();if(A&&A.PLA9)CODES.forEach(c=>Q(!!A.PLA9[c],'รหัสเสียงให้คนรอบตัวไม่ครบ '+c));if(A&&A.GRP9)SND.forEach(g=>Q(!!A.GRP9[g],'ไม่มีชุดเสียง '+g));ALLT().forEach(t=>{if(MW.txtBad(t))F.push('ข้อความเสีย '+String(t).slice(0,30))})}catch(e){F.push('ข้อทดสอบพัง '+e.message)}return F};
 MW.reg('pool',{PK,STK,WADE,LVT,U,D,AM,INF,F8,wAt,dep,lvD,len,land,no,paid,gate,nav,exits,surf,where,meTxt,key,entTxt,menu:menu9,ladder,desk,dvOn,dvOff,splash,float,begin,end,muf,brMax,paceMs,sndNeed,selfT,put,ALLT,GD389,wet:inW,fl:()=>!!(U.on&&U.fl),out:()=>{const I=meW();return I?!!PK[I.k].out:null},
  init:()=>{put()},start:()=>{put();gPut();setTimeout(()=>{put();gPut();nPut()},3500)},tick,ear:amb,leave,zchg:()=>{AM.nt=0},dgh:is=>{selfT().slice(0,8).forEach(w=>is.push('โลกปัจจุบัน สระว่ายน้ำ: '+w))}});
 const R=(i,w,o,f,x)=>MW.rule(i,w,o,f,Object.assign({sys:'pool'},x||{}));
 R('pl_api','พื้นน้ำ บันไดสระ และชุดเสียงของสระลงทะเบียนครบ',ok,()=>{put()});
 R('pl_on','สถานะในน้ำตรงกับช่องที่ยืน',()=>!MW.inMw||!!U.on===!!meW(),()=>settle(),{g:600}/* รอบ 397 (B397-06): ก้าวข้ามขอบน้ำเปลี่ยนตำแหน่งก่อน แล้ว step9 ตั้งสถานะในจังหวะถัดไป ตัวตรวจที่มาตรงกลางพอดีฟ้องเท็จ ให้เวลาสองรอบของแกนกลาง */);/* รอบ 394 (B394-06): ก้าวลงน้ำกับรอบตรวจชนกันพอดีไม่ใช่ความเสีย ต้องผิดค้างเกินหนึ่งวินาทีจึงฟ้อง */
 R('pl_dv','ไม่มีใครค้างอยู่ใต้น้ำเกินลมหายใจ และเสียงอับหยุดเมื่อโผล่ขึ้น',()=>U.dv?U.on&&Date.now()-U.dv<U.br+4000:!U.vo,()=>{if(U.dv)surfUp();und(0);cab()},{g:1500});
 R('pl_bz','การลงบันไดสระไม่ค้าง',()=>!U.bz||Date.now()-U.bz<4000,()=>{U.bz=0},{g:500});
 R('pl_guide','คู่มือสระว่ายน้ำเปิดได้',()=>gOk(),()=>{gPut()});
 R('pl_news','ข่าวรอบ 389 มีหนึ่งข่าว',()=>{try{return NEWS.filter(n=>n&&n.gd==='r389').length===1}catch(e){return true}},()=>{nPut()},{g:8000});
})()}catch(e){console.error('R389 pool',e);try{bugLog('รอบ 389','สระว่ายน้ำตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('pool','ตั้งไฟล์',e)}catch(x){}}
