// ===== sect-npc-system.js : สำนัก ผู้คน และผู้ติดตาม =====
// เนื้อหา: ผู้คนในเกม (NPC) และการคุย สำนัก ตำแหน่งและแต้มคุณูปการ สำนักส่วนตัวของผู้เล่น ผู้อาวุโสและศิษย์ ผู้ติดตาม ทีม สัตว์อสูรเลี้ยง สหายร่วมมรรคา สงครามสำนัก ตำราลับและข่าวลือ
// ไฟล์นี้เป็นชิ้นส่วนของเกม แก้เฉพาะจุดแล้วรัน node build.js เพื่อประกอบเข้า index.html ห้ามลบหรือแก้บรรทัด //#region และ //#endregion เลขลำดับคือลำดับการทำงานจริงในเกม

//#region [game 000610] รอบ 108: ยืนนอกเขตแล้วกด Enter เดิมพัง | npcNear _talk A.talk= A.craft=
const npcNear=()=>{const z=zoneAt(S.x,S.y);if(!z)return null;/* รอบ 108: ยืนนอกเขตแล้วกด Enter เดิมพัง */return npcPick(z)};/* รอบ 224 ตรวจแก้ */
const _talk=A.talk;A.talk=function(){const n=npcNear();if(n&&n.npc==='exch')return exchMenu();if(n&&n.npc==='tailor')return craftMenu('tailor',n);return _talk()};
A.craft=function(){const n=npcNear();if(n&&RECIPES[n.npc])return craftMenu(n.npc,n);say('ต้องอยู่ใกล้ร้านช่างหนัง ร้านตีเหล็ก หรือร้านเภสัชกร')};

//#endregion [game 000610]

//#region [game 000690] NPCDO
const NPCDO={chief:'รับเควสต์ล่ากระต่ายและรางวัล',smith:'ซื้ออาวุธและคัมภีร์ สร้างกระบี่ (กด Enter คุย)',herb:'ซื้อน้ำยาและโอสถ สร้างน้ำยา (กด Enter คุย)',tailor:'สร้างเกราะ (กด Enter คุย)',exch:'แลกเหรียญและหินวิญญาณ ขายวัตถุดิบ'};

//#endregion [game 000690]

//#region [game 000710] รอบที่ 5: ตัวห่อกระเป๋าเดิมยุบเข้า invMenu/useItem ต้นฉบับแล้ว | NPOS W.forEach() npcAt npcBlk
// descriptions in inventory
/* รอบที่ 5: ตัวห่อกระเป๋าเดิมยุบเข้า invMenu/useItem ต้นฉบับแล้ว */
// NPCs spaced ~39 apart (village 3, forest market 2), solid, with own voices
const NPOS={smith:[4,37],chief:[42,48],herb:[80,37],tailor:[10,52],exch:[49,63]};
W.forEach(w=>{if(w.npc&&NPOS[w.npc]){w.x=NPOS[w.npc][0];w.y=NPOS[w.npc][1];if(w.npc==='tailor'||w.npc==='exch'){w.n+=' (ตลาดหมู่บ้าน)'}}});
const npcAt=(x,y,z)=>W.find(w=>w.npc&&w.z===z.id&&w.x===x&&w.y===y);
const npcBlk=(x,y,z)=>W.find(w=>w.npc&&!w.fo&&!w.fk&&w.z===z.id&&w.x===x&&w.y===y); 
//#endregion [game 000710]

//#region [game 000940] hfee healSvc NPC7 _talk7 A.talk=
const hfee=()=>5+2*S.step;
function healSvc(w){const f=hfee()*100;if(S.gold<f)return say('หินวิญญาณไม่พอ ต้องใช้ '+hfee()+' ก้อน');mny('heal,'+S.step,()=>{S.gold-=f});if(w!=='qi')S.hp=mhp();if(w!=='hp')S.qi=mqi();sfx('cast');say('รักษาเรียบร้อย เลือด '+hpN()+' ปราณ '+nShort(Math.floor(S.qi)))}
const NPC7={tsword:n=>teachMenu(n,['qpalm','qifist','thpalm']),tdef:n=>teachMenu(n,['qbarrier','diamond']),tgroup:n=>teachMenu(n,['windslash','rockfall','swordrain1','blizzard','firestorm','thunderfall','swordstorm']),
 healer:n=>teachMenu(n,['heal1','heal2','groupheal','heal3','heal4'],[{t:'รักษาเลือดจนเต็ม ราคา '+hfee()+' หินต่ำ',f:()=>healSvc('hp')},{t:'ฟื้นปราณจนเต็ม ราคา '+hfee()+' หินต่ำ',f:()=>healSvc('qi')},{t:'รักษาเลือดและปราณจนเต็ม ราคา '+hfee()+' หินต่ำ',f:()=>healSvc('both')}])};
const _talk7=A.talk;A.talk=function(){const n=npcNear();if(n&&NPC7[n.npc])return NPC7[n.npc](n);return _talk7()};

//#endregion [game 000940]

//#region [game 000970] รอบที่ 15: ตำแหน่งสำนักเพิ่มโบนัสเดิมอีก 10 เปอร์เซ็นต์ของโบนัสต่อขั้นตำแหน่งที่สูงก… | sectB SECT
function sectB(k){const b={k1:{atk:1.15},k2:{qi:1.2},k3:{hp:1.2,def:1.25},k4:{atk:1.1,hp:1.1}}[S.sect];let v=(b&&b[k])||1;const rk=S.r15&&Number.isFinite(S.r15.rank)?Math.min(5,Math.max(0,Math.floor(S.r15.rank))):0;if(v>1&&rk>1)v=1+(v-1)*(1+.1*(rk-1));return v}/* รอบที่ 15: ตำแหน่งสำนักเพิ่มโบนัสเดิมอีก 10 เปอร์เซ็นต์ของโบนัสต่อขั้นตำแหน่งที่สูงกว่าศิษย์นอก (สูงสุดตำแหน่งผู้พิทักษ์ +40 เปอร์เซ็นต์ของโบนัสเดิม) */
const SECT={k1:{n:'สำนักกระบี่ชิงหยุน',d:'โจมตี +15% เน้นดาเมจและวิชากระบี่'},k2:{n:'หุบเขาโอสถพฤกษา',d:'ปราณสูงสุด +20% เน้นรักษาและพิษ'},k3:{n:'อารามวัชระกายา',d:'เลือดสูงสุด +20% ป้องกัน +25% เน้นประชิดและทนทาน'},k4:{n:'สำนักมารเงาโลหิต',d:'โจมตี +10% เลือดสูงสุด +10% เน้นสู้ติดพันและไม่ยอมตาย (สำนักมารเข้าได้เมื่อถึงสร้างรากฐานขั้น 1)'}};

//#endregion [game 000970]

//#region [game 000990] joinSect sectElder
const joinSect=(id)=>{if(S.sect)return say('เจ้าสังกัด'+SECT[S.sect].n+'อยู่แล้ว ออกจากสำนักเดิมก่อน กด Shift U แต้มคุณูปการและตำแหน่งจะหายหมด');if(S.step<4)return say('ต้องถึงหลอมรวมลมปราณ ขั้น 5 จึงเข้าสังกัดได้');{const cd=HOOK.sectCool?HOOK.sectCool():'';if(cd)return say(cd)}S.sect=id;try{if(HOOK.sectJoin)HOOK.sectJoin(id)}catch(e){bugLog('สำนัก','ตั้งตำแหน่งแรกเข้าไม่สำเร็จ '+(e&&e.message))}sfx('levelup');S.hp=Math.min(S.hp,mhp());say('เข้าสังกัด '+SECT[id].n+' สำเร็จ โบนัส: '+SECT[id].d)};
const sectElder=(id,sk)=>n=>teachMenu(n,sk,[{t:'เข้าร่วม '+SECT[id].n+' ('+SECT[id].d+')'+(S.sect===id?' (เป็นศิษย์แล้ว)':''),f:()=>joinSect(id)}].concat(S.sect===id&&A.sect15?[{t:'กระดานภารกิจ ตำแหน่ง และแต้มคุณูปการของสำนัก (ปุ่ม Shift U)',f:()=>A.sect15()}]:[]),id);

//#endregion [game 000990]

//#region [game 001010] Object.assign(NPC7)
Object.assign(NPC7,{
 alch:n=>craftMenu('herb',n),forge:n=>craftMenu('smith',n),royalarm:n=>craftMenu('tailor',n),
 vwarp:n=>menu(n.n+' (มีหินกลาง '+S.sm+' ก้อน)',[warpTo('เคลื่อนย้ายไปเมืองหลวงเมฆาคราม (ต้องถึงหลอมรวมขั้น 5)',54,70,5,4)].map(s=>({t:s.t,s})),{ent:x=>x.s.f()}),
 warp:n=>menu(n.n+' (มีหินกลาง '+S.sm+' ก้อน)',[warpTo('กลับหมู่บ้านลำธารใส',27,46,0,0),warpTo('ไปสำนักกระบี่ชิงหยุน',17,96,0,4),warpTo('ไปหุบเขาโอสถพฤกษา',54,96,0,4),warpTo('ไปอารามวัชระกายา',90,96,0,4),warpTo('ไปเทือกเขาอสูรบรรพกาล (ต้องถึงสร้างรากฐาน)',110,20,10,10)].map(s=>({t:s.t,s})),{ent:x=>x.s.f()}),
 arena:n=>{const L=S.known.filter(id=>SK[id]&&!SK[id].passive&&!SK[id].heal&&!SK[id].buff&&SK[id].m).map(id=>({t:SK[id].n+' ดาเมจโดยประมาณ '+Math.round(atk()*SK[id].m)+(SK[id].aoe?' ต่อตัว (กลุ่ม)':'')}));L.unshift({t:'ไปยืนประจำตำแหน่งเผชิญหน้าผู้เล่นจริงในสนามประลอง เข้าได้ไม่จำกัดรอบ ไม่เสียลมปราณ แพ้ในสนามไม่เสียอะไร',pva:1},{t:'ออกจากสนามประลองไปที่เมืองหลวง',pvx:1},{t:'ลานประลองยุทธ์: พลังโจมตีพื้นฐานของเจ้า '+atk()+' ป้องกัน '+dfN(defn())+' รายการด้านล่างคือท้าประลองคู่ต่อสู้จำลอง'});menu(n.n,L.concat(ARENA79?ARENA79.items():[]),{ent:x=>{if(x.pva)return HOOK.arenaEnter?HOOK.arenaEnter():0;if(x.pvx)return HOOK.arenaExit?HOOK.arenaExit():0;if(x.a7&&ARENA79)ARENA79.act(x.a7)}})},
 guide:n=>menu(n.n,[{t:'ผู้ตรวจการ: เข้าสำนักได้เมื่อถึงหลอมรวมขั้น 5 เลือกได้ 1 สำนัก ห้องโถงชีพจรปราณให้นั่งสมาธิ +100% เฉพาะศิษย์'},{t:'ผู้ตรวจการ: ใช้แท่นเคลื่อนย้ายไปสำนัก เทือกเขาอสูร (ต้องถึงสร้างรากฐาน) หรือกลับหมู่บ้าน'},{t:'ผู้ตรวจการ: ร้านค้า สมาคมปรุงยา สมาคมหลอมอาวุธ ร้านเกราะหลวง และโรงประมูลอยู่ในเมืองนี้'}]),
 elder1:sectElder('k1',['sw_wave','sw_thrust']),elder2:sectElder('k2',['heal_s','mist']),elder3:sectElder('k3',['iron_body','vajra']),elder4:sectElder('k4',['dm_fire','dm_fist'])});

//#endregion [game 001010]

//#region [game 001240] PATCH 18 (เพิ่มต่อท้าย) ตำราลับ และข่าวลือยุทธภพ

/* ===== PATCH 18 (เพิ่มต่อท้าย) ตำราลับ และข่าวลือยุทธภพ ===== */
{
 const SEC=[
  {id:'dbl',n:'ฟันซ้ำ',d:'ใช้วิชาโจมตีแล้วมีโอกาส 15% โจมตีซ้ำอีกครั้ง',need:5},
  {id:'sense',n:'จมูกหาสมบัติ',d:'สังหารอสูรแล้วมีโอกาส 15% ได้วัตถุดิบเพิ่มอีกชิ้น',need:6},
  {id:'rec',n:'วิถีฟื้นไว',d:'สังหารอสูรแล้วฟื้นเลือด 15% ของเลือดสูงสุด',need:10},
  {id:'deathres',n:'กายาอมตะ',d:'ถูกอสูรโจมตีจนตาย มีโอกาส 20% รอดชีวิตด้วยเลือด 1',need:12}];
 if(!S.frag)S.frag={};if(!Array.isArray(S.sec))S.sec=[];
 const hasSec=id=>S.sec.includes(id);
 const dn342=m=>{const d=MD[m.k];if(m.sd!==1&&hasSec('sense')&&d&&d.it&&d.it.length&&(m.R?m.R.n:Math.random()<.15)){const id=d.it[0];add(id,1,'nose,'+m.k);say('จมูกหาสมบัติ ได้ '+I[id].n+' เพิ่ม 1 ชิ้น')}};HOOK.dropH=(HOOK.dropH||[]).concat(dn342);/* รอบ 342: เซิร์ฟเวอร์เป็นคนสุ่ม */
 KILLH.push(m=>{
  try{
   if(hasSec('rec')){const h=Math.round(mhp()*.15);S.hp=Math.min(mhp(),S.hp+h);say('วิถีฟื้นไว ฟื้นเลือด '+nShort(h))}
   dn342(m);
   if(Math.random()<.12){const pool=SEC.filter(x=>!hasSec(x.id));
    if(pool.length){const x=pool[Math.floor(Math.random()*pool.length)];S.frag[x.id]=(S.frag[x.id]||0)+1;
     say('ได้เศษตำราลับ '+x.n+' '+S.frag[x.id]+' จาก '+x.need);
     if(S.frag[x.id]>=x.need){S.sec.push(x.id);say('ปลดล็อกตำราลับ '+x.n+' '+x.d);sfx('levelup')}}}
   rumAdv('kill',1);
  }catch(e){}});/* ตำราลับ: ตะขอหลังสังหาร (เดิมห่อ kill) */
 HOOK.secHit=t=>{if(hasSec('dbl')&&Math.random()<.15&&t&&!t.dead&&t.hp>0){const d=Math.max(1,Math.round(atk()*.7*monThr(t)*monMul(t)));t.hp-=d;if(t.pws||BOSSREQ[t.k]||BOSSES.includes(t.k)||(window.__SM199&&window.__SM199.eng(t)))BSH.note(t,d);dmgSay(d,'ฟันซ้ำ โจมตีเพิ่ม '+nShort(d));if(t.hp<=0)kill(t)}};/* ตำราลับฟันซ้ำ: useSlot ต้นฉบับเรียกหลังตีโดน (เดิมห่อ useSlot) */
 DIEH.push(m=>{if(typeof m==='string'&&m.indexOf('เจ้าถูก')===0&&hasSec('deathres')&&Math.random()<.2){S.hp=1;S.med=false;say('กายาอมตะ ช่วยให้รอดตายด้วยเลือด 1');return true}return false});/* ตำรากายาอมตะ: ตะขอก่อนตาย (เดิมห่อ die) */
 A.secrets=function(){
  menu('ตำราลับ ปลดล็อกแล้ว '+S.sec.length+' จาก '+SEC.length,SEC.map(x=>({t:x.n+' '+x.d+' '+(hasSec(x.id)?'ปลดล็อกแล้ว':'เศษคัมภีร์ '+Math.min(S.frag[x.id]||0,x.need)+' จาก '+x.need)})))};
 const HERBS=['herb_sp','mush_sp','shoot','jujube','dew','ginseng','lotus','lingzhi','bloodroot','ginseng2','lotus2','qiherb2'];
 const RT=[
  {t:'kill',n:'ล่าอสูร',g:()=>4+Math.floor(Math.random()*5),u:'ตัว'},
  {t:'herb',n:'เก็บสมุนไพร',g:()=>3+Math.floor(Math.random()*4),u:'ต้น'},
  {t:'med',n:'นั่งสมาธิ',g:()=>90+Math.floor(Math.random()*91),u:'วินาที'}];
 if(!Array.isArray(S.rum))S.rum=[];
 function rumGen(){const k=dayKey();if(S.rumD===k&&S.rum.length)return;S.rumD=k;
  S.rum=RT.map(x=>({t:x.t,n:x.n,u:x.u,g:x.g(),p:0,done:0,c:50+30*S.step,x:100+50*S.step}))}
 function rumAdv(t,n){rumGen();
  S.rum.forEach(r=>{if(r.t!==t||r.done)return;r.p=Math.min(r.g,r.p+n);
   if(r.p>=r.g){r.done=1;mny('rum,'+(r.c-50)/30+','+S.rumD,()=>{S.coin+=r.c});xpg('rumx,'+(r.x-100)/50+','+S.rumD,()=>{S.exp+=r.x});say('ข่าวลือ '+r.n+' สำเร็จ ได้เหรียญทอง '+r.c+' แต้มฝึกฝน '+r.x);sfx('buyq')}})}
 HOOK.rumAdv=rumAdv;
 const _add18=add;add=function(id,q,w){_add18(id,q,w);if(q>0&&mode==='play'&&HERBS.includes(id))try{rumAdv('herb',q)}catch(e){}};
 setInterval(()=>{if(S.med&&mode==='play')try{rumAdv('med',1)}catch(e){}},1000);
 A.rumors=function(){rumGen();
  menu('ข่าวลือยุทธภพ ประจำวัน รีเฟรชวันใหม่',S.rum.map(r=>({t:r.n+' '+r.p+' จาก '+r.g+' '+r.u+' รางวัล เหรียญทอง '+r.c+' แต้มฝึกฝน '+r.x+(r.done?' สำเร็จแล้ว':'')})))};
 Object.assign(KEYS,{'S+r':'secrets','S+g':'rumors'});
 MAIN.push(['ตำราลับ (Shift+R)','S+KeyR'],['ข่าวลือยุทธภพ (Shift+G)','S+KeyG']);
 [['ตำราลับ','KeyR','ปุ่ม ตำราลับ'],['ข่าวลือ','KeyG','ปุ่ม ข่าวลือยุทธภพ']].forEach(([l,c,a])=>{
  const b=document.createElement('button');b.tabIndex=-1;b.onmousedown=e=>e.preventDefault();b.textContent=l;
  b.setAttribute('aria-label',a);b.onclick=()=>{if(mode==='input')return;handle({code:c,shiftKey:true});render()};$('pad').appendChild(b)});
 TIPS.push('กด Shift+R ดูตำราลับ สังหารอสูรมีโอกาสได้เศษคัมภีร์','กด Shift+G ดูข่าวลือยุทธภพ ภารกิจสั้นรายวัน');
 NEWS.push({id:23,d:'2026-10-27',c:[C_SYS,C_SKILL],h:'ตำราลับ และข่าวลือยุทธภพ',t:'เพิ่มตำราลับ 4 ชนิด (Shift+R) และภารกิจข่าวลือรายวัน (Shift+G)',x:[
  'สังหารอสูรมีโอกาส 12% ได้เศษตำราลับ ครบแล้วปลดล็อกความสามารถถาวร ได้แก่ ฟันซ้ำ จมูกหาสมบัติ วิถีฟื้นไว และกายาอมตะ',
  'ข่าวลือยุทธภพมี 3 ภารกิจต่อวัน คือ ล่าอสูร เก็บสมุนไพร และนั่งสมาธิ สำเร็จแล้วรับเหรียญทองและแต้มฝึกฝนอัตโนมัติ']});
 mobSig='';renderMob()}

//#endregion [game 001240]

//#region [game 001510] รอบที่ 15 (ชุดที่ 1) ตำแหน่งสำนัก แต้มคุณูปการ ภารกิจสำนัก ออกจากสำนัก และตัวตรวจอาค…

/* ===== รอบที่ 15 (ชุดที่ 1) ตำแหน่งสำนัก แต้มคุณูปการ ภารกิจสำนัก ออกจากสำนัก และตัวตรวจอาคารตัน =====
   วิเคราะห์ก่อนทำ (กฎหมวด 1):
   1) ระบบนี้ต่อยอดสำนักเดิม 3 แห่ง ไม่เปลี่ยนวิชา โบนัส ห้องโถง หรือราคาเดิม ตำแหน่งเพิ่มโบนัสเดิมอีกเล็กน้อยผ่านตัวต้นฉบับ sectB (แก้ที่ต้นฉบับ ไม่ห่อซ้อน)
   2) เซฟเก่า: ผู้ที่อยู่สำนักอยู่แล้วแต่ไม่มี S.r15 จะได้ตำแหน่งศิษย์นอก คุณูปการ 0 ผ่าน norm() ไม่มีค่า undefined
   3) จำลองการพัง: กดรับภารกิจรัว (รับได้ทีละ 1 ภารกิจ) ส่งภารกิจซ้ำ (ล้างภารกิจก่อนแจกรางวัล) ออกจากสำนักกลางภารกิจ (ล้างภารกิจ)
      ของส่งมอบไม่พอตอนส่ง (ไม่หักไม่แจก) โหลดเซฟที่ตำแหน่งสำนักไม่ตรงกับข้อมูล (norm ซ่อม) เปิดเมนูซ้อนตอนยืนยันออกสำนัก (ใช้ conf เดิม)
   4) ภารกิจนับเฉพาะของจริงที่ระบบเดิมมีอยู่ (ฆ่าอสูรผ่าน KILLH ของเดิม ของในกระเป๋า นั่งสมาธิที่ห้องโถง) ไม่สร้างตัวนับซ้ำซ้อน
   5) เสียงใช้หน้าที่เสียงเดิมทั้งหมด (scroll coinpour levelup doorclose bump) ซึ่งอยู่ในทะเบียนเสียงที่ผู้เล่นอื่นได้ยินแล้ว
   6) ปุ่มใหม่ Shift+U ผูกครบ KEYS แผงสัมผัส #pad เมนูโทรศัพท์ MAIN เหมือนรอบที่ 14
   อาคารตัน: ตัวตรวจ CHK ดูว่ารอยเท้าไม่ทับคนหรือประตูอื่น ทางออกหน้าประตูเดินได้ ผู้เล่นไม่ติดอยู่ในผนัง ตัวซ่อมดันผู้เล่นออกมายืนหน้าประตู */
try{
{
 const R15V=1,DAYMS=24*60*60*1000,GSTEP=30,GPAY=4;/* ผู้รับเชิญ: ขั้นวิญญาณแรกเริ่มขึ้นไป เบี้ยหวัดวันละ 4 หินกลาง น้อยกว่าผู้พิทักษ์ (5) เพราะไม่มีโบนัสสำนัก ร้านคุณูปการ และภารกิจ */
 const fin=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
 const clampN=(v,a,b,d)=>Math.min(b,Math.max(a,Math.floor(fin(v,d))));
 const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
 const pickOf=a=>a[Math.floor(Math.random()*a.length)];
 const num=n=>Number(n).toLocaleString('en-US');
 /* ---------- ตารางตำแหน่ง (S.step เลข 0 ถึง 39) ---------- */
 const RK=[null,
  {n:'ศิษย์นอก',step:4,tot:0},
  {n:'ศิษย์ใน',step:10,tot:300},
  {n:'ศิษย์แกนกลาง',step:20,tot:1500},
  {n:'ผู้อาวุโส',step:25,tot:4000},
  {n:'ผู้พิทักษ์',step:30,tot:9000}];
 const CEIL=29;/* เพดานที่สำนักสอนปกติ: แก่นทองคำ ขั้นสูงสุด */
 const DAYMAX=8,DONMAX=20,PAY=[0,0,0,0,2,5];
 const KINDS=['kill','deliver','med'];
 const REW={kill:[8,22,50,100,180],deliver:[7,20,45,90,160],med:[6,18,40,80,140]};
 const DEL=[
  [['herb_sp',6],['fur',4],['hide',4]],
  [['ore',6],['hide',8],['mush_sp',5]],
  [['scale',5],['feather',5],['pill_qi',6]],
  [['ginseng',3],['lotus',3],['pill_hp2',4]],
  [['lingzhi',2],['lotus',5],['pill_xp2',3]]];
 const MEDS=[120,180,240,300,360];
 const KILLN=[10,14,18,22,26];
 const delOK=()=>DEL.map(l=>l.filter(x=>I[x[0]]));
 const TAGXP='เพิ่มแต้มฝึกฝน';
 const hs=()=>!!(S.sect&&SECT[S.sect]);
 const sectZone=()=>{const z=zoneAt(S.x,S.y);return !!(z&&S.sect&&z.id===S.sect)};
 const SN=k=>(SECT[k]&&SECT[k].n)||'สำนัก';
 /* ---------- สถานะ ---------- */
 const validMis=m=>{if(!m||typeof m!=='object'||Array.isArray(m))return false;if(!KINDS.includes(m.id))return false;
  if(!Number.isFinite(m.need)||m.need<1||m.need>5000||!Number.isFinite(m.prog)||m.prog<0||m.prog>m.need)return false;
  if(!Number.isFinite(m.zm)||m.zm<0||m.zm>39||!Number.isFinite(m.rw)||m.rw<0||m.rw>9999||!Number.isFinite(m.promo)||m.promo<0||m.promo>5)return false;
  if(m.id==='deliver'&&(!Array.isArray(m.it)||!I[m.it[0]]||!(m.it[1]>=1&&m.it[1]<=999)))return false;return true};
 function norm(){let r=S.r15;if(!r||typeof r!=='object'||Array.isArray(r))r=S.r15={};
  r.v=R15V;r.rank=clampN(r.rank,0,5,0);
  if(!S.sect||!SECT[S.sect]){r.rank=0;r.mis=null}else if(r.rank<1)r.rank=1;
  r.con=clampN(r.con,0,1e9,0);r.tot=clampN(r.tot,0,1e9,0);if(r.con>r.tot)r.tot=r.con;
  r.day=typeof r.day==='string'&&/^\d{4}-\d\d-\d\d$/.test(r.day)?r.day:'';r.dn=clampN(r.dn,0,999,0);r.dsm=clampN(r.dsm,0,999,0);
  r.paid=typeof r.paid==='string'&&/^\d{4}-\d\d-\d\d$/.test(r.paid)?r.paid:'';
  const now=Date.now();r.left=fin(r.left,0);if(r.left<0||r.left>now+DAYMS)r.left=0;
  r.done=clampN(r.done,0,1e7,0);
  r.guest=(r.guest===1&&!(S.sect&&SECT[S.sect])&&S.step>=GSTEP)?1:0;r.gpaid=typeof r.gpaid==='string'&&/^\d{4}-\d\d-\d\d$/.test(r.gpaid)?r.gpaid:'';
  if(r.buy!=null){const bb=r.buy;if(typeof bb!=='object'||Array.isArray(bb)||typeof bb.day!=='string'||!bb.c||typeof bb.c!=='object'||Array.isArray(bb.c))r.buy=null;else Object.keys(bb.c).forEach(k=>{if(!SHOP15.some(s=>s.id===k)||!Number.isFinite(bb.c[k])||bb.c[k]<0||bb.c[k]>99)delete bb.c[k]})}
  if(r.buy===undefined)r.buy=null;
  if(r.mis!=null){if(validMis(r.mis)){r.mis.promo=Math.floor(r.mis.promo);r.mis.need=Math.floor(r.mis.need);r.mis.prog=Math.floor(r.mis.prog)}else r.mis=null}
  if(r.mis===undefined)r.mis=null;
  return r}
 const r15=()=>{const r=S.r15;if(!(r&&typeof r==='object'&&r.v===R15V)||((S.sect&&SECT[S.sect])?!(r.rank>=1&&r.rank<=5):r.rank!==0))return norm();
  if(r.day!==dayKey()){r.day=dayKey();r.dn=0;r.dsm=0}return r};
 const zmNow=()=>Math.min(20,Math.max(0,S.step-8));
 /* ---------- สร้างภารกิจ ---------- */
 function mkMis(kind,promo){const L=Math.min(5,Math.max(1,promo?promo-1:(S.r15&&S.r15.rank)||1))-1;
  const m={id:kind,promo:promo||0,prog:0,zm:zmNow(),it:null,rw:REW[kind][L],t:Date.now()};
  if(kind==='kill'){m.need=KILLN[L]*(promo?3:1)}
  else if(kind==='med'){m.need=MEDS[L]*(promo?2:1)}
  else{const o=pickOf(delOK()[L]);m.it=[o[0],o[1]*(promo?2:1)];m.need=m.it[1]}
  if(promo)m.rw=Math.round(m.rw*2);
  return m}
 const nm=id=>(I[id]&&I[id].n)||id;
 const misText=m=>{const z=m.zm>0?' ในเขตที่ต้องถึง '+realmName(m.zm)+' ขึ้นไป':' ในเขตล่าอสูรใดก็ได้';
  const h=m.promo?'ภารกิจเลื่อนเป็น '+RK[m.promo].n+' : ':'ภารกิจสำนัก : ';
  if(m.id==='kill')return h+'ปราบอสูร '+m.need+' ตัว'+z+' ทำได้แล้ว '+m.prog+' รางวัลคุณูปการ '+m.rw;
  if(m.id==='med')return h+'นั่งสมาธิที่ห้องโถงชีพจรปราณ ครบ '+m.need+' วินาที ทำได้แล้ว '+m.prog+' รางวัลคุณูปการ '+m.rw;
  const have=(S.inv.find(a=>a.id===m.it[0])||{q:0}).q;
  return h+'ส่งมอบ '+nm(m.it[0])+' '+m.it[1]+' ชิ้น มีอยู่ '+have+' รางวัลคุณูปการ '+m.rw};
 const misDone=m=>{if(m.id==='deliver'){const s=S.inv.find(a=>a.id===m.it[0]);return !!(s&&s.q>=m.it[1])}return m.prog>=m.need};
 /* ---------- ตำแหน่ง ---------- */
 const nextRank=r=>r.rank<5?r.rank+1:0;
 function promoState(r){const n=nextRank(r);if(!n)return{n:0,txt:'ถึงตำแหน่งสูงสุดของสำนักแล้ว'};const q=RK[n],miss=[];
  if(S.step<q.step)miss.push('ขั้นพลังถึง '+realmName(q.step));if(r.tot<q.tot)miss.push('คุณูปการสะสมอีก '+num(q.tot-r.tot));
  return{n,ok:!miss.length,txt:'ตำแหน่งถัดไป '+q.n+(miss.length?' ยังขาด '+miss.join(' และ '):' เงื่อนไขครบแล้ว รับภารกิจเลื่อนตำแหน่งได้ที่สำนัก')}}
 const status=()=>{const r=r15();if(!hs()){if(r.guest)return'เจ้าเป็นผู้รับเชิญ เบี้ยหวัดวันละ '+GPAY+' หินกลาง '+(r.gpaid===dayKey()?'วันนี้รับแล้ว':'วันนี้ยังไม่ได้รับ');
  if(S.step>=GSTEP)return'ยังไม่ได้เข้าสำนัก ขั้นพลังถึงวิญญาณแรกเริ่มแล้ว สมัครเป็นผู้รับเชิญได้ที่ Shift U ไม่สังกัดสำนัก รับเบี้ยหวัดวันละ '+GPAY+' หินกลาง';
  return'ยังไม่ได้เข้าสำนัก ไปคุยกับผู้อาวุโสของสำนักเมื่อถึงหลอมรวมลมปราณ ขั้น 5'}
  const ps=promoState(r);let t=SN(S.sect)+' ตำแหน่ง '+RK[r.rank].n+' คุณูปการที่ใช้ได้ '+num(r.con)+' สะสมทั้งหมด '+num(r.tot)+'. '+ps.txt+'.';
  if(S.step>CEIL&&r.rank<5)t+=' ขั้นพลังเกินเพดานที่สำนักสอน (แก่นทองคำ) ควรเป็นผู้พิทักษ์ หรือออกจากสำนักไปตั้งสำนักเอง';
  if(r.mis)t+=' '+misText(r.mis);else t+=' ยังไม่มีภารกิจที่รับอยู่';
  t+=' วันนี้ทำภารกิจแล้ว '+r.dn+' จาก '+DAYMAX;return t};
 /* ---------- รางวัลและการส่งภารกิจ ---------- */
 function giveCon(r,n){n=Math.max(0,Math.floor(fin(n,0)));r.con=Math.min(1e9,r.con+n);r.tot=Math.min(1e9,r.tot+n)}
 function submit(){const r=r15();const m=r.mis;
  if(!hs()||!m)return say('ไม่มีภารกิจที่รับอยู่');
  if(!sectZone())return say('ต้องไปส่งภารกิจที่ '+SN(S.sect)+' ก่อน');
  if(!misDone(m))return say('ยังไม่เสร็จ '+misText(m));
  if(m.id==='deliver'){if(remN(m.it[0],m.it[1],'mdlv,'+m.it[0]+','+m.it[1])<m.it[1]){return say('ของส่งมอบไม่ครบ ตรวจกระเป๋าอีกครั้ง')}}
  r.mis=null;/* ล้างก่อนแจกรางวัล กันกดซ้ำได้รางวัลซ้ำ */
  giveCon(r,m.rw);r.done=Math.min(1e7,r.done+1);if(!m.promo)r.dn=Math.min(999,r.dn+1);
  if(m.promo){const ps=promoState(r);if(m.promo===r.rank+1&&S.step>=RK[m.promo].step&&r.tot>=RK[m.promo].tot){r.rank=m.promo;sfx('levelup');S.hp=Math.min(S.hp,mhp());
    say('ภารกิจเลื่อนตำแหน่งสำเร็จ เจ้าได้เป็น '+RK[r.rank].n+' ของ'+SN(S.sect)+' ได้คุณูปการ '+m.rw+(r.rank===5?' ถึงตำแหน่งสูงสุดแล้ว':'')+(r.rank>=4?' รับเบี้ยหวัดรายวันที่กระดานสำนัก':''));return}
   sfx('scroll');return say('ได้คุณูปการ '+m.rw+' แต่ยังไม่เลื่อนตำแหน่ง '+ps.txt)}
  sfx('scroll');say('ส่งภารกิจสำเร็จ ได้แต้มคุณูปการ '+m.rw+' รวม '+num(r.con)+' วันนี้ '+r.dn+' จาก '+DAYMAX)}
 function accept(kind){const r=r15();
  if(!hs())return say('ยังไม่ได้เข้าสำนัก');if(!sectZone())return say('ต้องมารับภารกิจที่ '+SN(S.sect));
  if(r.mis)return say('มีภารกิจค้างอยู่แล้ว ทำให้เสร็จหรือยกเลิกก่อน');
  if(r.dn>=DAYMAX)return say('วันนี้ทำภารกิจครบ '+DAYMAX+' ครั้งแล้ว พรุ่งนี้ค่อยมาใหม่');
  if(!KINDS.includes(kind))return;r.mis=mkMis(kind,0);if(!validMis(r.mis)){r.mis=null;return say('สร้างภารกิจไม่สำเร็จ ลองใหม่')}
  sfx('scroll');say('รับภารกิจแล้ว '+misText(r.mis))}
 function acceptPromo(){const r=r15();
  if(!hs())return say('ยังไม่ได้เข้าสำนัก');if(!sectZone())return say('ต้องมารับภารกิจที่ '+SN(S.sect));
  if(r.mis)return say('มีภารกิจค้างอยู่แล้ว ทำให้เสร็จหรือยกเลิกก่อน');
  const ps=promoState(r);if(!ps.n||!ps.ok)return say(ps.txt);
  r.mis=mkMis(pickOf(KINDS),ps.n);if(!validMis(r.mis)){r.mis=null;return say('สร้างภารกิจไม่สำเร็จ ลองใหม่')}
  sfx('scroll');say('รับภารกิจเลื่อนตำแหน่งแล้ว '+misText(r.mis))}
 function donate(n){const r=r15();
  if(!hs())return say('ยังไม่ได้เข้าสำนัก');if(!sectZone())return say('ต้องมาบริจาคที่ '+SN(S.sect));
  n=Math.floor(fin(n,0));const room=DONMAX-r.dsm;
  if(room<=0)return say('วันนี้บริจาคครบ '+DONMAX+' ก้อนแล้ว');n=Math.min(n,room);
  if(n<1)return;if(!(S.sm>=n))return say('หินกลางไม่พอ มี '+Math.max(0,Math.floor(fin(S.sm,0)))+' ก้อน');
  mny('don,'+n+','+dayKey(),()=>{S.sm-=n});r.dsm+=n;giveCon(r,n*3);sfx('coinpour');say('บริจาคหินกลาง '+n+' ก้อน ได้คุณูปการ '+(n*3)+' รวม '+num(r.con)+' วันนี้ '+r.dsm+' จาก '+DONMAX)}
 function payday(){const r=r15();
  if(!hs())return say('ยังไม่ได้เข้าสำนัก');if(!sectZone())return say('ต้องมารับที่ '+SN(S.sect));
  const p=PAY[r.rank]||0;if(!p)return say('เบี้ยหวัดสำหรับผู้อาวุโสขึ้นไป ตำแหน่งของเจ้ายังไม่มีสิทธิ์');
  if(r.paid===dayKey())return say('วันนี้รับเบี้ยหวัดไปแล้ว');
  r.paid=dayKey();mny('spay,'+r.rank+','+r.paid,()=>{S.sm=Math.max(0,Math.floor(fin(S.sm,0)))+p});sfx('coinpour');say('รับเบี้ยหวัดประจำวันของ'+RK[r.rank].n+' หินกลาง '+p+' ก้อน')}
 function guestPay(){const r=r15();if(!r.guest)return say('ยังไม่ได้เป็นผู้รับเชิญ');const z=zoneAt(S.x,S.y);if(!z||!z.safe)return say('รับเบี้ยหวัดผู้รับเชิญได้เฉพาะในเขตปลอดภัย เช่น เมืองหลวง');
  if(r.gpaid===dayKey())return say('วันนี้รับเบี้ยหวัดผู้รับเชิญไปแล้ว');r.gpaid=dayKey();mny('gpay,'+r.gpaid,()=>{S.sm=Math.max(0,Math.floor(fin(S.sm,0)))+GPAY});sfx('coinpour');say('รับเบี้ยหวัดผู้รับเชิญ หินกลาง '+GPAY+' ก้อน')}
 function leave(){const r=r15();if(!hs())return say('ยังไม่ได้เข้าสำนัก');
  conf('ขอออกจาก'+SN(S.sect)+' จะเสียตำแหน่ง แต้มคุณูปการทั้งหมด '+num(r.con)+' ภารกิจที่รับอยู่ และโบนัสสำนัก ส่วนวิชาที่เรียนแล้วยังอยู่ ออกแล้วต้องรอ 1 วันก่อนเข้าสำนักใหม่',()=>{
   const q=r15();if(!hs())return;const nmz=SN(S.sect);S.sect=undefined;q.rank=0;q.con=0;q.tot=0;q.mis=null;q.left=Date.now();
   S.hp=Math.min(S.hp,mhp());if(Number.isFinite(S.qi))S.qi=Math.min(S.qi,mqi());sfx('doorclose');
   say('ออกจาก'+nmz+'แล้ว เข้าสำนักใหม่ได้เมื่อครบ 1 วัน')})}
 HOOK.sectJoin=()=>{const r=norm();r.rank=1;r.con=0;r.tot=0;r.mis=null;r.left=0;r.guest=0};
 HOOK.sectCool=()=>{const r=r15();const w=r.left+DAYMS-Date.now();if(r.left>0&&w>0){const h=Math.ceil(w/3600000);return'เพิ่งออกจากสำนัก ต้องรออีกประมาณ '+h+' ชั่วโมงจึงเข้าสำนักใหม่ได้'}return''};
 /* ---------- เมนูกระดานสำนัก (Shift U) ---------- */
 A.sect15=function(){if(window.__PSX&&typeof window.__PSX.master==='function'&&window.__PSX.master())return;/* เจ้าของสำนักส่วนตัวใช้เมนูของสำนักตัวเอง */ const r=r15();
  if(!hs()){if(S.step<GSTEP){say(status());return}
   const gi=[{t:'ดูสถานะผู้รับเชิญ',f:()=>say(status())}];
   if(r.guest){gi.push({t:'รับเบี้ยหวัดผู้รับเชิญ หินกลาง '+GPAY+' ก้อน'+(r.gpaid===dayKey()?' (วันนี้รับแล้ว)':''),f:()=>{guestPay();A.sect15()}});gi.push({t:'ลาออกจากผู้รับเชิญ',f:()=>{r.guest=0;say('ลาออกจากผู้รับเชิญแล้ว');A.sect15()}})}
   else gi.push({t:'สมัครเป็นผู้รับเชิญ ไม่สังกัดสำนัก รับเบี้ยหวัดวันละ '+GPAY+' หินกลาง',f:()=>{r.guest=1;sfx('scroll');say('รับเจ้าเป็นผู้รับเชิญแล้ว รับเบี้ยหวัดได้วันละ '+GPAY+' หินกลาง');A.sect15()}});
   menu('ผู้รับเชิญ',gi,{r15g:1,ent:x=>x.f()});return}
  const here=sectZone(),it=[];
  it.push({t:'ดูสถานะ ตำแหน่ง และเงื่อนไขเลื่อนตำแหน่ง',f:()=>say(status())});
  if(r.mis){it.push({t:'ภารกิจที่รับอยู่ '+misText(r.mis),f:()=>say(misText(r.mis))});
   it.push({t:here?(misDone(r.mis)?'ส่งภารกิจ ครบแล้ว':'ส่งภารกิจ (ยังไม่เสร็จ)'):'ส่งภารกิจ (ต้องอยู่ที่สำนัก)',f:()=>{submit();A.sect15()}});
   it.push({t:'ยกเลิกภารกิจ (ไม่เสียอะไร)',f:()=>{r.mis=null;say('ยกเลิกภารกิจแล้ว');A.sect15()}})}
  else{
   const ps=promoState(r);
   it.push({t:'รับภารกิจปราบอสูร '+(here?'':'(ต้องอยู่ที่สำนัก)'),f:()=>{accept('kill');A.sect15()}});
   it.push({t:'รับภารกิจส่งมอบวัตถุดิบ '+(here?'':'(ต้องอยู่ที่สำนัก)'),f:()=>{accept('deliver');A.sect15()}});
   it.push({t:'รับภารกิจนั่งสมาธิที่ห้องโถง '+(here?'':'(ต้องอยู่ที่สำนัก)'),f:()=>{accept('med');A.sect15()}});
   if(ps.n)it.push({t:'ภารกิจเลื่อนเป็น '+RK[ps.n].n+' '+(ps.ok?(here?'':'(ต้องอยู่ที่สำนัก)'):'(เงื่อนไขยังไม่ครบ)'),f:()=>{ps.ok?acceptPromo():say(ps.txt);A.sect15()}})}
  it.push({t:'บริจาคหินกลาง 1 ก้อน ได้คุณูปการ 3 วันนี้บริจาคแล้ว '+r.dsm+' จาก '+DONMAX,f:()=>{donate(1);A.sect15()}});
  it.push({t:'บริจาคหินกลาง 5 ก้อน ได้คุณูปการ 15',f:()=>{donate(5);A.sect15()}});
  if(PAY[r.rank])it.push({t:'รับเบี้ยหวัดประจำวัน หินกลาง '+PAY[r.rank]+' ก้อน'+(r.paid===dayKey()?' (วันนี้รับแล้ว)':''),f:()=>{payday();A.sect15()}});
  it.push({t:'ร้านคุณูปการของสำนัก'+(here?'':' ต้องอยู่ที่สำนัก'),f:()=>{here?shopMenu():say('ต้องมาที่สำนักของเจ้าจึงแลกของได้')}});
  it.push({t:'ขอออกจากสำนัก',f:()=>leave()});
  menu(SN(S.sect)+' ตำแหน่ง '+RK[r.rank].n+' คุณูปการ '+num(r.con),it,{r15:1,ent:x=>x.f()})};
 /* ---------- นับความคืบหน้าภารกิจ ---------- */
 KILLH.push(m=>{try{const r=S.r15;if(!r||!r.mis||!S.sect||r.mis.id!=='kill'||r.mis.prog>=r.mis.need)return;
  const z=zoneAt(S.x,S.y);if(!z||z.safe||z.inn||!z.mons||(z.min|0)<r.mis.zm)return;
  r.mis.prog++;if(r.mis.prog>=r.mis.need){say('ปราบอสูรครบตามภารกิจสำนักแล้ว กลับไปส่งภารกิจที่ '+SN(S.sect));sfx('scroll')}}catch(e){}});
 const D15={hb:Date.now(),t0:Date.now(),iv:0};
 function tick(){D15.hb=Date.now();if(window.__DUP)return;const r=r15();
  if(r.mis&&r.mis.id==='med'&&S.sect&&S.med&&mode==='play'&&r.mis.prog<r.mis.need){
   const z=zoneAt(S.x,S.y),h=W.find(w=>w.hall&&w.hall===S.sect&&z&&w.z===z.id&&dist(S,w)<=2);
   if(h){r.mis.prog=Math.min(r.mis.need,r.mis.prog+1);if(r.mis.prog>=r.mis.need){say('นั่งสมาธิครบตามภารกิจแล้ว ไปส่งที่กระดานสำนัก');sfx('scroll')}}}}
 const startTick=()=>{if(D15.iv)clearInterval(D15.iv);D15.iv=setInterval(()=>{try{tick()}catch(e){bugLog('สำนัก','ตัวเดินเวลาพลาด: '+e.message)}},1000);D15.hb=Date.now()};

 /* ---------- ร้านคุณูปการ (ชุดที่ 2): ของเฉพาะสำนัก ซื้อด้วยแต้มคุณูปการอย่างเดียว ขายต่อไม่ได้ ไม่มีที่อื่นขาย ---------- */
 const F=v=>Number(v).toLocaleString('en-US');
 const SPX={k1:{pill:'โอสถภาวนากระบี่',eq:[['w','กระบี่ศิษย์ในชิงหยุน',460],['w','กระบี่แกนกลางชิงหยุน',3400],['w','กระบี่อาวุโสชิงหยุน',8200],['w','กระบี่ผู้พิทักษ์ชิงหยุน',92000]]},
  k2:{pill:'โอสถพฤกษาบำเพ็ญ',eq:[['w','ไม้เท้าศิษย์ในพฤกษา',430],['a','เสื้อคลุมแกนกลางพฤกษา',450],['w','ไม้เท้าอาวุโสพฤกษา',7800],['a','เสื้อคลุมผู้พิทักษ์พฤกษา',960]]},
  k3:{pill:'โอสถหล่อกายวัชระ',eq:[['a','เกราะศิษย์ในวัชระ',200],['a','เกราะแกนกลางวัชระ',460],['a','เกราะอาวุโสวัชระ',640],['a','เกราะผู้พิทักษ์วัชระ',980]]},
  k4:{pill:'โอสถโลหิตเงา',eq:[['w','ดาบศิษย์ในโลหิตเงา',440],['a','เกราะแกนกลางโลหิตเงา',455],['w','ดาบอาวุโสโลหิตเงา',7900],['a','เกราะผู้พิทักษ์โลหิตเงา',900]]}};
 const PILLXP=[1000,9000,500000,1350000,30000000],PILLC=[20,120,600,1500,3500],PILLL=[2,2,1,1,1],EQC=[250,1200,3000,7000],EQLV=[10,20,25,30];
 const SHOP15=[],SHOPN=52;/* {id,sect,rank,cost,lim,kind} รวม 52 = 4 สำนัก × (โอสถ 5 + อุปกรณ์ 4 + ตำราลับ 4) */
 /* ตำราลับสำนัก: วิชาเฉพาะสำนัก 12 วิชา ตั้งค่าให้สูงกว่าวิชาระดับเดียวกันในตลาดราว 5 เปอร์เซ็นต์ (ไม่ทำลายสเกลความเสียหาย) แลกด้วยคุณูปการเท่านั้น
    ชื่อรหัสวิชาใช้คำที่ตัวจัดเสียงเดิมรู้จัก (sword fist mist heal diamond) จึงได้เสียงถูกธาตุโดยไม่เพิ่มไฟล์เสียง */
 const SKX={k1:[['sx_sword_2','กระบี่ชิงหยุนม่านฝน (ตำราลับสำนักกระบี่) [ขั้นสูง]',{c:260,cd:3.6,rng:6,m:4.2}],['sx_sword_3','กระบี่ชิงหยุนทะลวงเมฆา (ตำราลับสำนักกระบี่) [แก่นทองคำ]',{c:3000,cd:4,rng:8,m:6.5}],
   ['sx_sword_4','กระบี่ชิงหยุนผ่าฟ้า (ตำราลับสำนักกระบี่) [แก่นทองคำ]',{c:12000,cd:7,rng:10,m:13.6}],['sx_sword_5','กระบี่ชิงหยุนสังหารวิญญาณ (ตำราลับสำนักกระบี่) [วิญญาณแรกเริ่ม]',{c:80000,cd:4.5,rng:10,m:12.6}]],
  k2:[['sx_mist_2','หมอกพิษพฤกษาบาน (ตำราลับหุบเขาโอสถ) [ขั้นสูง]',{c:400,cd:8,rng:8,m:2.1,aoe:6}],['sx_heal_3','ธารโอสถพฤกษาคืนชีพ (ตำราลับหุบเขาโอสถ) [แก่นทองคำ]',{c:3700,cd:6,heal:.48}],
   ['sx_mist_4','หมอกพิษพันธุ์ไม้โบราณ (ตำราลับหุบเขาโอสถ) [แก่นทองคำ]',{c:7000,cd:11,rng:9,m:4.6,aoe:8}],['sx_heal_5','ฝนโอสถพฤกษาชุบวิญญาณ (ตำราลับหุบเขาโอสถ) [วิญญาณแรกเริ่ม]',{c:85000,cd:7,heal:.6}]],
  k3:[['sx_fist_2','หมัดวัชระหมื่นชั่ง (ตำราลับอารามวัชระ) [ขั้นสูง]',{c:180,cd:3.2,rng:3,m:3.6}],['sx_fist_3','หมัดวัชระทลายผา (ตำราลับอารามวัชระ) [แก่นทองคำ]',{c:1900,cd:3.2,rng:4,m:4.8}],
   ['sx_diamond_4','กายาวัชระอมตะ (ตำราลับอารามวัชระ) [แก่นทองคำ]',{c:9500,cd:85,buff:1,dur:48}],['sx_fist_5','หมัดวัชระสะท้านภพ (ตำราลับอารามวัชระ) [วิญญาณแรกเริ่ม]',{c:42000,cd:3.5,rng:5,m:9.5}]]};
 SKX.k4=[['sx_fire_2','เปลวมารโลหิตเงาลวกวิญญาณ (ตำราลับสำนักมาร) [ขั้นสูง]',{c:270,cd:3.6,rng:6,m:4.2}],['sx_fire_3','เปลวมารโลหิตเงาผลาญฟ้า (ตำราลับสำนักมาร) [แก่นทองคำ]',{c:3100,cd:4,rng:8,m:6.5}],
   ['sx_fire_4','เปลวมารโลหิตเงาเผาภพ (ตำราลับสำนักมาร) [แก่นทองคำ]',{c:12400,cd:7,rng:10,m:13.6}],['sx_fire_5','เปลวมารโลหิตเงากลืนฟ้า (ตำราลับสำนักมาร) [วิญญาณแรกเริ่ม]',{c:82000,cd:4.5,rng:10,m:12.6}]];
 const MANC=[600,2000,4500,9000],SKDESC={fire:'วิชาเปลวมารลับ',sword:'วิชากระบี่ลับ',mist:'วิชาหมอกพิษลับ',heal:'วิชารักษาลับ',fist:'วิชาหมัดลับ',diamond:'วิชาเกราะลับ'};
 function mkShop(){SHOP15.length=0;Object.keys(SPX).forEach(k=>{const d=SPX[k];
  for(let t=0;t<5;t++){const id='sp_'+k+'_p'+(t+1);I[id]={n:d.pill+' ขั้น '+(t+1)+' ('+TAGXP+' '+F(PILLXP[t])+')',u:'xp',v:PILLXP[t]};LV[id]=RK[t+1].step;IDESC[id]='โอสถเฉพาะสำนัก ซื้อด้วยแต้มคุณูปการเท่านั้น ขายต่อไม่ได้ กินแล้วได้ค่าบำเพ็ญ '+F(PILLXP[t]);SHOP15.push({id,sect:k,rank:t+1,cost:PILLC[t],lim:PILLL[t],kind:'p'})}
  (SKX[k]||[]).forEach((x,t)=>{const id='sp_'+k+'_s'+(t+2),sid=x[0];SK[sid]=Object.assign({n:x[1]},x[2]);SKD[sid]='วิชาลับเฉพาะสำนัก แลกได้ด้วยคุณูปการเท่านั้น '+x[1].replace(/ \(.*$/,'');
   I[id]={n:'ตำรา'+x[1].replace(/ \(.*\)/,''),u:'sk',k:sid};LV[id]=EQLV[t];IDESC[id]='ตำราลับเฉพาะสำนัก ซื้อด้วยคุณูปการเท่านั้น ขายต่อไม่ได้ ต้องมีขั้นพลัง '+EQLV[t]+' ขึ้นไป อ่านครั้งเดียวได้วิชาถาวร';SHOP15.push({id,sect:k,rank:t+2,cost:MANC[t],lim:0,kind:'k'})});
  d.eq.forEach((e,t)=>{const id='sp_'+k+'_e'+(t+2);
   if(e[0]==='w')I[id]={n:e[1]+' (ศาสตราสำนัก)',u:'eq',atk:e[2]};else I[id]={n:e[1]+' (ป้องกัน +'+F(e[2])+')',u:'arm',def:e[2]};
   LV[id]=EQLV[t];IDESC[id]='ของเฉพาะสำนัก ซื้อด้วยแต้มคุณูปการเท่านั้น ขายต่อไม่ได้ ต้องมีวิชาขั้น '+EQLV[t]+' ขึ้นไป';SHOP15.push({id,sect:k,rank:t+2,cost:EQC[t],lim:0,kind:e[0]})})})}
 mkShop();
 const shopOK=s=>{const d=I[s.id];return !!d&&(s.kind==='p'?(d.u==='xp'&&d.v>0):s.kind==='k'?(d.u==='sk'&&!!SK[d.k]&&!!SKD[d.k]&&!!SK[d.k].n):s.kind==='w'?(d.u==='eq'&&d.atk>0):(d.u==='arm'&&d.def>0))&&s.cost>0&&s.rank>=1&&s.rank<=5&&SECT[s.sect]};
 const owns=id=>S.wpn===id||S.arm===id||S.inv.some(a=>a.id===id&&a.q>0)||(I[id]&&I[id].u==='sk'&&S.known.includes(I[id].k));
 function buyOf(r){const d=dayKey();if(!r.buy||typeof r.buy!=='object'||Array.isArray(r.buy)||r.buy.day!==d)r.buy={day:d,c:{}};return r.buy}
 function buyItem(s){const r=r15();
  if(!hs()||S.sect!==s.sect)return say('ของนี้ขายเฉพาะศิษย์ของสำนักนั้น');if(!sectZone())return say('ต้องมาซื้อที่สำนักของเจ้า');
  if(r.rank<s.rank)return say('ตำแหน่งยังไม่ถึง ต้องเป็น '+RK[s.rank].n+' ขึ้นไป');
  if(S.step<(LV[s.id]|0))return say('ขั้นพลังยังไม่ถึง ต้องถึง '+realmName(LV[s.id]|0));
  const b=buyOf(r);
  if(s.kind!=='p'&&owns(s.id))return say('มี '+I[s.id].n+' อยู่แล้ว');
  if(s.lim&&(b.c[s.id]|0)>=s.lim)return say('วันนี้ซื้อ '+I[s.id].n+' ครบ '+s.lim+' ชิ้นแล้ว');
  if(!(r.con>=s.cost))return say('แต้มคุณูปการไม่พอ ต้องใช้ '+F(s.cost)+' มี '+F(r.con));
  r.con-=s.cost;b.c[s.id]=(b.c[s.id]|0)+1;add(s.id,1,'sctb,'+s.id);sfx('buy');
  say('แลก '+I[s.id].n+' ด้วยคุณูปการ '+F(s.cost)+' เหลือ '+F(r.con))}
 function shopMenu(){const r=r15();if(!hs())return;const b=buyOf(r);
  const rows=SHOP15.filter(s=>s.sect===S.sect&&shopOK(s));
  menu('ร้านคุณูปการ '+SN(S.sect)+' คุณูปการ '+F(r.con),rows.map(s=>{const d=I[s.id],lock=r.rank<s.rank?' ต้องเป็น'+RK[s.rank].n:S.step<(LV[s.id]|0)?' ต้องถึง'+realmName(LV[s.id]|0):'',
   lm=s.lim?' วันนี้ซื้อแล้ว '+(b.c[s.id]|0)+' จาก '+s.lim:(s.kind!=='p'&&owns(s.id)?' มีแล้ว':'');
   return{t:d.n+(s.kind==='w'?' โจมตี +'+F(d.atk):s.kind==='k'?' วิชา '+(SK[d.k]?SK[d.k].n:''):'')+' ราคา '+F(s.cost)+' คุณูปการ'+(lock||lm),s}}),{r15:1,ent:x=>{buyItem(x.s);shopMenu()}})}
 /* ---------- ปุ่ม KEYS #pad MAIN ---------- */
 const BTN=[['S+u','S+KeyU','KeyU','sect15','สำนัก','ปุ่ม สำนัก ดูตำแหน่ง ภารกิจ แต้มคุณูปการ ออกจากสำนัก','สำนัก ตำแหน่งและภารกิจ (Shift+U)']];
 const addBtn=b=>{if(!$('pad').querySelector('[data-code="'+b[1]+'"]')){const e=document.createElement('button');e.tabIndex=-1;e.onmousedown=ev=>ev.preventDefault();e.textContent=b[4];e.setAttribute('aria-label',b[5]);e.setAttribute('data-code',b[1]);e.onclick=()=>{if(mode==='input')return;handle({code:b[2],shiftKey:true});render()};$('pad').appendChild(e)}};
 BTN.forEach(b=>{if(KEYS[b[0]]&&KEYS[b[0]]!==b[3])bugLog('รอบที่ 15','ปุ่ม '+b[0]+' ชนกับคำสั่งอื่น: '+KEYS[b[0]]);KEYS[b[0]]=b[3];if(!MAIN.some(m=>m[1]===b[1]))MAIN.push([b[6],b[1]]);addBtn(b)});
 /* ---------- คู่มือ ---------- */
 GUIDE.r15=()=>[
  {t:'ตำแหน่งสำนัก : เข้าสำนักแล้วเป็นศิษย์นอก เลื่อนเป็นศิษย์ใน (ขั้น สร้างรากฐาน 1 คุณูปการสะสม 300) ศิษย์แกนกลาง (แก่นทองคำ 1 สะสม 1,500) ผู้อาวุโส (แก่นทองคำ ขั้น 6 สะสม 4,000) ผู้พิทักษ์ (วิญญาณแรกเริ่ม 1 สะสม 9,000) ต้องทำภารกิจเลื่อนตำแหน่งที่สำนักด้วย ตำแหน่งสูงเพิ่มโบนัสสำนักเดิมอีกขั้นละ 10 เปอร์เซ็นต์ของโบนัสเดิม'},
  {t:'ภารกิจสำนัก : กด Shift U ดูสถานะและกระดานภารกิจ รับและส่งภารกิจได้เฉพาะตอนอยู่ในสำนักของเจ้า มี 3 แบบ ปราบอสูร ส่งมอบวัตถุดิบ และนั่งสมาธิที่ห้องโถง รับได้ทีละ 1 ภารกิจ วันละไม่เกิน 8 ครั้ง ได้แต้มคุณูปการ ยกเลิกภารกิจได้ไม่เสียอะไร'},
  {t:'แต้มคุณูปการ : ได้จากภารกิจ และบริจาคหินกลาง 1 ก้อนต่อ 3 แต้ม วันละไม่เกิน 20 ก้อน แต้มสะสมใช้วัดการเลื่อนตำแหน่ง ผู้อาวุโสรับเบี้ยหวัดหินกลางวันละ 2 ก้อน ผู้พิทักษ์วันละ 5 ก้อน'},
  {t:'ร้านคุณูปการ : ในเมนู Shift U เลือกร้านคุณูปการเมื่ออยู่ที่สำนัก แลกโอสถเพิ่มแต้มฝึกฝนของสำนัก 5 ระดับ (ซื้อได้วันละจำกัด) และอุปกรณ์เฉพาะสำนัก 4 ระดับ ตั้งแต่ศิษย์ในขึ้นไป ค่าสูงกว่าของตลาดในระดับเดียวกันเล็กน้อย ใช้แต้มคุณูปการอย่างเดียว ขายไม่ได้ ไม่มีขายที่อื่น แต่ละสำนักมีของของตัวเอง'},
  {t:'เกินเพดานสำนัก : สำนักสอนถึงแก่นทองคำ ขั้นสูงสุด ถ้าขั้นพลังสูงกว่านั้น ทางเลือกคือเป็นผู้พิทักษ์ต่อ หรือออกจากสำนักไปตั้งสำนักเอง ออกจากสำนักแล้วเสียตำแหน่งกับคุณูปการทั้งหมด วิชาที่เรียนแล้วยังอยู่ รอ 1 วันจึงเข้าสำนักใหม่ได้'},
  {t:'ทางตะวันออก : จากประตูเมืองทิศตะวันออกของเมืองหลวงเดินต่อไปถนนพ่อค้าตะวันออก (450 ก้าว) หมู่บ้านทุ่งรวงทอง (450 ก้าว) และเมืองตลาดหินเขียว (ด้อยกว่าเมืองหลวง มีร้านระดับสร้างรากฐานเท่านั้น ไม่มีโรงประมูลและลานประลอง) เป็นเขตปลอดภัยทั้งหมด ถึงขอบโซนกด Enter เพื่อเข้า ถามทางด้วยปุ่ม N ได้ วงเวทย์ของหมู่บ้านและเมืองนี้คิดค่าตั๋วตามระยะจริง ฐาน 10 บวกระยะหารแปดสิบห้าหินกลาง เปิดเฉพาะคู่ที่เดินเองเกิน 1,300 ก้าว และบอกเวลาเดินเองให้เทียบในเมนู ชั้น 1 ระยะถึง 2,000 ชั้น 2 ถึง 3,000 ชั้น 3 ไกลกว่านั้น วงเวทย์ทุกแห่งมีทางกลับ'},
  {t:'สำนักมารเงาโลหิต : สำนักที่ 4 อยู่ในเมืองตลาดมืด เดินไปที่ประตูทางใต้ของเมืองแล้วกด Enter เพื่อเข้า ต้องถึงสร้างรากฐานขั้น 1 ผู้นำคือเจ้าสำนักมารเงาโลหิต เข้าร่วมแล้วโจมตี +10 เปอร์เซ็นต์ เลือดสูงสุด +10 เปอร์เซ็นต์ มีวิชาเปลวมารโลหิตและหมัดมารกลืนวิญญาณ ร้านคุณูปการมีโอสถ อุปกรณ์ และตำราลับเปลวมาร 4 เล่มเหมือนสำนักอื่น ตำแหน่ง ภารกิจ เงินเดือน และกติกาการออกจากสำนักใช้ระบบเดียวกับอีกสามสำนัก มีห้องโถงชีพจรปราณนั่งสมาธิ +100 เปอร์เซ็นต์ และวงเวทย์ไปกลับ'},
  {t:'เขตล่าสัตว์ตะวันออกสุด : ถัดจากเมืองตลาดมืดไปทางตะวันออกมี 2 เขต เขตแรกคือป่าเงาไร้แสง (ต้องถึงสร้างรากฐานขั้น 8) มีแมงมุมเงามืดไร้แสงและราชินีแมงมุมเงามืดไร้แสง (บอส ต้องรวมตี้อย่างน้อย 3 คน เสียงของบอสได้ยินไกลเกิน 100 ก้าว) ตกไหมเงามืด ไข่มุกราตรี หมึกว่างเปล่า เขตที่สองคือทุ่งกระดูกอสูร (ต้องถึงสร้างรากฐานขั้นสูงสุด) มีหมาป่ากระดูกอสูรไร้วิญญาณและราชากระดูกอสูรไร้นาม (บอส) ตกผงกระดูก เหล็กดำสนิท ไข่มุกราตรี วัตถุดิบเหล่านี้ใช้สร้างกระบี่เหล็กดำเงาและเกราะไหมเงามืดที่ตลาดของเถื่อนในเมืองตลาดมืด วงเวทย์ในเมืองอื่นพามาถึงทางเข้าเขตเหล่านี้ได้โดยตรง ใช้ Shift O เช็คอสูรและบอสก่อนเข้า'},
  {t:'ท่าน้ำเงาและตลาดมืด : จากเมืองตลาดหินเขียวเดินต่อไปทางตะวันออกถึงหมู่บ้านท่าน้ำเงา (450 ก้าว ทุกคนเข้าได้ มีร้านปลาย่าง ท่าเรือขายยันต์ ร้านทอเสื่อ และร้านมุก) แล้วต่อไปอีกถึงเมืองตลาดมืด (500 ก้าว ต้องถึงสร้างรากฐานขั้น 1 มีโรงเตี๊ยมเงาจันทร์ ร้านยันต์หมึกว่างเปล่า ตลาดของเถื่อน และร้านอาวุธเกราะใต้ดิน) ทั้งสองแห่งเป็นเขตปลอดภัย มีวงเวทย์และยันต์ส่งกลับของตัวเอง ตลาดมืดมีของหายากและสูตรสร้างกระบี่เหล็กดำและเกราะไหมเงามืด'},
  {t:'ตำราลับสำนัก : ในร้านคุณูปการมีตำราลับเฉพาะสำนัก 4 เล่ม ตำแหน่งศิษย์ในถึงผู้พิทักษ์ ราคา 600 / 2,000 / 4,500 / 9,000 คุณูปการ ซื้อแล้วใช้จากกระเป๋าเพื่อเรียนวิชาถาวร วิชาลับแรงกว่าวิชาระดับเดียวกันในตลาดราว 5 เปอร์เซ็นต์ ซื้อซ้ำไม่ได้'},
  {t:'ผู้รับเชิญ : ผู้ที่ถึงวิญญาณแรกเริ่มและไม่มีสำนัก กด Shift U สมัครเป็นผู้รับเชิญ รับเบี้ยหวัดวันละ 4 หินกลางในเขตปลอดภัย ลาออกได้ทุกเมื่อ เข้าสำนักเมื่อใดสถานะนี้หมดไป'},
  {t:'ของใหม่ในเมือง : ยันต์ส่งกลับเมืองหลวง ทุ่งรวงทอง ตลาดหินเขียว ใช้ครั้งเดียวไปถึงเลย ยันต์โล่ปราณลดความเสียหายครึ่งหนึ่งตามเวลา อาหารและชาฟื้นเลือดหรือปราณ วัตถุดิบเขียนยันต์ หยกดิบ ไหมเมฆา เม็ดเงินเมฆา และอาวุธเกราะนำเข้า ที่ร้านใหม่ในหมู่บ้านทุ่งรวงทอง ถนนพ่อค้า เมืองตลาดหินเขียว และเมืองหลวง กด Enter ที่ร้านที่มีสูตรแล้วเลือก สร้างของ ใช้วัตถุดิบสร้างยันต์ กระบี่หยก เกราะหยก กระบี่และเกราะเงินเมฆาได้'},
  {t:'อาคารทึบ : ร้านและสมาคมที่เข้าด้วย Enter มีตัวอาคารตันกว้างยาวเท่าห้องข้างใน เดินทะลุไม่ได้ ต้องเดินอ้อมไปที่ประตู ชนผนังแล้วเกมบอกทิศและระยะถึงประตู เดินอัตโนมัติ (Shift N) จะอ้อมอาคารเอง ในเมืองหลวงประตูทั้ง 6 หลังอยู่เป็นแถวทางใต้ของเมือง หมู่บ้านลำธารใสอยู่ทางใต้ของหมู่บ้าน'}];
 /* ---------- ชุดที่ 3: ภูมิศาสตร์ตะวันออก เมืองหลวง → ถนนพ่อค้า → หมู่บ้านทุ่งรวงทอง → เมืองตลาดหินเขียว (พิกัดสุดท้ายตรงๆ เพราะเพิ่มหลังการเลื่อนพิกัดทุกขั้น) ---------- */
 const GEO=[
  {id:'e1',n:'ถนนพ่อค้าตะวันออก',r:[1741,280,2190,740],min:4},
  {id:'tf',n:'หมู่บ้านทุ่งรวงทอง',r:[2191,280,2640,740],min:0},
  {id:'cm',n:'เมืองตลาดหินเขียว',r:[2641,280,3130,770],min:4},
  {id:'tw',n:'หมู่บ้านท่าน้ำเงา',r:[3131,280,3580,740],min:0},
  {id:'dk',n:'เมืองตลาดมืด',r:[3581,280,4080,770],min:10}];
 const GW=[
  {z:'c',n:'ประตูเมืองทิศตะวันออก ทางไปถนนพ่อค้าตะวันออก หมู่บ้านทุ่งรวงทอง และเมืองตลาดหินเขียว',x:1736,y:510},
  {z:'e1',n:'ทางกลับเมืองหลวงเมฆาคราม ไปทางตะวันตก',x:1745,y:510},
  {z:'e1',n:'ร้านของชำริมทางลุงเป้า',x:1965,y:505,npc:'gen'},
  {z:'e1',n:'โต๊ะแลกเงินริมทางเฒ่าจาง',x:2010,y:505,npc:'exch'},
  {z:'e1',n:'ทางไปหมู่บ้านทุ่งรวงทอง ไปทางตะวันออก',x:2186,y:510},
  {z:'tf',n:'ทางกลับถนนพ่อค้าตะวันออก ไปทางตะวันตก',x:2196,y:510},
  {z:'tf',n:'ร้านของชำป้าทอง หมู่บ้านทุ่งรวงทอง',x:2392,y:495,npc:'gen'},
  {z:'tf',n:'ผู้แลกเงินเศรษฐีเฉียน (สาขาทุ่งรวงทอง)',x:2428,y:495,npc:'exch'},
  {z:'tf',n:'วงเวทย์เคลื่อนย้ายหมู่บ้านทุ่งรวงทอง',x:2410,y:500,npc:'circle'},
  {z:'tf',n:'ร้านตีเหล็กลุงเถียน (ระดับหลอมรวมลมปราณ)',x:2390,y:522,npc:'smith'},
  {z:'tf',n:'ร้านเภสัชกรเฒ่าเหมย (ระดับหลอมรวมลมปราณ)',x:2434,y:522,npc:'herb'},
  {z:'tf',n:'ทางไปเมืองตลาดหินเขียว ไปทางตะวันออก',x:2635,y:510},
  {z:'cm',n:'ทางกลับหมู่บ้านทุ่งรวงทอง ไปทางตะวันตก',x:2646,y:525},
  {z:'cm',n:'ร้านตีเหล็กและคัมภีร์ระดับสร้างรากฐาน อาจารย์ลู่',x:2850,y:505,npc:'smith_1'},
  {z:'cm',n:'ร้านเกราะระดับสร้างรากฐาน อาจารย์ฮั่น',x:2868,y:505,npc:'armor_1'},
  {z:'cm',n:'ร้านโอสถระดับสร้างรากฐาน หมอเฒ่าโจว',x:2886,y:505,npc:'herb_1'},
  {z:'cm',n:'ร้านยันต์และคัมภีร์ระดับสร้างรากฐาน อาจารย์ซู',x:2904,y:505,npc:'talman_1'},
  {z:'cm',n:'ครูวิชารักษาระดับสร้างรากฐาน ท่านอาวุโสเฉียว',x:2922,y:505,npc:'healer_1'},
  {z:'cm',n:'ผู้แลกเงินเศรษฐีเฉียน (สาขาตลาดหินเขียว)',x:2890,y:540,npc:'exch'},
  {z:'cm',n:'ร้านของชำป้าเสิ่น ตลาดหินเขียว',x:2915,y:540,npc:'gen'},
  {z:'cm',n:'วงเวทย์เคลื่อนย้ายเมืองตลาดหินเขียว',x:2880,y:560,npc:'circle'},
  {z:'cm',n:'ทางไปหมู่บ้านท่าน้ำเงา ไปทางตะวันออก',x:3125,y:525},
  {z:'tw',n:'ทางกลับเมืองตลาดหินเขียว ไปทางตะวันตก',x:3136,y:525},
  {z:'tw',n:'ร้านของชำป้าหลิน หมู่บ้านท่าน้ำเงา',x:3322,y:495,npc:'gen'},
  {z:'tw',n:'ผู้แลกเงินเศรษฐีเฉียน (สาขาท่าน้ำเงา)',x:3358,y:495,npc:'exch'},
  {z:'tw',n:'วงเวทย์เคลื่อนย้ายหมู่บ้านท่าน้ำเงา',x:3340,y:500,npc:'circle'},
  {z:'tw',n:'ร้านตีเหล็กช่างหลิว (ระดับหลอมรวมลมปราณ)',x:3320,y:524,npc:'smith'},
  {z:'tw',n:'ร้านเภสัชกรเฒ่าเฉียน (ระดับหลอมรวมลมปราณ)',x:3364,y:524,npc:'herb'},
  {z:'tw',n:'ทางไปเมืองตลาดมืด ไปทางตะวันออก ต้องถึงสร้างรากฐานขั้น 1',x:3575,y:510},
  {z:'dk',n:'ทางกลับหมู่บ้านท่าน้ำเงา ไปทางตะวันตก',x:3586,y:525},
  {z:'dk',n:'ร้านของชำลุงมืดตลาดมืด',x:3790,y:540,npc:'gen'},
  {z:'dk',n:'ผู้แลกเงินใต้ดินเศรษฐีเฉียน (สาขาตลาดมืด)',x:3870,y:540,npc:'exch'},
  {z:'dk',n:'วงเวทย์เคลื่อนย้ายเมืองตลาดมืด',x:3830,y:560,npc:'circle'},
  {z:'dk',n:'ทางไปป่าเงาไร้แสง ไปทางตะวันออก ต้องถึงสร้างรากฐานขั้น 8',x:4075,y:525},
  {z:'ew1',n:'ทางกลับเมืองตลาดมืด ไปทางตะวันตก',x:4086,y:525},
  {z:'dk',n:'ประตูทางเข้าสำนักมารเงาโลหิต (ถึงแล้วกด Enter เพื่อเข้า)',x:3720,y:760,go:{x:3730,y:833}},
  {z:'k4',n:'ประตูทางออกสำนักมารเงาโลหิต (ถึงแล้วกด Enter เพื่อออก)',x:3730,y:832,go:{x:3720,y:762}},
  {z:'k4',n:'เจ้าสำนักมารเงาโลหิต',x:3730,y:838,npc:'elder4'},
  {z:'k4',n:'ห้องโถงชีพจรปราณ สำนักมารเงาโลหิต (ศิษย์ +100%)',x:3730,y:852,hall:'k4'},
  {z:'k4',n:'วงเวทย์เคลื่อนย้ายสำนักมารเงาโลหิต',x:3745,y:836,npc:'circle'},
  {z:'k4',n:'ผู้แลกเงินเศรษฐีเฉียน (สาขาสำนักมาร)',x:3745,y:848,npc:'exch'}];
 const K4Z={id:'k4',n:'สำนักมารเงาโลหิต',r:[3700,830,3760,860],b:.5,safe:1,min:10};
 const HZ=['ew1','ew2'];/* เขตล่าสัตว์ทางตะวันออกสุด (สร้างโดยตาราง G9 ใน game.js) */
 const GD=[{id:'tf',t:'หมู่บ้านทุ่งรวงทอง',x:2411,y:502,min:0,c:0},{id:'cm',t:'เมืองตลาดหินเขียว',x:2881,y:562,min:4,c:0},{id:'tw',t:'หมู่บ้านท่าน้ำเงา',x:3341,y:502,min:0,c:0},{id:'dk',t:'เมืองตลาดมืด',x:3831,y:562,min:10,c:0},{id:'k4',t:'สำนักมารเงาโลหิต',x:3746,y:838,min:10,c:0}];
 function mkGeo(){const T11=window.__T11;if(!T11||!T11.DEST||!T11.FARZ)return false;
  GEO.forEach(g=>{if(!Z.some(a=>a.id===g.id))Z.push({id:g.id,n:g.n,r:g.r.slice(),b:.1,safe:1,min:g.min})});
  if(!Z.some(a=>a.id==='k4'))Z.push(Object.assign({},K4Z,{r:K4Z.r.slice()}));
  GW.forEach(w=>{if(!W.some(a=>a.z===w.z&&a.n===w.n))W.push(Object.assign({},w))});
  GD.forEach(d=>{if(!T11.DEST.some(a=>a.id===d.id))T11.DEST.push(Object.assign({},d));T11.FARZ.add(d.id)});HZ.forEach(id=>T11.FARZ.add(id));return true}
 mkGeo();
 const geoChk=()=>{const o=[],T11=window.__T11;if(!T11||!T11.DEST||!T11.FARZ||typeof T11.circPair!=='function')return['ภูมิศาสตร์ตะวันออก: ตารางวงเวทย์เดิมหาย'];
  const zs=GEO.map(g=>Z.find(a=>a.id===g.id));
  GEO.forEach((g,i)=>{const z=zs[i];if(!z){o.push('ภูมิศาสตร์ตะวันออก: ไม่มีโซน '+g.n);return}
   const r=z.r;if(!Array.isArray(r)||r.length!==4||!r.every(Number.isFinite)||r[0]<0||r[1]<0||r[2]-r[0]+1<400||r[3]-r[1]+1<400)o.push('ภูมิศาสตร์ตะวันออก: ขนาดหรือพิกัด '+g.n+' ผิด (ต้อง ≥400 และไม่ติดลบ)');
   else{if(!z.safe)o.push('ภูมิศาสตร์ตะวันออก: '+g.n+' ไม่ใช่เขตปลอดภัย');
    Z.forEach(b=>{if(b!==z&&b.r&&b.r[0]<=r[2]&&b.r[2]>=r[0]&&b.r[1]<=r[3]&&b.r[3]>=r[1])o.push('ภูมิศาสตร์ตะวันออก: '+g.n+' ทับโซน '+b.n)})}});
  const adj=(a,b)=>a&&b&&a.r&&b.r&&a.r[2]+1===b.r[0]&&Math.min(a.r[3],b.r[3])-Math.max(a.r[1],b.r[1])>=20;
  if(!adj(Z.find(a=>a.id==='c'),zs[0]))o.push('ภูมิศาสตร์ตะวันออก: ถนนพ่อค้าไม่ต่อกับเมืองหลวง เดินไม่ถึง');
  {const k=Z.find(q=>q.id==='k4');if(!k)o.push('สำนักมาร: ไม่มีโซน k4');else{const r=k.r;if(!k.safe||!Array.isArray(r)||r.length!==4||!r.every(Number.isFinite)||r[0]<0||r[1]<0)o.push('สำนักมาร: โซน k4 ผิด');Z.forEach(b=>{if(b!==k&&b.r&&b.r[0]<=r[2]&&b.r[2]>=r[0]&&b.r[1]<=r[3]&&b.r[3]>=r[1])o.push('สำนักมาร: k4 ทับโซน '+b.n)});
   if(!SECT.k4||!SECT.k4.n)o.push('สำนักมาร: ไม่มีข้อมูลสำนัก k4');if(!NPC7.elder4||!TC9.elder4)o.push('สำนักมาร: เจ้าสำนักไม่มีบทพูด');['dm_fire','dm_fist'].forEach(id=>{if(!SK[id]||!SKT[id])o.push('สำนักมาร: ไม่มีวิชา '+id)});
   if(!W.some(w=>w.z==='k4'&&w.hall==='k4'))o.push('สำนักมาร: ไม่มีห้องโถงชีพจรปราณ')}}
  HZ.forEach(id=>{if(!Z.find(q=>q.id===id))o.push('ภูมิศาสตร์ตะวันออก: ไม่มีเขตล่าสัตว์ '+id);if(!T11.FARZ.has(id))o.push('ภูมิศาสตร์ตะวันออก: '+id+' ไม่ได้อยู่ในรายการคิดราคาตามระยะ')});
  if(!adj(zs[zs.length-1],Z.find(q=>q.id===HZ[0])))o.push('ภูมิศาสตร์ตะวันออก: เมืองตลาดมืดไม่ต่อกับป่าเงาไร้แสง เดินไม่ถึง');
  for(let i=1;i<zs.length;i++)if(!adj(zs[i-1],zs[i]))o.push('ภูมิศาสตร์ตะวันออก: '+GEO[i-1].n+' ไม่ต่อกับ '+GEO[i].n+' เดินไม่ถึง');
  GW.forEach(w=>{const f=W.find(a=>a.z===w.z&&a.n===w.n);if(!f){o.push('ภูมิศาสตร์ตะวันออก: ไม่มีจุด '+w.n.slice(0,24));return}
   const z=zoneAt(f.x,f.y);if(!z||z.id!==w.z)o.push('ภูมิศาสตร์ตะวันออก: จุด '+w.n.slice(0,24)+' ตกนอกโซน');
   if(solidAt(f.x,f.y))o.push('ภูมิศาสตร์ตะวันออก: จุด '+w.n.slice(0,24)+' อยู่ในตัวอาคาร');
   if(w.npc&&w.z!=='k4'&&!W.some(a=>a.npc===w.npc&&!GEO.some(g=>g.id===a.z)))o.push('ภูมิศาสตร์ตะวันออก: '+w.npc+' ไม่มีบทพูด');
   if(w.npc&&W.some(a=>a!==f&&a.z===f.z&&a.x===f.x&&a.y===f.y))o.push('ภูมิศาสตร์ตะวันออก: จุด '+w.n.slice(0,24)+' ทับกับจุดอื่น')});
  GD.forEach(d=>{const e=T11.DEST.find(a=>a.id===d.id);if(!e)return o.push('ภูมิศาสตร์ตะวันออก: ไม่มีปลายทางวงเวทย์ '+d.id);
   if(!T11.FARZ.has(d.id))o.push('ภูมิศาสตร์ตะวันออก: '+d.id+' ไม่ได้อยู่ในรายการคิดราคาตามระยะ');
   const cw=W.find(a=>a.npc==='circle'&&a.z===d.id);if(!cw)return o.push('ภูมิศาสตร์ตะวันออก: ไม่มีวงเวทย์ใน '+d.id);
   if(Math.max(Math.abs(cw.x-e.x),Math.abs(cw.y-e.y))>6)o.push('ภูมิศาสตร์ตะวันออก: จุดมาถึงของ '+d.id+' ไกลจากวงเวทย์');
   if(!T11.DEST.some(a=>!T11.FARZ.has(a.id)&&T11.circPair(cw,a)))o.push('ภูมิศาสตร์ตะวันออก: วงเวทย์ใน '+d.id+' ไม่มีทางกลับไปโซนเดิม');
   if(!(e.c===0&&Number.isFinite(e.min)))o.push('ภูมิศาสตร์ตะวันออก: ข้อมูลปลายทาง '+d.id+' ผิด')});
  W.filter(w=>w.npc==='circle'&&!GEO.some(g=>g.id===w.z)).forEach(w=>{T11.DEST.forEach(d=>{if(d.id===w.z)return;const q=T11.circPair(w,d);if(q&&q.c!=null&&!(q.c>=0&&Number.isFinite(q.c)))o.push('ภูมิศาสตร์ตะวันออก: ราคาตั๋ว '+w.z+'→'+d.id+' ผิด')})});
  return o};
 CHK.push(()=>{try{return geoChk()}catch(e){return['ตัวตรวจภูมิศาสตร์ตะวันออกทำงานพลาด: '+e.message]}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{geoChk().forEach(m=>is.push(m))});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(geoChk().length&&mkGeo()){const left=geoChk();fx.push(['r15g',left.length?'สร้างภูมิศาสตร์ตะวันออกคืนแล้ว ยังเหลือ '+left.length+' ข้อ':'สร้างภูมิศาสตร์ตะวันออกคืนแล้ว'])}});
 /* ---------- ตัวตรวจ CHK ตัวตรวจเข้มข้น SelfCheck ตัวซ่อมคู่กัน ---------- */
 const inSolid=()=>!!solidAt(S.x,S.y);
 const chk15=()=>{const o=[],r=S.r15;
  if(r===undefined||r===null)return[];/* ยังไม่ถูกสร้าง (เซฟเก่า) ตัวเดินเวลาสร้างให้ภายใน 1 วินาที */
  if(typeof r!=='object'||Array.isArray(r)||r.v!==R15V)return['สำนัก: ข้อมูลตำแหน่งเสียหรือหาย'];
  ['rank','con','tot','dn','dsm','done'].forEach(k=>{if(!Number.isFinite(r[k]))o.push('สำนัก: ค่า '+k+' ไม่ใช่ตัวเลข')});
  if(r.rank<0||r.rank>5)o.push('สำนัก: ตำแหน่งผิดช่วง '+r.rank);
  if(S.sect&&!SECT[S.sect])o.push('สำนัก: รหัสสำนักไม่ถูกต้อง');
  if(!hs()&&r.rank!==0)o.push('สำนัก: ไม่มีสำนักแต่มีตำแหน่ง');
  if(hs()&&r.rank<1)o.push('สำนัก: อยู่สำนักแต่ไม่มีตำแหน่ง');
  if(r.con<0||r.tot<r.con)o.push('สำนัก: แต้มคุณูปการผิดปกติ');
  if(r.dn>DAYMAX+1||r.dsm>DONMAX)o.push('สำนัก: จำนวนทำภารกิจหรือบริจาครายวันเกินกำหนด');
  if(r.mis!=null&&!validMis(r.mis))o.push('สำนัก: ภารกิจที่ค้างเสียหาย');
  if(r.mis&&!hs())o.push('สำนัก: มีภารกิจแต่ไม่มีสำนัก');
  if(r.guest!==0&&r.guest!==1)o.push('ผู้รับเชิญ: ค่าสถานะผิด');else if(r.guest&&(hs()||S.step<GSTEP))o.push('ผู้รับเชิญ: เป็นผู้รับเชิญทั้งที่มีสำนักหรือขั้นพลังไม่ถึง');
  if(r.gpaid!==''&&!/^\d{4}-\d\d-\d\d$/.test(String(r.gpaid)))o.push('ผู้รับเชิญ: วันรับเบี้ยหวัดผิดรูปแบบ');
  if(mode==='menu'&&mn&&mn.r15&&!S.sect)o.push('สำนัก: เมนูสำนักค้างทั้งที่ไม่มีสำนัก');
  if(mode==='menu'&&mn&&mn.r15g&&S.sect)o.push('สำนัก: เมนูผู้รับเชิญค้างทั้งที่มีสำนักแล้ว');
  DEL.forEach(l=>l.forEach(x=>{if(!I[x[0]])o.push('สำนัก: ไอเทมภารกิจ '+x[0]+' ไม่มีในตารางไอเทม')}));
  BTN.forEach(b=>{if(KEYS[b[0]]!==b[3])o.push('รอบที่ 15: ปุ่ม '+b[0]+' ไม่ได้ผูกกับ '+b[3]);if(typeof A[b[3]]!=='function')o.push('รอบที่ 15: ไม่มีคำสั่ง '+b[3]);if(!MAIN.some(m=>m[1]===b[1]))o.push('รอบที่ 15: ปุ่ม '+b[0]+' ไม่มีในเมนูโทรศัพท์');if(!$('pad').querySelector('[data-code="'+b[1]+'"]'))o.push('รอบที่ 15: ปุ่ม '+b[0]+' ไม่มีในแผงสัมผัส')});
  if(typeof GUIDE.r15!=='function')o.push('รอบที่ 15: ไม่มีหัวข้อคู่มือ');
  if(typeof HOOK.sectJoin!=='function'||typeof HOOK.sectCool!=='function')o.push('สำนัก: ตะขอเข้าสำนักหาย');
  if(!document.hidden&&Date.now()-D15.t0>30000&&Date.now()-D15.hb>30000)o.push('สำนัก: ตัวเดินเวลาหยุดทำงาน');
  /* อาคารตัน */
  if(!Array.isArray(SOLID)||SOLID.length<8)o.push('อาคารตัน: ตารางอาคารไม่ครบ 8 หลัง มี '+(SOLID&&SOLID.length));
  else{/* รอบ 344 (B344-02): จัดจุดในโลกตามช่องและประตูรอบเดียว เดิมไล่จุดทั้งโลก 4,200 จุดสามรอบต่ออาคารหนึ่งหลัง */
  const CX=new Map(),DK=new Map(),EX=new Map();W.forEach((w,i)=>{const c=w.x>>6,L=CX.get(c);if(L)L.push([i,w]);else CX.set(c,[[i,w]]);if(w.go||w.pwhouse){const k=w.x+'|'+w.y;if(!DK.has(k))DK.set(k,w)}if(w.go&&!EX.has(w.z)&&/ทางออก/.test(w.n))EX.set(w.z,w)});
  const inBox=s=>{let b=null;for(let c=s.x0>>6;c<=s.x1>>6;c++)for(const q of CX.get(c)||[]){const w=q[1];if(w.x>=s.x0&&w.x<=s.x1&&w.y>=s.y0&&w.y<=s.y1&&(!b||q[0]<b[0]))b=q}return b&&b[1]};
  SOLID.forEach(s=>{
   if(s.pso||s.shf)return;/* สำนักส่วนตัวของผู้เล่นอื่น ตรวจโดย r15c เรือเหาะของผู้อื่นตรวจโดยรอบ 23 */
   if(![s.x0,s.y0,s.x1,s.y1].every(Number.isFinite)||s.x0>s.x1||s.y0>s.y1||s.x0<0||s.y0<0){o.push('อาคารตัน: '+s.n+' ขนาดผิดปกติ');return}
   if(!Array.isArray(s.door)||s.door.length!==2||(s.door[0]>=s.x0&&s.door[0]<=s.x1&&s.door[1]>=s.y0&&s.door[1]<=s.y1))o.push('อาคารตัน: ประตู '+s.n+' ผิดตำแหน่งหรืออยู่ในตัวอาคาร');
   const hit=inBox(s);if(hit)o.push('อาคารตัน: '+s.n+' ทับ '+String(hit.n).slice(0,24));
   const dw=DK.get(s.door[0]+'|'+s.door[1]);if(!dw)o.push('อาคารตัน: ไม่พบประตูของ '+s.n);
   else if(!s.pwh){/* รอบ 291 (B291-06): บ้านในโลกใบเล็กเข้าออกด้วยตัวของมันเอง (hwDoor) ไม่มีจุดประตูทางออกในตาราง */const g=EX.get(s.id);if(!g)o.push('อาคารตัน: ไม่พบประตูทางออกของ '+s.n);else{if(!zoneAt(g.go.x,g.go.y)||solidAt(g.go.x,g.go.y))o.push('อาคารตัน: ทางออกของ '+s.n+' ลงบนผนังหรือนอกแผนที่')}}
   const zc=zoneAt(s.x0,s.y0),ze=zoneAt(s.x1,s.y1);if(!zc||!ze||zc!==ze)o.push('อาคารตัน: '+s.n+' คร่อมหลายเขต');
  })}
  if(SHOP15.length!==SHOPN||SHOP15.some(s=>!shopOK(s)))o.push('ร้านคุณูปการ: ตารางสินค้าไม่ครบ 39 รายการหรือไอเทมเสียหาย');
  if(r.buy!=null&&(typeof r.buy!=='object'||Array.isArray(r.buy)||!r.buy.c||typeof r.buy.c!=='object'))o.push('ร้านคุณูปการ: ข้อมูลจำนวนซื้อรายวันเสีย');
  if(inSolid())o.push('อาคารตัน: ผู้เล่นยืนอยู่ในตัวอาคาร');
  if(goal&&goal.pth!=null&&!Array.isArray(goal.pth))o.push('เดินอัตโนมัติ: เส้นทางอ้อมอาคารผิดปกติ');
  return o};
 CHK.push(()=>{try{return chk15()}catch(e){return['ตัวตรวจรอบที่ 15 ทำงานพลาด: '+e.message]}});
 function outOfSolid(){/* หาช่องว่างที่ใกล้ที่สุดนอกตัวอาคารในเขตเดียวกัน */
  const z0=zoneAt(S.x,S.y);for(let d=1;d<=80;d++)for(let dx=-d;dx<=d;dx++)for(let dy=-d;dy<=d;dy++){if(Math.max(Math.abs(dx),Math.abs(dy))!==d)continue;
   const x=S.x+dx,y=S.y+dy;if(x<0||y<0)continue;const q=zoneAt(x,y);if(q&&q===z0&&!solidAt(x,y)&&!npcBlk(x,y,q)){posAllow(5000);S.x=x;S.y=y;posNote();walk=false;return true}}return false}
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk15().forEach(m=>is.push(m))});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{
  const r=S.r15;if(!r||typeof r!=='object'||r.v!==R15V||['rank','con','tot','dn','dsm','done'].some(k=>!Number.isFinite(r[k]))||r.rank<0||r.rank>5||(!hs()&&r.rank!==0)||(hs()&&r.rank<1)||r.tot<r.con||(r.mis!=null&&!validMis(r.mis))||(r.mis&&!hs())||(r.guest!==0&&r.guest!==1)||(r.guest&&(hs()||S.step<GSTEP))){norm();fx.push(['r15a','ซ่อมข้อมูลตำแหน่งสำนักแล้ว'])}
  if(mode==='menu'&&mn&&((mn.r15&&!S.sect)||(mn.r15g&&S.sect))){mode='play';mn=null;fx.push(['r15c','ปิดเมนูสำนักที่ค้างอยู่แล้ว'])}
  if(typeof HOOK.sectJoin!=='function'||typeof HOOK.sectCool!=='function'){HOOK.sectJoin=()=>{const q=norm();q.rank=1;q.con=0;q.tot=0;q.mis=null;q.left=0};HOOK.sectCool=()=>'';fx.push(['r15h','ใส่ตะขอเข้าสำนักคืนแล้ว'])}
  if(goal&&goal.pth!=null&&!Array.isArray(goal.pth)){goal.pth=null;fx.push(['r15p','ล้างเส้นทางอ้อมอาคารที่เสียแล้ว'])}
  if(SHOP15.length!==SHOPN||SHOP15.some(s=>!shopOK(s))){mkShop();fx.push(['r15i','สร้างสินค้าร้านคุณูปการคืนแล้ว'])}
  if(inSolid()&&mode==='play'&&outOfSolid())fx.push(['r15s','ดันผู้เล่นออกจากตัวอาคารแล้ว']);
  BTN.forEach(b=>{if(KEYS[b[0]]!==b[3]){KEYS[b[0]]=b[3];fx.push(['r15k'+b[3],'ผูกปุ่ม '+b[0]+' คืนแล้ว'])}
   if(!MAIN.some(m=>m[1]===b[1])){MAIN.push([b[6],b[1]]);mobSig='';fx.push(['r15m'+b[3],'ใส่ปุ่ม '+b[0]+' ในเมนูโทรศัพท์คืนแล้ว'])}
   if(!$('pad').querySelector('[data-code="'+b[1]+'"]')){addBtn(b);fx.push(['r15p'+b[3],'ใส่ปุ่ม '+b[0]+' ในแผงสัมผัสคืนแล้ว'])}});
  if(!document.hidden&&Date.now()-D15.t0>30000&&Date.now()-D15.hb>30000){startTick();fx.push(['r15t','เริ่มตัวเดินเวลาสำนักใหม่แล้ว'])}});
 norm();startTick();
 const R15L99={guestPay,SKX,SHOP15,buyItem,shopMenu,mkShop,RK,norm,tick,chk:chk15,accept,acceptPromo,submit,donate,payday,leave,mkMis,validMis,promoState,status,state:()=>S.r15,outOfSolid};
 /* ---------- คำแนะนำและประกาศ ---------- */
 try{TIPS.push('กด Shift U เปิดกระดานสำนัก ดูตำแหน่ง รับภารกิจ บริจาคหินกลางแลกแต้มคุณูปการ แต้มสะสมครบแล้วทำภารกิจเลื่อนตำแหน่งได้',
  'ร้านและสมาคมที่เข้าด้วย Enter มีตัวอาคารจริง ชนผนังแล้วเกมจะบอกว่าประตูอยู่ทางทิศไหนและห่างกี่ก้าว')}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-07',c:[C_SYS,C_SKILL,C_MAP],h:'ตำแหน่งสำนัก ภารกิจสำนัก และอาคารทึบ',
  t:'สำนักมีตำแหน่ง 5 ขั้น แต้มคุณูปการ ภารกิจ ออกจากสำนักได้ และร้านค้ากับสมาคมที่เข้าด้วย Enter กลายเป็นตัวอาคารจริงที่เดินทะลุไม่ได้',
  x:['ตำแหน่งสำนัก ศิษย์นอก ศิษย์ใน ศิษย์แกนกลาง ผู้อาวุโส ผู้พิทักษ์ ต้องมีขั้นพลังและคุณูปการสะสมตามกำหนด และทำภารกิจเลื่อนตำแหน่ง ตำแหน่งสูงเพิ่มโบนัสสำนักเดิม',
   'กด Shift U ที่ไหนก็ได้เพื่อดูสถานะ รับและส่งภารกิจได้ในสำนักของเจ้า ภารกิจมี ปราบอสูร ส่งมอบวัตถุดิบ นั่งสมาธิที่ห้องโถง วันละไม่เกิน 8 ครั้ง',
   'ร้านคุณูปการ ใน Shift U ที่สำนัก แลกโอสถเพิ่มแต้มฝึกฝนและอาวุธหรือชุดเกราะเฉพาะสำนักด้วยแต้มคุณูปการ ซื้อโอสถได้วันละจำกัด',
   'ออกจากสำนักได้ แต่เสียตำแหน่งและคุณูปการทั้งหมด วิชาที่เรียนแล้วยังอยู่ รอ 1 วันจึงเข้าสำนักใหม่ได้',
   'อาคารทึบ หอการค้า โรงประมูล สมาคมปรุงยา สมาคมหลอมอาวุธ ร้านเกราะหลวง ลานประลอง ร้านวัตถุดิบระดับสูง สถานพยาบาลหมอยาหลวง กว้างยาวเท่าห้องข้างใน ประตูของหลายหลังย้ายที่ ในเมืองหลวงเป็นแถวทางใต้ของเมือง ใช้ M แล้ว Shift N เดินไปประตูได้ เกมอ้อมอาคารให้เอง',
   'เพิ่มตัวตรวจเบื้องหลังและตัวซ่อมคู่กัน และหัวข้อในคู่มือเกม']})}catch(e){bugLog('รอบที่ 15','ใส่ประกาศไม่สำเร็จ: '+e.message)}
 try{TIPS.push('ประตูเมืองทิศตะวันออกของเมืองหลวงเปิดทางไปถนนพ่อค้า หมู่บ้านทุ่งรวงทอง และเมืองตลาดหินเขียว วงเวทย์ที่นั่นคิดค่าตั๋วตามระยะและบอกเวลาเดินเองให้เทียบ')}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-07',c:[C_SYS,C_MAP],h:'ทางตะวันออก หมู่บ้านทุ่งรวงทอง เมืองตลาดหินเขียว และวงเวทย์ตามระยะ',
  t:'เปิดแผนที่ใหม่ทางตะวันออกของเมืองหลวง 3 แห่ง เดินถึงได้ และมีวงเวทย์ชั้น 1 ถึง 3 คิดราคาตามระยะจริง',
  x:['ออกประตูเมืองทิศตะวันออกของเมืองหลวง เดินต่อไปถนนพ่อค้าตะวันออก หมู่บ้านทุ่งรวงทอง และเมืองตลาดหินเขียว แต่ละแห่งกว้างยาวกว่า 450 ก้าว เป็นเขตปลอดภัย ถึงขอบกด Enter เพื่อเข้า',
   'หมู่บ้านทุ่งรวงทองมีร้านของชำ ผู้แลกเงิน ร้านตีเหล็ก ร้านโอสถระดับหลอมรวมลมปราณ เมืองตลาดหินเขียวมีร้านระดับสร้างรากฐาน ด้อยกว่าเมืองหลวง ไม่มีโรงประมูลและลานประลอง',
   'วงเวทย์ของทั้งสองแห่งคิดค่าตั๋ว 10 บวกระยะหารแปดสิบห้าหินกลาง เปิดเฉพาะคู่ที่เดินเองไกลเกิน 1,300 ก้าว เมนูบอกชั้นของวงเวทย์ ระยะ และเวลาเดินเอง วงเวทย์เก่าทุกแห่งคงราคาเดิม มีเพิ่มปลายทางใหม่เฉพาะที่ไกลพอ',
   'พื้นถนนและเมืองมีเสียงเท้าและชื่อพื้นของตัวเอง']})}catch(e){bugLog('รอบที่ 15','ใส่ประกาศชุดที่ 3 ไม่สำเร็จ: '+e.message)}
 mobSig='';renderMob()
}
}catch(e){console.error('R15 ชุดที่ 1',e);bugLog('รอบที่ 15','เริ่มระบบไม่สำเร็จ: '+e)}

//#endregion [game 001510]

//#region [game 001530] รอบที่ 15 ชุดที่ 8: สำนักส่วนตัวของผู้เล่น (หมวด 4) แนวคิด: ก่อตั้งสำนักเองได้ยากมาก…

/* ===== รอบที่ 15 ชุดที่ 8: สำนักส่วนตัวของผู้เล่น (หมวด 4) =====
   แนวคิด: ก่อตั้งสำนักเองได้ยากมาก ต้องถึงแก่นทองคำ ออกจากสำนักเดิม ซื้อ "ตราก่อตั้งสำนัก" จากผู้ดูแลทะเบียนในเมืองตลาดมืด (เงินก้อนใหญ่ + วัตถุดิบหายากที่ได้จากบอสทุกตัวในแดนตะวันออกและแดนแก่นทอง)
   แล้วนำตราไปวางกลางแจ้งที่ว่างนอกเขตปลอดภัย สำนักเป็นอาคารตัน (ชนได้) มีประตูเข้าไปห้องภายใน ผู้พัฒนา (โหมด God) ข้ามเงื่อนไขทั้งหมดได้
   ข้อมูลเก็บที่ S.ps (ค่าเริ่มต้น null รองรับเซฟเก่า) ห้องภายในเป็นโซนคงที่ ps_in เพราะผู้เล่นหนึ่งคนมีหนึ่งสำนัก */
try{
{
 const F=v=>Number(v).toLocaleString('en-US');
 const IN=[7000,7000,7048,7034],CX=7024,EXY=7034,BR=5;/* BR = ระยะว่างรอบอาคาร 5 ช่อง */
 const PL=[null,
  {s:20,fee:0,w:9,h:6,e:1,d:3},
  {s:22,fee:3e6,w:11,h:7,e:2,d:6,m:{m_nightpearl:8,m_blackiron:25}},
  {s:25,fee:9e6,w:13,h:8,e:3,d:10,m:{m_nightpearl:12,m_voidink:10,king_core:1}},
  {s:28,fee:25e6,w:15,h:9,e:4,d:15,m:{m_nightpearl:16,lion_core:2,bsnake_pearl:1}},
  {s:30,fee:70e6,w:17,h:10,e:5,d:20,m:{m_nightpearl:24,lion_core:3,king_core:3,bsnake_pearl:3}}];
 const SEAL={s:20,fee:6e6,m:{m_nightpearl:12,m_blackiron:40,m_voidink:10,m_bonepowder:40,lion_core:2,king_core:2,bsnake_pearl:2}};
 const REG={z:'dk',n:'ผู้ดูแลทะเบียนก่อตั้งสำนัก',x:3780,y:590,npc:'psreg'};
 const NAME_RE=/^[฀-๿a-zA-Z0-9 ]{2,16}$/;
 const cnt=id=>(S.inv.find(a=>a.id===id)||{q:0}).q;
 const gm=()=>{try{return godOn()}catch(e){return false}};
 const matTxt=m=>Object.keys(m).map(k=>(I[k]?I[k].n:k)+' '+m[k]).join(', ');
 const lack=m=>Object.keys(m).filter(k=>cnt(k)<m[k]).map(k=>(I[k]?I[k].n:k)+' ขาด '+(m[k]-cnt(k)));
 /* ----- ไอเทม ----- */
 I.ps_seal={n:'ตราก่อตั้งสำนัก (ใช้ตั้งสำนักส่วนตัวบนที่โล่งนอกเขตปลอดภัย)',u:'ps'};
 IDESC.ps_seal='ตราก่อตั้งสำนักของผู้ฝึกตนระดับแก่นทองคำขึ้นไป ใช้จากกระเป๋าบนที่โล่งกลางแจ้งนอกเขตปลอดภัย ต้องมีที่ว่างรอบตัวอย่างน้อย 5 ช่อง ไม่มีอาคาร ผู้คน จุดสำคัญ น้ำ หรือถิ่นบอสอยู่ใกล้ ตั้งแล้วเป็นอาคารตันถาวร ขายต่อไม่ได้ มีได้คนละหนึ่งสำนัก';
 /* รอบ 100: ป้ายย้ายสำนัก ซื้อที่กระดานสำนักหรือผู้ดูแลทะเบียน ค่าธรรมเนียมตามระดับสำนัก ใช้จากกระเป๋าตรงที่อยากย้ายไป ตรวจที่ว่างแบบเดียวกับตอนตั้งสำนัก ระดับ ชื่อ NPC คลัง แปลงสมุนไพร อยู่ครบ */
 const MVFEE=[0,2e6,3e6,5e6,8e6,12e6];
 I.ps_move={n:'ป้ายย้ายสำนัก (ใช้ย้ายสำนักส่วนตัวไปตั้งตรงที่เจ้ายืนอยู่)',u:'psmv'};
 IDESC.ps_move='ป้ายย้ายสำนักส่วนตัว ใช้จากกระเป๋าตรงที่อยากย้ายสำนักไปตั้ง จะเป็นแผนที่ไหนก็ได้ทั้งทวีปรอบนอกและดินแดนใจกลาง ขอแค่เป็นที่โล่งกลางแจ้งนอกเขตปลอดภัย มีที่ว่างรอบอาคารอย่างน้อย 5 ช่อง ไม่มีอาคาร ผู้คน จุดสำคัญ น้ำ หรือถิ่นบอสอยู่ใกล้ ย้ายแล้วระดับสำนัก ผู้อาวุโส ศิษย์ คลัง และแปลงสมุนไพรอยู่ครบ ใช้แล้วป้ายหายไป ซื้อได้ที่กระดานสำนักหรือผู้ดูแลทะเบียนก่อตั้งสำนักในเมืองตลาดมืด';
 /* ----- ข้อมูลสำนัก ----- */
 const quota=lv=>PL[lv]?{e:PL[lv].e,d:PL[lv].d}:{e:0,d:0};
 const validPS=p=>{if(!p||typeof p!=='object')return false;if(!(Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.y>=0))return false;if(typeof p.z!=='string'||!p.z)return false;
  if(!(Number.isInteger(p.lv)&&p.lv>=1&&p.lv<=5))return false;if(typeof p.name!=='string'||!NAME_RE.test(p.name))return false;if(!Array.isArray(p.npcs))return false;
  const q=quota(p.lv);let e=0,d=0;for(const n of p.npcs){if(!n||(n.r!=='e'&&n.r!=='d')||typeof n.n!=='string'||n.n.length>16)return false;n.r==='e'?e++:d++}return e<=q.e&&d<=q.d};
 const ensureQuota=p=>{const q=quota(p.lv);let e=p.npcs.filter(n=>n.r==='e').length,d=p.npcs.filter(n=>n.r==='d').length;while(e<q.e){p.npcs.push({r:'e',n:''});e++}while(d<q.d){p.npcs.push({r:'d',n:''});d++}
  p.npcs.sort((a,b)=>(a.r===b.r?0:a.r==='e'?-1:1))};
 /* ===== รอบ 15 ชุดที่ 10: ข้อมูลผู้ติดตามและกิจกรรมในสำนัก (ฟิลด์ใหม่ทั้งหมดมีค่าเริ่มต้นรองรับเซฟเก่า) ===== */
 const FOLCAP=lv=>25;/* ไม่จำกัดจำนวนที่เลือก (NPC ในสำนักมีได้มากสุด 25 คน) */
 const MIS_MS=30*60*1000,HURT_MS=10*60*1000,POOL_MS=10*60*1000,GROW=[20*60*1000,40*60*1000],SPAR_MAX=5;
 const HERBC=['herb_sp','mush_sp','shoot'],HERBR=['ginseng','lotus','lingzhi','bloodroot'];
 const FACS=[{k:'psstore',x:7003,y:7010,l:1,n:'คลังสำนัก (ฝากและเบิกของ)'},{k:'psfurn',x:7046,y:7010,l:1,n:'เตาหลอมและโต๊ะปรุงยาของสำนัก (สร้างของ)'},{k:'psherb',x:7003,y:7016,l:1,n:'แปลงสมุนไพรของสำนัก (ปลูกและเก็บเกี่ยว)'},{k:'pspool',x:7046,y:7016,l:2,n:'สระปราณชำระกาย (ฟื้นเลือดและปราณ ต้องสำนักระดับ 2)'},{k:'psspar',x:7003,y:7028,l:1,n:'ลานประลองยุทธ์ (ประลองกับศิษย์ได้ประสบการณ์)'},{k:'psmis',x:7046,y:7028,l:3,n:'หอภารกิจสำนัก (ส่งศิษย์ออกหาของ ต้องสำนักระดับ 3)'}];
 const todayKey=()=>dayKey();/* B408-08 เดิมใช้นาฬิกาของเครื่อง เลื่อนวันที่แล้วประลองในสำนักได้ใหม่ */
 function normPS(p){if(!p||typeof p!=='object'||!Array.isArray(p.npcs))return;p.npcs.forEach(n=>{if(n&&typeof n==='object'&&n.sx!==undefined&&n.sx!=='m'&&n.sx!=='f')delete n.sx});/* รอบ 230 */const now=Date.now(),lv=Number.isInteger(p.lv)?p.lv:1;let fc=0;const cap=FOLCAP(lv);
  p.npcs.forEach(n=>{if(!n||typeof n!=='object')return;n.m=(Number.isFinite(n.m)&&n.m>0)?Math.min(n.m,now+MIS_MS+6e4):0;n.mo=(n.m>0&&(n.mo===1||n.mo===2))?n.mo:0;if(n.mo===2&&n.m<=now){n.m=0;n.mo=0}
   n.sk=Array.isArray(n.sk)?n.sk.filter(x=>typeof x==='string'&&x.length<30).slice(0,30):[];n.sd=n.sd===1?1:0;
   n.f=(n.f===1&&typeof n.n==='string'&&n.n&&!n.m&&fc<cap)?(fc++,1):0});
  p.fs=(p.fs===1||p.fs===2)?p.fs:0;p.fk=p.fk===0?0:1;p.fb=p.fb===0?0:1;
  const c=(p.fc&&typeof p.fc==='object')?p.fc:(p.fc={});
  c.sto=Array.isArray(c.sto)?c.sto.filter(s=>s&&typeof s.id==='string'&&Number.isInteger(s.q)&&s.q>=1).slice(0,60).map(s=>({id:s.id,q:Math.min(9999,s.q)})):[];
  const hb=[];for(let i=0;i<lv*2;i++){const s=Array.isArray(c.hb)?c.hb[i]:null;hb.push(s&&typeof s.id==='string'&&Number.isFinite(s.t)&&s.t>0?{id:s.id,t:Math.min(s.t,now+GROW[1]+6e4)}:null)}c.hb=hb;
  c.pl=(Number.isFinite(c.pl)&&c.pl>0)?Math.min(c.pl,now):0;const sp=c.sp&&typeof c.sp==='object'?c.sp:{};c.sp={d:typeof sp.d==='string'?sp.d.slice(0,12):'',n:(Number.isInteger(sp.n)&&sp.n>=0)?Math.min(sp.n,SPAR_MAX):0}}
 const unnamed=()=>S.ps&&Array.isArray(S.ps.npcs)?S.ps.npcs.filter(n=>!n.n).length:0;
 const npcStep=n=>{try{if(window.__NPCST84)return window.__NPCST84(n)}catch(e){}return Math.max(0,Math.min(S.step-(n.r==='e'?2:5),S.step-1))};/* รอบที่ 84: ขั้นของตัวเอง ไม่ต่ำกว่าเดิม (อาวุโส -2 ศิษย์ -5) ถ่ายปราณขึ้นได้ถึงต่ำกว่าเจ้าสำนักหนึ่งขั้น *//* ระดับพลังต่ำกว่าเจ้าสำนักเสมอ อาวุโสต่ำกว่า 2 ขั้น ศิษย์ต่ำกว่า 5 ขั้น */
 const npcSkills=st=>Object.keys(SKT||{}).filter(id=>SKT[id].lv<=st&&SK[id]&&!SK[id].passive).sort((a,b)=>SKT[b].lv-SKT[a].lv).slice(0,3).map(id=>SK[id].n.replace(/ \[.*$/,'').replace(/ \(.*\)$/,''));
 const rect=(x,y,lv)=>{const L=PL[lv],x0=x-(L.w>>1),x1=x0+L.w-1,y0=y-L.h,y1=y-1;return{x0,x1,y0,y1,a0:x0-BR,a1:x1+BR,b0:y0-BR,b1:y+BR}};
 /* ----- ตรวจที่ตั้ง (ใช้ทั้งตอนวางและตอนอัปเกรด) ----- */
 function siteErr(x,y,lv,own){
  const R=rect(x,y,lv),z=zoneAt(x,y),g=gm();if(!z)return 'ตรงนี้อยู่นอกแผนที่';
  if((z.inn||/^(ps_|bd_)/.test(z.id))&&!(z.id==='bd_hmwf'&&window.__PWOWNF&&window.__PWOWNF()))return z.id==='bd_hmwf'?'ตั้งสำนักได้เฉพาะในโลกใบเล็กของตัวเอง':'ตั้งสำนักในอาคารไม่ได้';/* รอบ 138: ย้ายสำนักเข้าโลกใบเล็กของตัวเองได้ */
  if(!g&&z.safe)return 'ตั้งสำนักในเขตปลอดภัยไม่ได้ ต้องออกไปที่โล่งนอกเมืองและหมู่บ้าน';
  if(R.a0<0||R.b0<0)return 'ใกล้ขอบโลกเกินไป ขยับเข้ามาอีก';
  for(const [px,py] of [[R.a0,R.b0],[R.a1,R.b0],[R.a0,R.b1],[R.a1,R.b1],[x,R.b0],[x,R.b1],[R.a0,y],[R.a1,y]]){const q=zoneAt(px,py);if(!q||q.id!==z.id)return 'ที่ว่างรอบตัวคาบเกี่ยวขอบเขต ต้องอยู่ห่างขอบเขตอย่างน้อย '+BR+' ช่อง'}
  for(let xx=R.a0;xx<=R.a1;xx++)for(let yy=R.b0;yy<=R.b1;yy++){const s=solidAt(xx,yy);if(s&&!(own&&s.ps))return 'มีอาคาร '+s.n+' อยู่ใกล้ ต้องว่างรอบตัวอย่างน้อย '+BR+' ช่อง'}
  {const e9=window.__PWSITEX?window.__PWSITEX(z.id,R):'';if(e9)return e9}
  const w=W.find(a=>a.z===z.id&&!a.ps&&!a.fo&&!a.sky&&!a.pwpet&&a.x>=R.a0&&a.x<=R.a1&&a.y>=R.b0&&a.y<=R.b1);if(w)return 'มีจุดสำคัญหรือผู้คนอยู่ใกล้ ('+String(w.n).slice(0,40)+') ต้องว่างรอบตัวอย่างน้อย '+BR+' ช่อง';
  {const au=window.__AUDIO,wsf=au&&typeof au.waterSurf==='function'?au.waterSurf:null;if(wsf){for(let xx=R.a0;xx<=R.a1;xx+=2)for(let yy=R.b0;yy<=R.b1;yy+=2){if(wsf(xx,yy))return 'มีน้ำอยู่ในที่ว่างรอบตัว ตั้งสำนักบนน้ำไม่ได้'}}}
  const bm=MS.find(m=>!m.dead&&typeof BOSSES!=='undefined'&&BOSSES.includes(m.k)&&Math.hypot(m.x-x,m.y-y)<50);if(bm)return 'ใกล้ถิ่นบอสเกินไป ต้องห่างอย่างน้อย 50 ช่อง';
  return ''}
 /* ----- สร้างและล้างสิ่งปลูกสร้างในโลก ----- */
 let sig='';
 function PWH9(){try{return S.ps&&S.ps.z==='bd_hmwf'&&S.pwg?1:0}catch(e){return 0}}/* รอบ 138: สำนักของเจ้าอยู่ในโลกใบเล็กของเจ้า ตอนเป็นแขกในโลกคนอื่นไม่สร้างอาคารของเจ้า (ทุกโลกใช้พิกัดเดียวกัน) */
 function clearPS(){for(let i=W.length-1;i>=0;i--)if(W[i].ps)W.splice(i,1);for(let i=SOLID.length-1;i>=0;i--)if(SOLID[i].ps)SOLID.splice(i,1)}
 const slots=(n,i)=>n.r==='e'?[7012+6*i,7019]:[7006+4*(i%10),7024+4*Math.floor(i/10)];
 function mkPS(){clearPS();if(!Z.some(a=>a.id==='ps_in'))Z.push({id:'ps_in',n:'ภายในสำนักส่วนตัว',r:IN.slice(),b:.3,safe:1,min:0,inn:1});
  const p=S.ps;try{if(p&&validPS(p))normPS(p)}catch(e){}sig=JSON.stringify(p&&[p.x,p.y,p.z,p.lv,p.name,p.npcs,PWH9()]);if(!p||!validPS(p))return false;if(PWH9())return true;
  const nm='สำนัก'+p.name,L=PL[p.lv];
  const dw={z:p.z,n:'ประตูทางเข้า'+nm+' (ถึงแล้วกด Enter เพื่อเข้า)',x:p.x,y:p.y,go:{x:CX,y:EXY-1},ps:1};W.push(dw);
  const sl=mkSolid(nm,dw,L.w,L.h,'S','ps_in');sl.ps=1;SOLID.push(sl);
  const ew={z:'ps_in',n:'ประตูทางออก'+nm+' (ถึงแล้วกด Enter เพื่อออก)',x:CX,y:EXY,ps:1};Object.defineProperty(ew,'go',{enumerable:true,configurable:true,get(){return{x:dw.x,y:dw.y+1}},set(v){}});W.push(ew);
  W.push({z:'ps_in',n:'กระดานสำนัก'+p.name+' (ตั้งชื่อ อัปเกรด ดูรายชื่อ ยุบสำนัก)',x:CX,y:7010,npc:'psboard',ps:1},{z:'ps_in',n:'ห้องโถงชีพจรปราณสำนัก'+p.name+' (เจ้าสำนัก +100%)',x:CX,y:7014,hall:'ps',ps:1});
  FACS.forEach(f=>W.push({z:'ps_in',n:f.n,x:f.x,y:f.y,npc:f.k,ps:1,fac:1}));
  let ei=0,di=0;p.npcs.forEach((n,k)=>{const idx=n.r==='e'?ei++:di++,pos=slots(n,idx);if((n.f&&n.n)||n.m||n.dt>Date.now())return;
   W.push({z:'ps_in',n:(n.r==='e'?'ผู้อาวุโส ':'ศิษย์ ')+(n.n||'ที่ยังไม่มีชื่อ'),x:pos[0],y:pos[1],npc:'psn',pi:k,ps:1})});return true}
 /* ย้ายอสูรและของที่ตกพื้นออกจากรอยเท้าอาคาร */
 function clearFoot(){const p=S.ps;if(!p)return;const R=rect(p.x,p.y,p.lv);if(HOOK.aiEvict)HOOK.aiEvict(p.z,R.x0-1,R.y0-1,R.x1+1,R.y1+1,[p.x,p.y]);/* รอบ 291 (B291-08) */
  (S.ground||[]).forEach(g=>{if(g&&g.x>=R.x0&&g.x<=R.x1&&g.y>=R.y0&&g.y<=R.y1){g.x=p.x;g.y=p.y+1}});
  if(solidAt(S.x,S.y)&&zoneAt(S.x,S.y)&&zoneAt(S.x,S.y).id===p.z){posAllow();S.x=p.x;S.y=p.y+1;posNote()}}
 /* ผู้เล่นอยู่ในห้องสำนักแต่ไม่มีสำนักแล้ว (ยุบ/เซฟเสีย/ซ่อมข้อมูล) ต้องพาออก ไม่ให้ติดในห้องว่าง */
 let lastOut=null;
 function evict(){const z=zoneAt(S.x,S.y);if(!z||z.id!=='ps_in'||S.ps)return false;let t=lastOut;if(!t||!zoneAt(t[0],t[1])||solidAt(t[0],t[1])||zoneAt(t[0],t[1]).id==='ps_in')t=[REG.x,REG.y+1];
  try{posAllow();S.x=t[0];S.y=t[1];posNote()}catch(e){S.x=t[0];S.y=t[1]}if(mode==='menu'||mode==='input'||mode==='confirm'){mode='play';mn=null}return true}
 /* ----- ตั้งชื่อ NPC ----- */
 const nameOk=(v,self)=>{v=String(v||'').trim();if(!NAME_RE.test(v))return 'ชื่อต้องยาว 2 ถึง 16 ตัวอักษร ใช้ภาษาไทย อังกฤษ ตัวเลข และเว้นวรรคเท่านั้น';
  if(S.ps.npcs.some((n,i)=>i!==self&&n.n.toLowerCase()===v.toLowerCase())||v.toLowerCase()===String(S.ps.name).toLowerCase())return 'ชื่อนี้มีคนใช้แล้วในสำนัก ตั้งชื่ออื่น';return ''};
 /* รอบ 230 (ผู้บงการแจ้ง 13 ธ.ค. 2569 15:13 ตอนต่อสู้ ตัวละครหญิงยังเป็นเสียงผู้ชาย): ผู้อาวุโสและศิษย์มีเพศ sx (m ชาย f หญิง ไม่มี = ชาย) เลือกต่อจากตั้งชื่อ หรือเปลี่ยนที่เมนูเจ้าสำนัก เสียงร้องเจ็บและร้องตอนตายตามเพศของเขา ตัวตรวจ CHK ฟ้องค่าผิด normPS ลบค่าผิด */
function sxAsk(i,cb){const n=S.ps&&S.ps.npcs[i];if(!n||!n.n){if(cb)cb();return}const role=n.r==='e'?'ผู้อาวุโส':'ศิษย์';menu('ตั้งชื่อ'+role+'ว่า '+n.n+' แล้ว เลือกเพศ',[{t:'ชาย',v:'m'},{t:'หญิง',v:'f'}],{ent:x=>{mode='play';mn=null;const q=S.ps&&S.ps.npcs[i];if(q&&x&&(x.v==='m'||x.v==='f')){q.sx=x.v;try{save()}catch(e){}say(role+' '+q.n+' เป็นเพศ'+(x.v==='f'?'หญิง':'ชาย')+' แล้ว')}if(cb)setTimeout(()=>{try{cb()}catch(e){}},900)}})}
function sxList(sel){const p=S.ps;if(!p||!validPS(p))return;normPS(p);const L=p.npcs.map((n,i)=>({n,i})).filter(a=>a.n&&a.n.n);if(!L.length)return say('ยังไม่มี NPC ที่ตั้งชื่อ ไปตั้งชื่อที่กระดานสำนักก่อน');const it=L.map(a=>({t:(a.n.r==='e'?'ผู้อาวุโส':'ศิษย์')+' '+a.n.n+' เพศ'+(a.n.sx==='f'?'หญิง':a.n.sx==='m'?'ชาย':'ยังไม่ได้เลือก ใช้เสียงผู้ชาย')+' กดเพื่อเปลี่ยน',k:a.i}));it.push({t:'กลับ',back:1});menu('เพศของผู้อาวุโสและศิษย์',it,{ent:x=>{if(x.back)return masterMenu();const q=S.ps&&S.ps.npcs[x.k];if(!q)return say('ไม่พบ NPC');const at=mn?mn.i:0;q.sx=q.sx==='f'?'m':'f';try{save()}catch(e){}sfx('toggle');say((q.r==='e'?'ผู้อาวุโส':'ศิษย์')+' '+q.n+' เป็นเพศ'+(q.sx==='f'?'หญิง':'ชาย'));sxList(at)}});if(mn&&sel>0)mn.i=Math.min(sel,it.length-1)}
window.__SXL=sxList;window.__SXA=sxAsk;
CHK.push(()=>{try{const p=S.ps;if(!p||!Array.isArray(p.npcs))return[];const b=p.npcs.filter(n=>n&&n.sx!==undefined&&n.sx!=='m'&&n.sx!=='f').length;return b?['รอบ 230: เพศของผู้อาวุโสหรือศิษย์ผิด '+b+' คน']:[]}catch(e){return['รอบ 230 ตัวตรวจเพศของ NPC พัง '+e.message]}});
function nameNext(){if(!S.ps)return;const i=S.ps.npcs.findIndex(n=>!n.n);if(i<0){say('ตั้งชื่อ NPC ในสำนักครบทุกคนแล้ว');return}
  const n=S.ps.npcs[i],role=n.r==='e'?'ผู้อาวุโส':'ศิษย์';
  ask('ตั้งชื่อ'+role+'คนที่ '+(S.ps.npcs.slice(0,i+1).filter(a=>a.r===n.r).length)+' ยังเหลือที่ไม่มีชื่อ '+unnamed()+' คน พิมพ์ชื่อแล้วกด Enter (กด Escape เพื่อไว้ก่อน)',v=>{
   if(!S.ps||!S.ps.npcs[i]||S.ps.npcs[i].n){return}const e=nameOk(v,i);if(e){say(e);return nameNext()}S.ps.npcs[i].n=String(v).trim();mkPS();try{save()}catch(x){}sxAsk(i,nameNext)})}
 /* ----- วางสำนัก (ใช้ตราจากกระเป๋า) ----- */
 A.psPlace=function(id){
  const g=gm();if(TB.on)return say('ทัณฑ์สายฟ้ากำลังจะฟาด ตั้งสำนักไม่ได้');if(S.ps)return say('เจ้ามีสำนักอยู่แล้ว ต้องยุบสำนักเดิมก่อน');
  if(!g&&S.step<SEAL.s)return say('ต้องถึง'+realmName(SEAL.s)+'จึงตั้งสำนักได้');if(!g&&S.sect)return say('ต้องออกจากสำนักเดิมก่อน (กด Shift U แล้วเลือกขอออกจากสำนัก)');
  if(S.fl||S.alt>0)return say('ลงมายืนบนพื้นก่อนจึงตั้งสำนักได้');if(CAST.on)return say('กำลังรวมพลังอยู่ รอก่อน');
  const dx=S.x,dy=S.y-1,e=siteErr(dx,dy,1,false);if(e)return say(e);
  ask('ตั้งชื่อสำนักของเจ้า 2 ถึง 16 ตัวอักษร ที่นี่จะตั้งตรงหน้าเจ้า (ประตูอยู่ด้านเหนือของเจ้า)',v=>{v=String(v||'').trim();if(!NAME_RE.test(v))return say('ชื่อสำนักต้องยาว 2 ถึง 16 ตัวอักษร ภาษาไทย อังกฤษ ตัวเลข ใช้ตราอีกครั้งเพื่อลองใหม่');
   const e2=siteErr(dx,dy,1,false);if(e2)return say(e2);
   conf('ยืนยันตั้งสำนัก '+v+' ที่นี่ อาคารตัน ขนาด '+PL[1].w+' x '+PL[1].h+' ช่อง มีผู้อาวุโส '+PL[1].e+' คน ศิษย์ '+PL[1].d+' คน ย้ายภายหลังได้ด้วยป้ายย้ายสำนัก',()=>{
    if(S.ps||TB.on)return;const e3=siteErr(S.x,S.y-1,1,false);if(e3)return say(e3);
    if(!gm()&&cnt('ps_seal')<1)return say('ไม่พบตราก่อตั้งสำนักในกระเป๋า');
    if(cnt('ps_seal')>0)remN('ps_seal',1,'psus,ps_seal');
    S.ps={v:1,x:S.x,y:S.y-1,z:zoneAt(S.x,S.y).id,lv:1,name:v,npcs:[],gm:gm()?1:0,t:Date.now()};ensureQuota(S.ps);
    try{if(S.r15&&typeof S.r15==='object')S.r15.guest=0}catch(x){}
    mkPS();clearFoot();try{save()}catch(x){}sfx('levelup');say('ตั้งสำนัก '+v+' สำเร็จ ประตูอยู่ด้านเหนือของเจ้า กด Enter เข้า');setTimeout(()=>{if(S.ps&&mode==='play')nameNext()},900)})})};
 /* ----- ย้ายสำนัก (รอบ 100) ----- */
 let mvBusy=0;
 const mvErr=()=>{const p=S.ps;if(!p||!validPS(p))return 'เจ้ายังไม่มีสำนักส่วนตัว';if(TB.on)return 'ทัณฑ์สายฟ้ากำลังจะฟาด ย้ายสำนักไม่ได้';if(S.fl||S.alt>0)return 'ลงมายืนบนพื้นก่อนจึงย้ายสำนักได้';
  if(CAST.on)return 'กำลังรวมพลังอยู่ รอก่อน';if(S.hp<=0)return 'ต้องฟื้นก่อน';if(S.voy77)return 'เรือกำลังเดินทางไกล ย้ายสำนักไม่ได้';
  const z=zoneAt(S.x,S.y);if(!z)return 'ตรงนี้อยู่นอกแผนที่';if(z.id===p.z&&Math.abs(S.x-p.x)<=1&&Math.abs(S.y-1-p.y)<=1)return 'สำนักตั้งอยู่ตรงนี้แล้ว';return ''};
 A.psMove=function(id){const e=mvErr();if(e)return say(e);if(!gm()&&cnt('ps_move')<1)return say('ไม่พบป้ายย้ายสำนักในกระเป๋า');
  const p=S.ps,e1=siteErr(S.x,S.y-1,p.lv,true);if(e1)return say(e1);const zn=zoneAt(S.x,S.y).n;
  conf('ยืนยันย้ายสำนัก '+p.name+' มาตั้งที่ '+zn+' ตรงหน้าเจ้า (ประตูอยู่ด้านเหนือของเจ้า) อาคารเดิมจะหายไป ระดับสำนักและ NPC ทุกคนย้ายตามมาครบ ใช้ป้ายย้ายสำนัก 1 อัน',()=>{
   if(mvBusy)return;const e2=mvErr();if(e2)return say(e2);const q=S.ps,e3=siteErr(S.x,S.y-1,q.lv,true);if(e3)return say(e3);
   if(!gm()&&cnt('ps_move')<1)return say('ไม่พบป้ายย้ายสำนักในกระเป๋า');mvBusy=1;
   try{if(cnt('ps_move')>0)remN('ps_move',1,'psus,ps_move');const ox=q.x,oy=q.y,oz=q.z;q.x=S.x;q.y=S.y-1;q.z=zoneAt(S.x,S.y).id;q.mv=(q.mv|0)+1;q.mvT=Date.now();
    if(!mkPS()){q.x=ox;q.y=oy;q.z=oz;mkPS();add('ps_move',1,'psbk,ps_move');say('ย้ายสำนักไม่สำเร็จ คืนป้ายให้แล้ว');return}
    clearFoot();lastOut=[q.x,q.y+1];try{save()}catch(x){}sfx('levelup');say('ย้ายสำนัก '+q.name+' มาที่ '+zn+' แล้ว ประตูอยู่ด้านเหนือของเจ้า')}
   finally{mvBusy=0}})};
 const mvBuy=()=>{const p=S.ps;if(!p)return say('ต้องมีสำนักส่วนตัวก่อนจึงซื้อป้ายย้ายสำนักได้');if(cnt('ps_move')>0)return say('เจ้ามีป้ายย้ายสำนักอยู่ในกระเป๋าแล้ว');
  const fee=MVFEE[p.lv]||MVFEE[5],fin=()=>{if(!S.ps||cnt('ps_move')>0)return;add('ps_move',1);try{save()}catch(x){}sfx('buy');say('ได้รับป้ายย้ายสำนักแล้ว ยืนตรงที่อยากตั้ง แล้วใช้จากกระเป๋า')};
  if(gm())return conf('ยืนยันรับป้ายย้ายสำนักฟรี (ผู้พัฒนา)',()=>{fin();mode='play';mn=null});
  payMenu(fee,'ป้ายย้ายสำนัก',fin,()=>{mode='play';mn=null},'psect,mv,'+p.lv)};
 /* ----- กระดานสำนัก ----- */
 function boardMenu(n){const p=S.ps;if(!p)return say('ไม่มีสำนักส่วนตัว');const L=PL[p.lv],nx=PL[p.lv+1],g=gm(),it=[];
  it.push({t:'สถานะสำนัก '+p.name+' ระดับ '+p.lv+' จาก 5 ขนาดอาคาร '+L.w+' x '+L.h+' ผู้อาวุโส '+p.npcs.filter(a=>a.r==='e').length+' ศิษย์ '+p.npcs.filter(a=>a.r==='d').length+' ตั้งอยู่ที่ '+((Z.find(a=>a.id===p.z)||{n:p.z}).n)+(g?' (โหมดผู้พัฒนา ข้ามเงื่อนไขทั้งหมด)':''),say:1});
  if(unnamed()>0)it.push({t:'ตั้งชื่อ NPC ที่ยังไม่มีชื่อ ('+unnamed()+' คน)',nm:1});
  if(nx)it.push({t:'อัปเกรดเป็นระดับ '+(p.lv+1)+' ต้องถึง'+realmName(nx.s)+' ค่าธรรมเนียม '+F(nx.fee)+' หินต่ำ วัตถุดิบ '+matTxt(nx.m)+' ได้ผู้อาวุโสรวม '+nx.e+' ศิษย์รวม '+nx.d+' อาคารใหญ่ขึ้นเป็น '+nx.w+' x '+nx.h,up:1});
  it.push({t:'ซื้อป้ายย้ายสำนัก ค่าธรรมเนียม '+F(MVFEE[p.lv]||MVFEE[5])+' หินต่ำ ใช้ย้ายสำนักไปตั้งที่ไหนก็ได้',mv:1});it.push({t:'ดูรายชื่อและระดับพลัง NPC ในสำนัก',ls:1});it.push({t:'ยุบสำนัก (อาคารหายไปถาวร ไม่คืนของ)',del:1});it.push({t:'ปิดเมนู',cl:1});
  menu('กระดานสำนัก '+p.name,it,{ent:x=>{if(x.say)return say(x.t);if(x.nm){mode='play';mn=null;return nameNext()}if(x.up)return upMenu(n);if(x.mv)return mvBuy();if(x.ls)return listMenu(n);if(x.del)return delMenu(n);mode='play';mn=null}})}
 function listMenu(n){const p=S.ps;menu('รายชื่อ NPC สำนัก '+p.name,p.npcs.map(a=>{const st=npcStep(a);return{t:(a.r==='e'?'ผู้อาวุโส ':'ศิษย์ ')+(a.n||'ยังไม่มีชื่อ')+(a.f?' (ตามเจ้าอยู่)':a.m?' (ออกภารกิจ)':'')+' ระดับ '+realmName(st)+(npcSkills(st).length?' วิชา '+npcSkills(st).join(', '):''),b:1}}).concat([{t:'กลับ',back:1}]),{ent:x=>{if(x.back)return boardMenu(n);say(x.t)}})}
 function upMenu(n){const p=S.ps,nx=PL[p.lv+1],g=gm();if(!nx)return say('สำนักอยู่ระดับสูงสุดแล้ว');
  if(!g&&S.step<nx.s)return say('ขั้นพลังยังไม่ถึง ต้องถึง'+realmName(nx.s));const lk=g?[]:lack(nx.m);if(lk.length)return say('วัตถุดิบไม่พอ '+lk.join(', '));
  const e=siteErr(p.x,p.y,p.lv+1,true);if(e)return say('ขยายอาคารไม่ได้ '+e);
  const done=()=>{const q=S.ps;if(!q||q.lv+1!==p.lv+1)return;const nx2=PL[q.lv+1];if(!nx2)return;
   if(!gm()){const l2=lack(nx2.m);if(l2.length)return say('วัตถุดิบไม่พอ '+l2.join(', '));if(S.step<nx2.s)return say('ขั้นพลังยังไม่ถึง')}
   const e2=siteErr(q.x,q.y,q.lv+1,true);if(e2)return say('ขยายอาคารไม่ได้ '+e2);
   if(!gm())Object.keys(nx2.m).forEach(k=>remN(k,nx2.m[k]));q.lv++;ensureQuota(q);mkPS();clearFoot();try{save()}catch(x){}sfx('levelup');say('อัปเกรดสำนักเป็นระดับ '+q.lv+' แล้ว มีคนเพิ่ม ตั้งชื่อให้ครบ');setTimeout(()=>{if(S.ps&&mode==='play')nameNext()},900)};
  if(g||nx.fee<=0){conf('ยืนยันอัปเกรดสำนักเป็นระดับ '+(p.lv+1)+(g?' (ผู้พัฒนา ฟรี)':''),()=>{done();mode='play';mn=null})}
  else payMenu(nx.fee,'อัปเกรดสำนักเป็นระดับ '+(p.lv+1),done,()=>{mode='play';mn=null},'psect,up,'+(p.lv+1))}
 function delMenu(n){conf('ยืนยันยุบสำนัก '+S.ps.name+' อาคารและ NPC ทั้งหมดหายไปถาวร ไม่คืนของและเงิน',()=>{const p=S.ps;if(!p)return;const z=zoneAt(S.x,S.y);if(z&&z.id==='ps_in'){posAllow();S.x=p.x;S.y=p.y+1;posNote()}
   S.ps=null;mkPS();try{save()}catch(x){}sfx('open');say('ยุบสำนักแล้ว');mode='play';mn=null})}
 NPC7.psboard=n=>boardMenu(n);
 NPC7.psn=n=>{const p=S.ps,a=p&&p.npcs[n.pi];if(!a)return say('ไม่พบ NPC');if(!a.n){return nameNext()}
  const st=npcStep(a),sk=npcSkills(st),lines=a.r==='e'?['ผู้อาวุโสคำนับ ท่านเจ้าสำนักมีกิจใดให้รับใช้','ผู้อาวุโสรายงาน สำนักเรียบร้อยดี ศิษย์ฝึกฝนไม่ขาด']:['ศิษย์คำนับ ขอท่านเจ้าสำนักชี้แนะ','ศิษย์ตั้งใจฝึกวิชาทุกวัน ไม่ทำให้สำนักขายหน้า'];
  menu((a.r==='e'?'ผู้อาวุโส ':'ศิษย์ ')+a.n,[{t:'ระดับพลัง '+realmName(st)+' ต่ำกว่าเจ้าสำนัก',i:1},{t:'วิชาที่ใช้ '+(sk.length?sk.join(', '):'ยังไม่มี'),i:1},{t:lines[Math.floor(Math.random()*lines.length)],i:1},{t:'ปิด',cl:1}],{ent:x=>{if(x.cl){mode='play';mn=null}else say(x.t)}})};
 /* ----- ผู้ดูแลทะเบียน (ซื้อตรา) ----- */
 function regMenu(n){const g=gm(),it=[];
  it.push({t:'เงื่อนไขซื้อตราก่อตั้งสำนัก ต้องถึง'+realmName(SEAL.s)+' ไม่มีสังกัดสำนัก ไม่มีสำนักของตัวเอง ค่าธรรมเนียม '+F(SEAL.fee)+' หินต่ำ และวัตถุดิบ '+matTxt(SEAL.m)+' วัตถุดิบหายากหลายอย่างตกจากบอสทุกตัวในแดนตะวันออกและแดนแก่นทองคำ ต้องรวมตี้ล่า',i:1});
  it.push({t:'ซื้อตราก่อตั้งสำนัก',buy:1});if(S.ps)it.push({t:'ซื้อป้ายย้ายสำนัก ค่าธรรมเนียม '+F(MVFEE[S.ps.lv]||MVFEE[5])+' หินต่ำ',mv:1});if(g)it.push({t:'ผู้พัฒนา: รับตราก่อตั้งสำนักฟรี',gm:1});it.push({t:'ปิด',cl:1});
  menu(n.n,it,{ent:x=>{if(x.cl){mode='play';mn=null;return}if(x.i)return say(x.t);if(x.mv)return mvBuy();
   if(x.gm){if(!gm())return say('สิทธิ์ผู้พัฒนาไม่ถูกต้อง');add('ps_seal',1,'gm');return say('ผู้พัฒนารับตราก่อตั้งสำนักแล้ว')}
   if(S.ps)return say('เจ้ามีสำนักอยู่แล้ว');if(cnt('ps_seal')>0)return say('เจ้ามีตราก่อตั้งสำนักอยู่ในกระเป๋าแล้ว');
   if(!g&&S.step<SEAL.s)return say('ต้องถึง'+realmName(SEAL.s)+'จึงซื้อตราได้');if(!g&&S.sect)return say('ต้องออกจากสำนักเดิมก่อน');
   const lk=g?[]:lack(SEAL.m);if(lk.length)return say('วัตถุดิบไม่พอ '+lk.join(', '));
   const fin=()=>{if(S.ps||cnt('ps_seal')>0)return;if(!gm()){const l2=lack(SEAL.m);if(l2.length)return say('วัตถุดิบไม่พอ '+l2.join(', '));Object.keys(SEAL.m).forEach(k=>remN(k,SEAL.m[k]))}add('ps_seal',1);sfx('levelup');say('ได้รับตราก่อตั้งสำนักแล้ว นำไปใช้บนที่โล่งนอกเขตปลอดภัย')};
   if(g)return conf('ยืนยันรับตราฟรี (ผู้พัฒนา)',()=>{fin();mode='play';mn=null});
   payMenu(SEAL.fee,'ตราก่อตั้งสำนัก',fin,()=>{mode='play';mn=null},'psect,seal,1')}})}
 NPC7.psreg=n=>regMenu(n);
 const mkReg=()=>{if(!W.some(w=>w.npc==='psreg'))W.push(Object.assign({},REG))};mkReg();
 /* ----- เดินเวลา: ห้องโถงนั่งสมาธิ ซิงก์สิ่งปลูกสร้าง เตือนตั้งชื่อ ----- */
 const medPs183=()=>{if(!S.ps)return 0;const z=zoneAt(S.x,S.y);if(!z||z.id!=='ps_in')return 0;const h=W.find(w=>w.hall==='ps'&&dist(S,w)<=2);return h?Math.max(0,1-medZB183(z)):0};medReg183('ps','ห้องโถงในสำนักส่วนตัว',medPs183);
 setInterval(()=>{try{if(!S.med||!S.ps)return;const b=medPs183();if(b>0)medAdd183(medBase()*b*spd,'ps')}catch(e){}},1000);
 let remind='';
 setInterval(()=>{try{if(S.ps===undefined)S.ps=null;if(S.ps&&validPS(S.ps))normPS(S.ps);const cur=JSON.stringify(S.ps&&[S.ps.x,S.ps.y,S.ps.z,S.ps.lv,S.ps.name,S.ps.npcs,PWH9()]);if(cur!==sig)mkPS();if(S.ps&&validPS(S.ps))lastOut=[S.ps.x,S.ps.y+1];evict();
  const z=zoneAt(S.x,S.y);if(S.ps&&z&&z.id==='ps_in'&&unnamed()>0&&remind!==z.id&&mode==='play'){remind=z.id;say('ยังมีคนในสำนักที่ไม่มีชื่อ '+unnamed()+' คน ตั้งชื่อที่กระดานสำนัก')}else if(!z||z.id!=='ps_in')remind=''}catch(e){}},1500);
 if(S.ps===undefined)S.ps=null;mkPS();
 /* ===== รอบ 15 ชุดที่ 10: ผู้ติดตามจากสำนัก (ผู้อาวุโสและศิษย์ตามเจ้าสำนักออกนอกสำนักได้) และสิ่งให้ทำในสำนัก ===== */
 const FO=[],FS={tr:[],lm:0,mx:null,my:null,mz:'',sk:{heal:0,qi:0,sc:0},seen:new WeakMap(),sn:0,st:0,skip:0};
 const zid=()=>{const z=zoneAt(S.x,S.y);return z?z.id:''};
 const fmtMs=ms=>{const m=Math.max(1,Math.ceil(ms/60000));return m>=60?Math.floor(m/60)+' ชั่วโมง '+(m%60)+' นาที':m+' นาที'};
 const closeM=()=>{mode='play';mn=null};
 const roleT=n=>n.r==='e'?'ผู้อาวุโส':'ศิษย์';
 const npcByName=nm=>S.ps&&Array.isArray(S.ps.npcs)?S.ps.npcs.find(n=>n&&n.n===nm):null;
 const wantFol=()=>{const p=S.ps;if(!p||!validPS(p))return[];normPS(p);return p.npcs.filter(n=>n.f===1&&n.n&&!n.m).slice(0,FOLCAP(p.lv))};
 const airM=()=>!!(S.fl||S.alt>0);
 function free(x,y,z,self){if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0)return false;const q=zoneAt(x,y);if(!q||q.id!==z)return false;if(solidAt(x,y))return false;if(x===S.x&&y===S.y)return false;
  if(W.some(w=>w.npc&&w.z===z&&w.x===x&&w.y===y&&w!==(self&&self.w)))return false;try{if(!self&&heightAt(x,y)>0)return false}catch(e){}return true}/* รอบ 291 (B291-09): จุดเริ่มของผู้ติดตามต้องเป็นพื้นราบ แต่ตอนเดินตาม (self) ข้ามเนินได้เหมือนที่เป็นมา เดิมเดินได้เพราะตัวเองทำให้พื้นรอบตัวราบ */
 function near(z,cx,cy,r0,r1,self){const bk=(S.f+4)%8,bx=DX[bk],by=DY[bk];for(let r=r0;r<=r1;r++){const L=[];for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;L.push([dx,dy,-(dx*bx+dy*by)+Math.random()*.5])}
   L.sort((a,b)=>a[2]-b[2]);for(const c of L){if(free(cx+c[0],cy+c[1],z,self))return[cx+c[0],cy+c[1]]}}return null}
 /* รอบ 295 (B295-05): ที่ยืนแรกของผู้ติดตาม หาพื้นราบก่อน ไม่มีเลยในระยะ 8 ช่อง (เจ้าอยู่กลางเนินหรือบนเขา) จึงยืนบนเนิน เดิมหาแต่พื้นราบ เข้าเกมตอนยืนบนเขาแล้วผู้ติดตามไม่ขึ้นจนกว่าจะเดินลง
    foCan = วางได้หรือไม่ (เหาะอยู่ หรืออยู่โลกปัจจุบันและดาวเหรินเจียน ผู้ติดตามไม่ตามไป) */
 const foSpot=z=>near(z,S.x,S.y,2,8,null)||near(z,S.x,S.y,2,8,{}),foCan=()=>!airM()&&!(window.__MW&&window.__MW.hw&&window.__MW.hw());
 const foLabel=(n,p)=>roleT(n)+' '+n.n+' แห่งสำนัก'+p.name+' (ผู้ติดตามของเจ้า กด Enter คุยได้)';
 function foAdd(n,p){const c=n.cmd&&n.cmd.m?n.cmd:null,sv=c&&typeof c.pz==='string'&&free(c.px,c.py,c.pz,null)?[c.px,c.py,c.pz]:null;const z=sv?sv[2]:zid(),t=sv?[sv[0],sv[1]]:foSpot(z);if(!t)return null;const w={z,n:foLabel(n,p),x:t[0],y:t[1],npc:'psfol',fo:1};
  const o={fn:n.n,r:n.r,x:t[0],y:t[1],z,w,mt:0,wt:Date.now()+2000+Math.random()*4000,mode:'slot',wx:0,wy:0,wexp:0,stuck:0,mm:0,far:0,px:-1,py:-1,cmd:c};W.push(w);FO.push(o);return o}/* รอบ 134: เดิมไม่พาคำสั่งไปด้วย */
 function foDel(o){const i=W.indexOf(o.w);if(i>=0)W.splice(i,1);const j=FO.indexOf(o);if(j>=0)FO.splice(j,1)}
 function foSync(){const p=S.ps,want=wantFol(),names=want.map(n=>n.n);
  for(let i=FO.length-1;i>=0;i--){if(!names.includes(FO[i].fn))foDel(FO[i])}
  if(!p)return;want.forEach(n=>{const o=FO.find(a=>a.fn===n.n);if(o){o.r=n.r;o.w.n=foLabel(n,p);o.cmd=n.cmd&&n.cmd.m?n.cmd:null}else if(foCan())foAdd(n,p)})}
 function foTp(o,snd){const z=zid(),t=near(z,S.x,S.y,2,10,o);if(!t)return false;o.z=z;o.x=t[0];o.y=t[1];o.w.z=z;o.w.x=t[0];o.w.y=t[1];o.mm=0;o.far=0;o.stuck=0;o.mode='slot';try{if(window.__AUDFOL)window.__AUDFOL.act(snd||'tpin',o.x,o.y)}catch(e){}return true}
 function slotFor(o,k,now){const st=(S.ps&&S.ps.fs)|0,mv=now-FS.lm<1500;
  if(mv||st===1){const gap=st===2?6+3*(k%8):3+2*(k%10),tr=FS.tr,t=tr[Math.max(0,tr.length-1-gap)];if(t&&t[2]===o.z)return[t[0],t[1]];return[S.x,S.y]}
  const dirs=[4,3,5,2,6],d=(S.f+dirs[k%5])%8,r=2+Math.floor(k/5);return[S.x+DX[d]*r,S.y+DY[d]*r]}
 function foStep(o,tx,ty){const c=[];for(let d=0;d<8;d++){const nx=o.x+DX[d],ny=o.y+DY[d];if(!free(nx,ny,o.z,o)||(nx===S.x+DX[S.f]&&ny===S.y+DY[S.f]))continue;c.push([nx,ny,Math.hypot(tx-nx,ty-ny)+((nx===o.px&&ny===o.py&&o.stuck<4)?3:0)])}
  if(!c.length)return false;c.sort((a,b)=>a[2]-b[2]);const cur=Math.hypot(tx-o.x,ty-o.y),b=c[0];if(b[2]>=cur&&o.stuck<2)return false;
  o.px=o.x;o.py=o.y;o.x=b[0];o.y=b[1];o.w.x=b[0];o.w.y=b[1];
  const now=Date.now();if(now-FS.st>300){FS.st=now;FS.sn=0}if(FS.sn<3){FS.sn++;try{if(window.__AUDFOL)window.__AUDFOL.step(o.x,o.y)}catch(e){}}return true}
 function foTick(){try{
  const p=S.ps,now=Date.now();if(!p||!FO.length){FS.mx=null;return}const z=zid();
  if(FS.mz!==z){FS.tr=[];FS.mz=z}if(S.x!==FS.mx||S.y!==FS.my){FS.mx=S.x;FS.my=S.y;FS.lm=now;FS.tr.push([S.x,S.y,z]);if(FS.tr.length>120)FS.tr.shift()}
  FO.forEach((o,k)=>{if(o.cmd&&o.cmd.m&&!(o.pin>now))freeTick(o,k,now,z)});
  if(!foCan())return;/* รอบ 206 207: ผู้ติดตามรออยู่โลกผู้ฝึกตน ไม่ตามเข้าโลกมนุษย์ (โลกปัจจุบันและดาวเหรินเจียน) */const fx=S.x+DX[S.f],fy=S.y+DY[S.f];
  FO.forEach((o,k)=>{if(o.cmd&&o.cmd.m||o.pin>now)return;/* รอบ 295: pin = กำลังรับทัณฑ์ ยืนอยู่กับที่ */
   if(o.z!==z){o.mm+=120;if(o.mm>=900)foTp(o,(window.__DR186&&window.__DR186.fcode(o.z,z))||'door');return}
   const dm=Math.hypot(o.x-S.x,o.y-S.y);o.far=dm>28?o.far+120:0;if(o.far>=1500){foTp(o,'tpin');return}
   if(o.x===fx&&o.y===fy){const t=near(z,o.x,o.y,1,2,o);if(t&&!(t[0]===fx&&t[1]===fy)){o.px=o.x;o.py=o.y;o.x=t[0];o.y=t[1];o.w.x=t[0];o.w.y=t[1];try{if(window.__AUDFOL)window.__AUDFOL.step(o.x,o.y)}catch(e){}}return}/* หลบทางให้เจ้าสำนัก */
   if(now<o.mt)return;const mv=now-FS.lm<1500,st=p.fs|0;let tx,ty;
   if(o.ft&&!o.ft.dead&&o.ft.z===z&&Math.hypot(o.ft.x-S.x,o.ft.y-S.y)<=16&&now<o.fte){const dd0=Math.hypot(o.ft.x-o.x,o.ft.y-o.y);if(dd0>(o.fr||1.5)){const ok0=foStep(o,o.ft.x,o.ft.y);o.mt=now+120+Math.random()*30;if(!ok0)o.stuck++;return}o.mt=now+150;return}
   if(mv){o.mode='slot'}
   if(o.mode==='wander'&&(now>o.wexp||(o.x===o.wx&&o.y===o.wy))){o.mode='slot';o.wt=now+4000+Math.random()*5000}
   if(o.mode==='wander'){tx=o.wx;ty=o.wy}else{const s=slotFor(o,k,now);tx=s[0];ty=s[1];
    if(!free(tx,ty,z,o)){const t=near(z,tx,ty,1,3,o);if(t){tx=t[0];ty=t[1]}}
    const dd=Math.hypot(tx-o.x,ty-o.y);
    if(!mv&&dd<=1.5&&now>o.wt){const R=st===2?7:4;if(st!==1&&!p.hold&&Math.random()<.6){for(let a=0;a<6;a++){const wx=S.x+Math.round((Math.random()*2-1)*R),wy=S.y+Math.round((Math.random()*2-1)*R);if(Math.hypot(wx-S.x,wy-S.y)>=2&&free(wx,wy,z,o)){o.mode='wander';o.wx=wx;o.wy=wy;o.wexp=now+9000;break}}}o.wt=now+3500+Math.random()*5000}
    else if(!mv&&st===2&&dm>10){}}
   const dd2=Math.hypot(tx-o.x,ty-o.y);
   if(dd2<1){o.mt=now+200;o.stuck=0;return}
   const ok=foStep(o,tx,ty);o.mt=now+(dd2>14?55:dd2>8?85:dd2>4?125:dd2>2?190:260)+Math.random()*30;
   if(ok)o.stuck=0;else{o.stuck++;if(o.stuck>12&&dm>6){foTp(o,'tpin')}}
  })}catch(e){FS.err=(FS.err||0)+1}}
 const DIRT=(dx,dy)=>{const a=Math.atan2(dx,-dy)*180/Math.PI,i=((Math.round(a/45)%8)+8)%8;return DN[i]};
 function foSkills(){try{const p=S.ps,now=Date.now();if(!p||!FO.length||p.fk===0||mode!=='play'||TB.on||!Number.isFinite(S.hp))return;const z=zid();
  const mine=FO.filter(o=>o.z===z&&Math.hypot(o.x-S.x,o.y-S.y)<=10);if(!mine.length)return;
  const el=mine.filter(o=>o.r==='e'),di=mine.filter(o=>o.r==='d');
  if(el.length&&S.qi<mqi()*.3&&now>=FS.sk.qi){const o=el[el.length-1],h=Math.max(1,Math.round(mqi()*.12));FS.sk.qi=now+60000;S.qi=Math.min(mqi(),S.qi+h);try{window.__AUDFOL.act('kqi',o.x,o.y)}catch(e){}say('ผู้อาวุโส '+o.fn+' ส่งลมปราณให้เจ้า ฟื้นปราณ '+h);return}
  if(di.length&&now>=FS.sk.sc){let best=null,bd=1e9;MS.forEach(m=>{if(m.dead||m.z!==z||m.k==='rab'||!MD[m.k])return;const d=Math.hypot(m.x-S.x,m.y-S.y),boss=typeof BOSSES!=='undefined'&&BOSSES.includes(m.k);if(d<=(boss?60:20)&&d<bd){const t=FS.seen.get(m);if(!t||now-t>60000){best=m;bd=d}}});
   if(best){FS.seen.set(best,now);FS.sk.sc=now+8000;const o=di[0];say('ศิษย์ '+o.fn+' เตือน มี '+MD[best.k].n+' อยู่ทาง'+DIRT(best.x-S.x,best.y-S.y)+' ห่าง '+Math.round(bd)+' ก้าว')}}
 }catch(e){FS.err=(FS.err||0)+1}}

 /* ----- ผู้ติดตามต่อสู้และใช้ทักษะเอง (เจ้าสำนักเลือกทักษะของแต่ละคนได้) ----- */
 const foEl=(id,k)=>{const t=String(id||'');if(k&&k.heal)return 'kheal';if(k&&k.buff)return 'kbuff';if(/thpalm|thunder|light/.test(t))return 'kair';if(/blizzard|frost|snow|ice/.test(t))return 'kwater';if(/fire|flame|pyre|blaze/.test(t))return 'kfire';if(/rock|earth|stone/.test(t))return 'kearth';if(/sword|^sw_|flysword|windslash/.test(t))return 'ksword';if(/fist|palm|vajra|diamond|iron|trap|qiblast/.test(t))return 'kfist';return 'kqi'};
 const skAvail=st=>Object.keys(SKT||{}).filter(id=>SKT[id].lv<=st&&SK[id]&&!SK[id].passive&&!SK[id].buff).sort((a,b)=>SKT[b].lv-SKT[a].lv);
 const skAuto=(n,st)=>{const L=skAvail(st),at=L.filter(id=>!SK[id].heal).slice(0,3),hl=L.filter(id=>SK[id].heal)[0];return(n.r==='e'&&hl?[hl]:[]).concat(at)};
 const skUse=n=>{if(!n||n.sd)return[];const st=npcStep(n),av=skAvail(st);const L=(n.sk&&n.sk.length)?n.sk.filter(id=>av.includes(id)):skAuto(n,st);return L};
 const skNm=id=>SK[id]?SK[id].n.replace(/ \[.*$/,''):id;
 const FSF={msgs:[],lt:0,err:0};
 function foFight(){try{const p=S.ps,now=Date.now();if(!p||!FO.length||p.fb===0||p.fk===0||!(mode==='play'||mode==='menu'||mode==='input')||TB.on||!(S.hp>0)||airM())return;const z=zid(),zo=zoneAt(S.x,S.y);if(!zo||zo.safe)return;
  const dim=1/(1+.12*(FO.length-1)),A0=Math.max(1,atk());
  const cand=MS.filter(m=>!m.dead&&m.z===z&&MD[m.k]&&Math.hypot(m.x-S.x,m.y-S.y)<=PVR172);/* รอบ 173 (ผู้บงการ): อสูรที่จ้องเล่นงานเจ้าเข้ามาในระยะ 39 ก้าว ศิษย์ตีทันที ไม่รอให้ถึงตัว */
  const foeM=m=>!!(m.ag||(m.ai&&m.ai.st==='chase'));
  let pvL=[];try{pvL=HOOK.pvpUnits?HOOK.pvpUnits().filter(u=>u.z===z&&Math.hypot(u.x-S.x,u.y-S.y)<=PVR172):[]}catch(e){}/* รอบ 172: สู้ผู้เล่น ศิษย์ช่วยเจ้าในระยะ 39 ก้าว ตีไกลได้อย่างน้อย 30 ก้าว */
  FO.forEach(o=>{if(o.z!==z||(o.cmd&&o.cmd.m))return;const n=npcByName(o.fn);if(!n||n.m)return;o.cd=o.cd||{};if(now<(o.gc||0))return;
   const ids=skUse(n);if(!ids.length)return;const ns=npcStep(n);
   if(pvL.length&&foPv(o,n,ids,ns,pvL,now,dim,A0))return;
   let tg=o.ft&&!o.ft.dead&&o.ft.z===z&&now<o.fte?o.ft:null;
   if(!tg){let bd=1e9;cand.forEach(m=>{const boss=typeof BOSSES!=='undefined'&&BOSSES.includes(m.k),dm=Math.hypot(m.x-S.x,m.y-S.y);const fo=foeM(m);if(boss&&!fo)return;if(!boss&&!fo&&dm>9)return;if(m.k==='rab'&&!fo)return;const d=Math.hypot(m.x-o.x,m.y-o.y);if(d<bd){bd=d;tg=m}})}
   if(!tg){o.ft=null;return}
   /* เลือกทักษะที่พร้อมและเหมาะกับระยะ */
   let pick=null;for(const id of ids){const k=SK[id];if(!k||k.heal||k.sp)continue;if((o.cd[id]||0)>now)continue;const rg=Math.max(1.5,Number(k.rng)||1.5);if(!pick||(Number(k.m)||1)>(Number(SK[pick].m)||1))pick=id}
   if(!pick){o.ft=tg;o.fte=now+4000;o.fr=1.5;return}
   const k=SK[pick],rg=Math.max(PVA172,Number(k.rng)||1.5),d=Math.hypot(tg.x-o.x,tg.y-o.y);o.ft=tg;o.fte=now+4000;o.fr=Math.max(1.5,Math.min(rg,8)-1);/* รอบ 173: ปล่อยพลังได้ไกล 30 ก้าว */
   if(d>rg+.5)return;
   o.cd[pick]=now+Math.max(2,k.cd*1.5)*1000;o.gc=now+1200+Math.random()*400;
   const mul=Math.min(.6,Math.max(.02,R[Math.min(ns,R.length-1)][0]*.6*dim/A0))*(window.__SWF?window.__SWF(n,'a'):1)*(window.__PFEQ?window.__PFEQ.mul(n,'a'):1);
   const dmg=hitMon(tg,k,mul);if(!(dmg>0))return;tg.foT=now;const dead=[];
   if(k.aoe){const ar=Number(k.aoe)||0;MS.forEach(q=>{if(q!==tg&&!q.dead&&q.z===tg.z&&Math.hypot(q.x-o.x,q.y-o.y)<=ar){if(hitMon(q,k,mul)>0){q.foT=now;if(q.hp<=0)dead.push(q)}}})}
   try{window.__AUDFOL.act(foEl(pick,k),o.x,o.y)}catch(e){}
   if(tg.hp<=0)ukill(tg);dead.forEach(q=>ukill(q));
   FSF.msgs.push(o.fn+' ใช้ '+skNm(pick)+' ใส่ '+MD[tg.k].n+' '+dmg)});
  if(FSF.msgs.length&&now-FSF.lt>=3000){FSF.lt=now;const m=FSF.msgs.splice(0);say('ผู้ติดตามโจมตี '+m.slice(0,2).join(' และ ')+(m.length>2?' และอีก '+(m.length-2)+' ครั้ง':''))}
  /* ผู้อาวุโสที่ใช้วิชารักษาได้ ช่วยเมื่อเจ้าเลือดต่ำ */
  if(S.hp<mhp()*.55&&now>=FS.sk.heal){for(const o of FO){if(o.z!==z||Math.hypot(o.x-S.x,o.y-S.y)>10)continue;const n=npcByName(o.fn);if(!n)continue;o.cd=o.cd||{};const hid=skUse(n).find(id=>SK[id]&&SK[id].heal&&(o.cd[id]||0)<=now);if(!hid)continue;
    const k=SK[hid],h=Math.max(1,Math.round(mhp()*(Number(k.heal)||.1)*.8));o.cd[hid]=now+Math.max(15,k.cd*1.5)*1000;FS.sk.heal=now+12000;S.hp=Math.min(mhp(),S.hp+h);try{window.__AUDFOL.act('kheal',o.x,o.y)}catch(e){}say(roleT(n)+' '+o.fn+' ใช้ '+skNm(hid)+' ให้เจ้า ฟื้นเลือด '+nShort(h));break}}
 }catch(e){FSF.err++}}

 /* รอบที่ 53: ผู้ติดตามสู้กับผู้เล่น สัตว์อสูร และผู้ติดตามของศัตรู ใช้ทักษะของแต่ละคน ถูกตีมีเลือดลด ตายแล้วไปฟื้นที่สำนักใน 5 นาที */
 const FPV={n:0,hit:0,die:0,rev:0,err:0},FREV=300000;window.__FPV=FPV;
 const PVR172=39,PVA172=30;window.__PVR172={r:PVR172,a:PVA172};
 const SWF=(n,k)=>{try{return window.__SWF?window.__SWF(n,k):1}catch(e){return 1}};/* รอบที่ 63: อัปผู้อาวุโสและศิษย์ด้วยแต้มสงครามสำนัก */
 const PFM=(n,k)=>{try{return window.__PFEQ?window.__PFEQ.mul(n,k):1}catch(e){return 1}};/* รอบ 165: ชุดร้านหยกที่ผู้อาวุโสและศิษย์สวม */
 const fMx=n=>Math.max(10,Math.round(R[Math.min(npcStep(n),R.length-1)][1]*SWF(n,'h')*PFM(n,'h'))),fDef=n=>Math.round((20+12*npcStep(n))*SWF(n,'d')*PFM(n,'d'));window.__FOSTAT=n=>({mx:fMx(n),df:fDef(n),st:npcStep(n),hp:fHp(n)});
 const fHp=n=>{const mx=fMx(n);if(!Number.isFinite(n.hp)||n.hp<0||n.hp>mx)n.hp=mx;return n.hp};
 /* รอบ 172 (ผู้บงการ: ดูข้อมูลผู้อาวุโสและศิษย์ได้ละเอียดเหมือนผู้เล่น เดิมบอกแค่พลังรวม): โจมตีจริง (สูตรเดียวกับตอนสู้ ไม่เกิน 6 ส่วน 10 ของโจมตีเจ้าสำนัก) ป้องกัน เลือด พลังรวมสูตรเดียวกับผู้เล่น */
 const foAtk=n=>{const ns=Math.min(npcStep(n),R.length-1),A0=Math.max(1,atk());return Math.max(1,Math.round(A0*Math.min(.6,Math.max(.02,R[ns][0]*.6/A0))*SWF(n,'a')*PFM(n,'a')))};
 const foPow=n=>{const ns=Math.min(npcStep(n),R.length-1);const v=POW123(foAtk(n),fDef(n),fMx(n),R[ns][2]||0,ns);return Number.isFinite(v)?v:0};window.__FOPOW=foPow;
 const foCard=n=>{const F=v=>Math.round(+v||0).toLocaleString('en-US'),ns=npcStep(n),mx=fMx(n),hp=n.dt>Date.now()?0:fHp(n),pc=v=>Math.round((v-1)*100),now=Date.now();
  const L=[{t:roleT(n)+' '+n.n},{t:'ขั้นพลัง '+realmName(ns)},{t:'พลังรวม '+F(foPow(n))},
   {t:n.dt>now?'ตายอยู่ ฟื้นที่สำนักในอีก '+fmtMs(n.dt-now):'เลือด '+nShort(hp*hpU(ns),1)+' จาก '+nShort(mx*hpU(ns),1)+' ('+Math.max(0,Math.min(100,Math.round(100*hp/Math.max(1,mx))))+' เปอร์เซ็นต์)'},
   {t:'โจมตี '+F(foAtk(n))+' ต่อการตีปกติ วิชาแรงคูณตามวิชา โจมตีของศิษย์ไม่เกินหกส่วนสิบของโจมตีเจ้าสำนัก'},{t:'ป้องกัน '+dfN(fDef(n),ns)},
   {t:'สถานะ '+(n.dt>now?'ตายรอฟื้น':n.m?(n.mo===2?'พักฟื้นบาดเจ็บ':'ออกทำภารกิจ'):n.f?'ตามเจ้าอยู่':'อยู่ในสำนัก')}];
  try{const ids=skUse(n);L.push({t:ids.length?'วิชาที่ใช้ '+ids.map(skNm).join(' '):'ยังไม่มีวิชาที่ใช้ได้'})}catch(e){}
  const pa=PFM(n,'a'),pd=PFM(n,'d'),ph=PFM(n,'h');if(pa>1||pd>1||ph>1)L.push({t:'ชุดร้านหยกเพิ่ม โจมตี '+pc(pa)+' ป้องกัน '+pc(pd)+' เลือด '+pc(ph)+' เปอร์เซ็นต์'});
  const sa=SWF(n,'a'),sd=SWF(n,'d'),sh=SWF(n,'h');if(sa>1||sd>1||sh>1)L.push({t:'แต้มสงครามสำนักเพิ่ม โจมตี '+pc(sa)+' ป้องกัน '+pc(sd)+' เลือด '+pc(sh)+' เปอร์เซ็นต์'});
  return L.filter(x=>x&&typeof x.t==='string'&&!/undefined|NaN|\[object/.test(x.t))};
 window.__FOCARD=nm=>{try{const n=npcByName(nm);return n?foCard(n):null}catch(e){FPV.err++;return null}};
 const foInfo=(n,back)=>{try{menu('ข้อมูล'+roleT(n)+' '+n.n,foCard(n).concat([{t:'กลับ',bk:1}]),{ent:x=>{if(x.bk)return back?back():masterMenu();say(x.t,1)}})}catch(e){FPV.err++;say('เปิดข้อมูลไม่สำเร็จ ลองใหม่')}};
 window.__FOINFO=(nm,back)=>{const n=npcByName(nm);if(!n)return false;foInfo(n,back);return true};
 /* รอบ 173: ค่าจริงของศิษย์ที่ออกมาข้างกาย ส่งไปกับบัตรข้อมูลผู้ฝึกตน (ช่อง eq รายการ fo:ชื่อ:ขั้น:เลือด:เลือดสูงสุด:โจมตี:ป้องกัน:พลังรวม ตัวเลขฐาน 36) ผู้อื่นกด Enter ดูได้ เกมทุกรุ่นอ่านเฉพาะช่องอุปกรณ์ที่รู้จัก รายการนี้จึงไม่กวน */
 window.__FOPUB=()=>{const o=[];try{FO.forEach(f=>{const n=npcByName(f.fn);if(!n||!/^[^:|]{1,16}$/.test(n.n))return;const v=[npcStep(n),n.dt>Date.now()?0:Math.max(1,fHp(n)),fMx(n),foAtk(n),fDef(n),foPow(n)].map(x=>Math.max(0,Math.round(+x||0)).toString(36));o.push('fo:'+n.n+':'+v.join(':'))})}catch(e){FPV.err++}return o};
 /* รอบ 172 (ผู้บงการ: รักษาให้ศิษย์ สัตว์อสูร และเพื่อนร่วมทีมได้): วิชารักษาของเจ้าฟื้นเลือดผู้อาวุโสและศิษย์ที่อยู่ข้างกายในระยะ 10 ก้าว ตามสัดส่วนเดียวกับวิชา คนที่ตายรอฟื้นรักษาไม่ได้ */
 window.__FOHEAL=(fr,r)=>{const out=[];try{fr=Math.max(0,Math.min(.5,+fr||0));if(!(fr>0))return out;const z=zid();FO.forEach(o=>{if(o.z!==z||Math.hypot(o.x-S.x,o.y-S.y)>(r||10))return;const n=npcByName(o.fn);if(!n||n.dt>Date.now())return;const mx=fMx(n),h=fHp(n);if(h>=mx)return;n.hp=Math.min(mx,h+Math.max(1,Math.round(mx*fr)));out.push(roleT(n)+' '+n.n+' '+Math.round(100*n.hp/mx)+'%')})}catch(e){FPV.err++}return out};
 function foInfoList(){const p=S.ps;if(!p||!validPS(p))return;normPS(p);const L=p.npcs.filter(n=>n&&n.n);if(!L.length)return say('ยังไม่มีผู้อาวุโสหรือศิษย์ที่ตั้งชื่อ');
  menu('ข้อมูลผู้อาวุโสและศิษย์',L.map(n=>({t:roleT(n)+' '+n.n+' '+realmName(npcStep(n))+' พลังรวม '+Math.round(foPow(n)).toLocaleString('en-US')+(n.dt>Date.now()?' ตายรอฟื้น':' เลือด '+Math.round(100*fHp(n)/Math.max(1,fMx(n)))+' เปอร์เซ็นต์'),nm:n.n})).concat([{t:'กลับ',bk:1}]),{ent:x=>{if(x.bk)return masterMenu();const n=npcByName(x.nm);if(!n)return say('ไม่พบ');foInfo(n,foInfoList)}})}
 function foPv(o,n,ids,ns,L,now,dim,A0){try{let T=null,bd=1e9;L.forEach(u=>{const d=Math.hypot(u.x-o.x,u.y-o.y);if(d<bd){bd=d;T=u}});if(!T)return false;
  let pick=null;for(const id of ids){const k=SK[id];if(!k||k.heal||k.sp||k.buff)continue;if((o.cd[id]||0)>now)continue;if(!pick||(Number(k.m)||1)>(Number(SK[pick].m)||1))pick=id}
  o.ft={x:T.x,y:T.y,z:T.z,dead:false,hp:1,pv:1};o.fte=now+3000;if(!pick){o.fr=1.5;return true}
  const k=SK[pick],rg=Math.max(PVA172,Number(k.rng)||1.5);o.fr=Math.max(1.5,Math.min(rg,8)-1);if(bd>rg+.5)return true;
  o.cd[pick]=now+Math.max(2,k.cd*1.5)*1000;o.gc=now+1200+Math.random()*400;
  const mul=Math.min(.6,Math.max(.02,R[Math.min(ns,R.length-1)][0]*.6*dim/A0))*(window.__SWF?window.__SWF(n,'a'):1)*(window.__PFEQ?window.__PFEQ.mul(n,'a'):1),km=(Number(k.m)||1)*(Number(k.multi)||1),rv=mul*(.9+Math.random()*.2),dmgU=Math.max(1,Math.round(A0*km*rv)),dmgP=Math.max(1,Math.round(pw304Out(A0,km,ns)*rv)),dmg=T.t!=='p'?dmgP:dmgU;/* รอบ 304: เป้าที่เป็นตัวผู้เล่น (t ว่าง) ใช้ตัวคูณวิชาแบบบีบ สูตรเดียวกับเจ้าสำนัก รอบ 320: ศิษย์และผู้อาวุโสด้วย สัตว์อสูรใช้ค่าดิบเหมือนตีอสูร */
  const L2=[T];if(k.aoe){const ar=Number(k.aoe)||0;L.forEach(u=>{if(u!==T&&Math.hypot(u.x-o.x,u.y-o.y)<=ar)L2.push(u)})}/* รอบที่ 66: วิชากลุ่มของผู้ติดตามโดนทุกเป้าในวง (เดิมจำกัด 4) */
  let ok=0;L2.forEach(u=>{if(HOOK.unitSend&&HOOK.unitSend(u,u.t!=='p'?dmgP:dmgU,'f',o.fn))ok++});if(!ok)return true;FPV.n+=ok;
  const el=foEl(pick,k);fAct(o,el);/* รอบ 222 ส่วนที่ 10: เสียงวิชาของศิษย์และผู้อาวุโสเล่นที่ตัวเขาในเครื่องเจ้าเท่านั้น ไม่ส่งเป็นการกระทำของเจ้า (เดิมวิชาหมัดเข้าช่องเสียงดังไกล คนรอบตัวได้ยินดังตึ้มๆ จากตัวเจ้าทั้งที่ยืนอยู่นอกสงครามสำนัก) */
  FSF.msgs.push(o.fn+' ใช้ '+skNm(pick)+' ใส่'+HOOK.unitLbl(T)+' '+nShort(dmg,1)+(L2.length>1?' และอีก '+(L2.length-1):''));return true}catch(e){FPV.err++;return false}}
 /* รอบ 163: ศิษย์ที่ถูกตีอยู่ในเขตสู้ได้เสมอไหม คืนเขตและตำแหน่งของศิษย์ / ผลักศิษย์ที่อยู่ในเขตที่กำหนดกลับมาข้างกายเจ้าสำนัก (สงครามสำนักปิด) */
 HOOK.folFZ=(j,nm)=>{try{let o=FO.find(a=>a.fn===nm);if(!o&&Number.isInteger(j))o=FO[j];if(!o)return null;const n=npcByName(o.fn);if(!n||(n.dt&&n.dt>Date.now()))return null;const z=String(o.z||zid());return /^(mj[1-5]|bd_mr[1-5]_\d+|sw[1-4]|sr[1-6][abc])$/.test(z)&&Number.isFinite(o.x)&&Number.isFinite(o.y)?{z,x:o.x,y:o.y,n:o.fn}:null}catch(e){return null}};
 window.__FOLHIT=(j,nm,d,src,from,kt)=>{try{const p=S.ps;if(!p||!(d>0))return null;let o=FO.find(a=>a.fn===nm);if(!o&&Number.isInteger(j))o=FO[j];if(!o)return null;const n=npcByName(o.fn);if(!n)return null;
   /* รอบ 320: สูตรกลางเดียวกับผู้เล่น n.hp ยังเก็บหน่วยก่อนคูณ เลขที่อ่านคูณตัวคูณขั้นของเขา เหลือไม่ถึง 1 = ตาย */
   const mx=fMx(n),st=npcStep(n),u=hpU(st),dm=pw304Unit(d,from,'f'+(Number.isInteger(j)?j:0),{step:st,def:fDef(n)});if(!(dm>=1))return null;FPV.hit++;const v9=foTake(o,n,dm,src,kt);pw304RepV(100*n.hp/mx);if(!v9.dead)FSF.msgs.push(src+' โจมตี'+roleT(n)+' '+o.fn+' '+nShort(dm,1)+' เหลือ '+nShort(n.hp*u,1)+' จาก '+nShort(mx*u,1));return v9}catch(e){FPV.err++;return null}};
 /* หักเลือดศิษย์หรือผู้อาวุโสหนึ่งครั้ง ใช้ร่วมกันทั้งถูกผู้เล่นตีและถูกอสูรตี (รอบ 404) dm หน่วยเดียวกับเลือดที่อ่าน kt ข้อความเหตุการตายแบบเฉพาะ */
 const foTake=(o,n,dm,src,kt)=>{n.hp=hpCut(fHp(n),dm,hpU(npcStep(n)));n.ht=Date.now();
   if(n.hp>0){fAct(o,n.sx==='f'?'fhurt':'hurt');return{dead:false,n:o.fn}}
   FPV.die++;try{HOOK.sndAt&&HOOK.sndAt('die',o.x,o.y,30,.75)}catch(e){}fAct(o,n.sx==='f'?'fdie':'die');/* รอบ 222 ส่วนที่ 10: ศิษย์ตายไม่ส่งเสียงตายของเจ้าให้คนรอบตัว รอบ 230: ร้องตามเพศของผู้อาวุโสหรือศิษย์คนนั้น */
   n.hp=0;n.dt=Date.now()+FREV;n.f=0;delete n.cmd;foSync();try{mkPS()}catch(e){}try{save()}catch(e){}
   /* รอบ 230 (ผู้บงการแจ้ง 15:13 ตอนต่อสู้ ตัวละครหญิงยังเป็นเสียงผู้ชาย): ไม่เล่นเสียงตายของเจ้าตอนศิษย์ตายแล้ว เดิมเป็นเสียงตายตามเพศของเจ้า ศิษย์หญิงจึงได้เสียงผู้ชาย และดังทับเสียงร้องของศิษย์ เหลือเสียงร้องตอนตายที่ตัวศิษย์ตามเพศของเขา */say(roleT(n)+' '+o.fn+' ของเจ้าตายแล้ว '+(kt||('ถูก'+src+' ฆ่า'))+' ฟื้นในอีก 5 นาที',1);return{dead:true,n:o.fn}};
 setInterval(()=>{try{const p=S.ps;if(!p||!Array.isArray(p.npcs))return;const now=Date.now();let rv=[];
   p.npcs.forEach(n=>{if(!n||typeof n!=='object')return;if(n.dt!==undefined&&!(Number.isFinite(n.dt)&&n.dt>0))delete n.dt;if(n.dt>now+FREV+60000)n.dt=now+FREV;
    if(n.dt&&now>=n.dt){delete n.dt;n.hp=fMx(n);rv.push(n)}else if(!n.dt&&Number.isFinite(n.hp)&&n.hp<fMx(n)&&now-(n.ht||0)>8000)n.hp=Math.min(fMx(n),n.hp+Math.ceil(fMx(n)*.05))});
   if(rv.length){FPV.rev+=rv.length;try{mkPS()}catch(e){}try{save()}catch(e){}try{sfx('levelup')}catch(e){}say(rv.map(n=>roleT(n)+' '+n.n).join(' และ ')+' ฟื้นแล้ว'+hintS('sectrv','กด Shift U เรียกมาข้างกายได้',''),1)}}catch(e){FPV.err++}},2000);
 CHK.push(()=>{const o=[];if(FPV.err>20)o.push('ผู้ติดตามสู้ผู้เล่น: ผิดพลาด '+FPV.err+' ครั้ง');try{const p=S.ps;if(p&&Array.isArray(p.npcs))p.npcs.forEach(n=>{if(n&&n.dt>Date.now()&&n.f===1)o.push('ผู้ติดตาม '+n.n+' ตายอยู่แต่ยังเดินตาม');if(n&&n.dt>Date.now()&&FO.some(a=>a.fn===n.n))o.push('ผู้ติดตาม '+n.n+' ตายอยู่แต่ยังอยู่ข้างกาย')})}catch(e){}return o});
 /* รอบที่ 25: ผู้ติดตามรับคำสั่ง (n.cmd) เดินห่างเจ้าสำนักได้ ไปไหนก็ได้ ทำงานเอง คำสั่ง: roam เดินเล่นทั่วแผนที่ guard เฝ้าจุด go ไปยังสถานที่แล้วเฝ้าอยู่ตรงนั้น hunt ล่าอสูรเองในแผนที่ */
 const FCM={roam:'เดินเล่นอิสระทั่วแผนที่',guard:'เฝ้าจุด',go:'ไปยังสถานที่',hunt:'ล่าอสูรเองในแผนที่'};
 const fAct=(o,c)=>{try{if(window.__AUDFOL)window.__AUDFOL.act(c,o.x,o.y)}catch(e){}};
 function fMove(o,z,x,y){o.z=z;o.x=x;o.y=y;o.w.z=z;o.w.x=x;o.w.y=y;o.px=-1;o.py=-1;o.stuck=0}
 function buyCmd(o){const z=zid(),zo=zoneAt(S.x,S.y),nn=npcByName(o.fn);if(!nn||o.z!==z){mode='play';mn=null;return say(o.fn+' ไม่ได้อยู่แผนที่เดียวกับเจ้า เรียกกลับมาก่อน')}
  const shop=W.filter(w=>w.npc&&!w.fo&&w.z===z&&/ร้าน|หอ|โอสถ|ยา/.test(w.n)).sort((a,b)=>Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y))[0];if(!shop){mode='play';mn=null;return say('แผนที่นี้ไม่มีร้านค้า สั่งซื้อของได้ในหมู่บ้านหรือเมืองหลวง')}
  const mt=z==='c'?4:0,ids=Object.keys(I).filter(id=>(I[id].u==='hp'||I[id].u==='qi')&&I[id].p>0&&!I[id].mk&&itemTier(id)<=mt&&(LV[id]||0)<=S.step).sort((a,b)=>I[a].p-I[b].p);if(!ids.length){mode='play';mn=null;return say('ไม่มีโอสถที่ซื้อได้')}
  menu('ให้'+o.fn+'ไปซื้ออะไร',ids.map(id=>({t:shortN(id)+' ชิ้นละ '+priceFull(I[id].p),id})),{ent:y=>ask('ซื้อ'+shortN(y.id)+' กี่ชิ้น พิมพ์จำนวนเท่าไรก็ได้',v=>{const q=Math.floor(numIn(v));mode='play';mn=null;if(!(q>=1&&q<=1e9))return say('ยกเลิก');const cost=I[y.id].p*q*100;if(S.gold<cost)return say('หินวิญญาณของเจ้าไม่พอ ต้องใช้ '+priceFull(I[y.id].p*q));
   setCmd([o],{m:'go',x:shop.x,y:shop.y,z,pl:shop.n.replace(/ \(.*$/,'').slice(0,40),buy:{id:y.id,q}},'จะไปซื้อ'+shortN(y.id)+' '+q+' ชิ้นที่ '+shop.n.replace(/ \(.*$/,'')+' แล้วกลับมาหาท่าน')},{num:1})})}
 function foBuy(o,c){const b=c.buy,nn=npcByName(o.fn);c.buy=null;if(nn)delete nn.cmd;o.cmd=null;o.mode='slot';o.mt=0;try{if(!b||!I[b.id])return;const cost=I[b.id].p*b.q*100;if(S.gold<cost){say(roleT(nn)+' '+o.fn+' ซื้อ'+shortN(b.id)+'ไม่ได้ หินวิญญาณไม่พอ กำลังกลับมา');return}
   mny('shop,'+b.id+','+b.q,()=>{S.gold-=cost;add(b.id,b.q)});fAct(o,'coin');try{HOOK.snd18&&HOOK.snd18('coins',.5)}catch(e){}try{save()}catch(e){}say(roleT(nn)+' '+o.fn+' ซื้อ'+shortN(b.id)+' '+b.q+' ชิ้นแล้ว จ่าย '+priceFull(I[b.id].p*b.q)+' ของเข้ากระเป๋าเจ้าแล้ว')}catch(e){FSF.err++}}
 function freeTick(o,k,now,mz){const c=o.cmd;if(!c||now<o.mt)return;if(c.buy&&c.arr)return foBuy(o,c);
  if(now-(c.st||0)>5000){c.st=now;c.px=o.x;c.py=o.y;c.pz=o.z}
  if(c.m==='go'&&!c.arr&&o.z!==c.z){const t=near(c.z,c.x,c.y,1,6,o);fAct(o,'tpo');if(t){fMove(o,c.z,t[0],t[1]);fAct(o,'tpin')}else{c.m='guard';c.x=o.x;c.y=o.y;c.z=o.z}o.mt=now+600;return}
  let tx,ty;
  /* รอบ 404: อสูรตีคนที่ออกล่าได้แล้ว (กฎเหล็กข้อ 66) คนที่ล่าเองเลือดต่ำกว่า 35% จึงถอยไปพักจนถึง 80% แล้วล่าต่อ ไม่อย่างนั้นตายภายในนาทีครึ่งทุกครั้ง (วัดแล้วสามขั้นพลัง) */
  if(c.m==='hunt'){const nn=npcByName(o.fn),hr=nn?fHp(nn)/fMx(nn):1;if(hr<.35&&!o.rest){o.rest=now;FPV.rest=(FPV.rest|0)+1;o.skip=o.ht;o.skipT=now+20000;o.ht=null;const t=near(o.z,o.x,o.y,14,26,o);if(t){fAct(o,'tpo');fMove(o,o.z,t[0],t[1]);fAct(o,'tpin')}}
   if(o.rest){if(hr>=.8||now-o.rest>60000)o.rest=0;else{o.mt=now+400;return}}}
  if(c.m==='hunt'){let tg=o.ht&&!o.ht.dead&&o.ht.z===o.z?o.ht:null;if(!tg){let bd=1e9;MS.forEach(m=>{if(m.dead||!(m.hp>0)||m.z!==o.z||!MD[m.k]||(o.skip===m&&now<(o.skipT||0)))return;const d=Math.hypot(m.x-o.x,m.y-o.y);if(d<bd){bd=d;tg=m}});o.ht=tg}
   if(tg){const d=Math.hypot(tg.x-o.x,tg.y-o.y);if(d<=(o.fr||1.5)){o.mt=now+200;return}tx=tg.x;ty=tg.y}}
  if(c.m==='go'&&!c.arr){tx=c.x;ty=c.y;if(Math.hypot(tx-o.x,ty-o.y)<=2.2){c.arr=1;c.ax=o.x;c.ay=o.y;o.fwt=now+2500;fAct(o,'door')}}
  if(tx===undefined){const ax=c.m==='guard'?c.x:c.arr?c.ax:o.x,ay=c.m==='guard'?c.y:c.arr?c.ay:o.y,R=c.m==='guard'||c.arr?4:25;
   if(o.fm!=='fw'||now>o.wexp||(o.x===o.wx&&o.y===o.wy)){if(o.fm==='fw'){o.fm='fi';o.fwt=now+2000+Math.random()*5000}if(now<o.fwt){o.mt=now+300;return}
    for(let a=0;a<8;a++){const wx=Math.round(ax+(Math.random()*2-1)*R),wy=Math.round(ay+(Math.random()*2-1)*R);if(free(wx,wy,o.z,o)){o.fm='fw';o.wx=wx;o.wy=wy;o.wexp=now+20000;break}}if(o.fm!=='fw'){o.mt=now+800;return}}
   tx=o.wx;ty=o.wy}
  const ok=foStep(o,tx,ty);o.mt=now+230+Math.random()*60;if(ok)o.stuck=0;else{o.stuck++;if(o.stuck>10){if(c.m==='hunt'&&o.ht){const t2=near(o.z,o.ht.x,o.ht.y,1,3,o);if(t2){fAct(o,'tpo');fMove(o,o.z,t2[0],t2[1])}else{o.skip=o.ht;o.skipT=now+20000;o.ht=null}}if(c.m==='go'&&!c.arr){c.arr=1;c.ax=o.x;c.ay=o.y}o.fm='fi';o.fwt=now+1500;o.stuck=0}}}
 function huntFight(){try{const p=S.ps,now=Date.now();if(!p||!FO.length||TB.on||!(S.hp>0))return;const mz=zid(),A0=Math.max(1,atk());
  FO.forEach(o=>{const c=o.cmd;if(!c||c.m!=='hunt')return;const zo=Z.find(q=>q.id===o.z);if(!zo||zo.safe)return;const n=npcByName(o.fn);if(!n||n.m)return;o.cd=o.cd||{};if(now<(o.gc||0))return;
   const tg=o.ht;if(!tg||tg.dead||tg.z!==o.z)return;const ids=skUse(n)||[];const ns=npcStep(n);let pick=null;
   for(const id of ids){const k=SK[id];if(!k||k.heal||k.sp||(o.cd[id]||0)>now)continue;if(!pick||(Number(k.m)||1)>(Number(SK[pick].m)||1))pick=id}if(!pick){if(ids.some(id=>SK[id]&&!SK[id].heal&&!SK[id].sp)||(o.cd.__b||0)>now){o.fr=1.5;return}pick='__b'}
   const BAS=pick==='__b',k=BAS?{n:'หมัดปราณ',m:1,rng:1.5,cd:2}:SK[pick],rg=Math.max(1.5,Number(k.rng)||1.5),d=Math.hypot(tg.x-o.x,tg.y-o.y);o.fr=Math.max(1.5,Math.min(rg,8)-1);if(d>rg+.5)return;
   o.cd[pick]=now+Math.max(2,k.cd*1.5)*1000;o.gc=now+1300+Math.random()*400;const mul=Math.min(.6,Math.max(.02,R[Math.min(ns,R.length-1)][0]*.6/(1+.12*(FO.length-1))/A0))*(window.__SWF?window.__SWF(n,'a'):1)*(window.__PFEQ?window.__PFEQ.mul(n,'a'):1);
   const dmg=hitMon(tg,k,mul);if(!(dmg>0))return;tg.foT=now;fAct(o,BAS?'kfist':foEl(pick,k));if(tg.hp<=0){const mn0=MD[tg.k].n;ukill(tg);o.ht=null;o.kc=(o.kc||0)+1;if(o.z===mz||o.kc%5===0)say(roleT(n)+' '+o.fn+' ปราบ'+mn0+'ได้ด้วย'+(BAS?'หมัดปราณ':skNm(pick))+(o.z===mz?'':' (ล่ามาแล้ว '+o.kc+' ตัว)'))}})}catch(e){FSF.err++}}
 setInterval(huntFight,500);
 function cmdTxt(o){const c=o&&o.cmd;if(!c||!c.m)return 'ติดตามเจ้าสำนัก';const zn0=(Z.find(q=>q.id===(c.z||o.z))||{n:''}).n;return c.m==='go'?(c.arr?'เฝ้าอยู่ที่ ':'กำลังเดินไป ')+c.pl:c.m==='guard'?'เฝ้าจุดใน'+zn0:c.m==='hunt'?'ล่าอสูรใน'+zn0:'เดินเล่นทั่ว'+zn0}
 function setCmd(L,cm,msg){const p=S.ps;if(!p||!L||!L.length)return;if(cm&&p.hold)p.hold=0;L.forEach(o=>{const nn=npcByName(o.fn);if(!nn)return;if(cm){const c=Object.assign({},cm);if(c.m==='guard'){c.x=o.x;c.y=o.y;c.z=o.z}if(c.m==='roam')c.z=o.z;nn.cmd=c;o.cmd=c}else{delete nn.cmd;o.cmd=null;o.mode='slot'}o.mt=0;o.fwt=0;o.fm='';o.ht=null});
  try{save()}catch(e){}try{HOOK.snd18&&HOOK.snd18('talk',.5)}catch(e){}const o=L[0],nn=o&&npcByName(o.fn);if(msg)say((L.length>1?'ผู้ติดตามทั้ง '+L.length+' คน':roleT(nn)+' '+o.fn)+' ตอบว่า รับคำสั่งท่านเจ้าสำนัก '+msg)}/* รอบ 163: ระบบรอบ 75 เรียกกลับโดยไม่มีข้อความ เดิมพูดว่า รับคำสั่ง undefined ตอนนี้ไม่พูด (ระบบที่เรียกบอกเอง) */
 function cmdMenu(L){const z=zid(),zo=zoneAt(S.x,S.y),who=L.length>1?'ผู้ติดตามทุกคน':L[0].fn;
  const busy=L.some(o=>o&&o.cmd&&o.cmd.m);menu('สั่งงาน'+who+(busy?' ตอนนี้ '+cmdTxt(L.find(o=>o&&o.cmd&&o.cmd.m)):''),[...(busy?[{t:'เลิกงาน กลับมาข้างกายเจ้า',a:'fol'}]:[]),{t:'เดินเล่นอิสระทั่วแผนที่นี้ ไปไหนก็ได้',a:'roam'},{t:'เฝ้าจุดที่ยืนอยู่ตอนนี้',a:'guard'},{t:'ไปเฝ้าจุดที่เจ้ายืนอยู่',a:'here'},{t:'ไปยังสถานที่ในแผนที่นี้ แล้วเฝ้าอยู่ตรงนั้น',a:'place'},{t:'ล่าอสูรเองในแผนที่นี้',a:'hunt'},{t:'ไปแผนที่อื่น เลือกแผนที่ สถานที่ และงานที่จะทำที่นั่น (วาร์ปไปเอง)',a:'far'},{t:'ไปซื้อโอสถที่ร้านในแผนที่นี้มาให้ จ่ายจากหินวิญญาณของเจ้า',a:'buy'}],{ent:x=>{if(x.a==='far'&&window.__FOFAR)return window.__FOFAR(L);if(x.a==='buy')return buyCmd(L[0]);
   if(x.a==='place'){const P=mapPlaces(zo).filter(w=>!w.shd&&!w.shf&&!w.fo);if(!P.length){mode='play';mn=null;return say('แผนที่นี้ไม่มีสถานที่ให้ไป')}return menu('ส่ง'+who+'ไปที่ไหน',P.map(w=>({t:w.n.replace(/ \(.*$/,''),w})),{ent:y=>{mode='play';mn=null;setCmd(L,{m:'go',x:y.w.x,y:y.w.y,z:y.w.z,pl:y.w.n.replace(/ \(.*$/,'').slice(0,40)},'จะเดินไปที่ '+y.w.n.replace(/ \(.*$/,'')+' แล้วเฝ้าอยู่ตรงนั้น')}})}
   mode='play';mn=null;if(x.a==='fol')return setCmd(L,null,'จะกลับมาติดตามท่าน');if(x.a==='roam')return setCmd(L,{m:'roam'},'จะเดินเล่นไปทั่วแผนที่นี้ ผู้เล่นอื่นเห็นข้าได้');if(x.a==='guard')return setCmd(L,{m:'guard'},'จะเฝ้าจุดนี้');
   if(x.a==='here')return setCmd(L,{m:'go',x:S.x,y:S.y,z,pl:'จุดที่เจ้าสำนักสั่ง'},'จะไปเฝ้าจุดที่ท่านยืนอยู่');if(x.a==='hunt'){if(zo&&zo.safe)return say('แผนที่นี้เป็นเขตปลอดภัย ไม่มีอสูรให้ล่า');return setCmd(L,{m:'hunt',z},'จะล่าอสูรในแผนที่นี้ต่อไปเรื่อยๆ แม้ท่านไปแผนที่อื่น จนกว่าท่านจะสั่งใหม่')}}})}
 window.__FOCMD={menu:cmdMenu,txt:cmdTxt,set:setCmd,tick:freeTick,FO:()=>FO};
 setInterval(foFight,450);
 /* รอบ 404 กฎเหล็กข้อ 66: อสูรทุกชนิดตีศิษย์และผู้อาวุโสได้จนตาย เดิมมีแต่ผู้เล่นอื่นที่ตีได้ ตายแล้วฟื้นใน 5 นาทีเหมือนถูกผู้เล่นฆ่า ความเสียหายคิดที่ HOOK.unitDm */
 const foMonHit=(m,o)=>{const n=npcByName(o.fn);if(!n||(n.dt&&n.dt>Date.now())||!MD[m.k])return;const st=npcStep(n),dm=HOOK.unitDm(m,st,fDef(n));try{const mv=window.__AUDIO&&window.__AUDIO.mvPlay,q=mv&&HOOK.spAt?HOOK.spAt(m.x,m.y,40):null;if(q)mv(m,'atk',q)}catch(e){}FPV.mh=(FPV.mh|0)+1;const nm=String(MD[m.k].n).replace(/ \(.*$/,''),v=foTake(o,n,dm,nm);if(!v.dead&&o.z===zid())FSF.hm=roleT(n)+' '+o.fn+' โดน'+nm+'ตี '+nShort(dm,1)+' เหลือ '+nShort(n.hp*hpU(st),1)};
 (HOOK.monU=HOOK.monU||[]).push(m=>{const now=Date.now();if(!FO.length||!(m.tw||now-(m.foT||0)<8000))return[];return FO.filter(o=>o.z===m.z).filter(o=>{const n=npcByName(o.fn);return n&&!(n.dt&&n.dt>now)}).map(o=>({x:o.x,y:o.y,hit:q=>foMonHit(q,o)}))});
 /* อสูรที่ศิษย์ตีอยู่แต่ยังไม่ถึงตัวเจ้า หันไปตีศิษย์ที่อยู่ติดมัน จังหวะเดียวกับที่มันตีเจ้า ศิษย์ที่ยืนตีไกลหรือออกล่าเองก็โดน อสูรที่ไม่ได้ไล่เจ้าเดินเข้าหาเขา */
 setInterval(()=>{try{const now=Date.now();if(FSF.hm&&now-(FSF.ht||0)>=3000){FSF.ht=now;const t=FSF.hm;FSF.hm='';say(t)}if(!FO.length||window.__HALTED)return;MS.forEach(m=>{if(m.dead||!(m.hp>0)||!m.foT||now-m.foT>8000||!MD[m.k]||m.stun>now)return;if(m.z===zid()&&S.hp>0&&Math.hypot(m.x-S.x,m.y-S.y)<=1.6)return;const o=FO.find(a=>a.z===m.z&&Math.hypot(a.x-m.x,a.y-m.y)<=2.5);if(!o){const q=FO.find(a=>a.z===m.z&&(a.ht===m||a.ft===m)&&Math.hypot(a.x-m.x,a.y-m.y)<=12);if(q)HOOK.monStep(m,q.x,q.y);return}if(now-(m.fat||0)<(MD[m.k].aspd||2000))return;m.fat=now;foMonHit(m,o)})}catch(e){FPV.err++}},450);
 setInterval(foTick,120);setInterval(()=>{try{foSync();foSkills()}catch(e){}},500);
 /* ----- เมนูเจ้าสำนัก (Shift U) และเมนูผู้ติดตาม ----- */
 const stanceT=['ยืนใกล้ตัวเจ้า','เดินตามหลังเป็นแถว','เดินเล่นรอบๆ ห่างได้'];
 const sectHere=()=>{const p=S.ps,z=Z.find(a=>a.id===p.z);const dx=p.x-S.x,dy=p.y-S.y;return 'สำนัก '+p.name+' ตั้งอยู่ที่ '+(z?z.n:p.z)+' พิกัด '+locTxt(p.x,p.y,1)+(zid()===p.z?' ห่างจากเจ้า '+Math.round(Math.hypot(dx,dy))+' ก้าว อยู่ทาง'+DIRT(dx,dy):'')};
 function masterMenu(){const p=S.ps;if(!p||!validPS(p))return false;normPS(p);const cap=FOLCAP(p.lv),nf=p.npcs.filter(n=>n.f).length;
  const it=[{t:'สถานะสำนัก '+p.name+' ระดับ '+p.lv+' ผู้ติดตามตอนนี้ '+nf+' คน เลือกกี่คนก็ได้ ท่าทีผู้ติดตาม '+stanceT[p.fs]+' การใช้ทักษะ '+(p.fk?'เปิด':'ปิด')+' การออกรบ '+(p.fb?'เปิด':'ปิด'),i:1},
   {t:'เลือกผู้ติดตาม ใครออกมากับเจ้า ใครอยู่สำนัก เลือกกี่คนก็ได้',a:'fol'},{t:'ดูข้อมูลผู้อาวุโสและศิษย์ เลือด โจมตี ป้องกัน พลังรวม ทีละคน',a:'finfo'},{t:'เพศของผู้อาวุโสและศิษย์ เสียงร้องตอนต่อสู้ตามเพศ',a:'fsx'},{t:'เลือกทักษะที่ผู้ติดตามแต่ละคนจะใช้เอง',a:'sk'},{t:'ชุดร้านหยกของผู้อาวุโสและศิษย์ มอบชุดที่เจ้าไม่ใช้ให้สวม แข็งแกร่งขึ้น',a:'feq'},{t:'ผู้ติดตามออกรบช่วยเจ้า: '+(p.fb?'เปิด':'ปิด')+' (กดเพื่อสลับ)',a:'fb'},{t:'ท่าทีผู้ติดตาม: '+stanceT[p.fs]+' (กดเพื่อเปลี่ยน)',a:'st'},{t:'ผู้ติดตามใช้ทักษะทั้งหมด (ต่อสู้ รักษา ส่งปราณ เตือนภัย): '+(p.fk?'เปิด':'ปิด')+' (กดเพื่อสลับ)',a:'fk'},
   {t:'เรียกทั้งหมดมาข้างกาย',a:'call'},{t:'ส่งผู้ติดตามทุกคนกลับสำนัก',a:'home'},
   {t:'ผู้ติดตามออกรบ: เห็นอสูรใกล้เจ้าแล้วเข้าไปโจมตีด้วยทักษะที่เจ้าเลือก (ไม่เลือกก็ใช้ชุดอัตโนมัติ) ความแรงตามระดับพลังของเขา ยิ่งมีหลายคนยิ่งแรงต่อคนลดลงเล็กน้อย ได้ค่าประสบการณ์และของตกเป็นของเจ้า ผู้ติดตามไม่บาดเจ็บ ไม่โจมตีบอสที่เจ้ายังไม่ได้ยั่ว วิชารักษาของผู้อาวุโสช่วยเมื่อเลือดต่ำกว่า 55 เปอร์เซ็นต์ ผู้อาวุโสส่งปราณเมื่อปราณต่ำกว่า 30 เปอร์เซ็นต์ ศิษย์เตือนอสูรและบอส ม่านป้องกันให้ผู้ติดตามใช้ไม่ได้',i:1},
   {t:sectHere(),i:1},{t:'สิ่งที่ทำได้ในสำนัก: คลังสำนัก เตาหลอมและโต๊ะปรุงยา แปลงสมุนไพร สระปราณ (ระดับ 2) ลานประลองยุทธ์ หอภารกิจ (ระดับ 3) ห้องโถงนั่งสมาธิ และกระดานสำนัก',i:1},
   {t:'เมนูสำนักอื่นๆ (เข้าร่วม ภารกิจ ฯลฯ)',a:'oth'},{t:'ปิด',a:'cl'}];
  menu('สำนัก '+p.name+' ของเจ้า',it,{ent:x=>{const q=S.ps;if(!q)return closeM();if(x.i)return say(x.t);
   if(x.a==='fol')return folMenu(0);if(x.a==='finfo')return foInfoList();if(x.a==='fsx')return window.__SXL?window.__SXL(0):say('ระบบเพศของผู้อาวุโสและศิษย์ยังไม่พร้อม');if(x.a==='sk')return skPick();if(x.a==='feq')return window.__PFEQ?window.__PFEQ.menu():say('ระบบชุดร้านหยกยังไม่พร้อม');if(x.a==='fb'){q.fb=q.fb?0:1;sfx('toggle');try{save()}catch(e){}say('ผู้ติดตามออกรบ '+(q.fb?'เปิด':'ปิด'));return masterMenu()}if(x.a==='st'){q.fs=(q.fs+1)%3;sfx('toggle');try{save()}catch(e){}say('ท่าทีผู้ติดตาม '+stanceT[q.fs]);return masterMenu()}
   if(x.a==='fk'){q.fk=q.fk?0:1;sfx('toggle');try{save()}catch(e){}say('ผู้ติดตามช่วยด้วยทักษะ '+(q.fk?'เปิด':'ปิด'));return masterMenu()}
   if(x.a==='call'){const nw=Date.now();let wd=0;(Array.isArray(q.npcs)?q.npcs:[]).forEach(nn=>{if(!nn||!nn.n)return;if(nn.dt&&nn.dt>nw){wd++;return}nn.f=1});/* รอบที่ 68: เรียกทั้งหมด ผู้อาวุโสและศิษย์ทุกคนมาหา ไม่ว่าอยู่ในสำนักหรือที่ไหน (คนบาดเจ็บสาหัสต้องรอฟื้นก่อน) */foSync();let n=0;FO.forEach(o=>{const nn=npcByName(o.fn);if(nn)delete nn.cmd;o.cmd=null;o.mode='slot';o.ht=null;o.ft=null;o.fm='';o.mt=0;if(foTp(o,'tpin'))n++});q.hold=1;q.fs=0;try{save()}catch(e){}say((n?'เรียกผู้อาวุโสและศิษย์ '+n+' คนมาข้างกายแล้ว':'ไม่มีผู้อาวุโสหรือศิษย์ให้เรียก')+(wd?' ยังบาดเจ็บสาหัส '+wd+' คน':''));return}
   if(x.a==='home'){q.npcs.forEach(n=>{n.f=0});foSync();mkPS();try{save()}catch(e){}sfx('open');say('ส่งผู้ติดตามทุกคนกลับสำนักแล้ว');return masterMenu()}
   if(x.a==='oth'){closeM();FS.skip=1;try{A.sect15()}finally{FS.skip=0}return}closeM()}});return true}
 function folMenu(sel){const p=S.ps;if(!p||!validPS(p))return;normPS(p);const cap=FOLCAP(p.lv),now=Date.now(),L=p.npcs.map((n,i)=>({n,i})).filter(a=>a.n.n);
  if(!L.length)return say('ยังไม่มี NPC ที่ตั้งชื่อ ไปตั้งชื่อที่กระดานสำนักก่อน');
  const it=L.map(a=>{const n=a.n,st=a.n.m?(n.mo===2?'พักฟื้นบาดเจ็บ':'ออกทำภารกิจ ไม่ว่าง'):n.f?'ตามเจ้าอยู่':'อยู่ในสำนัก';return{t:roleT(n)+' '+n.n+' ระดับ '+realmName(npcStep(n))+' สถานะ '+st+(n.m?'':(n.f?' กดเพื่อส่งกลับสำนัก':' กดเพื่อเรียกมาข้างกาย')),nm:n.n}});
  it.push({t:'กลับ',back:1});
  menu('เลือกผู้ติดตาม ตามอยู่ '+p.npcs.filter(n=>n.f).length+' คน',it,{ent:x=>{if(x.back)return masterMenu();const q=S.ps;if(!q)return closeM();normPS(q);const n=q.npcs.find(a=>a.n===x.nm);if(!n)return say('ไม่พบ NPC');
   if(n.m)return say(n.n+' ไม่ว่าง');if(!n.f&&n.dt>Date.now())return say(roleT(n)+' '+n.n+' ยังบาดเจ็บสาหัส ฟื้นในอีก '+fmtMs(n.dt-Date.now()));let idx=mn?mn.i:0;
   if(n.f){n.f=0;foSync();mkPS();try{save()}catch(e){}sfx('open');say(roleT(n)+' '+n.n+' กลับสำนักแล้ว')}
   else{if(q.npcs.filter(a=>a.f).length>=FOLCAP(q.lv))return say('ผู้ติดตามเต็มแล้ว สำนักระดับ '+q.lv+' ตามได้ '+FOLCAP(q.lv)+' คน');
    if(airM())return say('ลงมายืนบนพื้นก่อนจึงเรียกผู้ติดตามได้');
    n.f=1;mkPS();foSync();try{save()}catch(e){}sfx('tp_in');say(roleT(n)+' '+n.n+' มาอยู่ข้างกายเจ้าแล้ว')}
   folMenu(idx)}});if(mn&&sel>0)mn.i=Math.min(sel,it.length-1)}

 function skPick(){const p=S.ps;if(!p||!validPS(p))return;const L=p.npcs.filter(n=>n.n);if(!L.length)return say('ยังไม่มี NPC ที่ตั้งชื่อ');
  menu('เลือกคนที่จะกำหนดทักษะ',L.map(n=>({t:roleT(n)+' '+n.n+' ระดับ '+realmName(npcStep(n))+(n.sd?' ห้ามใช้ทักษะ':n.sk.length?' ทักษะที่เลือก '+skUse(n).length+' อย่าง':' ชุดอัตโนมัติ '+skUse(n).length+' อย่าง'),nm:n.n})).concat([{t:'กลับ',back:1}]),{ent:x=>{if(x.back)return masterMenu();skMenu(x.nm)}})}
 function skMenu(nm,sel){const p=S.ps,n=npcByName(nm);if(!p||!n)return say('ไม่พบ NPC');normPS(p);const st=npcStep(n),av=skAvail(st),cur=skUse(n),auto=!(n.sk&&n.sk.length);
  const it=av.map(id=>{const k=SK[id];let inf='';try{inf=skInfo(id)}catch(e){}return{t:skNm(id)+' '+(cur.includes(id)?'ใช้อยู่':'ไม่ใช้')+(k.heal?' วิชารักษา ฟื้น '+Math.round(k.heal*100)+' เปอร์เซ็นต์':' โจมตี '+(Number(k.m)||1)+' เท่า ระยะ '+(Number(k.rng)||1.5)+(k.aoe?' โจมตีกลุ่ม':''))+(k.heal||k.buff||k.sp?' ผู้ติดตามใช้ซ้ำได้ทุก '+Math.max(15,k.cd*1.5)+' วินาที':' ผู้ติดตามใช้ซ้ำได้ทุก '+Math.max(2,k.cd*1.5)+' วินาที')+(inf?' — '+String(inf).slice(0,80):'')+' กดเพื่อสลับ',id}});
  it.unshift({t:roleT(n)+' '+n.n+' ระดับ '+realmName(st)+' ใช้ได้ '+av.length+' อย่าง ตอนนี้ '+(n.sd?'ห้ามใช้ทักษะ':auto?'ชุดอัตโนมัติ':'ชุดที่เลือกเอง')+' เลือกกี่อย่างก็ได้ (ม่านป้องกันให้ผู้ติดตามใช้ไม่ได้)',i:1},{t:'ใช้ชุดอัตโนมัติ (อาวุโสใช้วิชารักษาหนึ่งอย่างกับวิชาโจมตีแรงสุดสามอย่าง ศิษย์ใช้วิชาโจมตีแรงสุดสามอย่าง)',auto:1},{t:n.sd?'อนุญาตให้ใช้ทักษะอีกครั้ง':'ห้ามคนนี้ใช้ทักษะ',sd:1});
  it.push({t:'กลับ',back:1});
  menu('ทักษะของ '+n.n,it,{ent:x=>{if(x.i)return say(x.t);if(x.back)return skPick();const q=S.ps,b=q&&npcByName(nm);if(!b)return closeM();normPS(q);let idx=mn?mn.i:0;
   if(x.auto){b.sk=[];sfx('toggle');say('ใช้ชุดอัตโนมัติ')}
   else if(x.sd){b.sd=b.sd?0:1;sfx('toggle');say(b.sd?b.n+' ห้ามใช้ทักษะ':b.n+' ใช้ทักษะได้')}
   else if(x.id){let L=(b.sk&&b.sk.length)?b.sk.slice():skUse(b).slice();if(L.includes(x.id))L=L.filter(a=>a!==x.id);else L.push(x.id);b.sk=L;if(!L.length){b.sd=1}else b.sd=0;sfx('toggle');say(skNm(x.id)+(L.includes(x.id)?' ใช้':' เลิกใช้')+(L.length?'':' (ไม่มีทักษะเหลือ จึงห้ามใช้ทักษะ)'))}
   try{save()}catch(e){}skMenu(nm,idx)}});if(mn&&sel>0)mn.i=Math.min(sel,it.length-1)}
 NPC7.psfol=n=>{const o=FO.find(a=>a.w===n),p=S.ps,a=o&&npcByName(o.fn);if(!a||!p)return say('ผู้ติดตามคนนี้ไม่มีข้อมูล');const st=npcStep(a),sk=npcSkills(st);
  const L=a.r==='e'?['ท่านเจ้าสำนัก ข้าคอยดูแลอยู่ข้างกายท่าน','ระวังตัวด้วย ข้ารักษาแผลให้ท่านได้','ทางนี้ปลอดภัยดี ท่านไปต่อได้']:['ศิษย์พร้อมตามท่านเจ้าสำนักทุกที่','ศิษย์จะคอยเฝ้าระวังอสูรให้','ท่านเจ้าสำนัก มีอะไรให้ศิษย์ช่วยบอกได้เลย'];
  menu(roleT(a)+' '+a.n+' แห่งสำนัก'+p.name,[{t:'ระดับพลัง '+realmName(st)+' ต่ำกว่าเจ้าสำนัก วิชา '+(sk.length?sk.join(', '):'ยังไม่มี'),i:1},{t:L[Math.floor(Math.random()*L.length)],i:1},{t:'เลือกทักษะของ '+a.n,sk:1},{t:'สั่งงาน '+a.n+(o&&o.cmd&&o.cmd.m?' (ตอนนี้ '+cmdTxt(o)+')':''),cmd:1},{t:'ส่งกลับสำนัก',home:1},{t:'ปิด',cl:1}],{ent:x=>{if(x.i)return say(x.t);const q=S.ps;if(!q)return closeM();
   if(x.sk){return skMenu(o.fn)}if(x.cmd)return cmdMenu([o]);if(x.cmdall)return cmdMenu(FO.slice());
   if(x.st){q.fs=(q.fs+1)%3;sfx('toggle');say('ท่าทีผู้ติดตาม '+stanceT[q.fs]);return}
   if(x.home){const b=npcByName(o.fn);if(b)b.f=0;foSync();mkPS();try{save()}catch(e){}sfx('open');say(o.fn+' กลับสำนักแล้ว')}closeM()}})};
 /* ----- สิ่งให้ทำในสำนัก ----- */
 const lockMsg=l=>S.ps&&S.ps.lv<l?'ใช้ได้เมื่อสำนักอยู่ระดับ '+l+' ขึ้นไป (ตอนนี้ระดับ '+S.ps.lv+') ไปอัปเกรดที่กระดานสำนัก':'';
 const eqLock=(id,q)=>(S.wpn===id||S.arm===id)&&cnt(id)-q<1;
 const stoCap=p=>20+10*p.lv;
 function stoMenu(){const p=S.ps;if(!p||!validPS(p))return;normPS(p);const c=p.fc;menu('คลังสำนัก '+p.name+' ใช้ '+c.sto.length+' ช่อง จาก '+stoCap(p),[{t:'ฝากของเข้าคลัง',a:1},{t:'เบิกของออกจากคลัง ('+c.sto.length+' ชนิด)',a:2},{t:'ปิด',a:0}],{ent:x=>{if(x.a)return stoPick(x.a);closeM()}})}
 function stoPick(d){const p=S.ps;if(!p)return;const c=p.fc;const L=(d===1?S.inv.map(a=>({id:a.id,q:a.q})):c.sto).filter(s=>I[s.id]&&s.q>0);
  if(!L.length)return say(d===1?'กระเป๋าไม่มีของให้ฝาก':'คลังว่างเปล่า');
  menu(d===1?'เลือกของที่จะฝาก':'เลือกของที่จะเบิก',L.map(s=>({t:I[s.id].n+' x'+s.q,id:s.id,q:s.q})).concat([{t:'กลับ',back:1}]),{ent:x=>{if(x.back)return stoMenu();closeM();
   ask((d===1?'ฝาก ':'เบิก ')+I[x.id].n+' มี '+x.q+' ชิ้น พิมพ์จำนวน หรือเว้นว่างเพื่อทั้งหมด แล้วกด Enter',v=>stoMove(d,x.id,v),{num:1,ok:'ตกลง'})}})}
 function stoMove(d,id,v){const p=S.ps;if(!p||!validPS(p))return say('ไม่มีสำนัก');normPS(p);const c=p.fc;if(!I[id])return say('ของนี้ไม่รู้จัก');
  const s0=c.sto.find(a=>a.id===id),have=d===1?cnt(id):(s0?s0.q:0);if(have<1)return say('ไม่มีของนี้แล้ว');
  v=String(v==null?'':v).trim();let q=v===''?have:Math.floor(Number(v));if(!(q>=1))return say('จำนวนไม่ถูกต้อง');q=Math.min(q,have);
  if(d===1){if(eqLock(id,q))return say('ของชิ้นนี้ใส่ไว้ที่ตัว ถอดก่อนจึงฝากได้');if(!s0&&c.sto.length>=stoCap(p))return say('คลังเต็ม อัปเกรดสำนักเพื่อเพิ่มช่อง');
   q=Math.min(q,9999-(s0?s0.q:0));if(q<1)return say('ช่องนี้เต็ม 9999 ชิ้นแล้ว');const r=remN(id,q,'psto,in,'+id);if(r<1)return say('ฝากไม่สำเร็จ');
   if(s0)s0.q+=r;else c.sto.push({id,q:r});sfx('stow');try{save()}catch(e){}say('ฝาก '+I[id].n+' '+r+' ชิ้นเข้าคลังแล้ว')}
  else{add(id,q,'psto,out,'+id);s0.q-=q;if(s0.q<=0)c.sto.splice(c.sto.indexOf(s0),1);sfx('stow');try{save()}catch(e){}say('เบิก '+I[id].n+' '+q+' ชิ้นแล้ว')}}
 NPC7.psstore=()=>stoMenu();
 NPC7.psfurn=n=>{if(!S.ps)return;RECIPES.psfurn=RECIPES.herb.concat(RECIPES.smith);craftMenu('psfurn',n)};
 const growMs=id=>HERBR.includes(id)?GROW[1]:GROW[0],yieldN=(id,lv)=>HERBR.includes(id)?2+Math.floor(lv/2):4+lv;
 function herbMenu(){const p=S.ps;if(!p||!validPS(p))return;normPS(p);const now=Date.now(),h=p.fc.hb;
  const it=h.map((s,i)=>({t:'แปลงที่ '+(i+1)+' '+(!s?'ว่าง':((I[s.id]?I[s.id].n:s.id)+(s.t<=now?' สุกแล้ว พร้อมเก็บ':' กำลังเติบโต อีก '+fmtMs(s.t-now)))),i:1}));
  it.push({t:'เก็บเกี่ยวแปลงที่สุกแล้ว ('+h.filter(s=>s&&s.t<=now).length+' แปลง)',hv:1},{t:'ปลูกสมุนไพรในแปลงว่าง ('+h.filter(s=>!s).length+' แปลง) ใช้สมุนไพรในกระเป๋า 1 ต้นต่อ 1 แปลง',pl:1},{t:'ปิด',cl:1});
  menu('แปลงสมุนไพรสำนัก '+p.name+' '+h.length+' แปลง',it,{ent:x=>{if(x.i)return say(x.t);if(x.cl)return closeM();if(x.hv)return herbHarvest();herbPlant()}})}
 function herbHarvest(){const p=S.ps;if(!p)return;normPS(p);const now=Date.now(),got={};let n=0;p.fc.hb.forEach((s,i)=>{if(s&&s.t<=now){if(I[s.id]){const q=yieldN(s.id,p.lv);add(s.id,q,'phrv,'+s.id+','+p.lv);got[s.id]=(got[s.id]||0)+q}p.fc.hb[i]=null;n++}});
  if(!n)return say('ยังไม่มีแปลงที่สุก');try{save()}catch(e){}sfx('pick');say('เก็บเกี่ยว '+n+' แปลง ได้ '+Object.keys(got).map(k=>I[k].n+' '+got[k]).join(', '));herbMenu()}
 function herbPlant(){const p=S.ps;if(!p)return;normPS(p);if(!p.fc.hb.some(s=>!s))return say('ไม่มีแปลงว่าง');const all=HERBC.concat(HERBR).filter(id=>I[id]),L=all.filter(id=>cnt(id)>0);
  if(!L.length)return say('ไม่มีสมุนไพรในกระเป๋าให้ปลูก ปลูกได้ '+all.map(id=>I[id].n).join(', '));
  menu('เลือกสมุนไพรที่จะปลูก',L.map(id=>({t:I[id].n+' มี '+cnt(id)+' ใช้เวลา '+fmtMs(growMs(id))+' ได้ '+yieldN(id,p.lv)+' ต่อแปลง',id})).concat([{t:'กลับ',back:1}]),{ent:x=>{if(x.back)return herbMenu();const q=S.ps;if(!q)return closeM();normPS(q);let n=0;const now=Date.now();
   for(let i=0;i<q.fc.hb.length;i++){if(!q.fc.hb[i]&&cnt(x.id)>0){if(!remN(x.id,1,'ppln,'+x.id))break;q.fc.hb[i]={id:x.id,t:now+growMs(x.id)};n++}}
   if(!n)return say('ปลูกไม่ได้');try{save()}catch(e){}sfx('pick');say('ปลูก '+I[x.id].n+' '+n+' แปลง สุกในอีก '+fmtMs(growMs(x.id)));herbMenu()}})}
 NPC7.psherb=()=>herbMenu();
 NPC7.pspool=()=>{const p=S.ps;if(!p)return;const e=lockMsg(2);if(e)return say(e);normPS(p);const rest=p.fc.pl+POOL_MS-Date.now();if(rest>0)return say('สระปราณยังไม่พร้อม รออีก '+fmtMs(rest));
  conf('ลงแช่สระปราณชำระกาย ฟื้นเลือดและปราณเต็ม ใช้ได้ทุก 10 นาที',()=>{const q=S.ps;if(!q)return closeM();normPS(q);if(Date.now()<q.fc.pl+POOL_MS){closeM();return say('สระยังไม่พร้อม')}q.fc.pl=Date.now();S.hp=mhp();S.qi=mqi();try{save()}catch(e){}sfx('med');say('แช่สระปราณชำระกาย เลือดและปราณเต็มแล้ว');closeM()})};
 NPC7.psspar=()=>{const p=S.ps;if(!p||!validPS(p))return;normPS(p);const c=p.fc.sp,day=todayKey();if(c.d!==day){c.d=day;c.n=0}
  const L=p.npcs.filter(a=>a.n&&!a.m);if(!L.length)return say('ยังไม่มี NPC ที่ตั้งชื่อและว่างให้ประลอง');
  menu('ลานประลองยุทธ์ วันนี้ '+c.n+' จาก '+SPAR_MAX+' ครั้ง',L.map(a=>({t:roleT(a)+' '+a.n+' ระดับ '+realmName(npcStep(a)),nm:a.n})).concat([{t:'ปิด',cl:1}]),{ent:x=>{if(x.cl)return closeM();const q=S.ps;if(!q)return closeM();normPS(q);const cc=q.fc.sp,d2=todayKey();if(cc.d!==d2){cc.d=d2;cc.n=0}
   if(TB.on||airM())return say('ตอนนี้ประลองไม่ได้');if(cc.n>=SPAR_MAX)return say('วันนี้ประลองครบ '+SPAR_MAX+' ครั้งแล้ว พรุ่งนี้ค่อยมาใหม่');if(S.hp<mhp()*.5)return say('เลือดต่ำเกินไป ต้องมีเลือดเกินครึ่งจึงประลองได้');
   const n=npcByName(x.nm);if(!n||n.m)return say('คู่ประลองไม่ว่าง');const g=Math.max(1,Math.round(medBase()*600*(1+.1*q.lv)));if(!Number.isFinite(g))return;
   cc.n++;xpg('spar,'+q.lv+','+S.step+','+dayKey(),()=>{S.exp+=g});S.hp=Math.max(1,S.hp-Math.round(mhp()*.1));S.med=false;try{save()}catch(e){}sfx('cast');say('ประลองกับ'+roleT(n)+' '+n.n+' ได้ประสบการณ์ '+Math.round(g)+' เหลือ '+(SPAR_MAX-cc.n)+' ครั้ง');closeM()}})};
 const MATS=['hide','fur','ore','rock','tusk','herb_sp','mush_sp','scale','venom'],MATS4=['gold_ore','leo_fang','ape_bone'];
 NPC7.psmis=()=>{const p=S.ps;if(!p||!validPS(p))return;const e=lockMsg(3);if(e)return say(e);normPS(p);const now=Date.now(),out=p.npcs.filter(a=>a.m>0&&a.mo!==2),ready=out.filter(a=>a.m<=now),going=out.filter(a=>a.m>now),rest=p.npcs.filter(a=>a.mo===2&&a.m>now);
  const it=[{t:'ออกเดินทาง '+going.length+' คน พร้อมรับผล '+ready.length+' คน พักฟื้น '+rest.length+' คน ส่งได้พร้อมกันไม่เกิน '+p.lv+' คน ใช้เวลา 30 นาทีจริง ได้หินต่ำและวัตถุดิบ มีโอกาสกลับมาบาดเจ็บ',i:1}];
  going.forEach(a=>it.push({t:a.n+' ออกเดินทาง อีก '+fmtMs(a.m-now),i:1}));if(ready.length)it.push({t:'รับผลภารกิจ '+ready.length+' คน',col:1});
  it.push({t:'ส่งคนออกเดินทาง',send:1},{t:'ปิด',cl:1});
  menu('หอภารกิจสำนัก '+p.name,it,{ent:x=>{if(x.i)return say(x.t);if(x.cl)return closeM();const q=S.ps;if(!q)return closeM();normPS(q);const t=Date.now();
   if(x.col){const rd=q.npcs.filter(a=>a.m>0&&a.mo!==2&&a.m<=t);if(!rd.length)return say('ไม่มีใครพร้อมรับผล');const msg=[],wy=[];let stones=0;const got={};
    rd.forEach(a=>{if(a.mo===1){a.mo=2;a.m=t+HURT_MS;msg.push(a.n+' กลับมาบาดเจ็บ ไม่ได้อะไร พักฟื้น 10 นาที');return}
     {const s9=npcStep(a);stones+=Math.round(300*(1+s9)*(a.r==='e'?1.5:1));wy.push((a.r==='e'?'e':'s')+s9)}const pool=MATS.concat(q.lv>=4?MATS4:[]).filter(id=>I[id]);for(let k=0;k<2&&pool.length;k++){const id=pool[Math.floor(Math.random()*pool.length)],n=2+Math.floor(Math.random()*3)+q.lv;add(id,n,'psmi,'+id+','+q.lv);got[id]=(got[id]||0)+n}
     a.m=0;a.mo=0;msg.push(a.n+' กลับมาแล้ว')});
    if(stones>0)mny('mis,'+wy.join('.'),()=>CUR.l[2](CUR.l[1]()+stones));mkPS();try{save()}catch(e){}sfx('cpourq');say(msg.join(' ')+(stones?' ได้หินต่ำ '+F(stones)+' '+Object.keys(got).map(k=>I[k].n+' '+got[k]).join(', '):''));return}
   if(x.send){if(out.length>=q.lv||q.npcs.filter(a=>a.m>0&&a.mo!==2).length>=q.lv)return say('ส่งพร้อมกันได้ไม่เกิน '+q.lv+' คน');
    const L=q.npcs.filter(a=>a.n&&!a.f&&!a.m);if(!L.length)return say('ไม่มีใครว่าง (คนที่ตามเจ้าอยู่ต้องส่งกลับสำนักก่อน)');
    return menu('เลือกคนที่จะส่งออกเดินทาง',L.map(a=>({t:roleT(a)+' '+a.n+' ระดับ '+realmName(npcStep(a))+(a.r==='e'?' เสี่ยงบาดเจ็บน้อยกว่า':''),nm:a.n})).concat([{t:'กลับ',back:1}]),{ent:y=>{if(y.back)return NPC7.psmis();const r=S.ps;if(!r)return closeM();normPS(r);const a=r.npcs.find(b=>b.n===y.nm);
     if(!a||a.f||a.m)return say('คนนี้ไม่ว่าง');if(r.npcs.filter(b=>b.m>0&&b.mo!==2).length>=r.lv)return say('ส่งครบจำนวนแล้ว');
     a.m=Date.now()+MIS_MS;a.mo=Math.random()<(a.r==='e'?.08:.15)?1:0;mkPS();try{save()}catch(e){}sfx('open');say(roleT(a)+' '+a.n+' ออกเดินทางแล้ว กลับมาในอีก 30 นาที');closeM()}})}}})};
 FACS.forEach(f=>{try{NPCDO[f.k]=f.n}catch(e){}});try{NPCDO.psfol='ผู้ติดตามจากสำนักส่วนตัวของเจ้า กด Enter เพื่อคุย'}catch(e){}
 /* ----- ตัวตรวจ ตัวซ่อม ----- */
 const chkPS=()=>{const o=[];
  if(S.ps===undefined)o.push('สำนักส่วนตัว: ไม่มีค่าเริ่มต้นของ S.ps (เซฟเก่า)');
  if(!I.ps_seal||!IDESC.ps_seal||I.ps_seal.u!=='ps')o.push('สำนักส่วนตัว: ไอเทมตราก่อตั้งเสีย');
  if(typeof A.psPlace!=='function')o.push('สำนักส่วนตัว: ฟังก์ชันวางสำนักหาย');if(!NPC7.psboard||!NPC7.psn||!NPC7.psreg)o.push('สำนักส่วนตัว: เมนู NPC หาย');
  {const r=W.filter(w=>w.npc==='psreg');if(r.length!==1)o.push('สำนักส่วนตัว: ผู้ดูแลทะเบียนมี '+r.length+' จุด (ต้อง 1)');else{const q=zoneAt(r[0].x,r[0].y);if(!q||q.id!=='dk')o.push('สำนักส่วนตัว: ผู้ดูแลทะเบียนตกนอกโซน')}}
  const zi=Z.find(a=>a.id==='ps_in');if(!zi||zi.r.join()!==IN.join()||!zi.safe)o.push('สำนักส่วนตัว: โซนภายในเสีย');else Z.forEach(b=>{if(b!==zi&&b.r&&b.r[0]<=IN[2]&&b.r[2]>=IN[0]&&b.r[1]<=IN[3]&&b.r[3]>=IN[1])o.push('สำนักส่วนตัว: โซนภายในทับ '+b.n)});
  if(!S.ps){const zz=zoneAt(S.x,S.y);if(zz&&zz.id==='ps_in')o.push('สำนักส่วนตัว: ผู้เล่นอยู่ในห้องสำนักทั้งที่ไม่มีสำนัก')}
  const p=S.ps;
  if(p){if(!validPS(p)){o.push('สำนักส่วนตัว: ข้อมูลสำนักเสีย');return o}
   if(PWH9())return o;/* รอบ 138: สำนักอยู่ในโลกใบเล็กของเจ้า ตอนเป็นแขกโลกอื่นไม่มีอาคารให้ตรวจ */
   const q=zoneAt(p.x,p.y);if(!q||q.id!==p.z)o.push('สำนักส่วนตัว: ประตูตกนอกโซน '+p.z);else if(q.safe&&!p.gm)o.push('สำนักส่วนตัว: ตั้งอยู่ในเขตปลอดภัย');
   const dw=W.filter(w=>w.ps&&w.go&&/^ประตูทางเข้า/.test(w.n)),sl=SOLID.filter(s=>s.ps),ex=W.filter(w=>w.ps&&w.z==='ps_in'&&/^ประตูทางออก/.test(w.n));
   if(dw.length!==1)o.push('สำนักส่วนตัว: ประตูเข้ามี '+dw.length+' (ต้อง 1)');if(sl.length!==1)o.push('สำนักส่วนตัว: อาคารตันมี '+sl.length+' (ต้อง 1)');if(ex.length!==1)o.push('สำนักส่วนตัว: ประตูออกมี '+ex.length+' (ต้อง 1)');
   if(sl.length===1){const s=sl[0],L=PL[p.lv];if(s.w!==L.w||s.h!==L.h)o.push('สำนักส่วนตัว: ขนาดอาคารไม่ตรงระดับ');SOLID.forEach(b=>{if(b!==s&&b.x0<=s.x1&&b.x1>=s.x0&&b.y0<=s.y1&&b.y1>=s.y0)o.push('สำนักส่วนตัว: อาคารทับ '+b.n)});
    W.forEach(w=>{if(!w.ps&&w.z===p.z&&w.x>=s.x0&&w.x<=s.x1&&w.y>=s.y0&&w.y<=s.y1)o.push('สำนักส่วนตัว: จุด '+String(w.n).slice(0,24)+' อยู่ในตัวอาคาร')})}
   const dn=Date.now(),pn=W.filter(w=>w.ps&&w.npc==='psn'),pe=p.npcs.filter(n=>!((n.f&&n.n)||n.m||n.dt>dn)).length;/* รอบ 320 (B320-04): คนที่ตายรอฟื้นไม่ได้ยืนอยู่ในห้อง เงื่อนไขเดียวกับ mkPS เพิ่งครบเวลาฟื้นแต่ยังไม่ถึงรอบคืนชีพ (ทุก 2 วินาที) ข้ามรอบนี้ */if(pn.length!==pe&&!p.npcs.some(n=>n.dt&&n.dt<=dn))o.push('สำนักส่วนตัว: NPC ในห้อง '+pn.length+' ไม่ตรงข้อมูล '+pe);
   if(!W.some(w=>w.ps&&w.npc==='psboard')||!W.some(w=>w.ps&&w.hall==='ps'))o.push('สำนักส่วนตัว: กระดานหรือห้องโถงหาย');
   W.filter(w=>w.ps&&w.z==='ps_in').forEach(w=>{const q2=zoneAt(w.x,w.y);if(!q2||q2.id!=='ps_in')o.push('สำนักส่วนตัว: จุดภายในตกนอกโซน')});
   const seen={};W.filter(w=>w.ps&&w.npc==='psn').forEach(w=>{const k=w.x+','+w.y;if(seen[k])o.push('สำนักส่วนตัว: NPC ซ้อนกัน');seen[k]=1});
   const nms=p.npcs.filter(n=>n.n).map(n=>n.n.toLowerCase());if(new Set(nms).size!==nms.length)o.push('สำนักส่วนตัว: ชื่อ NPC ซ้ำกัน');
   /* รอบ 291 (B291-02): เมนูสำนักของเจ้ามีรายการ เข้าร่วมสำนักอื่น อยู่แล้ว เจ้าของสำนักที่สังกัดสำนักอื่นด้วยจึงไม่ใช่ข้อมูลเสีย เดิมฟ้องข้อนี้แล้วตัวซ่อมสร้างสำนักใหม่ทุก 3 วินาทีไม่จบ */
   FACS.forEach(f=>{const a=W.filter(w=>w.ps&&w.npc===f.k);if(a.length!==1)o.push('สำนักส่วนตัว: จุด '+f.k+' มี '+a.length+' (ต้อง 1)');else if(a[0].x!==f.x||a[0].y!==f.y||a[0].z!=='ps_in')o.push('สำนักส่วนตัว: จุด '+f.k+' ผิดตำแหน่ง');if(typeof NPC7[f.k]!=='function')o.push('สำนักส่วนตัว: จุด '+f.k+' ไม่มีเมนู')});
   {const pk={};W.filter(w=>w.ps&&w.z==='ps_in'&&w.npc).forEach(w=>{const k=w.x+','+w.y;if(pk[k])o.push('สำนักส่วนตัว: จุดซ้อนกัน '+k);pk[k]=1})}
   if(p.fk!==0&&p.fk!==1)o.push('สำนักส่วนตัว: ค่า fk เสีย');if(!(p.fs===0||p.fs===1||p.fs===2))o.push('สำนักส่วนตัว: ค่า fs เสีย');
   if(!p.fc||typeof p.fc!=='object'||!Array.isArray(p.fc.sto)||!Array.isArray(p.fc.hb)||p.fc.hb.length!==p.lv*2)o.push('สำนักส่วนตัว: ข้อมูลกิจกรรมสำนักเสีย');
   else{if(p.fc.sto.length>stoCap(p))o.push('สำนักส่วนตัว: คลังเกินช่อง');p.fc.sto.forEach(s=>{if(!I[s.id])o.push('สำนักส่วนตัว: คลังมีของไม่รู้จัก '+s.id)})}
   if(p.npcs.filter(n=>n.f).length>FOLCAP(p.lv))o.push('สำนักส่วนตัว: ผู้ติดตามเกินโควตา');if(p.npcs.some(n=>n.f&&(n.m||!n.n)))o.push('สำนักส่วนตัว: ผู้ติดตามที่ไม่ว่างหรือไม่มีชื่อ');
  }else{if(W.some(w=>w.ps)||SOLID.some(s=>s.ps))o.push('สำนักส่วนตัว: มีสิ่งปลูกสร้างค้างทั้งที่ไม่มีสำนัก')}
  {const wn=wantFol().map(n=>n.n),want=wn.sort().join('|'),have=FO.map(a=>a.fn).sort().join('|');if(want!==have&&(FO.some(a=>!wn.includes(a.fn))||(foCan()&&foSpot(zid()))))o.push('ผู้ติดตาม: รายชื่อในโลก ['+have+'] ไม่ตรงข้อมูล ['+want+']');/* รอบ 295 (B295-05): ขาดคนโดยที่ยังวางไม่ได้ (เหาะ โลกปัจจุบัน ไม่มีที่ว่างรอบตัว) ไม่ใช่ของเสีย เดิมฟ้องแล้วตัวซ่อมสร้างสำนักใหม่จนครบโควตาแล้วหยุดซ่อม 10 นาที */
   const seen={};FO.forEach(a=>{if(!Number.isInteger(a.x)||!Number.isInteger(a.y)||a.x<0||a.y<0)o.push('ผู้ติดตาม: พิกัดผิด '+a.fn);const q=zoneAt(a.x,a.y);if(!q||q.id!==a.z)o.push('ผู้ติดตาม: '+a.fn+' ตกนอกโซน');else if(solidAt(a.x,a.y))o.push('ผู้ติดตาม: '+a.fn+' ติดในอาคาร');
    if(a.w.x!==a.x||a.w.y!==a.y||a.w.z!==a.z||!W.includes(a.w))o.push('ผู้ติดตาม: จุดของ '+a.fn+' ไม่ตรงข้อมูล');if(seen[a.fn])o.push('ผู้ติดตามซ้ำ '+a.fn);seen[a.fn]=1});
   if(W.filter(w=>w.fo).length!==FO.length)o.push('ผู้ติดตาม: จุดในโลก '+W.filter(w=>w.fo).length+' ไม่ตรง '+FO.length);if(typeof NPC7.psfol!=='function')o.push('ผู้ติดตาม: เมนูหาย');
   if(FSF.err>20)o.push('ผู้ติดตาม: ระบบต่อสู้พลาดซ้ำ '+FSF.err+' ครั้ง');if((FS.err||0)>20)o.push('ผู้ติดตาม: ระบบเดินพลาดซ้ำ '+FS.err+' ครั้ง')}
  return o};
 const guardPS=()=>{try{return chkPS()}catch(e){return['ตัวตรวจสำนักส่วนตัวทำงานพลาด: '+e.message]}};
 CHK.push(guardPS);(window.__R5DGH=window.__R5DGH||[]).push(is=>{guardPS().forEach(m=>is.push(m))});
 /* รอบ 291 (B291-02 กฎเหล็กข้อ 27): ซ่อมไม่หาย 3 ครั้งติดกัน หยุดซ่อม 10 นาทีแล้วแจ้ง ห้ามวนสร้างสำนักใหม่ไม่จบ */
 const PF291={n:0,until:0,tot:0};window.__PF291=PF291;CHK.push(()=>{const o=[];if(Date.now()<PF291.until)o.push('สำนักส่วนตัว: ซ่อมไม่หาย 3 ครั้งติดกัน หยุดซ่อมชั่วคราว');return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(!guardPS().length){PF291.n=0;return}if(Date.now()<PF291.until)return;PF291.tot++;
  if(S.ps===undefined)S.ps=null;mkReg();if(!I.ps_seal){I.ps_seal={n:'ตราก่อตั้งสำนัก (ใช้ตั้งสำนักส่วนตัวบนที่โล่งนอกเขตปลอดภัย)',u:'ps'}}if(!IDESC.ps_seal)IDESC.ps_seal='ตราก่อตั้งสำนัก ใช้ตั้งสำนักส่วนตัว';
  const p=S.ps;if(p&&!validPS(p)){let ok=false;if(typeof p==='object'&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&typeof p.z==='string'&&typeof p.name==='string'&&NAME_RE.test(p.name)){p.lv=Number.isInteger(p.lv)?Math.min(5,Math.max(1,p.lv)):1;if(!Array.isArray(p.npcs))p.npcs=[];p.npcs=p.npcs.filter(n=>n&&(n.r==='e'||n.r==='d')).map(n=>({r:n.r,n:typeof n.n==='string'?n.n.slice(0,16):''}));
    const q=quota(p.lv);let e=0,d=0;p.npcs=p.npcs.filter(n=>n.r==='e'?++e<=q.e:++d<=q.d);ensureQuota(p);ok=validPS(p)}
   if(!ok){S.ps=null;if(cnt('ps_seal')<1)add('ps_seal',1,'psbk,ps_seal');fx.push(['r15p','ข้อมูลสำนักส่วนตัวเสียซ่อมไม่ได้ ยุบสำนักและคืนตราก่อตั้งให้'])}}
  try{const want=wantFol().map(n=>n.n),seen={};for(let i=FO.length-1;i>=0;i--){const a=FO[i];const q=Number.isInteger(a.x)&&Number.isInteger(a.y)&&a.x>=0&&a.y>=0?zoneAt(a.x,a.y):null;const bad=!want.includes(a.fn)||!q||q.id!==a.z||solidAt(a.x,a.y)||!a.w||!W.includes(a.w)||seen[a.fn];if(bad){foDel(a);continue}seen[a.fn]=1;if(a.w.x!==a.x||a.w.y!==a.y||a.w.z!==a.z){a.w.x=a.x;a.w.y=a.y;a.w.z=a.z}}for(let i=W.length-1;i>=0;i--){const w=W[i];if(w&&w.fo&&!FO.some(a=>a.w===w))W.splice(i,1)}FS.err=0;FSF.err=0}catch(e){}/* รอบ 134: ลบเฉพาะตัวที่เสีย */mkPS();foSync();evict();const left=guardPS();if(!left.length)PF291.n=0;else if(++PF291.n>=3){PF291.n=0;PF291.until=Date.now()+600000}fx.push(['r15p','สร้างสำนักส่วนตัวและสิ่งปลูกสร้างคืนแล้ว'+(left.length?' ยังเหลือ '+left.length+' ข้อ':'')])});
 /* ----- สำนักของผู้เล่นอื่น (ข้อมูลมาจากโหนด sects ผ่าน window.__PSX.setForeign) ----- */
 let FM={},FU='',fsig='',lostMsg=0;
 const cleanO=o=>String(o==null?'':o).replace(/[^\u0E00-\u0E7Fa-zA-Z0-9 ]/g,'').trim().slice(0,20)||'ผู้ฝึกตน';
 const ov=(a,b,m)=>a.x0-m<=b.x1&&a.x1+m>=b.x0&&a.y0-m<=b.y1&&a.y1+m>=b.y0;
 const myFoot=()=>{const p=S.ps;return p&&validPS(p)?rect(p.x,p.y,p.lv):null};
 /* รายการสำนักผู้อื่นที่รับได้ เรียงเก่าก่อน ตัดอันที่ข้อมูลเสีย อยู่ผิดเขต ทับอาคารเดิม ทับกันเอง */
 function foreignList(){const out=[],now=Date.now(),mine=S.ps,mf=PWH9()?null:myFoot();let lost=false;const pwo=S.pwg&&typeof S.pwg.o==='string'?S.pwg.o:'';
  const keys=Object.keys(FM).filter(k=>k!==FU).sort((a,b)=>((+FM[a].t||0)-(+FM[b].t||0))||(a<b?-1:1));
  for(const k of keys){if(out.length>=150)break;const v=FM[k];if(!v||typeof v!=='object')continue;
   const x=v.x,y=v.y,l=v.l;if(!(Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&Number.isInteger(l)&&l>=1&&l<=5))continue;
   if(typeof v.n!=='string'||!NAME_RE.test(v.n)||typeof v.z!=='string')continue;const t=+v.t;if(!(t>0)||now-t>45*864e5||t-now>864e5)continue;
   const z=Z.find(a=>a.id===v.z);if(!z||z.inn||(/^(ps_|bd_)/.test(z.id)&&!(z.id==='bd_hmwf'&&pwo&&k===pwo))||(z.safe&&v.g!==1))continue;/* รอบ 138: สำนักในโลกใบเล็กเห็นเฉพาะคนที่อยู่ในโลกนั้น */const zz=zoneAt(x,y);if(!zz||zz.id!==v.z)continue;
   const R=rect(x,y,l),f={x0:R.x0,x1:R.x1,y0:R.y0,y1:R.y1};
   if(![[f.x0,f.y0],[f.x1,f.y0],[f.x0,f.y1],[f.x1,f.y1],[x,y+1]].every(c=>{const q=zoneAt(c[0],c[1]);return q&&q.id===v.z}))continue;
   if(SOLID.some(s=>!s.ps&&!s.pso&&ov(f,s,1)))continue;
   if(out.some(o=>ov(f,o.f,1)))continue;
   if(mf&&ov(f,mf,1)){if(mine.gm){continue}if(t<(mine.t||Infinity)){lost=true;continue}continue}
   out.push({k,x,y,l,n:v.n,o:cleanO(v.o),z:v.z,f,t})}
  return{out,lost}}
 function clearForeign(){for(let i=W.length-1;i>=0;i--)if(W[i].pso)W.splice(i,1);for(let i=SOLID.length-1;i>=0;i--)if(SOLID[i].pso)SOLID.splice(i,1)}
 function mkForeign(){const L=foreignList();clearForeign();
  L.out.forEach(a=>{const P=PL[a.l],nm='สำนัก'+a.n;
   const dw={z:a.z,n:'ป้ายสำนัก'+a.n+' ของ '+a.o+' ระดับ '+a.l+' (ปิดรับแขก)',x:a.x,y:a.y,pso:a.k,
    lm:'ป้ายหน้าประตู'+nm+' เจ้าสำนักคือ '+a.o+' ระดับ '+a.l+' จาก 5 อาคารตัน กว้าง '+P.w+' ยาว '+P.h+' ช่อง ประตูปิด สำนักส่วนตัวไม่รับแขกจากภายนอก'};
   W.push(dw);const sl=mkSolid(nm,dw,P.w,P.h,'S','pso_'+a.k.slice(0,8));sl.pso=a.k;SOLID.push(sl);
   if(HOOK.aiEvict)HOOK.aiEvict(a.z,a.f.x0-1,a.f.y0-1,a.f.x1+1,a.f.y1+1,[a.x,a.y]);/* รอบ 291 (B291-08) */
   const zp=zoneAt(S.x,S.y);if(zp&&zp.id===a.z&&S.x>=a.f.x0&&S.x<=a.f.x1&&S.y>=a.f.y0&&S.y<=a.f.y1){try{posAllow()}catch(e){}S.x=a.x;S.y=a.y+1;try{posNote()}catch(e){}}});
  fsig=foreignSig();
  if(L.lost&&S.ps&&!S.ps.gm&&!lostMsg){lostMsg=1;const nm=S.ps.name;S.ps=null;add('ps_seal',1,'psbk,ps_seal');mkPS();evict();try{save()}catch(e){}say('สำนักของผู้ฝึกตนอื่นตั้งก่อนที่เดียวกับสำนัก '+nm+' สำนักเจ้าถูกยุบ ได้ตราก่อตั้งคืน ตั้งใหม่ที่อื่นได้',1);setTimeout(()=>{lostMsg=0},5000);mkForeign()}}
 const foreignSig=()=>JSON.stringify([FU,S.pwg&&S.pwg.o||'',Object.keys(FM).sort().map(k=>[k,FM[k]&&FM[k].x,FM[k]&&FM[k].y,FM[k]&&FM[k].l,FM[k]&&FM[k].n,FM[k]&&FM[k].o,FM[k]&&FM[k].z]),S.ps&&[S.ps.x,S.ps.y,S.ps.lv]]);
 window.__PSX={mine:()=>{const p=S.ps;if(!p||!validPS(p))return null;return{n:p.name,o:cleanO(S.pname),x:p.x,y:p.y,z:p.z,l:p.lv,g:p.gm?1:0}},
  setForeign:(m,uid)=>{FM=(m&&typeof m==='object')?m:{};FU=String(uid||'');try{mkForeign()}catch(e){console.error('R15 สำนักผู้อื่น',e);bugLog('รอบที่ 15','สร้างสำนักผู้อื่นไม่สำเร็จ: '+e)}},
  list:()=>SOLID.filter(s=>s.pso).map(s=>({k:s.pso,n:s.n,x0:s.x0,x1:s.x1,y0:s.y0,y1:s.y1}))};
 setInterval(()=>{try{if(foreignSig()!==fsig)mkForeign()}catch(e){}},1500);
 Object.assign(window.__PSX,{master:()=>{if(FS.skip)return false;try{return masterMenu()}catch(e){return false}},
  talk:()=>{try{if(!FO.length||npcNear())return false;const z=zid(),o=FO.find(a=>a.z===z&&Math.hypot(a.x-S.x,a.y-S.y)<=4);if(!o)return false;NPC7.psfol(o.w);return true}catch(e){return false}},
  folPub:()=>{try{const p=S.ps;if(!p||!FO.length)return null;const z=zid(),fl=FO.slice(0,12).map(o=>{const n=npcByName(o.fn);return[o.fn,o.r,o.x,o.y,n?npcStep(n):0,String(o.z||z).slice(0,20),o.cmd&&o.cmd.m?String(o.cmd.m).slice(0,6):'fol']});return fl.length?{sn:p.name,fl}:null}catch(e){return null}},
  folSig:()=>{try{return FO.map(o=>o.fn+o.x+','+o.y+o.z).join(';')}catch(e){return ''}},fol:()=>FO.map(o=>({n:o.fn,r:o.r,x:o.x,y:o.y,z:o.z,w:o.w})),sync:()=>foSync(),norm:normPS,fs:FS,
  /* รอบ 295 (B295-07): ตรึงผู้ติดตามชื่อ nm ไว้ที่จุดรับทัณฑ์ ต้องเรียกซ้ำภายใน 2.5 วินาทีไม่อย่างนั้นปล่อยเอง ย้ายทั้งข้อมูลและจุดในโลกพร้อมกัน เดิมย้ายแต่จุดในโลก ตัวตรวจจึงฟ้องว่าไม่ตรงข้อมูลแล้วสร้างสำนักใหม่ทุก 3 วินาทีตลอดทัณฑ์ */
  pin:(nm,x,y,z)=>{const o=FO.find(a=>a.fn===nm);if(!o||!Number.isInteger(x)||!Number.isInteger(y))return false;o.pin=Date.now()+2500;o.x=o.w.x=x;o.y=o.w.y=y;if(z)o.z=o.w.z=z;o.far=0;o.mm=0;return true}});
 const chkForeign=()=>{const o=[],fs=SOLID.filter(s=>s.pso),ws=W.filter(w=>w.pso);
  if(fs.length>150)o.push('สำนักผู้อื่น: มี '+fs.length+' หลัง เกินกำหนด 150');if(fs.length!==ws.length)o.push('สำนักผู้อื่น: อาคาร '+fs.length+' ไม่ตรงป้าย '+ws.length);
  fs.forEach(s=>{if(![s.x0,s.y0,s.x1,s.y1].every(Number.isFinite)||s.x0<0||s.y0<0)o.push('สำนักผู้อื่น: ขนาดผิดปกติ');const zc=zoneAt(s.x0,s.y0),ze=zoneAt(s.x1,s.y1);if(!zc||!ze||zc!==ze)o.push('สำนักผู้อื่น: คร่อมหลายเขต '+s.n);
   fs.forEach(b=>{if(b!==s&&ov(s,b,0))o.push('สำนักผู้อื่น: ทับกัน '+s.n+' / '+b.n)});SOLID.forEach(b=>{if(b!==s&&!b.pso&&ov(s,b,0))o.push('สำนักผู้อื่น: ทับอาคาร '+b.n)});
   const mf=myFoot();if(mf&&ov(s,mf,0))o.push('สำนักผู้อื่น: ทับสำนักของเรา');
   const x0=s.x0,x1=s.x1,y0=s.y0,y1=s.y1;/* รอบ 328: ขนาดอาคารคิดใหม่ทุกครั้งที่อ่าน อ่านครั้งเดียวต่อหลัง */W.forEach(w=>{if(w.x>=x0&&w.x<=x1&&w.y>=y0&&w.y<=y1&&!w.pso&&!w.ps&&w.z&&zoneAt(w.x,w.y)&&zoneAt(w.x,w.y).id===zoneAt(x0,y0).id)o.push('สำนักผู้อื่น: จุด '+String(w.n).slice(0,24)+' อยู่ในตัวอาคาร')})});
  ws.forEach(w=>{const q=zoneAt(w.x,w.y);if(!q||q.id!==w.z)o.push('สำนักผู้อื่น: ป้ายตกนอกโซน');if(w.go||w.npc)o.push('สำนักผู้อื่น: ป้ายเป็นประตูหรือผู้คน')});return o};
 CHK.push(()=>{try{return chkForeign()}catch(e){return['ตัวตรวจสำนักผู้อื่นทำงานพลาด: '+e.message]}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{chkForeign().forEach(m=>is.push(m))}catch(e){}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(!chkForeign().length)return;mkForeign();fx.push(['r15pf','สร้างสำนักผู้อื่นใหม่จากข้อมูลล่าสุด'])}catch(e){}});
 const R15CL99={PL,SEAL,REG,IN,siteErr,mkPS,validPS,chk:guardPS,npcStep,nameNext,boardMenu,regMenu,state:()=>S.ps,rect};
 try{GUIDE.r15c=()=>[{t:'สำนักส่วนตัว : ผู้ฝึกตนระดับแก่นทองคำขึ้นไปและไม่มีสังกัดตั้งสำนักของตัวเองได้ ไปหาผู้ดูแลทะเบียนก่อตั้งสำนักในเมืองตลาดมืด (เมืองท่าน้ำเงาทางตะวันออก) ซื้อตราก่อตั้งสำนัก ค่าธรรมเนียม '+F(SEAL.fee)+' หินต่ำ พร้อมวัตถุดิบ '+matTxt(SEAL.m)+' ของหายากเหล่านี้ตกจากบอสแดนตะวันออกและแดนแก่นทองคำ ต้องรวมตี้ล่า'},
  {t:'วางสำนัก : ใช้ตราจากกระเป๋าบนที่โล่งกลางแจ้งนอกเขตปลอดภัย ต้องว่างรอบตัว 5 ช่อง ไม่มีอาคาร ผู้คน จุดสำคัญ น้ำ หรือถิ่นบอสใกล้ ๆ ห่างขอบเขต ตั้งชื่อสำนักแล้วยืนยัน ประตูอยู่ด้านเหนือของเจ้า สำนักเป็นอาคารตันเดินทะลุไม่ได้ กด Enter ที่ประตูเพื่อเข้า ผู้เล่นคนอื่นเห็นสำนักของเจ้าเป็นอาคารตันพร้อมป้ายอ่านชื่อ แต่เข้าไปข้างในไม่ได้'},
  {t:'ภายในสำนัก : มีกระดานสำนักสำหรับตั้งชื่อ NPC อัปเกรด ดูรายชื่อ และยุบสำนัก ห้องโถงชีพจรปราณนั่งสมาธิ +100 เปอร์เซ็นต์ ผู้อาวุโสและศิษย์ต้องตั้งชื่อให้ครบ ระดับพลังของ NPC ต่ำกว่าเจ้าสำนักเสมอ อัปเกรดได้ 5 ระดับ ใช้ขั้นพลัง เงิน และวัตถุดิบหายากมากขึ้นทุกระดับ อาคารใหญ่ขึ้นและได้ NPC เพิ่ม ผู้พัฒนาข้ามเงื่อนไขทั้งหมดได้'},
  {t:'ผู้ติดตาม : เจ้าของสำนักกด Shift U เลือกผู้ติดตาม ให้ผู้อาวุโสหรือศิษย์ที่ตั้งชื่อแล้วตามออกจากสำนัก ตามได้ระดับสำนักบวก 1 คน สูงสุด 6 คน แต่ละคนเลือกได้ว่าจะอยู่สำนักหรือมาข้างกาย มีเสียงเท้าของตัวเอง ยืนใกล้ เดินตามหลัง หรือเดินเล่นรอบๆ ตามท่าทีที่ตั้ง หลบทางให้เมื่อเจ้าจะเดินชน กด Enter ใกล้ตัวเขาเพื่อคุย ผู้อาวุโสรักษาแผลและส่งปราณ ศิษย์เตือนอสูร ผู้เล่นอื่นกด P เห็นเป็นคน บอกชื่อ ตำแหน่ง สำนัก และเจ้าสำนัก'},
  {t:'สิ่งให้ทำในสำนัก : คลังสำนัก ฝากเบิกของ เตาหลอมและโต๊ะปรุงยา แปลงสมุนไพรปลูกแล้วรอเก็บ สระปราณฟื้นเลือดปราณทุก 10 นาที (ระดับ 2) ลานประลองยุทธ์ได้ประสบการณ์วันละ 5 ครั้ง หอภารกิจส่งศิษย์ออกหาของ 30 นาที (ระดับ 3)'}];
  const _g=GUIDE.r15;if(typeof _g==='function'&&!GUIDE.__r15cLinked){GUIDE.__r15cLinked=1}}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-08',c:[C_SYS,C_MAP],h:'สำนักส่วนตัว ตั้งสำนักของตัวเอง',t:'ผู้ฝึกตนระดับแก่นทองคำตั้งสำนักของตัวเองได้ ยากมาก ต้องใช้เงินก้อนใหญ่และของหายากจากบอส',x:['ซื้อตราก่อตั้งสำนักจากผู้ดูแลทะเบียนในเมืองตลาดมืด ต้องถึงแก่นทองคำ ไม่มีสังกัด จ่าย '+F(SEAL.fee)+' หินต่ำและวัตถุดิบหายาก','ใช้ตราบนที่โล่งนอกเขตปลอดภัย ต้องว่างรอบตัว 5 ช่อง สำนักเป็นอาคารตัน เดินทะลุไม่ได้ กด Enter ที่ประตูเพื่อเข้า','อัปเกรดได้ 5 ระดับ อาคารใหญ่ขึ้น มีผู้อาวุโสและศิษย์เพิ่ม ต้องตั้งชื่อให้ครบ ผู้พัฒนาข้ามเงื่อนไขทั้งหมดได้','เพิ่มตัวตรวจเบื้องหลังและตัวซ่อมคู่กัน และหัวข้อในคู่มือเกม']})}catch(e){bugLog('รอบที่ 15','ใส่ประกาศสำนักส่วนตัวไม่สำเร็จ '+e)}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-08',c:[C_SYS,C_MAP],h:'บรรยากาศสถานที่ใหม่ พื้นหินของแต่ละเมือง และสำนักที่คนอื่นเห็น',t:'ทุกสถานที่ทางตะวันออกมีเสียงบรรยากาศของตัวเอง พื้นหินของเมืองตลาดมืดกับสำนักมารไม่ใช่พื้นเมืองหลวงอีกแล้ว และผู้เล่นคนอื่นเห็นสำนักส่วนตัวของเรา',x:['ถนนพ่อค้า หมู่บ้านทุ่งรวงทอง หมู่บ้านท่าน้ำเงา เมืองตลาดมืด สำนักมารเงาโลหิต ป่าเงาไร้แสง ทุ่งกระดูกอสูร และห้องในสำนักส่วนตัว มีเสียงลม เสียงชีวิต และเสียงก้องของตัวเอง เขตล่าเก่าก็ได้ลมและเสียงก้องครบ','เมืองตลาดมืดมีพื้นท่าหินดำชื้น สำนักมารมีลานหินดำ หมู่บ้านทุ่งรวงทองมีดินอัดปนฟาง ห้องในสำนักส่วนตัวเป็นพื้นไม้ ไม่เหมือนพื้นหินเมืองหลวงแล้ว','สำนักส่วนตัวที่ตั้งแล้วจะปรากฏให้ผู้เล่นอื่นเห็นเป็นอาคารตันพร้อมป้ายหน้าประตู อ่านชื่อสำนัก เจ้าสำนัก และระดับได้ ประตูปิดไม่รับแขก ถ้าตั้งทับที่กันพร้อมกัน สำนักที่ตั้งก่อนได้ที่ อีกคนได้ตราคืน','เพิ่มตัวตรวจเบื้องหลังและตัวซ่อมคู่กัน']})}catch(e){bugLog('รอบที่ 15','ใส่ประกาศชุดที่ 9 ไม่สำเร็จ '+e)}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-08',c:[C_SYS,C_MAP],h:'ผู้ติดตามจากสำนักส่วนตัวและสิ่งให้ทำในสำนัก',t:'ผู้อาวุโสและศิษย์ในสำนักส่วนตัวตามเจ้าสำนักออกนอกสำนักได้ กด Shift U เลือกผู้ติดตาม มีเสียงเท้าของตัวเอง ยืนใกล้หรือเดินตามหลัง ผู้อาวุโสรักษาแผลและส่งปราณ ศิษย์เตือนอสูร ผู้เล่นอื่นกด P เห็นเป็นคนพร้อมชื่อสำนัก ในสำนักมีคลัง เตาหลอม แปลงสมุนไพร สระปราณ ลานประลอง และหอภารกิจ'})}catch(e){}
 try{TIPS.push('ถึงแก่นทองคำแล้วตั้งสำนักของตัวเองได้ ไปซื้อตราก่อตั้งสำนักที่ผู้ดูแลทะเบียนในเมืองตลาดมืด ใช้ตราบนที่โล่งนอกเขตปลอดภัย')}catch(e){}
}
}catch(e){console.error('R15 ชุดที่ 8',e);bugLog('รอบที่ 15','เริ่มสำนักส่วนตัวไม่สำเร็จ: '+e)}

//#endregion [game 001530]

//#region [game 001730] รอบที่ 34: คำสั่งผู้ติดตามอยู่ในเมนูสำนัก (Shift+U)
try{(()=>{/* รอบที่ 34: คำสั่งผู้ติดตามอยู่ในเมนูสำนัก (Shift+U) */
 const o=A.sect15;if(typeof o==='function')A.sect15=function(){const r=o.apply(this,arguments);try{const F=window.__FOCMD,L=F&&F.FO?F.FO():[];if(mode==='menu'&&mn&&Array.isArray(mn.items)&&L&&L.length&&!mn.items.some(x=>x&&x._fo)){const oe=mn.ent;{const it0={t:'สั่งงานผู้ติดตาม เลือกรายคนหรือทุกคน ('+L.length+' คน) ไปที่ไหน ทำอะไร',_fo:1},ci=mn.items.findIndex(x=>x&&x.a==='cl');if(ci>=0)mn.items.splice(ci,0,it0);else mn.items.push(it0)}mn.ent=function(x){if(x&&x._fo)return window.__FOPICK?window.__FOPICK():F.menu(F.FO().slice());return oe.apply(this,arguments)}}}catch(e){}return r};
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-11',c:[C_SYS],h:'แก้บอสตายไม่พร้อมกันอีกรอบ และย้ายคำสั่งผู้ติดตามมาไว้ในเมนูสำนัก Shift+U',t:'บอสทุกตัวซิงก์กันแล้ว',x:[
  'แก้บั๊ก: ฆ่าบอสแล้วอีกคนยังเห็นบอสอยู่ เดิมมีบอสแค่บางตัวที่ส่งข้อมูลหากัน ตอนนี้บอสทุกตัวส่งข้อมูลเลือดและการตายถึงกัน ใครล้มบอสได้ ทุกคนที่อยู่ใกล้เห็นบอสตายพร้อมกัน',
  'ความเสียหายที่ตีบอสนับครบทุกทางแล้ว ทั้งวิชา การตีธรรมดา และผู้ติดตาม',
  'กด Shift+U เปิดเมนูสำนัก รายการสุดท้ายคือสั่งงานผู้ติดตามทุกคน','ข้อมูลบอสเหมือนกันทุกคนทั้งเกม: บอสตัวไหนถูกล้ม ทุกคนรู้พร้อมกันไม่ว่าอยู่แผนที่ไหน เวลาตายและเวลาเกิดใหม่เป็นเวลาเดียวกันทุกเครื่อง บอสเกิดใหม่พร้อมกัน']})}catch(e){}
})()}catch(e){console.error('R34',e)}

//#endregion [game 001730]

//#region [game 001760] รอบที่ 39: ระบบทีม (หัวหน้าเรียกและลากลูกทีมไปด้วยได้) และกุญแจเรือเหาะ (ขึ้นเรือของ…
try{(()=>{/* ===== รอบที่ 39: ระบบทีม (หัวหน้าเรียกและลากลูกทีมไปด้วยได้) และกุญแจเรือเหาะ (ขึ้นเรือของผู้อื่นได้เมื่อได้รับอนุญาต) =====
   ใช้ช่องข้อความส่วนตัวเดิมส่งคำสั่งระบบ (ขึ้นต้นด้วยอักขระซ่อน + XT เครื่องรุ่นเก่าไม่แสดงเป็นแชท) ไม่เพิ่มกฎฐานข้อมูล
   S.pty = {id:รหัสหัวหน้า, ln:ชื่อหัวหน้า, m:[{u,n}] สมาชิกรวมหัวหน้า, auto:หัวหน้าเปิดนำทีม, fol:สมาชิกยอมให้ลาก, t:เวลา}
   S.keys = กุญแจที่เราให้คนอื่น {รหัส:ชื่อ}  S.gk = กุญแจที่เราถือ {รหัสเจ้าของ:ชื่อ}  S.gst = กำลังเป็นแขกบนเรือของใคร {o,t,x,y,z,n} */
 const PX='⁣X~',/* รอบที่ 44: เดิมใช้ XT ซ้ำกับรหัสส่งของของระบบเดิม ทำให้ส่งของและเก็บของที่คนอื่นทิ้งไม่ได้ */MAXM=5,SH=window.__SHIP;
 const MPo=()=>{try{return HOOK.vc().MP}catch(e){return null}},me=()=>{try{const m=MPo();return m&&m.auth&&m.auth.currentUser?m.auth.currentUser.uid:''}catch(e){return ''}};
 const myN=()=>String(S.pname||'ผู้ฝึกตน').slice(0,20),cn=n=>String(n==null?'':n).replace(/[|:;,⁣]/g,'').slice(0,20)||'ผู้ฝึกตน';
 const P=()=>{const p=S.pty;if(!p||typeof p!=='object'||typeof p.id!=='string'||!Array.isArray(p.m)||!(Date.now()-(p.t||0)<43200000)){if(p)delete S.pty;return null}return p};
 const KS=()=>{if(!S.keys||typeof S.keys!=='object')S.keys={};return S.keys},GK=()=>{if(!S.gk||typeof S.gk!=='object')S.gk={};return S.gk};
 const isLead=()=>{const p=P();return !!p&&p.id===me()},others=()=>{const p=P(),u=me();return p?p.m.filter(a=>a.u!==u):[]};
 const sv=()=>{try{save()}catch(e){}},snd=(k,g,at)=>{try{snd18(k,g,at)}catch(e){}};
 /* ----- ส่งคำสั่ง: กล่องข้อความส่วนตัวมีช่องเดียวต่อผู้ส่ง จึงเข้าคิวส่งทีละข้อความ ห่างกัน 1.3 วินาทีต่อผู้รับ ----- */
 const Q={};let lastErr=0;
 function ctl(to,ty,pl){if(!to||to===me())return;(Q[to]=Q[to]||[]).push(PX+ty+'|'+String(pl==null?'':pl).slice(0,110));if(Q[to].length>12)Q[to].splice(0,Q[to].length-12)}
 setInterval(async()=>{try{const m=MPo(),u=me();if(!m||!u||!m.ready||window.__MP_OFF)return;const rd=m.rt;
   for(const to of Object.keys(Q)){const t=Q[to].shift();if(!Q[to].length)delete Q[to];if(!t)continue;
    rd.set(rd.ref(m.rdb,'pm/'+to+'/'+u),{n:myN(),m:t,t:rd.serverTimestamp()}).catch(e=>{const n=Date.now();if(n-lastErr>60000){lastErr=n;say('ส่งคำสั่งทีมไม่สำเร็จ ตรวจการเชื่อมต่อ แล้วลองใหม่')}})}}catch(e){}},1300);
 const all=(ty,pl)=>others().forEach(a=>ctl(a.u,ty,pl));
 /* ----- ทีม ----- */
 let INV=null;
 function roster(){const p=P();return p?p.m.map(a=>a.n+(a.u===p.id?' (หัวหน้า)':'')).join(' , '):''}
 function mkParty(){if(!P())S.pty={id:me(),ln:myN(),m:[{u:me(),n:myN()}],auto:0,fol:1,t:Date.now()};return S.pty}
 function leaveLocal(msg){delete S.pty;sv();if(msg)say(msg)}
 function invite(v){const u=me();if(!u)return say('ยังไม่ได้เชื่อมต่อเซิร์ฟเวอร์ ตั้งทีมไม่ได้');if(P()&&!isLead())return say('เฉพาะหัวหน้าทีมชวนคนเพิ่มได้');const p=mkParty();
  if(p.m.length>=MAXM)return say('ทีมเต็มแล้ว รับได้ '+MAXM+' คน');if(p.m.some(a=>a.u===v.id))return say(v.n+' อยู่ในทีมแล้ว');p.t=Date.now();(p.inv=p.inv||{})[v.id]=Date.now();sv();ctl(v.id,'I',cn(myN()));snd('tap',.5);say('ส่งคำชวนเข้าทีมถึง '+v.n+' แล้ว รอตอบรับ')}
 function byName(){ask('พิมพ์ชื่อผู้เล่นที่จะชวนเข้าทีม',async v=>{mode='play';const nm=String(v||'').trim().toLowerCase();if(!nm)return say('ยกเลิก');
   try{const V=HOOK.vc(),M=V.MP,u=me();if(!u||!M||!M.rt)return say('ยังไม่ได้เชื่อมต่อเซิร์ฟเวอร์');const snap=await M.rt.get(M.rt.ref(M.rdb,'presence')),n0=V.srvNow(),F={};
    snap.forEach(cs=>{cs.forEach(us=>{const q=us.val();if(!q||us.key===u||typeof q.t!=='number'||q.t<n0-90000)return;const n=String(q.n||'');if(n.toLowerCase().indexOf(nm)>=0)F[us.key]=n})});
    const ids=Object.keys(F);if(!ids.length)return say('ไม่พบผู้เล่นออนไลน์ที่ชื่อมีคำว่า '+v);
    const ex=ids.find(id=>F[id].toLowerCase()===nm);if(ex||ids.length===1){const id=ex||ids[0];return invite({id,n:F[id]})}
    menu('พบ '+ids.length+' คน เลือกคนที่จะชวน',ids.slice(0,20).map(id=>({t:F[id],id})),{ent:y=>{mode='play';mn=null;invite({id:y.id,n:F[y.id]})}})}catch(e){say('ค้นหาผู้เล่นไม่สำเร็จ ลองใหม่อีกครั้ง')}})}
 function pullPos(){const z=zoneAt(S.x,S.y);if(!z)return null;if(/^bd_sh/.test(z.id)&&S.shp&&!S.gst)return[S.shp.x,S.shp.y+1,S.shp.z,2];if(z.inn||/^(bd_|ps_)/.test(z.id))return null;return[S.x,S.y,z.id,0]}
 function pull(auto){if(!isLead())return;const q=pullPos();if(!q){if(!auto)say('อยู่ในที่ส่วนตัว เรียกทีมมาที่นี่ไม่ได้ ออกไปข้างนอกก่อน');return false}if(!others().length){if(!auto)say('ยังไม่มีลูกทีม');return false}
  all('P',q[0]+','+q[1]+','+q[2]+','+(q[3]||(auto?1:0)));if(!auto){snd('gong',.5);say('เรียกลูกทีม '+others().length+' คนมาหาแล้ว')}return true}
 function doPull(x,y,zid,fl){const p=P(),z=Z.find(a=>a.id===zid);if(!p||!z||!Number.isFinite(x)||!Number.isFinite(y))return;const zz=zoneAt(x,y);if(!zz||zz.id!==zid||z.inn||/^(bd_|ps_)/.test(zid))return;
  if(p.fol===0)return;if(!(S.hp>0)||TB.on||mode!=='play'&&mode!=='menu')return;if(S.gst&&S.gst.o===p.id&&fl===2)return;
  if((z.min||0)>S.step&&!godOn())return say('หัวหน้าทีมไป '+z.n+' เจ้าต้องถึง'+realmName(z.min)+'ก่อน');
  const cz=zoneAt(S.x,S.y);if(cz&&cz.id===zid&&Math.hypot(S.x-x,S.y-y)<=6&&fl!==2)return;
  if(mode==='menu'){mode='play';mn=null}try{if(CAST.on)castCancel('ตามหัวหน้าทีม')}catch(e){}if(S.gst)delete S.gst;
  let px=x,py=y;for(const d of [[1,0],[-1,0],[0,1],[1,1],[-1,1],[2,0],[-2,0],[0,2]]){const a=x+d[0],b=y+d[1],q=zoneAt(a,b);if(q&&q.id===zid&&!solidAt(a,b)){px=a;py=b;break}}
  posAllow(3000);S.x=px;S.y=py;S.med=false;walk=false;target=null;try{posNote()}catch(e){}snd('whoosh',.5);sv();
  say('หัวหน้าทีม '+p.ln+' พาทีมมาที่ '+z.n+' '+locTxt(S.x,S.y));
  if(fl===2)setTimeout(()=>{try{const f=W.find(w=>w.shf===p.id);if(f)gEnter(f,1)}catch(e){}},1500)}
 /* หัวหน้าเปิดนำทีม: ย้ายเขตหรือไปไกลเกิน 25 ก้าว ลูกทีมถูกพาตามมาเอง (ลูกทีมที่อยู่บนเรือของหัวหน้าไปกับเรืออยู่แล้ว) */
 let lp=null;setInterval(()=>{try{const p=P();if(!p||!isLead()||!p.auto||!others().length)return;const q=pullPos();if(!q)return;
   if(lp&&lp[2]===q[2]&&lp[3]===q[3]&&Math.hypot(lp[0]-q[0],lp[1]-q[1])<25)return;if(pull(1))lp=q}catch(e){}},4000);
 /* ----- รับคำสั่ง ----- */
 function onCtl(from,fn,ty,pl,age){fn=cn(fn);const p=P(),u=me();
  if(ty==='U'){try{if(window.__PWCTL)window.__PWCTL(from,fn,pl,age)}catch(e){bugLog('แขกโลกใบเล็ก',(e&&e.message)||String(e))}return}/* รอบ 134: แขกโลกใบเล็ก */
  if(ty==='V'){try{if(window.__HGCTL)window.__HGCTL(from,fn,pl,age)}catch(e){bugLog('แขกคฤหาสน์',(e&&e.message)||String(e))}return}/* รอบ 132: แขกคฤหาสน์เซียน */
  if(ty==='S'){try{if(window.__JDCTL)window.__JDCTL(from,fn,pl,age)}catch(e){bugLog('ยันต์เรียกสหาย',(e&&e.message)||String(e))}return}/* รอบ 294: ยันต์เรียกสหายของร้านหยก */
  if(ty==='W'||ty==='Y'){try{if(p&&p.m.some(a=>a.u===from)&&window.__SWCTL)window.__SWCTL(from,fn,ty,pl,age)}catch(e){bugLog('สงครามสำนัก',(e&&e.message)||String(e))}return}/* รอบที่ 63: W แต้มทีม Y คนที่ทำร้ายทีม */
  if(ty==='I'){if(age>120000)return;if(p&&p.m.length>1)return ctl(from,'N','b');if(p)delete S.pty;/* ทีมที่มีแต่ตัวเอง (เคยกดชวนแล้วไม่มีใครรับ) ไม่นับว่ามีทีม */INV={from,n:fn,t:Date.now()};snd('ring',.6);return say(fn+' ชวนเจ้าเข้าทีม กด T เพื่อตอบรับหรือปฏิเสธ',1)}
  if(ty==='A'){if(!p||!isLead()||!p.inv||!(Date.now()-(p.inv[from]||0)<300000))return ctl(from,'K','');delete p.inv[from];if(p.m.some(a=>a.u===from))return;if(p.m.length>=MAXM)return ctl(from,'K','f');
   ctl(from,'J',cn(myN()));p.m.forEach(a=>{if(a.u!==u){ctl(a.u,'M',from+':'+fn);ctl(from,'M',a.u+':'+cn(a.n))}});p.m.push({u:from,n:fn});p.t=Date.now();sv();snd('levelup',.5);return say(fn+' เข้าทีมแล้ว ตอนนี้มี '+p.m.length+' คน',1)}
  if(ty==='N'){if(p&&isLead()&&p.inv)delete p.inv[from];return say(fn+(pl==='b'?' อยู่ในทีมอื่นแล้ว':' ปฏิเสธคำชวนเข้าทีม'),1)}
  if(ty==='J'){if(p&&p.id!==from&&p.m.length>1)return;const old=p&&p.id===from?p.m:[];S.pty={id:from,ln:cn(pl)||fn,m:[{u:from,n:cn(pl)||fn},{u,n:myN()}].concat(old.filter(a=>a.u!==from&&a.u!==u)),auto:0,fol:1,t:Date.now()};INV=null;sv();snd('levelup',.5);return say('เข้าทีมของ '+S.pty.ln+' แล้ว'+hintS('ptyj','กด T ดูรายชื่อและตั้งค่า',''),1)}
  if(ty==='M'){const i=pl.indexOf(':');if(i<1)return;const id=pl.slice(0,i),n=cn(pl.slice(i+1));if(!p){if(INV&&INV.from===from){S.pty={id:from,ln:fn,m:[{u:from,n:fn},{u,n:myN()},{u:id,n}],auto:0,fol:1,t:Date.now()};sv()}return}if(p.id!==from||p.m.some(a=>a.u===id)||p.m.length>=MAXM+1)return;p.m.push({u:id,n});sv();return say(n+' เข้าทีมแล้ว')}
  if(ty==='X'){if(!p||p.id!==from)return;const a=p.m.find(q=>q.u===pl);if(!a)return;p.m=p.m.filter(q=>q.u!==pl);sv();return say(a.n+' ออกจากทีมแล้ว')}
  if(ty==='L'){if(!p||!isLead())return;const a=p.m.find(q=>q.u===from);if(!a)return;p.m=p.m.filter(q=>q.u!==from);sv();all('X',from);return say(a.n+' ออกจากทีมแล้ว',1)}
  if(ty==='K'){if(p&&p.id===from)return leaveLocal(pl==='f'?'ทีมเต็มแล้ว เข้าไม่ได้':'เจ้าถูกนำออกจากทีมของ '+p.ln);if(!p&&INV&&INV.from===from){INV=null;return say('คำชวนเข้าทีมหมดอายุแล้ว')}return}
  if(ty==='D'){if(p&&p.id===from)leaveLocal('หัวหน้ายุบทีมแล้ว');return}
  if(ty==='P'){if(!p||p.id!==from||age>20000)return;const a=pl.split(',');return doPull(+a[0],+a[1],String(a[2]||''),+a[3]||0)}
  if(ty==='G'){if(age>600000)return;GK()[from]=fn;sv();snd('ring',.6);return say(fn+' ให้กุญแจเรือเหาะแก่เจ้า ขึ้นเรือที่ประตูเรือของเขาได้',1)}
  if(ty==='H'){if(GK()[from]){delete GK()[from];sv();if(S.gst&&S.gst.o===from&&!related(from))gOut('เจ้าของเรือเก็บกุญแจคืนแล้ว');else say(fn+' เก็บกุญแจเรือเหาะคืนแล้ว',1)}return}}
 const hookPM=()=>{const X=window.__XF;if(!X||X._pty)return;const o=X.pm;X._pty=1;X.pm=function(id,v){try{if(v&&typeof v.m==='string'&&v.m.slice(0,3)===PX){const b=v.m.slice(3),i=b.indexOf('|');if(i>0){let age=0;try{age=Math.max(0,HOOK.srvNow()-v.t)}catch(e){}onCtl(String(id),v.n,b.slice(0,i),b.slice(i+1),age)}return true}}catch(e){bugLog('ระบบทีม',(e&&e.message)||String(e));return true}return typeof o==='function'?o.apply(this,arguments):false}};
 hookPM();setTimeout(hookPM,3000);setInterval(hookPM,15000);
 /* รอบ 122: ทีมรวน (ผู้พัฒนาแจ้ง: บางทีคนในทีมตีกันเอง ออกแล้วเข้าใหม่ไม่ได้อยู่ในทีมแต่ชื่อยังอยู่)
    สาเหตุ 1) สมาชิกแต่ละเครื่องจำทีมเอง ส่งคำสั่งผ่านกล่องข้อความที่มีช่องเดียวต่อผู้ส่ง คนที่ออฟไลน์ได้แค่ข้อความสุดท้าย คำสั่งเข้าทีมหรือยุบทีมจึงหาย
    2) ทีมหมดอายุเองใน 12 ชั่วโมงหลังเหตุการณ์ล่าสุด แต่ละเครื่องหมดไม่พร้อมกัน ฝั่งหนึ่งยังมีชื่อ อีกฝั่งไม่มีทีมแล้ว จึงตีกันได้
    แก้: ทุกเครื่องประกาศรหัสทีมของตัวเองในช่อง online และ presence (tm) หัวหน้าตรวจทุก 15 วินาที สมาชิกที่ออนไลน์แต่ไม่ได้อยู่ทีมนี้เกิน 150 วินาที เอาชื่อออก
    สมาชิกที่หัวหน้าไม่ได้นำทีมนี้แล้ว ออกจากทีมให้เอง ทีมที่ยังเล่นด้วยกันต่ออายุเอง เป้าที่ประกาศว่าอยู่ทีมเดียวกับเราไม่ถูกตี */
 window.__PTYID=()=>{try{const p=P();return p&&p.m.length>1?p.id:''}catch(e){return ''}};
 const TMG122={};const TM122={n:0,drop:0,left:0,renew:0,err:0};window.__TM122=TM122;
 setInterval(()=>{try{const O=window.__ONL93,p=P(),u=me();TM122.n++;if(!p||!u||!O||!O.cur||Date.now()-(O.t||0)>240000)return;const now=Date.now(),seen=id=>O.cur[id];
   if(isLead()){p.m.filter(a=>a.u!==u).forEach(a=>{const c=seen(a.u);if(!c||typeof c.tm!=='string'){delete TMG122[a.u];return}if(c.tm===p.id){delete TMG122[a.u];return}
     if(!TMG122[a.u])TMG122[a.u]=now;else if(now-TMG122[a.u]>150000){delete TMG122[a.u];p.m=p.m.filter(q=>q.u!==a.u);TM122.drop++;sv();all('X',a.u);say(a.n+' ไม่ได้อยู่ในทีมแล้ว เอาชื่อออกจากรายชื่อทีม',1)}})}
   else{const c=seen(p.id);if(c&&typeof c.tm==='string'){if(c.tm===p.id)delete TMG122[p.id];else if(!TMG122[p.id])TMG122[p.id]=now;else if(now-TMG122[p.id]>150000){delete TMG122[p.id];TM122.left++;leaveLocal('ทีมของ '+p.ln+' ยุบไปแล้ว หรือเจ้าไม่ได้อยู่ในทีมนั้นแล้ว ออกจากทีมให้แล้ว')}}}
   if(now-(p.t||0)>3600000&&p.m.some(a=>a.u!==u&&seen(a.u)&&seen(a.u).tm===p.id)){p.t=now;TM122.renew++;sv()}}catch(e){TM122.err++}},15000);
 CHK.push(()=>{const o=[];try{if(TM122.err>5)o.push('ทีม: ตัวตรวจทีมผิดพลาด '+TM122.err+' ครั้ง');const p=S.pty;if(p&&(!Array.isArray(p.m)||p.m.length>MAXM+1))o.push('ทีม: รายชื่อสมาชิกผิดรูป')}catch(e){}return o});
 /* ----- กุญแจและการเป็นแขกบนเรือเหาะของผู้อื่น ----- */
 const related=uid=>{const p=P();return !!(uid&&p&&p.m.some(a=>a.u===uid))};
 const canBoard=uid=>!!(GK()[uid]||related(uid));
 const shipOf=uid=>{try{return (window.__SHF.list()||[]).find(a=>a.uid===uid)||null}catch(e){return null}};
 const gPerm=o=>{try{const s=window.__STOF&&o?window.__STOF(o.hl):null;if(s&&window.__GPTXT)return window.__GPTXT(s.m)+((s.m&1)?' กด D นั่งหางเสือขับเรือได้':'')}catch(e){}return 'ห้องต่างๆ และการขับเรือ ใช้ได้เมื่อเจ้าของเรืออนุญาต'};/* รอบ 198: เดิมบอกว่าห้องใช้ได้เฉพาะเจ้าของ แม้เจ้าของอนุญาตแล้ว */
 function gEnter(f,quiet){const uid=f.shf,o=shipOf(uid);if(!o||!o.sb)return say('ไม่พบข้อมูลเรือลำนี้ ลองใหม่อีกครั้ง');const t=Math.max(1,Math.min(4,+o.sb[0]||1));
  if(!canBoard(uid)){snd('tap',.6);return say(f.fn+' ประตูปิดอยู่ ต้องมีกุญแจหรืออยู่ทีมเดียวกับเจ้าของ')}
  if(TB.on)return say('ทัณฑ์สายฟ้ากำลังจะมา ขึ้นเรือไม่ได้');if(String(o.sb[3]).slice(0,2)==='F:')return say('เรือลำนี้กำลังแล่นอยู่กลางฟ้า ขึ้นไม่ได้ รอเรือจอดก่อน');const R=SH.IN(t);if(!R||!R.ex)return;
  S.gst={o:uid,t,x:f.x,y:f.y,z:f.z,n:String(f.fn||'เรือเหาะ').slice(0,60)};posAllow(2500);try{if(CAST.on)castCancel('ขึ้นเรือ')}catch(e){}S.x=R.ex[0];S.y=R.ex[1]-1;S.f=0;S.med=false;walk=false;target=null;try{posNote()}catch(e){}
  if(!drP('bd_sh'+t)){if(!sfxK('shipdoor'))snd('door',.6);try{mp18('door')}catch(e){}}sv();
  say('ขึ้น'+S.gst.n+'ในฐานะแขก มี '+SH.DECK[t].length+' ชั้น '+gPerm(o)+' กด X ลงจากเรือ')}
 const sfxK=k=>{try{return snd18(k,.75)}catch(e){return false}};
 window.__GSTSB=()=>{try{const g=S.gst;if(!g)return null;const o=shipOf(g.o);return o&&o.sb?o.sb:null}catch(e){return null}};window.__GSTMOV=()=>{const b=window.__GSTSB();return!!(b&&String(b[3]).slice(0,2)==='F:')};function gOut(msg){const g=S.gst;if(!g)return;if(window.__GSTMOV()&&!/สิทธิ์/.test(String(msg||'')))return say('เรือกำลังแล่นอยู่กลางฟ้า ลงจากเรือไม่ได้ รอเรือจอดก่อน');const o=shipOf(g.o);let x=g.x,y=g.y,zid=g.z;if(o&&o.sb&&String(o.sb[3]).slice(0,2)!=='F:'&&Number.isInteger(+o.sb[1])){x=+o.sb[1];y=+o.sb[2];zid=String(o.sb[3])}
  let zz=zoneAt(x,y+1);{const q=window.__SHNEAR?window.__SHNEAR(x,y+1,zz?zz.id:zid):null;if(q){x=q[0];y=q[1]-1;zz=zoneAt(x,y+1)}else if(!zz){x=SP0[0];y=SP0[1]-1;zz=zoneAt(x,y+1)}}/* รอบที่ 67: แขกลงจากเรือก็ลงพื้นที่ยืนได้ใกล้เรือ */delete S.gst;posAllow(3000);S.x=x;S.y=y+1;S.f=4;S.med=false;walk=false;target=null;try{posNote()}catch(e){}if(!drP('bd_sh'+g.t)){snd('door',.6);try{mp18('door')}catch(e){}}sv();
  say((msg?msg+' ':'')+'ลงจากเรือแล้ว ยืนอยู่ที่ '+(zz?zz.n+' '+locTxt(S.x,S.y):''))}
 window.__GOUT=m=>gOut(m);
 const inDeck=()=>{const z=zoneAt(S.x,S.y);return !!(z&&/^bd_sh/.test(z.id))};
 setInterval(()=>{try{const g=S.gst;if(!g)return;if(!inDeck()){delete S.gst;return}if(!canBoard(g.o))return gOut('ไม่มีสิทธิ์อยู่บนเรือลำนี้แล้ว')}catch(e){}},3000);
 const _en=A.enter;A.enter=function(){try{const z=zoneAt(S.x,S.y);
   if(S.gst&&inDeck()){const R=SH.IN(S.gst.t);if(z.id===SH.dkZ(S.gst.t,1)&&Math.hypot(S.x-R.ex[0],S.y-R.ex[1])<=1.6)return gOut();
    {const rw=W.find(w=>w.shr&&w.z===z.id&&Math.hypot(w.x-S.x,w.y-S.y)<=2);if(rw)return window.__GROOM?window.__GROOM(rw.shr):say('เจ้าเป็นแขกบนเรือลำนี้ ห้องนี้ใช้ได้เฉพาะเจ้าของเรือ')}
    if(W.some(w=>(w.shipOut||w.shipIn)&&w.z===z.id&&Math.hypot(w.x-S.x,w.y-S.y)<=1.6))return gOut()}
   else if(z&&!S.gst){const f=W.find(q=>q.shf&&q.z===z.id&&Math.hypot(q.x-S.x,q.y-S.y)<=1.5);if(f)return gEnter(f)}}catch(e){bugLog('ระบบทีม',(e&&e.message)||String(e))}
  return _en.apply(this,arguments)};
 function keyMenu(){const K=KS(),L=[],u=me();let near=[];try{near=(HOOK.vc().liveList()||[]).filter(v=>v&&v.id&&v.id!==u&&!String(v.id).includes('~'))}catch(e){}
  Object.keys(K).forEach(id=>L.push({t:'เก็บกุญแจคืนจาก '+K[id],rv:id}));const seen={};others().concat(near.map(v=>({u:v.id,n:v.n}))).forEach(a=>{if(!a.u||K[a.u]||seen[a.u])return;seen[a.u]=1;L.push({t:'ให้กุญแจเรือเหาะแก่ '+a.n,gv:a.u,n:a.n})});
  Object.keys(GK()).forEach(id=>L.push({t:'กุญแจที่เจ้าถือ: เรือของ '+GK()[id],i:1}));
  if(!L.length){mode='play';mn=null;return say('ไม่มีผู้เล่นอยู่ใกล้ให้มอบกุญแจ')}
  menu('กุญแจเรือเหาะ',L,{ent:x=>{if(x.i)return say(x.t);mode='play';mn=null;if(x.rv){const n=K[x.rv];delete K[x.rv];sv();ctl(x.rv,'H','');return say('เก็บกุญแจคืนจาก '+n+' แล้ว')}
    if(Object.keys(K).length>=20)return say('ให้กุญแจได้ไม่เกิน 20 คน');K[x.gv]=cn(x.n);sv();ctl(x.gv,'G','');snd('ring',.5);say('ให้กุญแจเรือเหาะแก่ '+x.n+' แล้ว เขาขึ้นเรือของเจ้าได้')}})}
 /* ----- เมนูทีม ปุ่ม T ----- */
 const _pt=A.party;
 A.party=function(){const p=P(),u=me(),L=[];let near=[];try{near=(HOOK.vc().liveList()||[]).filter(v=>v&&v.id&&v.id!==u&&!String(v.id).includes('~')&&!(p&&p.m.some(a=>a.u===v.id)))}catch(e){}
  if(S.gst&&inDeck())L.push({t:'ลงจาก'+S.gst.n,a:'out'});
  if(INV&&Date.now()-INV.t<300000&&(!p||p.m.length<=1)){L.push({t:'ตอบรับคำชวนเข้าทีมของ '+INV.n,a:'acc'},{t:'ปฏิเสธคำชวนของ '+INV.n,a:'dec'})}
  if(p){L.push({t:'รายชื่อทีม '+p.m.length+' คน: '+roster(),a:'ros'});
   if(isLead()){L.push({t:'เรียกลูกทีมทุกคนมาหาเจ้าตอนนี้',a:'pull'},{t:'นำทีม ตอนนี้'+(p.auto?'เปิด ลูกทีมถูกพาตามเมื่อเจ้าย้ายเขตหรือไปไกล':'ปิด')+' กดเพื่อสลับ',a:'auto'});
    near.forEach(v=>L.push({t:'ชวน '+v.n+' เข้าทีม',inv:v}));others().forEach(a=>L.push({t:'นำ '+a.n+' ออกจากทีม',kick:a}));L.push({t:'ยุบทีม',a:'dis'})}
   else L.push({t:'ยอมให้หัวหน้าพาไป ตอนนี้'+(p.fol===0?'ปิด':'เปิด')+' กดเพื่อสลับ',a:'fol'},{t:'ออกจากทีม',a:'leave'})}
  else near.forEach(v=>L.push({t:'ตั้งทีมและชวน '+v.n,inv:v}));
  if(!p||isLead())L.push({t:'ชวนด้วยชื่อ พิมพ์ชื่อผู้เล่นที่ออนไลน์อยู่ (อยู่ไกลก็ชวนได้)',a:'name'});
  L.push({t:'กุญแจเรือเหาะ ให้หรือเก็บคืน',a:'key'},{t:'สิทธิ์ของแขกบนเรือของเจ้า ขับเรือ และใช้ห้องต่างๆ',a:'gdrv'},{t:'ฟังวิธีใช้ทีมและกุญแจ',a:'help'},{t:'ดูความพร้อมสู้บอสใกล้ตัว',a:'boss'});
  menu('ทีม'+(p?' ของ '+p.ln:' ยังไม่มีทีม'+(near.length?'':' ไม่มีผู้เล่นอยู่ใกล้ให้ชวน')),L,{ent:x=>{mode='play';mn=null;const p=P();
   if(x.inv)return invite(x.inv);if(x.kick){if(!p||!isLead())return;p.m=p.m.filter(a=>a.u!==x.kick.u);sv();ctl(x.kick.u,'K','');all('X',x.kick.u);return say('นำ '+x.kick.n+' ออกจากทีมแล้ว')}
   switch(x.a){case 'name':return byName();case 'out':return gOut();case 'acc':if(!INV)return;if(S.pty&&S.pty.m.length<=1)delete S.pty;ctl(INV.from,'A','');return say('ตอบรับแล้ว รอหัวหน้าทีมยืนยันสักครู่');case 'dec':if(INV){ctl(INV.from,'N','');INV=null}return say('ปฏิเสธคำชวนแล้ว');
    case 'ros':return say('ทีมของ '+p.ln+' มี '+p.m.length+' คน '+roster());case 'pull':return pull(0);
    case 'auto':p.auto=p.auto?0:1;lp=null;sv();return say(p.auto?'เปิดนำทีมแล้ว ลูกทีมถูกพาตามเจ้าเอง':'ปิดนำทีมแล้ว');
    case 'fol':p.fol=p.fol===0?1:0;sv();return say(p.fol===0?'ปิดแล้ว หัวหน้าพาเจ้าไปไม่ได้':'เปิดแล้ว หัวหน้าเรียกและพาเจ้าไปด้วยได้');
    case 'leave':ctl(p.id,'L','');return leaveLocal('ออกจากทีมแล้ว');case 'dis':all('D','');return leaveLocal('ยุบทีมแล้ว');case 'key':return keyMenu();case 'gdrv':if(window.__GPERM)return window.__GPERM();if(!S.shpm||typeof S.shpm!=='object')S.shpm={};S.shpm.drive=S.shpm.drive?0:1;sv();try{HOOK.vc().MP.lastW=0}catch(e){}snd('tap',.5);return say(S.shpm.drive?'อนุญาตให้แขกบนเรือขับเรือของเจ้าแล้ว แขกกด D นั่งหางเสือได้':'ไม่อนุญาตให้แขกขับเรือแล้ว');
    case 'help':return readL('วิธีใช้ทีม',['ทีมมีได้ '+MAXM+' คน กด T ชวนผู้เล่นที่อยู่ใกล้ เขากด T ตอบรับ','หัวหน้าเรียกลูกทีมมาหาได้ทุกเมื่อ','เปิดนำทีม ลูกทีมถูกพาตามเองเมื่อย้ายเขต','คนในทีมขึ้นเรือเหาะของกันและกันได้ เจ้าของขับไปไหนคนบนเรือไปด้วย','คนนอกทีมต้องได้กุญแจจากเจ้าของเรือก่อน ให้ได้ในเมนูนี้']);
    case 'boss':return typeof _pt==='function'?_pt.apply(A,[]):null}}})};
 window.__PTY={vis:(v,z)=>{try{const cz=zoneAt(S.x,S.y);if(!cz||cz.id!==z||!/^bd_sh/.test(z))return false;const id=String(v.id).split('~')[0];return related(id)||!!GK()[id]||!!KS()[id]}catch(e){return false}},P,onCtl,ctl,gEnter,gOut,Q,canBoard,inv:()=>INV,mine:uid=>!!(uid&&(related(uid)||KS()[uid]))/* รอบ 198: เครื่องเจ้าของรับหางเสือเฉพาะคนในทีมหรือคนที่ถือกุญแจเรือ */};
 if(MAIN.some(m=>m[1]==='KeyT'))MAIN.forEach(m=>{if(m[1]==='KeyT')m[0]='ทีม ชวน เรียกทีม และกุญแจเรือ (T)'});else MAIN.push(['ทีม ชวน เรียกทีม และกุญแจเรือ (T)','KeyT']);try{renderMob()}catch(e){}
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{const p=S.pty;if(p&&(typeof p.id!=='string'||!Array.isArray(p.m)||p.m.some(a=>!a||typeof a.u!=='string'))){delete S.pty;fx.push(['pty','ข้อมูลทีมเสีย ล้างแล้ว'])}['keys','gk'].forEach(k=>{if(S[k]&&(typeof S[k]!=='object'||Array.isArray(S[k]))){delete S[k];fx.push(['pty','ข้อมูลกุญแจเสีย ล้างแล้ว'])}})});
 CHK.push(()=>{const o=[];if(typeof A.party!=='function'||!window.__PTY)o.push('ระบบทีม: เมนูทีมไม่พร้อม');const p=S.pty;if(p&&Array.isArray(p.m)&&p.m.length>MAXM+1)o.push('ระบบทีม: สมาชิกเกินกำหนด');return o});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-11',c:[C_SYS],h:'ระบบทีม หัวหน้าพาทีมไปด้วยได้ และกุญแจเรือเหาะ',t:'กด T ตั้งทีม ชวนคน เรียกทีม ให้กุญแจเรือ',x:[
  'กด T เปิดเมนูทีม ชวนผู้เล่นที่อยู่ใกล้ หรือชวนด้วยการพิมพ์ชื่อ (อยู่ไกลก็ชวนได้) ทีมละ 5 คน คนถูกชวนกด T เพื่อตอบรับ',
  'หัวหน้าทีมเรียกลูกทีมทุกคนมาหาได้ทุกเมื่อ หรือเปิดนำทีม พอหัวหน้าย้ายเขตหรือไปไกล ลูกทีมถูกพาตามมาเอง ลูกทีมปิดการถูกพาได้ในเมนูทีม',
  'เรือเหาะมีกุญแจแล้ว คนในทีมเดียวกันขึ้นเรือของกันและกันได้ คนนอกทีมต้องได้กุญแจจากเจ้าของ ให้และเก็บกุญแจคืนได้ในเมนูทีม เดินไปที่ประตูเรือแล้วกด Enter เพื่อขึ้น',
  'เจ้าของขับเรือหรือเดินทางไกล คนที่อยู่บนเรือไปด้วย ลงจากเรือที่ประตูทางออกหรือกด T เลือกลงจากเรือ แขกใช้ห้องในเรือไม่ได้ และบนเรือเห็นกันเฉพาะคนในทีมหรือคนที่ถือกุญแจ']})}catch(e){}
})()}catch(e){console.error('R39',e);try{bugLog('รอบที่ 39','ระบบทีมไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001760]

//#region [game 001770] รอบที่ 41: สั่งงานผู้ติดตามรายคน ส่งไปแผนที่อื่นได้ (วาร์ปไปเอง) เลือกสถานที่และงาน …
try{(()=>{/* รอบที่ 41: สั่งงานผู้ติดตามรายคน ส่งไปแผนที่อื่นได้ (วาร์ปไปเอง) เลือกสถานที่และงาน สั่งคนถัดไปคนก่อนหน้าทำงานต่อ */
 const F=window.__FOCMD;if(!F)throw new Error('ไม่พบระบบคำสั่งผู้ติดตาม');
 const JOB={guard:'เฝ้าอยู่ตรงนั้น',hunt:'ล่าอสูรในแผนที่นั้น',roam:'เดินเล่นทั่วแผนที่นั้น'};
 const cut=n=>String(n||'').replace(/ \(.*$/,'').slice(0,40);
 window.__FOPICK=function(){const L=F.FO().slice();if(!L.length){mode='play';mn=null;return say('ยังไม่มีผู้ติดตาม เลือกผู้ติดตามในเมนูสำนักก่อน')}
  menu('สั่งงานผู้ติดตาม เลือกคน',L.map(o=>({t:o.fn+(o.cmd&&o.cmd.m?' ตอนนี้ '+F.txt(o):''),o})).concat(L.length>1?[{t:'สั่งทุกคนพร้อมกัน '+L.length+' คน',all:1}]:[]),{ent:x=>F.menu(x.all?L:[x.o])})};
 window.__FOFAR=function(L){const who=L.length>1?'ผู้ติดตามทุกคน':L[0].fn,cz=zoneAt(S.x,S.y);
  const ZL=Z.filter(z=>z&&!z.inn&&!/^(bd_|ps_)/.test(z.id)&&(z.min||0)<=S.step&&(!cz||z.id!==cz.id));
  if(!ZL.length){mode='play';mn=null;return say('ยังไม่มีแผนที่อื่นที่เจ้าเข้าได้')}
  menu('ส่ง'+who+'ไปแผนที่ไหน',ZL.map(z=>({t:z.n+(z.safe?' (เขตปลอดภัย)':''),z})),{ent:x=>{const z=x.z,P=W.filter(w=>w.z===z.id&&w.n&&!w.lm&&!w.shd&&!w.shf&&!w.fo&&!w.shipIn&&Number.isFinite(w.x)).slice(0,40);
   let cx=null,cy=null;if(Array.isArray(z.r)){const a=Math.round((z.r[0]+z.r[2])/2),b=Math.round((z.r[1]+z.r[3])/2),q=zoneAt(a,b);if(q&&q.id===z.id){cx=a;cy=b}}
   const it=[];if(cx!=null)it.push({t:'กลาง'+z.n,x:cx,y:cy,pl:'กลาง'+z.n});P.forEach(w=>it.push({t:cut(w.n),x:w.x,y:w.y,pl:cut(w.n)}));
   if(!it.length){mode='play';mn=null;return say(z.n+' ไม่มีจุดให้ส่งไป')}
   menu('ส่ง'+who+'ไปที่ไหนใน'+z.n,it,{ent:y=>{const jobs=[{t:'เฝ้าอยู่ตรงนั้น',j:'guard'},{t:'เดินเล่นทั่วแผนที่นั้น',j:'roam'}];if(!z.safe)jobs.splice(1,0,{t:'ล่าอสูรในแผนที่นั้น ของและแต้มเป็นของเจ้า',j:'hunt'});
    menu('ถึง '+y.pl+' แล้วให้ทำอะไร',jobs,{ent:w=>{mode='play';mn=null;F.set(L,{m:'go',x:y.x,y:y.y,z:z.id,pl:y.pl,then:w.j==='guard'?'':w.j},'จะวาร์ปไป '+z.n+' ที่ '+y.pl+' แล้ว'+JOB[w.j]+' จนกว่าท่านจะสั่งใหม่')}})}})}})};
 /* ถึงที่หมายแล้วเริ่มงานที่สั่ง */
 setInterval(()=>{try{F.FO().forEach(o=>{const c=o.cmd;if(!c||c.m!=='go'||!c.arr||!c.then||c.buy)return;const t=c.then,zo=Z.find(q=>q.id===o.z);c.then='';if(t==='hunt'&&zo&&zo.safe)return;
    F.set([o],{m:t,z:o.z},'ถึง '+(zo?zo.n:'')+' แล้ว เริ่ม'+(t==='hunt'?'ล่าอสูร':'เดินเล่นทั่วแผนที่'))})}catch(e){}},1000);
 CHK.push(()=>{const o=[];if(typeof window.__FOFAR!=='function'||typeof window.__FOPICK!=='function')o.push('คำสั่งผู้ติดตาม: เมนูสั่งงานรายคนไม่พร้อม');return o});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-11',c:[C_SYS],h:'สั่งงานผู้ติดตามรายคน ส่งไปแผนที่อื่นได้ และแก้บั๊กเรียกแล้วไม่มา',t:'กด Shift U เลือกสั่งงานผู้ติดตาม',x:[
  'กด Shift U เปิดเมนูสำนัก เลือกสั่งงานผู้ติดตาม เลือกคนที่จะสั่งได้ทีละคน หรือสั่งทุกคนพร้อมกัน สั่งคนถัดไปแล้วคนก่อนหน้าทำงานของตัวเองต่อ ไม่หยุด',
  'คำสั่งใหม่ ไปแผนที่อื่น เลือกแผนที่ เลือกสถานที่ แล้วเลือกงาน เฝ้าอยู่ตรงนั้น ล่าอสูร หรือเดินเล่น ผู้ติดตามวาร์ปไปเองและทำงานต่อแม้เจ้าอยู่แผนที่อื่น',
  'แก้บั๊ก: เรียกผู้ติดตามทุกคนมาข้างกาย เดิมคนที่มีงานค้างถูกเรียกมาแล้วเดินกลับไปทำงานต่อ ตอนนี้ทุกคนหยุดงาน มายืนรอข้างกาย ไม่เดินไปไหนจนกว่าเจ้าจะสั่งงานใหม่']})}catch(e){}
})()}catch(e){console.error('R41',e);try{bugLog('รอบที่ 41','คำสั่งผู้ติดตามไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001770]

//#region [game 001830] รอบที่ 50: สัตว์อสูรเลี้ยง (จับ เลี้ยง ขี่ ช่วยสู้ อัปความแข็งแกร่ง) แหวนเก็บอสูร (r…
try{(()=>{/* ===== รอบที่ 50: สัตว์อสูรเลี้ยง (จับ เลี้ยง ขี่ ช่วยสู้ อัปความแข็งแกร่ง) =====
 แหวนเก็บอสูร (ring_beast) ซื้อที่ร้านตีเหล็ก เก็บได้ 3 ตัว เรียกออกมาทีละ 1 ตัว
 จับ: อสูรต้องระดับต่ำกว่าเจ้า ไม่ใช่บอส ตีให้เลือดเหลือไม่เกิน 20% แล้วกด Shift+C โอกาสสำเร็จสูงขึ้นตามระดับที่ห่างและเลือดที่เหลือน้อย จับพลาดอสูรโกรธจัด
 ระดับพลังของสัตว์อสูร = ระดับของมันเอง (MRM) ได้แต้มฝึกฝนครึ่งหนึ่งจากอสูรที่สังหารตอนมันออกมาอยู่ด้วย เลื่อนระดับได้ถึงระดับของเจ้าของ
 อัปความแข็งแกร่ง (+0 ถึง +20) ใช้โอสถเลี้ยงอสูรกับวัตถุดิบอสูร แต่ละขั้นแรงขึ้น ทนขึ้น เร็วขึ้น
 ตายได้ (อสูรตัวอื่นตี หรือโดนลูกหลงตอนเจ้าสู้กับผู้เล่น) ฟื้นในแหวนหลัง 5 นาที
 ขี่ได้เฉพาะตัวใหญ่ (หมูป่า หมาป่า หมี เสือ วานร ราชสีห์ นก มังกร) Shift+E ขึ้นขี่ ลูกศรขึ้นค้างวิ่งไปข้างหน้า ลงถอย ซ้ายขวาเลี้ยว Escape ลงจากหลัง นกกับมังกรบินข้ามสิ่งกีดขวางได้
 เสียงทุกอย่างของสัตว์อสูรผู้เล่นรอบตัวได้ยิน (รหัสการกระทำ pa ph pd pc pb + ตำแหน่งสัตว์อสูรในช่อง pt ของข้อมูลตำแหน่ง) */
 const AU=window.__AUDIO||{};const MV=AU.MVOX||{};
 const BASE={rab:'rab',fox:'fox',boar:'boar',pboar:'boar',snake:'snake',bsnake:'snake',snake2:'snake',bsnake2:'snake',dsnake:'snake',dsnq:'snake',wolf:'wolf',king:'wolf',wolf2:'wolf',king2:'wolf',nwolf:'wolf',nking:'wolf',bwolf3:'wolf',bear:'bear',bear2:'bear',dbear:'bear',leo:'leo',leo2:'leo',nleo:'leo',ape:'ape',ape2:'ape',bkb3:'ape',phx:'phx',phx2:'phx',nphx:'phx',dphx:'phx',lion:'lion',lion2:'lion',ndrag:'drag',ddrag:'drag',spd3:'spd',sqn3:'spd'};Object.assign(BASE,window.__NL77B||{});/* รอบที่ 77: อสูรดินแดนใจกลางจับเลี้ยงได้เหมือนอสูรเดิม */
 const SP={rab:{a:.7,h:.8,v:1.25},fox:{a:.9,h:.9,v:1.2},boar:{a:1,h:1.3,v:1,ride:1,rs:150},snake:{a:1.2,h:.8,v:.8},wolf:{a:1.1,h:1,v:1.3,ride:1,rs:115},bear:{a:1.2,h:1.6,v:.8,ride:1,rs:170},leo:{a:1.3,h:1,v:1.4,ride:1,rs:100},ape:{a:1.25,h:1.4,v:.9,ride:1,rs:160},phx:{a:1.2,h:.9,v:1.5,ride:1,fly:1,rs:95},lion:{a:1.4,h:1.5,v:1.3,ride:1,rs:105},drag:{a:1.5,h:1.6,v:1.6,ride:1,fly:1,rs:85},spd:{a:1.1,h:.9,v:1.1}};
 const STMAX=20,CAP=3,REVIVE=300000,MATS=[['fur',5,2],['hide',10,-3],['scale',15,-8],['ore',20,-13]];
 const bossK=k=>(typeof BOSSES!=='undefined'&&BOSSES.includes(k))||!!(typeof BOSSREQ!=='undefined'&&BOSSREQ[k]);
 const spOf=k=>SP[BASE[k]||'wolf']||SP.wolf;
 const capOK=k=>!!MD[k]&&!!BASE[k];
 const gm=()=>{try{return isGM()}catch(e){return false}};
 const cap=()=>gm()?999:CAP;
 const nm0=k=>String((MD[k]&&MD[k].n)||k).replace(/ \(บอส\)$/,'');
 const rmOf=k=>Math.max(0,Math.min(R.length-1,MRM[k]!=null?MRM[k]:((MD[k]&&MD[k].lv)||1)-1));
 const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
 const sc=p=>1+.08*(p.st|0);
 const gro=(p,i)=>{const r0=rmOf(p.k);return Math.max(1,R[Math.max(p.rm,r0)][i]/Math.max(1,R[r0][i]))};
 const pAtk=p=>Math.max(1,Math.round((+(MD[p.k].atk0||MD[p.k].atk)||R[p.rm][0])*gro(p,0)*sc(p)));
 const pMhp=p=>Math.max(10,Math.round((+(MD[p.k].hp0||MD[p.k].hp)||R[p.rm][1])*gro(p,1)*sc(p)));
 const pDef=p=>Math.round((20+12*p.rm)*sc(p));
 const pHpT=p=>nShort(p.hp*hpU(p.rm),1)+' จาก '+nShort(pMhp(p)*hpU(p.rm),1);/* รอบ 320: เลือดที่อ่านให้ฟัง p.hp ในเซฟเป็นหน่วยก่อนคูณ */
 const pNeed=p=>R[p.rm][3]*3;/* สัตว์อสูรโตช้ากว่าผู้เล่น 3 เท่า */
 const pPow=p=>Math.max(0,Math.round(pAtk(p)+pDef(p)*3+pMhp(p)/20));
 const fol=p=>Math.max(70,Math.round(((HOOK.MAI&&HOOK.MAI.MSPD&&HOOK.MAI.MSPD[p.k])||300)*.55/spOf(p.k).v*(1-.015*(p.st|0))*(1-.003*p.rm)));
 const rideMs=p=>Math.max(60,Math.round((spOf(p.k).rs||150)*(1-.015*(p.st|0))*(1-.004*p.rm)));
 const canRide=p=>!!spOf(p.k).ride;const canFly=p=>!!spOf(p.k).fly;
 const F=n=>Math.round(n).toLocaleString('en-US');
 const tm=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+' นาที '+(s%60)+' วินาที'};
 /* ---------- ข้อมูลที่บันทึก ---------- */
 const norm=()=>{if(!Array.isArray(S.pets))S.pets=[];const seen={};S.pets=S.pets.filter(p=>p&&typeof p==='object'&&typeof p.id==='string'&&!seen[p.id]&&(seen[p.id]=1)&&capOK(p.k));
  S.pets.forEach(p=>{if(p.v!==2){p.v=2;p.hp=1e18}/* เปลี่ยนสูตรพลังเป็นพลังเดิมของอสูร: เติมเลือดเต็มครั้งเดียว */p.rm=Number.isInteger(p.rm)?cl(p.rm,0,R.length-1):rmOf(p.k);p.st=Number.isInteger(p.st)?cl(p.st,0,STMAX):0;p.xp=Number.isFinite(p.xp)&&p.xp>=0?Math.floor(p.xp):0;p.n=String(p.n||nm0(p.k)).replace(/[^฀-๿a-zA-Z0-9 ]/g,'').trim().slice(0,40)||nm0(p.k);p.dt=Number.isFinite(p.dt)?p.dt:0;p.hp=Number.isFinite(p.hp)?cl(p.hp,0,pMhp(p)):pMhp(p)});
  if(!S.pets.some(p=>p.id===S.petOut))S.petOut=null;if(S.petAgg!==0)S.petAgg=1};
 norm();
 const RINGS=[['ring_beast','แหวนเก็บอสูรขั้นต่ำ',3000,4],['ring_beast2','แหวนเก็บอสูรขั้นกลาง',30000,12],['ring_beast3','แหวนเก็บอสูรขั้นสูง',300000,28],['ring_beast4','แหวนเก็บอสูรขั้นสูงสุด',3000000,99]];
 const ringT=()=>{{const si=RINGS.findIndex(r=>r[0]===S.petRing);if(si>=0&&S.inv.some(a=>a.id===S.petRing&&a.q>0))return si}if(gm())return 3;let t=-1;RINGS.forEach((r,i)=>{if(S.inv.some(a=>a.id===r[0]&&a.q>0))t=i});return t};
 const hasRing=()=>ringT()>=0;
  const ringPick=()=>{const own=RINGS.map((r,i)=>[r,i]).filter(a=>S.inv.some(q=>q.id===a[0][0]&&q.q>0));if(own.length<2)return false;const cur=ringT();menu('เลือกแหวนที่จะใช้จับอสูร',own.map(a=>({t:a[0][1]+(a[1]===cur?' (ใช้อยู่)':'')+' จับได้'+(a[0][3]>=99?'ทุกระดับที่ต่ำกว่าเจ้า':'ถึง'+realmName(a[0][3])),rid:a[0][0]})),{ent:y=>{mode='play';mn=null;S.petRing=y.rid;psnd('ring',S.x,S.y,.5);say('ใช้'+I[y.rid].n+'จับอสูร');try{save()}catch(e){}}});return true};
 const ringFor=k=>RINGS.findIndex(r=>rmOf(k)<=r[3]);
 const outP=()=>S.pets.find(p=>p.id===S.petOut)||null;
 const PT={o:null,ride:0,keys:{u:0,d:0},nm:0,cruise:0,msgs:[],mt:0,err:0,capT:0,pvp:null,wingT:0,brT:0,hitT:0,seqT:0,lastFx:0,n:{cap:0,fail:0,kill:0,die:0,lv:0,up:0,rideSteps:0,rx:0}};window.__PET=PT;
 /* ---------- เสียง ---------- */
 const vx=(k,t)=>{const v=MV[k]||MV[BASE[k]]||MV.wolf;return v&&v[t]};
 const psnd=(key,x,y,g)=>{try{if(!key)return false;const p=(x===S.x&&y===S.y)?{g:1,pan:0}:HOOK.spAt(x,y,45);if(!p||!(p.g>.02))return false;return !!HOOK.envK(key,{g:Math.min(1.8,(g==null?.7:g)*p.g),pan:p.pan||0,att:.005,rel:.3,bus:'mon'})}catch(e){return false}};
 const act=c=>{try{if(HOOK.mpAct)HOOK.mpAct(c)}catch(e){}};
 /* เสียงเท้าสัตว์อสูร: สี่ขา ลงเท้าสองจังหวะติดกัน ตัวใหญ่หนักทุ้ม ตัวเล็กเบาถี่ งูเป็นเสียงเลื้อย ไม่ใช้เสียงเท้าคน */
 const HEAVY={bear:1,boar:1,ape:1,lion:1,drag:1};
 const paw=(k,x,y,g)=>{try{const b=BASE[k]||'wolf';PT.n.paw=(PT.n.paw|0)+1;if(b==='snake'){psnd('rustle',x,y,.35*(g||1));return}const hv=HEAVY[b],key=hv?'thud_m':'thud_s',g0=(hv?.5:b==='rab'||b==='fox'||b==='spd'?.22:.36)*(g||1);psnd(key,x,y,g0);setTimeout(()=>{try{psnd(key,x,y,g0*.7)}catch(e){}},hv?95:65)}catch(e){}};
 window.__PTPAW=(k,x,y)=>paw(k,x,y,1);
 const LOUD={bear:1.7,boar:1.6,ape:1.7,lion:1.8,drag:1.8,wolf:1.5,leo:1.6,phx:1.5,snake:1.3,spd:1.3,fox:1.25,rab:1.2};
 const pfx=(p,t,x,y,g,q)=>{const key=vx(p.k,t);psnd(key,x,y,(g==null?.7:g)*(LOUD[BASE[p.k]]||1.4));if(!q&&t!=='atk'&&t!=='hurt'&&t!=='die')act({atk:'pa',hurt:'ph',die:'pd',call:'pc',br:'pb'}[t]+p.k)};/* รอบ 222 ส่วนที่ 9: q = ไม่ส่งให้คนรอบตัว รอบ 222 ส่วนที่ 10: สัตว์อสูรตี บาดเจ็บ และตาย ไม่ส่งเป็นการกระทำของเจ้า (เจ้ายังได้ยินที่ตัวมันเหมือนเดิม) */
 /* ผู้เล่นอื่นได้ยิน: ลงทะเบียนรหัสการกระทำของสัตว์อสูรทุกชนิด */
 try{const REG=AU.ACTREG,PLA=AU.PLA;if(Array.isArray(REG)&&PLA){Object.keys(BASE).forEach(k=>{if(!MD[k])return;[['pa','atk',1],['ph','hurt',.95],['pd','die',1.1],['pc','call',1.15],['pb','br',.85]].forEach(([c,t,g0])=>{const g=Math.min(1.6,g0*(LOUD[BASE[k]]||1.4)/1.4);const code=c+k,key=vx(k,t);if(!key||!/^[a-z0-9]{1,10}$/.test(code))return;if(!REG.includes(code))REG.push(code);PLA[code]=t==='die'?[[key,g,0],['hit_fall',.34,.4]]:t==='atk'&&AU.FS?[[key,g,0],[AU.FS.S[AU.FS.of(k)]||'hit_punch',.5,.09]]:[[key,g,0]]/* รอบ 297: คนรอบตัวได้ยินชนิดการตีเดียวกับเจ้าของ */})});
   const X={pcap:[['ring',.6,0],['swell',.5,.2]],pcapf:[['fizzle',.6,0]],psum:[['ring',.5,0],['tp_in',.45,.15]],pret:[['ring',.5,0],['tp_out',.4,.1]],pmount:[['rustle',.6,0],['thud_s',.5,.25]],plvup:[['swell',.5,0],['levelup',.55,.2]]};Object.keys(X).forEach(c=>{if(!REG.includes(c))REG.push(c);PLA[c]=X[c]})}}catch(e){PT.err++}
 /* ---------- พื้นที่ ---------- */
 const zid=()=>{const z=zoneAt(S.x,S.y);return z?z.id:''};
 const air=()=>!!(S.fl||S.alt>0);
 const indoor=z=>!z||/^(bd_|ps_in)/.test(z.id)||!!z.inn;
 const freeAt=(x,y,z,fly)=>{if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0)return false;const q=zoneAt(x,y);if(!q||q.id!==z)return false;if(x===S.x&&y===S.y)return false;if(fly)return true;try{if(solidAt(x,y))return false}catch(e){}try{if(heightAt(x,y)>0)return false}catch(e){}try{if(npcAt(x,y,q))return false}catch(e){}return true};
 const nearFree=(z,cx,cy,r0,r1,fly)=>{const bk=(S.f+4)%8;for(let r=r0;r<=r1;r++){const L=[];for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;L.push([dx,dy,-(dx*DX[bk]+dy*DY[bk])+Math.random()*.5])}L.sort((a,b)=>a[2]-b[2]);for(const c of L){if(freeAt(cx+c[0],cy+c[1],z,fly))return[cx+c[0],cy+c[1]]}}return null};
 const placeO=(o,snd)=>{const z=zid(),t=nearFree(z,S.x,S.y,1,5,false)||nearFree(z,S.x,S.y,1,3,true);if(!t)return false;o.z=z;o.x=t[0];o.y=t[1];o.hid=0;o.px=-1;o.py=-1;if(snd){psnd('tp_in',o.x,o.y,.4)}return true};
 /* ---------- เรียกออกมา เก็บเข้าแหวน ---------- */
 function summon(p){if(window.__MW&&window.__MW.hw&&window.__MW.hw())return say(window.__MW.hwTxt('sum'));/* รอบ 206 207: ร่างคนธรรมดาในโลกมนุษย์เรียกสัตว์อสูรไม่ได้ */if(!hasRing())return say('ต้องมีแหวนเก็บอสูรก่อน ซื้อได้ที่ร้านแหวนเก็บอสูร');if(p.dt>Date.now())return say(p.n+' ยังบาดเจ็บสาหัสอยู่ในแหวน ฟื้นในอีก '+tm(p.dt-Date.now()));
  if(PT.ride)dismount(1);if(S.petOut&&S.petOut!==p.id)unsummon(1);
  const o={id:p.id,x:S.x,y:S.y,z:zid(),mt:0,at:0,hid:0,ft:null,px:-1,py:-1,stT:0};if(!placeO(o,0)){return say('รอบตัวแคบเกินไป ไม่มีที่ให้'+p.n+'ออกมา')}
  PT.o=o;S.petOut=p.id;psnd('ring',S.x,S.y,.55);act('psum');setTimeout(()=>{try{if(PT.o===o&&!o.hid)pfx(p,'call',o.x,o.y,.75)}catch(e){}},250);
  say('เรียก'+p.n+'ออกจากแหวน '+realmName(p.rm)+' +'+p.st+' เลือด '+pHpT(p)+(o.hid?' เจ้าอยู่บนฟ้า มันจะออกมาเมื่อลงถึงพื้น':' อยู่ทาง'+dirTo(o.x,o.y)+(canRide(p)?' ขี่ได้ กด Shift+E':'')));try{save()}catch(e){}}
 function unsummon(q){const p=outP();if(PT.ride)dismount(1);if(PT.o&&p&&!PT.o.hid){psnd('ring',PT.o.x,PT.o.y,.5);act('pret')}PT.o=null;S.petOut=null;if(!q&&p)say('เก็บ'+p.n+'เข้าแหวนแล้ว');try{save()}catch(e){}}
 const dirTo=(x,y)=>{const dx=x-S.x,dy=y-S.y;if(!dx&&!dy)return'ที่เดียวกับเจ้า';const a=Math.atan2(dx,-dy)*180/Math.PI,i=((Math.round(a/45)%8)+8)%8;return DN[i]+' '+Math.round(Math.hypot(dx,dy))+' ก้าว'};
 /* ---------- จับอสูร ---------- */
 const chance=m=>{const g=S.step-rmOf(m.k),mx=Math.max(MD[m.k].hp,m.mhp||0),hf=m.hp/mx;if(bossK(m.k))return cl((.08+.004*g)/(1+rmOf(m.k)/8)*(1+(.1-hf)*3),.005,.12);return cl(.3+.1*g+(.2-hf)*1.5,.05,.9)};
 A.pcap=function(){try{if(mode!=='play')return;if(!hasRing())return say('ต้องมีแหวนเก็บอสูรก่อน ซื้อที่ร้านแหวนเก็บอสูร');const now=Date.now();if(now<PT.capT)return say('กำลังจับอยู่ รอสักครู่');
  if(S.pets.length>=cap())return say('แหวนเก็บอสูรเต็มแล้ว '+cap()+' ตัว ปล่อยตัวเก่าก่อน กด Shift+B');
  const z=zoneAt(S.x,S.y);let m=(typeof target!=='undefined'&&target&&!target.dead&&target.z===(z&&z.id)&&dist(S,target)<=3)?target:null;
  if(!m){let bd=3.01;MS.forEach(q=>{if(!q.dead&&q.hp>0&&z&&q.z===z.id){const d=dist(S,q);if(d<bd){bd=d;m=q}}})}
  if(!m)return say('ไม่มีอสูรในระยะ 3 ก้าว เข้าไปใกล้แล้วตีให้อ่อนแรงก่อน');
  const d0=MD[m.k];if(!d0)return;if(!capOK(m.k))return say(d0.n+' จับไม่ได้');
  if(rmOf(m.k)>=S.step)return say(d0.n+' ระดับ '+realmName(rmOf(m.k))+' จับได้เฉพาะตัวที่ต่ำกว่าเจ้า');
  const mx=Math.max(d0.hp,m.mhp||0),hf=m.hp/mx,lim=bossK(m.k)?.1:.2;if(hf>lim)return say(d0.n+' ยังแข็งแรงเกินไป เลือดเหลือ '+Math.ceil(hf*100)+'% ตีให้เหลือไม่เกิน '+Math.round(lim*100)+'% ก่อน');
  {const need=ringFor(m.k),have=ringT();if(need>have)return say(d0.n+' ต้องใช้'+RINGS[need][1]+'ขึ้นไป')}
  const c=chance(m);PT.capT=now+1500;psnd('ring',S.x,S.y,.6);act('pcap');say('ยก'+RINGS[ringT()][1]+'ขึ้นผนึก'+d0.n+' โอกาสสำเร็จ '+Math.round(c*100)+'%');
  setTimeout(()=>{try{if(m.dead||!(m.hp>0)||dist(S,m)>4.5){PT.n.fail++;return say('ผนึกไม่สำเร็จ '+d0.n+' หลุดออกไปแล้ว')}
   if(Math.random()<c){if(bossK(m.k)){kill(m)}else{m.dead=Date.now();m.hp=0;if(m.ai)m.ai.st='dead'}if(typeof target!=='undefined'&&target===m)target=null;
    const p={id:'p'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36),k:m.k,n:nm0(m.k),rm:rmOf(m.k),xp:0,st:0,dt:0,hp:0};p.hp=pMhp(p);S.pets.push(p);PT.n.cap++;
    psnd('swell',S.x,S.y,.6);try{sfx('levelup')}catch(e){}if(bossK(m.k))act('bosskill');say('จับ'+p.n+'สำเร็จ ระดับ '+realmName(p.rm)+(canRide(p)?' ขี่ได้':'')+' อยู่ในแหวนแล้ว'+hintS('petcap','กด Shift+B เรียกออกมา',''));try{save()}catch(e){}}
   else{PT.n.fail++;m.ag=1;m.at=0;psnd('fizzle',S.x,S.y,.6);act('pcapf');pfx({k:m.k},'call',m.x,m.y,.8);say('จับไม่สำเร็จ '+d0.n+' ดิ้นหลุดจากแรงผนึกและโกรธจัด')}}catch(e){PT.err++}},1200)}catch(e){PT.err++}};
 /* ---------- ขี่ ---------- */
 const shipOn=()=>{try{const D=window.__DRV;return !!(D&&D.mode&&!D.rem)}catch(e){return false}};/* รอบ 198: แขกขับเรือของเจ้าอยู่ เจ้าขี่สัตว์อสูรได้ */
 function mount(){const p=outP(),o=PT.o;if(!p||!o)return say('ยังไม่ได้เรียกสัตว์อสูรออกมา กด Shift+B');if(!canRide(p))return say(p.n+' ตัวเล็กเกินไป ขี่ไม่ได้');if(p.dt>Date.now()||!(p.hp>0))return say(p.n+' บาดเจ็บอยู่');
  const z=zoneAt(S.x,S.y);if(!z)return;if(air())return say('ลงถึงพื้นก่อนจึงจะขึ้นขี่ได้');if(shipOn())return say('กำลังขับเรือเหาะอยู่ ลงจากเรือก่อน');if(TB.on)return say('กำลังรับทัณฑ์สายฟ้า ขี่ไม่ได้');
  if(o.hid||o.z!==z.id||Math.hypot(o.x-S.x,o.y-S.y)>2.5)return say(p.n+' อยู่ห่างเกินไป อยู่ทาง'+dirTo(o.x,o.y));
  if(S.med){S.med=false}PT.ride=1;PT.keys={u:0,d:0};PT.cruise=0;o.hid=1;psnd('rustle',S.x,S.y,.6);act('pmount');setTimeout(()=>{try{pfx(p,'call',S.x,S.y,.7)}catch(e){}},200);
  say('ขึ้นขี่'+p.n+'แล้ว'+(canFly(p)?' บินได้':'')+hintS('petride','ลูกศรขึ้นไปข้างหน้า ซ้ายขวาเลี้ยว Escape ลงจากหลัง',''))}
 function dismount(q){if(!PT.ride)return;PT.ride=0;PT.keys={u:0,d:0};PT.cruise=0;const p=outP(),o=PT.o;
  try{const z=zoneAt(S.x,S.y);let bad=!z;try{if(z&&(solidAt(S.x,S.y)||heightAt(S.x,S.y)>0||npcBlk(S.x,S.y,z)))bad=true}catch(e){}if(bad&&z){let t=null;for(let r=1;r<=6&&!t;r++){for(let dx=-r;dx<=r&&!t;dx++)for(let dy=-r;dy<=r&&!t;dy++){const x=S.x+dx,y=S.y+dy,q2=zoneAt(x,y);if(q2&&q2.id===z.id&&!solidAt(x,y)&&!(heightAt(x,y)>0)&&!npcAt(x,y,q2))t=[x,y]}}if(t){S.x=t[0];S.y=t[1];posNote();render()}}}catch(e){PT.err++}
  if(o&&p&&p.hp>0){if(!placeO(o,0))o.hid=1}psnd('thud_s',S.x,S.y,.5);act('pmount');if(!q)say('ลงจากหลัง'+(p?p.n:'สัตว์อสูร')+'แล้ว')}
 A.pride=function(){if(mode!=='play')return;if(PT.ride)return dismount();mount()};
 const flyStep=f=>{const nx=S.x+DX[f],ny=S.y+DY[f],z=zoneAt(nx,ny),oz=zoneAt(S.x,S.y);if(!z){wbHit(oz&&oz.id,'fly');blockSay('สุดขอบแผนที่แล้ว');return false}
  if(z!==oz&&!(z.open&&oz&&oz.open)){blockSay('ข้างหน้าเป็นทางเข้า'+z.n+' ลงจากหลังก่อน (Escape) แล้วเดินเข้าทางเข้า');return false}if(z.min>S.step&&!godOn()){blockSay('ยังเข้า '+z.n+' ไม่ได้');return false}
  S.x=nx;S.y=ny;posNote();render();const now=Date.now();if(now-PT.wingT>420){PT.wingT=now;psnd('wingbeat',S.x,S.y,.55)}return true};
 const rideStepFx=()=>{const p=outP();if(!p)return;const now=Date.now();PT.n.rideSteps++;if(canFly(p))return;paw(p.k,S.x,S.y,1.1);if(now-PT.brT>2600){PT.brT=now;pfx(p,'br',S.x,S.y,.5)}};
 {const os=sfx;sfx=function(k){if(PT.ride&&k==='step'){try{rideStepFx()}catch(e){}return}return os.apply(this,arguments)}}
 const rideGo=f=>{const p=outP();if(!p)return false;const ox=S.x,oy=S.y;if(canFly(p)){const nz=zoneAt(S.x+DX[f],S.y+DY[f]),oz=zoneAt(S.x,S.y);let blk=false;try{blk=!!nz&&nz===oz&&(!!solidAt(S.x+DX[f],S.y+DY[f])||heightAt(S.x+DX[f],S.y+DY[f])>0)}catch(e){}if(blk)return flyStep(f)}move(f);if(canFly(p)&&(S.x!==ox||S.y!==oy)){const now=Date.now();if(now-PT.wingT>420){PT.wingT=now;psnd('wingbeat',S.x,S.y,.55)}}return S.x!==ox||S.y!==oy};
 setInterval(()=>{try{if(!PT.ride)return;const p=outP();if(!p||!(p.hp>0)||!(S.hp>0)||air()||TB.on||shipOn()){dismount(1);if(p)say('ลงจากหลัง'+p.n+'แล้ว');return}
  if(mode!=='play')return;const now=Date.now();if(now<PT.nm)return;const fw=PT.keys.u||PT.cruise,bk=PT.keys.d&&!fw;if(!fw&&!bk)return;
  const ms=rideMs(p),ok=rideGo(fw?S.f:(S.f+4)%8);PT.nm=now+(ok?(fw?ms:Math.round(ms*1.8)):700);if(!ok&&PT.cruise){PT.cruise=0;say('หยุดวิ่ง')}}catch(e){PT.err++}},20);
 addEventListener('keydown',e=>{try{if(!PT.ride||mode!=='play'||e.ctrlKey||e.altKey||e.metaKey||window.__INLOG(e))return;const c=e.code;const tg=e.target;if(tg&&(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||tg.isContentEditable))return;
   if(c==='ArrowUp'||c==='ArrowDown'){e.preventDefault();e.stopImmediatePropagation();PT.cruise=0;PT.keys[c==='ArrowUp'?'u':'d']=1;return}
   if((c==='ArrowLeft'||c==='ArrowRight')&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();if(e.repeat&&Date.now()-(PT.tt||0)<220)return;PT.tt=Date.now();S.f=(S.f+(c==='ArrowLeft'?7:1))%8;say(DN[S.f]);return}
   if(c==='Escape'){e.preventDefault();e.stopImmediatePropagation();dismount();return}}catch(x){PT.err++}},true);
 addEventListener('keyup',e=>{if(e.code==='ArrowUp')PT.keys.u=0;if(e.code==='ArrowDown')PT.keys.d=0},true);
 addEventListener('blur',()=>{PT.keys={u:0,d:0}});
 /* ปุ่มบนหน้าจอโทรศัพท์ (ไม่มีการปล่อยปุ่ม): ลูกศรขึ้น = วิ่งไปเรื่อยๆ กดอีกครั้งหยุด ลง = ถอย 1 ก้าว ซ้ายขวา = เลี้ยว */
 {const of=A.fwd,ob=A.back,ol=A.left,orr=A.right;
  A.fwd=function(){if(PT.ride){PT.cruise=!PT.cruise;return say(PT.cruise?'วิ่งไปข้างหน้า กดขึ้นอีกครั้งเพื่อหยุด':'หยุดวิ่ง')}return of.apply(this,arguments)};
  A.back=function(){if(PT.ride){PT.cruise=0;rideGo((S.f+4)%8);return}return ob.apply(this,arguments)};
  A.left=function(){if(PT.ride){S.f=(S.f+7)%8;return say(DN[S.f])}return ol.apply(this,arguments)};
  A.right=function(){if(PT.ride){S.f=(S.f+1)%8;return say(DN[S.f])}return orr.apply(this,arguments)}}
 /* ---------- เดินตาม ต่อสู้ ถูกตี ---------- */
 const stepTo=(o,p,tx,ty)=>{const fly=canFly(p);let best=null,bv=1e9;for(let d=0;d<8;d++){const nx=o.x+DX[d],ny=o.y+DY[d];if(!freeAt(nx,ny,o.z,fly))continue;const v=Math.hypot(tx-nx,ty-ny)+((nx===o.px&&ny===o.py)?2.5:0);if(v<bv){bv=v;best=[nx,ny]}}
  if(!best||bv>=Math.hypot(tx-o.x,ty-o.y)+.01&&(o.stk|0)<3){o.stk=(o.stk|0)+1;return false}o.stk=0;o.px=o.x;o.py=o.y;o.x=best[0];o.y=best[1];
  const now=Date.now();if(fly){if(now-o.stT>420){o.stT=now;psnd('smallwings',o.x,o.y,.4)}}else if(now-o.stT>80){o.stT=now;paw(p.k,o.x,o.y,.9)}return true};
 const killer={n:''};
 /* ยืนเฉยๆ: หายใจและร้องเป็นระยะ (สุ่มทุก 3 ถึง 7 วินาที ส่งรหัสให้คนรอบตัวได้ยิน) ตัวที่บินได้กระพือปีกตลอด ตอนอยู่นิ่งทุก 1.2 วินาที */
 function idleLife(p,o,now,x,y,rd){try{if(!(p.hp>0))return;const fly=canFly(p);
  if(fly&&now-(PT.wingT||0)>1150&&now-(o.stT||0)>900){PT.wingT=now;PT.n.wing=(PT.n.wing|0)+1;psnd(rd?'wingbeat':'smallwings',x,y,rd?.45:.38)}
  if(!PT.vT)PT.vT=now+5000+Math.random()*6000;if(now>=PT.vT){PT.vT=now+5000+Math.random()*6000;PT.n.voc=(PT.n.voc|0)+1;pfx(p,'call',x,y,rd?.5:.6,1)}}catch(e){PT.err++}}
 /* รอบ 320: dm เป็นหน่วยเดียวกับเลือดที่อ่านให้ฟัง */
 function petHurt(p,o,dm,who,how){if(!(p.hp>0))return;p.hp=hpCut(p.hp,dm,hpU(p.rm));PT.hitT=Date.now();const x=o&&!o.hid?o.x:S.x,y=o&&!o.hid?o.y:S.y;pfx(p,'hurt',x,y,.7);
  if(p.hp<=0){p.dt=Date.now()+REVIVE;p.hp=0;PT.n.die++;pfx(p,'die',x,y,.85);if(PT.ride)dismount(1);PT.o=null;S.petOut=null;say(p.n+' ของเจ้าถูก'+who+'ฆ่า'+(how||'')+' ฟื้นในแหวนอีก 5 นาที');try{save()}catch(e){}}
  else if(p.hp<pMhp(p)*.3&&Date.now()-(PT.lowT||0)>8000){PT.lowT=Date.now();say('เตือน '+p.n+' เลือดเหลือน้อย '+pHpT(p))}}
 window.__PETHEAL=(fr,r)=>{try{fr=Math.max(0,Math.min(.5,+fr||0));const p=outP(),o=PT.o;if(!(fr>0)||!p||!o||o.hid||p.dt>Date.now()||!(p.hp>0)||o.z!==zid()||Math.hypot(o.x-S.x,o.y-S.y)>(r||10))return '';const mx=pMhp(p);if(p.hp>=mx)return '';p.hp=Math.min(mx,p.hp+Math.max(1,Math.round(mx*fr)));return 'สัตว์อสูร '+p.n+' '+Math.round(100*p.hp/mx)+'%'}catch(e){PT.err++;return ''}};/* รอบ 172: วิชารักษาของเจ้าฟื้นเลือดสัตว์อสูรที่ปล่อยออกมาในระยะ 10 ก้าว */
 function foPetFight(p,o,now,z){/* ชื่อขึ้นต้น fo: ข้อความสังหารจากสัตว์อสูรนับเป็นหมวดผู้ติดตามในการตั้งค่า F6 */
  if(S.petAgg===0||(o.hid&&!PT.ride))return false;const zo=zoneAt(S.x,S.y);/* รอบ 173: ขี่อยู่ก็สู้ ปล่อยพลังจากใต้ตัวเจ้า */if(!zo||(window.__SAFE9&&window.__SAFE9.safeAt9(S.x,S.y)))return false;
  try{const U=HOOK.pvpUnits?HOOK.pvpUnits():[];if(U.length){const pref=PT.pvp&&now<PT.pvp.until?PT.pvp.id:'';let T=null,bd=1e9;U.forEach(u=>{if(u.z!==o.z||Math.hypot(u.x-S.x,u.y-S.y)>39)return;const d=Math.hypot(u.x-o.x,u.y-o.y)-(u.uid===pref?3:0);if(d<bd){bd=d;T=u}});
    if(T){const rg=30,ox=PT.ride?S.x:o.x,oy=PT.ride?S.y:o.y,d=Math.hypot(T.x-ox,T.y-oy);/* รอบ 172: สู้ผู้เล่น สัตว์อสูรช่วยในระยะ 39 ก้าว ปล่อยพลังใส่ได้ไกล 30 ก้าว */if(d>rg){if(PT.ride)return false;stepTo(o,p,T.x,T.y);o.mt=now+Math.round(fol(p)*.9);return true}
     if(now<o.at){o.mt=now+80;return true}o.at=now+Math.round(1400*(1-.01*p.st));o.mt=now+150;const dm=Math.max(1,Math.round(pAtk(p)*(.9+Math.random()*.2)));
     if(HOOK.unitSend&&HOOK.unitSend(T,dm,'p',p.n)){PT.n.pv=(PT.n.pv|0)+1;pfx(p,'atk',ox,oy,.85);PT.msgs.push('สัตว์อสูร'+p.n+' โจมตี'+HOOK.unitLbl(T)+' '+nShort(dm,1))}return true}}}catch(e){PT.err++}
  let tg=o.ft&&!o.ft.dead&&o.ft.hp>0&&o.ft.z===z&&dist(S,o.ft)<=39?o.ft:null;
  if(!tg){const t0=typeof target!=='undefined'?target:null;if(t0&&!t0.dead&&t0.hp>0&&t0.z===z&&MD[t0.k]&&dist(S,t0)<=39)tg=t0}
  /* รอบ 173 (ผู้บงการ): อสูรที่จ้องเล่นงานเจ้า (ยั่วแล้ว หรือไล่ตามเจ้า) ในระยะ 39 ก้าว สัตว์อสูรตีทันที ปล่อยพลังได้ไกล 30 ก้าว ขี่อยู่ก็ตี */
  if(!tg){let bd=1e9;MS.forEach(m=>{if(m.dead||!(m.hp>0)||m.z!==z||!MD[m.k])return;const ds=dist(S,m);if(!((m.ag||(m.ai&&m.ai.st==='chase'))&&ds<=39)&&!(m.ptT&&now-m.ptT<8000&&ds<=14))return;const d=Math.hypot(m.x-S.x,m.y-S.y);if(d<bd){bd=d;tg=m}})}
  o.ft=tg;if(!tg)return false;const rg=30,ox=PT.ride?S.x:o.x,oy=PT.ride?S.y:o.y,d=Math.hypot(tg.x-ox,tg.y-oy);
  if(d>rg){if(PT.ride)return false;stepTo(o,p,tg.x,tg.y);o.mt=now+Math.round(fol(p)*.9);return true}
  if(now<o.at){o.mt=now+80;return true}o.at=now+Math.round(1400*(1-.01*p.st));o.mt=now+150;
  const A0=Math.max(1,atk()),dm=hitMon(tg,{m:1,n:p.n},pAtk(p)/A0);tg.ptT=now;if(!(dm>0))return true;pfx(p,'atk',ox,oy,.8);PT.msgs.push('สัตว์อสูร'+p.n+' โจมตี'+nm0(tg.k)+' '+nShort(dm,1));
  if(tg.hp<=0){PT.n.kill++;ukill(tg);o.ft=null}return true}
 (HOOK.monU=HOOK.monU||[]).push(m=>{const p=outP(),o=PT.o;return p&&o&&!o.hid&&!PT.ride&&p.hp>0&&o.z===m.z&&(m.tw||Date.now()-(m.ptT||0)<8000)?[{x:o.x,y:o.y,hit:q=>petMonHit(q,p,o)}]:[]});/* รอบ 404 กฎเหล็กข้อ 66 */
 function monOnPet(p,o,now){if(o.hid||PT.ride)return;MS.forEach(m=>{if(m.dead||!(m.hp>0)||!m.ptT||now-m.ptT>8000||!MD[m.k])return;const d=Math.hypot(m.x-o.x,m.y-o.y);if(d>2.5||Math.hypot(m.x-S.x,m.y-S.y)<=1.6)return;const asp=MD[m.k].aspd||2000;if(now-(m.pat||0)<asp)return;m.pat=now;
petMonHit(m,p,o)})}
 const petMonHit=(m,p,o)=>{const dm=HOOK.unitDm(m,p.rm,pDef(p));/* รอบ 171: อสูรธรรมดาตีสัตว์อสูรด้วยค่าเดิม อสูรโหดขึ้นตีผู้ฝึกตน รอบ 320: คูณเป็นหน่วยเดียวกับเลือดที่อ่าน เสียเลือดเป็นส่วนเท่าเดิม */try{const mv=AU.mvPlay;if(mv){const q=HOOK.spAt(m.x,m.y,40);if(q)mv(m,'atk',q)}}catch(e){}PT.msgs.push(nm0(m.k)+' โจมตีสัตว์อสูร'+p.n+' '+nShort(dm,1));petHurt(p,o,dm,nm0(m.k))};
 setInterval(()=>{try{const p=outP(),now=Date.now();
  S.pets.forEach(q=>{if(q.dt&&now>=q.dt){q.dt=0;q.hp=pMhp(q);if(q===p||!S.petOut)say(q.n+' ฟื้นจากอาการบาดเจ็บแล้ว เรียกออกมาได้')}else if(!q.dt&&q.hp<pMhp(q)&&q!==p&&now%1000<60)q.hp=Math.min(pMhp(q),q.hp+pMhp(q)*.03)});
  if(PT.msgs.length&&now-PT.lastFx>=3000){PT.lastFx=now;const m=PT.msgs.splice(0);say(m.slice(0,2).join(' และ ')+(m.length>2?' และอีก '+(m.length-2)+' ครั้ง':''))}
  if(!p){if(PT.o)PT.o=null;return}if(!PT.o){PT.o={id:p.id,x:S.x,y:S.y,z:zid(),mt:0,at:0,hid:1,ft:null,px:-1,py:-1,stT:0}}const o=PT.o;
  if(p.dt>now||!(p.hp>0)){PT.o=null;S.petOut=null;return}
  if(!(S.hp>0)){if(PT.ride)dismount(1);return}
  if(now-PT.hitT>6000&&p.hp<pMhp(p)&&now%1000<60)p.hp=Math.min(pMhp(p),p.hp+pMhp(p)*.015);
  if(window.__MW&&window.__MW.hw&&window.__MW.hw()){if(PT.ride)dismount(1);o.hid=1;o.mt=now+1000;return}/* รอบ 207: เจ้าอยู่ในร่างคนธรรมดาของโลกมนุษย์ สัตว์อสูรรอในโลกผู้ฝึกตน ไม่ตามมา ไม่ส่งเสียง กลับไปแล้วออกมาข้างตัวเหมือนเดิม */if(PT.ride){o.hid=1;o.x=S.x;o.y=S.y;o.z=zid();idleLife(p,o,now,S.x,S.y,1);if(now>=o.mt){try{foPetFight(p,o,now,o.z)}catch(e){PT.err++}}return}/* รอบ 173 (ผู้บงการ: นั่งบนสัตว์อสูรมันไม่ตี): ขี่อยู่ก็ปล่อยพลังใส่ศัตรูในระยะ 30 ก้าว */
  const z=zid();
  if(o.hid||o.z!==z||Math.hypot(o.x-S.x,o.y-S.y)>25){if(now<o.mt)return;if(!placeO(o,!o.hid||o.z!==z)){o.hid=1;o.mt=now+1500}else{o.mt=now+300}return}
  if(!o.hid)idleLife(p,o,now,o.x,o.y,0);monOnPet(p,o,now);if(!outP())return;
  if(now<o.mt)return;if(foPetFight(p,o,now,z))return;
  const bk=(S.f+4)%8,tx=S.x+DX[bk]*2,ty=S.y+DY[bk]*2,dd=Math.hypot(tx-o.x,ty-o.y),dp=Math.hypot(S.x-o.x,S.y-o.y);
  if(dd<=1.5||(dp<=2.3&&dd<=3)){o.mt=now+250;return}stepTo(o,p,tx,ty);o.mt=now+(dp>10?Math.round(fol(p)*.6):fol(p))}catch(e){PT.err++}},60);
 /* แต้มฝึกฝนครึ่งหนึ่งเข้าสัตว์อสูรที่ออกมาอยู่ด้วย */
 /* รอบที่ 54: แก้บั๊กสัตว์อสูรตัวที่ 2 และ 3 ไม่เลื่อนระดับ เดิมเฉพาะตัวที่เรียกออกมาได้แต้ม ตัวที่พักในแหวนไม่ได้เลย ตอนนี้ทุกตัวในแหวนได้แต้มครึ่งหนึ่งของอสูรที่ล้มด้วย (ไม่หักจากเจ้าของ) เลื่อนระดับได้ถึงขั้นเท่าเจ้าของ */
 const pCap=()=>Math.min(S.step,R.length-1);
 const pTb=p=>{try{return !!(window.__PTRB84&&window.__PTRB84(p))&&p.rm<pCap()}catch(e){return false}};/* รอบที่ 84: ขั้นที่มีทัณฑ์สายฟ้า สัตว์อสูรต้องรับทัณฑ์ก่อน */const pGain=(p,h)=>{if(!p||!(h>0)||!Number.isFinite(h))return 0;if((p.rm>=pCap()||pTb(p))&&p.xp>=pNeed(p))return 0;p.xp+=Math.floor(h);let up=0;while(p.xp>=pNeed(p)&&p.rm<pCap()&&!pTb(p)){p.xp-=pNeed(p);p.rm++;up++}if(up){PT.n.lv++;p.hp=pMhp(p)}return up};
 PETAPI9={atk:p=>pAtk(p),snd:(k,t,x,y,g)=>{try{return psnd(vx(k,t),x,y,(g==null?.6:g)*(LOUD[BASE[k]]||1.4))}catch(e){return false}},paw:(k,x,y,g)=>{try{paw(k,x,y,g)}catch(e){}},/* รอบ 139: สัตว์อสูรเดินเล่นในโลกใบเล็ก เสียงเฉพาะในเครื่อง (ทุกเครื่องคิดตำแหน่งเดียวกันเอง) */gain:pGain,need:p=>pNeed(p),pets:()=>{norm();return S.pets},out:()=>S.petOut,cap:()=>cap(),ok:k=>capOK(k),put:()=>{if(S.petOut)unsummon(1)},down:()=>{if(PT.ride)dismount(1)},riding:()=>!!PT.ride,vis:()=>!!(S.petOut&&PT.o&&!PT.o.hid),hide:()=>{if(PT.ride)dismount(1);if(PT.o)PT.o.hid=1},/* รอบ 207: ให้ระบบร่างคนธรรมดาลงจากหลังและซ่อนสัตว์อสูรได้โดยไม่เก็บเข้าแหวน */mhp:p=>pMhp(p),sum:p=>summon(p),fx:(p,t,x,y)=>pfx(p,t,x,y,.6)};
 KILLH.push(m=>{try{if(!m||!MD[m.k])return;const h=Math.floor((MD[m.k].xp||0)/2);if(!(h>0))return;const p=outP(),o=PT.o,now=Date.now(),L=[];
  if(p&&o&&p.hp>0&&(PT.ride||(!o.hid&&o.z===m.z))&&!(p.rm>=pCap()&&p.xp>=pNeed(p))){xpg('kpet,'+m.k,()=>{S.exp=Math.max(0,S.exp-h)});if(pGain(p,h))L.push(p)}
  S.pets.forEach(q=>{if(!q||q.id===S.petOut||q.dt>now)return;if(pGain(q,h))L.push(q)});
  if(L.length){psnd('swell',S.x,S.y,.5);act('plvup');say(L.map(q=>q.n+' เลื่อนระดับเป็น'+realmName(q.rm)).join(' และ ')+' แข็งแกร่งขึ้น เลือดเต็ม')}}catch(e){PT.err++}});
 /* โดนลูกหลงตอนเจ้าถูกผู้เล่นอื่นโจมตี แล้วสัตว์อสูรกระโจนเข้าใส่ผู้โจมตี */
 window.__PETHIT=(d,src,from,kn,how)=>{try{const p=outP(),o=PT.o;if(!p||!o||!(p.hp>0)||!(d>0))return null;const dm=pw304Unit(d,from,'p',{step:p.rm,def:pDef(p)});if(!(dm>=1))return null;PT.pvp={id:from,until:Date.now()+12000};PT.n.pvh=(PT.n.pvh|0)+1;PT.msgs.push(src+' โจมตีสัตว์อสูร'+p.n+' '+nShort(dm,1));petHurt(p,o,dm,kn?' '+kn+' ':src+' ',how);pw304RepV(100*p.hp/pMhp(p));return{dead:!(p.hp>0),n:p.n}}catch(e){PT.err++;return null}};
 window.__PTPVP=(from,att,dm,nm)=>{window.__PVPHT=Date.now();pw304Rep(from,dm);try{const p=outP(),o=PT.o;if(!p||!o||!(p.hp>0))return;const x=o.hid?S.x:o.x,y=o.hid?S.y:o.y;if(Math.hypot(x-S.x,y-S.y)>8)return;PT.pvp={id:from,until:Date.now()+12000};petHurt(p,o,Math.max(1,Math.round(dm/hpU()*.3*hpU(p.rm))),/* ลูกหลงสามในสิบของที่เจ้าโดน คิดในหน่วยก่อนคูณตัวคูณเลือด (เท่าเดิม) แล้วแปลงเป็นหน่วยเลือดของสัตว์อสูร */String(nm||'ผู้ฝึกตน')+' ')}catch(e){PT.err++}};
 /* ---------- ข้อมูลตำแหน่งให้ผู้เล่นอื่น ---------- */
 /* รอบ 173: ข้อมูลสัตว์อสูรของผู้อื่นครบ ขั้น ความแข็งแกร่ง พลังรวม เลือด โจมตี ป้องกัน (คิดจากชนิด ขั้น ความแข็งแกร่ง สูตรเดียวกับเจ้าของ) */
 window.__MYPETV=()=>{try{const t=ptPub();return t&&t[6]!==1?{id:'pt:me',n:String(S.pname||'เจ้า'),pt:t,me:1}:null}catch(e){return null}};/* รอบ 173: สัตว์อสูรของเจ้าในหมวดเลือกเป้าสัตว์อสูร */
 /* รอบ 320: เลือดของสัตว์อสูรคนอื่นจากช่อง pt (หน่วยก่อนคูณ) ช่องนี้รับได้ไม่เกินหนึ่งล้านล้าน ตัวส่งตัดไว้ที่นั่น บอสขั้นสูงที่จับมาเลี้ยงเลือดเกิน จึงคิดเลือดเต็มเองจากชนิด ขั้น และความแข็งแกร่ง แล้วใช้เปอร์เซ็นต์ (B320-03) */
 HOOK.ptHp=t=>{const k=String(t&&t[0]||''),rm=Math.max(0,Math.min(R.length-1,(t&&t[4])|0)),u=hpU(rm);let h=+(t&&t[11]),m=+(t&&t[12]);if(!(m>0)||!Number.isFinite(h))return '';if(m>=1e12&&MD[k]){m=Math.max(m,pMhp({k,rm,st:cl(t[9]|0,0,STMAX)}));h=m*cl(+t[5]||0,0,100)/100}return nShort(h*u,1)+' จาก '+nShort(m*u,1)+' '};
 const PETLN173=v=>{const t=Array.isArray(v&&v.pt)?v.pt:[],k=String(t[0]||''),rm=Math.max(0,Math.min(R.length-1,t[4]|0)),st=Math.max(0,t[9]|0),L=[{t:String(t[1]||'สัตว์อสูร')},{t:'ชนิด '+(MD[k]?nm0(k):'ไม่ทราบชนิด')+' สัตว์อสูรของ '+String(v.n||'ผู้ฝึกตน')},{t:'ขั้นพลัง '+realmName(rm)},{t:'ความแข็งแกร่ง +'+st},{t:'พลังรวม '+F(+t[10]||0)},
   {t:'เลือด '+HOOK.ptHp(t)+'('+Math.max(0,Math.min(100,t[5]|0))+' เปอร์เซ็นต์)'}];
  if(MD[k]){try{const q={k,rm,st};L.push({t:'โจมตี '+F(pAtk(q))},{t:'ป้องกัน '+dfN(pDef(q),rm)})}catch(e){}}
  L.push({t:t[6]===1?'เจ้าของกำลังขี่อยู่':'เจ้าของไม่ได้ขี่'});if(Number.isFinite(+t[2]))L.push({t:'อยู่'+dirTo(+t[2],+t[3])});return L.filter(x=>!/undefined|NaN|\[object/.test(x.t))};window.__PETLN173=PETLN173;
 const ptPub=()=>{const p=outP(),o=PT.o;if(!p||!o||(o.hid&&!PT.ride))return null;return[p.k,p.n,PT.ride?S.x:o.x,PT.ride?S.y:o.y,p.rm,/* รอบ 320 (B320-02): ยังไม่ตายส่งอย่างน้อย 1 เดิมปัดเป็น 0 คนอื่นเลือกเป็นเป้าไม่ได้ สัตว์อสูรที่ใกล้ตายจึงตีไม่ได้ */p.hp>0?Math.max(1,Math.round(100*p.hp/pMhp(p))):0,PT.ride?1:0,String(PT.ride?zid():o.z).slice(0,20),canFly(p)?1:0,p.st,pPow(p),p.hp>0?Math.max(1,Math.round(p.hp)):0,pMhp(p)]};/* เลือดที่ส่งเป็นหน่วยก่อนคูณ คนอ่านคูณเอง (เหมือนบัตรผู้เล่นรอบ 317) */
 window.__PTSIG=()=>{const t=ptPub();return t?t[2]+','+t[3]+','+t[6]+','+Math.round(t[5]/10):''};
 {const op=window.__PEX;window.__PEX=pl=>{try{if(op)op(pl)}catch(e){}try{const t=ptPub();if(t)pl.pt=t}catch(e){}}}
 /* ---------- ฝั่งรับ: สัตว์อสูรของผู้เล่นอื่น ---------- */
 const RP={},RQ=[];const myU=()=>{try{const M=HOOK.vc().MP;return M&&M.auth&&M.auth.currentUser?M.auth.currentUser.uid:''}catch(e){return ''}};
 const remOK=t=>Array.isArray(t)&&typeof t[0]==='string'&&MD[t[0]]&&typeof t[2]==='number'&&typeof t[3]==='number';
 window.__PTWING=(x,y)=>{psnd('wingbeat',x,y,.5)};
 setInterval(()=>{try{const now=Date.now(),L=HOOK.liveAll?HOOK.liveAll():[],seen={};
  const me=myU();L.forEach(v=>{if(!v||v.npc||v.id===me||String(v.id).indexOf('~')>=0||!remOK(v.pt))return;const t=v.pt,id=v.id;seen[id]=1;const r=RP[id];
   if(!r){RP[id]={x:t[2],y:t[3],t:now,s:t[6],fl:t[8]===1};return}r.t=now;r.fl=t[8]===1;if(t[6]===1){r.x=t[2];r.y=t[3];r.s=1;return}
   const dx=t[2]-r.x,dy=t[3]-r.y,st=Math.max(Math.abs(dx),Math.abs(dy));if(st>0&&st<=6&&r.s===0){for(let i=1;i<=st;i++)RQ.push({at:now+i*110,x:Math.round(r.x+dx*i/st),y:Math.round(r.y+dy*i/st),fly:t[8]===1,k:t[0]})}r.x=t[2];r.y=t[3];r.s=t[6]});
  Object.keys(RP).forEach(id=>{if(!seen[id]&&now-RP[id].t>5000)delete RP[id]});
  for(let i=RQ.length-1;i>=0;i--){const q=RQ[i];if(q.at>now)continue;RQ.splice(i,1);if(now-q.at>800)continue;if(q.fly){if(now-(PT.rwT||0)>380){PT.rwT=now;psnd('smallwings',q.x,q.y,.35)}}else{paw(q.k,q.x,q.y,.9)}PT.n.rx++}
  if(RQ.length>80)RQ.splice(0,RQ.length-80);Object.keys(RP).forEach(id=>{const r=RP[id];if(!r||!r.fl||now-r.t>3000)return;if(now-(r.wT||0)>1200){r.wT=now;PT.n.rwing=(PT.n.rwing|0)+1;psnd(r.s===1?'wingbeat':'smallwings',r.x,r.y,r.s===1?.42:.35)}})}catch(e){PT.err++}},100);
 const others=()=>{const L=[],me=myU();try{(HOOK.liveAll?HOOK.liveAll():[]).forEach(v=>{if(v&&!v.npc&&v.id!==me&&String(v.id).indexOf('~')<0&&remOK(v.pt))L.push(v)})}catch(e){}return L};
 /* ---------- เมนู ---------- */
 const matOf=st=>{for(const m of MATS){if(st<m[1])return[m[0],Math.max(1,st+m[2])]}return MATS[MATS.length-1].slice(0,1).concat([3])};
 const upCost=p=>{const m=matOf(p.st);return{pill:2*(p.st+1),mat:m[0],mq:m[1]*2,fee:Math.round(200*(p.st+1)*(p.st+1)*(1+p.rm/5))}};
 const cntI=id=>{const s=S.inv.find(a=>a.id===id);return s?s.q:0};
 const pLine=p=>{const now=Date.now(),st=p.dt>now?'บาดเจ็บ ฟื้นในอีก '+tm(p.dt-now):p.id===S.petOut?(PT.ride?'กำลังขี่อยู่':PT.o&&!PT.o.hid?'ออกมาอยู่ด้วย อยู่ทาง'+dirTo(PT.o.x,PT.o.y):'ออกมาอยู่ด้วย รออยู่ในแหวนจนกว่าเจ้าลงถึงพื้น'):'อยู่ในแหวน';return p.n+' '+realmName(p.rm)+' +'+p.st+' ค่าพลัง '+F(pPow(p))+' เลือด '+pHpT(p)+' '+st+(canRide(p)?(canFly(p)?' ขี่บินได้':' ขี่ได้'):'')};
 const infoL=p=>{const c=upCost(p);/* รอบ 159: ข้อมูลสัตว์อสูรเป็นรายบรรทัด บรรทัดแรกคือชื่อเสมอ */return [{t:String(p.n)},{t:'ชนิด '+nm0(p.k)},{t:'ขั้นพลัง '+realmName(p.rm)},{t:'ค่าพลัง '+F(pPow(p))},{t:'ความแข็งแกร่ง +'+p.st+' จาก '+STMAX},{t:'พลังโจมตี '+F(pAtk(p))},{t:'เลือด '+pHpT(p)},{t:'ป้องกัน '+dfN(pDef(p),p.rm)},{t:'แต้มฝึกฝน '+F(p.xp)+' จาก '+F(pNeed(p))+' (ได้ครึ่งหนึ่งจากอสูรที่สังหารตอนออกมาอยู่ด้วย ระดับสูงสุดเท่าเจ้า)'},{t:canRide(p)?'ความเร็วตอนขี่ '+Math.round(1000/rideMs(p)*10)/10+' ก้าวต่อวินาที'+(canFly(p)?' บินได้':''):'ขี่ไม่ได้'},{t:p.st<STMAX?'อัปขั้นถัดไปใช้โอสถเลี้ยงอสูร '+c.pill+' เม็ด '+I[c.mat].n+' '+c.mq+' ชิ้น และค่าเลี้ยงดู '+priceFull(c.fee):'ความแข็งแกร่งเต็มแล้ว'}]}; const info=p=>infoL(p).map(x=>x.t).join(' ');
 function upgrade(p){if(p.st>=STMAX)return say(p.n+' ความแข็งแกร่งเต็ม +'+STMAX+' แล้ว');const c=upCost(p),hp=cntI('pet_pill'),hm=cntI(c.mat);
  if(hp<c.pill||hm<c.mq||S.gold<c.fee*100)return say('ของไม่พอ อัป'+p.n+'เป็น +'+(p.st+1)+' ใช้โอสถเลี้ยงอสูร '+c.pill+' เม็ด มี '+hp+' '+I[c.mat].n+' '+c.mq+' ชิ้น มี '+hm+' ค่าเลี้ยงดู '+priceFull(c.fee));
  if(!mny('petup,'+p.st+','+p.rm,()=>{if(remN('pet_pill',c.pill)!==c.pill||remN(c.mat,c.mq)!==c.mq)return 0;S.gold-=c.fee*100;return 1}))return say('ใช้ของไม่สำเร็จ');/* จำนวนของตรวจครบแล้วก่อนหน้านี้ในจังหวะเดียวกัน */try{sfx('buy')}catch(e){}
  const f=pMhp(p);p.st++;p.hp=Math.min(pMhp(p),p.hp+(pMhp(p)-f));PT.n.up++;const o=PT.o;psnd('swell',o&&!o.hid&&p.id===S.petOut?o.x:S.x,o&&!o.hid&&p.id===S.petOut?o.y:S.y,.55);act('plvup');try{sfx('levelup')}catch(e){}
  say(p.n+' เพิ่มเป็น +'+p.st+' โจมตี '+F(pAtk(p))+' เลือดสูงสุด '+nShort(pMhp(p)*hpU(p.rm),1));try{save()}catch(e){}}
 function petMenu(p){const out=p.id===S.petOut,now=Date.now(),it=[];
  if(out)it.push({t:'เก็บเข้าแหวน',a:'in'});else it.push({t:p.dt>now?'เรียกออกมา (ยังบาดเจ็บ ฟื้นในอีก '+tm(p.dt-now)+')':'เรียกออกมา',a:'out'});
  if(out&&canRide(p))it.push({t:PT.ride?'ลงจากหลัง (Escape)':'ขึ้นขี่ (Shift+E)',a:'ride'});
  it.push({t:'อัปความแข็งแกร่ง ตอนนี้ +'+p.st,a:'up'},{t:'ดูข้อมูล',a:'info'},{t:'ตั้งชื่อใหม่',a:'name'},{t:'ปล่อยคืนป่า (หายไปถาวร)',a:'free'});
  menu(pLine(p),it,{ent:x=>{mode='play';mn=null;if(x.a==='out')return summon(p);if(x.a==='in')return unsummon();if(x.a==='ride')return A.pride();if(x.a==='up')return upgrade(p);if(x.a==='info')return say(info(p));
   if(x.a==='name')return ask('ตั้งชื่อใหม่ให้'+p.n+' ไม่เกิน 20 ตัวอักษร',v=>{mode='play';mn=null;const n=String(v||'').replace(/[^฀-๿a-zA-Z0-9 ]/g,'').trim().slice(0,20);if(!n)return say('ยกเลิก');p.n=n;say('ตั้งชื่อเป็น '+n+' แล้ว');try{save()}catch(e){}});
   if(x.a==='free')return conf('ปล่อย'+p.n+'คืนป่า จะหายไปถาวร',()=>{mode='play';if(p.id===S.petOut)unsummon(1);try{(S.petRel=Array.isArray(S.petRel)?S.petRel:[]).push(p.id);if(S.petRel.length>300)S.petRel=S.petRel.slice(-300)}catch(e){}/* รอบที่ 72: จดว่าเจ้าของปล่อยเอง ตัวเฝ้าอสูรหายจะไม่คืน */S.pets=S.pets.filter(q=>q!==p);psnd('tp_out',S.x,S.y,.4);say('ปล่อย'+p.n+'คืนป่าแล้ว');try{save()}catch(e){}})}})}
 A.pet=function(){try{if(mode!=='play')return;norm();let gf=0;if(gm()&&!S.pets.length){gf=gmFill();if(gf){try{save()}catch(e){}}}/* แหวนของผู้พัฒนาว่าง: เติมสัตว์อสูรครบทุกชนิดให้เอง */if(!hasRing())return menu('สัตว์อสูรเลี้ยง ยังไม่มีแหวนเก็บอสูร',RINGS.map(r=>({t:r[1]+' ราคา '+priceFull(r[2])+' จับได้'+(r[3]>=99?'ทุกระดับที่ต่ำกว่าเจ้า':'ถึง'+realmName(r[3])),a:'h'})).concat([{t:'วิธีจับและเลี้ยงสัตว์อสูร',a:'help'}]),{ent:x=>{mode='play';mn=null;x.a==='help'?readL('วิธีจับและเลี้ยงสัตว์อสูร',HELP):say('ซื้อได้ที่ร้านแหวนเก็บอสูร ในหมู่บ้านเริ่มต้นและเมืองหลวง')}});
  const it=S.pets.map(p=>({t:pLine(p),p}));it.push({t:'แหวนที่ใช้อยู่ '+RINGS[ringT()][1]+(ringT()<3?' จับได้ถึง'+realmName(RINGS[ringT()][3]):' จับได้ทุกระดับที่ต่ำกว่าเจ้า'),a:'ring'},{t:'จับอสูรเป้าหมาย (Shift+C) แหวนเก็บได้ '+(gm()?'ไม่จำกัด':cap()+' ตัว มีอยู่ '+S.pets.length+' ตัว'),a:'cap'},{t:'สัตว์อสูรช่วยสู้ ตอนนี้'+(S.petAgg===0?'ปิด ไม่เข้าสู้':'เปิด ช่วยเจ้าสู้'),a:'agg'},{t:'ฟังสัตว์อสูรของผู้เล่นอื่นรอบตัว',a:'near'},{t:'วิธีจับและเลี้ยงสัตว์อสูร',a:'help'});if(gm())it.push({t:'เติมสัตว์อสูรทุกชนิดที่ยังไม่มีเข้าแหวน (เฉพาะผู้พัฒนา)',a:'gmfill'});
  menu('สัตว์อสูรเลี้ยง '+S.pets.length+' ตัว ใช้'+RINGS[ringT()][1],it,{ent:x=>{mode='play';mn=null;if(x.p)return petMenu(x.p);if(x.a==='gmfill')return A.gmPets();if(x.a==='cap')return A.pcap();if(x.a==='ring'&&ringPick())return;if(x.a==='ring')return say(RINGS.map(r=>r[1]+' '+priceFull(r[2])+' จับได้'+(r[3]>=99?'ทุกระดับ':'ถึง'+realmName(r[3]))).join(' / ')+' ซื้อได้ที่ร้านแหวนเก็บอสูร ในหมู่บ้านเริ่มต้นและเมืองหลวง');if(x.a==='agg'){S.petAgg=S.petAgg===0?1:0;return say('สัตว์อสูรช่วยสู้ '+(S.petAgg?'เปิด':'ปิด'))}
   if(x.a==='near'){const L=others();if(!L.length)return say('ไม่มีสัตว์อสูรของผู้เล่นอื่นอยู่ใกล้');return L.slice(0,6).forEach(v=>say(String(v.pt[1])+' สัตว์อสูรของ '+v.n+' '+realmName(Math.max(0,Math.min(R.length-1,v.pt[4]|0)))+' +'+(v.pt[9]|0)+' ค่าพลัง '+F(+v.pt[10]||0)+(v.pt[6]===1?' เจ้าของกำลังขี่อยู่':'')+' อยู่ทาง'+dirTo(v.pt[2],v.pt[3])))}
   readL('วิธีจับและเลี้ยงสัตว์อสูร',HELP,()=>A.pet())}})}catch(e){PT.err++}};
 const HELP='ซื้อแหวนเก็บอสูรที่ร้านแหวนเก็บอสูร ในหมู่บ้านเริ่มต้นหรือเมืองหลวง / ขั้นต่ำ 3,000 หินต่ำ จับได้ถึงหลอมรวมลมปราณขั้น 5 / ขั้นกลาง 30,000 ถึงสร้างรากฐานขั้น 3 / ขั้นสูง 300,000 ถึงแก่นทองคำขั้น 9 / ขั้นสูงสุด 3,000,000 จับได้ทุกระดับ / เก็บได้ 3 ตัว จับได้เฉพาะอสูรที่ระดับต่ำกว่าเจ้า / ตีให้เลือดเหลือไม่เกิน 20% แล้วกด Shift+C / ยิ่งระดับห่างและเลือดน้อยยิ่งจับง่าย จับพลาดอสูรโกรธจัด / บอสต้องตีให้เหลือไม่เกิน 10% โอกาสน้อยมาก / กด Shift+B เปิดเมนู เรียกออกมาได้ทีละตัว มันช่วยสู้ / ได้แต้มฝึกฝนครึ่งหนึ่งจากอสูรที่สังหาร เลื่อนระดับได้ถึงระดับของเจ้า / อัปความแข็งแกร่งด้วยโอสถเลี้ยงอสูร วัตถุดิบอสูร และค่าเลี้ยงดู / ตัวใหญ่ขี่ได้ กด Shift+E ลูกศรขึ้นวิ่ง ลงถอย ซ้ายขวาเลี้ยว Escape ลงจากหลัง / นกกับมังกรบินข้ามสิ่งกีดขวางได้ / ถูกฆ่าแล้วฟื้นในแหวนหลัง 5 นาที';
 /* รอบที่ 53: ปุ่ม A เรียงจากใกล้ไปไกลเสมอ บอกไม่เกิน 8 อย่าง (รอบที่ 63: เหลือเฉพาะผู้คนและร้านค้า) */
 PT.rad={n:0,last:0,err:0};
 /* รอบที่ 64: ปุ่ม A แบ่งหมวด กด Shift S เปลี่ยนหมวด กด A บอกเฉพาะหมวดที่เลือก (ผู้คนและร้านค้า / สัตว์อสูรของผู้เล่นอื่น / สัตว์อสูรของเจ้า) ผู้เล่นและผู้ติดตามดูด้วย P */
 const RCAT=[['npc','ผู้คนและร้านค้า'],['opet','สัตว์อสูรของผู้เล่นอื่น'],['mpet','สัตว์อสูรของเจ้า']];
 const rcat=()=>{const i=RCAT.findIndex(c=>c[0]===S.radc);return i<0?0:i};
 A.radCat=function(){try{if(mode!=='play')return;const i=(rcat()+1)%RCAT.length;S.radc=RCAT[i][0];try{sfx('tap')}catch(e){}try{save()}catch(e){}say('ปุ่ม A '+RCAT[i][1],1)}catch(e){PT.err++}};
 A.radar=function(){try{const z=zoneAt(S.x,S.y);if(!z)return say('ไม่พบเขตที่ยืนอยู่');const R0=(window.__SENSE85&&window.__SENSE85())||39,L=[],seen={},c=RCAT[rcat()];
   if(c[0]==='npc')W.forEach(w=>{if(!w||!w.npc||w.z!==z.id||!Number.isFinite(w.x)||!Number.isFinite(w.y))return;const d=dist(S,w);if(!(d<=R0))return;if(!!(window.__MW&&window.__MW.occ&&!(window.__MW.occ(w.x,w.y)>0)))return;/* รอบ 216 */const k=w.n+'@'+w.x+','+w.y;if(seen[k])return;seen[k]=1;L.push([d,nmS(w.n)+' '+rel(w.x-S.x,w.y-S.y)])});
   if(c[0]==='mpet'){const p=outP(),o=PT.o;if(!p)return say('ยังไม่ได้เรียกสัตว์อสูรออกมา');if(o&&o.hid&&!PT.ride)L.push([0,p.n+' รอในแหวน ที่ตรงนี้แคบเกินไป']);
    if(o&&(PT.ride||!o.hid)){const d=PT.ride?0:Math.hypot(o.x-S.x,o.y-S.y);L.push([d,p.n+' สัตว์อสูรของเจ้า '+realmName(p.rm)+' +'+p.st+' ค่าพลัง '+F(pPow(p))+' เลือด '+pHpT(p)+(PT.ride?' เจ้ากำลังขี่อยู่':' '+rel(o.x-S.x,o.y-S.y))])}}
   if(c[0]==='opet')others().forEach(v=>{const t=v.pt;if(String(t[7]||'')!==z.id)return;const d=Math.hypot(t[2]-S.x,t[3]-S.y);if(!(d<=R0))return;if(!!(window.__MW&&window.__MW.occ&&!(window.__MW.occ(+t[2],+t[3],1)>0)))return;/* รอบ 216 */L.push([d,String(t[1])+' สัตว์อสูรของ '+v.n+' '+realmName(Math.max(0,Math.min(R.length-1,t[4]|0)))+' +'+(t[9]|0)+' ค่าพลัง '+F(+t[10]||0)+' เลือด '+(t[5]|0)+'%'+(t[6]===1?' เจ้าของกำลังขี่อยู่':' '+rel(t[2]-S.x,t[3]-S.y))])});
   L.sort((a,b)=>a[0]-b[0]);PT.rad.n++;PT.rad.last=L.length;
   if(!L.length)return say(c[0]==='npc'?'ไม่มีอะไรรอบตัว':'ไม่มี'+c[1]+'รอบตัว');
   /* รอบ 266: เดิมกดครั้งเดียวอ่านรวด 8 อย่างกว่า 300 ตัวอักษร ตอนนี้บอกทีละอย่างจากใกล้ไปไกล กดซ้ำภายใน 8 วินาทีไปอย่างถัดไป ครั้งแรกบอกจำนวนทั้งหมด */
   const now=Date.now(),k9=c[0];PT.rad.i=PT.rad.k===k9&&now-(PT.rad.t||0)<8000?((PT.rad.i|0)+1)%L.length:0;PT.rad.k=k9;PT.rad.t=now;say((PT.rad.i===0&&L.length>1?L.length+' อย่าง ':'')+L[PT.rad.i][1],1)}catch(e){PT.rad.err++;PT.err++}};
 KEYS['S+s']='radCat';
 {let f=0;MAIN.forEach(m=>{if(m[1]==='S+KeyS'){m[0]='เปลี่ยนหมวดปุ่ม A (Shift S)';f=1}});if(!f)MAIN.push(['เปลี่ยนหมวดปุ่ม A เช็ครอบตัว (Shift S)','S+KeyS'])}
 {const b=document.createElement('button');b.tabIndex=-1;b.onmousedown=e=>e.preventDefault();b.textContent='หมวด A';b.setAttribute('aria-label','ปุ่ม เปลี่ยนหมวดปุ่ม A');b.onclick=()=>{if(mode==='input')return;handle({code:'KeyS',shiftKey:true});render()};try{$('pad').appendChild(b)}catch(e){}}
 /* ---------- ปุ่ม F เช็กเลือดอสูรทีละตัว / Tab และ Shift+Tab เลือกอสูรจากตัวใกล้สุดไปตัวไกลสุด / Enter คุยกับ NPC และดูสัตว์อสูรของคนอื่น ----------
    PT.sel = อสูรที่เลือกไว้ด้วย Tab (อ้างถึงตัวอสูรใน MS ไม่บันทึกลงเซฟ) เลิกเลือกเองเมื่อมันตาย ออกนอกเขต หรือห่างเกิน HPR ก้าว
    F: ตัวที่เลือกไว้ > ตัวที่ล็อกเป้าต่อสู้อยู่ > ตัวที่ใกล้ที่สุด บอกเลือดตัวเดียว ไม่บอกเลือดของผู้เล่น (ใช้ปุ่ม H) */
 const HPR=30;
 const monLive=(m,zid)=>!!m&&typeof m==='object'&&!m.dead&&m.hp>0&&m.z===zid&&!!MD[m.k]&&Number.isFinite(m.x)&&Number.isFinite(m.y)&&dist(S,m)<=HPR;
 const monOK=(m,zid)=>monLive(m,zid)&&MS.includes(m);/* ใช้กับตัวที่จำไว้ (ตัวที่เลือก ตัวที่ล็อกเป้า) ต้องยังอยู่ในโลกจริง */
 const monList=zid=>MS.filter(m=>monLive(m,zid)).map(m=>[dist(S,m),m]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 const monHp=m=>{const mx=Math.max(1,+MD[m.k].hp||0,+m.mhp||0);return MD[m.k].n+' เลือด '+nShort(m.hp,1)+' จาก '+nShort(mx,1)+' ('+Math.max(1,Math.min(100,Math.round(100*m.hp/mx)))+'%) อยู่ทาง'+dirTo(m.x,m.y)};
 const selGone=(m,zid)=>{const nm=(m&&MD[m.k]&&MD[m.k].n)||'อสูรที่เลือกไว้';return nm+(!MS.includes(m)||m.dead||!(m.hp>0)?' ตายแล้ว':m.z!==zid?' ไม่ได้อยู่ในเขตนี้แล้ว':' อยู่ไกลเกิน '+HPR+' ก้าวแล้ว')+' เลิกเลือก '};
 A.hpchk=function(){try{if(mode!=='play')return;if(PT.cat&&PT.cat!=='mon'&&HOOK.tg9)return HOOK.tg9.hp(PT.cat);/* รอบ 159 */const z=zoneAt(S.x,S.y);if(!z)return;let m=PT.sel,pre='';
  if(m&&!monOK(m,z.id)){pre=selGone(m,z.id);PT.sel=null;m=null}
  if(!m){const t=typeof target!=='undefined'?target:null;m=monOK(t,z.id)?t:(monList(z.id)[0]||null)}
  if(!m)return say(pre+'ไม่มีอสูรในระยะ '+HPR+' ก้าว',1);say(pre+monHp(m),1)}catch(e){PT.err++}};
 const tgtStep=d=>{try{if(mode!=='play')return;if(PT.cat&&PT.cat!=='mon'&&HOOK.tg9)return HOOK.tg9.step(PT.cat,d);/* รอบ 159 */const z=zoneAt(S.x,S.y);if(!z)return;const L=monList(z.id);if(!L.length){PT.sel=null;try{const C9=window.__MW&&window.__MW.sys.car;if(C9&&C9.owTab)C9.owTab(d)}catch(e){}return}/* รอบ 173: ไม่มีอสูร กด Tab แล้วเงียบ รอบ 324: มีรถใกล้ตัว บอกรถ */
  let i=L.indexOf(PT.sel);i=i<0?0:(i+d+L.length)%L.length;const m=L[i];PT.sel=m;say('ตัวที่ '+(i+1)+' จาก '+L.length+' '+MD[m.k].n+' อยู่ทาง'+dirTo(m.x,m.y),1)}catch(e){PT.err++}};
 A.tgtN=function(){tgtStep(1)};A.tgtP=function(){tgtStep(-1)};
 /* รอบ 159: ปุ่ม ` (เหนือปุ่ม Tab) สลับหมวดเลือกเป้า อสูร > ผู้เล่น > ศิษย์และผู้ติดตาม Tab Shift+Tab เลื่อนในหมวด F เช็กเลือดตัวที่เลือกในหมวดนั้น */
 const TCAT=[['mon','อสูร'],['ply','ผู้เล่น'],['fol','ศิษย์และผู้ติดตาม'],['pet','สัตว์อสูรของผู้อื่น']];PT.cat=PT.cat||'mon';
 A.tgtCat=function(){try{if(mode!=='play')return;const i=TCAT.findIndex(c=>c[0]===PT.cat),c=TCAT[(i+1)%TCAT.length];PT.cat=c[0];const z=zoneAt(S.x,S.y);
  const n=c[0]==='mon'?(z?monList(z.id).length:0):(HOOK.tg9?HOOK.tg9.list(c[0]).length:0);
  say('หมวดเลือกเป้า '+c[1]+(c[0]==='mon'?' '+n+' ตัว':(HOOK.tg9&&HOOK.tg9.on()?' '+n+(c[0]==='pet'?' ตัว':' คน'):' ใช้ได้เฉพาะตอนออนไลน์'))+hintS('tgcat','กด Tab เลือก กด F เช็กเลือด',''),1)}catch(e){PT.err++}};
 {const oe=A.enter;A.enter=function(){const self=this,args=arguments,orig=()=>oe.apply(self,args);try{const z=mode==='play'?zoneAt(S.x,S.y):null;if(!z)return orig();const C=[];
   const here=S.ground.filter(g=>g&&g.x===S.x&&g.y===S.y);
   const gname=g=>g.gold?'หินวิญญาณ':g.coin?'เหรียญทอง '+g.coin:(I[g.id]?I[g.id].n:'ของ')+(g.q>1?' '+g.q+' ชิ้น':'');
   const pickOne=g=>{const rest=[];for(let i=S.ground.length-1;i>=0;i--){const q=S.ground[i];if(q&&q!==g&&q.x===S.x&&q.y===S.y){rest.push(q);S.ground.splice(i,1)}}try{return orig()}finally{rest.reverse().forEach(q=>S.ground.push(q))}};
   if(typeof PEND!=='undefined'&&PEND){const nz=zoneAt(S.x+DX[PEND.f],S.y+DY[PEND.f]);C.push({t:'เข้า '+((nz&&nz.n)||'ทางเข้า'),f:orig,o:1})}
   if(here.length>1){C.push({t:'เก็บของทั้งหมดที่พื้น '+here.length+' อย่าง',f:orig,o:1});here.slice(0,8).forEach(g=>C.push({t:'เก็บ '+gname(g),f:()=>pickOne(g),o:1}))}else if(here.length===1)C.push({t:'เก็บ '+gname(here[0]),f:orig,o:1});
   const nd=ND.find(a=>!a.dead&&a.x===S.x&&a.y===S.y);if(nd)C.push({t:'เก็บ '+((I[nd.id]&&I[nd.id].n)||'ของ'),f:orig,o:1});
   W.filter(q=>(q.go||q.shf||q.shr||q.shipOut||q.shipIn)&&q.z===z.id&&dist(S,q)<=(q.go?1.5:2)).slice(0,3).forEach(q=>{if(!C.some(c=>c.o&&c.w))C.push({t:'ใช้ '+String(q.n).replace(/ \(กด.*$/,''),f:orig,o:1,w:1})});
   const w=npcPick(z);/* รอบ 224 ตรวจแก้: เดิมป้ายบอกคนที่ใกล้ที่สุด แต่ talk ไปคุยกับคนแรกในตาราง */if(w&&z.mw&&!C.length&&window.__MW&&window.__MW.one381&&window.__MW.one381[w.npc]===1)return A.talk();/* รอบ 381: ช่องบริการ ตู้กดคิว และตู้ฝากถอน มีคนยืนใกล้เสมอ กดครั้งเดียวต้องถึงช่องเลย ไม่ถามว่าจะดูข้อมูลใคร */if(w)C.push({t:(w.mk&&w.obj?'ใช้ ':'คุยกับ ')+String(w.n).replace(/ \(กด.*$/,''),f:()=>A.talk()});
   try{if(HOOK.tg9)HOOK.tg9.enterOpts().forEach(c=>C.push(c))}catch(e){PT.err++}/* รอบ 159: ดูข้อมูลผู้เล่นและศิษย์ใกล้ตัว */
  others().filter(q=>Math.hypot(q.pt[2]-S.x,q.pt[3]-S.y)<=2.5).slice(0,3).forEach(v=>{const t=v.pt;C.push({t:'ดูข้อมูล'+String(t[1])+' สัตว์อสูรของ '+v.n,f:()=>menu('สัตว์อสูร '+String(t[1])+' ของ '+v.n,PETLN173(v),{ent:x=>say(x.t,1)})})});
   const p=outP(),o=PT.o;if(p&&o&&!o.hid&&!PT.ride&&Math.hypot(o.x-S.x,o.y-S.y)<=2.5)C.push({t:'ดู'+p.n+' สัตว์อสูรของเจ้า',f:()=>menu('ข้อมูลสัตว์อสูร '+p.n+' ของเจ้า',infoL(p),{ent:x=>say(x.t,1)})});
   if(!C.length)return orig();
   /* ของเดิมหลายอย่างที่ปุ่ม Enter เดิมทำรวดเดียว (เข้าประตู เก็บของชิ้นเดียว) นับเป็นตัวเลือกเดียว */
   const U=[];C.forEach(c=>{if(c.f===orig&&U.some(u=>u.f===orig)&&here.length<=1)return;U.push(c)});
   if(U.length===1)return U[0].f();
   PT.n.pick=(PT.n.pick|0)+1;return menu('ตรงนี้มีหลายอย่าง เลือกว่าจะทำอะไร',U,{ent:x=>{mode='play';mn=null;try{x.f()}catch(e){PT.err++}}})}catch(e){PT.err++}return orig()}}
 KEYS.f='hpchk';KEYS.Tab='tgtN';KEYS['S+Tab']='tgtP';KEYS.Backquote='tgtCat';/* รอบ 159 */
 /* ---------- ของ ร้านค้า ปุ่ม ---------- */
 RINGS.forEach(r=>{I[r[0]]={n:r[1],u:'pring',p:r[2]};IDESC[r[0]]=r[1]+' ผนึกวิญญาณอสูร เก็บได้ 3 ตัว จับอสูรได้'+(r[3]>=99?'ทุกระดับที่ต่ำกว่าเจ้า':'ถึง'+realmName(r[3]))+' ใช้จากกระเป๋าเพื่อเปิดเมนูสัตว์อสูร'});I.pet_pill={n:'โอสถเลี้ยงอสูร',u:'pfeed',p:1000};IDESC.pet_pill='โอสถเลี้ยงอสูร ใช้อัปความแข็งแกร่งของสัตว์อสูรเลี้ยงคู่กับวัตถุดิบอสูร';
 /* ร้านแหวนเก็บอสูร: ร้านจริงมีคนขาย อยู่หมู่บ้านเริ่มต้นและเมืองหลวง (รายการร้านเดิมถูกตรึงตอนลงทะเบียน ใส่ของเพิ่มทีหลังไม่ขึ้น จึงเปิดร้านใหม่) */
 const BSHOP=[['v',310,309],['c',80,81]];/* รอบ 371 (B371-03): เดิม 60,60 เป็นพิกัดก่อนเลื่อนโลก 250 ช่อง ร้านจึงไปอยู่กลางดงหญ้าริมบึง ห่างลานเกิด 320 ก้าว เดินออกนอกหมู่บ้านก่อนถึง */
 const shopFix=()=>{let n=0;try{const L=RINGS.map(r=>r[0]).concat(['pet_pill']);if(!SH9.beast||!Array.isArray(SH9.beast.list)||SH9.beast.list.length!==L.length){SH9.beast={tier:0,list:L};n++}
   BSHOP.forEach(([zz,x,y])=>{if(W.some(w=>w.npc==='beast'&&w.z===zz))return;if(zz==='c'){const r=W.find(w=>w.z==='c'&&(w.npc==='talman_1'||w.npc==='herb_1'||w.npc==='smith_1'));if(!r)return;x=r.x+7;y=r.y+6;const q=zoneAt(x,y);if(!q||q.id!=='c'){x=r.x;y=r.y+6}}const o={z:zz,n:zz==='c'?'ร้านแหวนเก็บอสูรเมืองหลวง ศิษย์เฒ่าคุมอสูร (กด Enter คุย)':'ร้านแหวนเก็บอสูร เฒ่าคุมอสูร (กด Enter คุย)',x,y,npc:'beast'};try{pushNpc9(o)}catch(e){W.push(o)}n++});
   try{if(typeof VD!=='undefined'&&VD.npc_beast==null&&VD.npc_smith!=null)VD.npc_beast=VD.npc_smith}catch(e){}}catch(e){PT.err++}return n};
 shopFix();
 PT.outT=0;setInterval(()=>{try{const p=outP();if(p&&PT.o&&(!PT.o.hid||PT.ride)){if(!PT.outT){PT.outT=Date.now();PT.v0=PT.n.voc|0;PT.w0=PT.n.wing|0}}else PT.outT=0}catch(e){loopErr('สัตว์เลี้ยงนอกบ้าน',e)}},1000);
 CHK.push(()=>{const o=[];try{const p=outP();if(p&&PT.outT&&Date.now()-PT.outT>20000){if((PT.n.voc|0)<=PT.v0)o.push('สัตว์อสูร: ออกมาแล้ว 20 วินาทีไม่มีเสียงร้องหรือหายใจ');if(canFly(p)&&(PT.n.wing|0)<=PT.w0&&!PT.ride)o.push('สัตว์อสูร: ตัวบินได้ไม่มีเสียงปีก');PT.outT=Date.now();PT.v0=PT.n.voc|0;PT.w0=PT.n.wing|0}}catch(e){}return o});
 CHK.push(()=>{const o=[];try{if(!SH9.beast||!RINGS.every(r=>SH9.beast.list.includes(r[0]))||!SH9.beast.list.includes('pet_pill'))o.push('ร้านแหวนเก็บอสูร: รายการสินค้าหาย');BSHOP.forEach(b=>{if(!W.some(w=>w.npc==='beast'&&w.z===b[0]))o.push('ร้านแหวนเก็บอสูร: ไม่มีคนขายในเขต '+b[0])});if(!AU.rs||!(AU.rs('thud_m')||[]).length||!(AU.rs('thud_s')||[]).length)o.push('สัตว์อสูร: ไม่มีเสียงเท้าสัตว์');if(o.length)shopFix()}catch(e){o.push('ร้านแหวนเก็บอสูร: ตรวจไม่ได้ '+e.message)}return o});
 try{GMREG.push({t:'เสกโอสถเลี้ยงอสูร 200 เม็ด วัตถุดิบอัปอย่างละ 200 และแหวนครบ 4 ขั้น',a:'gmpetmat',f:()=>{mode='play';mn=null;if(!gm())return;itx('gm',()=>{add('pet_pill',200);MATS.forEach(m=>add(m[0],200));RINGS.forEach(r=>{if(!S.inv.some(a=>a.id===r[0]))add(r[0],1)})});say('[ผู้พัฒนา] เสกโอสถ วัตถุดิบ และแหวนครบแล้ว',1)}},
  {t:'อัปสัตว์อสูรทุกตัวในแหวนเป็น +20 ระดับเท่าตัวเอง เลือดเต็ม ฟื้นทันที',a:'gmpetmax',f:()=>{mode='play';mn=null;if(!gm())return;S.pets.forEach(p=>{p.st=STMAX;p.rm=Math.max(p.rm,Math.min(S.step,R.length-1));p.dt=0;p.hp=pMhp(p)});say('[ผู้พัฒนา] สัตว์อสูร '+S.pets.length+' ตัว เต็มทุกอย่างแล้ว',1);try{save()}catch(e){}}})}catch(e){}
 {const ou=useItem;useItem=function(id){const d=I[id];if(d&&(d.u==='pring'||d.u==='pfeed')){if(!S.inv.some(a=>a.id===id))return say('ไม่มี'+d.n+'ในกระเป๋าแล้ว');mode='play';mn=null;if(d.u==='pring'){S.petRing=id;return A.pet()}if(!S.pets.length)return say('ยังไม่มีสัตว์อสูรเลี้ยง');return menu('เลือกสัตว์อสูรที่จะอัปความแข็งแกร่ง',S.pets.map(p=>({t:p.n+' +'+p.st,p})),{ent:x=>{mode='play';mn=null;upgrade(x.p)}})}return ou.apply(this,arguments)}}
 KEYS['S+b']='pet';KEYS['S+c']='pcap';KEYS['S+e']='pride';
 const PADB=[['หมวดเป้า','Backquote','ปุ่ม สลับหมวดเลือกเป้า อสูร ผู้เล่น ศิษย์และผู้ติดตาม ปุ่มเหนือ Tab'],['เป้าถัดไป','Tab','ปุ่ม เลือกเป้าถัดไปในหมวดที่เลือก Tab'],['เป้าก่อน','S+Tab','ปุ่ม เลือกเป้าก่อนหน้าในหมวดที่เลือก Shift Tab'],['สัตว์อสูร','S+KeyB','ปุ่ม เมนูสัตว์อสูรเลี้ยง Shift B'],['จับอสูร','S+KeyC','ปุ่ม จับอสูร Shift C'],['ขี่','S+KeyE','ปุ่ม ขึ้นขี่หรือลงจากสัตว์อสูร Shift E']];
 const MAINB=[['สลับหมวดเลือกเป้า อสูร ผู้เล่น ศิษย์และผู้ติดตาม (ปุ่มเหนือ Tab)','Backquote'],['เลือกเป้าถัดไปในหมวด เพื่อเช็กเลือด (Tab)','Tab'],['เลือกเป้าก่อนหน้าในหมวด เพื่อเช็กเลือด (Shift+Tab)','S+Tab'],['สัตว์อสูรเลี้ยง (Shift+B)','S+KeyB'],['จับอสูร (Shift+C)','S+KeyC'],['ขึ้นขี่ หรือลงจากสัตว์อสูร (Shift+E)','S+KeyE']];
 const bindUI=()=>{let n=0;try{MAINB.forEach(e=>{if(!MAIN.some(x=>x[1]===e[1])){MAIN.push(e);n++}});const pad=$('pad');if(pad)PADB.forEach(([l,c,al])=>{if(Array.from(pad.children).some(b=>b.dataset&&b.dataset.code===c))return;const sh=c.startsWith('S+'),cc=sh?c.slice(2):c,b=document.createElement('button');b.tabIndex=-1;b.onmousedown=e=>e.preventDefault();b.textContent=l;b.dataset.code=c;b.setAttribute('aria-label',al);b.onclick=()=>{if(mode==='input')return;handle({code:cc,shiftKey:sh});render()};pad.appendChild(b);n++});if(n){try{mobSig='';renderMob()}catch(e){}}}catch(e){PT.err++}return n};
 bindUI();
 /* ---------- ผู้ดูแลเกม: เสกแหวนพร้อมสัตว์อสูรทุกชนิด ---------- */
 const gmFill=()=>{let n=0;if(!gm())return 0;if(!Array.isArray(S.pets))S.pets=[];Object.keys(MD).forEach(k=>{if(!capOK(k)||S.pets.some(p=>p&&p.k===k))return;const p={id:'g'+k+Date.now().toString(36),k,n:nm0(k),rm:rmOf(k),xp:0,st:0,dt:0,hp:0};p.hp=pMhp(p);S.pets.push(p);n++});return n};
 A.gmPets=function(){if(!gm())return say('เฉพาะผู้พัฒนา');if(!S.inv.some(a=>a.id==='ring_beast4'))add('ring_beast4',1,'gm');const n=gmFill();psnd('swell',S.x,S.y,.5);say('[ผู้พัฒนา] เพิ่มสัตว์อสูร '+n+' ชนิด รวม '+S.pets.length+' ตัว',1);try{save()}catch(e){}};
 GMREG.push({t:'เสกแหวนเก็บอสูรพร้อมสัตว์อสูรทุกชนิด',a:'gmpets',f:()=>{mode='play';mn=null;A.gmPets()}});
 /* ---------- ตัวตรวจอัตโนมัติ ---------- */
 const bindBad=()=>{const o=[];if(KEYS.f!=='hpchk'||typeof A.hpchk!=='function')o.push('เช็กเลือดอสูร: ปุ่ม F ไม่ได้ผูก');if(KEYS.Tab!=='tgtN'||KEYS['S+Tab']!=='tgtP'||typeof A.tgtN!=='function'||typeof A.tgtP!=='function')o.push('เช็กเลือดอสูร: ปุ่ม Tab หรือ Shift+Tab ไม่ได้ผูก');if(KEYS.Backquote!=='tgtCat'||typeof A.tgtCat!=='function'||!TCAT.some(c=>c[0]===PT.cat))o.push('หมวดเลือกเป้า: ปุ่มสลับหมวดไม่ได้ผูก หรือหมวดผิด');
  const pad=$('pad');PADB.forEach(e=>{if(!pad||!Array.from(pad.children).some(b=>b.dataset&&b.dataset.code===e[1]&&b.getAttribute('aria-label')))o.push('ปุ่มสัมผัส: ไม่มีปุ่ม '+e[0])});MAINB.forEach(e=>{if(!MAIN.some(x=>x[1]===e[1]))o.push('เมนูโทรศัพท์: ไม่มีคำสั่ง '+e[0])});return o};
 CHK.push(()=>{const o=[];try{if(!Array.isArray(S.pets))o.push('สัตว์อสูร: รายชื่อเสีย');else{S.pets.forEach(p=>{if(!capOK(p.k))o.push('สัตว์อสูร: ชนิดผิด '+p.k);if(!(p.rm>=0&&p.rm<R.length))o.push('สัตว์อสูร: ระดับผิด '+p.n);if(!(p.st>=0&&p.st<=STMAX))o.push('สัตว์อสูร: ความแข็งแกร่งผิด '+p.n);if(!(p.hp>=0&&p.hp<=pMhp(p)+1))o.push('สัตว์อสูร: เลือดผิด '+p.n);if(!Number.isFinite(pAtk(p)))o.push('สัตว์อสูร: พลังโจมตีคำนวณผิด '+p.n)})}
   if(PT.ride&&!outP())o.push('สัตว์อสูร: ขี่อยู่แต่ไม่มีสัตว์อสูรออกมา');if(S.petOut&&!outP())o.push('สัตว์อสูร: ตัวที่ออกมาไม่มีในแหวน');const ob=outP();if(ob&&ob.dt>Date.now())o.push('สัตว์อสูร: ตัวที่บาดเจ็บยังออกมาอยู่');
   if(PT.o&&!PT.o.hid&&!PT.ride){const z=zoneAt(PT.o.x,PT.o.y);if(!z||z.id!==PT.o.z)o.push('สัตว์อสูร: ตำแหน่งนอกแผนที่')}
   Object.keys(BASE).forEach(k=>{if(MD[k]&&(!vx(k,'atk')||!vx(k,'die')))o.push('สัตว์อสูร: '+k+' ไม่มีเสียง')});if(RINGS.some(r=>!I[r[0]])||!I.pet_pill)o.push('สัตว์อสูร: ไม่มีของแหวนหรือโอสถ');if(PT.err>50)o.push('สัตว์อสูร: ผิดพลาดสะสม '+PT.err+' ครั้ง');
   bindBad().forEach(x=>o.push(x));if(PT.sel!=null&&(typeof PT.sel!=='object'||!MS.includes(PT.sel)||PT.sel.dead))PT.sel=null;/* ตัวที่เลือกไว้หายหรือตายแล้ว: เลิกเลือกเงียบๆ ไม่ใช่ข้อผิดพลาด */
   if(gm()&&Object.keys(MD).some(k=>capOK(k))&&!GMREG.some(e=>e&&e.a==='gmpets'))o.push('แหวนผู้พัฒนา: รายการเสกสัตว์อสูรไม่อยู่ในเมนู')}catch(e){o.push('สัตว์อสูร: ตรวจไม่ได้ '+e.message)}return o});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{bindBad().forEach(x=>is.push(x));if(!Array.isArray(S.pets))is.push('สัตว์อสูร: รายชื่อเสีย')}catch(e){is.push('สัตว์อสูร: ตรวจตอนเริ่มไม่ได้ '+e.message)}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(!Array.isArray(S.pets)||S.pets.some(p=>!p||typeof p!=='object'||!capOK(p.k)||!(p.hp>=0&&p.hp<=pMhp(p)+1))||(S.petOut&&!outP())){norm();if(!outP()&&PT.o){PT.o=null;PT.ride=0}fx.push(['pet50','ข้อมูลสัตว์อสูรเลี้ยงผิดปกติ ซ่อมแล้ว'])}
   let n=0;if(KEYS.f!=='hpchk'){KEYS.f='hpchk';n++}if(KEYS.Tab!=='tgtN'){KEYS.Tab='tgtN';n++}if(KEYS['S+Tab']!=='tgtP'){KEYS['S+Tab']='tgtP';n++}n+=bindUI();if(n)fx.push(['hpkey50','ปุ่มเช็กเลือดอสูรและปุ่มเลือกอสูรหาย ผูกใหม่แล้ว'])}catch(e){PT.err++}});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-11',c:[C_MAP],h:'สัตว์อสูรเลี้ยง จับ เลี้ยง ขี่ และช่วยสู้',t:'แหวนเก็บอสูร Shift+B เมนู Shift+C จับ Shift+E ขี่',x:[
  'แหวนเก็บอสูรมี 4 ขั้นที่ร้านตีเหล็ก ขั้นต่ำ 3,000 หินต่ำ จับตัวเล็กอย่างกระต่าย จิ้งจอก หมูป่า งู หมาป่า ขั้นกลาง 30,000 จับหมี เสือดาว วานร ขั้นสูง 300,000 จับนก แมงมุม และอสูรขั้นแก่นทองคำ ขั้นสูงสุด 3,000,000 จับได้ทุกระดับ แหวนเก็บได้ 3 ตัว จับได้เฉพาะอสูรที่ระดับต่ำกว่าเจ้า ตีให้เลือดเหลือไม่เกิน 20% แล้วกด Shift+C ยิ่งระดับห่างและเลือดเหลือน้อยยิ่งจับง่าย จับพลาดอสูรจะโกรธจัด บอสก็จับได้ ต้องตีให้เหลือไม่เกิน 10% โอกาสน้อยมาก ยิ่งบอสเก่งยิ่งน้อย',
  'ระดับพลังของสัตว์อสูรเท่ากับระดับของมันเอง เรียกออกมาได้ทีละตัว มันเดินตามและช่วยสู้ ได้แต้มฝึกฝนครึ่งหนึ่งจากอสูรที่สังหารตอนออกมาอยู่ด้วย ต้องใช้แต้มมากกว่าผู้เล่น 3 เท่าจึงเลื่อนระดับ โตช้า เลื่อนได้ถึงระดับของเจ้า','กด A เรดาร์ ฟังสัตว์อสูรรอบตัวได้ว่าเป็นของใคร ระดับไหน อัปมา +เท่าไร และค่าพลังเท่าไร ยิ่งระดับสูงและอัปมากค่าพลังยิ่งสูง',
  'อัปความแข็งแกร่ง +1 ถึง +20 ด้วยโอสถเลี้ยงอสูร (ร้านยา เม็ดละ 1,000 หินต่ำ) วัตถุดิบอสูร และค่าเลี้ยงดูที่แพงขึ้นทุกขั้นและตามระดับของสัตว์อสูร ขนกระต่าย หนังสัตว์ เกล็ดงูมรกต แร่เหล็กไหล ยิ่งอัปยิ่งแรง ทน และวิ่งเร็ว แต่ละชนิดเร็วไม่เท่ากัน',
  'ตัวใหญ่ขี่ได้ หมูป่า หมาป่า หมี เสือดาว วานร นก กด Shift+E ขึ้นขี่ ลูกศรขึ้นค้างไว้วิ่ง ลงถอย ซ้ายขวาเลี้ยว Escape ลงจากหลัง นกบินข้ามสิ่งกีดขวางได้มีเสียงกระพือปีก',
  'สัตว์อสูรตายได้ถ้าอสูรตัวอื่นโจมตี หรือโดนลูกหลงตอนเจ้าสู้กับผู้เล่นอื่น (มันจะกระโจนเข้าใส่ผู้โจมตีด้วย) ตายแล้วฟื้นในแหวนหลัง 5 นาที ผู้เล่นรอบตัวได้ยินเสียงสัตว์อสูรของเจ้าทุกอย่าง']})}catch(e){}
try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-12',c:[C_SYS],h:'คุยกับคนและร้านค้าใช้ปุ่ม Enter แก้ปุ่มคุยบนโทรศัพท์',t:'Enter คุย ร้านค้า ดูสัตว์อสูรของคนอื่น',x:[
  'คุยกับ NPC ร้านค้า และทำอะไรกับ NPC ทุกอย่าง กด Enter เหมือนตอนเข้าแผนที่ ยืนข้างสัตว์อสูรของผู้เล่นอื่นแล้วกด Enter ดูข้อมูลของมันได้ ทั้งเจ้าของ ระดับ ความแข็งแกร่ง ค่าพลัง และเลือด',
  'ถ้ายืนอยู่ที่ประตู บนสมุนไพร หรือบนของที่เก็บได้ ปุ่ม Enter จะเข้าประตูหรือเก็บของก่อน ไม่เปิดคุยกับคนที่ยืนใกล้',
  'แก้ปุ่มคุยกับคนบนโทรศัพท์ที่กดแล้วกลายเป็นเช็กเลือด แก้ชื่อสัตว์อสูรที่ยาวแล้วถูกตัดท้าย เก็บเรือเหาะให้ใช้เรือจากกระเป๋า']})}catch(e){}
})()}catch(e){console.error('R50',e);try{bugLog('รอบที่ 50','ระบบสัตว์อสูรไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001830]

//#region [game 001940] รอบที่ 63 (13 พ.ย. 2569): สงครามสำนัก (กฎหมวด 22) และโหมดสู้ผู้เล่น 3 แบบ (กฎหมวด 23…
try{(()=>{/* ===== รอบที่ 63 (13 พ.ย. 2569): สงครามสำนัก (กฎหมวด 22) และโหมดสู้ผู้เล่น 3 แบบ (กฎหมวด 23) =====
   สงครามสำนักเปิดทุกวัน 20 นาฬิกา (เวลาไทย รอบ 168 เดิม 12 นาฬิกา) นาน 1 ชั่วโมง เตือนล่วงหน้า 10 5 1 นาที ประตูอยู่ทิศตะวันออกของหมู่บ้านลำธารใส ตอนเปิดติดตามประตูด้วย Shift P ได้ ปิดแล้วสัญญาณหาย
   4 ชั้น เข้าได้ทุกชั้น ใครดีใครได้ อสูรแต่ละชั้นต่างกัน ฆ่าอสูรได้แต้ม 5 10 20 50 ต่อตัว (ฆ่าผู้เล่นไม่ได้แต้ม) ทีมที่อยู่ชั้นเดียวกันได้แต้มเต็มทุกคน ข้างในฆ่ากันได้ไม่มีกฎ ตายแล้วฟื้นที่หมู่บ้าน กลับเข้าได้จนกว่าจะปิด
   แต้มอัปได้ในสำนักส่วนตัวของตัวเองเท่านั้น 3 ส่วน (ตัวเอง ผู้อาวุโสทั้งกลุ่ม ศิษย์ทั้งกลุ่ม) ส่วนละ 3 ค่า (พละกำลัง เลือด ป้องกัน) ค่าละ 200 ขั้น (รอบ 195 เดิม 100) ขั้นละ +2% ขั้นแรก 50 แต้ม ขั้นต่อไปแพงขึ้น 10% กดหนึ่งครั้ง = หนึ่งค่าหนึ่งขั้น
   หัวหน้าทีมเข้าชั้นไหน ลูกทีมที่ยอมให้หัวหน้าพาไปถูกพามาข้างหัวหน้า ลูกทีมตายแล้ว หัวหน้าเรียกกลับมาได้ด้วยเมนูทีม (T) */
 const SW={err:0,kills:0,pts:0,sIn:0,sOut:0,ent:0,warn:'',was:null,pend:0,tpend:0,up:0,fix:0};window.__SW63=SW;
 const err=(w,e)=>{SW.err++;SW.last=w+': '+((e&&e.message)||e);try{bugLog('รอบที่ 63',SW.last)}catch(x){}};
 const cnt=id=>{try{const a=S.inv.find(q=>q&&q.id===id);return a?Math.max(0,Math.floor(+a.q||0)):0}catch(e){return 0}};
 const HR=3600000,TZ=7*HR,DAY=24*HR,O0=20*HR,O1=21*HR,/* รอบ 168 (ผู้บงการสั่ง): เปิด 20 นาฬิกา ถึง 21 นาฬิกา เวลาไทย (เดิม 12 ถึง 13 นาฬิกา) */MAXLV=200,PER=.02;/* รอบ 195 (30 พ.ย. 2569 ผู้บงการสั่ง): ขั้นอัปสูงสุดค่าละ 200 ขั้น (เดิม 100) ราคาสูตรเดิม ระบบอื่นอ่านค่าเดียวกันจาก window.__SWUP (MAX PER lv) */
 const swNow=()=>Date.now();/* ชุดแก้รอบ 199: ตัดตัวเลื่อนเวลาทดสอบออก (เดิมตั้งค่าจากคอนโซลของเบราว์เซอร์แล้วเปิดสงครามสำนักนอกเวลา เก็บแต้มสงครามได้ทั้งวัน) */
 const swT=()=>((swNow()+TZ)%DAY+DAY)%DAY,swDay=()=>Math.floor((swNow()+TZ)/DAY);
 /* รอบที่ 68: ผู้พัฒนาตั้งกิจกรรมเปิดสงครามสำนักเพิ่มได้ เวลาปกติ 20 นาฬิกายังเปิดตามปกติ */
 const swEv=()=>{try{return window.__EVT&&window.__EVT.act?window.__EVT.act('sw'):null}catch(e){return null}};
 const swDef=()=>{const t=swT();return t>=O0&&t<O1};
 const swOpen=window.__SWOPEN=()=>swDef()||!!swEv(),swLeft=()=>{let l=swDef()?Math.max(0,O1-swT()):0;const e=swEv();if(e)l=Math.max(l,e.end-window.__EVT.now());return l},swNext=()=>{const t=swT();let n=t<O0?O0-t:DAY-t+O0;try{const x=window.__EVT&&window.__EVT.next('sw');if(x&&x.ms>0&&x.ms<n)n=x.ms}catch(e){}return n};
 const swEvN=()=>{const e=swEv();return e&&!swDef()?' กิจกรรมพิเศษ'+(e.e.n?' '+e.e.n:''):''};
 const tm=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return((h?h+' ชั่วโมง ':'')+(m?m+' นาที ':'')+(!h&&!m?x+' วินาที':'')).trim()};
 const swStat=()=>swOpen()?'สงครามสำนักเปิดอยู่'+swEvN()+' ปิดในอีก '+tm(swLeft()):'สงครามสำนักปิดอยู่ เปิดครั้งต่อไปในอีก '+tm(swNext())+'';
 const Fm=n=>Math.round(+n||0).toLocaleString('en-US');
 const FL=[null,
  {n:'ลานศึกหน้าผาลมกรด',d:'ลานหินบนหน้าผา ลมกรดพัดแรง อสูรขั้นต้นเฝ้าลาน',p:10},
  {n:'หุบเขาเลือดสำนัก',d:'หุบเขาที่สำนักต่างๆ เคยรบกัน ดินชุ่มเลือด อสูรขั้นกลางซุ่มอยู่ทุกซอก',p:20},
  {n:'ทุ่งศพเซียนศึก',d:'ทุ่งกว้างเต็มไปด้วยอาวุธหักของเซียนที่ตายในสงคราม อสูรขั้นสูงเดินเพ่นพ่าน',p:50},
  {n:'แท่นสวรรค์ชิงสำนัก',d:'แท่นหินลอยกลางฟ้า สายฟ้าแลบรอบตัว อสูรที่แข็งแกร่งที่สุดของสงคราม',p:100}];
 const swZ=f=>'sw'+f,swOf=zid=>{const m=/^sw([1-4])$/.exec(String(zid||''));return m?+m[1]:0};
 const swIn=()=>{const z=zoneAt(S.x,S.y);return z?swOf(z.id):0};
 const BX=f=>{const X0=16000+(f-1)*260,Y0=9500;return{X0,Y0,w:200,h:200,in:[X0+100,Y0+192]}};
 const GX=347,GY=265;/* ประตูทางทิศตะวันออกของหมู่บ้านลำธารใส ขอบหมู่บ้านก่อนถึงทุ่งกระต่ายตะวันออก */
 /* ---------- เสียง (ลงทะเบียนให้คนรอบตัวได้ยินเสียงเดียวกัน กฎหมวด 18) ---------- */
 const AU=window.__AUDIO||{},REG=AU.ACTREG,PLA=AU.PLA;
 const SND={swin:[['portal',.65,0],['whoosh',.5,.2],['thud_b',.5,.45]],swout:[['whoosh',.55,0],['portal',.5,.15]],swup:[['anvil',.5,0],['ring',.55,.3],['levelup',.55,.6]],swmode:[['tap',.6,0],['ring',.4,.12]],swpt:[['coins',.5,0],['HandleSmallLeather2',.55,.12]]/* รอบที่ 77: เดิมใช้ ring ซ้ำกับเสียงแชทเข้า เปลี่ยนเป็นเหรียญตกลงถุงหนัง */};
 const ANN={swopen:[['gong',1,0],['thud_b',1,.15],['thud_b',.95,.5],['thunder',.9,.8],['thud_b',1,1.1],['gong',1,1.5],['thunder',.95,2]],swwarn:[['gong',.9,0],['thud_b',.8,.3],['gong',.85,.8]],swclose:[['gong',.8,0],['portal',.6,.3]]};
 try{if(Array.isArray(REG)&&PLA)Object.keys(SND).forEach(c=>{if(!REG.includes(c))REG.push(c);PLA[c]=SND[c]})}catch(e){err('ลงทะเบียนเสียงสงครามสำนัก',e)}
 const fx=c=>{try{(SND[c]||[]).forEach(a=>{try{snd18(a[0],a[1],a[2])}catch(x){}});mp18(c)}catch(e){SW.err++}};
 const fxL=c=>{try{(ANN[c]||[]).forEach(a=>{try{snd18(a[0],a[1],a[2])}catch(x){}})}catch(e){SW.err++}};/* เสียงประกาศทั้งเกม ทุกเครื่องเล่นเอง ไม่ส่งซ้ำ */
 const tele=(x,y)=>{posAllow(3000);try{if(CAST&&CAST.on)castCancel()}catch(e){}S.x=x;S.y=y;S.alt=0;S.f=0;S.med=false;walk=false;target=null;auto=false;try{posNote()}catch(e){}};
 /* ---------- แต้มสงครามสำนัก ---------- */
 I.swpt={n:'แต้มสงครามสำนัก',u:'swpt',p:0};IDESC.swpt='แต้มที่ได้จากการฆ่าอสูรในสงครามสำนัก ชั้นที่ 1 ได้ตัวละ 10 แต้ม ชั้นที่ 2 ได้ 20 ชั้นที่ 3 ได้ 50 ชั้นที่ 4 ได้ 100 ทีมที่อยู่ชั้นเดียวกันได้เต็มทุกคน นำไปอัปพลังตัวเอง ผู้อาวุโส และศิษย์ ได้ในสำนักส่วนตัวของเจ้า กด Shift U ซื้อเพิ่มได้ที่ร้านหยกเซียน กด F7 เลือก แต้มสงครามสำนัก อัตรา 1 บาทต่อ 500,000 แต้ม';/* รอบ 197 */
 /* ---------- ชั้นของสงคราม: อสูรต่างกันทุกชั้น ---------- */
 const bossK=k=>{try{return BOSSES.includes(k)||!!BOSSREQ[k]}catch(e){return false}};
 const RL=50,okM=k=>k!=='rab'&&!bossK(k)&&MRM[k]!=null&&MD[k]&&MD[k].hp&&!/^(nl[mb]\d|sr\d)/.test(k);/* รอบ 86: สงครามสำนักออกแบบไว้กับ 50 ขั้น ใช้อสูรทวีปรอบนอกเท่านั้น *//* รอบที่ 77: อสูรดินแดนใจกลางไม่ปนเข้าสงครามสำนัก ชั้นต่างๆ ใช้อสูรชุดเดิม *//* กระต่ายอยู่ได้เฉพาะทุ่ง */
 const kinds=f=>{const lo=Math.floor((f-1)*RL/4),hi=Math.floor(f*RL/4)-1;let L=Object.keys(MD).filter(k=>okM(k)&&MRM[k]>=lo&&MRM[k]<=hi).sort((a,b)=>MRM[a]-MRM[b]);
  if(!L.length)L=Object.keys(MD).filter(k=>okM(k)&&MRM[k]<=hi).sort((a,b)=>MRM[b]-MRM[a]).slice(0,1);if(L.length>3)L=[L[0],L[Math.floor(L.length/2)],L[L.length-1]];return[...new Set(L)]};
 const SWK={};
 for(let f=1;f<=4;f++){const B=BX(f),zid=swZ(f);SWK[f]=kinds(f);
  if(!Z.some(z=>z.id===zid))Z.push({id:zid,n:'สงครามสำนัก ชั้นที่ '+f+' '+FL[f].n,r:[B.X0,B.Y0,B.X0+B.w,B.Y0+B.h],b:.4,min:0,sw:1});
  const z=Z.find(q=>q.id===zid);
  if(SWK[f].length&&!MS.some(m=>m.z===zid)){const used=new Set();for(let i=0,g=0;i<55&&g<6000;g++){/* รอบที่ 75: ชั้นละ 45 ตัว (เดิม 60) รอบ 87: 55 ตัว */const x=B.X0+8+Math.floor(Math.random()*(B.w-16)),y=B.Y0+8+Math.floor(Math.random()*(B.h-44)),key=x+','+y;if(used.has(key)||Math.hypot(x-B.in[0],y-B.in[1])<28)continue;used.add(key);spawn(z,SWK[f][i%SWK[f].length],x,y);i++}}/* ไม่เกิดทับช่องเดียวกัน ไม่เกิดใกล้ทางเข้า */
  W.push({z:zid,n:'ประตูมิติทางออก ออกจากสงครามสำนัก (ถึงแล้วกด Enter)',x:B.in[0],y:B.in[1]+2,swout:1})}
 try{const FS=AU.FSURF,ZB=AU.ZBED,AM=window.__AMBP,MA=HOOK.MAI,SF={1:'k',2:'b',3:'sand',4:'m'},BD={1:['r_lp_windhigh_1',.14,0],2:['r_lp_windforest_1',.12,0],3:['r_lp_windhigh_1',.1,0],4:['r_lp_windhigh_1',.16,0]},AB={1:'m',2:'b',3:'m',4:'m'};
  for(let f=1;f<=4;f++){const zid=swZ(f),B=BX(f);if(FS&&!FS[zid])FS[zid]=FS[SF[f]]||FS.m;if(ZB&&!ZB[zid])ZB[zid]=BD[f];if(AM&&!AM[zid])AM[zid]=AM[AB[f]]||AM.v;
   if(MA&&SWK[f].length){if(!MA.terr)MA.terr={};const T={};SWK[f].forEach(k=>{T[k]=[[B.X0+1,B.Y0+1,B.X0+B.w-1,B.Y0+B.h-1]]});MA.terr[zid]=T}}}catch(e){err('บรรยากาศสงครามสำนัก',e)}
 W.push({z:'v',n:'ผู้เฝ้าประตูสงครามสำนัก ทิศตะวันออกของหมู่บ้าน (กด Enter คุย)',x:GX,y:GY,npc:'sw63'});
 try{NPCDO.sw63='พาเข้าสงครามสำนัก 4 ชั้น เปิดทุกวันเวลา 20 นาฬิกา (กด Enter คุย)'}catch(e){}try{VD.npc_sw63=.5}catch(e){}
 const RULE='เปิดทุกวันเวลา 20 นาฬิกา นาน 1 ชั่วโมง เตือนล่วงหน้า 10 นาที 5 นาที และ 1 นาที / ประตูอยู่ทิศตะวันออกของหมู่บ้านลำธารใส ตอนเปิดกด Shift P เลือกประตู แล้วเดินตามเสียง / มี 4 ชั้น เข้าได้ทุกชั้น อสูรตัวละ 10 20 50 และ 100 แต้มตามชั้น / ฆ่าผู้เล่นไม่ได้แต้ม คนในทีมที่อยู่ชั้นเดียวกันได้แต้มเต็มทุกคน / ข้างในฆ่ากันได้ โหมดสันติภาพใช้ไม่ได้ เลือกแบบโหมดสู้ที่ Shift F3 / ตายแล้วฟื้นที่หมู่บ้าน กลับเข้ามาใหม่ได้จนกว่าจะปิด / หัวหน้าทีมเรียกลูกทีมมาข้างกายได้ กด T / แต้มใช้อัปพลังตัวเอง ผู้อาวุโส และศิษย์ ในสำนักส่วนตัว กด Shift U';
 /* ---------- เข้าออก ---------- */
 const myU=()=>{try{const m=HOOK.vc().MP;return m&&m.auth&&m.auth.currentUser?m.auth.currentUser.uid:''}catch(e){return ''}};
 const PT=()=>{try{return window.__PTY&&window.__PTY.P?window.__PTY.P():null}catch(e){return null}};
 const mates=()=>{const p=PT(),u=myU();return p&&u?p.m.filter(a=>a&&a.u&&a.u!==u):[]};
 function leadPull(){try{const p=PT(),u=myU();if(!p||!u||p.id!==u||!window.__PTY.ctl)return;const z=zoneAt(S.x,S.y);if(!z)return;const L=mates();if(!L.length)return;L.forEach(a=>window.__PTY.ctl(a.u,'P',S.x+','+S.y+','+z.id+',0'));say('พาลูกทีม '+L.length+' คนตามมา')}catch(e){SW.err++}}
 function swEnter(f){if(!swOpen())return say(swStat());if(!FL[f])return;if(TB&&TB.on)return say('ทัณฑ์สายฟ้ากำลังดำเนินอยู่ เข้าสงครามสำนักไม่ได้');if(!(S.hp>0))return say('ยังฟื้นไม่เต็มตัว เข้าไม่ได้');if(S.fl)return say('ลงถึงพื้นก่อน');
  const B=BX(f);tele(B.in[0],B.in[1]);if(!drP((zoneAt(S.x,S.y)||{}).id))fx('swin');SW.ent++;try{save()}catch(e){}
  say('เข้าสู่สงครามสำนัก ชั้นที่ '+f+' '+FL[f].n+' อสูรตัวละ '+FL[f].p+' แต้ม ที่นี่ฆ่ากันได้ ปิดในอีก '+tm(swLeft()));
  setTimeout(leadPull,600)}
 function swLeave(why){const zw9=(zoneAt(S.x,S.y)||{}).id;{const b=S.swb;delete S.swb;let bz=null;try{bz=b&&Number.isFinite(b.x)&&Number.isFinite(b.y)?zoneAt(b.x,b.y):null}catch(e){}if(bz&&bz.nl77){tele(b.x,b.y);if(!drP(zw9))fx('swout');try{save()}catch(e){}return say((why||'ออกจากสงครามสำนัก')+' กลับมาที่ '+bz.n)}}tele(GX,GY+2);if(!drP(zw9))fx('swout');try{save()}catch(e){}say((why||'ออกจากสงครามสำนัก')+' กลับมาที่หมู่บ้านลำธารใส')}
 function gateMenu(n){const o=swOpen(),it=[];
  if(o)for(let f=1;f<=4;f++)it.push({t:'เข้าชั้นที่ '+f+' '+FL[f].n+' อสูร '+SWK[f].map(k=>MD[k].n).join(' ')+' ฆ่าได้ตัวละ '+FL[f].p+' แต้ม',fl:f});
  else it.push({t:'ประตูปิดอยู่ '+swStat(),info:1});
  it.push({t:'แต้มสงครามสำนักของเจ้า '+Fm(cnt('swpt'))+' แต้ม',pt:1},{t:'ฟังกติกาสงครามสำนัก',rule:1});
  menu(n.n+' '+swStat(),it,{ent:x=>{if(x.info)return say(x.t);if(x.pt)return say(x.t+hintS('swpt1','อัปพลังได้ในสำนักส่วนตัว กด Shift U',''));if(x.rule)return readL('กติกาสงครามสำนัก',RULE);mode='play';mn=null;try{const z0=zoneAt(S.x,S.y);if(!swIn()){if(z0&&z0.nl77)S.swb={x:S.x,y:S.y};else delete S.swb}}catch(e){}/* รอบที่ 78: เข้าจากดินแดนใจกลาง ออกมากลับที่เดิม */swEnter(x.fl)}})}
 {const ot=A.talk;A.talk=function(){try{if(mode==='play'){const n=npcNear();if(n&&n.npc==='sw63')return gateMenu(n)}}catch(e){err('ประตูสงครามสำนัก',e);return}return ot.apply(this,arguments)}}
 {const oe=A.enter;A.enter=function(){try{if(mode==='play'&&swIn()){const z=zoneAt(S.x,S.y),w=W.find(q=>q.swout&&q.z===z.id&&dist(S,q)<=2);if(w)return swLeave()}}catch(e){err('ออกสงครามสำนัก',e);return}return oe.apply(this,arguments)}}
 /* ข้อความแต้ม a 0 ล่าเอง 1 ทีมล่าอสูร รอบ 299: ขึ้นต้นต้องตรงกับ WARMSG299 (หมวดเสียงอ่านใน F6) ตัวตรวจตอนเปิดเกมเทียบให้ */
 const swMsg=(a,q)=>(a?'ทีมล่าอสูรได้ ':'ได้')+'แต้มสงครามสำนัก '+Fm(q)+' แต้ม รวม '+Fm(cnt('swpt'));
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if(![0,1].every(a=>WARMSG299.test(swMsg(a,1))))is.push('สงครามสำนัก: ข้อความแต้มไม่เข้าหมวดเสียงอ่านใน F6')}catch(e){is.push('สงครามสำนัก: ตรวจข้อความแต้มไม่ได้ '+e.message)}});
 /* ---------- ประกาศ เปิด ปิด ---------- */
 setTimeout(()=>{try{if(swOpen())say('ประกาศ '+swStat()+' ประตูอยู่ทิศตะวันออกของหมู่บ้านลำธารใส กด Shift P')}catch(e){}},11000);
 setInterval(()=>{try{const o=swOpen(),d=swDay();if(SW.was===null)SW.was=o;
   if(o&&!SW.was){fxL('swopen');say('ประกาศ สงครามสำนักเปิดแล้ว'+swEvN()+' นาน '+tm(swLeft())+' ประตูอยู่ทิศตะวันออกของหมู่บ้านลำธารใส กด Shift P',1)}
   if(!o&&SW.was){fxL('swclose');say('ประกาศ สงครามสำนักปิดแล้ว เปิดอีกครั้งในอีก '+tm(swNext()),1)}SW.was=o;
   if(!o){const nx=swNext(),k=nx<=60000?'1':nx<=300000?'5':nx<=600000?'10':'';const wk='o'+Math.round((Date.now()+nx)/60000)+k;if(k&&SW.warn!==wk){SW.warn=wk;fxL('swwarn');say('ประกาศ สงครามสำนักจะเปิดในอีก '+Math.max(1,Math.ceil(nx/60000))+' นาที',1)}}
   else{const l=swLeft(),k=l<=60000?'1':l<=300000?'5':'';const wk='c'+Math.round((Date.now()+l)/60000)+k;if(k&&swIn()&&SW.warn!==wk){SW.warn=wk;fxL('swwarn');say('อีก '+Math.max(1,Math.ceil(l/60000))+' นาที สงครามสำนักจะปิด',1)}}
   if(swIn()&&mode!=='input'){if(!o){if(mode==='menu'){mode='play';mn=null}swLeave('หมดเวลา สงครามสำนักปิดลง ม่านค่ายกลผลักเจ้าออกมา')}}
   if(SW.pend>0){const q=SW.pend;SW.pend=0;fx('swpt');say(swMsg(0,q))}
   if(SW.tpend>0){const q=SW.tpend;SW.tpend=0;say(swMsg(1,q))}
  }catch(e){SW.err++;err('สงครามสำนัก',e)}},1000);
 /* ---------- ฆ่าอสูรได้แต้ม ทีมชั้นเดียวกันได้เต็มทุกคน ---------- */
 const SHQ={};
 KILLH.push(m=>{try{if(!m||!MD[m.k]||m.rk)return;/* รอบ 199: อสูรร่วมที่คนอื่นตีปิด แต้มสงครามสำนักนับที่คนตีปิดและทีมของเขา ไม่นับซ้ำ */const f=swOf(m.z||((zoneAt(m.x,m.y)||{}).id));if(!f||!swOpen())return;const p=FL[f].p;add('swpt',p,'swk,'+f);SW.kills++;SW.pts+=p;SW.pend+=p;
   mates().forEach(a=>{const k=a.u+'|'+f;SHQ[k]=(SHQ[k]||0)+p})}catch(e){SW.err++;err('แต้มสงครามสำนัก',e)}});
 setInterval(()=>{try{const c=window.__PTY&&window.__PTY.ctl;if(!c)return;const d=swDay();Object.keys(SHQ).forEach(k=>{const q=SHQ[k];delete SHQ[k];const i=k.indexOf('|'),u=k.slice(0,i),f=k.slice(i+1);if(q>0){c(u,'W',f+','+q+','+d);SW.sOut+=q}})}catch(e){SW.err++}},3000);
 /* ---------- คนที่ทำร้ายเราหรือทีม (โหมดทีม) ---------- */
 const AG={},AGS={};
 window.__AGGR=uid=>!!(uid&&AG[uid]&&Date.now()-AG[uid]<60000);
 window.__AGG=uid=>{try{if(!uid)return;const now=Date.now();AG[uid]=now;if(AGS[uid]&&now-AGS[uid]<8000)return;AGS[uid]=now;const c=window.__PTY&&window.__PTY.ctl;if(c)mates().forEach(a=>{if(a.u!==uid)c(a.u,'Y',String(uid).slice(0,60))})}catch(e){SW.err++}};
 window.__SWCTL=(from,fn,ty,pl,age)=>{if(ty==='Y'){if(age>60000)return;const id=String(pl||'');if(/^[A-Za-z0-9_-]{6,60}$/.test(id)&&id!==myU())AG[id]=Date.now();return}
  if(ty==='W'){if(age>60000)return;const a=String(pl||'').split(','),f=+a[0],q=Math.floor(+a[1]),d=+a[2];if(!(f>=1&&f<=4)||!(q>0)||q>FL[f].p*60||d!==swDay())return;if(!swOpen()||swIn()!==f)return;add('swpt',q,'swt,'+f);SW.sIn+=q;SW.tpend+=q;try{save()}catch(e){}}};
 /* ---------- อัปพลังด้วยแต้ม ---------- */
 const GN={me:'ตัวเจ้าเอง',e:'ผู้อาวุโสทั้งหมดในสำนัก',d:'ศิษย์ทั้งหมดในสำนัก'},KN={a:'พละกำลัง (พลังโจมตี)',h:'เลือด',d:'ป้องกัน'};
 const lv=v=>{v=Math.floor(+v||0);return v<0?0:v>MAXLV?MAXLV:v};
 const UP=()=>{let u=S.swu;if(!u||typeof u!=='object'||Array.isArray(u))u=S.swu={};['me','e','d'].forEach(g=>{if(!u[g]||typeof u[g]!=='object'||Array.isArray(u[g]))u[g]={};['a','h','d'].forEach(k=>{u[g][k]=lv(u[g][k])})});return u};
 const cost0=n=>Math.round(50*Math.pow(1.1,n-1)),cost=n=>{const c=cost0(n);return (window.__PRMMO&&window.__PRMMO())?Math.max(1,Math.ceil(c/2)):c};/* รอบ 129: สมาชิกเซียนจ่ายครึ่งราคา *//* ราคาขั้นที่ n (ขั้นแรก 50 ขั้นถัดไปแพงขึ้น 10%) */
 const mul=(g,k)=>{try{const u=S.swu&&S.swu[g];return 1+PER*lv(u&&u[k])}catch(e){return 1}};
 window.__SWF=(n,k)=>mul(n&&n.r==='e'?'e':'d',k);
 {const os=sectB;sectB=function(k){let v=os.apply(this,arguments);try{if(k==='atk')v*=mul('me','a');else if(k==='hp')v*=mul('me','h');else if(k==='def')v*=mul('me','d')}catch(e){}return v}}
 /* ป้องกันพื้นฐานของตัวละครที่ยังไม่มีเกราะต่ำมาก (5) +2% ปัดแล้วไม่ขึ้น จึงบวกเพิ่มขั้นละ 1 แต้มป้องกันด้วย ทุกขั้นต้องขึ้นจริง (กฎ: อัปแล้วค่าต้องขึ้นจริง) */
 {const of=fdB;fdB=function(k){let v=of.apply(this,arguments);try{if(k==='def'){const u=S.swu&&S.swu.me;v+=lv(u&&u.d)}}catch(e){}return v}}
 const inMyPS=()=>{const z=zoneAt(S.x,S.y);return !!(S.ps&&z&&z.id==='ps_in')};
 const foPow=n=>{try{const s=window.__FOSTAT(n),a=R[Math.min(s.st,R.length-1)][0]*mul(n.r==='e'?'e':'d','a');return Math.round(a+s.df*3+s.mx/20)}catch(e){return 0}};
 function upMenu(g,keep){const u=UP(),have=cnt('swpt'),it=['a','h','d'].map(k=>{const c=u[g][k],nx=c>=MAXLV?0:cost(c+1);return{t:KN[k]+' ขั้น '+c+' จาก '+MAXLV+' ตอนนี้ +'+Math.round(c*PER*100)+'%'+(c>=MAXLV?' เต็มแล้ว':' ขั้นต่อไปใช้ '+Fm(nx)+' แต้ม'+(have<nx?' แต้มไม่พอ':'')),k}});
  it.push({t:'มีแต้ม '+Fm(have)+' แต้ม กดหนึ่งครั้งอัปหนึ่งค่าหนึ่งขั้น'+((window.__PRMMO&&window.__PRMMO())?' สมาชิกเซียนจ่ายครึ่งราคา':'')+' ซื้อแต้มเพิ่มได้ที่ร้านหยกเซียน กด F7 เลือก แต้มสงครามสำนัก',info:1});/* รอบ 197 */
  menu('อัป'+GN[g]+' ด้วยแต้มสงครามสำนัก',it,{ent:x=>{if(x.info)return say(x.t);if(!inMyPS())return say('ต้องอยู่ในสำนักส่วนตัวของเจ้าก่อนจึงอัปได้');const U=UP(),c=U[g][x.k];if(c>=MAXLV)return say(KN[x.k]+'ของ'+GN[g]+' เต็ม '+MAXLV+' ขั้นแล้ว');const nx=cost(c+1);if(cnt('swpt')<nx)return say('แต้มไม่พอ ขั้นต่อไปใช้ '+Fm(nx)+' แต้ม มี '+Fm(cnt('swpt'))+' แต้ม');
    if(remN('swpt',nx,'swu,'+nx)<nx)return say('หักแต้มไม่สำเร็จ');U[g][x.k]=c+1;try{hwSnap()}catch(e){SW.err++}/* รอบ 195: จำขั้นสูงสุดก่อนเซฟ */SW.up++;fx('swup');try{save()}catch(e){}const i=mn?mn.i:0;upMenu(g,i);say('อัป'+KN[x.k]+'ของ'+GN[g]+' เป็นขั้น '+(c+1)+' +'+Math.round((c+1)*PER*100)+'% ใช้ '+Fm(nx)+' แต้ม เหลือ '+Fm(cnt('swpt')))}});
  if(keep!=null&&mn&&mn.items&&mn.items[keep])mn.i=keep}
 function powMenu(){const L=[];try{L.push({t:'ตัวเจ้า พลังรบ '+Fm(window.__MYPW?window.__MYPW():0)});(S.ps&&Array.isArray(S.ps.npcs)?S.ps.npcs:[]).forEach(n=>{if(!n||!n.n)return;const s=window.__FOSTAT(n);L.push({t:(n.r==='e'?'ผู้อาวุโส ':'ศิษย์ ')+n.n+' '+realmName(s.st)+' พลังรบ '+Fm(foPow(n))+' เลือด '+nShort(s.hp*hpU(s.st),1)+' จาก '+nShort(s.mx*hpU(s.st),1)+' ป้องกัน '+dfN(s.df,s.st)+(n.dt>Date.now()?' บาดเจ็บสาหัส ฟื้นในอีก '+tm(n.dt-Date.now()):'')})})}catch(e){SW.err++}
  menu('ค่าพลังของเจ้า ผู้อาวุโส และศิษย์',L,{ent:x=>say(x.t)})}
 function swUpMain(){const u=UP(),s=g=>KN.a.split(' ')[0]+' '+u[g].a+' เลือด '+u[g].h+' ป้องกัน '+u[g].d;
  if(!S.ps)return say('มี '+Fm(cnt('swpt'))+' แต้ม ต้องมีสำนักส่วนตัวก่อนจึงอัปได้');
  menu('อัปพลังด้วยแต้มสงครามสำนัก มี '+Fm(cnt('swpt'))+(inMyPS()?'':' ต้องอยู่ในสำนักของเจ้า'),[{t:'ตัวเจ้าเอง ขั้น '+s('me'),g:'me'},{t:'ผู้อาวุโสทั้งหมด ขั้น '+s('e'),g:'e'},{t:'ศิษย์ทั้งหมด ขั้น '+s('d'),g:'d'},{t:'ดูค่าพลังของเจ้า ผู้อาวุโส และศิษย์',pw:1}],{ent:x=>{if(x.pw)return powMenu();upMenu(x.g)}})}
 window.__SWUP={main:swUpMain,up:upMenu,cost,mul,UP,MAX:MAXLV,PER,lv};/* รอบ 195: เพดานขั้นและร้อยละต่อขั้น ให้เพดานต่อสู้ผู้เล่น (รอบ 184) และตัวจับพลังเกินจริง (รอบ 127) ใช้ค่าเดียวกับระบบอัป lv(1e9) = เพดานจริงในบล็อกนี้ */
 {const o=A.sect15;if(typeof o==='function')A.sect15=function(){const r=o.apply(this,arguments);try{if(mode==='menu'&&mn&&Array.isArray(mn.items)&&!mn.items.some(x=>x&&x._sw)){const oe=mn.ent,it={t:'อัปพลังด้วยแต้มสงครามสำนัก ตัวเจ้า ผู้อาวุโส ศิษย์ (มี '+Fm(cnt('swpt'))+' แต้ม)',_sw:1},ci=mn.items.findIndex(x=>x&&x.a==='cl');if(ci>=0)mn.items.splice(ci,0,it);else mn.items.push(it);mn.ent=function(x){if(x&&x._sw)return swUpMain();return oe?oe.apply(this,arguments):undefined}}}catch(e){err('เมนูอัปสำนัก',e)}return r}}
 /* ตัวเฝ้าค่าห้ามลด (บั๊กเคยเกิดกับระดับหลอม): ขั้นอัปลดลงเองให้คืนค่า
    รอบ 195: จำขั้นสูงสุดที่เคยมีไว้ในเซฟด้วย S.swu.mx ({me,e,d} x {a,h,d}) เพราะเกมรุ่นก่อนรอบ 195 ตัดขั้นที่เกิน 100 เหลือ 100 ทุก 3 วินาที
    ถ้าผู้เล่นเปิดเกมรุ่นเก่าที่ค้างในแคชของเบราว์เซอร์ (ไม่เกินราว 10 นาทีหลังลงเว็บ ก่อนเกมโหลดหน้าใหม่เอง) ขั้นที่ถูกตัดจะถูกเซฟขึ้นเซิร์ฟเวอร์
    เกมรุ่นเก่าไม่แตะ S.swu.mx เกมรุ่นนี้จึงคืนขั้นจาก mx ได้เสมอ แล้วเซฟทันที / ตัวนับ monoSc และตัวรวมค่าสูงสุดของ F8 นับเฉพาะ me e d ไม่นับ mx
    เซฟเก่าไม่มี mx = สร้างจากขั้นที่มีอยู่ / ไม่มีทางที่ขั้นอัปลดลงตามกติกา (ไม่มีการล้างขั้น) จึงคืนได้ทุกกรณี */
 const HW={me:{},e:{},d:{}};
 const hwMx=()=>{const u=UP();let m=u.mx;if(!m||typeof m!=='object'||Array.isArray(m))m=u.mx={};['me','e','d'].forEach(g=>{if(!m[g]||typeof m[g]!=='object'||Array.isArray(m[g]))m[g]={};['a','h','d'].forEach(k=>{m[g][k]=lv(m[g][k])})});return m};
 const hwSnap=()=>{let ch=0;const u=UP(),m=hwMx();['me','e','d'].forEach(g=>['a','h','d'].forEach(k=>{const v=u[g][k];if(v>(HW[g][k]||0))HW[g][k]=v;if(v>m[g][k]){m[g][k]=v;ch++}}));return ch};
 const hwKeep=()=>{let n=0;const lk=()=>!!(window.__DUP||window.__SAVE_LOCK);if(!lk()){const u=UP(),m=hwMx();['me','e','d'].forEach(g=>['a','h','d'].forEach(k=>{const w=Math.max(HW[g][k]||0,m[g][k]);if(w>u[g][k]&&w<=MAXLV){const was=u[g][k];u[g][k]=w;n++;SW.fix++;try{bugLog('อัปสงครามสำนัก',GN[g]+' '+KN[k]+' ลดจาก '+w+' เหลือ '+was+' คืนค่าให้แล้ว')}catch(e){}}}))}const ch=hwSnap();SW.hwT=Date.now();if(n)SW.hwN=(SW.hwN|0)+n;if((n||ch)&&!lk()){try{save()}catch(e){}}return n};/* คืนค่าแล้ว หรือขั้นสูงสุดที่จำไว้ขยับ (เช่น F8 คืนค่าที่ลดลง) เซฟทันที */
 hwSnap();window.__SWUP.keep=hwKeep;
 setInterval(()=>{try{hwKeep()}catch(e){SW.err++}},3000);
 /* ---------- ประตูที่เปิดอยู่ ติดตามด้วย Shift P ---------- */
 window.__TRKPTS=()=>{const L=[];try{if(swOpen())L.push({n:'ประตูสงครามสำนัก',x:GX,y:GY,z:'v',ok:swOpen});const M=window.__MJ54;if(M&&M.open&&M.open())W.filter(w=>w.npc==='mj54').forEach(w=>L.push({n:'ประตูดินแดนลับ ('+(((Z.find(q=>q.id===w.z))||{}).n||'')+')',x:w.x,y:w.y,z:w.z,ok:M.open}))}catch(e){SW.err++}return L};
 /* ---------- โหมดสู้ผู้เล่น 3 แบบ (Shift F3) ---------- */
 const MDN={all:'ทั้งหมด ไม่ตีทีม',team:'ทีม ตีเฉพาะคนที่ทำร้ายเจ้าหรือทีมก่อน',sect:'สำนัก ทุกคนเป็นศัตรูรวมคนในทีม'};
 const pvm=()=>S.pvm==='team'||S.pvm==='sect'?S.pvm:'all';
 /* รอบที่ 65: Shift F3 = โหมดสันติภาพ (แทนปุ่มเปิดปิด ใช้ S.pvp=0 เดิม ตีใครไม่ได้ ใครก็ตีไม่ได้ ใช้ได้เฉพาะนอกดินแดนลับและสงครามสำนัก) หรือโหมดสู้ 3 แบบ (S.pvp=1 กับ S.pvm) */
 {const op=A.pvp;const setPvp=v=>{if((S.pvp===1?1:0)===v)return;const os=say;try{say=function(){};op.apply(A)}finally{say=os}};
  A.pvp=function(){try{if(mode!=='play')return;const md=pvm(),pc=S.pvp!==1,us=x=>x?' (ใช้อยู่)':'';
   menu('โหมดสู้ผู้เล่น '+(pc?'สันติภาพ':'สู้แบบ'+MDN[md]),[{t:'โหมดสันติภาพ: ตีใครไม่ได้ และใครก็ตีเจ้าไม่ได้'+us(pc),m:'peace'},{t:'แบบทั้งหมด ไม่ตีทีม: ตีได้ทุกคนยกเว้นคนในทีม'+us(!pc&&md==='all'),m:'all'},{t:'แบบทีม: ตีได้เฉพาะคนที่ทำร้ายเจ้าหรือคนในทีมก่อน'+us(!pc&&md==='team'),m:'team'},{t:'แบบสำนัก: ทุกคนเป็นศัตรู รวมคนในทีม พวกเดียวกันมีแค่ผู้อาวุโสและศิษย์ของเจ้า'+us(!pc&&md==='sect'),m:'sect'}],
    {ent:x=>{mode='play';mn=null;if(x.m==='peace'){setPvp(0);fx('swmode');try{save()}catch(e){}return say('เปลี่ยนเป็นโหมดสันติภาพ ยกเว้นในดินแดนลับและสงครามสำนัก')}
     S.pvm=x.m;setPvp(1);fx('swmode');try{save()}catch(e){}say('เปลี่ยนเป็นโหมดสู้แบบ'+MDN[x.m]+' ใช้นอกเขตปลอดภัย')}})}catch(e){err('โหมดสู้',e)}}}
 /* ---------- คู่มือ ---------- */
 window.__GDX=[['บัฟเฟอร์เสียง แก้เสียงแตกและกระตุก',['กด Shift L แล้วเลือก บัฟเฟอร์เสียง','ปกติ 0.05 วินาที ใหญ่ 0.1 วินาที ใหญ่ที่สุด 0.2 วินาที ยิ่งใหญ่เสียงยิ่งไม่แตก แต่ช้ากว่าการกดเล็กน้อย','เลือกแล้วรีเฟรชหน้าเกมหนึ่งครั้งจึงมีผล']],['ตัวละครสำรองบนเซิร์ฟเวอร์',['เกมสำรองตัวละครของเจ้าขึ้นเซิร์ฟเวอร์เองทุกชั่วโมงและทุกวัน','ถ้าเงิน หินวิญญาณ ระดับหลอม จารึก หรือวิชาหาย แจ้งทีมงานพร้อมชื่อตัวละคร กู้คืนได้','กู้คืนแล้วเกมบอกเจ้าเอง ถ้ากู้ทั้งตัวละคร เกมจะโหลดใหม่หนึ่งครั้ง']],['โหมดลื่น เสียงไม่กระตุก',['กด Shift L ตั้งโหมดลื่น มี อัตโนมัติ เปิดตลอด และปิดตลอด','อัตโนมัติ: โทรศัพท์และคอมสเปกต่ำเปิดให้เอง และถ้าเครื่องทำงานไม่ทันระหว่างเล่นก็เปิดให้เอง','โหมดลื่นตัดเสียงก้องห้อง จำกัดเสียงที่ดังพร้อมกัน และใช้ตัวเล่นเสียงบัฟเฟอร์ใหญ่ เสียงจะไม่แตกไม่สะดุด','เปลี่ยนโหมดแล้วรีเฟรชหน้าเกมหนึ่งครั้งเพื่อให้ผลเต็มที่']],['กิจกรรมพิเศษ ดินแดนลับและสงครามสำนัก',['นอกจากเวลาเดิม (ดินแดนลับทุก 5 ชั่วโมง สงครามสำนักทุกวัน 20 นาฬิกา) ยังมีกิจกรรมพิเศษเปิดเพิ่มตามประกาศ','มีประกาศตอนตั้งกิจกรรม และเตือนก่อนเปิด 10 นาที 5 นาที และ 1 นาที','ตอนเปิดกด Shift P เลือกประตูที่เปิดอยู่ แล้วเดินตามเสียงไป กติกาข้างในเหมือนเดิมทุกอย่าง']],['สงครามสำนัก: เวลาเปิดและวิธีเข้า',['เปิดทุกวันเวลา 20 นาฬิกา นาน 1 ชั่วโมง มีประกาศเตือนล่วงหน้า 10 นาที 5 นาที และ 1 นาที ตอนเปิดมีเสียงกลองศึกดังสนั่น','ประตูอยู่ทิศตะวันออกของหมู่บ้านลำธารใส ตอนเปิดกด Shift P เลือก ประตูสงครามสำนัก แล้วเดินตามเสียงติ๊ดไป ปิดแล้วสัญญาณหายไป','ถึงผู้เฝ้าประตูแล้วกด Enter เลือกชั้น 1 ถึง 4 เข้าได้ทุกชั้น ไม่ต้องใช้ป้าย','ออกเองได้ที่ประตูมิติทางออกตรงจุดที่เข้ามา กด M เลือกแล้วเดินไป กด Enter','หมดเวลาถูกผลักออกมาที่หน้าประตูเอง']],
  ['สงครามสำนัก: แต้มและการล่า',['ฆ่าอสูรชั้นที่ 1 ได้ตัวละ 10 แต้ม ชั้นที่ 2 ได้ 20 ชั้นที่ 3 ได้ 50 ชั้นที่ 4 ได้ 100 อสูรแต่ละชั้นต่างกัน ชั้นยิ่งสูงยิ่งแข็งแกร่ง','ฆ่าผู้เล่นไม่ได้แต้ม แต่ข้างในฆ่ากันได้ไม่มีกฎ ปิดโหมดสู้ไม่ได้','ตั้งทีม (กด T) คนในทีมที่อยู่ชั้นเดียวกันได้แต้มเต็มทุกคน เรียกผู้ติดตามและสัตว์อสูรไปช่วยได้','หัวหน้าทีมเข้าชั้นไหน ลูกทีมที่ยอมให้หัวหน้าพาไปถูกพามาข้างหัวหน้าเอง','ตายแล้วฟื้นที่หมู่บ้าน เข้าใหม่ได้จนกว่าจะปิด หัวหน้าที่ยังอยู่ข้างในเรียกลูกทีมกลับมาได้ เมนูทีม เลือก เรียกลูกทีมทุกคนมาหาเจ้าตอนนี้']],
  ['สงครามสำนัก: อัปพลังด้วยแต้ม',['เข้าไปในสำนักส่วนตัวของเจ้า กด Shift U เลือก อัปพลังด้วยแต้มสงครามสำนัก','มี 3 ส่วน ตัวเจ้าเอง ผู้อาวุโสทั้งหมด ศิษย์ทั้งหมด ส่วนละ 3 ค่า พละกำลัง เลือด ป้องกัน','ค่าละ 200 ขั้น (เดิม 100 ขั้น) ขั้นละ +2% อัปเต็ม 200 ขั้นได้ +400% ขั้นแรกใช้ 50 แต้ม ขั้นต่อไปแพงขึ้นทีละ 10% เมนูอัปบอกราคาขั้นต่อไปทุกครั้ง','กดหนึ่งครั้งอัปได้หนึ่งค่าหนึ่งขั้น ต้องเลือกเองว่าจะอัปค่าไหน','เลือก ดูค่าพลังของเจ้า ผู้อาวุโส และศิษย์ เพื่อดูพลังรบของแต่ละคน','ใครมีผู้อาวุโสและศิษย์มาก ต้องแบ่งแต้มไปอัปทั้งตัวเองและสำนัก']],
  ['โหมดสันติภาพและโหมดสู้ผู้เล่น 3 แบบ',['กด Shift F3 เลือกโหมด','โหมดสันติภาพ: ตีใครไม่ได้ และใครก็ตีเจ้าไม่ได้ ใช้ได้เฉพาะนอกดินแดนลับและสงครามสำนัก ข้างในสู้ได้เสมอ ใช้แบบสู้ที่เลือกไว้ล่าสุด','แบบทั้งหมด ไม่ตีทีม: ตีได้ทุกคนยกเว้นคนในทีม','แบบทีม: ตีได้เฉพาะคนที่ทำร้ายเจ้าหรือคนในทีมก่อนภายใน 1 นาที','แบบสำนัก: ทุกคนเป็นศัตรูรวมคนในทีม พวกเดียวกันมีแค่ผู้อาวุโสและศิษย์ของเจ้า','ในดินแดนลับและสงครามสำนักสู้ได้เสมอ ใช้แบบที่เลือกไว้','ผู้อาวุโส ศิษย์ และสัตว์อสูรของศัตรูถูกตีได้ และของศัตรูก็ตีเจ้าได้','ผู้อาวุโสหรือศิษย์ของเจ้าตาย เกมบอกทันทีว่าใครตาย รอ 5 นาทีจึงฟื้น ฟื้นแล้วกด Shift U เลือกผู้ติดตาม เรียกมาข้างกายได้เลย']],
  ['ปุ่มเช็ครอบตัว A P และ Shift P',['กด Shift S เปลี่ยนหมวดของปุ่ม A มี 3 หมวด ผู้คนและร้านค้า สัตว์อสูรของผู้เล่นอื่น สัตว์อสูรของเจ้า','กด A บอกเฉพาะหมวดที่เลือก เรียงจากใกล้ไปไกล','F เช็คเลือดอสูรตัวที่เลือก Tab และ Shift Tab เลือกอสูรทีละตัว เหมือนเดิม','P บอกผู้เล่นและผู้ติดตามของผู้เล่นอื่นรอบตัว','Shift P ติดตามผู้เล่น ผู้ติดตาม หรือประตูที่เปิดอยู่ (ดินแดนลับ สงครามสำนัก) ด้วยเสียงติ๊ด ยิ่งใกล้ยิ่งถี่']]];
 /* ---------- ตัวตรวจ ---------- */
 CHK.push(()=>{const o=[];try{
   for(let f=1;f<=4;f++){const zid=swZ(f),z=Z.find(q=>q.id===zid);if(!z){o.push('สงครามสำนัก: ไม่พบชั้น '+f);continue}if(!SWK[f].length)o.push('สงครามสำนัก: ชั้น '+f+' ไม่มีอสูร');
    if(!MS.some(m=>m.z===zid))o.push('สงครามสำนัก: ชั้น '+f+' อสูรหายหมด');if(!W.some(w=>w.swout&&w.z===zid))o.push('สงครามสำนัก: ชั้น '+f+' ไม่มีประตูทางออก');
    Z.forEach(b=>{if(b!==z&&z.r[0]<=b.r[2]&&b.r[0]<=z.r[2]&&z.r[1]<=b.r[3]&&b.r[1]<=z.r[3])o.push('สงครามสำนัก: ชั้น '+f+' ทับ '+b.id)})}
   for(let a=1;a<=4;a++)for(let b=a+1;b<=4;b++)if(SWK[a].some(k=>SWK[b].includes(k)))o.push('สงครามสำนัก: ชั้น '+a+' กับ '+b+' อสูรซ้ำกัน');
   if(!W.some(w=>w.npc==='sw63'&&w.z==='v'))o.push('สงครามสำนัก: ผู้เฝ้าประตูหาย');if(!I.swpt)o.push('สงครามสำนัก: แต้มหาย');
   if(Math.abs(cost0(1)-50)>0||cost0(2)!==55)o.push('สงครามสำนัก: ราคาขั้นผิด');
   const u=UP();['me','e','d'].forEach(g=>['a','h','d'].forEach(k=>{if(!(u[g][k]>=0&&u[g][k]<=MAXLV))o.push('สงครามสำนัก: ขั้นอัปผิด')}));
   if(S.pvm!=null&&!['all','team','sect'].includes(S.pvm)){delete S.pvm}
   if(typeof window.__SWF!=='function'||typeof window.__AGG!=='function'||typeof window.__TRKPTS!=='function')o.push('สงครามสำนัก: ตัวเชื่อมหาย');
   if(SW.err>20)o.push('สงครามสำนัก: ผิดพลาด '+SW.err+' ครั้ง')}catch(e){o.push('สงครามสำนัก: ตัวตรวจพัง '+e.message)}return o});
})()}catch(e){console.error('R63',e);try{bugLog('รอบที่ 63','ตั้งระบบไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001940]

//#region [game 001980] รอบที่ 72 (13 พ.ย. 2569): สัตว์อสูรหายหลังรีเซ็ตเกม ตัวเฝ้าสัตว์อสูรห้ามหาย: จำสัตว์…
try{(()=>{/* ===== รอบที่ 72 (13 พ.ย. 2569): สัตว์อสูรหายหลังรีเซ็ตเกม =====
   ตัวเฝ้าสัตว์อสูรห้ามหาย: จำสัตว์อสูรทุกตัว (ในแหวนและในคอก) ไว้ในเครื่อง (ipo_petkeep|บัญชี) อัปเดตทุก 3 วินาที
   ตัวไหนหายไปโดยเจ้าของไม่ได้ปล่อยเอง (ปล่อยเองจดใน S.petRel ข้ามเครื่องได้) คืนให้ทันที ทั้งตอนเล่นและตอนเข้าเกมใหม่หลังรีเซ็ต แหวนเต็มเข้าคอกที่บ้าน แล้วจดบันทึกบั๊ก
   ก่อนรีเซ็ตเกมทุกครั้ง (ผู้พัฒนาสั่งรีเซ็ต) ส่งสำรองตัวละครขึ้นเซิร์ฟเวอร์ช่อง rs */
 const PG={err:0,fix:0};window.__PG72=PG;
 const KK=()=>'ipo_petkeep|'+(window.__KEY||'ipo1');
 const all=()=>[...(Array.isArray(S.pets)?S.pets:[]),...(Array.isArray(S.pen)?S.pen:[])].filter(p=>p&&typeof p==='object'&&typeof p.id==='string');
 const ldK=()=>{try{const o=JSON.parse(localStorage.getItem(KK())||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch(e){return{}}};
 const svK=o=>{try{localStorage.setItem(KK(),JSON.stringify(o))}catch(e){}};
 const rel=id=>Array.isArray(S.petRel)&&S.petRel.includes(id);
 function check(first){if(window.__DUP||window.__FIXING)return;const P=PETAPI9;if(!P)return;const K=ldK(),have=new Set(all().map(p=>p.id)),miss=[];
  Object.keys(K).forEach(id=>{const p=K[id];if(have.has(id))return;if(rel(id)||!p||typeof p!=='object'||(P.ok&&!P.ok(p.k))){delete K[id];return}miss.push(p)});
  if(miss.length){if(!Array.isArray(S.pets))S.pets=[];if(!Array.isArray(S.pen))S.pen=[];const cap=P.cap?P.cap():3;
   miss.forEach(p=>{const c=JSON.parse(JSON.stringify(p));delete c.pen56;if(S.pets.length<cap)S.pets.push(c);else S.pen.push(c)});PG.fix+=miss.length;
   const nm=miss.map(p=>String(p.n||p.k).slice(0,20)).join(' ');try{bugLog('อสูรหาย','สัตว์อสูร '+nm+' หายไป'+(first?' หลังเข้าเกมใหม่':' ระหว่างเล่น')+' คืนให้แล้ว')}catch(e){}
   try{say('สัตว์อสูร '+nm+' หายไปเอง เกมคืนให้แล้ว'+(S.pen.some(p=>miss.some(m=>m.id===p.id))?' บางตัวอยู่ในคอกที่บ้าน':''),1)}catch(e){}try{P.pets&&P.pets()}catch(e){}try{save()}catch(e){}}
  all().forEach(p=>{try{const c=JSON.parse(JSON.stringify(p));delete c.pen56;K[p.id]=c}catch(e){}});svK(K)}
 PG.check=check;
 setTimeout(()=>{try{check(true)}catch(e){PG.err++}setInterval(()=>{try{check(false)}catch(e){PG.err++}},3000)},6000);
 /* ก่อนรีเซ็ตเกม: ส่งสำรองขึ้นเซิร์ฟเวอร์ */
 setInterval(()=>{try{const U=window.__UPD;if(!U||typeof U.go!=='function'||U.__w72)return;const og=U.go;U.go=function(){try{window.__SB69&&window.__SB69.snap&&window.__SB69.snap('rs')}catch(e){}return og.apply(this,arguments)};U.__w72=1}catch(e){PG.err++}},2000);
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-13',c:[C_FIX],h:'ชี้แจงข้อผิดพลาดทั้งหมด เกิดอะไรขึ้นและแก้อย่างไร',t:'ของหาย สัตว์อสูรหาย ค่าลดเมื่อเปลี่ยนเครื่อง เสียงแตก และอื่นๆ อธิบายครบทุกเรื่อง',x:['ขออภัยผู้ฝึกตนทุกท่าน ช่วง 12 ถึง 13 พฤศจิกายน มีข้อผิดพลาดหลายเรื่อง รายละเอียดว่าเกิดอะไรขึ้นและแก้อย่างไรอยู่ด้านล่าง','1. ของและสัตว์อสูรหายหลังเกมรีเซ็ตเมื่อเย็นวันที่ 13 (ราว 18:45) เกิดอะไร: ตอนเกมรีเซ็ตเพื่อลงรุ่นใหม่ ทุกคนโหลดเกมใหม่พร้อมกัน บางคนของในกระเป๋าหรือสัตว์อสูรหาย ต้นเหตุแน่ชัดยังหาไม่พบ ทดสอบรีเซ็ตซ้ำหลายครั้งแล้วของไม่หาย คาดว่าเซฟส่งขึ้นเซิร์ฟเวอร์ไม่ทันตอนทุกคนโหลดพร้อมกัน แก้แล้ว: เกมจำสัตว์อสูรทุกตัวทั้งในแหวนและในคอก ตัวไหนหายโดยเจ้าไม่ได้ปล่อยคืนป่า เกมคืนให้ทันทีและบอกเจ้า และเก็บสำเนาตัวละครก่อนรีเซ็ตและตอนเข้าเกมทุกครั้ง เพื่อหาต้นเหตุให้เจอ','2. เปลี่ยนเครื่องเล่นแล้วระดับหลอม หลอมกาย หลอมจิต จารึก วิชา เงิน และหินวิญญาณลดลง เกิดอะไร: เดิมเกมเลือกว่าจะใช้เซฟไหนจากเวลาในนาฬิกาของเครื่อง ถ้าเครื่องเก่ามีเซฟเก่าค้างอยู่ หรือนาฬิกาเครื่องเดินไม่ตรง เซฟเก่าจะถูกเลือกแล้วส่งขึ้นไปทับเซฟใหม่ แก้แล้ว: ทุกเซฟมีเลขลำดับ เซฟใหม่กว่าชนะเสมอ ไม่ดูนาฬิกาเครื่อง วิชา หลอมกาย หลอมจิต ที่มีมากกว่าไม่ถูกทับ และเครื่องเก่าส่งเซฟเก่าทับไม่ได้อีก','3. ไม่มีที่เก็บสำรอง ของที่หายไปแล้วจึงกู้คืนไม่ได้ แก้แล้ว: เกมสำรองตัวละครขึ้นเซิร์ฟเวอร์เองทุก 10 นาที ทุกชั่วโมง และทุกวัน ย้อนหลังได้ 2 สัปดาห์ (เริ่มเก็บตั้งแต่เย็นวันที่ 13 ของที่หายก่อนหน้านั้นไม่มีสำเนา)','4. เสียงแตกและกระตุก ทั้งคอมและโทรศัพท์ เกิดอะไร: เกมใช้ที่พักเสียงเล็กมาก ถ้าเครื่องทำงานอื่นพร้อมกัน เช่นโปรแกรมอ่านหน้าจอกำลังพูด เติมเสียงไม่ทันจึงแตกและสะดุด แก้แล้ว: ใช้ที่พักเสียงใหญ่ขึ้นทุกเครื่อง ถ้ายังแตก กด Shift L เลือก บัฟเฟอร์เสียง ให้ใหญ่ขึ้น แล้วรีเฟรชหนึ่งครั้ง','5. ลงจากเรือเหาะหรือเก็บเรือตรงที่ไม่มีที่จอด แล้วถูกส่งกลับหมู่บ้าน แก้แล้ว: ลงพื้นใกล้เรือที่สุดเสมอ','6. บางคนซื้อบ้านไม่ได้ และเมนูร้านค้ากับเมนูคุยกับผู้คนบางอันอ่านเป็นตัวเลข 1 2 3 แก้แล้ว: เมนูบอกชื่อครบทุกบรรทัด จ่ายด้วยหินวิญญาณหลายระดับรวมกันได้','7. เสียงคุยเตือนบ่อยว่ายังใช้ไม่ได้ ทั้งที่บางครั้งคุยได้ แก้แล้ว: เตือนแค่ครั้งเดียวตอนเพิ่งกด และลองเชื่อมต่อใหม่เอง','ถ้าของ สัตว์อสูร ระดับหลอม หรือเงินของเจ้าหาย แจ้งทีมงานพร้อมชื่อตัวละคร และบอกว่าหายอะไร ระดับเท่าไร ทีมงานคืนให้ได้']})}catch(e){}
 CHK.push(()=>{const o=[];try{if(typeof PG.check!=='function')o.push('ตัวเฝ้าอสูรหาย: หาย');if(S.petRel!=null&&!Array.isArray(S.petRel))S.petRel=[];if(PG.err>20)o.push('ตัวเฝ้าอสูรหาย: ผิดพลาด '+PG.err+' ครั้ง')}catch(e){o.push('ตัวเฝ้าอสูรหาย: ตัวตรวจพัง')}return o});
})()}catch(e){console.error('R72',e);try{bugLog('รอบที่ 72','ตั้งระบบไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001980]

//#region [game 001990] รอบที่ 75 (14 พ.ย. 2569) 1) ผู้อาวุโสและศิษย์ต้องไม่ค้างในดินแดนลับหรือสงครามสำนักตอ…
try{(()=>{/* ===== รอบที่ 75 (14 พ.ย. 2569) =====
   1) ผู้อาวุโสและศิษย์ต้องไม่ค้างในดินแดนลับหรือสงครามสำนักตอนปิด: ทุก 2 วินาที ผู้ติดตามที่อยู่ในเขตที่ปิดแล้ว ยกเลิกคำสั่งและเคลื่อนย้ายกลับมาหาเจ้า
   2) Shift H กลับหน้าประตูสำนักของเจ้าได้จากทุกที่ (ยกเว้นในดินแดนลับ สงครามสำนัก กำลังเหาะ และรับทัณฑ์สายฟ้า) ค่ายกลเคลื่อนย้ายที่บ้านก็มีปลายทางสำนักของเจ้า
   3) ตัวเฝ้าค่าห้ามลดเพิ่ม: จำนวนอสูรที่สังหาร (ใจยุทธ์) พลังโจมตีถาวร ระดับสำนัก ตำราลับที่ปลดล็อก ความแข็งแกร่งสัตว์อสูร
      และตอนเข้าเกม: ถ้าเซฟที่โหลดมาเก่ากว่าที่เครื่องนี้เคยเห็น (เลขลำดับเซฟต่ำกว่า) คืนค่าที่ลดลงทั้งหมดจากสำเนาในเครื่อง (เงิน หลอม จารึก หลอมกาย หลอมจิต ขั้นอัป วิชา สัตว์อสูร ของ ขั้นพลัง)
   4) ผู้พัฒนาเปิดเสียงในคลังเสียงให้ทั้งเกมได้ยิน (ส่งในช่อง giftall {snd:1} ไม่ต้องวางกฎใหม่) */
 const R75={err:0,fol:0,ug:0,home:0,snd:0};window.__R75=R75;
 const realmZ=id=>/^(mj[1-5]|bd_mr[1-5]_\d+|sr[1-6][abc])$/.test(String(id||'')),warZ=id=>/^sw[1-4]$/.test(String(id||''));
 const mjOpenNow=()=>{try{return !!(window.__MJ54&&window.__MJ54.open())}catch(e){return true}},swOpenNow=()=>{try{return !!(window.__SWOPEN&&window.__SWOPEN())}catch(e){return true}};
 /* 1) ผู้ติดตามในเขตที่ปิด */
 setInterval(()=>{try{const F=window.__FOCMD;if(!F||!F.FO)return;const L=F.FO();if(!L||!L.length)return;const pz=(zoneAt(S.x,S.y)||{}).id;
   const bad=L.filter(o=>o&&((realmZ(o.z)&&!mjOpenNow())||(warZ(o.z)&&!swOpenNow())));
   if(bad.length){F.set(bad,null);bad.forEach(o=>{o.mm=900});R75.fol+=bad.length;try{bugLog('ผู้ติดตามค้างในเขตที่ปิด',bad.map(o=>o.fn).join(' ')+' ยังอยู่ใน'+(warZ(bad[0].z)?'สงครามสำนัก':'ดินแดนลับ')+'ที่ปิดแล้ว เรียกกลับมาแล้ว')}catch(e){}
    if(!(realmZ(pz)||warZ(pz)))say((bad.length>1?'ผู้ติดตาม '+bad.length+' คน':bad[0].fn)+' กลับมาหาเจ้าแล้ว '+(warZ(bad[0].z)?'สงครามสำนัก':'ดินแดนลับ')+'ปิด',1)}
   /* คำสั่งที่จำตำแหน่งไว้ในเขตที่ปิด (โหลดเกมใหม่จะไปเกิดในนั้น) ล้างทิ้ง */
   const p=S.ps;if(p&&Array.isArray(p.npcs))p.npcs.forEach(n=>{const c=n&&n.cmd;if(c&&((typeof c.pz==='string'&&((realmZ(c.pz)&&!mjOpenNow())||(warZ(c.pz)&&!swOpenNow())))||(typeof c.z==='string'&&((realmZ(c.z)&&!mjOpenNow())||(warZ(c.z)&&!swOpenNow())))))delete n.cmd})}catch(e){R75.err++}},2000);
 /* 2) กลับสำนัก Shift H */
 A.home75=()=>{if(mode!=='play')return;const p=S.ps;if(!p||!Number.isInteger(p.x)||!Number.isInteger(p.y)||typeof p.z!=='string')return say('เจ้ายังไม่มีสำนักของตัวเอง');
  const zc=zoneAt(S.x,S.y),zid=zc?zc.id:'';if(realmZ(zid)||warZ(zid))return say('อยู่ใน'+(warZ(zid)?'สงครามสำนัก':'ดินแดนลับ')+' กลับสำนักไม่ได้ ออกไปก่อน');
  if(TB&&TB.on)return say('กำลังรับทัณฑ์สายฟ้า เคลื่อนย้ายไม่ได้');if(S.fl)return say('กำลังเหาะหรือขับเรืออยู่ ลงถึงพื้นก่อน');if(S.hp<=0)return say('ยังฟื้นไม่เต็มตัว');
  if(zid==='ps_in')return say('เจ้าอยู่ในสำนักแล้ว');
  const x=p.x,y=p.y+1,z=zoneAt(x,y);if(!z)return say('หาทางไปสำนักไม่เจอ');if(Math.max(Math.abs(S.x-x),Math.abs(S.y-y))<=1)return say('เจ้าอยู่หน้าประตูสำนักแล้ว');
  try{window.__FX54&&window.__FX54('mjin')}catch(e){}tele(x,y,'ค่ายกลส่งเจ้ากลับถึงหน้าประตูสำนัก'+(p.name||'')+' แล้ว ประตูอยู่ทางเหนือ เดินขึ้นไปหนึ่งก้าวแล้วกด Enter');R75.home++;try{save()}catch(e){}};
 KEYS['S+h']='home75';{let f=0;MAIN.forEach(m=>{if(m[1]==='S+KeyH')f=1});if(!f)MAIN.push(['กลับหน้าประตูสำนักของเจ้า (Shift H)','S+KeyH'])}
 try{if(Array.isArray(window.__GDX))window.__GDX.unshift(['กลับสำนัก',['กด Shift H กลับหน้าประตูสำนักของเจ้าได้จากทุกที่','ใช้ไม่ได้ในดินแดนลับ สงครามสำนัก ตอนเหาะ และตอนรับทัณฑ์สายฟ้า','ที่บ้าน ค่ายกลเคลื่อนย้ายก็พาไปหน้าประตูสำนักได้']])}catch(e){}
 /* 3) ตัวเฝ้าค่าห้ามลดเพิ่ม (ระหว่างเล่น) */
 const UG={kills:null,perm:null,pslv:null,sec:null,pst:{}};
 const ugSnap=()=>{UG.kills=Math.floor(+S.kills||0);UG.perm=Math.min(.1,Math.max(0,+S.permAtk||0));/* รอบ 236: จำไม่เกิน +10% ที่เกมให้ได้ */UG.pslv=S.ps&&Number.isInteger(S.ps.lv)?S.ps.lv:null;UG.psid=S.ps?String(S.ps.name)+','+S.ps.x+','+S.ps.y:'';UG.sec=Array.isArray(S.sec)?S.sec.slice():[];UG.pst={};[...(Array.isArray(S.pets)?S.pets:[]),...(Array.isArray(S.pen)?S.pen:[])].forEach(q=>{if(q&&typeof q.id==='string'&&Number.isInteger(q.st))UG.pst[q.id]=q.st})};
 const fix=(w,t)=>{R75.ug++;try{bugLog(w,t+' คืนค่าให้แล้ว')}catch(e){}};
 setTimeout(()=>{ugSnap();setInterval(()=>{try{if(window.__DUP||window.__SAVE_LOCK||window.__FIXING)return;
   const k=Math.floor(+S.kills||0);if(UG.kills!=null&&k<UG.kills){S.kills=UG.kills;fix('ใจยุทธ์','จำนวนอสูรที่สังหารลดจาก '+UG.kills+' เป็น '+k)}
   const pa=+S.permAtk||0;if(UG.perm!=null&&pa<UG.perm-1e-9){S.permAtk=UG.perm;fix('พลังโจมตีถาวร','ลดจาก '+UG.perm+' เป็น '+pa)}
   if(S.ps&&UG.pslv!=null&&UG.psid===String(S.ps.name)+','+S.ps.x+','+S.ps.y&&Number.isInteger(S.ps.lv)&&S.ps.lv<UG.pslv&&UG.pslv<=5){fix('ระดับสำนัก','ลดจาก '+UG.pslv+' เป็น '+S.ps.lv);S.ps.lv=UG.pslv}
   if(Array.isArray(UG.sec)&&UG.sec.length){if(!Array.isArray(S.sec))S.sec=[];const miss=UG.sec.filter(id=>!S.sec.includes(id));if(miss.length){miss.forEach(id=>S.sec.push(id));fix('ตำราลับ','ตำราลับที่ปลดล็อกหาย '+miss.join(' '))}}
   [...(Array.isArray(S.pets)?S.pets:[]),...(Array.isArray(S.pen)?S.pen:[])].forEach(q=>{if(!q||typeof q.id!=='string')return;const w=UG.pst[q.id];if(Number.isInteger(w)&&Number.isInteger(q.st)&&q.st<w&&w<=20){fix('สัตว์อสูร','ความแข็งแกร่ง'+(q.n||'')+' ลดจาก '+w+' เป็น '+q.st);q.st=w}});
   ugSnap()}catch(e){R75.err++}},3000)},7000);
 /* 3b) สำเนาทั้งเซฟในเครื่อง ย้ายไปอยู่กับตัวเลือกเซฟใน money-ledger.js ส่วน 002880 (รอบ 289) */
 /* 4) เสียงให้ทั้งเกมฟัง */
 window.__SND75={send:async n=>{if(!(typeof isGM==='function'&&isGM()))return;const vc=HOOK.vc&&HOOK.vc(),M=vc&&vc.MP;if(!M||!M.ready||!M.auth||!M.auth.currentUser)return say('[ผู้พัฒนา] ยังไม่ต่อเซิร์ฟเวอร์ เสียงนี้เจ้าได้ยินคนเดียว',1);
   try{await M.rt.set(M.rt.push(M.rt.ref(M.rdb,'giftall')),{snd:1,n:String(n).slice(0,80),by:M.auth.currentUser.uid,t:M.rt.serverTimestamp()});R75.snd++}catch(e){say('[ผู้พัฒนา] ส่งเสียงให้ทั้งเกมไม่สำเร็จ '+String((e&&(e.code||e.message))||e).slice(0,60),1)}},
  recv:v=>{try{let now=Date.now();try{if(HOOK.srvNow)now=HOOK.srvNow()}catch(e){}if(now-(+v.t||0)>20000)return;const AU=window.__AUDIO;if(AU&&AU.knPlay)AU.knPlay(String(v.n||''))}catch(e){R75.err++}}};
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-14',c:[C_SYS,C_FIX],h:'กลับสำนักด้วย Shift H และเดินทะลุผู้อาวุโสกับศิษย์ได้',t:'กลับหน้าประตูสำนักได้จากทุกที่ เดินทะลุผู้อาวุโสและศิษย์ได้ ไม่ขวางทางอีก',x:['กด Shift H กลับหน้าประตูสำนักของเจ้าได้ทันที ใช้ไม่ได้ในดินแดนลับ สงครามสำนัก ตอนเหาะ และตอนรับทัณฑ์สายฟ้า ค่ายกลเคลื่อนย้ายที่บ้านก็มีปลายทางสำนักของเจ้า','เดินทะลุผู้อาวุโสและศิษย์ของทุกคนได้ กด Enter ตอนหันหน้าเข้าหายังคุยได้เหมือนเดิม','ดินแดนลับหรือสงครามสำนักปิดแล้ว ผู้อาวุโสและศิษย์ที่ยังอยู่ข้างในจะกลับมาหาเจ้าเอง','ผู้เล่นตายแล้วถูกส่งกลับลานเกิด คนที่อยู่แถวที่ตายได้ยินเสียงตายที่จุดนั้น และคนที่อยู่ลานเกิดได้ยินเสียงตอนเขามาโผล่','ระดับหลอม จารึก หลอมกาย หลอมจิต ขั้นอัป ขั้นพลัง จำนวนอสูรที่สังหาร พลังโจมตีถาวร ระดับสำนัก ตำราลับ และความแข็งแกร่งสัตว์อสูร มีตัวเฝ้าห้ามลดเอง ถ้าลด เกมคืนให้ทันที']})}catch(e){}
 CHK.push(()=>{const o=[];try{if(typeof A.home75!=='function'||KEYS['S+h']!=='home75')o.push('กลับสำนัก: ปุ่มหาย');if(typeof npcBlk!=='function')o.push('เดินทะลุผู้ติดตาม: ตัวตรวจทางเดินหาย');if(R75.err>20)o.push('รอบที่ 75: ผิดพลาด '+R75.err+' ครั้ง')}catch(e){o.push('รอบที่ 75: ตัวตรวจพัง')}return o});
})()}catch(e){console.error('R75',e);try{bugLog('รอบที่ 75','ตั้งระบบไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001990]

//#region [game 002040] รอบ 104: ผู้ติดตามล่าอสูรต่อตอนเจ้าออฟไลน์ ผู้ติดตามที่ถูกสั่งให้ล่าอสูรในแผนที่ป่า …
/* ===== รอบ 104: ผู้ติดตามล่าอสูรต่อตอนเจ้าออฟไลน์ =====
 ผู้ติดตามที่ถูกสั่งให้ล่าอสูรในแผนที่ป่า ล่าต่อระหว่างที่ปิดเกม พอเข้าเกมใหม่ระบบคิดของที่ได้ให้ (คิดสูงสุด 12 ชั่วโมง ได้ครึ่งหนึ่งของตอนออนไลน์ เพราะไม่มีเจ้าคอยช่วย)
 ผู้ติดตามที่ขั้นพลังต่ำกว่าอสูรเกิน 3 ขั้น สู้ไม่ไหว ไม่ได้ของ ระบบบอกให้รู้ ค่าที่เก็บในเซฟ: S.fo100 {t เวลาล่าสุดที่เกมเปิดอยู่} เซฟเก่าไม่มี ระบบสร้างให้ */
try{(()=>{
 const OF={err:0,last:null,runs:0};const err=(w,e)=>{OF.err++;try{bugLog('รอบ 104',w+': '+((e&&e.message)||e))}catch(x){}};
 const F=v=>Math.round(+v||0).toLocaleString('en-US');
 const norm=()=>{let o=S.fo100;if(!o||typeof o!=='object'||Array.isArray(o))o=S.fo100={};o.t=Number.isFinite(+o.t)&&+o.t>0?Math.min(+o.t,Date.now()):0;return o};
 const MAXMS=12*3600e3,KILLS=40,CAP=300;
 const qOf=r=>Array.isArray(r.q)?r.q[0]+Math.floor(Math.random()*(r.q[1]-r.q[0]+1)):(Number.isFinite(r.q)?r.q:1);
 const mrOf=k=>{const d=MD[k];if(!d)return 0;if(Number.isFinite(d.mrm))return d.mrm;try{if(typeof MRM!=='undefined'&&Number.isFinite(MRM[k]))return MRM[k]}catch(e){}return 0};
 const stepOf=o=>{try{const p=S.ps,n=p&&Array.isArray(p.npcs)?p.npcs.find(a=>a&&a.n===o.fn):null;if(n&&typeof window.__NPCST84==='function')return window.__NPCST84(n)|0;if(n)return Math.max(0,(S.step|0)-(n.r==='e'?2:5))}catch(e){}return Math.max(0,(S.step|0)-5)};
 const monOf=z=>{try{const NL=window.__NL77,p=NL&&NL.PM&&NL.PM[z.id];if(p&&p.mk&&MD[p.mk])return p.mk}catch(e){}const L=(z.mons||[]).filter(k=>MD[k]&&!(typeof BOSSES!=='undefined'&&BOSSES.includes(k)));return L.length?L[0]:null};
 function catchUp(ms){const FC=window.__FOCMD;if(!FC||typeof FC.FO!=='function')return null;const res=[];let tk=0;
  FC.FO().forEach(o=>{try{if(!o||!o.cmd||o.cmd.m!=='hunt'||typeof o.z!=='string')return;const z=Z.find(q=>q.id===o.z);if(!z||z.safe||z.inn)return;const k=monOf(z);if(!k)return;
   const fs=stepOf(o),mr=mrOf(k),eff=fs>=mr?1:fs>=mr-3?.5:0;if(!eff){res.push(o.fn+' ไปล่า'+MD[k].n+'ใน'+z.n+' แต่สู้ไม่ไหว ขั้นพลังต่ำกว่าอสูรเกิน 3 ขั้น ไม่ได้ของ');return}
   let n=Math.floor(ms/1000/KILLS*eff*.5);n=Math.max(0,Math.min(CAP,n,CAP*2-tk));if(!n)return;tk+=n;
   const d=MD[k],xp=Math.round((+d.xp||0)*n*.5);xpg('offx,'+k+','+n,()=>{S.exp+=xp});const got={},cur={sm:0,sh:0,sx:0};
   const BD=(typeof BOSS_DROP!=='undefined'&&BOSS_DROP[k])||null;
   for(let i=0;i<n;i++){if(Array.isArray(BD))BD.forEach(r=>{if(!r||Math.random()>=r.p)return;const q=qOf(r);if(!(q>0))return;if(r.cur){if(cur[r.cur]!=null)cur[r.cur]+=q}else if(r.id&&I[r.id])got[r.id]=(got[r.id]||0)+q});
    else if(Array.isArray(d.it))d.it.forEach(id=>{if(I[id]&&Math.random()<.5)got[id]=(got[id]||0)+1})}
   mny('offh,'+k+','+n,()=>{Object.keys(cur).forEach(c=>{if(cur[c]>0)S[c]=(S[c]||0)+cur[c]});Object.keys(got).forEach(id=>{try{add(id,got[id])}catch(e){}})});
   const L=Object.keys(got).slice(0,6).map(id=>I[id].n+' '+got[id]);if(cur.sm)L.push('หินกลาง '+cur.sm);if(cur.sh)L.push('หินสูง '+cur.sh);if(cur.sx)L.push('หินสุดยอด '+cur.sx);
   o.kc=(o.kc||0)+n;res.push(o.fn+' ล่า'+d.n+'ใน'+z.n+'ได้ '+n+' ตัว ได้แต้มฝึกฝน '+F(xp)+(L.length?' และ '+L.join(' '):''))}catch(e){err('คิดของ',e)}});
  return res}
 window.__OFF104={get runs(){return OF.runs},get err(){return OF.err}};/* ไม่เปิดฟังก์ชันคิดของบน window กันเรียกจากคอนโซล */
 setTimeout(()=>{try{const o=norm(),now=Date.now(),last=o.t;o.t=now;if(!last||now-last<300000)return;const ms=Math.min(MAXMS,now-last),r=catchUp(ms);OF.last={ms,r};OF.runs++;
   if(r&&r.length){try{save()}catch(e){}say('ระหว่างที่เจ้าไม่อยู่ '+Math.round(ms/60000)+' นาที '+r.join(' / '))}}catch(e){err('เริ่ม',e)}},9000);
 setInterval(()=>{try{norm().t=Date.now()}catch(e){}},60000);
 CHK.push(()=>{const o=[];try{const v=S.fo100;if(v&&!(Number.isFinite(v.t)&&v.t>=0&&v.t<=Date.now()+60000))o.push('ผู้ติดตามล่าตอนออฟไลน์: เวลาในเซฟผิด');if(!Number.isFinite(S.exp))o.push('ผู้ติดตามล่าตอนออฟไลน์: แต้มฝึกฝนเสีย');
   const NL=window.__NL77,FC=window.__FOCMD;if(NL&&FC&&Array.isArray(NL.act))FC.FO().forEach(f=>{if(f&&f.cmd&&f.cmd.m==='hunt'&&NL.PM&&NL.PM[f.z]&&!NL.PM[f.z].city&&!NL.act.includes(f.z)&&NL.act.length<4)o.push('ผู้ติดตามล่าอสูร: '+f.fn+' อยู่ที่ที่อสูรไม่เกิด')})}catch(e){o.push('ผู้ติดตามล่าตอนออฟไลน์: ตรวจไม่สำเร็จ')}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const v=S.fo100;if(v&&!(Number.isFinite(v.t)&&v.t>=0&&v.t<=Date.now()+60000)){S.fo100={t:Date.now()};fx.push(['off104','ซ่อมเวลาผู้ติดตามล่าตอนออฟไลน์'])}}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if(typeof window.__FOCMD!=='object'||typeof window.__FOCMD.FO!=='function')is.push('ผู้ติดตามล่าตอนออฟไลน์: ไม่พบระบบผู้ติดตาม');if(!(KILLS>0&&CAP>0&&MAXMS>0))is.push('ผู้ติดตามล่าตอนออฟไลน์: ค่าตั้งผิด')}catch(e){is.push('ผู้ติดตามล่าตอนออฟไลน์: ตรวจไม่สำเร็จ')}});
})()}catch(e){console.error('R104',e);try{bugLog('รอบ 104','ตั้งระบบผู้ติดตามล่าตอนออฟไลน์ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002040]

//#region [game 002170] รอบ 163 (23 พ.ย. 2569): ผู้ติดตามในสงครามสำนักและดินแดนลับถูกตีได้เสมอ (ผู้บงการแจ้ง…

/* ===== รอบ 163 (23 พ.ย. 2569): ผู้ติดตามในสงครามสำนักและดินแดนลับถูกตีได้เสมอ (ผู้บงการแจ้งบั๊ก) =====
   แก้ที่ต้นฉบับ: ตัวตัดสิน FZX163 ในบล็อกต่อสู้ผู้เล่น / HOOK.pvpUnits (ฝั่งผู้ตี) / unitHit (ฝั่งเจ้าของ) / HOOK.folFZ ในระบบผู้ติดตาม / ตำแหน่งผู้เล่นในเขตสู้ได้เสมอ __XPL163
   ผู้ติดตามที่ค้างในสงครามสำนักที่ปิดแล้ว ระบบรอบ 75 ดึงกลับอยู่แล้ว (แก้ข้อความ undefined ที่ setCmd) บล็อกนี้ตรวจว่าไม่ค้างเกิน 8 วินาที
   บล็อกนี้: CHK / __R5DGH / __R5FXH / คู่มือ U / ข่าว F5 */
try{(()=>{
 const E={err:0,seen:0};window.__R163=E;
 const SWRX=/^sw[1-4]$/;
 const swOn=()=>{try{return !!(window.__SWOPEN&&window.__SWOPEN())}catch(e){return true}};
 const folsIn=rx=>{try{const F=window.__FOCMD;return F&&typeof F.FO==='function'?F.FO().filter(o=>o&&rx.test(String(o.z||''))):[]}catch(e){return []}};
 const bad163=()=>{const o=[];
  try{const X=HOOK.fzx163;
   if(!X||typeof X.ok!=='function'||typeof X.foe!=='function'||typeof X.pl!=='function')o.push('รอบ 163: ตัวตัดสินการตีผู้ติดตามในเขตสู้ได้เสมอหาย');
   else{const T=[[{z:'sw2',x:100,y:100},{z:'sw2',x:104,y:100},true],[{z:'sw2',x:100,y:100},{z:'sw3',x:100,y:100},false],[{z:'sw2',x:100,y:100},{z:'sw2',x:300,y:100},false],[{z:'sw2',x:100,y:100},null,false],[{z:'v',x:100,y:100},{z:'v',x:101,y:100},false],[{z:'mj3',x:100,y:100},{z:'mj3',x:180,y:100,c:'glob'},true],[{z:'sw1',x:100,y:100},{z:'sw1',x:NaN,y:100},false]];
    T.forEach((c,i)=>{if(X.ok(c[0],c[1])!==c[2])o.push('รอบ 163: ตัวตัดสินการตีผู้ติดตามตอบผิดกรณีที่ '+(i+1))});
    if(X.foe('v','x',{uid:'me'})!==false)o.push('รอบ 163: นอกเขตสู้ได้เสมอยังตีผู้ติดตามได้โดยไม่ดูเจ้าของ');if(X.foe('sw1','me',{uid:'me'})!==false)o.push('รอบ 163: ตีผู้ติดตามของตัวเองได้');
    if(X.err>5)o.push('รอบ 163: ตัวตัดสินผิดพลาด '+X.err+' ครั้ง')}
   if(typeof HOOK.folFZ!=='function')o.push('รอบ 163: ระบบผู้ติดตามไม่มีตัวบอกว่าศิษย์อยู่ในเขตสู้ได้เสมอ');
   const P=window.__XPL163;if(P!=null&&(typeof P!=='object'||!P.m||typeof P.m!=='object'))o.push('รอบ 163: ข้อมูลผู้เล่นในเขตสู้ได้เสมอเสีย');
   if(S.ps&&!swOn()){const L=folsIn(SWRX);if(L.length){if(!E.seen)E.seen=Date.now();else if(Date.now()-E.seen>8000)o.push('รอบ 163: สงครามสำนักปิดแล้ว ผู้ติดตามยังค้างข้างใน '+L.map(f=>f.fn).join(' '))}else E.seen=0}else E.seen=0;
   }catch(e){o.push('รอบ 163 ตัวตรวจพัง '+e.message)}
  return o};
 CHK.push(()=>{try{return bad163()}catch(e){return['รอบ 163 ตัวตรวจพัง '+e.message]}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{bad163().forEach(m=>is.push(m))}catch(e){is.push('รอบ 163 ตัวตรวจตอนเริ่มพัง '+e.message)}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{const X=HOOK.fzx163;if(X&&X.err>5){X.err=0;fx.push(['fz163e','ล้างตัวนับผิดพลาดของตัวตัดสินการตีผู้ติดตาม'])}});
 const GL=()=>[{t:'ของใหม่วันที่ 23 พฤศจิกายน รอบ 163 แก้บั๊กสงครามสำนัก'},
  {t:'เดิมเจ้าสำนักสั่งศิษย์หรือผู้อาวุโสเข้าไปล่าอสูรในสงครามสำนัก แล้วตัวเองอยู่ข้างนอกเปิดโหมดสันติภาพ ศิษย์ยังล่าอสูรเก็บแต้มสงครามให้ แต่คนอื่นตีศิษย์ไม่เข้าเลย เพราะเกมดูตำแหน่งและโหมดสู้ของเจ้าของแทนตัวศิษย์'},
  {t:'ตอนนี้ผู้ติดตามที่อยู่ในสงครามสำนัก ดินแดนลับ ดินแดนปิดผนึก และลานเลือดมาร ถูกตีได้เสมอโดยคนที่อยู่ชั้นหรือเขตเดียวกัน ไม่ว่าเจ้าของอยู่ที่ไหนหรือเปิดโหมดอะไร เหมือนตัวผู้เล่นเองที่ข้างในสู้ได้เสมอ'},
  {t:'คนที่อยู่ทีมเดียวกับเจ้าของยังตีผู้ติดตามไม่ได้เหมือนเดิม โหมดสู้แบบทีมตีได้เฉพาะผู้ติดตามของคนที่ทำร้ายเจ้าก่อน โหมดสู้แบบสำนักตีได้ทุกคน'},
  {t:'พอสงครามสำนักปิด ม่านค่ายกลผลักผู้ติดตามที่ค้างอยู่ข้างในออกมาด้วย กลับมาข้างกายเจ้าสำนักเอง งานที่สั่งไว้ถูกยกเลิก'}];
 try{GUIDE.r163=GL}catch(e){}try{(window.__GOPEN=window.__GOPEN||{}).r163=()=>{try{menu('คู่มือรอบ 163 ผู้ติดตามในสงครามสำนักถูกตีได้เสมอ',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}}}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-23',c:[C_FIX],gd:'r163',h:'แก้บั๊กสงครามสำนัก ผู้ติดตามข้างในถูกตีได้เสมอ แม้เจ้าของอยู่ข้างนอกเปิดโหมดสันติภาพ รอบ 163',b:GL().map(x=>x.t)})}catch(e){}
})()}catch(e){console.error('R163',e);try{bugLog('รอบ 163','ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002170]

//#region [game 002220] รอบ 168 (23 พ.ย. 2569 ผู้บงการสั่ง): สงครามสำนักเปิด 20 นาฬิกา เวลาไทย (เดิม 12) / ต…


/* ===== รอบ 168 (23 พ.ย. 2569 ผู้บงการสั่ง): สงครามสำนักเปิด 20 นาฬิกา เวลาไทย (เดิม 12) / ตัวตรวจทำงานตลอดเวลา / ข่าว F5 คู่มือ U ===== */
try{(()=>{
 const GL=()=>[{t:'ของใหม่วันที่ 23 พฤศจิกายน รอบ 168'},
  {t:'สงครามสำนักเปลี่ยนเวลาเปิดเป็นทุกวัน 20 นาฬิกา ถึง 21 นาฬิกา เวลาไทย (เดิม 12 นาฬิกา) เตือนล่วงหน้า 10 5 และ 1 นาทีเหมือนเดิม ประตูและกติกาเหมือนเดิมทุกอย่าง กิจกรรมพิเศษที่ผู้พัฒนาตั้งยังเปิดเพิ่มได้'},
  {t:'ตัวตรวจเบื้องหลังทำงานตลอดเวลา ตรวจครบทุกตัวทุกราว 5 วินาที (เดิมตัวละราว 12 นาทีครั้ง) แบ่งทำทีละช่วงสั้นๆ เกมไม่กระตุก ตัวตรวจกับตัวซ่อมเฝ้ากันและกัน ตัวไหนหยุด อีกตัวเริ่มให้ใหม่ กด Shift F8 ฟังรายงาน'},
  {t:'อาวุธหนัก ดาบ ขวาน กระบอง ง้าว ค้อน บอกโจมตีที่นับจริงแล้ว (ตัวคูณอาวุธหนัก) ดูได้ที่ปุ่ม C'},
  {t:'สวมชุดร้านหยกระดับต่ำกว่าทับชิ้นระดับสูงกว่า ระดับหลอมไม่ย้ายลงไปเอง อยู่ที่ชิ้นเดิม'},
  {t:'บอสเทพขึ้น ตั้งใหม่ให้เทียบกับผู้เล่นที่อัปของปัจจุบันครบ (อาวุธหนัก หลอมเต็ม ชุดสมบูรณ์ วิญญาณอุปกรณ์ หลอมกาย จิตสัมผัส ตำหนักเทพ แต้มสงครามสำนัก) เดิมเทียบแบบเก่า ผู้เล่นอัปครบโดนบอสตีแค่เสี้ยวเดียว'},
  {t:'ผู้เล่นอัปครบคนเดียวล้มบอสขั้นเดียวกันราว 6 นาทีขึ้นไป และโดนตีหนักขึ้นราว 4 เท่า บอสต้นเกม (ขั้น 10 ลงมา) แรงเท่าเดิม ขั้น 40 ขึ้นไปเทพเต็มที่'},
  {t:'บอสตีครั้งเดียวไม่เกิน 25 ส่วนร้อยของเลือดสูงสุด ท่าพิเศษไม่เกิน 40 ส่วนร้อย รอดอย่างน้อย 4 ครั้ง ไม่มีใครตายทีเดียว มีเวลาวิ่งหนี กดเกราะ หรือรักษา ราชันอสูรโลกใบเล็กแรงขึ้นตามบอสโลก'}];
 try{GUIDE.r168=GL}catch(e){}
 try{(window.__GOPEN=window.__GOPEN||{}).r168=()=>{try{menu('คู่มือรอบ 168 เวลาสงครามสำนักและตัวตรวจ',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}}}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-23',c:[C_SYS],gd:'r168',h:'สงครามสำนักเปิด 20 นาฬิกา เวลาไทย บอสเทพขึ้น และตัวตรวจเบื้องหลังทำงานตลอดเวลา รอบ 168',b:GL().map(x=>x.t)})}catch(e){}
 const TT='สงครามสำนักเปิด 20 นาฬิกา และตัวตรวจทำงานตลอดเวลา';
 const put=()=>{try{const G=window.__GDX;if(!Array.isArray(G)||G.some(x=>x&&x[0]===TT))return 0;G.unshift([TT,GL().map(x=>x.t).filter(t=>!/^ของใหม่วันที่/.test(t))]);return 1}catch(e){return 0}};put();setTimeout(put,4000);
 const bad168=()=>{const o=[];try{
   if(typeof window.__SWOPEN!=='function')o.push('รอบ 168: ไม่พบตัวบอกเวลาสงครามสำนัก');
   const B=window.__BGT,W=window.__WDT;if(!B||!W)o.push('รอบ 168: ไม่พบจังหวะตัวตรวจหรือตัวซ่อม');
   else{if(!document.hidden&&Date.now()-W.last>15000&&Date.now()-B.last<10000)o.push('รอบ 168: ตัวซ่อมหยุดทำงาน');/* รอบ 269 (B269-11): ถ้าตัวตรวจเองก็ไม่ได้ทำงานมาเกิน 10 วินาที แปลว่าทั้งหน้าเกมค้าง (เครื่องช้า โหลดนาน โทรศัพท์พักหน้าเว็บ) ไม่ใช่ตัวซ่อมหยุด ไม่ฟ้อง ตัวซ่อมถูกเริ่มใหม่ท้ายรอบตรวจอยู่แล้ว เรื่องเดียวกับที่รอบ 236 แก้ให้ฝั่งตัวตรวจ */if(B.sweeps>2&&B.lastSweepMs>60000)o.push('รอบ 168: ตัวตรวจครบรอบช้าเกิน '+Math.round(B.lastSweepMs/1000)+' วินาที')}
   
   try{const H=window.__SAVEH;if(H&&H.sigBad&&Date.now()-H.sigBad<600000)o.push('บันทึกเซฟ: เซฟในเครื่องลายเซ็นไม่ตรง อาจถูกแก้นอกเกม');if(H&&H.recov&&Date.now()-H.recov<600000)o.push('บันทึกเซฟ: เพิ่งกู้จากเซฟสำรอง ('+(H.why||'')+')')}catch(e){}
   {const C=window.__BC125;if(!C||typeof C.ref!=='function')o.push('รอบ 168 บอส: ไม่พบตัวตั้งค่าบอส');else{if(!(C.CAPN>0&&C.CAPN<=.5&&C.CAPS>=C.CAPN&&C.CAPS<=.7))o.push('รอบ 168 บอส: เพดานความแรงต่อครั้งผิด');if(!(C.T>=360&&C.FR>=.04))o.push('รอบ 168 บอส: เป้าความเหนียวหรือความแรงถูกลดลง');
     if(C.ready)Object.keys(C.L).forEach(k=>{const d=MD[k];if(!d)return;if(d.def0!=null&&d.def<d.def0)o.push('รอบ 168 บอส: ป้องกัน '+k+' ต่ำกว่าค่าเดิม');if(d.atk0!=null&&(d.atkp||d.atk)<d.atk0)o.push('รอบ 168 บอส: โจมตี '+k+' ต่ำกว่าค่าเดิม');if(!Number.isFinite(d.def)||!Number.isFinite(d.atk))o.push('รอบ 168 บอส: ค่า '+k+' ไม่ใช่ตัวเลข')});
     [0,20,40,59].forEach(st=>{const r=C.ref(Math.min(st,R.length-1));if(!r||!(r.atk>0&&r.def>0&&r.hp>0))o.push('รอบ 168 บอส: ผู้เล่นอ้างอิงขั้น '+st+' ผิด')})}}
  }catch(e){o.push('รอบ 168 ตัวตรวจพัง '+e.message)}return o};
 CHK.push(()=>{try{return bad168()}catch(e){return['รอบ 168 ตัวตรวจพัง '+e.message]}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{bad168().forEach(m=>is.push(m))}catch(e){is.push('รอบ 168 ตัวตรวจตอนเริ่มพัง '+e.message)}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(put())fx.push(['gd168','ใส่เรื่องรอบ 168 ในคู่มือละเอียดคืน'])}catch(e){}try{const C=window.__BC125;if(C){if(!(C.CAPN>0&&C.CAPN<=.5)){C.CAPN=.25;fx.push(['bc168','เพดานความแรงบอสเสีย ตั้งใหม่'])}if(!(C.CAPS>=C.CAPN&&C.CAPS<=.7)){C.CAPS=.4;fx.push(['bc168s','เพดานท่าพิเศษบอสเสีย ตั้งใหม่'])}if(!(C.T>=360)){C.T=360;C.L={};try{C.cal()}catch(e){}fx.push(['bc168t','เป้าความเหนียวบอสถูกลด ตั้งใหม่'])}if(!(C.FR>=.04)){C.FR=.04;C.L={};try{C.cal()}catch(e){}fx.push(['bc168f','เป้าความแรงบอสถูกลด ตั้งใหม่'])}}}catch(e){}});
})()}catch(e){console.error('R168',e);try{bugLog('รอบ 168','ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002220]

//#region [game 002250] รอบ 172 (23 พ.ย. 2569 ผู้บงการสั่ง): ข้อมูลศิษย์ละเอียด (__FOCARD) / ศิษย์และสัตว์อส…
/* ===== รอบ 172 (23 พ.ย. 2569 ผู้บงการสั่ง): ข้อมูลศิษย์ละเอียด (__FOCARD) / ศิษย์และสัตว์อสูรช่วยสู้ผู้เล่น ระยะ 39 ตีไกล 30 / รับทัณฑ์เอง (TX172) / วิชารักษาศิษย์ สัตว์อสูร เพื่อนร่วมทีม (__FOHEAL __PETHEAL allyHeal) ===== */
try{(()=>{
 const GL=()=>[{t:'ของใหม่วันที่ 23 พฤศจิกายน รอบ 172 ศิษย์ สัตว์อสูร และการรักษา'},
  {t:'ดูข้อมูลผู้อาวุโสและศิษย์ละเอียดทีละบรรทัดเหมือนผู้เล่น กด Shift U เมนูสำนัก เลือกดูข้อมูลผู้อาวุโสและศิษย์ เลือกคน เลื่อนลงฟัง ขั้นพลัง พลังรวม เลือด โจมตี ป้องกัน สถานะ วิชาที่ใช้ ชุดร้านหยก และแต้มสงครามสำนัก ศิษย์ของผู้อื่นบอกค่าพื้นฐานตามขั้น'},
  {t:'สู้กับผู้เล่นที่ไม่ใช่ทีมเดียวกัน ผู้อาวุโส ศิษย์ และสัตว์อสูรช่วยเจ้าเสมอในระยะ 39 ก้าวจากตัวเจ้า ปล่อยพลังใส่ศัตรูได้ไกล 30 ก้าว ไม่ต้องวิ่งเข้าประชิด เปิดเมนูหรือกระเป๋าอยู่ ผู้ติดตามก็ยังสู้ต่อ'},
  {t:'สัตว์อสูรยิ่งขั้นสูงและแข็งแกร่งมาก ยิ่งตีแรง ตามพลังรวมของมัน'},
  {t:'ผู้อาวุโส ศิษย์ และสัตว์อสูร รับทัณฑ์สายฟ้าเองได้ ระหว่างรอแต่ละสาย เขาปล่อยพลังสู้สายฟ้าเอง ลดความแรงสูงสุด 60 เปอร์เซ็นต์ และโคจรปราณรักษาตัวเองสายละครั้ง ศิษย์และสัตว์อสูร 12 ผู้อาวุโส 18 เปอร์เซ็นต์ของเลือด'},
  {t:'ความพร้อมเต็ม 100 เปอร์เซ็นต์ ต้านทานเพิ่มอีก 15 เปอร์เซ็นต์ รับทัณฑ์เองผ่านได้ทุกขั้น เจ้ายังช่วยได้ ยืนใกล้ไม่เกิน 6 ก้าว ใช้วิชาโจมตีสู้สายฟ้า และใช้วิชารักษาฟื้นเลือดให้เขา 25 เปอร์เซ็นต์'},
  {t:'วิชารักษาของเจ้าฟื้นเลือดตัวเจ้า ผู้อาวุโสและศิษย์ข้างกายในระยะ 10 ก้าว สัตว์อสูรที่ปล่อยออกมา และเพื่อนร่วมทีมในระยะ 12 ก้าว ตามสัดส่วนของวิชา เลือดเจ้าเต็มแล้วก็ยังใช้รักษาคนอื่นได้ เพื่อนร่วมทีมที่ใช้วิชารักษาก็รักษาเจ้าได้'}];
 try{GUIDE.r172=GL}catch(e){}
 try{(window.__GOPEN=window.__GOPEN||{}).r172=()=>{try{menu('คู่มือรอบ 172 ศิษย์ สัตว์อสูร และการรักษา',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}}}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-23',c:[C_SYS],gd:'r172',h:'ศิษย์รับทัณฑ์เองได้ สู้สายฟ้าและรักษาตัวเอง ดูข้อมูลศิษย์ละเอียด ศิษย์และสัตว์อสูรช่วยสู้ผู้เล่นไกล 30 ก้าว และรักษาเพื่อนร่วมทีมได้ รอบ 172',b:GL().map(x=>x.t)})}catch(e){}
 const TT='ศิษย์ สัตว์อสูร และการรักษา รอบ 172';
 const put=()=>{try{const G=window.__GDX;if(!Array.isArray(G)||G.some(x=>x&&x[0]===TT))return 0;G.unshift([TT,GL().map(x=>x.t).filter(t=>!/^ของใหม่วันที่/.test(t))]);return 1}catch(e){return 0}};put();setTimeout(put,4000);
 const bad172=()=>{const o=[];try{
   if(typeof window.__FOCARD!=='function'||typeof window.__FOINFO!=='function')o.push('รอบ 172: ไม่พบข้อมูลศิษย์');
   const p=S.ps;if(p&&Array.isArray(p.npcs)&&window.__FOCARD){const n=p.npcs.find(q=>q&&q.n);if(n){const L=window.__FOCARD(n.n);if(!L||L.length<6)o.push('รอบ 172: ข้อมูลศิษย์ไม่ครบ');else if(L.some(x=>/undefined|NaN|\[object/.test(x.t)))o.push('รอบ 172: ข้อมูลศิษย์มีข้อความเสีย')}}
   const V=window.__PVR172;if(!V||!(V.r>=39&&V.a>=30))o.push('รอบ 172: ระยะช่วยสู้ผู้เล่นถูกลด');
   const X=window.__NL77&&window.__NL77.tx172;if(!X)o.push('รอบ 172: ไม่พบตัวช่วยรับทัณฑ์');else{if(!(X.sfA>=.1&&X.hD>=.12&&X.hE>=.18&&X.rdR>=.15&&X.sfI>0&&X.sfI<=1300))o.push('รอบ 172: ค่าช่วยรับทัณฑ์ถูกลด');if(X.err>5)o.push('รอบ 172: ตัวช่วยรับทัณฑ์ผิดพลาด '+X.err)}
   if(typeof window.__FOHEAL!=='function'||typeof window.__PETHEAL!=='function'||typeof HOOK.allyHeal!=='function')o.push('รอบ 172: ระบบรักษาศิษย์ สัตว์อสูร หรือเพื่อนร่วมทีมหาย');
   
  }catch(e){o.push('รอบ 172 ตัวตรวจพัง '+e.message)}return o};
 CHK.push(()=>{try{return bad172()}catch(e){return['รอบ 172 ตัวตรวจพัง '+e.message]}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{bad172().forEach(m=>is.push(m))}catch(e){is.push('รอบ 172 ตัวตรวจตอนเริ่มพัง '+e.message)}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(put())fx.push(['gd172','ใส่เรื่องรอบ 172 ในคู่มือละเอียดคืน'])}catch(e){}try{const X=window.__NL77&&window.__NL77.tx172;if(X){let n=0;if(!(X.sfA>=.1)){X.sfA=.1;n++}if(!(X.hD>=.12)){X.hD=.12;n++}if(!(X.hE>=.18)){X.hE=.18;n++}if(!(X.rdR>=.15)){X.rdR=.15;n++}if(!(X.sfI>0&&X.sfI<=1300)){X.sfI=1300;n++}if(X.err>5){X.err=0;n++}if(n)fx.push(['tx172','คืนค่าช่วยรับทัณฑ์ของศิษย์ '+n+' ค่า'])}}catch(e){}try{const V=window.__PVR172;if(V&&!(V.r>=39&&V.a>=30))fx.push(['pv172','ระยะช่วยสู้ผู้เล่นผิด ต้องโหลดเกมใหม่'])}catch(e){}});
})()}catch(e){console.error('R172',e);try{bugLog('รอบ 172','ไม่สำเร็จ: '+e)}catch(x){}}
/* ===== รอบ 173 (23 พ.ย. 2569 ผู้บงการสั่ง): ดูข้อมูลศิษย์และสัตว์อสูรของทุกคนครบ (Tab Enter F) / Tab ไม่มีอะไรเงียบ ===== */
try{(()=>{
 const GL=()=>[{t:'ของใหม่วันที่ 23 พฤศจิกายน รอบ 173 ดูข้อมูลศิษย์และสัตว์อสูร'},
  {t:'กดปุ่ม ` (เหนือ Tab) สลับหมวดเลือกเป้า มีหมวดใหม่ สัตว์อสูร รวมสัตว์อสูรของเจ้าและของผู้อื่นในระยะ 39 ก้าว กด Tab เลือก กด F เช็กเลือด กด Enter ดูข้อมูลทีละบรรทัด'},
  {t:'ข้อมูลสัตว์อสูร บอกชนิด ขั้นพลัง ความแข็งแกร่ง พลังรวม เลือด โจมตี ป้องกัน ของจริงตอนนั้น'},
  {t:'ศิษย์และผู้อาวุโสของผู้อื่น กด F เช็กเลือดได้ กด Enter ดูขั้นพลัง พลังรวม เลือด โจมตี ป้องกัน ค่าจริงตอนนั้น ไม่บอกชุดที่สวม ศิษย์ของเจ้าเองบอกละเอียดกว่านั้น'},
  {t:'กด Tab แล้วรอบตัวไม่มีอะไรในหมวดนั้น เกมเงียบ ไม่พูดว่าไม่มี'},
  {t:'ถ้าเกมของเจ้าของศิษย์ยังเป็นรุ่นเก่า บอกค่าพื้นฐานตามขั้นแทน เกมรีเซ็ตเองไปรุ่นใหม่ภายในไม่กี่นาที'},
  {t:'อสูรที่จ้องเล่นงานเจ้า (ยั่วแล้วหรือกำลังไล่ตามเจ้า) เข้ามาในระยะ 39 ก้าว ศิษย์และสัตว์อสูรตีทันที ปล่อยพลังได้ไกล 30 ก้าว ไม่รอให้มาถึงตัว ผู้เล่นศัตรูก็เหมือนกัน'},
  {t:'ขี่สัตว์อสูรอยู่ มันก็ปล่อยพลังใส่ศัตรูและอสูรในระยะ 30 ก้าวจากใต้ตัวเจ้า'},
  {t:'แก้บั๊ก คนยืนเฉยๆ แต่ได้ยินเหมือนโดนอะไรกัด เพราะอสูรอยู่ในเครื่องของแต่ละคน คนรอบตัวได้ยินแค่เสียงเจ็บ ตอนนี้ได้ยินเสียงโจมตีของอสูรชนิดนั้นก่อน รู้ว่าเขาโดนอสูรอะไรตี'}];
 try{GUIDE.r173=GL}catch(e){}
 try{(window.__GOPEN=window.__GOPEN||{}).r173=()=>{try{menu('คู่มือรอบ 173 ดูข้อมูลศิษย์และสัตว์อสูร',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}}}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-23',c:[C_SYS],gd:'r173',h:'กด Tab หาสัตว์อสูรและศิษย์ของทุกคน กด F เช็กเลือด กด Enter ดูพลังรวม เลือด โจมตี ป้องกัน รอบ 173',b:GL().map(x=>x.t)})}catch(e){}
 const TT='ดูข้อมูลศิษย์และสัตว์อสูร รอบ 173';
 const put=()=>{try{const G=window.__GDX;if(!Array.isArray(G)||G.some(x=>x&&x[0]===TT))return 0;G.unshift([TT,GL().map(x=>x.t).filter(t=>!/^ของใหม่วันที่/.test(t))]);return 1}catch(e){return 0}};put();setTimeout(put,4000);
 const bad173=()=>{const o=[];try{const e=myEq();if(typeof e!=='string'||e.length>900)o.push('รอบ 173: ช่องอุปกรณ์ในบัตรข้อมูลยาวเกิน');
   if(typeof window.__FOPUB!=='function'||typeof window.__PETLN173!=='function'||typeof window.__MYPETV!=='function')o.push('รอบ 173: ตัวข้อมูลศิษย์หรือสัตว์อสูรหาย');
   else{(window.__FOPUB()||[]).forEach(f=>{const a=String(f).split(':');if(a[0]!=='fo'||a.length!==8||a.slice(2).some(x=>!Number.isFinite(parseInt(x,36))))o.push('รอบ 173: ค่าศิษย์ที่ส่งผิดรูป '+String(f).slice(0,30))});
    const mp=window.__MYPETV();if(mp){const L=window.__PETLN173(mp);if(L.some(x=>/undefined|NaN|\[object/.test(x.t)))o.push('รอบ 173: ข้อมูลสัตว์อสูรของเจ้ามีข้อความเสีย')}}
   try{const V=window.__PVR172;if(!V||!(V.r>=39&&V.a>=30))o.push('รอบ 173: ระยะศิษย์และสัตว์อสูรช่วยสู้ถูกลด')}catch(e){}
  }catch(e){o.push('รอบ 173 ตัวตรวจพัง '+e.message)}return o.slice(0,6)};
 CHK.push(()=>{try{return bad173()}catch(e){return['รอบ 173 ตัวตรวจพัง '+e.message]}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{bad173().forEach(m=>is.push(m))}catch(e){is.push('รอบ 173 ตัวตรวจตอนเริ่มพัง '+e.message)}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(put())fx.push(['gd173','ใส่เรื่องรอบ 173 ในคู่มือละเอียดคืน'])}catch(e){}});
})()}catch(e){console.error('R173',e);try{bugLog('รอบ 173','ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002250]

//#region [game 002400] รอบ 195 (30 พ.ย. 2569 ผู้บงการสั่ง "ปรับระดับการอัพแต้มสำนักเป็น 200 ห้ามมีบั๊ก ต้อง…

/* ===== รอบ 195 (30 พ.ย. 2569 ผู้บงการสั่ง "ปรับระดับการอัพแต้มสำนักเป็น 200 ห้ามมีบั๊ก ต้องบันทึกไว้ด้วย ต้องเช็คไปด้วย แล้วเอาลงเว็บ")
   อัปพลังด้วยแต้มสงครามสำนัก (กฎหมวด 22) ได้ค่าละ 200 ขั้น เดิม 100 ขั้น ทั้ง 3 ส่วน (ตัวเจ้า ผู้อาวุโสทั้งกลุ่ม ศิษย์ทั้งกลุ่ม) x 3 ค่า (พละกำลัง เลือด ป้องกัน)
   แก้ที่ต้นฉบับ (ไม่ห่อซ้อน):
   1) บล็อกรอบที่ 63: MAXLV 200 / window.__SWUP บอก MAX PER lv keep / ตัวเฝ้าค่าห้ามลดจำขั้นสูงสุดในเซฟ S.swu.mx กันเกมรุ่นเก่าที่ค้างแคชตัดขั้นเหลือ 100 / คู่มือสงครามสำนัก
   2) บล็อกรอบ 184 เพดานต่อสู้ผู้เล่น: ตัวคูณสงครามสำนัก 5 เท่า (เดิม 3) ป้องกันบวก 200 (เดิม 100) อ่านจาก window.__SWUP ไม่งั้นคนที่อัปเกิน 100 ขั้นตีไม่เข้าเต็มแรงและเครื่องตัวเองฟ้องค่าเกินสูตร
   3) บล็อกรอบ 127 ตัวจับพลังเกินจริง (เครื่องผู้พัฒนา): ขยายเพดานส่วนสงครามสำนักตามสัดส่วน 5/3 คนที่อัปเกิน 100 ขั้นจริงไม่ถูกขึ้นว่าน่าสงสัย
   4) กฎในหัวไฟล์บอก 200 ขั้น
   ราคาสูตรเดิม ขั้นที่ n ใช้ 50 x 1.1^(n-1) แต้ม (ขั้น 101 = 689,031 ขั้น 150 = 73,532,629 ขั้น 200 = 8,632,058,021) สมาชิกเซียนจ่ายครึ่งราคาเหมือนเดิม
   เซฟ: ไม่มีตัวแปรใหม่ระดับบนของ S มีแค่ S.swu.mx (เซฟเก่าไม่มี = สร้างจากขั้นที่มีอยู่) ไม่มีปุ่มใหม่ ไม่มีช่องใหม่ในฐานข้อมูล ไม่ต้องวางกฎใหม่
   บล็อกนี้: ตัวตรวจ CHK ตัวซ่อม __R5FXH ตัวตรวจตอนเริ่ม __R5DGH ข่าว F5 คู่มือ U ===== */
try{(()=>{
 const R=window.__R195={lowT:{},fix:0,err:0,last:''};
 const er=(w,e)=>{R.err++;R.last=w+': '+String(e&&(e.message||e)).slice(0,90);try{bugLog('รอบ 195',R.last)}catch(x){}};
 const MAX=200,PER=.02,G3=['me','e','d'],K3=['a','h','d'],GN3={me:'ตัวเจ้า',e:'ผู้อาวุโส',d:'ศิษย์'},KN3={a:'พละกำลัง',h:'เลือด',d:'ป้องกัน'};
 const L=['อัปพลังด้วยแต้มสงครามสำนักได้ถึงค่าละ 200 ขั้นแล้ว เดิมได้ 100 ขั้น ทั้งตัวเจ้า ผู้อาวุโสทั้งหมด และศิษย์ทั้งหมด ส่วนละ 3 ค่า พละกำลัง เลือด และป้องกัน',
  'ขั้นละ +2% เท่าเดิม อัปเต็ม 200 ขั้นได้ +400% (เดิมเต็มที่ +200%) และป้องกันของตัวเจ้าได้บวกเพิ่มขั้นละ 1 แต้มเหมือนเดิม',
  'ราคาใช้สูตรเดิม ขั้นแรก 50 แต้ม ขั้นต่อไปแพงขึ้นทีละ 10% ขั้นที่ 101 ใช้ 689,031 แต้ม ขั้นที่ 150 ใช้ 73,532,629 แต้ม ขั้นที่ 200 ใช้ 8,632,058,021 แต้ม สมาชิกเซียนจ่ายครึ่งราคาเหมือนเดิม',
  'วิธีอัป: เข้าไปในสำนักส่วนตัวของเจ้า กด Shift U (โทรศัพท์ใช้ปุ่ม สำนัก ตำแหน่งและภารกิจ) เลือก อัปพลังด้วยแต้มสงครามสำนัก เลือกส่วนที่จะอัป แล้วกด Enter ที่ค่าที่ต้องการ กดหนึ่งครั้งอัปหนึ่งขั้น เมนูบอกขั้นตอนนี้ จาก 200 และราคาขั้นต่อไป',
  'ขั้นที่อัปแล้วบันทึกในเซฟและสำรองบนเซิร์ฟเวอร์ตามปกติ เกมยังจำขั้นสูงสุดที่เคยอัปได้ไว้อีกชุด ถ้าเปิดเกมรุ่นเก่าที่ค้างอยู่ในเครื่องแล้วขั้นที่เกิน 100 ถูกตัดเหลือ 100 เกมรุ่นนี้คืนให้เองภายใน 3 วินาที',
  'ตอนสู้ผู้เล่น เพดานความเสียหายและพลังรวมปรับตามขั้นใหม่แล้ว คนที่อัปเกิน 100 ขั้นตีเข้าเต็มแรง ผู้อาวุโสและศิษย์ที่อัปเกิน 100 ขั้นก็ตีเข้าเต็มแรงเช่นกัน',
  'เกมตรวจระบบอัปทุก 4 วินาที ถ้าขั้นลดลงเองหรือค่าเพดานผิด ตัวซ่อมแก้ให้เองและจดรายงานให้ผู้พัฒนา'];
 const TT='อัปพลังด้วยแต้มสงครามสำนักถึง 200 ขั้น รอบ 195';
 const chk=()=>{const o=[];try{
   const U=window.__SWUP;
   if(!U||typeof U.main!=='function'||typeof U.up!=='function'||typeof U.cost!=='function'||typeof U.mul!=='function'||typeof U.UP!=='function'||typeof U.lv!=='function'||typeof U.keep!=='function')o.push('อัปสงครามสำนัก 200 ขั้น: ตัวเชื่อมระบบอัปไม่ครบ');
   else{
    const top=U.lv(1e9);if(top!==MAX||U.lv(-5)!==0||U.lv(150.7)!==150||U.lv('x')!==0)o.push('อัปสงครามสำนัก 200 ขั้น: เพดานขั้นในระบบอัปไม่ใช่ '+MAX+' (ได้ '+top+')');
    if(U.MAX!==MAX||U.PER!==PER)o.push('อัปสงครามสำนัก 200 ขั้น: ค่าเพดานที่ระบบอื่นอ่านผิด ('+U.MAX+' '+U.PER+')');
    let p=0;for(const n of [1,2,50,99,100,101,102,150,199,200]){const c=U.cost(n);if(!Number.isFinite(c)||c<1||c<p){o.push('อัปสงครามสำนัก 200 ขั้น: ราคาขั้น '+n+' ผิด');break}p=c}
    const u=S.swu;
    if(u&&typeof u==='object'&&!Array.isArray(u)){const m=u.mx,now=Date.now();
     if(m!=null&&(typeof m!=='object'||Array.isArray(m)))o.push('อัปสงครามสำนัก 200 ขั้น: ขั้นสูงสุดที่จำไว้ในเซฟเสีย');
     else if(m)G3.forEach(g=>K3.forEach(k=>{const q=m[g]&&m[g][k],c=u[g]&&u[g][k],key=g+k;
      if(q!=null&&!(Number.isInteger(q)&&q>=0&&q<=MAX))o.push('อัปสงครามสำนัก 200 ขั้น: ขั้นสูงสุดที่จำไว้ผิด '+GN3[g]+' '+KN3[k]);
      if(Number.isInteger(q)&&Number.isInteger(c)&&c<q&&!window.__SAVE_LOCK&&!window.__DUP){if(!R.lowT[key])R.lowT[key]=now;else if(now-R.lowT[key]>8000)o.push('อัปสงครามสำนัก 200 ขั้น: ขั้นอัปของ'+GN3[g]+' '+KN3[k]+' ลดลงจากที่เคยมี ยังไม่ได้คืน ('+c+' จาก '+q+')')}else delete R.lowT[key]}))}
   }
   const X=window.__PV184;if(!X||typeof X.swm!=='function'||typeof X.swx!=='function')o.push('อัปสงครามสำนัก 200 ขั้น: เพดานต่อสู้ผู้เล่นไม่รู้จักขั้นใหม่');else if(Math.abs(X.swm()-(1+PER*MAX))>1e-9||X.swx()!==MAX)o.push('อัปสงครามสำนัก 200 ขั้น: เพดานต่อสู้ผู้เล่นใช้ตัวคูณผิด ('+X.swm()+' '+X.swx()+')');
   const C=window.__PWX127;if(!C||typeof C.swk!=='function')o.push('อัปสงครามสำนัก 200 ขั้น: ตัวจับพลังเกินจริงไม่รู้จักขั้นใหม่');else if(Math.abs(C.swk()-(1+PER*MAX)/3)>1e-9)o.push('อัปสงครามสำนัก 200 ขั้น: ตัวจับพลังเกินจริงใช้สัดส่วนผิด');
   const n2=NEWS.find(x=>x&&x.gd==='r195'),p2=NEWS.find(x=>x&&x.gd==='r194');if(!n2)o.push('รอบ 195: ไม่มีข่าว');else if(p2&&n2.id<=p2.id)o.push('รอบ 195: ข่าวรอบ 195 ไม่ได้อยู่หลังข่าวรอบ 194');
   if(!window.__GOPEN||typeof window.__GOPEN.r195!=='function')o.push('รอบ 195: ไม่มีคู่มือละเอียด');
   if(Array.isArray(window.__GDX)&&!window.__GDX.some(x=>x&&x[0]===TT))o.push('รอบ 195: ไม่มีหัวข้อในคู่มือ U');
   if(R.err>5)o.push('รอบ 195: ผิดพลาด '+R.err+' ครั้ง '+R.last);
  }catch(e){o.push('รอบ 195 ตัวตรวจพัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 195 ตัวตรวจพัง '+e.message]}});
 /* ข่าว คู่มือ */
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r195=GL}catch(e){}
 const openG=()=>{try{menu('คู่มือรอบ 195 อัปพลังด้วยแต้มสงครามสำนักถึง 200 ขั้น',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}};
 try{(window.__GOPEN=window.__GOPEN||{}).r195=openG}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-30',c:[C_SKILL],gd:'r195',h:'อัปพลังด้วยแต้มสงครามสำนักได้ถึง 200 ขั้น รอบ 195',b:L.slice()})}catch(e){}
 const put=()=>{try{const G=window.__GDX;if(!Array.isArray(G)||G.some(x=>x&&x[0]===TT))return 0;G.unshift([TT,L.slice()]);return 1}catch(e){return 0}};put();setTimeout(put,4000);
 /* ตัวซ่อม: คืนค่าเพดานที่ระบบอื่นอ่าน (เอาจากเพดานจริงในบล็อกรอบที่ 63) คืนขั้นที่ลดลงจากขั้นสูงสุดที่จำไว้ ซ่อมขั้นสูงสุดที่จำไว้ที่เสีย ใส่คู่มือคืน */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{
   const U=window.__SWUP;
   if(U&&typeof U.lv==='function'){const top=U.lv(1e9);if(Number.isInteger(top)&&top>=100&&(U.MAX!==top||U.PER!==PER)){U.MAX=top;U.PER=PER;fx.push(['swu195m','คืนค่าเพดานขั้นอัปสงครามสำนักที่ระบบอื่นอ่าน'])}}
   if(U&&typeof U.keep==='function'){const bad=!!(S.swu&&S.swu.mx!=null&&(typeof S.swu.mx!=='object'||Array.isArray(S.swu.mx)));const n=U.keep();if(n){R.fix+=n;fx.push(['swu195k','คืนขั้นอัปสงครามสำนักที่ลดลง '+n+' ค่า'])}else if(bad){R.fix++;fx.push(['swu195x','ซ่อมขั้นสูงสุดที่จำไว้ในเซฟ'])}}
   if(!window.__GOPEN||typeof window.__GOPEN.r195!=='function'){(window.__GOPEN=window.__GOPEN||{}).r195=openG;fx.push(['go195','ใส่คู่มือละเอียดรอบ 195 คืน'])}
   if(put())fx.push(['gd195','ใส่เรื่องรอบ 195 ในคู่มือละเอียดคืน'])}catch(e){er('ตัวซ่อม',e)}});
 /* ตัวตรวจตอนเริ่ม: ทุกข้อของ CHK + ตัวคูณจริงของระบบอัปที่ขั้นเต็มต้องเท่ากับที่เพดานต่อสู้ผู้เล่นใช้ (จำลองโดยสลับ S.swu ชั่วคราวในจังหวะเดียว ไม่มีโค้ดอื่นแทรกได้ แล้วคืนทันที) */
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m));
  try{const U=window.__SWUP,X=window.__PV184;if(U&&typeof U.mul==='function'&&typeof window.__SWF==='function'){const keep=S.swu;let f=[];
    try{const F={a:MAX,h:MAX,d:MAX};S.swu={me:Object.assign({},F),e:Object.assign({},F),d:Object.assign({},F)};f=[U.mul('me','a'),U.mul('me','h'),U.mul('me','d'),window.__SWF({r:'e'},'a'),window.__SWF({r:'d'},'h')]}finally{S.swu=keep}
    const w=1+PER*MAX;if(f.some(v=>Math.abs(v-w)>1e-9))is.push('อัปสงครามสำนัก 200 ขั้น: ตัวคูณที่ขั้นเต็มไม่ใช่ '+w+' ('+f.join(' ')+')');
    if(X&&typeof X.swm==='function'&&Math.abs(X.swm()-w)>1e-9)is.push('อัปสงครามสำนัก 200 ขั้น: เพดานต่อสู้ผู้เล่นไม่ตรงกับตัวคูณจริง')}}catch(e){is.push('รอบ 195 ตัวตรวจลึกพัง '+e.message)}});
 window.__SWU195={chk,L,R};
})()}catch(e){console.error('R195',e);try{bugLog('รอบ 195','อัปแต้มสงครามสำนัก 200 ขั้นไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002400]

//#region [game 002410] รอบ 196 (30 พ.ย. 2569 ผู้บงการถาม "ฉันควรเพิ่มอะไรเข้าไปอีก เช็คดูดีๆ ไปศึกษามาดีๆ ถ…

/* ===== รอบ 196 (30 พ.ย. 2569) เพื่อน และหมูป่าเขี้ยวทองคำ / รอบ 318 (ผู้บงการสั่ง 25 ธ.ค. 2569 12:13): เลิกเรียกสหาย เรียกว่า เพื่อน เลิกใช้ปุ่มเท่ากับ ย้ายไปหมวดเพื่อนใน F6 เป็นเพื่อนกันต้องส่งคำขอแล้วอีกฝ่ายรับ
   1) หมูป่าเขี้ยวทองคำ (บอส pboar) ที่ป่าหมูป่าชายหมู่บ้านใต้ (เขต fb) เขตเดิมถูกลบตั้งแต่รอบที่ 9 บอสจึงไม่มีตัวในแผนที่
      แก้ที่ต้นฉบับ PATCH 33: fb.boss ถิ่นลึกทางใต้ เกิดตอนสร้างเขต (เวลาตายจาก S.bd) จุดถิ่นในเมนู M คำบรรยายเขต ป้ายบอกเขตบอกชื่อบอส ตัวตรวจอสูรปนชนิดไม่นับบอสประจำเขต
      ระบบเดิมรับบอสต่อเองทั้งหมด: เลือดบอสร่วม bossdmg (fb_pboar) เกิดใหม่ 30 นาที AI ถิ่นบอส คำเตือนเข้าใกล้บอส Shift O ค่าหัว คนในเมืองตอบเรื่องบอส
   2) เพื่อน: เซิร์ฟเวอร์เก็บและตัดสินคนเดียว (server/src/friends.js) ใครเป็นเพื่อนใคร คำขอ การกันคน และสิทธิ์ส่องกล้อง เครื่องนี้ส่งได้แค่สิ่งที่อยากทำ ผ่าน thaiFr ของ thai-db.js
      เซฟ S.fr196 = {L:[{u รหัสผู้เล่น, n ชื่อ, a เวลาที่เพิ่ม, s ออนไลน์ล่าสุดที่รู้ (เวลาเซิร์ฟเวอร์), m บันทึก, f 1 = เซิร์ฟเวอร์ยืนยันว่าเป็นเพื่อน}], n แจ้งเตือน 1 หรือ 0, o เวลาที่ออนไลน์ล่าสุด, h 1 = บอกเรื่องคนที่เคยจดแล้ว}
      แถวที่ไม่มี f คือสหายที่เคยจดไว้ฝ่ายเดียวก่อนรอบ 318 ยังไม่เป็นเพื่อน (คู่มือเดิมสัญญาว่าเขาไม่รู้ตัว จึงไม่ส่งคำขอแทนให้เอง) ส่งคำขอได้ทีละคนหรือทุกคน
      ใช้ของเดิม: online/{uid} บอกว่าใครออนไลน์ / pm ส่งข้อความ / HOOK.tg9 ข้อมูลผู้เล่น / TRK ส่งเสียงนำทาง / ระบบแจ้งเข้าออก (รอบที่ 8) รู้จักเพื่อนผ่าน __FR196
      ส่องกล้องอยู่ที่ friend-system.js (HOOK.cam318)
   บล็อกนี้: ระบบเพื่อน ตัวตรวจ CHK ตัวซ่อม __R5FXH ตัวตรวจตอนเริ่ม __R5DGH ข่าว F5 คู่มือ U ===== */
try{(()=>{
 const Q=window.__R196={err:0,last:'',fix:0,memo:0,sum:0,away:0,tg:0,where:0,open:0,sync:0,pmLong:0,call:0,rx:0,pull:0};
 const er=(w,e)=>{Q.err++;Q.last=w+': '+String(e&&(e.message||e)).slice(0,90);try{bugLog('รอบ 196',Q.last)}catch(x){}};
 const MAXF=50,MAXL=100,ACT='fr196',UIDRE=/^[A-Za-z0-9_-]{6,40}$/,TT='เพื่อน และหมูป่าเขี้ยวทองคำ รอบ 196',LAIR='ถิ่นหมูป่าเขี้ยวทองคำ (บอส)',PMAX=120;/* MAXF เพื่อน (เท่ากับเซิร์ฟเวอร์) MAXL รวมคนที่เคยจดไว้ */
 const clean=(t,k)=>String(t==null?'':t).replace(/[\t\n\r\u000b\u000c]/g,' ').replace(/[\u0000-\u001f\u007f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,k).trim();/* ขึ้นบรรทัดใหม่และแท็บเป็นช่องว่าง อักขระควบคุมอื่นและ < > ตัดทิ้ง */
 const MPx=()=>{try{const vc=HOOK.vc&&HOOK.vc(),M=vc&&vc.MP;return M&&M.ready&&M.rt&&M.rdb&&M.auth&&M.auth.currentUser?M:null}catch(e){return null}};
 const myU=()=>{const M=MPx();return M?String(M.auth.currentUser.uid||''):''};
 const sNow=()=>{try{const v=HOOK.vc&&HOOK.vc(),n=v&&typeof v.srvNow==='function'?+v.srvNow():Date.now();return Number.isFinite(n)&&n>0?n:Date.now()}catch(e){return Date.now()}};
 const onl=()=>!window.__MP_OFF&&!!MPx();
 const ONLc=()=>{try{const O=window.__ONL93;return O&&O.cur&&typeof O.cur==='object'?O.cur:null}catch(e){return null}};
 const banned=u=>{try{return !!(window.__BAN93&&window.__BAN93[u])}catch(e){return false}};
 const FW=()=>isMob?'ปุ่ม ตั้งค่าและเพื่อน':' F6 หมวดเพื่อน',snd=(k,g)=>{try{return HOOK.snd18?HOOK.snd18(k,g||.8):false}catch(e){return false}};
 /* ---------- ข้อมูลในเซฟ ---------- */
 const okEnt=e=>!!e&&typeof e==='object'&&!Array.isArray(e)&&typeof e.u==='string'&&UIDRE.test(e.u)&&typeof e.n==='string'&&e.n.length>=1&&clean(e.n,20)===e.n&&Number.isFinite(e.a)&&e.a>0&&Number.isFinite(e.s)&&e.s>=0&&(e.m===undefined||(typeof e.m==='string'&&e.m.length>=1&&clean(e.m,60)===e.m))&&(e.f===undefined||e.f===1)&&Object.keys(e).every(k=>k==='u'||k==='n'||k==='a'||k==='s'||k==='m'||k==='f');
 const fixFR=()=>{let ch=0;const o=S.fr196;
  if(!o||typeof o!=='object'||Array.isArray(o)){S.fr196={L:[],n:1,o:0};return 1}
  const L0=Array.isArray(o.L)?o.L:(ch++,[]),seen={},m0=myU(),out=[];
  L0.forEach(e=>{if(okEnt(e)&&!seen[e.u]&&e.u!==m0){seen[e.u]=1;out.push(e);return}
   ch++;if(!e||typeof e!=='object')return;
   const x={u:String(e.u||''),n:clean(e.n,20),a:Number.isFinite(+e.a)&&+e.a>0?+e.a:Date.now(),s:Number.isFinite(+e.s)&&+e.s>=0?+e.s:0},m=clean(e.m,60);if(m)x.m=m;if(e.f===1)x.f=1;
   if(!UIDRE.test(x.u)||!x.n||seen[x.u]||x.u===m0)return;seen[x.u]=1;out.push(x)});
  while(out.length>MAXL){let i=out.length-1;while(i>0&&out[i].f===1)i--;out.splice(i,1);ch++}/* เต็มแล้วตัดคนที่เคยจดไว้ก่อน เพื่อนจริงอยู่ครบ (เซิร์ฟเวอร์จำกัด 50 คน) */
  if(ch)o.L=out;
  if(o.n!==0&&o.n!==1){o.n=1;ch++}
  if(!Number.isFinite(o.o)||o.o<0){o.o=0;ch++}
  Object.keys(o).forEach(k=>{if(k!=='L'&&k!=='n'&&k!=='o'&&!(k==='h'&&o.h===1)){delete o[k];ch++}});
  return ch};
 const prevO=(()=>{try{fixFR();return +S.fr196.o||0}catch(e){return 0}})();/* เวลาที่ออนไลน์ล่าสุดของรอบเล่นก่อน ใช้บอกว่าเพื่อนคนไหนเข้าเกมระหว่างที่ไม่อยู่ */
 const LST=()=>{try{return S.fr196&&Array.isArray(S.fr196.L)?S.fr196.L:[]}catch(e){return []}};
 const find=u=>LST().find(e=>e&&e.u===u)||null;
 const isFr=u=>{const e=typeof u==='string'?find(u):null;return !!e&&e.f===1};
 const pals=()=>LST().filter(e=>e&&e.f===1),noted=()=>LST().filter(e=>e&&e.f!==1);
 const noteOn=()=>!!(S.fr196&&S.fr196.n===1);
 /* ---------- คุยกับเซิร์ฟเวอร์: SV = สิ่งที่เซิร์ฟเวอร์บอกล่าสุด i คำขอถึงเรา o คำขอที่ส่งไป b คนที่กันไว้ w คนที่กำลังส่องดูเรา c ให้เพื่อนส่องได้ q รับคำขอ ---------- */
 const SV={ok:0,old:0,t:0,up:0,try:0,busy:0,p:null,m:null,i:[],o:[],b:[],w:[],c:1,q:1};
 const T3=()=>{try{const T=window.__TH267,m=T&&T.on&&T.m;return m&&typeof m.thaiFr==='function'&&typeof m.thaiFrOn==='function'&&typeof m.thaiState==='function'?m:null}catch(e){return null}};
 const call=async m=>{const n=T3();Q.call++;if(!n||!onl())return{w:'off'};try{const r=await n.thaiFr(m);return r&&typeof r==='object'?r:{w:'err'}}catch(e){const c=String(e&&(e.code||''))+' '+String(e&&e.message||'');return{w:/invalid_op/.test(c)?'old':/offline|timeout/.test(c)?'off':'err'}}};
 const WHY={self:()=>'เลือกตัวเองไม่ได้',who:()=>'ไม่พบผู้เล่นคนนี้',ban:()=>'บัญชีนี้ถูกระงับ',is:n=>n+' เป็นเพื่อนอยู่แล้ว',dup:n=>'ส่งคำขอถึง '+n+' ไปแล้ว รอเขาตอบ',full:()=>'เพื่อนเต็ม '+MAXF+' คนแล้ว',full2:n=>'เพื่อนของ '+n+' เต็มแล้ว',shut:n=>n+' ปิดรับคำขอเพื่อน',
  wait:n=>n+' เพิ่งไม่รับ ขอใหม่ได้พรุ่งนี้',many:()=>'คำขอที่รอตอบเต็ม 30 คนแล้ว',many2:n=>'คำขอของ '+n+' เต็มแล้ว',slow:()=>'กดถี่เกินไป รอสักครู่',slow2:n=>'เพิ่งขอ '+n+' ไป รอ 10 นาที',no:()=>'ไม่มีรายการนี้แล้ว',bfull:()=>'รายชื่อที่กันไว้เต็มแล้ว',fr:n=>'ยังไม่ได้เป็นเพื่อนกับ '+n,perm:n=>n+' ปิดไม่ให้ส่องกล้อง',
  gone:n=>n+' ไม่ได้ออนไลน์อยู่',priv:n=>n+' อยู่ในที่ส่วนตัว',busy:n=>'มีคนส่องดู '+n+' เต็มแล้ว',off:()=>'ใช้ได้เฉพาะตอนออนไลน์',old:()=>'ระบบเพื่อนยังไม่พร้อม ลองใหม่ภายหลัง'};
 const wtx=(w,n)=>{const f=WHY[w];return f?f(clean(n,20)||'เขา'):'ทำรายการไม่สำเร็จ ลองใหม่'};
 const rows=L=>(Array.isArray(L)?L:[]).filter(a=>Array.isArray(a)&&typeof a[0]==='string'&&UIDRE.test(a[0])).slice(0,120).map(a=>({u:a[0],n:clean(a[1],20)||'ผู้เล่น',t:Number.isFinite(+a[2])?+a[2]:0,s:Number.isFinite(+a[3])&&+a[3]>0?+a[3]:0}));
 /* รายชื่อจากเซิร์ฟเวอร์คือความจริง เซฟเก็บสำเนาไว้ให้ดูตอนเน็ตหลุด และเก็บบันทึกที่จดเอง */
 const take=(r,dry)=>{fixFR();SV.i=rows(r.i);SV.o=rows(r.o);SV.b=rows(r.b);SV.w=rows(r.w);SV.c=r.c===0?0:1;SV.q=r.q===0?0:1;if(!dry)try{if(HOOK.cam318)HOOK.cam318.syncW(SV.w)}catch(e){}const L=S.fr196.L,has={};let ch=0;
  rows(r.f).forEach(x=>{has[x.u]=1;let e=find(x.u);if(!e){e={u:x.u,n:x.n,a:x.t>0?x.t:Date.now(),s:x.s};L.push(e);ch++}if(e.f!==1){e.f=1;ch++}if(x.n!==e.n&&x.n!=='ผู้เล่น'){e.n=x.n;ch++}if(x.s>e.s&&x.s<sNow()+600000)e.s=x.s});
  for(let i=L.length-1;i>=0;i--)if(L[i]&&L[i].f===1&&!has[L[i].u]){L.splice(i,1);ch++}
  fixFR();SV.ok=1;SV.old=0;SV.t=Date.now();if(ch&&!dry)try{save()}catch(e){}return ch};/* dry = ตัวตรวจตอนเริ่มลองกับข้อมูลชั่วคราว ไม่เซฟ */
 const pull=()=>{if(SV.busy)return SV.p;SV.busy=1;SV.try=Date.now();Q.pull++;SV.p=(async()=>{try{const r=await call({a:'list'});if(r.ok!==1){SV.ok=0;SV.old=r.w==='old'?1:0;return false}take(r);return true}catch(e){er('รับรายชื่อเพื่อน',e);return false}finally{SV.busy=0}})();return SV.p};
 let pT=0;const pullSoon=()=>{clearTimeout(pT);pT=setTimeout(()=>{pull()},250)};
 /* เรื่องที่เกิดเอง: มีคนขอ เขารับ เขาไม่รับ รายชื่อเปลี่ยน (cam ส่งต่อให้ตัวส่องกล้อง) */
 const rx=m=>{try{if(!m||typeof m!=='object')return;Q.rx++;const n=clean(m.n,20)||'ผู้เล่น';if(m.x==='cam'){if(m.k==='on'||m.k==='off')pullSoon();return void(HOOK.cam318&&HOOK.cam318.rx(m,n))}
   if(m.k==='ask'){snd('r_frask_1');say(n+' ขอเป็นเพื่อน ตอบที่'+FW())}else if(m.k==='yes'){snd('r_fryes_1');say(n+' เป็นเพื่อนแล้ว')}else if(m.k==='no')say(n+' ไม่รับคำขอเพื่อน');if(typeof m.u==='string'&&UIDRE.test(m.u)){if(m.k==='ask'&&!SV.i.some(e=>e.u===m.u))SV.i=SV.i.concat([{u:m.u,n,t:0,s:0}]);if(m.k==='no'||m.k==='yes')SV.o=SV.o.filter(e=>e.u!==m.u)}/* เมนูตรงกับเรื่องที่เพิ่งได้ยินทันที ไม่รอรายชื่อเต็มที่กำลังมา */pullSoon()}catch(e){er('รับเรื่องเพื่อน',e)}};
 const link=()=>{try{const n=T3();if(!n||!onl())return;const st=n.thaiState();if(SV.m!==n||st.fr!==1){SV.m=n;n.thaiFrOn(rx)}if(!st.up)return;const now=Date.now();if(SV.up!==st.upAt||(!SV.ok&&now-SV.try>(SV.old?600000:20000))||(SV.ok&&now-SV.t>900000)){SV.up=st.upAt;pull()}}catch(e){er('ต่อระบบเพื่อน',e)}};/* ต่อสายใหม่เมื่อไรขอรายชื่อใหม่ครั้งหนึ่ง นอกนั้นเซิร์ฟเวอร์บอกเองเมื่อมีอะไรเปลี่ยน */
 setInterval(link,2000);
 /* ---------- ข้อความ ---------- */
 const dirT=v=>{const dx=Math.round(+v.x-S.x),dy=Math.round(+v.y-S.y);if(!dx&&!dy)return 'ที่เดียวกัน';const i=((Math.round(Math.atan2(dx,-dy)*180/Math.PI/45)%8)+8)%8;return 'ทาง'+DN[i]+' '+Math.max(1,Math.round(Math.hypot(dx,dy)))+' ก้าว'};
 const agoAt=t=>{const d=sNow()-t;return ' '+agoTxt(d>0?d:0)};
 const nmList=a=>a.length<=3?a.join(' '):a.slice(0,3).join(' ')+' และอีก '+(a.length-3)+' คน';
 const nearMap=()=>{const m={};try{const u0=myU(),z=zoneAt(S.x,S.y);((HOOK.liveAll&&HOOK.liveAll())||[]).forEach(v=>{if(!v||typeof v.id!=='string'||v.npc||v.np||v.id.indexOf('~')>=0||v.id===u0||!Number.isFinite(+v.x)||!Number.isFinite(+v.y))return;const q=zoneAt(+v.x,+v.y);if(!z||!q||q.id!==z.id||Math.hypot(v.x-S.x,v.y-S.y)>60)return;m[v.id]=v})}catch(e){}return m};
 const onNow=u=>{const c=onl()?ONLc():null;return !!(c&&c[u])&&!banned(u)};
 const line=(e,c)=>e.n+(!c?'':c[e.u]&&!banned(e.u)?' ออนไลน์':' ออฟไลน์'+(e.s>0?agoAt(e.s):''));
 /* ชื่อที่อยู่ของจุดใดจุดหนึ่ง ละเอียดเท่าที่ผู้เล่นได้ยินจากปุ่ม R อยู่ในที่เดียวกับเราบอกทิศและระยะด้วย */
 const place=(x,y,u)=>{try{const z=zoneAt(x,y),me=zoneAt(S.x,S.y);let t='';if(z&&z.mw&&window.__MW&&typeof window.__MW.where==='function')t=String(window.__MW.where(x,y)||'');if(!t){const w=typeof HOOK.whereOf==='function'?HOOK.whereOf({id:u||'',x,y},[]):null;t=w&&w.t?w.t:z?z.n:'ที่อื่น'}t=clean(t,70);return (/^อยู่/.test(t)?t:'อยู่ที่ '+t)+(z&&me&&z.id===me.id?' '+dirT({x,y}):'')}catch(e){return 'อยู่ที่อื่น'}};
 const onOff=v=>v?'เปิดอยู่':'ปิดอยู่';
 /* ---------- คำสั่ง (ผลบอกสั้นๆ แล้วเปิดเมนูเดิมต่อ re = เปิดเมนูเดิม) ---------- */
 const done=(t,re,h)=>{try{if(re&&(h?mode==='menu'&&mn===h:mode==='play'&&!walk))re()}catch(e){er('เปิดเมนูเดิม',e)}say(t,1)};/* h = เมนูที่เปิดอยู่ตอนสั่ง คำตอบกลับมาช้าแล้วผู้เล่นไปทำอย่างอื่นแล้ว บอกผลอย่างเดียว ไม่เปิดเมนูขึ้นมาขวาง */
 const askFr=async(u,n,re)=>{const h=mn,r=await call({a:'ask',u});if(r.ok===1){await pull();if(r.r==='yes')snd('r_fryes_1');else try{sfx('scroll')}catch(e){}return done(r.r==='yes'?n+' เป็นเพื่อนแล้ว':'ส่งคำขอถึง '+n+' แล้ว รอเขาตอบ',re,h)}if(r.w==='is'||r.w==='dup')pull();done(wtx(r.w,n),re,h)};
 const answer=async(u,n,yes,blk,re)=>{const h=mn,r=await call(yes?{a:'yes',u}:{a:'no',u,b:blk?1:0});await pull();if(r.ok===1){if(yes)snd('r_fryes_1');else try{sfx('tap')}catch(e){}return done(yes?n+' เป็นเพื่อนแล้ว':blk?'กัน '+n+' ไว้แล้ว ขออีกไม่ได้':'ไม่รับคำขอของ '+n+' แล้ว',re,h)}done(wtx(r.w,n),re,h)};
 const undo=async(u,n,re)=>{const h=mn,r=await call({a:'undo',u});await pull();done(r.ok===1?'ถอนคำขอถึง '+n+' แล้ว':wtx(r.w,n),re,h)};
 const cutF=(u,n,re)=>conf('เลิกเป็นเพื่อนกับ '+n,async()=>{mn=null;const r=await call({a:'cut',u});await pull();done(r.ok===1?'เลิกเป็นเพื่อนกับ '+n+' แล้ว':wtx(r.w,n),re)});
 const where=async(u,n)=>{try{Q.where++;const r=await call({o:'cam',a:'where',u});if(r.ok!==1)return say(wtx(r.w,n),1);if(!Number.isFinite(r.x)||!Number.isFinite(r.y))return say('ไม่ทราบที่อยู่ของ '+n,1);say(n+' '+place(r.x,r.y,u),1)}catch(e){er('ถามที่อยู่เพื่อน',e);say('ดูที่อยู่ไม่สำเร็จ ลองใหม่',1)}};
 const watch=(u,n,re)=>{const C=HOOK.cam318;if(!C||typeof C.start!=='function')return say('ส่องกล้องใช้ไม่ได้ตอนนี้',1);C.start(u,n,re)};/* re = เมนูที่กลับไปเมื่อกดหยุดดู */
 /* ---------- เมนู: เข้าจาก F6 หมวดเพื่อน (A.fr196) Esc หรือปุ่ม กลับ บนโทรศัพท์ ถอยทีละชั้น ---------- */
 const guard=(w,f)=>x=>{try{const r=f(x);if(r&&typeof r.catch==='function')r.catch(e=>bad9(w,e));return r}catch(e){bad9(w,e)}},bad9=(w,e)=>{er(w,e);try{if(mode==='menu'){mode='play';mn=null}}catch(x9){}say('ทำรายการไม่สำเร็จ ลองใหม่',1)};
 const M9=(w,t,it,bk,ent,ix)=>menu(t,it,{i:ix|0,back:bk,backT:'กลับ',ent:guard(w,ent)});
 const toSet=()=>{const f=A.msgset;if(typeof f==='function')return f('fr');mode='play';mn=null;say('ปิดเมนู')};
 const openMain=ix=>{try{
   if(mode==='input'||mode==='confirm')return;
   fixFR();Q.open++;const c=onl()?ONLc():null,L=pals(),N=noted(),onF=e=>!!(c&&c[e.u])&&!banned(e.u);
   L.sort((a,b)=>{const x=onF(a),y=onF(b);if(x!==y)return x?-1:1;if(!x&&(b.s||0)!==(a.s||0))return (b.s||0)-(a.s||0);return String(a.n).localeCompare(String(b.n),'th')});
   const it=[];if(SV.i.length)it.push({t:'คำขอเป็นเพื่อน '+SV.i.length+' คน',a:'req'});if(SV.w.length)it.push({t:'กำลังส่องกล้องดูอยู่ '+nmList(SV.w.map(e=>e.n)),a:'w'});
   L.forEach(e=>it.push({t:line(e,c),fu:e.u}));it.push({t:'ขอเพื่อนใหม่ จากผู้เล่นออนไลน์',a:'add'});if(SV.o.length)it.push({t:'คำขอที่ส่งไป รอตอบ '+SV.o.length+' คน',a:'out'});if(N.length)it.push({t:'เคยจดไว้ ยังไม่เป็นเพื่อน '+N.length+' คน',a:'old'});
   it.push({t:'ตั้งค่าเพื่อน',a:'set'},{t:'วิธีใช้',a:'help'});
   M9('เมนูเพื่อน',!L.length?'ยังไม่มีเพื่อน':c?'เพื่อนออนไลน์ '+L.filter(onF).length+' จาก '+L.length+' คน':'เพื่อน '+L.length+' คน'+(onl()?'':' เล่นออฟไลน์อยู่'),it,toSet,x=>{const i=mn?mn.i:0,re=()=>openMain(i);
     if(x.fu)return openFriend(x.fu,re);if(x.a==='req')return openReq();if(x.a==='add')return A.whoOn();if(x.a==='out')return openOut();if(x.a==='old')return openOld();if(x.a==='set')return openSet(0);if(x.a==='help')return openHelp();
     say('หยุดได้ที่ ตั้งค่าเพื่อน ปิดให้เพื่อนส่องกล้องดู',1)},ix);
   if(onl()&&Date.now()-SV.t>60000)pull()
  }catch(e){bad9('เปิดรายชื่อเพื่อน',e)}};
 const openFriend=(u,re,ix)=>{try{const e=find(u),bk=typeof re==='function'?re:()=>openMain(0);if(!e||e.f!==1){bk();return say('คนนี้ไม่ได้เป็นเพื่อนแล้ว',1)}
   const on=onNow(u),p=on?nearMap()[u]:null;
   const it=[...(on?[{t:'ส่องกล้อง',a:'cam'},{t:'อยู่ที่ไหน',a:'where'}]:[]),{t:on?'ส่งข้อความส่วนตัว':'ฝากข้อความ',a:'pm'},{t:'ดูข้อมูล',a:'card'},...(p&&(p.x!==S.x||p.y!==S.y)?[{t:'ส่งเสียงนำทางไปหา '+dirT(p),a:'trk'}]:[]),{t:e.m?'แก้บันทึก '+e.m:'จดบันทึกถึงเขา',a:'memo'},{t:'เลิกเป็นเพื่อน',a:'cut'}];
   M9('เมนูเพื่อนรายคน',line(e,onl()?ONLc():null),it,bk,x=>{const i=mn?mn.i:0,self=()=>openFriend(u,re,i);
     if(x.a==='cam')return watch(u,e.n,self);if(x.a==='where')return where(u,e.n);
     if(x.a==='pm')return pmTo(e);
     if(x.a==='card')return card(e,self).f();
     if(x.a==='trk'){const q=nearMap()[u],T=window.__TRK;if(!q||!T||typeof T.start!=='function')return say(e.n+' ไม่ได้อยู่ใกล้แล้ว',1);mode='play';mn=null;Q.tg++;return T.start(Object.assign({},q,{d:Math.hypot(q.x-S.x,q.y-S.y)}))}
     if(x.a==='memo')return ask('พิมพ์บันทึกถึง '+e.n+' ไม่เกิน 60 ตัวอักษร ไม่พิมพ์แล้วกด Enter คือลบบันทึก',txt=>{mode='play';mn=null;const f=find(u);if(!f)return say('คนนี้ไม่ได้เป็นเพื่อนแล้ว',1);const m=clean(txt,60);if(m)f.m=m;else delete f.m;Q.memo++;try{sfx('scroll')}catch(e2){}try{save()}catch(e2){}say(m?'จดบันทึกถึง '+f.n+' แล้ว':'ลบบันทึกถึง '+f.n+' แล้ว',1)});
     cutF(u,e.n,bk)},ix)
  }catch(e2){bad9('เปิดเมนูเพื่อนรายคน',e2)}};
 /* ส่งหรือฝากข้อความส่วนตัว ทางเดียวกับ Shift F1 (ส่องกล้องอยู่ก็ใช้ทางนี้ aft = ทำต่อหลังพิมพ์เสร็จหรือยกเลิก) */
 const pmTo=e=>{const P=HOOK.pm28,u=e.u;if(!onl()||!P||typeof P.send!=='function')return say(wtx('off'),1);
   ask(onNow(u)?'พิมพ์ข้อความถึง '+e.n:'พิมพ์ข้อความฝากถึง '+e.n+' ไม่เกิน '+PMAX+' ตัวอักษร',txt=>{mode='play';mn=null;try{const s0=String(txt==null?'':txt).trim();
     if(s0.length>PMAX&&!onNow(u)){Q.pmLong++;return say('ฝากได้ไม่เกิน '+PMAX+' ตัวอักษร ข้อความนี้ยาว '+s0.length+' ยังไม่ได้ส่ง',1)}
     P.send({id:u,n:e.n},s0)}catch(e2){er('ส่งข้อความหาเพื่อน',e2);say('ส่งข้อความไม่สำเร็จ ลองใหม่',1)}})};
 const card=(e,bk)=>({t:'ดูข้อมูล',f:()=>{const T=HOOK.tg9;if(!onl()||!T||typeof T.info!=='function')return say(wtx('off'),1);const q=nearMap()[e.u];mode='play';mn=null;T.info(Object.assign({id:e.u,n:e.n},q?{x:+q.x,y:+q.y,lv:q.lv}:{np:1}),bk)}});
 /* คำขอถึงเรา คำขอที่ส่งไป คนที่เคยจด คนที่กันไว้: รายชื่อแบบเดียวกันหมด ต่างที่เมนูของแต่ละชื่อ */
 const listM=(ttl,L,ix,open,more,none,up)=>{const bk=up||(()=>openMain(0));if(!L.length){bk();return ix===undefined?say(none,1):undefined}/* กลับมาหลังตอบคนสุดท้าย ผลของคำตอบพูดอยู่แล้ว */M9('รายชื่อ'+ttl,ttl,(more||[]).concat(L.map(e=>({t:e.n,e}))),bk,x=>x.f?x.f():open(x.e,mn?mn.i:0),ix)};
 const pick=(n,it,bk)=>M9('เลือกคำสั่งของชื่อ',n,it,bk,x=>x.f());
 const openReq=ix=>listM('คำขอเป็นเพื่อน',SV.i.slice(),ix,(e,i)=>{const re=()=>openReq(i);pick(e.n,[{t:'รับเป็นเพื่อน',f:()=>answer(e.u,e.n,1,0,re)},{t:'ไม่รับ',f:()=>answer(e.u,e.n,0,0,re)},card(e,re),{t:'ไม่รับ และไม่ให้ขออีก',f:()=>answer(e.u,e.n,0,1,re)}],re)},null,'ไม่มีคำขอแล้ว');
 const openOut=ix=>listM('คำขอที่ส่งไป',SV.o.slice(),ix,(e,i)=>{const re=()=>openOut(i);pick(e.n,[{t:'ถอนคำขอ',f:()=>undo(e.u,e.n,re)},card(e,re)],re)},null,'ไม่มีคำขอที่รอตอบ');
 const openBlk=ix=>listM('คนที่กันไว้',SV.b.slice(),ix,(e,i)=>{const re=()=>openBlk(i);pick(e.n,[{t:'เลิกกัน ให้ขอเป็นเพื่อนได้',f:async()=>{const h=mn,r=await call({a:'free',u:e.u});await pull();done(r.ok===1?'เลิกกัน '+e.n+' แล้ว':wtx(r.w,e.n),re,h)}}],re)},null,'ไม่มีคนที่กันไว้',()=>openSet(0));
 const askAll=async()=>{const h=mn,L=noted().filter(e=>!SV.o.some(q=>q.u===e.u));let n=0,left=0;if(!L.length)return say('ส่งคำขอครบทุกคนแล้ว รอเขาตอบ',1);say('กำลังส่งคำขอ',1);for(let i=0;i<L.length;i++){const r=await call({a:'ask',u:L[i].u});if(r.ok===1)n++;else if(r.w==='slow'||r.w==='off'||r.w==='old'||r.w==='err'){left=L.length-i;break}await new Promise(q=>setTimeout(q,120))}await pull();done('ส่งคำขอแล้ว '+n+' คน'+(left?' เหลือ '+left+' คน ส่งต่อได้ในอีก 1 นาที':''),()=>openOld(0),h)};
 const openOld=ix=>listM('เคยจดไว้',noted(),ix,(e,i)=>{const re=()=>openOld(i),out=SV.o.some(q=>q.u===e.u);pick(e.n+(out?' ส่งคำขอแล้ว':''),[out?{t:'ถอนคำขอ',f:()=>undo(e.u,e.n,re)}:{t:'ขอเป็นเพื่อน',f:()=>askFr(e.u,e.n,re)},card(e,re),{t:'ลบชื่อที่จดไว้',f:()=>{const k=LST().indexOf(find(e.u));if(k>=0&&LST()[k].f!==1){LST().splice(k,1);try{save()}catch(e2){}}done('ลบชื่อ '+e.n+' แล้ว',re,mn)}}],re)},[{t:'ส่งคำขอทุกคน',f:askAll}],'ไม่มีชื่อที่เคยจดไว้แล้ว');
 const openSet=ix=>M9('ตั้งค่าเพื่อน','ตั้งค่าเพื่อน',[{t:'ให้เพื่อนส่องกล้องดู '+onOff(SV.c),k:'c'},{t:'รับคำขอเป็นเพื่อน '+onOff(SV.q),k:'q'},{t:'แจ้งเมื่อเพื่อนเข้าออกเกม '+onOff(noteOn()),k:'n'},...(SV.b.length?[{t:'คนที่กันไว้ '+SV.b.length+' คน',k:'b'}]:[])],()=>openMain(0),async x=>{const i=mn?mn.i:0;
   if(x.k==='b')return openBlk();if(x.k==='n'){S.fr196.n=noteOn()?0:1;try{sfx('toggle')}catch(e){}try{save()}catch(e){}openSet(i);return say(noteOn()?'เปิดแจ้งเพื่อนเข้าออกแล้ว':'ปิดแจ้งเพื่อนเข้าออกแล้ว',1)}
   const h=mn,v=SV[x.k]?0:1,r=await call({a:'set',[x.k]:v});if(r.ok!==1)return say(wtx(r.w),1);SV.c=r.c;SV.q=r.q;try{sfx('toggle')}catch(e){}done((v?'เปิด':'ปิด')+(x.k==='c'?'ให้เพื่อนส่องกล้องดูแล้ว':'รับคำขอเป็นเพื่อนแล้ว'),()=>openSet(i),h)},ix);
 /* ---------- คู่มือ ---------- */
 const LF=['เพื่อนอยู่ในปุ่ม F6 หมวดแรก บนโทรศัพท์คือปุ่ม ตั้งค่าและเพื่อน ในหมวด พูดคุยและผู้เล่น',
  'ขอเป็นเพื่อน: กด Shift F1 เลือกชื่อ แล้วเลือก ขอเป็นเพื่อน เขาได้ยินเสียงแล้วเลือกรับหรือไม่รับ รับแล้วจึงเป็นเพื่อนกันทั้งสองฝั่ง มีเพื่อนได้ 50 คน',
  'มีคนขอมา เกมบอกชื่อทันที ตอบที่ F6 หมวดเพื่อน รายการ คำขอเป็นเพื่อน ไม่อยากให้เขาขออีก เลือก ไม่รับ และไม่ให้ขออีก',
  'กด Enter ที่ชื่อเพื่อน แล้วเลือก ส่องกล้อง จะได้ยินเสียงรอบตัวเขาเหมือนยืนอยู่ตรงนั้น ตัวเองยังยืนอยู่ที่เดิม กด Esc เพื่อหยุดดู',
  'เพื่อนที่ถูกส่องได้ยินเสียงและรู้ชื่อคนส่องทุกครั้ง ไม่อยากให้ใครส่อง ปิดได้ที่ ตั้งค่าเพื่อน เพื่อนที่อยู่ในที่ส่วนตัวส่องไม่ได้',
  'ระหว่างส่อง ถ้าตัวเองถูกโจมตีหรือมีอสูรเข้ามาใกล้ เกมหยุดส่องให้เองทันที',
  'เพื่อนออฟไลน์ก็ฝากข้อความได้ ยาวไม่เกิน 120 ตัวอักษร เขาได้อ่านตอนเข้าเกม จดบันทึกถึงเพื่อนแต่ละคนได้ด้วย',
  'เพื่อนเข้าหรือออกเกม เกมบอกชื่อให้ แม้ปิดแจ้งคนเข้าออกด้วย Shift F2 ไว้ ปิดเฉพาะเรื่องเพื่อนได้ที่ ตั้งค่าเพื่อน',
  'สหายที่เคยจดไว้ก่อนหน้านี้ยังอยู่ครบในรายการ เคยจดไว้ ยังไม่เป็นเพื่อน ส่งคำขอได้ทีละคนหรือทุกคนพร้อมกัน',
  'ป่าหมูป่าชายหมู่บ้านใต้มีบอสประจำป่าแล้ว คือหมูป่าเขี้ยวทองคำ ถิ่นของมันอยู่ลึกทางใต้ของป่า กด M เลือก ถิ่นหมูป่าเขี้ยวทองคำ แล้วกด Shift N เดินไปได้',
  'หมูป่าเขี้ยวทองคำแรงกว่าหมูป่าทั่วไปมาก ก่อนพุ่งชน เกมบอกว่า หมูป่าเขี้ยวทองตะกุยดิน ให้หลบออกไป 3 ก้าว ล้มแล้วได้เขี้ยวหมูป่า หนังสัตว์ โอสถสมานแผล และอาจได้เขี้ยวทองคำ ขายได้ชิ้นละ 400 เหรียญทอง เกิดใหม่ทุก 30 นาที',
  'ผู้เล่นทุกคนเห็นเลือดบอสร่วมกัน ช่วยตีอย่างน้อย 2 เปอร์เซ็นต์ของเลือดบอส ภายใน 3 นาทีก่อนบอสล้ม และอยู่แผนที่เดียวกัน ก็ได้รางวัล สู้คนเดียวได้ถ้าแกร่งพอ รวมทีมล้มได้เร็วกว่า',
  'ตำนานถิ่น: หมูป่าตัวนี้ขุดกินรากไม้ที่ดูดแร่ทองใต้ดินของป่ามานาน เขี้ยวจึงกลายเป็นสีทองและแข็งยิ่งกว่าเหล็ก ฝูงหมูป่าทั้งป่ายอมให้มันนำ'],LFN=9;/* LFN จำนวนบรรทัดแรกที่เป็นเรื่องเพื่อน */
 const openHelp=()=>{try{M9('คู่มือเพื่อน','วิธีใช้เพื่อน',LF.slice(0,LFN).map(t=>({t})),()=>openMain(0),x=>say(x.t,1))}catch(e){er('คู่มือเพื่อน',e)}};
 /* ---------- ตัวเชื่อมให้ระบบอื่น (ไม่คืนค่าในเซฟตัวจริง) items และ act คือรายการเรื่องเพื่อนในเมนูของผู้เล่นคนหนึ่ง (Shift F1) ---------- */
 const itemsOf=v=>{try{const u=v&&typeof v.id==='string'?v.id:'';if(!UIDRE.test(u)||u===myU())return [];if(isFr(u))return [{t:'ส่องกล้อง',fr:'cam'},{t:'อยู่ที่ไหน',fr:'where'},{t:'เลิกเป็นเพื่อน',fr:'cut'}];if(SV.i.some(e=>e.u===u))return [{t:'รับเป็นเพื่อน',fr:'yes'},{t:'ไม่รับเป็นเพื่อน',fr:'no'}];if(SV.o.some(e=>e.u===u))return [{t:'ถอนคำขอเป็นเพื่อน',fr:'undo'}];return [{t:'ขอเป็นเพื่อน',fr:'ask'}]}catch(e){return []}};
 const actOf=(v,k,re)=>{const u=v&&typeof v.id==='string'?v.id:'',n=clean(v&&v.n,20)||'ผู้เล่น';if(!UIDRE.test(u))return say(wtx('who'),1);if(k==='ask')return askFr(u,n,re);if(k==='yes'||k==='no')return answer(u,n,k==='yes',0,re);if(k==='undo')return undo(u,n,re);if(k==='cut')return cutF(u,n,re);if(k==='cam')return watch(u,n,re);if(k==='where')return where(u,n)};
 const API=()=>Object.freeze({is:u=>isFr(u),note:()=>noteOn(),items:itemsOf,act:actOf,count:()=>pals().length,ask:()=>SV.i.length,open:()=>openMain(0)});
 window.__FR196=API();HOOK.fr318={call,wtx,find,isFr,place,clean,onNow,back:u=>find(u)&&isFr(u)?openFriend(u):openMain(0),SV,rx,pull};
 A[ACT]=function(){try{openMain(0)}catch(e){er('หมวดเพื่อน',e)}};
 /* หมวดในเมนูตั้งค่า F6 (ui-manager.js) เลิกใช้ปุ่มเท่ากับแล้ว ปุ่มว่างไว้ให้เรื่องที่ต้องกดบ่อยจริงๆ */
 const setPut=()=>{try{return HOOK.setCat?HOOK.setCat('fr',()=>'เพื่อน'+(SV.i.length?' มีคำขอ '+SV.i.length+' คน':''),()=>openMain(0),10):0}catch(e){er('ใส่หมวดเพื่อน',e);return 0}};setPut();
 /* ---------- ออนไลน์ล่าสุด ชื่อใหม่ และเวลาออนไลน์ของตัวเอง (ทุก 5 วินาที) ---------- */
 const seenOn={};/* เวลาล่าสุดที่เห็นเขาออนไลน์ (ในหน่วยความจำ) ออฟไลน์เมื่อไร จดเวลานี้เป็นออนไลน์ล่าสุด แม่นภายใน 5 วินาที */
 const sync=()=>{try{if(!onl())return;const c=ONLc();if(!c)return;const t=sNow();let ch=0;
   LST().forEach(e=>{const v=c[e.u];
    if(v&&!banned(e.u)){seenOn[e.u]=t;if(t-(e.s||0)>55000){e.s=t;ch++}const n=clean(v.n,20);if(n&&n!==e.n){e.n=n;ch++}}
    else if(seenOn[e.u]){if(seenOn[e.u]>(e.s||0)){e.s=seenOn[e.u];ch++}delete seenOn[e.u]}});
   if(S.fr196&&t-(+S.fr196.o||0)>55000){S.fr196.o=t;ch++}if(ch)Q.sync++}catch(e){er('ซิงก์สถานะเพื่อน',e)}};
 setInterval(sync,5000);
 /* ---------- ตอนเข้าเกม: คำขอที่รอตอบ เพื่อนที่ออนไลน์อยู่ และเพื่อนที่เข้าเกมระหว่างที่ไม่อยู่ (พูดครั้งเดียว รอให้ปิดประกาศหรือเมนูก่อน) ---------- */
 let sumDone=0,sumAt=0;
 const sumTxt=(rq,on,away,old)=>{const P=[];if(rq)P.push('มีคำขอเป็นเพื่อน '+rq+' คน ตอบที่'+FW());if(on.length)P.push('เพื่อนออนไลน์ '+on.length+' คน '+nmList(on));if(away.length)P.push('ตอนไม่อยู่ เพื่อนเข้าเกม '+away.length+' คน '+nmList(away));if(old)P.push('สหายที่เคยจดไว้ '+old+' คน ส่งคำขอเป็นเพื่อนได้ที่'+FW());return P.join('. ')};
 const sumTick=()=>{try{if(sumDone||!onl())return;const O=window.__ONL93;if(!O||!O.known)return;const now=Date.now();
   if(!sumAt){sumAt=now+5000;return}if(now<sumAt||mode!=='play'||document.hidden)return;if(!SV.ok&&now-sumAt<20000)return;/* รอรายชื่อจากเซิร์ฟเวอร์ได้อีก 20 วินาที */
   sumDone=1;fixFR();const c=ONLc()||{},L=pals(),on=L.filter(e=>c[e.u]&&!banned(e.u)).map(e=>e.n),away=prevO>0?L.filter(e=>!c[e.u]&&e.s>prevO+60000).sort((a,b)=>b.s-a.s).map(e=>e.n):[],old=SV.ok&&S.fr196.h!==1?noted().length:0;
   Q.sum++;Q.away=away.length;if(SV.ok&&S.fr196.h!==1){S.fr196.h=1;try{save()}catch(e){}}const t=sumTxt(SV.i.length,noteOn()?on:[],noteOn()?away:[],old);if(SV.i.length)snd('r_frask_1');if(t)say(t)
  }catch(e){er('สรุปเพื่อนตอนเข้าเกม',e)}};
 setInterval(()=>{sumTick()},2000);
 /* ---------- ตัวตรวจ (CHK ทุก 4 วินาที) ---------- */
 const bossChk=()=>{const o=[];const zb=Z.find(z=>z&&z.id==='fb');
  if(!zb){o.push('ป่าหมูป่า: ไม่พบเขตป่าหมูป่าชายหมู่บ้านใต้');return o}
  if(!Array.isArray(zb.boss)||zb.boss[0]!=='pboar'||!Number.isFinite(zb.boss[1])||!Number.isFinite(zb.boss[2]))o.push('ป่าหมูป่า: ไม่มีบอสหมูป่าเขี้ยวทองคำประจำป่า');
  else{const q=zoneAt(zb.boss[1],zb.boss[2]);if(!q||q.id!=='fb')o.push('ป่าหมูป่า: ถิ่นบอสอยู่นอกป่า');
   const bm=MS.filter(m=>m&&m.k==='pboar');if(!bm.length)o.push('ป่าหมูป่า: ไม่มีตัวหมูป่าเขี้ยวทองคำในแผนที่');else if(bm.length>1)o.push('ป่าหมูป่า: หมูป่าเขี้ยวทองคำมี '+bm.length+' ตัว');else if(bm[0].z!=='fb')o.push('ป่าหมูป่า: หมูป่าเขี้ยวทองคำอยู่ผิดเขต');
   if(!W.some(w=>w&&w.z==='fb'&&w.n===LAIR&&w.x===zb.boss[1]&&w.y===zb.boss[2]))o.push('ป่าหมูป่า: ไม่มีจุดถิ่นบอสในเมนู M')}
  return o};
 const chk=()=>{const o=[];try{
   const fo=S.fr196;
   if(!fo||typeof fo!=='object'||Array.isArray(fo))o.push('เพื่อน: ข้อมูลในเซฟเสีย');
   else{if(!Array.isArray(fo.L))o.push('เพื่อน: รายชื่อในเซฟเสีย');
    else{if(fo.L.length>MAXL)o.push('เพื่อน: รายชื่อเกิน '+MAXL+' คน');const seen={},m0=myU();
     fo.L.forEach((e,i)=>{if(!okEnt(e)){o.push('เพื่อน: รายชื่อคนที่ '+(i+1)+' ข้อมูลผิด');return}if(seen[e.u])o.push('เพื่อน: มีชื่อซ้ำ '+e.n);seen[e.u]=1;if(m0&&e.u===m0)o.push('เพื่อน: มีตัวเองอยู่ในรายชื่อ')})}
    if(fo.n!==0&&fo.n!==1)o.push('เพื่อน: ค่าการแจ้งเตือนผิด');if(!Number.isFinite(fo.o)||fo.o<0)o.push('เพื่อน: เวลาออนไลน์ล่าสุดผิด')}
   if(Object.keys(KEYS).some(k=>KEYS[k]===ACT))o.push('เพื่อน: ยังมีปุ่มของตัวเอง ทั้งที่ย้ายไปหมวดใน F6 แล้ว');
   if(typeof A[ACT]!=='function')o.push('เพื่อน: ไม่มีคำสั่งเปิดรายชื่อเพื่อน');
   if(!HOOK.setCat||!HOOK.setCat.has('fr'))o.push('เพื่อน: เมนูตั้งค่า F6 ไม่มีหมวดเพื่อน');
   if(MAIN.some(m=>m&&m[1]==='Equal'))o.push('เพื่อน: เมนูโทรศัพท์ยังมีปุ่มเก่า');
   {const P=$('pad');if(P&&P.querySelector('[data-code="Equal"]'))o.push('เพื่อน: แผงปุ่มสัมผัสยังมีปุ่มเก่า')}
   if(!window.__FR196||typeof window.__FR196.is!=='function'||typeof window.__FR196.note!=='function'||typeof window.__FR196.items!=='function'||typeof window.__FR196.act!=='function')o.push('เพื่อน: ตัวเชื่อมหาย');
   if(!HOOK.fr318||typeof HOOK.fr318.call!=='function')o.push('เพื่อน: ตัวเชื่อมของการส่องกล้องหาย');
   if(window.__JN196!==1||typeof HOOK.jn196!=='function')o.push('เพื่อน: ระบบแจ้งเข้าออกไม่รู้จักเพื่อน');
   if(!HOOK.pm28||typeof HOOK.pm28.send!=='function'||typeof HOOK.pm28.fetch!=='function')o.push('เพื่อน: ตัวส่งข้อความส่วนตัวหาย');
   if(HOOK.tg9&&typeof HOOK.tg9.info!=='function')o.push('เพื่อน: ตัวดูข้อมูลผู้เล่นหาย');
   if(!window.__TRK||typeof window.__TRK.start!=='function')o.push('เพื่อน: ตัวส่งเสียงนำทางหาย');
   {const n=T3(),st=n&&onl()?n.thaiState():null;if(st&&st.up&&Date.now()-st.upAt>30000){if(st.fr!==1)o.push('เพื่อน: ไม่มีตัวรับเรื่องเพื่อนจากเซิร์ฟเวอร์');if(!SV.ok&&!SV.old&&Date.now()-SV.try>60000)o.push('เพื่อน: ไม่ได้รายชื่อจากเซิร์ฟเวอร์เกิน 1 นาที');if(SV.busy&&Date.now()-SV.try>30000)o.push('เพื่อน: ขอรายชื่อค้าง')}}
   if(Q.err>5)o.push('รอบ 196: ผิดพลาด '+Q.err+' ครั้ง '+Q.last);
   bossChk().forEach(m=>o.push(m));
   const n2=NEWS.find(x=>x&&x.gd==='r196'),p2=NEWS.find(x=>x&&x.gd==='r195');if(!n2)o.push('รอบ 196: ไม่มีข่าว');else if(p2&&n2.id<=p2.id)o.push('รอบ 196: ข่าวรอบ 196 ไม่ได้อยู่หลังข่าวรอบ 195');
   if(!window.__GOPEN||typeof window.__GOPEN.r196!=='function')o.push('รอบ 196: ไม่มีคู่มือละเอียด');
   if(Array.isArray(window.__GDX)&&!window.__GDX.some(x=>x&&x[0]===TT))o.push('รอบ 196: ไม่มีหัวข้อในคู่มือ U');
   if(DAILY_ANN.length>9000)o.push('รอบ 196: ประกาศประจำวันยาวเกินไป');
  }catch(e){o.push('รอบ 196 ตัวตรวจพัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 196 ตัวตรวจพัง '+e.message]}});
 /* ---------- ข่าว คู่มือ ---------- */
 const L=['เพื่อน (เดิมเรียกสหาย) อยู่ในปุ่ม F6 หมวดเพื่อน ขอเป็นเพื่อนแล้วอีกฝ่ายรับ จึงเป็นเพื่อนกัน รายละเอียดอยู่ในข่าวรอบ 318',
  'กด Enter ที่ชื่อเพื่อน ส่งข้อความส่วนตัวได้ แม้เขาออฟไลน์ ข้อความจะรอให้อ่านตอนเข้าเกม ดูข้อมูล ถามว่าอยู่ที่ไหน จดบันทึก และเลิกเป็นเพื่อน',
  'เพื่อนเข้าหรือออกเกม เกมบอกชื่อทันที แม้ปิดแจ้งคนเข้าออกด้วย Shift F2 ไว้ ตอนเข้าเกมบอกว่าเพื่อนคนไหนออนไลน์อยู่ และใครเข้าเกมระหว่างที่ไม่อยู่',
  'หมูป่าเขี้ยวทองคำ บอสประจำป่าหมูป่าชายหมู่บ้านใต้กลับมาแล้ว ถิ่นอยู่ลึกทางใต้ของป่า กด M เลือก ถิ่นหมูป่าเขี้ยวทองคำ แล้วกด Shift N เดินไป',
  'ล้มแล้วได้เขี้ยวหมูป่า หนังสัตว์ โอสถสมานแผล และอาจได้เขี้ยวทองคำ เกิดใหม่ทุก 30 นาที ผู้เล่นทุกคนเห็นเลือดบอสร่วมกัน เมื่อเกมบอกว่าหมูป่าเขี้ยวทองตะกุยดิน ให้หลบออกไป 3 ก้าว'];
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r196=GL}catch(e){}
 const openG=()=>{try{menu('คู่มือ '+TT,LF.map(t=>({t})).concat([{t:'เปิดรายชื่อเพื่อน',fr:1},{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();if(x.fr)return openMain(0);say(x.t,1)}})}catch(e){er('คู่มือรอบ 196',e)}};
 try{(window.__GOPEN=window.__GOPEN||{}).r196=openG}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-30',c:[C_SYS,C_MAP],gd:'r196',h:'เพื่อน (F6 หมวดเพื่อน) และหมูป่าเขี้ยวทองคำกลับมาที่ป่าหมูป่า รอบ 196',b:L.slice()})}catch(e){}
 const put=()=>{try{const G=window.__GDX;if(!Array.isArray(G)||G.some(x=>x&&x[0]===TT))return 0;G.unshift([TT,LF.slice()]);return 1}catch(e){return 0}};put();setTimeout(put,4000);
 try{TIPS.push('กด F6 หมวดเพื่อน ดูว่าเพื่อนคนไหนออนไลน์ ส่องกล้องดูเขาได้ และฝากข้อความถึงเพื่อนที่ออฟไลน์ได้','ป่าหมูป่าชายหมู่บ้านใต้มีบอสหมูป่าเขี้ยวทองคำ ถิ่นอยู่ลึกทางใต้ กด M เลือกถิ่นแล้วกด Shift N เดินไป')}catch(e){}
 /* ---------- ตัวซ่อม (watchdog ทุก 3 วินาที) ---------- */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{
   const n=fixFR();if(n){Q.fix++;fx.push(['fr196','ซ่อมรายชื่อเพื่อนในเซฟ'])}
   Object.keys(KEYS).forEach(k=>{if(KEYS[k]===ACT){delete KEYS[k];fx.push(['fr196k','ถอดปุ่มเก่าของรายชื่อเพื่อน'])}});
   if(typeof A[ACT]!=='function'){A[ACT]=function(){try{openMain(0)}catch(e){er('หมวดเพื่อน',e)}};fx.push(['fr196a','ใส่คำสั่งเปิดรายชื่อเพื่อนคืน'])}
   if(HOOK.setCat&&!HOOK.setCat.has('fr')&&setPut())fx.push(['fr196m','ใส่หมวดเพื่อนในเมนูตั้งค่าคืน']);
   if(!window.__FR196||typeof window.__FR196.is!=='function'||typeof window.__FR196.items!=='function'||typeof window.__FR196.act!=='function'){window.__FR196=API();fx.push(['fr196w','ใส่ตัวเชื่อมระบบเพื่อนคืน'])}
   if(SV.busy&&Date.now()-SV.try>30000){SV.busy=0;SV.ok=0;fx.push(['fr196p','ขอรายชื่อเพื่อนค้าง เริ่มขอใหม่'])}
   const zb=Z.find(z=>z&&z.id==='fb'),B7=window.__BOAR7;
   if(zb&&B7&&Array.isArray(B7.lair)&&B7.lair.length===2&&B7.lair.every(Number.isFinite)){
    if(!Array.isArray(zb.boss)||zb.boss[0]!=='pboar'){zb.boss=['pboar',B7.lair[0],B7.lair[1]];fx.push(['boar196z','ใส่บอสประจำป่าหมูป่าคืน'])}
    if(!MS.some(m=>m&&m.k==='pboar')&&MD.pboar){spawn(zb,'pboar',zb.boss[1],zb.boss[2]);const b=MS[MS.length-1];if(b&&b.k==='pboar'){try{if(S.bd&&S.bd.pboar&&Date.now()-S.bd.pboar<BOSS_MS)b.dead=S.bd.pboar}catch(e){}}fx.push(['boar196b','หมูป่าเขี้ยวทองคำหายไป เติมคืนแล้ว'])}
    if(!W.some(w=>w&&w.z==='fb'&&w.n===LAIR)){W.push({for7:1,z:'fb',n:LAIR,x:zb.boss[1],y:zb.boss[2]});fx.push(['boar196w','ใส่จุดถิ่นหมูป่าเขี้ยวทองคำในเมนู M คืน'])}}
   if(!window.__GOPEN||typeof window.__GOPEN.r196!=='function'){(window.__GOPEN=window.__GOPEN||{}).r196=openG;fx.push(['go196','ใส่คู่มือละเอียดรอบ 196 คืน'])}
   if(put())fx.push(['gd196','ใส่เรื่องรอบ 196 ในคู่มือละเอียดคืน'])}catch(e){er('ตัวซ่อม',e)}});
 /* ---------- ตัวตรวจตอนเริ่ม: ทุกข้อของ CHK + ข้อมูลบอสครบ + ทดลองระบบเพื่อนกับข้อมูลชั่วคราว (สลับ S.fr196 กับ SV ในจังหวะเดียวแล้วคืนทันที ไม่เซฟ) ---------- */
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m));
  try{const d=MD.pboar;if(!d||!(d.hp>0)||!(d.atk>0)||!BOSSES.includes('pboar'))is.push('ป่าหมูป่า: ข้อมูลหมูป่าเขี้ยวทองคำไม่ครบ');
   (BOSS_DROP.pboar||[]).forEach(r=>{if(!r||!I[r.id])is.push('ป่าหมูป่า: ของตกของบอสไม่มีในตารางไอเทม '+(r&&r.id))});
   const M=window.__MAI;if(M&&M.boss&&!M.boss.fb)is.push('ป่าหมูป่า: AI อสูรไม่รู้จักถิ่นบอส');
   const zb=Z.find(z=>z&&z.id==='fb');if(zb&&zb.boss){const x=zb.boss[1],y=zb.boss[2];let s='';try{s=window.__SURF?window.__SURF.at(x,y):''}catch(e){}if(['water','mud','sand','bridge'].includes(s))is.push('ป่าหมูป่า: ถิ่นบอสอยู่บนพื้น '+s);try{if(typeof solidAt==='function'&&solidAt(x,y))is.push('ป่าหมูป่า: ถิ่นบอสทับสิ่งก่อสร้าง')}catch(e){}}
  }catch(e){is.push('รอบ 196 ตัวตรวจบอสพัง '+e.message)}
  try{const keep=S.fr196,k2=Object.assign({},SV);let r=[];
   try{S.fr196={L:[{u:'abcdefgh12',n:'ทดสอบ',a:1,s:0,f:1},{u:'bad id!',n:'x',a:1,s:0},{u:'abcdefgh12',n:'ซ้ำ',a:1,s:0},{u:'zzzzzzzz34',n:'มี\u0007อักษรเสีย',a:'x',s:-1,m:'',f:7}],n:5,o:-3,junk:1};
    const n=fixFR();const f=S.fr196;r=[n>0,f.L.length===2,f.L[0].u==='abcdefgh12'&&f.L[0].f===1,f.L[1].n==='มีอักษรเสีย'&&f.L[1].f===undefined,f.L[1].a>0,f.L[1].s===0,f.L[1].m===undefined,f.n===1,f.o===0,!('junk' in f),f.L.every(okEnt)];
    const c0={abcdefgh12:{n:'ทดสอบ',lv:3}};const t1=line(f.L[0],c0),t2=line(f.L[1],c0),t3=line(f.L[0],null);r.push(t1==='ทดสอบ ออนไลน์'&&t2==='มีอักษรเสีย ออฟไลน์'&&t3==='ทดสอบ');
    SV.i=[{u:'iiiiiiii11',n:'ก'}];SV.o=[{u:'oooooooo22',n:'ข'}];const k=u=>itemsOf({id:u,n:'x'}).map(x=>x.fr).join();
    r.push(k('abcdefgh12')==='cam,where,cut'&&k('iiiiiiii11')==='yes,no'&&k('oooooooo22')==='undo'&&k('qqqqqqqq99')==='ask'&&k('x')==='',isFr('abcdefgh12'),!isFr('zzzzzzzz34'),!isFr('qqqqqqqq99'),clean(clean('  ก  ข'.repeat(9),20),20)===clean('  ก  ข'.repeat(9),20));
    {const ch=take({f:[['nnnnnnnn55','เพื่อนใหม่',5,0,0,1],['zzzzzzzz34','ชื่อใหม่',9,0,0,1],[7],null],i:[['x']],o:'เสีย',b:null,w:undefined,c:0},1);r.push(ch>0&&S.fr196.L.map(e=>e.u+(e.f||0)).sort().join()==='nnnnnnnn551,zzzzzzzz341'&&find('zzzzzzzz34').n==='ชื่อใหม่'&&!SV.i.length&&!SV.o.length&&SV.c===0&&SV.q===1)}
    r.push(Object.keys(WHY).every(w=>{const t=wtx(w,'ก'.repeat(20));return typeof t==='string'&&t.length>3&&t.length<=60&&!/undefined|NaN/.test(t)})&&wtx('ไม่รู้จัก')==='ทำรายการไม่สำเร็จ ลองใหม่');
    {const t=sumTxt(3,['ก','ข','ค','ง'],['จ'],2);r.push(/^มีคำขอเป็นเพื่อน 3 คน/.test(t)&&/ก ข ค และอีก 1 คน/.test(t)&&sumTxt(0,[],[],0)==='')}}
   finally{S.fr196=keep;Object.assign(SV,k2)}
   if(r.some(v=>v!==true))is.push('เพื่อน: ทดลองจัดการรายชื่อผิด '+JSON.stringify(r));
   const J=HOOK.jn196;if(typeof J==='function'){const a=J('on','ทดสอบ',{fr:1}),b=J('off','ทดสอบ',{fr:1,sx:'f'});
    if(a!=='ผู้ฝึกตน ทดสอบ เพื่อน ออนไลน์แล้ว'||b!=='เซียนหญิง ทดสอบ เพื่อน ออฟไลน์แล้ว'||J('on','ทดสอบ',{sx:'f'})!=='เซียนหญิง ทดสอบ ออนไลน์แล้ว'||J('on','ทดสอบ',null)!=='ผู้ฝึกตน ทดสอบ ออนไลน์แล้ว')is.push('เพื่อน: ข้อความแจ้งเข้าออกผิด');
    /* บรรทัดของเพื่อนต้องผ่านตัวเก็บประวัติ ตัวจัดหมวด และรูปแบบที่ตัวตรวจประวัติผู้เล่นรับ เหมือนบรรทัดเดิม */
    [a,b].forEach(t=>{if(!histKeep(t)||JSON.stringify(histCats(t))!=='[6]'||!/^(?:ผู้ฝึกตน|เซียนหญิง) .+ (ออนไลน์แล้ว|ออฟไลน์แล้ว)/.test(t))is.push('เพื่อน: บรรทัดแจ้งเข้าออกของเพื่อนไม่ผ่านตัวเก็บประวัติเดิม '+t)})}
  }catch(e){is.push('รอบ 196 ตัวตรวจลึกพัง '+e.message)}});
 window.__SWF196={chk,bossChk,LF,L};
})()}catch(e){console.error('R196',e);try{bugLog('รอบ 196','ระบบเพื่อนและบอสป่าหมูป่าไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002410]
