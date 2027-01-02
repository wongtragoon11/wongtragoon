// ===== modern-world.js : โลกปัจจุบันและโลกมนุษย์ (สารบัญของ src/modern/) =====
// เนื้อหา: เขตของโลกปัจจุบัน หัวและท้ายบล็อก และรายการ //#include ที่ดึงไฟล์ต้นฉบับ 25 ไฟล์จาก src/modern/ ตามลำดับตายตัว (ต้องตรงกับ NEED ใน src/modern/core/engine.js ห้ามสลับ)
// โค้ดจริงของโลกปัจจุบันแก้ที่ไฟล์ใน src/modern/ แล้วรัน node build.js (ใช้แทน bundleNNN.py ของรอบก่อน) บรรทัด //#include แต่ละบรรทัดถูกแทนด้วยหัวคอมเมนต์ชื่อไฟล์ตามด้วยเนื้อไฟล์
// ห้ามลบหรือแก้บรรทัด //#region //#endregion และ //#include เลขลำดับคือลำดับการทำงานจริงในเกม

//#region [game 002330] try{(()=>{ const MAT={wood:{T:1.05,o:[[0,[['impactMetal_ligh
try{(()=>{
 const MAT={wood:{T:1.05,o:[[0,[['impactMetal_light_001',.21,0,0],['impactMetal_light_004',.25,0,0],['footstep_wood_001',.21,0,0]]],[.06,[['DoorOpen1',.37,0,.85],['DoorOpen2',.37,0,1],['r_door_1',1.17,0,.95],['r_old_door_1',1.13,.4,.8],['r_door_2',1.2,.25,1]]],[.16,[['Creak1',.16,0,0],['Creak2',.16,0,0],['Creak3',.13,0,0],['r_hullcreak_1',.17,0,0],['r_creaktree_1',.73,.3,.6],['r_creaktree_2',.66,.75,.6],['r_door_2',1.2,1.3,.6]]]],c:[[0,[['r_hullcreak_2',.12,0,0],['r_hullcreak_3',.12,0,0],['r_hullcreak_4',.18,0,0],['r_hullcreak_5',.17,0,0],['r_creaktree_1',.61,.9,.5],['r_creaktree_2',.98,0,.55],['r_creaktree_2',.63,1.3,.5],['r_door_2',.98,.6,.55],['Creak2',.16,.25,.5]]],[.18,[['DoorClose1',.3,0,0],['DoorClose2',.29,0,0],['DoorClose3',.23,0,0],['DoorClose4',.33,0,0],['r_doorshut_1',1.2,.25,.8]]],[.3,[['footstep_wood_000',.22,0,0],['footstep_wood_002',.19,0,0],['footstep_wood_003',.24,0,0],['footstep_wood_004',.19,0,0],['impactMetal_light_000',.2,0,0],['impactMetal_light_002',.23,0,0],['impactMetal_light_003',.16,0,0]]]]},bamboo:{T:.8,o:[[0,[['DoorOpen1',.35,.03,.6],['r_hullcreak_1',.31,0,0]]],[.1,[['r_hullcreak_2',.12,0,0],['r_hullcreak_3',.12,0,0],['r_hullcreak_4',.18,0,0],['r_hullcreak_5',.17,0,0],['Creak3',.13,0,0],['Creak1',.26,0,.3],['r_creaktree_1',.61,1,.45]]]],c:[[0,[['Creak3',.13,0,0],['r_hullcreak_4',.18,0,0],['r_hullcreak_2',.12,0,0]]],[.12,[['DoorClose1',.3,0,.4],['DoorClose4',.33,0,.4],['DoorClose2',.29,0,.4],['r_hullcreak_5',.31,0,0],['r_hullcreak_3',.21,0,0]]]]},heavy:{T:1.3,o:[[0,[['r_doorheavy_2',1.2,0,1],['r_door_2',1.2,.25,1.2],['r_gate_1',1.2,0,.7]]],[.2,[['r_creaktree_1',.73,0,.7],['r_creaktree_1',.61,.8,.7],['r_creaktree_2',.66,.3,.7],['r_creaktree_2',.63,1.1,.7],['r_door_1',1.2,.2,.8]]]],c:[[0,[['r_creaktree_2',.98,0,.5],['r_creaktree_1',.73,.4,.5],['r_door_2',1.2,1.6,.6],['Creak2',.16,0,0],['r_hullcreak_1',.17,0,0]]],[.3,[['r_doorheavy_1',1.2,.75,1.2],['r_old_door_2',1.08,1.55,.85],['r_doorshut_1',1.2,.2,1]]]]},metal:{T:1.1,o:[[0,[['impactPlate_light_000',.26,0,0],['impactPlate_light_001',.28,0,0],['impactPlate_light_002',.26,0,0],['impactPlate_light_003',.25,0,0],['impactPlate_light_004',.26,0,0]]],[.08,[['r_gate_1',1.2,0,.7],['r_chestopen_1',1.2,0,1.1]]],[.2,[['Creak1',.16,0,0],['Creak2',.16,0,0],['Creak3',.13,0,0]]]],c:[[0,[['r_hullcreak_2',.12,0,0],['r_hullcreak_3',.12,0,0],['r_hullcreak_4',.18,0,0]]],[.15,[['r_gate_1',1.2,.7,.6],['r_doorheavy_1',1.2,.75,.8]]],[.3,[['impactMetal_light_000',.2,0,0],['impactMetal_light_001',.21,0,0],['impactMetal_light_002',.23,0,0],['impactMetal_light_003',.16,0,0],['impactMetal_light_004',.25,0,0]]]]},stone:{T:1.05,o:[[0,[['r_doorheavy_2',1.2,0,1],['r_grind_1',.99,0,.75],['r_grind_1',.97,.8,.75],['r_grind_2',.96,0,.75],['r_grind_2',1.16,.8,.75]]],[.7,[['footstep_concrete_000',.42,0,0],['footstep_concrete_001',.49,0,0],['footstep_concrete_002',.51,0,0],['footstep_concrete_003',.44,0,0],['footstep_concrete_004',.41,0,0],['r_st_stone_1',.64,0,0],['r_st_stone_2',.69,0,0],['r_st_stone_3',.74,0,0],['r_st_stone_4',.71,0,0],['r_st_stone_5',.74,0,0],['r_st_stone_6',.71,0,0]]]],c:[[0,[['r_grind_1',.99,.4,.6],['r_grind_2',.96,.4,.6],['r_doorheavy_2',1.2,.3,.6]]],[.45,[['r_doorheavy_1',1.2,.75,1],['r_old_door_2',1.08,1.55,.85],['r_doorshut_1',1.2,.3,.9],['DoorClose3',.23,0,0]]],[.55,[['r_st_stone_1',.64,0,0],['r_st_stone_3',.74,0,0],['r_st_stone_5',.74,0,0],['footstep_concrete_001',.49,0,0],['footstep_concrete_003',.44,0,0]]]]},jade:{T:1,o:[[0,[['r_doorheavy_2',1.2,0,.9],['DoorOpen2',.37,0,1],['r_old_door_1',1.13,.45,.7]]],[.25,[['r_clink_1',.95,0,.22],['r_clink_2',1.12,0,.3],['r_clink_1',1.18,.18,.45],['impactPlate_light_001',.28,0,0],['impactPlate_light_003',.25,0,0]]],[.1,[['Creak3',.13,0,0],['r_hullcreak_4',.18,0,0]]]],c:[[0,[['r_hullcreak_5',.17,0,0],['Creak1',.26,0,.3]]],[.15,[['DoorClose2',.29,0,0],['DoorClose3',.23,0,0],['r_doorheavy_1',1.2,.75,.9]]],[.3,[['r_clink_2',1.03,.32,.5],['r_clink_1',1.18,.18,.45],['impactPlate_light_000',.26,0,0],['impactPlate_light_002',.26,0,0],['impactPlate_light_004',.26,0,0]]]]},ship:{T:.85,o:[[0,[['r_shipdoor_1',.44,0,0],['DoorOpen1',.37,0,.8]]],[.12,[['r_hullcreak_1',.17,0,0],['r_hullcreak_2',.12,0,0],['r_hullcreak_3',.12,0,0],['r_hullcreak_4',.18,0,0],['r_hullcreak_5',.17,0,0]]],[0,[['impactMetal_light_001',.21,0,0],['impactMetal_light_003',.16,0,0],['impactMetal_light_004',.25,0,0]]]],c:[[0,[['r_hullcreak_3',.12,0,0],['r_hullcreak_5',.17,0,0],['r_hullcreak_1',.17,0,0],['r_hullcreak_4',.18,0,0],['r_hullcreak_2',.12,0,0]]],[.12,[['r_shipdoorc_1',.34,0,0],['DoorClose4',.33,0,0]]],[.25,[['impactPlate_light_000',.26,0,0],['impactPlate_light_002',.26,0,0],['impactPlate_light_004',.26,0,0]]]]},portal:{T:1.35,o:[[0,[['r_portal_1',.11,0,1.1],['r_portal_2',1.2,.4,1.2],['r_portal_3',1.2,.1,1.1],['r_portal_1',.16,1.6,1]]],[.15,[['r_lp_shield_1',.6,1.3,1],['r_lp_shield_1',.97,2.2,1],['r_whoosh_4',.12,.4,.9],['r_whoosh_3',.19,1.3,.9],['r_swell_2',.6,.6,1]]]],c:[[0,[['r_portal_2',1.2,1.3,1],['r_portal_3',1.2,1.2,1],['r_portal_1',.22,.35,.9],['r_whoosh_4',.25,1,.9]]],[.1,[['r_lp_shield_1',1.2,3.2,.9],['r_whoosh_3',.26,.4,.8],['r_whoosh_3',.19,2,.8],['r_swell_2',.6,1,.7],['r_lp_shield_1',1.2,4.3,.9]]]]}};
 const MATN={wood:'ประตูไม้',bamboo:'ประตูไม้ไผ่',heavy:'ประตูไม้บานใหญ่',metal:'ประตูเหล็ก',stone:'ประตูหิน',jade:'ประตูหยก',ship:'ประตูเรือเหาะ',portal:'ประตูมิติ'};
 const kind=id=>{if(/^(bd_hmwf|mj\d|sr\da|sw\d)$/.test(id))return 'portal';if(/^sr\d[bc]$/.test(id)||/^bd_mr\d_\d+$/.test(id)||/^bd_h[mr]3(_\d+)?$/.test(id))return 'stone';
  if(/^bd_h[mr]5(_\d+)?$/.test(id))return 'jade';if(/^bd_h[mr]1(_\d+)?$/.test(id)||/^bd_h(mw|rw_\d+)$/.test(id))return 'bamboo';if(/^(sgcab\d+|bd_sh\d|bd_shr\d+)$/.test(id))return 'ship';
  if(/^(bd_trade|bd_auc|bd_arena|k4|ps_in|nlh_hall|bd_hm4|bd_hm6|csr_.+_hall|csr_nlc_palace_throne)$/.test(id))return 'heavy';if(/^(bd_forge|bd_rarm|nlb_.+_(forge|refine)|csr_.+_(tres|ptres))$/.test(id))return 'metal';return 'wood'};
 const mz=id=>MKZ[id]||id;/* รอบ 354: อาคารที่สร้างเพิ่มใช้เสียงประตูของแบบห้อง ทุกเครื่องจึงได้ยินชุดเดียวกัน ไม่ว่าอาคารมาก่อนหรือหลังคิดตาราง */
 const isPl=z=>!!z&&!z.mk&&typeof z.id==='string'&&(z.inn?!/^bd_sh\dd\d$/.test(z.id)&&z.id!=='nlh_auc':/^(k4|bd_hmwf|mj\d|sr\d[abc]|sw\d)$/.test(z.id));
 const DEP=id=>/^(bd_hr\d_\d+|bd_hrw_\d+|bd_shr\d+|bd_mr\d_\d+|sr\dc)$/.test(id)?3:/^(bd_hm\d|bd_hmw|sr\db)$/.test(id)?2:1;
 const h6=s=>{let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return ('00000'+(h%2176782336).toString(36)).slice(-6)};
 const sig=L=>L.map(e=>e[0]+'@'+e[3]+'+'+e[4]).sort().join('|');
 const PL={},BYC={},VAR={},ST={n:0,rx:0,miss:0,err:0,last:'',built:0,grp:{}};
 const EXC={shput:[['creaktree',.8,0],['thud_b',.6,.4]],stairs:[['st_stairs',.6,0],['st_stairs',.55,.28]],shstair:[['st_stairs',.6,0],['st_stairs',.55,.28],['hullcreak',.3,.56]]};/* เสียงที่คนรอบตัวต้องได้ยินเหมือนเจ้าของ: วางเรือเหาะ เดินบันไดหอการค้า เดินบันไดเรือ */
 const VNEED=id=>/^bd_hm\d$/.test(id)?['t','u']:/^sgcab\d+$/.test(id)?['c']:[];
 const seqOf=(P,v)=>{const T=P.T;let L=[];if(v!=='c')P.o.forEach(e=>L.push(e));if(v!=='o')P.c.forEach(e=>L.push([e[0],e[1],(v==='c'?0:T)+e[2],e[3],e[4]]));
  if(v==='t')L=[['r_tp_in_2',.45,0,0,0]].concat(L.map(e=>[e[0],e[1],e[2]+.45,e[3],e[4]]));if(v==='u')L.push(['r_tp_out_2',.45,T+1,0,0]);return L};
 const build=()=>{if(ST.built)return;ST.built=1;
  const ids=Z.filter(isPl).map(z=>z.id);if(!ids.includes('ps_in'))ids.push('ps_in');ids.sort();
  const grp={},used=new Set();ids.forEach(id=>{const k=kind(id);(grp[k]=grp[k]||[]).push(id)});
  Object.keys(grp).sort().forEach(k=>{const M=MAT[k],G=grp[k],n=G.length;ST.grp[k]=n;
   const cap=ph=>M[ph].reduce((a,L)=>a*L[1].length,1);
   const pick=(ph,i)=>{const C=cap(ph);for(let j=0;j<C;j++){const q=(i+j)%C,L=[];M[ph].forEach(([t,a])=>{const e=a[q%a.length];L.push([e[0],e[1],t,e[2],e[3]])});if(new Set(L.map(e=>e[0])).size<L.length)continue;/* ชุดเดียวไม่ใช้ไฟล์เสียงเดียวกันซ้ำสองชั้น */const s=sig(L);if(!used.has(s)){used.add(s);return L}}return null};
   G.forEach((id,i)=>{const o=pick('o',i),c=pick('c',i),cd='dz'+h6(id);PL[id]={id,k,o:o||[],c:c||[],T:M.T,cd,bad:!(o&&c)};
    VAR[id]=VNEED(id).map(v=>cd+v);BYC[cd]=[id,''];VNEED(id).forEach(v=>{BYC[cd+v]=[id,v]})})});
  try{const A=window.__AUDIO||{},REG=A.ACTREG,PA=A.PLA;if(Array.isArray(REG)&&PA)Object.keys(BYC).forEach(c=>{const q=BYC[c],P=PL[q[0]];if(!P||P.bad)return;if(!REG.includes(c))REG.push(c);PA[c]=seqOf(P,q[1]).map(e=>[e[0],e[1],e[2]])});
   if(Array.isArray(REG)&&PA)Object.keys(EXC).forEach(c=>{if(!REG.includes(c))REG.push(c);PA[c]=EXC[c]})}catch(e){ST.err++;ST.last='ลงทะเบียน '+e.message}
  try{const U=window.__KNUSE=window.__KNUSE||[],seen={};Object.keys(PL).forEach(id=>{const P=PL[id];P.o.concat(P.c).forEach(e=>{if(seen[e[0]])return;seen[e[0]]=1;U.push([e[0],'เสียงประตูประจำสถานที่ ('+MATN[P.k]+')'])})})}catch(e){}};
 const EN=()=>HOOK.eng2,AU=()=>window.__AUDIO||{};
 const playL=(L,p,dl,bus,tr,ok2)=>{const E2=EN();if(!E2||!E2.c())return false;let miss=0;L.forEach(e=>{if(!E2.buf(e[0])){miss++;E2.want(e[0])}});
  if(miss){if((tr|0)<4)setTimeout(()=>{try{if(playL(L,p,dl,bus,(tr|0)+1,ok2)&&ok2)ok2()}catch(e){ST.err++}},320);return false}/* รอบ 354: เสียงที่ดังหลังรอถอดรหัสก็นับว่าได้ยิน */
  const KO=(AU().KN||{}).off||{};let ok=false;L.forEach(e=>{const r=E2.env(e[0],{g:Math.min(1.2,e[1]*(p?p.g:1)),at:Math.max(0,(dl||0)+e[2]),off:e[3]>0?e[3]:(KO[e[0]]||0),dur:e[4]>0?e[4]:undefined,att:.004,rel:.07,pan:p?p.pan:0,lp:p?p.lp:0,bus:bus||'skill'});if(r)ok=true});return ok};
 const pass=(id,v)=>{try{build();id=mz(id);const P=PL[id];if(!P||P.bad){ST.miss++;ST.last='ไม่มีเสียงประตู '+id;return false}v=v||'';if(v&&v!=='o'&&!BYC[P.cd+v])v='';
   playL(seqOf(P,v),null,0,'skill');ST.n++;if(v!=='o'){try{mp18(P.cd+v)}catch(e){}}return true}catch(e){ST.err++;ST.last=String((e&&e.message)||e);return false}};
 const of2=(a,b)=>{build();a=mz(a);b=mz(b);const A=PL[a]&&!PL[a].bad?a:null,B=PL[b]&&!PL[b].bad?b:null;if(A&&B)return DEP(A)>DEP(B)?A:B;return B||A||null};
 const door=(a,b,v)=>{const id=of2(a,b);if(!id){ST.miss++;ST.last='ไม่มีเสียงประตูระหว่าง '+a+' กับ '+b;return false}return pass(id,v)};
 const fcode=(a,b)=>{const id=of2(a,b);return id?PL[id].cd:null};
 HOOK.drRx=(code,x,y,o,dl)=>{const q=BYC[code];if(!q)return undefined;try{build();const P=PL[q[0]];if(!P||P.bad)return false;if(o&&typeof o==='object'){const t9=Date.now()+(dl||0)*1000;if(t9-(o.dr186||0)<300)return false;o.dr186=t9}/* คนเดียวส่งเสียงประตูรัวเกินจริงไม่ได้ (กันคนแก้โค้ดส่งรัว) ศิษย์หลายคนตามเข้าประตูพร้อมกันได้ยินชุดเดียว */const A=AU(),p=A.spOf?A.spOf(x,y,45):null;if(!p)return false;
   const g=p.g*(EN()&&EN().med?EN().med():1);if(!(g>=.03))return false;const hr=()=>{ST.rx++;try{A.SPA.act++}catch(e){}},ok=playL(seqOf(P,q[1]),{g,pan:p.pan,lp:p.lp},dl,'pl',0,hr);if(ok)hr();return ok}catch(e){ST.err++;return false}};
 /* ประตูแต่ละบานพาไปสถานที่ไหน (ใช้ตรวจว่าทุกบานมีเสียง) คืน undefined = ไม่ใช่ประตู */
 const tgt=w=>{if(!w||typeof w!=='object')return undefined;
  if(w.shd)return w.shipIn?'bd_sh'+w.shipIn:w.shipOut?w.z:'';if(w.shdoor)return w.shdoor;if(w.shrback)return w.z;if(w.hmdoor)return w.hmdoor;if(w.hmback||w.hmout)return w.z;
  if(w.mjdoor)return w.mjdoor;if(w.mjback||w.mjout)return w.z;if(w.pwdoor)return w.pwdoor;if(w.pwhut)return 'bd_hmw';if(w.pwback||w.pwhutout||w.pwout)return w.z;if(w.pwhouse)return of2('bd_hmwf','bd_hm'+w.ht)||'';
  if(w.swout)return w.z;if(w.sr82==='out')return w.z;if(w.sr82==='go')return of2(w.z,w.to)||'';if(w.npc==='sgdoor')return w.z;
  if(w.mk||w.shst||/^บันได/.test(String(w.n||'')))return undefined;/* รอบ 350: ทางเชื่อมกลางแจ้งที่สร้างเพิ่ม ไม่ใช่ประตูอาคาร ใช้เสียงเปิดประตูกลาง */let g=null;try{g=w.go}catch(e){g=null}if(!g)return undefined;const nz=zoneAt(g.x,g.y);return nz?of2(w.z,nz.id)||'':''};
 const CC={st:null,pk:0,wl:-1,t:0,nc:0};/* ส่วนที่ไม่เปลี่ยนระหว่างเล่นคิดครั้งเดียว ประตูทั้งโลกตรวจใหม่เมื่อจำนวนจุดเปลี่ยนหรือทุก 30 วินาที (ตัวตรวจเบา ไม่กินเวลาเครื่อง) */
 const chk=()=>{const o=[];try{build();const A=AU(),REG=new Set(A.ACTREG||[]),PA=A.PLA||{},K=A.KN||{},KU=K.url||{},KD=K.dur||{};const ids=Object.keys(PL);
  if(!CC.st||(K.pack&&!CC.pk)){CC.pk=K.pack?1:0;const so=new Set(),sc=new Set();let bad=0,dup=0,same=0,fm=0;
   ids.forEach(id=>{const P=PL[id];if(P.bad||!P.o.length||!P.c.length){bad++;return}const a=sig(P.o),b=sig(P.c);if(a===b)same++;if(so.has(a)||sc.has(a))dup++;so.add(a);if(sc.has(b)||so.has(b))dup++;sc.add(b);
    [P.o,P.c].forEach(L=>{if(new Set(L.map(e=>e[0])).size<L.length)fm++});P.o.concat(P.c).forEach(e=>{if(K.pack&&!KU[e[0]])fm++;else if(KD[e[0]]>0&&e[3]+(e[4]||0)>KD[e[0]]+.05)fm++;if(!(e[1]>0&&e[1]<=1.2))fm++})});
   CC.st=[bad,dup,same,fm]}
  const [bad,dup,same,fm]=CC.st;let cb=0;
  if(ids.length<200)o.push('เสียงประตู: สถานที่ที่มีประตูน้อยผิดปกติ '+ids.length+' แห่ง');
  ids.forEach(id=>{const P=PL[id];if(P.bad)return;[P.cd].concat(VAR[id]||[]).forEach(c=>{if(!/^[a-z0-9]{1,10}$/.test(c)||!REG.has(c)||!PA[c]||!BYC[c]||BYC[c][0]!==id)cb++})});
  if(Object.keys(BYC).length!==ids.length+ids.reduce((s,id)=>s+(VAR[id]||[]).length,0))cb++;
  if(bad)o.push('เสียงประตู: สถานที่ไม่มีคู่เสียงเปิดปิด '+bad+' แห่ง');if(dup)o.push('เสียงประตู: เสียงประตูซ้ำกับที่อื่น '+dup+' ชุด');if(same)o.push('เสียงประตู: เสียงเปิดเหมือนเสียงปิด '+same+' แห่ง');
  if(fm)o.push('เสียงประตู: ไฟล์เสียงหรือช่วงเสียงผิด '+fm+' จุด');if(cb)o.push('เสียงประตู: รหัสเสียงให้คนรอบตัวผิด '+cb+' รหัส');
  const now=Date.now();if(W.length!==CC.wl||now-CC.t>30000){CC.wl=W.length;CC.t=now;let nc=0;W.forEach(w=>{const t=tgt(w);if(t===undefined)return;if(!t||!PL[t]||PL[t].bad)nc++});CC.nc=nc}
  if(CC.nc)o.push('เสียงประตู: ประตูที่ยังไม่มีเสียงประจำสถานที่ '+CC.nc+' บาน');
  if(typeof HOOK.drRx!=='function')o.push('เสียงประตู: ตัวเล่นเสียงประตูของคนรอบตัวหาย');if(Object.keys(EXC).some(c=>!REG.has(c)||!PA[c]))o.push('เสียงประตู: เสียงวางเรือหรือเดินบันไดของคนรอบตัวหาย');
  if(ST.err>20)o.push('เสียงประตู: เล่นเสียงพลาดหลายครั้ง')}catch(e){o.push('เสียงประตู: ตัวตรวจพัง '+e.message)}return o};
 build();
 window.__DR186={pass,door,fcode,of:of2,PL,BYC,VAR,ST,MAT,MATN,EXC,CC,build,seqOf,kind,sig,chk,tgt,DEP};
 CHK.push(()=>{try{return chk()}catch(e){return['เสียงประตู: ตัวตรวจพัง '+e.message]}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m));
  try{const L=Object.keys(PL);let bad=0;L.forEach(id=>{const P=PL[id];if(P.bad)return;const s=seqOf(P,'');const tO=Math.max(...P.o.map(e=>e[2])),tC=Math.min(...s.slice(P.o.length).map(e=>e[2]));if(!(tC>tO))bad++});if(bad)is.push('เสียงประตู: เสียงปิดไม่ได้ตามหลังเสียงเปิด '+bad+' แห่ง')}catch(e){is.push('เสียงประตู: ตรวจลำดับเสียงพัง '+e.message)}});
})()}catch(e){console.error('R186',e);try{bugLog('รอบ 186','เสียงประตูไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002330]

//#region [game 002490] หัวบล็อกโลกปัจจุบันและโลกมนุษย์ (คอมเมนต์สรุปทุกรอบ) ไฟล์ต้นฉบับอยู่ใน src/modern/
/* ===== รอบ 206 ถึง 230 (5 ถึง 13 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์ โค้ดต้นฉบับอยู่ในคลัง GitHub ที่ src/modern/ (แก้ที่นั่นแล้วรวมด้วย tools/tests-r209/build224/bundle224.py)
   รอบ 206: โลกปัจจุบัน เฟส 1 (กฎหมวด 31 เอกสารโปรเจกต์ rules/modern-world.md) โครงสร้างไฟล์แยกส่วน ลูปเกม เวลาไทยจริง ย่านที่อยู่อาศัย ประตูมิติ ทะเบียนตัวกัน
   รอบ 207: ร่างคนธรรมดาในโลกมนุษย์ทั้งสองใบ (กฎหมวด 34 เอกสารโปรเจกต์ rules/human-worlds.md ไฟล์ systems/bodySystem.js) เสียงรถบนช่องจราจร เสียงเท้าแยกตามพื้น เงินสดและกระเป๋าของร่าง
   รอบ 208: เช็กอินรายวันและร้านหยกเซียนใช้ได้ทุกโลก เปิดโลกปัจจุบันให้ผู้เล่นทุกคน
   รอบ 209: ชีวิตในเมือง (กฎหมวด 31 ส่วนเพิ่ม rules/modern-world-add-r209.md) ร้านสะดวกซื้อเดินเข้าได้จริง ค่าของร่างกาย การกินดื่ม งาน 3 อาชีพ การออกกำลังกาย ปุ่มของโลกผู้ฝึกตนเงียบในโลกมนุษย์
   รอบ 210: เมืองใหญ่ กรุงเทพมหานคร (กฎหมวด 31 ส่วนเพิ่ม rules/modern-world-add-r210.md) ผังเมืองหลายย่าน จราจรจริง ชาวเมือง
   รอบ 211: คอนโดรื่นรมย์ เรสซิเดนซ์ เปิดให้เช่า ห้องของเจ้า สระว่ายน้ำ ห้องฟิตเนส (กฎหมวด 31 ส่วนเพิ่ม rules/modern-world-add-r211.md ไฟล์ systems/homeSystem.js)
   รอบ 212: ข้างในกับข้างนอกอาคารแยกกัน ประตูเลื่อนปิด เสียงกินเคี้ยวหลายคำ กาแฟกระป๋อง เดินอัตโนมัติรอรถผ่าน (rules/modern-world-add-r212.md)
   รอบ 213: เงินตั้งต้น 15,000 บาท (rules/modern-world-add-r212.md)
   รอบ 214: รถมอเตอร์ไซค์ เสียงเครื่องเสียงเดียวไต่ระดับตามรอบเครื่อง ยกเลิกงานแล้วคืนรถทันที ปุ่มรถบนมือถือครบ (เอกสารโปรเจกต์ rules/modern-world-add-r214.md)
   รอบ 215: คนอื่นได้ยินเสียงเครื่องรถ ลงจากรถด้วย Esc เป๊ปซี่ ขวดดื่มได้หลายครั้ง ของกินเพิ่ม (เอกสารโปรเจกต์ rules/modern-world-add-r215.md)
   รอบ 216: ข้างในข้างนอกอาคารแยกกันทุกปุ่มค้นหา (A Tab P) ปุ่ม Tab เลือกสิ่งรอบตัวในโลกปัจจุบัน (เอกสารโปรเจกต์ rules/modern-world-add-r216.md)
   รอบ 217: คอนโดเป็นห้องจริงเดินเองได้ทุกโซน ของในคอนโดเป็นจุดในโลก ปุ่ม Tab ใช้ข้างในได้ (เอกสารโปรเจกต์ rules/modern-world-add-r217.md)
   รอบ 218: เมนูแผนที่ M แยกข้างในกับข้างนอกอาคาร ตารางสินค้ากลาง 338 อย่าง ของใช้ที่ไม่ใช่ของกิน แมวจร อาชีพใหม่ 17 อาชีพ แคชเชียร์ได้เงินตามจำนวนลูกค้า (เอกสารโปรเจกต์ rules/modern-world-add-r218.md)
     ไฟล์ใหม่ systems/goodsSystem.js careerSystem.js
   รอบ 219: โทรศัพท์มือถือ ปุ่ม C เรียกวินมอเตอร์ไซค์ แอปไรเดอร์รับงานส่งของ และแอปอื่น (เอกสารโปรเจกต์ rules/modern-world-add-r219.md ไฟล์ใหม่ systems/phoneSystem.js)
   รอบ 220: เสียงบันทึกจริงชุดใหม่จากแหล่งที่เปิดสิทธิ์เว็บแล้ว โหมดสั่นของโทรศัพท์ เสียงแบงก์ตามจำนวนเงินจริง รถเมล์และรถบรรทุกหกล้อบนถนนเลียบเมือง เบรกลม แผ่นเหล็กบนถนน ตุ๊กแกกลางคืน (เอกสารโปรเจกต์ rules/modern-world-add-r220.md)
   รอบ 221: ร้านกาแฟรื่นรมย์ อาคารจริงเดินเข้าได้ สั่งเครื่องดื่ม 20 เมนู และงานบาริสต้าแบบเกมร้านกาแฟต้นแบบ เสียงร้านกาแฟบันทึกจริง 14 ไฟล์ (เอกสารโปรเจกต์ rules/modern-world-add-r221.md ไฟล์ใหม่ systems/cafeSystem.js)
   รอบ 223: ร้านเช่ารถรื่นรมย์และปั๊มน้ำมัน รถยนต์ 6 คันขับเองได้ เกียร์ 1 ถึง 4 ห้องโดยสารเงียบ เปิดปิดกระจก ระบบเบรกฉุกเฉิน (เอกสารโปรเจกต์ rules/modern-world-add-r223.md ไฟล์ใหม่ systems/carSystem.js)
   รอบ 224: รถไปได้ทุกที่นอกอาคาร ผู้โดยสารขึ้นได้ตามจำนวนเบาะ ล็อกประตู เตือนสิ่งขวางทาง 100 ก้าว แบบเกมต้นแบบ (เอกสารโปรเจกต์ rules/modern-world-add-r224.md)
   รอบ 225: กระเป๋าแบบเดียวกันทุกโลก โลกปัจจุบันและดาวเหรินเจียนส่งข้อมูลให้กระเป๋ากลางในไฟล์เกมหลัก (systems/bodySystem.js PVM PVR)
   รอบ 226: เสียงเดินแยก 30 พื้นที่ และเสียงชนแยก 44 สิ่งในย่านรื่นรมย์ ตามที่ผู้บงการเลือก (หน้าเลือกเสียงชุดที่ 11 และ 12) เสียงเท้าและเสียงชนชุดเดิมออกจากเกม
   รอบ 227: รถไม่ติด รถในจราจรหลบให้รถของผู้เล่น ลงจากรถได้ทุกที่ ถอยหลังเลี้ยวได้ ขับอัตโนมัติถอยออกจากที่ติด (systems/trafficSystem.js carSystem.js กฎ rules/modern-world-add-r227.md)
   รอบ 228: เสียงเตือนถอยหลัง (ไฟถอยมีเสียง) เสียงยางลากตอนเบรกแรง ลมเบรกรถบรรทุก คนรอบตัวได้ยิน แตรรถเก๋งและมอเตอร์ไซค์คนรอบตัวได้ยิน ข่าวรอบ 225 ขึ้นไปเลื่อนตามในรอบลูปเดียวกัน (13 ธ.ค. 2569)
   รอบ 229: รถของผู้เล่นขับทะลุได้ทุกอย่าง (กำแพง รั้ว ต้นไม้ รถในจราจร คน สิ่งของ) ยกเว้นอาคารและห้อง ขับอัตโนมัติไม่ติดกำแพงอีก (13 ธ.ค. 2569)
   รอบ 230: ปุ่ม J เรียกรถมาข้างตัวและขับรถได้ทุกโลก (โลกผู้ฝึกตน ดาวเหรินเจียน ใช้แผนที่ของเกมหลัก เข้าไม่ได้เฉพาะอาคาร ห้อง เขตที่ขั้นยังไม่ถึง) รถวิ่งไม่จำกัดความเร็ว ลงจากรถแล้วกด Enter ขึ้นรถได้เลย เสียงท่อไอเสียที่ท้ายรถ (rules/modern-world-add-r230.md)
   รอบ 233: ตลาดนัดรื่นรมย์ อาหารริมทางของกรุงเทพฯ 14 แผง 77 อย่าง เปิดปิดตามนาฬิกาของโลกปัจจุบัน (18 ธ.ค. 2569 ไฟล์ใหม่ systems/marketSystem.js กฎ docs/rules/modern-world-add-r233.md)
     ฟังก์ชันต้นฉบับที่แก้ (ไม่ห่อทับ) อยู่ในสคริปต์ build206.py build207.py build209.py build210.py build211.py build212.py build213.py build217.py build218.py และ build219.py ===== */

//#endregion [game 002490]

//#include [game 002500] src/modern/core/engine.js

//#include [game 002510] src/modern/systems/goodsSystem.js

//#include [game 002520] src/modern/core/stateManager.js

//#include [game 002530] src/modern/systems/worldSystem.js

//#include [game 002540] src/modern/systems/citySystem.js

//#include [game 002550] src/modern/systems/timeWeatherSystem.js

//#include [game 002560] src/modern/systems/characterSystem.js

//#include [game 002570] src/modern/systems/housingSystem.js

//#include [game 002580] src/modern/systems/economySystem.js

//#include [game 002590] src/modern/systems/interactionSystem.js

//#include [game 002600] src/modern/systems/audioSystem.js

//#include [game 002610] src/modern/systems/databaseSystem.js

//#include [game 002620] src/modern/systems/bodySystem.js

//#include [game 002630] src/modern/systems/lifeSystem.js

//#include [game 002640] src/modern/systems/shopSystem.js

//#include [game 002650] src/modern/systems/jobSystem.js

//#include [game 002660] src/modern/systems/careerSystem.js

//#include [game 002670] src/modern/systems/trafficSystem.js

//#include [game 002680] src/modern/systems/citizenSystem.js

//#include [game 002690] src/modern/systems/homeSystem.js

//#include [game 002700] src/modern/systems/bikeSystem.js

//#include [game 002710] src/modern/systems/phoneSystem.js

//#include [game 002720] src/modern/systems/cafeSystem.js

//#include [game 002730] src/modern/systems/carSystem.js

//#include [game 002735] src/modern/systems/marketSystem.js

//#include [game 002736] src/modern/systems/districtSystem.js

//#include [game 002737] src/modern/systems/trainSystem.js

//#include [game 002738] src/modern/systems/railSystem.js

//#include [game 002739] src/modern/systems/isleSystem.js

// รอบ 380: แกนเมืองหลวงและทางหลวงเข้าเมือง ต้องโหลดหลังตัวสร้างเมือง
//#include [game 002741] src/modern/systems/capitalSystem.js

//#region [game 002740] ท้ายบล็อกโลกปัจจุบันและโลกมนุษย์
/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 230) ===== */

//#endregion [game 002740]

// รอบ 378: ไฟแดง เสียงทางข้าม และป้ายรถเมล์ของเมืองที่มีถนน 8 ช่องทาง
//#include [game 002742] src/modern/systems/signalSystem.js

// รอบ 335: เสียงล้อรถตามพื้นจริง โช้ค แอ่งน้ำ แผ่นเหล็ก ต้องโหลดหลังระบบรถ (อ่านระบบอากาศตอนใช้งาน)
//#include [game 002744] src/modern/systems/tyreSystem.js

// รอบ 257: สวนผักชุมชนบนเกาะเมืองอยุธยา ต้องโหลดหลังตัวสร้างเมืองและเกาะเมือง (อ่านผัง ISLE.FARM) เลขระหว่าง 002739 กับ 002740 ไม่ว่าง จึงใช้ 002745 ต่อจากท้ายบล็อก (โค้ดทั้งเกมอยู่ในขอบเขตเดียวกัน)
//#include [game 002745] src/modern/systems/farmSystem.js

// รอบ 266: ฝน ฟ้าร้อง พื้นเปียก ร่ม โหลดท้ายสุด (ใช้แผนที่ เสียง และยานพาหนะของระบบข้างบน)
//#include [game 002746] src/modern/systems/weatherSystem.js

// รอบ 268: เพลงในรถ ต้องโหลดหลังระบบรถ
//#include [game 002747] src/modern/systems/radioSystem.js

// รอบ 323: คลังเพลงและคลิปในรถ ต้องโหลดหลังเพลงในรถ
//#include [game 002748] src/modern/systems/clipLibSystem.js

// รอบ 322: ตัวเล่นและหน้า TikTok ในรถ ต้องโหลดหลังเพลงในรถและคลังเพลง
//#include [game 002749] src/modern/systems/tiktokSystem.js

// รอบ 376: ชาวเมืองที่ใช้ชีวิตจริงและเสียงพูดทยอยโหลด ต้องโหลดหลังจราจร ร้าน ชาวเมืองเดิม ผังเมือง และอากาศ
//#include [game 002743] src/modern/systems/peopleSystem.js

// รอบ 379: พิมพ์ถามชาวเมืองแล้วเขาตอบเป็นเสียง (เรียกชาวเมืองตอนใช้งานเท่านั้น โหลดก่อนได้)
//#include [game 003305] src/modern/systems/peopleAskSystem.js

// รอบ 380: ระบบของเมืองหลวง ไฟล์ของแชตงาน ข ถึง ช (เจ้าของไฟล์แก้ไฟล์ตัวเองเท่านั้น ห้ามแก้บรรทัดพวกนี้)
//#include [game 003230] src/modern/systems/capitalPlan.js

// รอบ 382: สิ่งที่ทำได้ในอาคารของเมืองหลวง โหลดต่อจากผังเมือง
//#include [game 003235] src/modern/systems/capitalPlaceSystem.js

// รอบ 388: รถเมล์ แท็กซี่ และสะพานลอยแบบคันจริง โหลดหลังจราจร ไฟแดง รถยนต์ และสถานที่ในเมืองหลวง
//#include [game 003236] src/modern/systems/rideSystem.js

//#include [game 003240] src/modern/systems/queueSystem.js

//#include [game 003250] src/modern/systems/bankSystem.js

//#include [game 003260] src/modern/systems/officeSystem.js

//#include [game 003270] src/modern/systems/hospitalSystem.js

//#include [game 003275] src/modern/systems/capPaySystem.js

//#include [game 003280] src/modern/systems/estateSystem.js

//#include [game 003290] src/modern/systems/bizSystem.js

//#include [game 003300] src/modern/systems/capitalPeopleSystem.js

// รอบ 384: ที่ทำงานของทุกเมือง (กฎเหล็กข้อ 60) ต้องโหลดหลังตัวสร้างเมือง ระบบงานเรียกตอนใช้งาน
//#include [game 003292] src/modern/systems/jobPlaceSystem.js

// รอบ 389: น้ำที่ลงไปเดิน ว่าย และเล่นได้จริง (กฎเหล็กข้อ 63) ต้องโหลดหลังตัวสร้างเมือง คอนโด บ้าน และเมืองหลวง
//#include [game 003310] src/modern/systems/poolSystem.js

// รอบ 392: เตียง โซฟา เก้าอี้ ม้านั่ง เก้าอี้โรงหนัง ใช้ปุ่ม Z (กฎเหล็กข้อ 64) และโทรทัศน์จริง ต้องโหลดหลังตัวสร้างเมือง คอนโด บ้าน เมืองหลวง และเพลงในรถ
//#include [game 003311] src/modern/systems/seatSystem.js
//#include [game 003312] src/modern/systems/tvSystem.js
//#include [game 003313] src/modern/systems/stairSystem.js
//#include [game 003314] src/modern/systems/bathSystem.js
//#include [game 003315] src/modern/systems/kitchenSystem.js
//#include [game 003316] src/modern/systems/serviceSystem.js
//#include [game 003317] src/modern/systems/sportSystem.js
//#include [game 003318] src/modern/systems/filmSystem.js
//#include [game 003319] src/modern/systems/craftSystem.js
// รอบ 390: รถไฟฟ้า รถไฟความเร็วสูง และรถไฟราง ต่อถึงทุกแผนที่ (กฎเหล็กข้อ 65) ต้องโหลดหลังตัวสร้างเมือง รถไฟเดิม และเมืองหลวง
//#include [game 003320] src/modern/systems/lineSystem.js
