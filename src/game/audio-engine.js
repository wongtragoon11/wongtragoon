// ===== audio-engine.js : ระบบเสียงทั้งหมดของโลกผู้ฝึกตน =====
// เนื้อหา: คลังเสียงกลาง ช่องเสียงรวม (Audio Bus) เสียงเท้า ดนตรีจีนโบราณ เสียงเชิงพื้นที่ ลูปบรรยากาศ เสียงอสูร เสียงวิชา เสียงคุยสดและข้อความเสียง เสียงร้าน เสียงชนผนัง และชุดเสียงทุกรอบ
// ส่วน [loader ...] คือตัวโหลดชุดเสียง .bin ตอนเปิดหน้าเว็บ (อยู่ในตัวเริ่มเกม) เสียงของโลกปัจจุบันอยู่ที่ src/modern/systems/audioSystem.js
// กฎเสียงที่ต้องเคารพ: ห้ามหรี่เสียงตอนเปิดเมนู เสียงตามระยะทาง ทุกเสียงเป็นเสียงบันทึกจริงและมีเครดิต
// ไฟล์นี้เป็นชิ้นส่วนของเกม แก้เฉพาะจุดแล้วรัน node build.js เพื่อประกอบเข้า index.html ห้ามลบหรือแก้บรรทัด //#region และ //#endregion เลขลำดับคือลำดับการทำงานจริงในเกม

//#region [game 000040] รอบ 188: สถานะชุดเสียงเสริม (ไฟล์ sfx188*.bin) | EXT188
var EXT188={n:0,packs:0,loaded:0,sets:{},src:{},has:{},by:'',miss:'',t:0};/* รอบ 188: สถานะชุดเสียงเสริม (ไฟล์ sfx188*.bin) *//* รอบ 187: ตัวเช็กบ่อแช่น้ำวิญญาณในโลกใบเล็ก โมดูลโลกใบเล็กใส่ฟังก์ชันให้ safeAt9 เรียก (เก็บในตัวเกม ไม่วางบน window) */
/* รอบ 187 (ผู้บงการย้ำ ห้ามมีเสียงสังเคราะห์ จดไว้ในกฎ): ตัวเฝ้า นับทุกครั้งที่มีโค้ดเรียกตัวสร้างคลื่นเสียง (Oscillator ConstantSource PeriodicWave) ไม่ขวางการทำงาน ตัวตรวจ CHK รอบ 187 ฟ้องถ้าไม่ใช่ศูนย์ */
try{(()=>{const Y=window.__SYN187=window.__SYN187||{osc:0,last:'',t:0,on:0},F=['createOscillator','createConstantSource','createPeriodicWave'];[window.BaseAudioContext,window.AudioContext,window.webkitAudioContext,window.OfflineAudioContext].forEach(C=>{const p=C&&C.prototype;if(!p)return;F.forEach(fn=>{if(!Object.prototype.hasOwnProperty.call(p,fn))return;const o=p[fn];if(typeof o!=='function')return;if(o.__s187){Y.on=1;return}const w=function(){Y.osc++;Y.last=fn;Y.t=Date.now();return o.apply(this,arguments)};w.__s187=1;try{Object.defineProperty(p,fn,{value:w,configurable:true,writable:true,enumerable:false});Y.on=1}catch(e){}})})})()}catch(e){}

//#endregion [game 000040]

//#region [game 000110] รอบที่ 69: เสียงแตกและกระตุกบนคอมปกติด้วย สาเหตุหลัก: ตัวเล่นเสียงของเบราว์เซอร์ใช้บ… | window.__ABUF= window.__ABUFK= window.__ACOPT= window.__
/* รอบที่ 69: เสียงแตกและกระตุกบนคอมปกติด้วย สาเหตุหลัก: ตัวเล่นเสียงของเบราว์เซอร์ใช้บัฟเฟอร์เล็กสุด (ราว 10 มิลลิวินาที) ถ้าเครื่องทำงานอื่นพร้อมกัน (โปรแกรมอ่านหน้าจออ่านออกเสียง เปิดหลายแท็บ) เติมเสียงไม่ทัน เสียงจะแตกและสะดุด
   แก้: ขอบัฟเฟอร์ตามจำนวนวินาทีจริงทุกเครื่อง (ระบุชนิด playback บางเบราว์เซอร์ได้แค่ 23 มิลลิวินาที) ปกติ 0.05 วินาที โหมดลื่น 0.1 วินาที ผู้เล่นเลือกเองได้ใน Shift L ถึง 0.2 วินาที
   เบราว์เซอร์ที่ไม่รับตัวเลข สร้างแบบไม่มีตัวเลือกแทน (window.__MKAC) */
window.__ABUF={n:.05,l:.1,x:.2};
window.__ABUFK=()=>{let k='';try{k=localStorage.getItem('ipo_abuf')||''}catch(e){}if(k==='n'||k==='l'||k==='x')return k;return window.__PERF&&window.__PERF.low?'l':'n'};
window.__ACOPT=()=>({latencyHint:window.__ABUF[window.__ABUFK()]||.05});
window.__MKAC=()=>{const C=window.AudioContext||window.webkitAudioContext;let c=null;try{c=new C(window.__ACOPT())}catch(e){c=null}if(!c){try{c=new C({latencyHint:window.__PERF&&window.__PERF.low?'playback':'balanced'})}catch(e){c=null}}if(!c)c=new C();window.__ACNOW=c;return c};

//#endregion [game 000110]

//#region [game 000200] เสียงปี๊บสังเคราะห์เดิมเอาออกแล้ว ระบบเสียงจริง (PATCH 13) กำหนดตัวเล่นให้ภายหลัง: ห… | beep
function beep(){}/* เสียงปี๊บสังเคราะห์เดิมเอาออกแล้ว ระบบเสียงจริง (PATCH 13) กำหนดตัวเล่นให้ภายหลัง: หันตัว = ลมวูบ เมนู = เกราะไม้เคาะเบา */

//#endregion [game 000200]

//#region [game 000430] SOUND ENGINE + AUTOWALK + GATHER | ambOn,walk,lastStep,lastInputT ac later voiceUntil,lastB
/* ===== SOUND ENGINE + AUTOWALK + GATHER ===== */
let ambOn=true,walk=false,lastStep=S.step,lastInputT=0;/* lastInputT = เวลาที่ผู้เล่นกดปุ่มหรือแตะล่าสุด ระบบออนไลน์ใช้แยกเครื่องที่กำลังเล่นจริงออกจากเครื่องที่ตั้งทิ้งไว้ */
const ac=()=>{AC=AC||window.__MKAC();if(AC.state==='suspended')AC.resume();return AC};
const later=(f,ms)=>setTimeout(()=>{try{f()}catch(e){}},ms);
let voiceUntil=0,lastBump=0;const lastT={};
const VD={rab:.3,boar:.5,snake:.8,wolf:2,bear:1,king:1.6,bird:.6,cricket:.4,cicada:1.5,owl:1},MI={step:130,hit:150,cast:150,hurt:300,pick:200,bump:250};
function voice(d){const n=Date.now();if(n<voiceUntil)return false;voiceUntil=n+d*1000+500;return true}
function sfx(){}/* ตัวเล่นเสียงจริงกำหนดในส่วน PATCH 13 (sfxPlayer เสียงของเจ้า และ sfxWorld เสียงผู้คนรอบตัว) */
const panOf=m=>Math.max(-1,Math.min(1,((m.x-S.x)*-DY[S.f]+(m.y-S.y)*DX[S.f])/8));

//#endregion [game 000430]

//#region [game 000730] รอบ 206: โลกปัจจุบันเล่นเสียงประจำจุดเอง (เสียงใหม่ทั้งหมด) | Object.assign(VD) setInterval()
Object.assign(VD,{npc_chief:1.2,npc_smith:1,npc_herb:.9,npc_tailor:.6,npc_exch:.6});
setInterval(()=>{const z=zoneAt(S.x,S.y);if(!z||!ambOn||z.mw)return;/* รอบ 206: โลกปัจจุบันเล่นเสียงประจำจุดเอง (เสียงใหม่ทั้งหมด) */W.forEach(w=>{if(!w.npc||w.z!==z.id)return;const d=dist(S,w);if(d<=39&&Math.random()<(d<10?.25:.1))sfx('npc_'+w.npc,panOf(w),Math.max(.15,1-d/39))})},1500);

//#endregion [game 000730]

//#region [game 000870] รอบ 222 ส่วนที่ 10: เสียงประกาศที่นานๆ ครั้งจะใช้ รอถอดรหัสไฟล์ได้นานถึง 2 วินาที (s… | snd18 annSnd
function snd18(k,g,at){try{if(HOOK.snd18)return HOOK.snd18(k,g,at)}catch(e){}return false}
function annSnd(k,g,n){try{const E=HOOK.eng2;if(E&&E.c()&&!E.buf(k)){E.want(k);if((n|0)<5)setTimeout(()=>{try{annSnd(k,g,(n|0)+1)}catch(e){}},400);return true}return snd18(k,g)}catch(e){return false}}/* รอบ 222 ส่วนที่ 10: เสียงประกาศที่นานๆ ครั้งจะใช้ รอถอดรหัสไฟล์ได้นานถึง 2 วินาที (snd18 รอครั้งเดียว 0.45 วินาที) */

//#endregion [game 000870]

//#region [game 001200] PATCH 13 AUDIO (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) คลังเสียงกลาง + ระบบเสียงจากไฟล์จริงผ่าน…
/* ===== PATCH 13 AUDIO (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) คลังเสียงกลาง + ระบบเสียงจากไฟล์จริงผ่าน new Audio() ===== */
/* SYSTEM LOCK: โครงสร้างเสียงชุดนี้ล็อกถาวร (ความยาวตามธรรมชาติของเหตุการณ์, 4 แชนแนล, ducking, จำกัดเสียงซ้อน, เปลี่ยนโทนเล็กน้อย, หน้าที่เสียงแยกชัดเจน) */
{
 /* ---------- 1) คลังเสียงกลาง (AUDIO GLOBAL POOL) เก็บครบทุกลิงก์ที่ได้รับ ฝังติดกับโค้ดนี้ ---------- */

 /* ---------- 1-3) ชุดเสียงใหม่ทั้งหมดจาก audio_links.txt (ลบคลังเสียงเก่า myinstants / Google / Pixabay / sounds/ ออกหมดแล้ว) 1 หน้าที่ = 1 เสียงหลัก ลิงก์ที่เหลือเป็นเสียงสำรอง (alt) ในหมวดเดียวกัน ---------- */
 const ROLE={
 chatin:{bus:'ui',mode:'short',cap:2.5,vol:0.7,duck:1,urls:[]},wearh:{bus:'ui',mode:'short',cap:1.5,vol:0.8,urls:[]},/* chatin = มีข้อความแชทเข้า wearh = สวมเกราะเหล็ก หยก เกล็ด หรือศิลา */
 button:{bus:'ui',mode:'short',cap:1.5,vol:0.8,urls:["https://cdn.jsdelivr.net/gh/MozillaReality/hubs-sample-assets@master/audios/click.mp3", "https://actions.google.com/sounds/v1/foley/wood_block_hit.ogg", "https://actions.google.com/sounds/v1/foley/light_wood_tap.ogg", "https://actions.google.com/sounds/v1/tools/ratchet_click.ogg"]},
 slotset:{bus:'ui',mode:'short',cap:1.5,vol:0.8,urls:["https://cdn.jsdelivr.net/gh/photonstorm/phaser3-examples@master/public/assets/audio/SoundEffects/squit.mp3"]},
 open:{bus:'ui',mode:'short',cap:1.8,vol:0.8,urls:["https://actions.google.com/sounds/v1/foley/backpack_zip_open.ogg", "https://actions.google.com/sounds/v1/foley/zipper_fast.ogg"]},
 close:{bus:'ui',mode:'short',cap:1.5,vol:0.8,urls:["https://actions.google.com/sounds/v1/foley/backpack_zip_close.ogg"]},
 bump:{bus:'ui',mode:'short',cap:1,vol:0.5,urls:["https://actions.google.com/sounds/v1/impacts/heavy_wood_drop.ogg"]},
 pick:{bus:'ui',mode:'short',cap:2,vol:0.8,urls:["https://actions.google.com/sounds/v1/foley/metal_clink_pocket.ogg", "https://actions.google.com/sounds/v1/foley/coins_handling.ogg", "https://actions.google.com/sounds/v1/impacts/pickaxe_hit_rock.ogg", "https://actions.google.com/sounds/v1/tools/hand_saw_cutting_wood.ogg"]},
 buy:{bus:'ui',mode:'short',cap:2,vol:0.8,urls:["https://actions.google.com/sounds/v1/foley/coin_drop.ogg"]},
 sell:{bus:'ui',mode:'short',cap:2,vol:0.8,urls:["https://actions.google.com/sounds/v1/foley/coins_drop_multiple.ogg"]},
 coinpour:{bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:["https://actions.google.com/sounds/v1/foley/coins_pouring.ogg"]},
 notify:{bus:'ui',mode:'short',cap:2.5,vol:0.7,urls:["https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_long.ogg"]},
 chat:{bus:'ui',mode:'short',cap:2.5,vol:1,urls:[]},chatm:{bus:'ui',mode:'short',cap:2.5,vol:1,urls:[]},chatp:{bus:'ui',mode:'short',cap:2.5,vol:1,urls:[]},chatt:{bus:'ui',mode:'short',cap:2.5,vol:1,urls:[]},chatinm:{bus:'ui',mode:'short',cap:2.5,vol:1,duck:1,urls:[]},chatinp:{bus:'ui',mode:'short',cap:2.5,vol:1,duck:1,urls:[]},/* รอบ 95: เสียงแชทแยกช่อง ไม่ซ้ำกัน ส่ง: chat โลก / chatm แผนที่ / chatp ส่วนตัว รับ: chatin โลก / chatinm แผนที่ / chatinp ส่วนตัว */
 login:{bus:'ui',mode:'short',cap:3,vol:0.8,urls:["https://actions.google.com/sounds/v1/cartoon/clang_and_wobble_high.ogg"]},
 register:{bus:'ui',mode:'short',cap:3,vol:0.8,urls:["https://actions.google.com/sounds/v1/cartoon/siren_whistle.ogg"]},
 online:{bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:["https://actions.google.com/sounds/v1/alarms/beep_short_double.ogg"]},plon:{bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:[]},ploff:{bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:[]},
 offline:{bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:["https://actions.google.com/sounds/v1/cartoon/slide_whistle_down.ogg"]},
 logout:{bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:["https://actions.google.com/sounds/v1/doors/deadbolt_lock.ogg"]},
 purge:{bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:["https://actions.google.com/sounds/v1/science_fiction/whoosh_electronic_pass.ogg"]},
 drop:{bus:'ui',mode:'short',cap:2,vol:0.8,urls:["https://actions.google.com/sounds/v1/foley/broom_sweeping.ogg"]},
 page:{bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:["https://actions.google.com/sounds/v1/foley/book_page_turn.ogg"]},
 scroll:{bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:["https://actions.google.com/sounds/v1/foley/paper_rustle_heavy.ogg"]},
 learn:{bus:'ui',mode:'short',cap:3,vol:0.8,urls:[]},
 rare:{bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:["https://cdn.jsdelivr.net/gh/photonstorm/phaser3-examples@master/public/assets/audio/SoundEffects/p-ping.mp3"]},
 gavel:{bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:["https://actions.google.com/sounds/v1/foley/gavel_banging.ogg"]},
 potion:{bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:["https://actions.google.com/sounds/v1/human_voices/drinking_water.ogg"]},
 equip:{bus:'ui',mode:'short',cap:2,vol:0.8,urls:[]},
 unequip:{bus:'ui',mode:'short',cap:2,vol:0.8,urls:["https://actions.google.com/sounds/v1/foley/metal_scrape.ogg"]},
 wear:{bus:'ui',mode:'short',cap:2,vol:0.8,urls:["https://actions.google.com/sounds/v1/foley/metal_armor_clink.ogg"]},
 absorb:{bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:["https://actions.google.com/sounds/v1/science_fiction/sci_fi_chirp_up.ogg"]},
 shielddown:{bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:["https://actions.google.com/sounds/v1/science_fiction/power_down_electronic.ogg"]},
 brkfail:{bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:["https://actions.google.com/sounds/v1/cartoon/concussive_hit_guitar_boing.ogg"]},
 sigh:{bus:'ui',mode:'short',cap:3,vol:0.8,urls:["https://actions.google.com/sounds/v1/human_voices/man_sigh.ogg"]},
 horn:{bus:'ui',mode:'short',cap:4,vol:0.8,duck:1,urls:["https://actions.google.com/sounds/v1/alarms/bugle_tune.ogg"]},
 toggle:{bus:'ui',mode:'short',cap:1.2,vol:0.8,urls:["https://actions.google.com/sounds/v1/tools/mechanical_switch_flip.ogg"]},
 situp:{bus:'ui',mode:'short',cap:2,vol:0.8,urls:["https://actions.google.com/sounds/v1/foley/cloth_flapping.ogg"]},
 door:{bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:[]},
 doorclose:{bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:["https://actions.google.com/sounds/v1/doors/deadbolt_lock.ogg"]},
 pageflip:{bus:'ui',mode:'short',cap:2,vol:0.8,urls:["https://actions.google.com/sounds/v1/foley/book_page_turn.ogg"]},
 bookclose:{bus:'ui',mode:'short',cap:2,vol:0.8,urls:["https://actions.google.com/sounds/v1/foley/book_page_turn.ogg"]},
 harvest:{bus:'ui',mode:'short',cap:2,vol:0.8,urls:["https://actions.google.com/sounds/v1/tools/hand_saw_cutting_wood.ogg"]},
 brew:{bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:["https://actions.google.com/sounds/v1/water/water_bubble_plop.ogg"]},
 knlib:{bus:'ui',mode:'long',vol:0.9,urls:[]},/* knlib = ใช้ฟังเสียงในคลังเสียง (เมนูผู้พัฒนา) */
 climbup:{bus:'sfx',mode:'short',cap:1.5,vol:0.8,urls:[]},climbdn:{bus:'sfx',mode:'short',cap:1.5,vol:0.8,urls:[]},/* ปีนขึ้นและปีนลงเขา (เสียงชุดที่ฝังในไฟล์) */
 pcloth:{bus:'sfx',mode:'short',cap:1.5,vol:0.7,urls:[]},/* ผู้เล่นอื่นยืนอยู่ใกล้ เสียงเสื้อผ้าขยับตามทิศ */
 summit:{bus:'sfx',mode:'long',vol:0.9,duck:1,urls:[]},/* ปีนถึงยอดเขา (เครื่องดนตรีจีน) */
 medstart:{bus:'sfx',mode:'long',vol:0.9,urls:[]},/* เริ่มนั่งสมาธิ ระฆังเบาๆ (เครื่องดนตรีจีน) */
 bagopen:{bus:'ui',mode:'short',cap:1.5,vol:0.85,urls:[]},bagclose:{bus:'ui',mode:'short',cap:1.5,vol:0.85,urls:[]},bagmove:{bus:'ui',mode:'short',cap:.8,vol:0.6,urls:[]},/* เสียงกระเป๋า เปิด ปิด เลื่อนดูของ */
 craft:{bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:["https://actions.google.com/sounds/v1/tools/hammer_on_anvil.ogg"]},
 fishget:{bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:["https://actions.google.com/sounds/v1/water/water_bubble_plop.ogg"]},
 rod:{bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:[]},
 tankput:{bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:["https://actions.google.com/sounds/v1/water/water_pouring_into_container.ogg"]},
 teleport:{bus:'ui',mode:'short',cap:3,vol:0.8,urls:["https://cdn.jsdelivr.net/gh/MozillaReality/hubs-sample-assets@master/audios/teleport-loop.mp3"]},
 land:{bus:'ui',mode:'short',cap:1.5,vol:0.7,urls:["https://actions.google.com/sounds/v1/foley/jump_land_hard_surface.ogg"]},
 steps:{bus:'sfx',mode:'short',cap:0.45,vol:0.6,urls:["https://actions.google.com/sounds/v1/footsteps/dirt_running.ogg"]},
 steps_v:{bus:'sfx',mode:'short',cap:0.45,vol:0.6,urls:["https://actions.google.com/sounds/v1/footsteps/dirt_running.ogg"]},
 steps_f:{bus:'sfx',mode:'short',cap:0.45,vol:0.6,urls:["https://actions.google.com/sounds/v1/footsteps/leaves_running.ogg"]},
 steps_b:{bus:'sfx',mode:'short',cap:0.45,vol:0.6,urls:["https://actions.google.com/sounds/v1/footsteps/mud_running.ogg"]},
 steps_w:{bus:'sfx',mode:'short',cap:0.45,vol:0.6,urls:["https://actions.google.com/sounds/v1/footsteps/gravel_walking.ogg"]},
 steps_m:{bus:'sfx',mode:'short',cap:0.45,vol:0.6,urls:["https://cdn.jsdelivr.net/gh/MozillaReality/hubs-sample-assets@master/audios/footstep_snow.mp3"]},
 steps_c:{bus:'sfx',mode:'short',cap:0.45,vol:0.6,urls:["https://actions.google.com/sounds/v1/footsteps/stone_heel_clicks.ogg"]},
 steps_k:{bus:'sfx',mode:'short',cap:0.45,vol:0.6,urls:["https://actions.google.com/sounds/v1/footsteps/footsteps_on_stone_slow.ogg"]},
 steps_in:{bus:'sfx',mode:'short',cap:0.45,vol:0.6,urls:["https://actions.google.com/sounds/v1/footsteps/wood_heavy.ogg"]},
 swoosh:{bus:'sfx',mode:'short',cap:1.8,vol:0.9,urls:["https://actions.google.com/sounds/v1/weapons/fast_sword_swish.ogg", "https://cdn.jsdelivr.net/gh/photonstorm/phaser3-examples@master/public/assets/audio/SoundEffects/sword.mp3", "https://actions.google.com/sounds/v1/weapons/stick_swing.ogg"]},
 punch:{bus:'sfx',mode:'short',cap:1.5,vol:0.9,urls:["https://actions.google.com/sounds/v1/impacts/flesh_impact_punch.ogg", "https://actions.google.com/sounds/v1/impacts/body_thud_impact.ogg"]},
 clash:{bus:'sfx',mode:'short',cap:2.2,vol:0.85,urls:["https://actions.google.com/sounds/v1/weapons/sword_hit_high_ring.ogg", "https://actions.google.com/sounds/v1/impacts/metal_hit_high.ogg", "https://actions.google.com/sounds/v1/impacts/stab_knife_into_wood.ogg"]},
 hurt:{bus:'sfx',mode:'short',cap:1.8,vol:0.9,urls:["https://actions.google.com/sounds/v1/human_voices/man_grunt_pain.ogg"]},
 hurt2:{bus:'sfx',mode:'short',cap:2.2,vol:0.9,urls:["https://actions.google.com/sounds/v1/human_voices/human_groan_pain.ogg"]},
 whoosh:{bus:'sfx',mode:'short',cap:2.5,vol:0.8,urls:["https://actions.google.com/sounds/v1/weapons/whoosh_medium.ogg", "https://actions.google.com/sounds/v1/weapons/fast_air_flutter.ogg"]},
 fly:{bus:'sfx',mode:'short',cap:3,vol:0.8,urls:[]},
 die:{bus:'sfx',mode:'long',vol:0.9,duck:1,urls:["https://actions.google.com/sounds/v1/human_voices/scream_male_pain.ogg"]},
 revive:{bus:'sfx',mode:'long',vol:0.9,duck:1,urls:["https://actions.google.com/sounds/v1/human_voices/man_sigh.ogg"]},
 levelup:{bus:'sfx',mode:'long',vol:0.9,duck:1,urls:[]},
 qi:{bus:'sfx',mode:'long',vol:0.45,urls:["https://actions.google.com/sounds/v1/science_fiction/power_core_charge.ogg"]},
 mdie:{bus:'sfx',mode:'short',cap:2.5,vol:0.9,urls:["https://actions.google.com/sounds/v1/animals/monster_screech_die.ogg", "https://actions.google.com/sounds/v1/impacts/body_fall_dirt.ogg"]},
 bosskill:{bus:'sfx',mode:'long',vol:0.9,duck:1,urls:["https://cdn.jsdelivr.net/gh/photonstorm/phaser3-examples@master/public/assets/audio/SoundEffects/explosion.mp3"]},
 bossSpawn:{bus:'sfx',mode:'long',vol:0.9,duck:1,urls:[]},
 bossnear:{bus:'sfx',mode:'long',vol:0.8,urls:["https://actions.google.com/sounds/v1/weather/thunder_rumble_deep.ogg"]},
 arena:{bus:'sfx',mode:'long',vol:0.9,duck:1,urls:[]},
 gong:{bus:'sfx',mode:'long',vol:0.9,duck:1,alt:["arena"],urls:[]},
 heartbeat:{bus:'sfx',mode:'long',vol:0.7,urls:["https://actions.google.com/sounds/v1/human_voices/heartbeat_fast.ogg"]},
 sectenter:{bus:'sfx',mode:'long',vol:0.9,duck:1,urls:[]},
 spell:{bus:'sfx',mode:'long',vol:0.8,urls:["https://cdn.jsdelivr.net/gh/photonstorm/phaser3-examples@master/public/assets/audio/SoundEffects/blaster.mp3", "https://actions.google.com/sounds/v1/science_fiction/laser_beam_charge.ogg"]},
 fire:{bus:'sfx',mode:'long',vol:0.9,urls:["https://actions.google.com/sounds/v1/fire/campfire_crackle.ogg"]},
 thunder:{bus:'sfx',mode:'long',vol:0.9,duck:1,urls:["https://actions.google.com/sounds/v1/weather/rolling_thunder_distant.ogg"]},
 ice:{bus:'sfx',mode:'long',vol:0.9,urls:["https://actions.google.com/sounds/v1/impacts/glass_break_ice.ogg", "https://actions.google.com/sounds/v1/impacts/ice_crack_frost.ogg"]},
 earth:{bus:'sfx',mode:'long',vol:0.9,urls:["https://actions.google.com/sounds/v1/impacts/debris_collapse.ogg"]},
 heal:{bus:'sfx',mode:'long',vol:0.7,urls:["https://actions.google.com/sounds/v1/water/water_drip_single.ogg"]},
 buff:{bus:'sfx',mode:'long',vol:0.7,urls:["https://actions.google.com/sounds/v1/science_fiction/hum_loop_low.ogg"]},
 explosion:{bus:'sfx',mode:'long',vol:0.9,duck:1,urls:["https://actions.google.com/sounds/v1/impacts/large_cave_in_collapse.ogg"]},
 sk_fist:{bus:'sfx',mode:'short',cap:2.0,vol:0.9,urls:["https://actions.google.com/sounds/v1/impacts/flesh_impact_punch.ogg"]},
 sk_finger:{bus:'sfx',mode:'short',cap:2.0,vol:0.9,urls:["https://actions.google.com/sounds/v1/science_fiction/energy_blast_fast.ogg", "https://cdn.jsdelivr.net/gh/photonstorm/phaser3-examples@master/public/assets/audio/SoundEffects/blaster.mp3"]},
 sk_sword:{bus:'sfx',mode:'short',cap:2.0,vol:0.9,urls:["https://actions.google.com/sounds/v1/weapons/fast_sword_swish.ogg"]},
 sk_shield:{bus:'sfx',mode:'short',cap:2.0,vol:0.9,urls:["https://actions.google.com/sounds/v1/science_fiction/hum_loop_low.ogg"]},
 sk_flysword:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/weapons/air_missile_whoosh.ogg"]},
 sk_firetal:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/fire/fire_flare_up.ogg", "https://actions.google.com/sounds/v1/fire/campfire_crackle.ogg"]},
 sk_trap:{bus:'sfx',mode:'short',cap:2.0,vol:0.9,urls:["https://actions.google.com/sounds/v1/weapons/whip_crack.ogg", "https://actions.google.com/sounds/v1/impacts/glass_break_ice.ogg", "https://actions.google.com/sounds/v1/impacts/ice_crack_frost.ogg"]},
 sk_wshield:{bus:'sfx',mode:'short',cap:2.0,vol:0.9,urls:["https://actions.google.com/sounds/v1/water/small_waterfall_flow.ogg"]},
 sk_qpalm:{bus:'sfx',mode:'short',cap:2.0,vol:0.9,urls:["https://actions.google.com/sounds/v1/impacts/face_punch.ogg"]},
 sk_windslash:{bus:'sfx',mode:'short',cap:2.0,vol:0.9,urls:["https://actions.google.com/sounds/v1/science_fiction/sonic_pulse_blast.ogg"]},
 sk_heal1:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/water/water_drip_single.ogg"]},
 sk_qbarrier:{bus:'sfx',mode:'short',cap:2.0,vol:0.9,urls:["https://actions.google.com/sounds/v1/science_fiction/laser_beam_charge.ogg"]},
 sk_thpalm:{bus:'sfx',mode:'short',cap:2.0,vol:0.9,urls:["https://actions.google.com/sounds/v1/weather/lightning_strike_close.ogg"]},
 sk_rockfall:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/impacts/rock_fragment_impact.ogg", "https://actions.google.com/sounds/v1/impacts/debris_collapse.ogg"]},
 sk_heal2:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/cartoon/bell_ding_high.ogg"]},
 sk_swordrain1:{bus:'sfx',mode:'short',cap:2.0,vol:0.9,urls:[]},
 sk_diamond:{bus:'sfx',mode:'short',cap:2.0,vol:0.9,urls:["https://actions.google.com/sounds/v1/impacts/hard_plastic_clang.ogg"]},
 sk_groupheal:{bus:'sfx',mode:'long',vol:0.85,urls:[]},
 sk_firestorm:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/fire/flame_burst_explosion.ogg", "https://actions.google.com/sounds/v1/fire/torch_whoosh.ogg"]},
 sk_heal3:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/ambiences/wind_chimes_bamboo.ogg"]},
 sk_thunderfall:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/weather/rolling_thunder_distant.ogg"]},
 sk_swordstorm:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/weapons/distant_explosion.ogg", "https://actions.google.com/sounds/v1/impacts/large_cave_in_collapse.ogg"]},
 sk_heal4:{bus:'sfx',mode:'long',vol:0.85,urls:[]},
 sk_sw_wave:{bus:'sfx',mode:'short',cap:2.0,vol:0.9,urls:["https://actions.google.com/sounds/v1/weather/wind_gust_strong.ogg"]},
 sk_sw_thrust:{bus:'sfx',mode:'short',cap:2.0,vol:0.9,urls:["https://actions.google.com/sounds/v1/impacts/dumpster_door_bang.ogg"]},
 sk_heal_s:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/water/wading_in_water.ogg"]},
 sk_mist:{bus:'sfx',mode:'short',cap:2.0,vol:0.9,urls:["https://actions.google.com/sounds/v1/foley/sizzling_pan.ogg"]},
 sk_iron_body:{bus:'sfx',mode:'short',cap:2.0,vol:0.9,urls:["https://actions.google.com/sounds/v1/impacts/heavy_metal_drop.ogg"]},
 sk_vajra:{bus:'sfx',mode:'short',cap:2.0,vol:0.9,urls:["https://actions.google.com/sounds/v1/impacts/body_thud_impact.ogg"]},
 m_rab:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/animals/mouse_squeak.ogg", "https://actions.google.com/sounds/v1/animals/small_animal_rustle.ogg"]},
 m_fox:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/animals/fox_call_night.ogg", "https://actions.google.com/sounds/v1/animals/dog_growl_low.ogg"]},
 m_boar:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/animals/hog_grunting.ogg", "https://actions.google.com/sounds/v1/animals/wild_boar_grunt.ogg"]},
 m_pboar:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/animals/pig_grunt_snort.ogg"]},
 m_snake:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/animals/rattlesnake_rattle_hiss.ogg", "https://actions.google.com/sounds/v1/animals/snake_hiss.ogg", "https://actions.google.com/sounds/v1/animals/snake_slither_leaves.ogg"]},
 m_bsnake:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/animals/alligator_hiss_growl.ogg"]},
 m_wolf:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/animals/coyote_howl.ogg", "https://actions.google.com/sounds/v1/animals/wolf_bark_crying.ogg"]},
 m_bear:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/animals/bear_growl_deep.ogg", "https://actions.google.com/sounds/v1/animals/tiger_growl.ogg"]},
 m_king:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/animals/large_beast_roar.ogg"]},
 m_leo:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/animals/cougar_roar_scream.ogg"]},
 m_ape:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/animals/gorilla_grunt_roar.ogg"]},
 m_phx:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/animals/eagle_scream_high.ogg", "https://actions.google.com/sounds/v1/animals/bird_wings_flutter.ogg"]},
 m_lion:{bus:'sfx',mode:'long',vol:0.85,urls:["https://actions.google.com/sounds/v1/animals/lion_roar_loud.ogg"]},
 n_chief:{bus:'sfx',mode:'long',vol:0.7,urls:["https://actions.google.com/sounds/v1/ambiences/wind_chimes_bamboo.ogg"]},
 n_elder:{bus:'sfx',mode:'long',vol:0.7,urls:[]},
 n_smith:{bus:'sfx',mode:'long',vol:0.7,urls:[]},
 n_herb:{bus:'sfx',mode:'long',vol:0.7,urls:["https://actions.google.com/sounds/v1/foley/pestle_and_mortar.ogg"]},
 n_armor:{bus:'sfx',mode:'long',vol:0.7,urls:["https://actions.google.com/sounds/v1/impacts/metal_hit_high.ogg"]},
 n_tailor:{bus:'sfx',mode:'long',vol:0.7,urls:["https://actions.google.com/sounds/v1/foley/scissors_cutting.ogg"]},
 n_exch:{bus:'sfx',mode:'long',vol:0.7,urls:["https://cdn.jsdelivr.net/gh/photonstorm/phaser3-examples@master/public/assets/audio/SoundEffects/key.wav"]},
 n_auction:{bus:'sfx',mode:'long',vol:0.7,urls:["https://actions.google.com/sounds/v1/foley/gavel_banging.ogg"]},
 n_fisher:{bus:'sfx',mode:'long',vol:0.7,urls:["https://actions.google.com/sounds/v1/tools/fishing_reel.ogg"]},
 n_tank:{bus:'sfx',mode:'long',vol:0.7,urls:["https://actions.google.com/sounds/v1/water/water_pouring_into_container.ogg"]},
 n_arena:{bus:'sfx',mode:'long',vol:0.7,urls:[]},
 n_guide:{bus:'sfx',mode:'long',vol:0.7,urls:["https://actions.google.com/sounds/v1/foley/book_page_turn.ogg"]},
 n_healer:{bus:'sfx',mode:'long',vol:0.7,urls:["https://actions.google.com/sounds/v1/human_voices/man_sigh.ogg"]},
 n_warp:{bus:'sfx',mode:'long',vol:0.7,urls:["https://cdn.jsdelivr.net/gh/MozillaReality/hubs-sample-assets@master/audios/teleport-loop.mp3"]},
 n_gen:{bus:'sfx',mode:'long',vol:0.7,urls:["https://actions.google.com/sounds/v1/foley/metal_clink_pocket.ogg"]},
 n_mwgv:{bus:'sfx',mode:'long',vol:0.6,urls:[]},/* รอบ 206: ประตูมิติสู่โลกปัจจุบันในหมู่บ้านลำธารใส ดังเป็นระยะ (ไฟล์ใหม่ r_mwgate_2) */
 n_talman:{bus:'sfx',mode:'long',vol:0.7,urls:["https://actions.google.com/sounds/v1/foley/paper_rustle_heavy.ogg"]},
 n_tsword:{bus:'sfx',mode:'long',vol:0.7,urls:[]},
 n_tdef:{bus:'sfx',mode:'long',vol:0.7,urls:["https://actions.google.com/sounds/v1/science_fiction/hum_loop_low.ogg"]},
 n_tgroup:{bus:'sfx',mode:'long',vol:0.7,urls:["https://actions.google.com/sounds/v1/science_fiction/sonic_pulse_blast.ogg"]},
 amb_v:{bus:'amb',mode:'long',vol:0.6,loop:1,urls:["https://actions.google.com/sounds/v1/ambiences/outdoor_farm_ambience.ogg", "https://actions.google.com/sounds/v1/water/stream_water_rush_heavy.ogg"]},
 amb_f:{bus:'amb',mode:'long',vol:0.6,loop:1,urls:["https://actions.google.com/sounds/v1/ambiences/morning_birds_forest.ogg"]},
 amb_b:{bus:'amb',mode:'long',vol:0.6,loop:1,urls:["https://actions.google.com/sounds/v1/weather/wind_through_trees.ogg", "https://actions.google.com/sounds/v1/animals/cicadas_buzzing.ogg"]},
 amb_w:{bus:'amb',mode:'long',vol:0.6,loop:1,urls:["https://actions.google.com/sounds/v1/ambiences/windy_desert_canyon.ogg"]},
 amb_m:{bus:'amb',mode:'long',vol:0.6,loop:1,urls:["https://actions.google.com/sounds/v1/ambiences/eerie_forest_night.ogg"]},
 amb_c:{bus:'amb',mode:'long',vol:0.6,loop:1,urls:["https://actions.google.com/sounds/v1/ambiences/market_crowd_chatter.ogg"]},
 amb_k1:{bus:'amb',mode:'long',vol:0.6,loop:1,urls:["https://actions.google.com/sounds/v1/ambiences/mountain_peak_wind.ogg"]},
 amb_k2:{bus:'amb',mode:'long',vol:0.6,loop:1,urls:["https://actions.google.com/sounds/v1/ambiences/jungle_river_ambience.ogg"]},
 amb_k3:{bus:'amb',mode:'long',vol:0.6,loop:1,urls:["https://actions.google.com/sounds/v1/ambiences/temple_courtyard_calm.ogg"]},
 amb_in:{bus:'amb',mode:'long',vol:0.6,loop:1,urls:["https://actions.google.com/sounds/v1/ambiences/restaurant_indoor_murmur.ogg"]},
 bird:{bus:'amb',mode:'long',vol:0.6,urls:["https://actions.google.com/sounds/v1/animals/forest_bird_chirp_deep.ogg"]},
 owl:{bus:'amb',mode:'long',vol:0.6,urls:[]},
 cricket:{bus:'amb',mode:'long',vol:0.6,urls:[]},
 cicada:{bus:'amb',mode:'long',vol:0.6,urls:["https://actions.google.com/sounds/v1/animals/cicadas_buzzing.ogg"]},
 wind:{bus:'amb',mode:'long',vol:0.6,urls:["https://actions.google.com/sounds/v1/weather/wind_whistling_cold.ogg"]},
 windh:{bus:'amb',mode:'long',vol:0.6,urls:["https://actions.google.com/sounds/v1/weather/mountain_wind_cold_whistle.ogg"]},
 water:{bus:'amb',mode:'long',vol:0.6,urls:[]},
 frog:{bus:'amb',mode:'long',vol:0.6,urls:[]},
 bat:{bus:'amb',mode:'long',vol:0.6,urls:["https://actions.google.com/sounds/v1/animals/bat_wings_flapping.ogg"]},
 rain:{bus:'amb',mode:'long',vol:0.5,urls:[]},
 };
 const GB='https://actions.google.com/sounds/v1/';
 const OGG=!!(document.createElement('audio').canPlayType('audio/ogg; codecs="vorbis"'));
/* ===== PATCH 30 เสียงชุดในโฟลเดอร์ sounds (ไฟล์ ogg พร้อม mp3 สำรองสำหรับเครื่องที่เล่น ogg ไม่ได้ เช่น iPhone รุ่นเก่า) =====
   start สร้างบัญชีใหม่ เริ่มเส้นทางเซียน (join และ leave เลิกใช้ในรอบ 95 เสียงเข้าเกมและออกเกมฝังในไฟล์เกมแล้ว)
   lose  ตาย   win ปราบบอส   leaderboard_achievement ได้ใจยุทธ์/ปลดล็อกตำราลับ   starting เริ่มนั่งสมาธิ
   ค่า vol ปรับตามความดังจริงของแต่ละไฟล์ (วัดเป็น LUFS) ให้ทุกไฟล์ดังใกล้กัน ถ้าไฟล์หายหรือโหลดไม่ได้ ระบบใช้เสียงสำรองเดิมเอง */
const SLOC=n=>'sounds/sounds/'+n+(OGG?'.ogg':'.mp3');/* รอบ 190: ไฟล์ชุดนี้อยู่ในโฟลเดอร์ sounds/sounds บนเว็บ เดิมชี้ sounds/ จึงหาไม่เจอ (HTTP 404) */
const SNDN=['start','starting','win','lose','leaderboard_achievement'];/* รอบ 95: join และ leave ไม่ใช้แล้ว เสียงเข้าเกมและออกเกมฝังอยู่ในไฟล์เกม */
const SNDSEEN={};
const localSndFail=u=>{try{
 if(!/^sounds\//.test(u)||SNDSEEN[u])return;SNDSEEN[u]=1;
 const m='โหลดไฟล์เสียง '+u+' ไม่ได้ ตรวจว่าโฟลเดอร์ sounds อยู่ข้างไฟล์ index.html บนเว็บและอัปโหลดครบ';
 try{(window.__ERRS=window.__ERRS||[]).push(new Date().toTimeString().slice(0,8)+' '+m)}catch(x){}
 if(isGM())say('[ผู้พัฒนา] '+m,1)
}catch(e){}};
/* ตรวจครั้งเดียวหลังเข้าเกม (เฉพาะผู้พัฒนา) ว่าไฟล์เสียงใหม่ครบและเซิร์ฟเวอร์ส่งเป็นไฟล์เสียงจริง */
const sndCheck=async force=>{try{
 if(!force&&!isGM())return;
 const bad=[];let html=0,netErr=0;
 for(const n of SNDN){const u=SLOC(n);
  try{const r=await fetch(u,{method:'HEAD',cache:'no-store'});const ct=(r.headers.get('content-type')||'').toLowerCase();
   if(!r.ok)bad.push(u+' (HTTP '+r.status+')');else if(/text\/html/.test(ct)){bad.push(u+' (ได้หน้าเว็บแทนไฟล์เสียง)');html=1}}
  catch(e){bad.push(u+' (เข้าถึงไม่ได้)');netErr=1}}
 if(!bad.length)return say('[ผู้พัฒนา] ตรวจโฟลเดอร์ sounds แล้ว ไฟล์เสียงใหม่ครบทั้ง '+SNDN.length+' ไฟล์ พร้อมใช้งาน',1);
 say('[ผู้พัฒนา] ไฟล์เสียงใหม่มีปัญหา '+bad.length+' ไฟล์: '+bad.slice(0,3).join(', ')+(bad.length>3?' และอื่นๆ':'')+'. '+(html?'เซิร์ฟเวอร์ส่งหน้าเว็บกลับมาแทนไฟล์เสียง ตรวจการตั้ง rewrite ของเว็บ. ':'')+(netErr?'ถ้าเปิดเกมจากไฟล์ในเครื่องโดยตรงจะตรวจไม่ได้ ให้เปิดผ่านเว็บ. ':'')+'โฟลเดอร์ sounds ต้องอยู่ข้างไฟล์ index.html และเปิดลิงก์ '+SLOC('start')+' ในเบราว์เซอร์ได้',1);
}catch(e){}};
setTimeout(()=>{try{if(window.__AUDIO)window.__AUDIO.sndCheck=sndCheck}catch(e){}},0);
setTimeout(()=>{sndCheck()},9000);
{const LOC=SLOC;
 const setR=(r,n,v)=>{if(ROLE[r]){ROLE[r].urls=[LOC(n)];ROLE[r].vol=v}};
 setR('register','start',.26);
 setR('bosskill','win',.73);
 setR('die','lose',.89);
 ROLE.achv={bus:'sfx',mode:'long',vol:.32,duck:1,alt:['levelup'],urls:[LOC('leaderboard_achievement')]};
 ROLE.starting={bus:'sfx',mode:'long',vol:.84,urls:[LOC('starting')]}}
 ROLE.eat={bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:[]};ROLE.sip={bus:'ui',mode:'short',cap:2.5,vol:0.8,urls:[]};/* รอบที่ 5: กินของกินและดื่มน้ำค้าง */
 const VER={button:['cartoon/wood_plank_flicks.ogg','cartoon/pop.ogg'],open:['doors/wood_door_open.ogg'],bump:['cartoon/clang_and_wobble.ogg'],notify:['alarms/beep_short.ogg'],clash:['impacts/metal_crash.ogg','cartoon/metal_twang.ogg'],hurt:['human_voices/man_grunt_pain.ogg'],spell:['science_fiction/sci_fi_vortex.ogg','science_fiction/alien_beam.ogg','cartoon/magic_chime.ogg'],heal:['water/water_lapping_wind.ogg'],thunder:['weather/thunder_crack.ogg','weather/distant_thunder.ogg'],ice:['weather/strong_wind.ogg'],earth:['impacts/crash.ogg'],explosion:['weapons/big_explosion_cut_off.ogg'],gong:['alarms/dinner_bell_triangle.ogg'],cricket:['animals/cicada_chirp.ogg'],water:['water/small_stream_flowing.ogg'],rain:['weather/rain_heavy_loud.ogg','weather/light_rain.ogg'],town:['ambiences/coffee_shop.ogg']};
 const VFM=[[/^(button|slotset|toggle|chat|page|scroll|close|drop|sell|buy|coinpour|pick|equip|unequip|wear|rare|learn|absorb|potion|craft|gavel|login|register|logout|online|offline|purge|situp|land|sigh)$/,'button'],[/^(notify)$/,'notify'],[/^(open|door)$/,'open'],[/^bump$/,'bump'],[/^(clash|swoosh|punch|whoosh|fly|sk_fist|sk_sword|sk_qpalm|sk_vajra|sk_sw_thrust|sk_trap|sk_swordrain1|equip)$/,'clash'],[/^hurt/,'hurt'],[/^(spell|sk_finger|sk_flysword|sk_qbarrier|sk_windslash|sk_sw_wave|teleport|n_warp|qi|buff|sk_shield|sk_diamond|sk_iron_body|sk_wshield|n_tdef|n_tgroup)$/,'spell'],[/^(heal|sk_heal|sk_groupheal|revive|n_healer)/,'heal'],[/^(thunder|sk_thunderfall|sk_thpalm|levelup|bossnear)$/,'thunder'],[/^(ice)$/,'ice'],[/^(earth|sk_rockfall)$/,'earth'],[/^(explosion|bosskill|sk_swordstorm|sk_firestorm|sk_firetal|fire|sk_mist|mdie)$/,'explosion'],[/^(gong|arena|n_arena|n_elder|sectenter|bossSpawn|horn)$/,'gong'],[/^(cricket|cicada|bat)$/,'cricket'],[/^(water|n_fisher|n_tank|sk_heal_s|fishget|rod|tankput|frog)$/,'water'],[/^rain$/,'rain'],[/^amb_(c|in)$/,'town'],[/^amb_(v|k2)$/,'water']];
 const vfFor=r=>{const m=VFM.find(x=>x[0].test(r));return m?(VER[m[1]]||[]).map(f=>GB+f):[]};
 const DEAD=new Map();
 Object.keys(ROLE).forEach(r=>{const R=ROLE[r];let U=R.urls.slice();vfFor(r).forEach(u=>{if(!U.includes(u))U.push(u)});if(!OGG)U=U.filter(u=>!/\.ogg(\?|$)/i.test(u));R.urls=U;R.vars=U.map(u=>({u,d:2}))});
/* PATCH 30: เสียงตาย/ปราบบอสใช้ไฟล์ใหม่ไฟล์เดียว (กันสุ่มไปเล่นเสียงสำรองของเดิมปนกัน) ถ้าไฟล์โหลดไม่ได้ ระบบใช้เสียงสังเคราะห์สำรองเอง */
['bosskill','die'].forEach(r=>{const R=ROLE[r];if(R&&R.urls.length>1){R.urls=R.urls.slice(0,1);R.vars=R.vars.slice(0,1)}});

 /* ---------- 4) ตรวจไฟล์ทีละลิงก์ (จำกัดพร้อมกัน) เก็บไฟล์ที่โหลดได้สูงสุด 3 ไฟล์ต่อหน้าที่ไว้สุ่มใช้ ---------- */
 const PROBE=new Map();let busyN=0;const WAITQ=[];
 const slot=()=>new Promise(res=>{if(busyN<8){busyN++;res()}else WAITQ.push(res)}),free=()=>{const n=WAITQ.shift();if(n)n();else busyN--};
 const BADK='ipo_snd_bad';let BAD={};try{localStorage.removeItem(BADK)}catch(e){}
 {const n0=Date.now();Object.keys(BAD).forEach(u=>{if(n0-BAD[u]>86400000)delete BAD[u]})}
 let badT=null;const markBad=u=>{BAD[u]=Date.now();if(!badT)badT=setTimeout(()=>{badT=null;try{localStorage.setItem(BADK,JSON.stringify(BAD))}catch(e){}},3000)};
 const probe=u=>{if(PROBE.has(u))return PROBE.get(u);if(BAD[u])return Promise.resolve(0);const pr=slot().then(()=>new Promise(res=>{let done=0,a=null,t=null;const f=ok=>{if(done)return;done=1;clearTimeout(t);try{if(!ok&&a){a.removeAttribute('src');a.load()}}catch(e){}if(!ok)markBad(u);free();res(ok?(isFinite(a.duration)?a.duration:0):0)};try{a=new Audio();a.preload='metadata';a.addEventListener('loadedmetadata',()=>f(isFinite(a.duration)&&a.duration>.05));a.addEventListener('error',()=>f(0));t=setTimeout(()=>f(0),7000);a.src=u}catch(e){f(0)}}));PROBE.set(u,pr);return pr};
 const resolved={};
 const resolveRole=async r=>{resolved[r]=1};
 const ORDER=['steps','button','swoosh','clash','hurt','spell','explosion','levelup','pick','buy','open','bump','whoosh','roar','howl','gong','die','bird','water','wind','cricket','owl','rustle','critter','town','fire','thunder','ice','earth','heal','buff','punch','potion','notify','bossSpawn','revive','qi','rain','festival'];
 const EARLY=['steps','steps_v','steps_f','steps_b','steps_w','steps_m','steps_c','steps_k','steps_in','button','open','close','bump','pick','buy','swoosh','clash','hurt','hurt2','die','levelup','whoosh','sk_fist','sk_finger','sk_sword','amb_v'];EARLY.forEach(r=>{if(ROLE[r]){ROLE[r].busy=1;resolveRole(r)}});const lazyRole=r=>{if(ROLE[r]&&!resolved[r]&&!ROLE[r].busy){ROLE[r].busy=1;resolveRole(r)}};
 /* ---------- 5) เครื่องเล่น: 4 แชนแนล, เพดานความดัง, ducking, จำกัดเสียงซ้อน 3, เปลี่ยนโทน ±5% ---------- */
 const BUS={ui:{cap:1},sfx:{cap:.9},amb:{cap:.35},bgm:{cap:.3}};
 const LIVE=new Set(),LAST={};let duckUntil=0,duckCur=1,tick=null,ux=0,medCur=1;/* medCur = ความดังเสียงรอบตัว 1 = ปกติ ค่อยๆ ลดถึง 0 ตอนนั่งสมาธิ */
 const clamp=v=>Math.max(0,Math.min(1,v));
 const vol=e=>{const now=Date.now();let m=1;if(e.fade){m=clamp(1-(now-e.fade.t)/e.fade.ms)}else if(e.fin){m=clamp((now-e.t0)/e.fin)}return clamp(e.base*(e.hb||1)*BUS[e.bus].cap*((e.bus==='amb'||e.bus==='bgm')?duckCur*(e.bus==='amb'?medCur:1):1)*m)};
 const drop=e=>{if(!LIVE.has(e))return;LIVE.delete(e);try{e.a.pause();e.a.removeAttribute('src');e.a.load()}catch(x){}};
 const fadeOut=(e,ms)=>{if(!e.fade)e.fade={t:Date.now(),ms:ms||300}};
 const ticker=()=>{const now=Date.now();const dTgt=now<duckUntil?.6:1;duckCur+=(dTgt-duckCur)*.3;const mT=S.med?0:1;medCur+=(mT-medCur)*(mT<medCur?.035:.05);if(Math.abs(mT-medCur)<.003)medCur=mT;/* นั่งสมาธิ: เสียงรอบตัวจางหายนุ่มๆ ราว 4 วินาที ลุกขึ้นค่อยๆ กลับมาราว 3 วินาที *//* กฎเหล็กหมวด 2: เปิดเมนู กระเป๋า หรือหน้าต่างใดๆ ไม่หรี่ดนตรีและบรรยากาศ หรี่ชั่วครู่ (เหลือ 60%) เฉพาะเหตุการณ์ใหญ่ที่ตั้ง duck เช่น เลื่อนขั้น ตาย ปราบบอส แชทเข้า */LIVE.forEach(e=>{try{const R=ROLE[e.role];if(e.fade&&now-e.fade.t>=e.fade.ms){drop(e);return}if(!e.fade&&R.mode==='short'&&e.a.currentTime>R.cap)fadeOut(e,250);e.a.volume=vol(e)}catch(x){drop(e)}});if(!LIVE.size&&now>=duckUntil&&Math.abs(duckCur-1)<.01&&medCur===(S.med?0:1)){clearInterval(tick);tick=null}};
 const wake=()=>{if(!tick)tick=setInterval(ticker,50)};
 const live=r=>[...LIVE].filter(e=>e.role===r&&!e.fade);
 const pickVar=r=>{let rr=r,R=ROLE[r];if(!R.vars.length&&R.alt){for(const x of R.alt){if(ROLE[x].vars.length){rr=x;R=ROLE[x];break}}}if(!R.vars.length)return null;let v=R.bus==='ui'?R.vars[0]:R.vars[Math.floor(Math.random()*R.vars.length)];if(R.bus!=='ui'&&R.vars.length>1&&LAST[rr]===v.u){/*PATCH14*/v=R.vars[(R.vars.indexOf(v)+1)%R.vars.length]}LAST[rr]=v.u;return{r:rr,v}};
 const dead=u=>(DEAD.get(u)||0)>Date.now();
 const cands=r=>{const R=ROLE[r];let L=R.vars.filter(v=>!dead(v.u));if(!L.length&&R.alt)R.alt.forEach(x=>{if(ROLE[x])L=L.concat(ROLE[x].vars.filter(v=>!dead(v.u)))});return L};
 const SYN={n:0,last:''};
 const noSnd=role=>{SYN.n++;SYN.last=String(role)};/* เสียงสังเคราะห์สำรองเดิมเอาออกแล้ว ถ้ามีเหตุการณ์ที่หาเสียงจริงไม่ได้ นับไว้ให้ตัวตรวจ CHK รายงาน ไม่เล่นเสียงปลอมแทน */
  /* ===== PATCH 31 เสียงสั้นเล่นทันทีด้วย Web Audio =====
     เดิมทุกครั้งที่กดปุ่ม เกมสร้างตัวเล่นเสียงใหม่แล้วโหลดไฟล์ใหม่ พอกดรัวคำขอโหลดต่อคิวกัน เสียงเลยมาช้าแล้วดังรวดเดียวหลายที
     ตอนนี้ไฟล์เสียงสั้นถูกโหลดและถอดรหัสเก็บไว้ในหน่วยความจำครั้งเดียว ครั้งถัดไปเล่นได้ทันทีไม่ต้องรอเครือข่าย
     ครั้งแรกที่ยังไม่พร้อม ใช้ตัวเล่นเดิมไปก่อน และโหลดเก็บไว้เบื้องหลัง ถ้าไฟล์โหลดแบบนี้ไม่ได้ (เช่นเว็บต้นทางไม่อนุญาต) ก็ใช้ตัวเล่นเดิมต่อ
     เสียงยาวและเสียงวนซ้ำ (เพลง เสียงบรรยากาศ) ใช้ตัวเล่นเดิมเหมือนเดิม */
  const WAB=new Map();let WAMEM=0,GST=false;const WACT=window.__WACT={n:0,drop:0,max:0};/* รอบที่ 68: นับเสียงสั้นที่ดังอยู่ โหมดลื่นจำกัดไม่เกิน 14 เสียงพร้อมกัน (ยกเว้นเสียงเท้าและเสียงเมนู) */
  const getAC=()=>{AC=AC||window.__MKAC();return AC};
  const waCtx=()=>{try{return AC&&AC.state==='running'?AC:null}catch(e){return null}};
  /* ===== ช่องเสียงรวม (Audio Bus) แบบ Wwise และ FMOD (คำสั่งผู้บงการ 31 ตุลาคม 2569 รอบที่ 5 กฎหมวด 9.5) =====
     ทุกเสียงวิ่งเข้าช่องของตัวเองก่อนออกลำโพง ความดังหลักของแต่ละช่อง (BUSG):
      amb บรรยากาศ 0.7 / skill ทักษะและการต่อสู้ของเจ้า 0.6 / mon สัตว์อสูร 0.35 (ตัดย่านให้อยู่ 300 ถึง 3000 เฮิรตซ์ อยู่กลางหู ไม่แหลมบนหัว)
      foot เสียงเท้าเจ้า 0.85 / pl ผู้เล่นอื่น 0.6 / world ผู้คนและชีวิตในเมือง 0.6 / ui เมนูและของ 0.8 / bgm ดนตรี 1 (ระดับดนตรีปรับด้วย Shift+Page Up/Down)
     ทุกช่องรวมที่ master แล้วผ่านตัวคุมยอดเสียง (limiter) กันเสียงแตกเวลาหลายเสียงดังพร้อมกัน
     ห้องก้อง (Freeverb: หวีกรองป้อนกลับ 8 ชุดต่อด้วยตัวกรองผ่านทั้งหมด 4 ชุด) สะท้อนเสียงจริงที่เข้ามา ไม่มีเสียงสร้างขึ้นเอง แบบเดียวกับ RoomVerb ของ Wwise
      แต่ละช่องส่งเสียงเข้าห้องก้องตามสัดส่วน ความก้องเปลี่ยนตามสถานที่ (ส่วน ENVRV) หมู่บ้านและทุ่งโล่งไม่ก้อง ป่าไผ่ก้องนิดๆ หุบเขาก้องไกล เมืองหลวงพื้นหินก้อง ในอาคารห้องเล็ก */
  /* รอบที่ 7: เสียงบรรยากาศ (amb) เสียงสัตว์อสูร (mon) และเสียงอาวุธ เอฟเฟกต์ ของใช้ (skill) ดังขึ้นราว 1.4 ถึง 1.6 เท่าของเดิม (เดิม amb 0.7 skill 0.6 mon 0.35)
     BUSB = ค่าฐาน ส่วน BUSG = ค่าที่ใช้จริง = ค่าฐาน x (S.sfxLv / 5) ผู้เล่นปรับระดับ sfxLv 0 ถึง 10 ได้ด้วย Shift+Home (ดังขึ้น) Shift+End (เบาลง) ค่าเริ่ม 5 = ค่าฐาน 10 = สองเท่า
     ปรับเฉพาะช่อง amb skill mon ui pl world ไม่แตะเสียงเท้า (ต้องใช้นำทาง) และดนตรี (มีปุ่มของตัวเอง) ตัวตรวจช่องเสียงเทียบกับ BUSG จึงต้องเปลี่ยนค่า BUSG ทุกครั้งที่ปรับ */
  const BUSB={amb:.95,skill:2,mon:.9,foot:.85,pl:1.3,world:1.15,ui:1,bgm:1};/* รอบ 99: ผู้บงการสั่งเสียงเอฟเฟกต์ดังขึ้นอีก วิชาและอาวุธ (skill) 1.6 เป็น 2 อสูร .75 เป็น .9 ผู้เล่นอื่น 1.1 เป็น 1.3 โลก .95 เป็น 1.15 ยอดเสียงรวมยังผ่านตัวจำกัดความดังเดิม ไม่แตก *//* รอบ 97: เสียงเอฟเฟกต์วิชา อสูร ผู้เล่นอื่น และโลก ดังขึ้นราว 20% *//* ค่าฐานปรับให้ดังขึ้นตามที่ผู้เล่นสั่ง: skill 1.35 mon .6 pl .95 world .8 ui 1 (เดิม .9 .55 .6 .6 .85) ส่วน amb กับ foot ใช้ค่าล่าสุดเดิม */
  const BUSG=Object.assign({},BUSB);
  const SFXK=['amb','skill','mon','ui','pl','world'];
  const BUSRV={amb:.45,skill:1,mon:.8,foot:.7,pl:.8,world:.7,ui:.2,bgm:0};
  const MIX={c:null,master:null,lim:null,bus:{},rv:null,n:0,err:0,env:'none'};
  const sfxLvOk=()=>Number.isInteger(S.sfxLv)&&S.sfxLv>=0&&S.sfxLv<=10;
  const sfxApply=()=>{const f=(sfxLvOk()?S.sfxLv:5)/5;SFXK.forEach(k=>{BUSG[k]=Math.round(BUSB[k]*f*1000)/1000});
   try{const c=AC;if(c&&MIX.c===c&&MIX.bus)SFXK.forEach(k=>{const b=MIX.bus[k];if(b&&b.g){try{b.g.gain.cancelScheduledValues(c.currentTime)}catch(e){}b.g.gain.value=BUSG[k]}})}catch(e){}};
  const sfxSay=()=>{const v=sfxLvOk()?S.sfxLv:5;say('เสียงรอบข้าง คือ บรรยากาศ สัตว์ อาวุธ เอฟเฟกต์ และของใช้ '+v+' จาก 10'+(v===0?' ปิดเสียงรอบข้างทั้งหมด ยกเว้นเสียงเท้าและดนตรี กด Shift Home เพื่อเปิดคืน':v===5?' ระดับมาตรฐาน':''),1);try{if(v>0)sfx('pickq')}catch(e){}};
  A.sfxUp=function(){S.sfxLv=Math.min(10,(sfxLvOk()?S.sfxLv:5)+1);sfxApply();sfxSay();save()};
  A.sfxDn=function(){S.sfxLv=Math.max(0,(sfxLvOk()?S.sfxLv:5)-1);sfxApply();sfxSay();save()};
  Object.assign(KEYS,{'S+Home':'sfxUp','S+End':'sfxDn'});
  sfxApply();
  CHK.push(()=>{const o=[];if(!sfxLvOk())o.push('เสียงรอบข้าง: ระดับเสียงผิดปกติ');return o});
  (window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(!sfxLvOk()){S.sfxLv=5;sfxApply();fx.push(['sfxlv','ระดับเสียงรอบข้างผิดปกติ ตั้งกลับเป็น 5'])}});
  const FVC=[1557,1617,1491,1422,1277,1356,1188,1116],FVA=[556,441,341,225],RVL=[];window.__RVL=RVL;/* RVL = ห้องก้องทุกชุดที่สร้าง ให้ตัวตรวจเบื้องหลังเช็กว่าวงป้อนกลับไม่เสี่ยงหอน */
  const rvMake=c=>{if(window.__PERF&&window.__PERF.low){const inp=c.createGain(),out=c.createGain();inp.gain.value=0;out.gain.value=0;const R={in:inp,out,set:()=>{},flush:()=>{},kill:()=>{},combs:[],lite:1};RVL.push(R);return R}/* รอบที่ 68: โหมดลื่น ไม่ทำห้องก้อง */
   const sr=44100,inp=c.createGain(),out=c.createGain(),pre=c.createDelay(.2),mix=c.createGain();inp.gain.value=.015;pre.delayTime.value=.012;mix.gain.value=1;inp.connect(pre);
   const combs=FVC.map(n=>{const d=c.createDelay(.1),lp=c.createBiquadFilter(),fb=c.createGain();d.delayTime.value=n/sr;lp.type='lowpass';lp.frequency.value=6000;lp.Q.value=-3.0103;fb.gain.value=.84;/* Q ของ lowpass ใน Web Audio เป็นเดซิเบล -3.01 = Butterworth ไม่มียอดเรโซแนนซ์ อัตราขยายวงป้อนกลับต่ำกว่า 1 เสมอ ไม่หอนค้าง */
    pre.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);d.connect(mix);return{d,lp,fb}});
   let node=mix;FVA.forEach(n=>{const sum=c.createGain(),d=c.createDelay(.05),fb=c.createGain(),neg=c.createGain(),o=c.createGain();d.delayTime.value=n/sr;fb.gain.value=.5;neg.gain.value=-1;
    node.connect(sum);sum.connect(d);d.connect(fb);fb.connect(sum);d.connect(o);node.connect(neg);neg.connect(o);node=o});
   node.connect(out);out.gain.value=0;let last=null;
   const set=(p,tc)=>{const T=c.currentTime,k=tc||.6;last=p||null;if(!p){out.gain.setTargetAtTime(0,T,k);return}
    combs.forEach(x=>{x.fb.gain.setTargetAtTime(Math.min(.95,Math.max(0,p.room*.28+.7)),T,k);x.lp.frequency.setTargetAtTime(1500+(1-p.damp)*9000,T,k)});out.gain.setTargetAtTime(p.wet*3,T,k)};
   /* ล้างห้องก้อง: ตัดวงป้อนกลับและเสียงออกทันที แล้วคืนค่าเดิมใน 0.5 วินาที (ใช้ตอนตัวเฝ้าระดับเสียงพบเสียงดังค้าง) */
   const flush=()=>{const T=c.currentTime;combs.forEach(x=>{x.fb.gain.cancelScheduledValues(T);x.fb.gain.setValueAtTime(0,T);x.lp.Q.value=-3.0103});out.gain.cancelScheduledValues(T);out.gain.setValueAtTime(0,T);const p=last;setTimeout(()=>{try{if(p)set(p,.3)}catch(e){}},500)};
   const kill=()=>{try{const T=c.currentTime;out.gain.cancelScheduledValues(T);out.gain.value=0;inp.gain.value=0;pre.disconnect();combs.forEach(x=>{try{x.fb.disconnect()}catch(e){}})}catch(e){}R.lite=1};/* รอบที่ 68: เปิดโหมดลื่นระหว่างเล่น ตัดห้องก้องออกทันที */
   const R={in:inp,out,set:(p,tc)=>{if(R.lite)return;set(p,tc)},flush:()=>{if(R.lite)return;flush()},kill,combs};RVL.push(R);return R};
  /* รอบ 223 (ผู้บงการสั่ง 12 ธ.ค. 2569 เข้าไปในรถแล้วเงียบ): ช่องเสียงของโลกข้างนอกผ่านตัวกรองห้องโดยสาร ตัดเสียงแหลมด้วยตัวกรองผ่านต่ำแบบไม่มียอด และลดความดัง
     ไม่ได้นั่งในรถ = ความถี่ตัดเท่าครึ่งหนึ่งของอัตราสุ่ม (ตัวกรองผ่านตรงทุกความถี่ตามมาตรฐาน Web Audio) ความดัง 1 เท่าเสียงเดิมทุกอย่าง เสียงของรถตัวเอง (ช่อง skill) และเสียงพูดไม่ผ่านตัวกรอง */
 const CABK={amb:1,pl:1,world:1,foot:1,mon:1},CAB={on:0,lp:0,g:1,n:0,err:0};
 const mixInit=c=>{if(MIX.c===c&&MIX.master)return MIX;try{
    const lim=c.createDynamicsCompressor();lim.threshold.value=-6;lim.knee.value=3;lim.ratio.value=18;lim.attack.value=.001;lim.release.value=.18;
    const master=c.createGain();master.gain.value=1;master.connect(lim);const sc=c.createWaveShaper(),cv=new Float32Array(2049);for(let i=0;i<2049;i++){const x=i/1024-1,a=Math.abs(x);cv[i]=a<=.8?x:Math.sign(x)*(.8+.2*Math.tanh((a-.8)/.2))}sc.curve=cv;sc.oversample='none';/* รอบที่ 69: ไม่ oversample ทุกเครื่อง (กินเครื่องทุกช่วงเสียง ได้ผลเฉพาะตอนเสียงเกินเต็มสเกลซึ่งแทบไม่เกิด) */lim.connect(sc);sc.connect(c.destination);/* ตัวกันเสียงแตกชั้นสุดท้าย ยอดเสียงที่เกินถูกโค้งลงนุ่มๆ ไม่ตัดแข็ง */
    const an=c.createAnalyser();an.fftSize=2048;master.connect(an);MIX.an=an;/* ตัวเฝ้าระดับเสียงรวม (ก่อนตัวจำกัดความดัง) */
    const rv=rvMake(c);rv.out.connect(master);
    const bus={};Object.keys(BUSG).forEach(k=>{const g=c.createGain();g.gain.value=BUSG[k];let o=g;
     if(k==='mon'){const hp=c.createBiquadFilter(),lp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=300;hp.Q.value=-3.0103;lp.type='lowpass';lp.frequency.value=3000;lp.Q.value=-3.0103;g.connect(hp);hp.connect(lp);o=lp;bus[k]={g,hp,lp}}else bus[k]={g};
     if(CABK[k]){const cf=c.createBiquadFilter(),cg=c.createGain();cf.type='lowpass';cf.Q.value=-3.0103;cf.frequency.value=CAB.on&&CAB.lp>0?CAB.lp:c.sampleRate/2;cg.gain.value=CAB.on?CAB.g:1;o.connect(cf);cf.connect(cg);o=cg;bus[k].cf=cf;bus[k].cg=cg}/* รอบ 223: ตัวกรองห้องโดยสาร */
     o.connect(master);if(BUSRV[k]>0){const sd=c.createGain();sd.gain.value=BUSRV[k];o.connect(sd);sd.connect(rv.in);bus[k].sd=sd}});
    MIX.c=c;MIX.master=master;MIX.lim=lim;MIX.bus=bus;MIX.rv=rv;MIX.n++;MIX.env='';}catch(e){MIX.err++}return MIX};
  const busIn=(c,name)=>{const M=mixInit(c);const b=M.bus[name]||M.bus.skill;return b?b.g:c.destination};
  /* รอบ 223: ระบบรถเรียกตอนขึ้นลงรถและเปิดปิดกระจก on = นั่งในรถ lp = ความถี่ตัด (0 = ไม่ตัด) g = ความดังของเสียงข้างนอก tc = เวลาเปลี่ยน (วินาที) */
  HOOK.cabin=(on,lp,g,tc)=>{try{CAB.on=on?1:0;CAB.lp=on&&lp>0?Math.max(200,Math.min(20000,+lp||20000)):0;CAB.g=on?Math.max(0,Math.min(1,Number.isFinite(+g)?+g:1)):1;CAB.n++;const c=MIX.c;if(!c||!MIX.bus)return true;const t=c.currentTime,k2=Math.max(.02,+tc||.25);
    Object.keys(CABK).forEach(k=>{const b=MIX.bus[k];if(!b||!b.cf)return;const f=CAB.lp>0?CAB.lp:c.sampleRate/2;try{b.cf.frequency.cancelScheduledValues(t);b.cg.gain.cancelScheduledValues(t)}catch(e){}if(CAB.lp>0)b.cf.frequency.setTargetAtTime(f,t,k2);else b.cf.frequency.setValueAtTime(f,t+k2*3);b.cg.gain.setTargetAtTime(CAB.g,t,k2)});return true}catch(e){CAB.err++;return false}};
  HOOK.cabinState=()=>({on:CAB.on,lp:CAB.lp,g:CAB.g,n:CAB.n,err:CAB.err});
/* ปุ่ม Home เพิ่ม / End ลด เสียงรอบข้าง (บรรยากาศ สัตว์ อาวุธ เอฟเฟกต์) ใช้ระบบระดับ 0 ถึง 10 ตัวเดียวกับ Shift+Home / Shift+End ของไฟล์ล่าสุด */
let SVT=0;addEventListener('keydown',e=>{if(window.__INLOG(e))return;if((e.code!=='Home'&&e.code!=='End')||e.shiftKey||e.ctrlKey||e.metaKey||e.altKey)return;const tg=e.target;if(tg&&(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||tg.isContentEditable))return;const f=A[e.code==='Home'?'sfxUp':'sfxDn'];if(typeof f!=='function')return;e.preventDefault();e.stopPropagation();const n=Date.now();if(e.repeat&&n-SVT<120)return;SVT=n;f()},true);
  const mixBusOf=(role,R)=>/^m_/.test(role)?'mon':/^(n_|npc)/.test(role)?'world':/^steps/.test(role)?'foot':R.bus==='amb'?'amb':R.bus==='bgm'?'bgm':R.bus==='ui'?'ui':'skill';

  const waLoad=u=>{
   let r=WAB.get(u);if(r)return r.p;
   r={s:'load',b:null};
   r.p=(async()=>{try{
    const c=getAC(),res=await fetch(u);if(!res.ok)throw 0;
    const ab=await res.arrayBuffer();if(ab.byteLength>2500000)throw 0;
    const b=await new Promise((ok,no)=>{const p=c.decodeAudioData(ab,ok,no);if(p&&p.catch)p.catch(no)});
    const sz=b.length*b.numberOfChannels*4;if(b.duration>25||WAMEM+sz>80000000)throw 0;
    WAMEM+=sz;r.b=b;r.s='ok'
   }catch(e){r.s='no'}return r})();
   WAB.set(u,r);return r.p};
  const waWarm=u=>{if(GST&&!WAB.has(u))waLoad(u)};
  const waResume=()=>{GST=true;try{const c=getAC();if(c.state!=='running'&&c.resume){const p=c.resume();if(p&&p.catch)p.catch(()=>{})}}catch(e){}};
  ['pointerdown','touchend','keydown','click'].forEach(ev=>addEventListener(ev,waResume,{passive:true,capture:true}));
  try{if(navigator.userActivation&&navigator.userActivation.hasBeenActive)waResume()}catch(e){}
  /* ตัวห่อให้หน้าตาเหมือน Audio เดิม เพื่อให้โค้ดตัวคุมความดัง ตัดเสียง และ fade ทำงานต่อได้โดยไม่ต้องแก้ */
  const mkWA=(c,buf,off,sp,bn)=>{/* sp = ตำแหน่งเสียง {pan ซ้ายขวา, lp ตัดเสียงแหลม, panTo panT = เสียงเคลื่อนไปทางซ้ายขวาภายในเวลาที่กำหนด} */
   const o={_wa:1,_g:null,_s:null,_t0:0,_started:false,_stopped:false,_vol:1,_rate:1,_L:{},loop:false,preload:'auto',
    get volume(){return this._vol},
    set volume(v){this._vol=v;if(this._g){try{this._g.gain.setTargetAtTime(v,c.currentTime,.012)}catch(x){try{this._g.gain.value=v}catch(y){}}}},
    get currentTime(){return this._started?Math.max(0,(c.currentTime-this._t0)*this._rate):0},
    get playbackRate(){return this._rate},set playbackRate(v){this._rate=v>0?v:1},
    get src(){return this._u||''},set src(v){this._u=v},
    addEventListener(n,f){this._L[n]=f},removeAttribute(){},load(){},
    play(){
     if(this._stopped||this._started)return Promise.resolve();
     {const lw=window.__PERF&&window.__PERF.low,cap=lw?14:64,b0=bn||'skill';if(WACT.n>=cap&&b0!=='foot'&&b0!=='ui'){WACT.drop++;this._stopped=true;const f=this._L.ended;if(f)setTimeout(()=>{try{f()}catch(x){}},0);return Promise.resolve()}}
     const s=c.createBufferSource(),g=c.createGain();WACT.n++;if(WACT.n>WACT.max)WACT.max=WACT.n;let cnt1=1;const dec=()=>{if(cnt1){cnt1=0;WACT.n=Math.max(0,WACT.n-1)}};this._dec=dec;
     s.buffer=buf;s.playbackRate.value=this._rate;g.gain.value=this._vol;
     s.connect(g);let nd=g;const ex=[];if(sp){if(sp.lp>0){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=sp.lp;nd.connect(f);nd=f;ex.push(f)}if((sp.pan||sp.panTo!=null)&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,sp.pan||0));if(sp.panTo!=null){const T=c.currentTime;p.pan.setValueAtTime(p.pan.value,T);p.pan.linearRampToValueAtTime(Math.max(-1,Math.min(1,sp.panTo)),T+(sp.panT||.3))}nd.connect(p);nd=p;ex.push(p)}}nd.connect(busIn(c,bn||'skill'));
     this._s=s;this._g=g;this._ex=ex;this._t0=c.currentTime;this._started=true;
     s.onended=()=>{dec();try{g.disconnect();ex.forEach(n=>n.disconnect())}catch(x){}const f=this._L.ended;if(f)f()};
     s.start(0,Math.max(0,Math.min(off||0,buf.duration-.01)));return Promise.resolve()},/* off = จุดเริ่มเสียงจริง ข้ามช่วงเงียบหน้าไฟล์ */
    pause(){this._stopped=true;if(this._dec)this._dec();if(this._s){try{this._s.onended=null;this._s.stop()}catch(x){}}try{this._g&&this._g.disconnect();(this._ex||[]).forEach(n=>n.disconnect())}catch(x){}}};
   return o};
  /* อุ่นเครื่อง: โหลดเสียงที่ใช้บ่อยไว้ล่วงหน้า (กดปุ่ม เดิน ต่อสู้) */
  const WARM=['button','open','close','bump','pick','buy','swoosh','clash','punch','hurt','hurt2','whoosh','spell','chat','toggle','slotset','page','scroll','levelup','die'];/* เสียงเดินใช้ชุดเสียงที่ฝังในไฟล์ ไม่ต้องอุ่นลิงก์ภายนอก */
  const waWarmAll=()=>{if(!GST){setTimeout(waWarmAll,2000);return}WARM.forEach(r=>{try{const R=ROLE[r];if(R&&R.vars&&R.vars[0])waWarm(R.vars[0].u)}catch(e){}})};
  setTimeout(waWarmAll,2500);
 const SWL={t:0,r:0,l:0,s:0,o:null,h:null};const shing=()=>Math.random()<.5?one('unsheathe'):'DrawKnife'+(1+Math.floor(Math.random()*3));/* เสียงชักกระบี่ ชึ้ง *//* เสียงกระบี่ก้องยาว: ตอนกระบี่ปะทะ มีเสียงโลหะก้องตามหลังราว 3 วินาที (ห่างกันอย่างน้อย 0.9 วินาที ไม่ให้ซ้อนจนอื้อ) */
const swTail=(role,opt)=>{try{if(role==='swoosh'){const R=ROLE.swoosh;if(R&&R.kn){if(!SWL.o){SWL.o=R.kn.slice();const Lh=[];['unsheathe','DrawKnife1','DrawKnife2','DrawKnife3'].forEach(k=>knExp(k).forEach(n=>Lh.push(knEnt(n,1))));SWL.h=Lh.length?Lh:SWL.o}R.kn=S.wpn?SWL.h:SWL.o;/* ถือกระบี่: ฟันทุกครั้งเป็นเสียงชักกระบี่ ชึ้ง ตามด้วยเสียงโลหะก้องสั้นๆ */if(S.wpn&&!(opt&&(opt.world||opt.pan||opt.lp))){const n=Date.now();if(n-SWL.s>130){SWL.s=n;envPlay(one('ring'),{g:.22,at:.025,dur:.6,att:.008,rel:.45})}}}return}if(!/^(clash|sk_sword|sk_sw_thrust|sk_windslash|sk_sw_wave)$/.test(role)||(opt&&(opt.world||opt.pan||opt.lp)))return;const n=Date.now();if(n-SWL.r<900)return;SWL.r=n;envPlay(one('ring'),{g:.26,at:.02,att:.01,rel:1.5})}catch(e){}};
/* รอบ 106: ปิดเสียงแจ้งเตือนรายอย่าง (F6 แล้วเลือกตั้งค่าเสียงแจ้งเตือน) เก็บใน S.nmute ค่า 1 = ปิดเสียงหมวดนั้น ด่านนี้อยู่ในตัวเล่นเสียงตัวเดียวของเกม เสียงแจ้งเตือนทุกทางผ่านที่นี่ */
const NCAT={chatin:'nchw',chatinm:'nchm',chatinp:'nchp',chat:'nchs',chatm:'nchs',chatp:'nchs',chatt:'nchs',online:'nnet',offline:'nnet',plon:'nnet',ploff:'nlog',login:'nlog',logout:'nlog',notify:'nnot',rare:'nrare',bossSpawn:'nboss',bossnear:'nboss',bosskill:'nboss',heartbeat:'nhb',levelup:'nlvl',achv:'nlvl',gong:'nevt',horn:'nevt',arena:'nevt',sectenter:'nevt',pick:'nloot',buy:'nloot',sell:'nloot',coinpour:'nloot',shielddown:'nwarn',brkfail:'nwarn'};
const nMuted=r=>{try{const k=NCAT[r],m=S&&S.nmute;return !!(k&&m&&typeof m==='object'&&m[k]===1)}catch(e){return false}};
const play=(role,gain,opt)=>{try{opt=opt||{};const R=ROLE[role];if(!R)return null;if(nMuted(role))return null;swTail(role,opt);const g=(gain==null?1:gain)*((opt.world&&R.bus!=='amb')?medCur:1);/* opt.world = เสียงรอบตัว ค่อยๆ จางตอนนั่งสมาธิ (ช่องบรรยากาศจางในตัวคุมความดังอยู่แล้ว) */
  if(R.bus!=='ui'&&R.bus!=='bgm'&&g<=.02)return null;
  if(R.ins&&insPlay(R.ins,g)){if(R.duck)duckUntil=Math.max(duckUntil,Date.now()+1800);wake();return{ins:R.ins}}/* หน้าที่เสียงที่ผูกกับเครื่องดนตรีจีน (ส่วน MUS) เล่นจากเครื่องดนตรีก่อน ถ้ายังไม่พร้อมใช้ทางเดิม */
  /* เสียงชุดที่ฝังในไฟล์ (R.kn) มาก่อนเสมอ ถ้าใช้ไม่ได้ค่อยใช้ลิงก์เดิม หน้าที่เดียวมีหลายไฟล์จะสุ่มสลับ ไม่ซ้ำกับครั้งก่อน */
  const KL=(R.kn||[]).filter(x=>!dead(x.u)),L0=KL.length?KL:cands(role),L=L0.length?L0:(R.knf||[]).filter(x=>!dead(x.u));if(!L.length){if(!KN_SILENT[role])noSnd(role);return null}
  const rot=R.bus!=='ui'||KL.length>0;
  let LP=L;try{if(rot&&EXT188.n&&L.length>1){const D=L.filter(x=>x&&x.kn&&KN.buf[x.kn]);if(D.length&&D.length<L.length){if(Math.random()<.6){const U=L.filter(x=>x&&x.kn&&!KN.buf[x.kn]&&EXT188.has[x.kn]);if(U.length)knWant(U[Math.floor(Math.random()*U.length)].kn)}LP=D}}}catch(e){LP=L}/* รอบ 188: มีเสียงที่ถอดแล้วใช้ก่อน ดังทันทีผ่าน Web Audio */
  let v=rot?LP[Math.floor(Math.random()*LP.length)]:L[0];
  if(rot&&LP.length>1&&LAST[role]===v.u)v=LP[(LP.indexOf(v)+1)%LP.length];LAST[role]=v.u;
  if(R.bus==='ui')LIVE.forEach(x=>{if(x.bus==='ui'&&!x.fade)fadeOut(x,30)});
  if(/^steps/.test(role))LIVE.forEach(x=>{if(/^steps/.test(x.role)&&!x.fade)fadeOut(x,40)});
  const same=live(role);if(same.length>=3)fadeOut(same.sort((x,y)=>x.t0-y.t0)[0],120);
  const lp=!!(opt.loop&&R.loop),wr=(!lp&&R.bus!=='bgm')?WAB.get(v.u):null,wc=(wr&&wr.s==='ok')?waCtx():null,mb=mixBusOf(role,R);
  const a=wc?mkWA(wc,wr.b,wr.off||0,(opt.pan||opt.lp||opt.panTo!=null)?opt:null,mb):new Audio();a.preload='auto';a.loop=lp;/* รอบที่ 5: ไม่ดัดความเร็วหรือ pitch ของเสียงเพื่อแกล้งให้ดูหลายเสียง (คำสั่งในเอกสาร คำสั่งและกดเพิ่ม) */
  const e={a,role,bus:R.bus,mb,hb:a._wa?1:(BUSG[mb]||1),base:clamp(g*R.vol*(v.kg||1)),t0:Date.now(),fade:null,fin:opt.fadeIn||0};
  a.volume=vol(e);LIVE.add(e);
  const tried=new Set([v.u]),failed=new Set();let cur=v.u,swT=0;
  const fail=()=>{if(!LIVE.has(e)||failed.has(cur)||Date.now()-swT<300)return;/* swT = เวลาที่เพิ่งเปลี่ยนไปไฟล์สำรอง แจ้งล้มเหลวซ้ำของไฟล์เก่าไม่นับเป็นของไฟล์ใหม่ */failed.add(cur);DEAD.set(cur,Date.now()+300000);localSndFail(cur);
   const nx=cands(role).concat(R.knf||[]).find(x=>!tried.has(x.u)&&!dead(x.u));if(!nx||tried.size>=6){drop(e);if(!opt.loop)noSnd(role);return}
   tried.add(nx.u);cur=nx.u;swT=Date.now();try{a.src=cur;a.load();const p2=a.play();if(p2&&p2.catch)p2.catch(pe=>{if(pe&&pe.name==='NotAllowedError')drop(e);else if(!pe||pe.name!=='AbortError')fail()})}catch(x){drop(e)}};
  a.addEventListener('ended',()=>drop(e));a.addEventListener('error',fail);
  a.src=v.u;const p=a.play();if(p&&p.catch)p.catch(pe=>{if(pe&&pe.name==='NotAllowedError')drop(e);else if(!pe||pe.name!=='AbortError')fail()});
  if(!wc&&!lp&&R.bus!=='bgm'){if(v.kn)knWant(v.kn,1);else waWarm(v.u)}/* เสียงจริงที่ยังไม่ถอดรหัส ถอดไว้ใช้ครั้งต่อไป */
  if(R.duck){const d=Math.min(8000,(v.d||2)*1000/(a.playbackRate||1));duckUntil=Math.max(duckUntil,Date.now()+d)}
  wake();return e}catch(x){return null}};
 window.addEventListener('online',()=>DEAD.clear());
 const stopRole=(r,ms)=>{LIVE.forEach(e=>{if(e.role===r)fadeOut(e,ms||800)})};
 /* ===== ชุดเสียงจริงที่ฝังในไฟล์ (KN) ไม่ต้องโหลดจากเว็บอื่น ไม่มีเสียงสังเคราะห์ =====
    (คำสั่งผู้บงการ 30 ตุลาคม 2569 รอบที่ 4: ตรวจทุกเสียง เสียงปลอมหรือเสียงสังเคราะห์ให้เอาออก ใช้เสียงจริงแทน)
    ทุกเสียงเป็นการบันทึกเสียงจริง ใบอนุญาต CC0 หรือสาธารณสมบัติ รายชื่อผู้บันทึกเสียงครบในไฟล์ sound-credits.md ที่ส่งมาพร้อมกับเกม และคลังเสียงจริงในเมนูผู้พัฒนา
     ชื่อแบบ DoorOpen1 หรือ footstep_wood_000 = ชุด Kenney (kenney.nl) / ชื่อขึ้นต้น r_ = เสียงบันทึกจริงชุดใหม่ เช่น r_st_grass_1 คือ เดินบนหญ้า แบบที่ 1
    ข้อมูลเสียงอยู่ในแท็ก script ชนิด application/json ที่มี id ชื่อ sfxpack เป็น MP3 แบบ base64 ตอนเริ่มเกมแปลงเป็นไฟล์ในหน่วยความจำ (blob) เล่นได้ทันที
    ถอดรหัสเสียงเพื่อเล่นผ่าน Web Audio (ดังทันที ซ้ายขวาตามทิศได้):
     ชุดหลัก (KQ.eager) เสียงเท้าทุกพื้น เสียงเมนู เสียงของ เสียงต่อสู้ ถอดตอนผู้เล่นกดปุ่มครั้งแรก เสียงเท้าก่อน
     ที่เหลือ (เสียงอสูร ลูปน้ำและลม เสียงวิชา เสียงชีวิตในเขต) ถอดเมื่อใกล้จะได้ใช้ (knWant) เช่น เดินเข้าใกล้ลำธาร มีอสูรในเขต วิชาที่ติดตั้งไว้
     เสียงนอกชุดหลักที่ไม่ได้ใช้นานเกิน 6 นาที หรือถอดไว้รวมกันเกิน 4 นาทีของเสียง คืนหน่วยความจำ (โทรศัพท์ไม่หน่วง) ต้องใช้อีกก็ถอดใหม่เอง ระหว่างรอเล่นจากไฟล์ในหน่วยความจำแทน จึงไม่เงียบ
    KNB = ผูกเสียงจริงกับหน้าที่เสียง {หน้าที่เสียง: [ชื่อไฟล์ หรือชื่อชุด]} ชื่อชุด เช่น 'st_grass' คือทุกแบบของ r_st_grass_N หลายไฟล์สุ่มสลับ ไม่ซ้ำกับครั้งก่อน
     ลิงก์เสียงจากเว็บอื่นเดิมเอาออกหมดแล้ว (หลายลิงก์ไม่มีไฟล์อยู่จริง เกมจึงไปเล่นเสียงสังเคราะห์แทน)
     KN_LOCAL = หน้าที่เสียงที่ผู้บงการวางไฟล์ไว้ในโฟลเดอร์ sounds ข้างไฟล์เกม (PATCH 30) ใช้ไฟล์นั้นก่อน ถ้าโหลดไม่ได้ใช้เสียงจริงในชุดนี้แทน (knf)
    KN_SILENT = หน้าที่เสียงที่ตั้งใจให้ไม่มีเสียง (ไม่มีเสียงจริงที่ตรงกัน และไม่มีส่วนไหนของเกมเรียกใช้แล้ว) */
 const KN_TOTAL=1418,/* รอบ 230: เสียงท่อไอเสีย r_mwexs_1 r_mwexp_1 r_mwexb_1 (เพิ่ม 3) *//* รอบ 228: เสียงเตือนถอยหลัง r_mwrevb_1 (เพิ่ม 1) *//* รอบ 226: เสียงเท้า 18 ชุด 82 ไฟล์ และเสียงชน 31 ไฟล์ของย่านรื่นรมย์ตามที่ผู้บงการเลือก (เพิ่ม 113) เสียงเท้า 5 ชุดเดิมและเสียงชน 2 ไฟล์เดิมออก (ลบ 37) *//* รอบ 223: เสียงรถยนต์เช่า 6 คัน เครื่องในรถและนอกรถ สตาร์ท ดับเครื่อง ประตู แตรรถใหญ่ ไฟเลี้ยว เตือนน้ำมัน เติมน้ำมัน กระจกไฟฟ้า 41 ไฟล์ *//* รอบ 222 ส่วนที่ 10: เสียงประกาศจากผู้พัฒนาและผู้ดูแลเกม และเสียงเปิดกิจกรรม 2 ไฟล์ที่ผู้บงการเลือกเอง *//* รอบ 222 ส่วนที่ 8: เสียงเรียนวิชา กิน ดื่ม ปรุงโอสถ ตกปลา หันตัว ของหายาก เข้าเขตสำนัก ยอดเขา ปีนเขา ฟื้นที่ลานเกิด 26 ไฟล์ที่ผู้บงการเลือกเอง *//* รอบ 222 ส่วนที่ 7: เสียงล้างขยะ เรียกตัว เคลื่อนย้าย สร้างของ เก็บเกี่ยว ขายปลา ประมูล ได้ปลา ยันต์ 9 ไฟล์ที่ผู้บงการเลือกเอง *//* รอบ 222 ส่วนที่ 6: เสียงอาวุธ เครื่องแต่งกาย โอสถ ขั้นพลัง เข้าเกม อินเทอร์เน็ต 13 ไฟล์ที่ผู้บงการเลือกเอง *//* รอบ 222 ส่วนที่ 5: เสียงอัปเดตเกม คู่มือ และระบบ 10 ไฟล์ที่ผู้บงการเลือกเอง *//* รอบ 222 ส่วนที่ 4: เสียงเมนู กระเป๋า เงิน แจ้งเตือน ออกจากเกม 11 ไฟล์ที่ผู้บงการเลือกเอง *//* รอบ 222 ส่วนที่ 3: เสียงเปิดปิดกระเป๋า 2 ไฟล์ที่ผู้บงการเลือกเอง *//* รอบ 222: เสียงแชทและเสียงผู้เล่นเข้าออก 9 ไฟล์ที่ผู้บงการเลือกเอง *//* รอบ 221: เสียงร้านกาแฟ กระดิ่งประตู เครื่องบด เครื่องชงเอสเปรสโซ ก้านสตีมนม เครื่องปั่น ช้อนคน หัวปั๊มน้ำเชื่อม เทนม รินน้ำร้อน ฝาแก้ว เททิ้ง และบรรยากาศในร้าน 14 ไฟล์ *//* รอบ 220: เสียงโทรศัพท์สั่น แบงก์ รถเมล์ รถบรรทุก รถพ่วง ตุ๊กตุ๊ก สองแถว มอเตอร์ไซค์ท่อดัง ประตูรถเมล์ เบรกลม แผ่นเหล็กบนถนน ตุ๊กแก ตู้แช่ นก และจิ้งหรีด 25 ไฟล์ *//* รอบ 219: เสียงโทรศัพท์มือถือและวินมอเตอร์ไซค์ 14 ไฟล์ *//* รอบ 218: เสียงสินค้าและอาชีพ 72 ไฟล์ *//* รอบ 216: เสียงร่างล้ม 1 ไฟล์ *//* รอบ 215: เสียงเปิดปิดฝาขวด 2 ไฟล์ *//* รอบ 214: เสียงเครื่องรถมอเตอร์ไซค์สูบเดียว 1 ไฟล์ *//* รอบ 213: เสียงรถมอเตอร์ไซค์ไรเดอร์ 7 ไฟล์ *//* รอบ 212: เสียงกิน 7 ไฟล์ *//* รอบ 211: เสียงคอนโด 38 ไฟล์ *//* รอบ 210: เสียงรถ 5 ไฟล์ *//* รอบ 209: เสียงชีวิตในเมือง 40 ไฟล์ *//* รอบ 207: เสียงใหม่ 16 ไฟล์ ตัดใหม่แทนชื่อเดิม 11 ไฟล์ *//* รอบ 206: เสียงโลกปัจจุบัน 42 ไฟล์ *//* รอบ 205: เสียงร้าน 58 ไฟล์ *//* รอบ 204: เสียงเท้าก้าวเต็ม 45 ไฟล์ *//* รอบ 142: เสียงผู้หญิงร้องเจ็บ ร้องตอนตาย *//* รอบ 98 *//* รอบ 97 *//* รอบ 96: +81 *//* รอบ 94: ตัด r_whoosh_8 / รอบ 95: เพิ่มเสียงชุดใหม่ 126 ไฟล์ */KN_FOOT=['Footstep1','Footstep2','Footstep3','Footstep4','Footstep5','Footstep6','Footstep7','Footstep8','Footstep9','Footstep10'];/* เสียงเท้า Kenney เดิม เก็บเป็นเสียงสำรอง เสียงเดินตอนนี้ใช้ชุดบันทึกจริงตามพื้น (FT) */
 const KNB={
  /* เมนูและหน้าจอ */
  button:['tick'],whoosh:['swish'],open:['tap'],close:['BookPlace1','BookPlace2','BookPlace3'],toggle:['MetalClick'],slotset:['MetalLatch'],bump:['impactSoft_heavy_000','impactSoft_heavy_001','impactSoft_heavy_002'],
  notify:['notif'],chat:['chs_w'],chatm:['chs_m'],chatp:['chs_p'],chatt:['r_lnst_1'],chatin:['chi_w'],/* รอบ 141: ผู้พัฒนาสั่งเปลี่ยนเสียงแชทโลก ระฆังแสบหู กลับเป็นกระดิ่งสดใสเบาๆ (เสียงเดิมก่อนรอบ 138) */chatinm:['chi_m'],chatinp:['chi_p'],purge:['wake'],page:['bookopen','BookOpen'],pageflip:['pageturn','BookFlip2','BookFlip3'],bookclose:['BookClose'],scroll:['scroll'],learn:['scroll'],
  login:['login'],register:['questdone'],online:['bellnote'],offline:['tp_out'],plon:['r_lnon_1'],ploff:['r_lnoff_1'],logout:['logout'],achv:['questdone'],starting:['cure'],
  /* ของ เงิน และการใช้ของ */
  pick:['pick'],buy:['coinclink','coins'],sell:['coinhandle','coinpick'],coinpour:['coinprize'],gavel:['hit_strike'],drop:['drop','discard','DropLeather'],rare:['winchime'],
  bagopen:['packopen'],bagclose:['packclose'],bagmove:['BeltHandle1','BeltHandle2'],potion:['cork'],eat:['eat'],sip:['drink'],
  equip:['unsheathe','DrawKnife1','DrawKnife2','DrawKnife3'],unequip:['sheathe','ClothBelt2'],wear:['eq_cloth','eq_leather'],wearh:['eq_mail'],
  absorb:['cure'],shielddown:['slain'],brkfail:['fizzle'],sigh:['imp_heal'],horn:['slain'],situp:['rustle','Cloth2'],
  door:['door','DoorOpen1','DoorOpen2'],doorclose:['doorshut','DoorClose3','DoorClose4'],
  harvest:['Chop'],brew:['pour'],craft:['anvil'],fishget:['splash'],rod:['swish'],tankput:['pour'],teleport:['tp_out'],
  /* ตัวละคร */
  climbup:['impactGeneric_light_000','impactGeneric_light_001','impactGeneric_light_002'],climbdn:['Cloth3','Cloth4'],pcloth:['Cloth1','rustle'],summit:['unlock'],medstart:['cure'],
  land:['st_dirt'],fly:['twirl'],hurt:['hum_hurt'],hurt2:['hum_hurt'],die:['slain'],revive:['wake'],levelup:['levelup'],qi:['cure'],heartbeat:['heartb'],
  steps:['st_dirt'],steps_v:['st_dirt'],steps_f:['st_grass'],steps_b:['st_leaves'],steps_w:['st_gravel'],steps_m:['st_gravel'],steps_c:['st_stone'],steps_k:['st_stone'],steps_in:['st_wood'],
  /* ต่อสู้และวิชา (วิชาที่ใช้จริงเล่นแบบ 3 จังหวะในส่วน fx ชุดนี้ใช้ตอนเสียง 3 จังหวะยังถอดรหัสไม่เสร็จ) */
  swoosh:['sw_sword','KnifeSlice1','KnifeSlice2'],punch:['hit_punch'],clash:['hit_clash'],mdie:['thud_m'],
  bosskill:['questdone'],bossSpawn:['drag_call'],bossnear:['thunder'],arena:['wardrum'],gong:['slain'],sectenter:['wake'],
  spell:['qibolt'],fire:['fireball'],thunder:['thunder'],ice:['imp_water2'],earth:['imp_earth'],heal:['cast_heal'],buff:['buff'],explosion:['imp_fire2'],
  sk_fist:['sw_punch'],sk_finger:['qibolt'],sk_sword:['sw_sword'],sk_shield:['ward'],sk_flysword:['sw_sword'],sk_firetal:['fireball'],sk_trap:['sw_punch'],sk_wshield:['ward'],sk_qpalm:['sw_punch'],
  sk_windslash:['cast_air2'],sk_heal1:['cast_heal'],sk_qbarrier:['ward'],sk_thpalm:['shockbolt'],sk_rockfall:['stoneshot'],sk_heal2:['cast_heal2'],sk_swordrain1:['sw_sword'],sk_diamond:['sw_punch'],
  sk_groupheal:['cast_heal2'],sk_firestorm:['cast_fire2'],sk_heal3:['cast_heal2'],sk_thunderfall:['thunder'],sk_swordstorm:['sw_sword'],sk_heal4:['cast_heal2'],sk_sw_wave:['cast_air2'],sk_sw_thrust:['sw_sword'],
  sk_heal_s:['cast_heal'],sk_mist:['cast_water'],sk_iron_body:['buff'],sk_vajra:['sw_punch'],
  /* อสูร เสียงร้องประจำตัว (เสียงครบ 5 แบบของอสูรอยู่ใน MVOX ส่วน fx) */
  m_rab:['rat_call'],m_fox:['dogbark'],m_boar:['boar_call'],m_pboar:['boar_call'],m_snake:['snake_call'],m_bsnake:['croc_call'],m_wolf:['wolf_call'],m_bear:['bear_call'],m_king:['wolf_call'],m_leo:['cat_call'],m_ape:['troll_call'],m_phx:['gull'],m_lion:['drag_call'],
  /* ผู้คน เสียงงานของแต่ละคน ได้ยินเมื่อเดินผ่านใกล้ๆ */
  n_chief:['rustle'],n_elder:['pageturn'],n_smith:['anvil'],n_herb:['Chop'],n_armor:['eq_mail'],n_tailor:['eq_cloth'],n_exch:['coins'],n_auction:['hit_strike'],n_fisher:['plop'],n_tank:['plop'],n_arena:['hit_clash'],
  n_guide:['pageturn'],n_healer:['cork','cough'],n_warp:['cure'],n_gen:['rustle'],n_mwgv:['r_mwgate_2'],n_talman:['quill'],n_tsword:['sw_sword'],n_tdef:['hit_block'],n_tgroup:['sw_staff'],
  /* บรรยากาศ (ตอนนี้เล่นเป็นลูปจริงต่อเนื่องผ่านระบบ BED ชุดนี้เก็บไว้สำรอง) */
  amb_v:['lp_windopen'],amb_f:['lp_windopen'],amb_b:['lp_windforest'],amb_w:['lp_windhigh'],amb_m:['lp_windhigh'],amb_c:['lp_market'],amb_k1:['lp_windhigh'],amb_k2:['lp_windforest'],amb_k3:['lp_windopen'],amb_in:['lp_market'],
  bird:['bird_day'],owl:['owl'],cricket:['lp_night'],wind:['leaves'],windh:['leaves'],water:['plop'],frog:['frog'],bat:['bat'],rain:['lp_rain']};
 const KN_LOCAL={bosskill:1,die:1,achv:1,starting:1};/* รอบ 222: สร้างบัญชีใหม่ใช้เสียงที่ผู้บงการเลือก (ฝังในไฟล์) แทนไฟล์ sounds/sounds/start ไฟล์นั้นยังอยู่ในโฟลเดอร์ ไม่ได้ลบ *//* รอบ 95: เสียงเข้าเกมใช้เสียงใหม่ที่ฝังในไฟล์ ไม่ใช้ไฟล์ sounds/join แล้ว */
 const KN_SILENT={cicada:'ไม่มีเสียงจักจั่นจริงในชุด และไม่มีส่วนไหนของเกมเรียกใช้แล้ว',knlib:'ใช้ฟังเสียงจากคลังเสียงของผู้พัฒนา ผูกไฟล์ตอนกดฟัง'};
 const KN={pack:null,n:0,ok:0,fail:[],bad:[],busy:false,done:false,tries:0,url:{},dur:{},bytes:{},buf:{},off:{},lp:{},use:{}};
 try{const el=document.getElementById('sfxpack'),P=el?JSON.parse(el.textContent||'null'):null;
  if(P&&typeof P==='object'){Object.keys(P).forEach(n=>{const it=P[n];if(!it||typeof it.b!=='string'){KN.bad.push('ข้อมูลเสียง '+n+' เสีย');return}
    try{const bin=atob(it.b),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);KN.bytes[n]=u8;KN.dur[n]=+it.d||.5;KN.lp[n]=(Array.isArray(it.l)&&it.l.length===2&&it.l.every(Number.isFinite)&&it.l[1]>it.l[0])?it.l:null;
     KN.url[n]=URL.createObjectURL(new Blob([u8],{type:'audio/mpeg'}));KN.n++}catch(e){KN.bad.push('ข้อมูลเสียง '+n+' อ่านไม่ได้')}});
   /* รอบ 188: รวมชุดเสียงเสริม (เสียงบันทึกจริง FilmCow ชุด Recorded) ที่ตัวโหลดอ่านจากไฟล์ sfx188*.bin ไว้ก่อนเริ่มเกม ชื่อต่อจากชุดเดิม จึงเข้าชุดเดิมเองทุกที่ ข้อมูลดิบไม่เก็บไว้ (คืนหน่วยความจำ) */try{const X=window.__SFXX,M=X&&X.man;EXT188.t=Date.now();if(M&&Array.isArray(M.packs)&&Array.isArray(M.e)){EXT188.packs=M.packs.length;EXT188.by=String(M.by||'');const B=Array.isArray(X.buf)?X.buf:[],SR=Array.isArray(M.src)?M.src:[];EXT188.loaded=B.filter(b=>b&&b.byteLength>0).length;M.e.forEach(e=>{try{const n=e[0],b=B[e[1]];if(!b||typeof n!=='string'||!/^r_[a-z0-9_]+_\d+$/.test(n)||KN.url[n])return;const o=e[2]|0,l=e[3]|0;if(!(l>0)||o<0||o+l>b.byteLength)return;KN.url[n]=URL.createObjectURL(new Blob([new Uint8Array(b,o,l)],{type:'audio/mpeg'}));KN.dur[n]=+e[4]||.5;KN.lp[n]=null;EXT188.has[n]=1;EXT188.n++;KN.n++;const k=n.slice(2).replace(/_\d+$/,'');EXT188.sets[k]=(EXT188.sets[k]|0)+1;if(SR[e[5]]!=null)EXT188.src[n]=String(SR[e[5]]).replace(/^.*\//,'')}catch(x){}});if(EXT188.loaded<EXT188.packs)EXT188.miss=String(X.miss||'')||(X.t1?'โหลดไม่ครบ':'ยังโหลดไม่เสร็จตอนเข้าเกม');X.late=X.t1?0:1;X.buf=null;X.man={v:M.v,n:M.e.length,packs:M.packs}}else EXT188.miss=X?String(X.miss||'ไม่มีรายการเสียงเสริม'):'ตัวโหลดไม่ได้อ่านชุดเสียงเสริม'}catch(e){EXT188.miss='รวมชุดเสียงเสริมไม่สำเร็จ '+(e&&e.message)}
   /* รอบ 189 (กฎหมวด 30): ชุดเสียงประจำ sfx189a.bin (เสียงไอเทม อสูร การกระทำ) และลูปบรรยากาศประจำสถานที่ sfx189b.bin sfx189c.bin ชื่อ r_q9..._1 เข้าคลังเดียวกับเสียงเดิม
      ชื่อแฝง (al) ชี้ไปเสียงจริงที่มีอยู่แล้ว เสียงหนึ่งไฟล์มีเจ้าของได้ผู้เดียว ลูปที่โหลดตามมาทีหลังเข้าคลังผ่าน X.onPack */
   try{const X=window.__SFXX189,M=X&&X.man,Q=window.__Q9X={has:{},n:0,beds:0,al:0,miss:'',err:0,late:0,v:189,alp:{},alLate:0};
    if(M&&Array.isArray(M.e)){const put=(n,u,d,lp)=>{KN.url[n]=u;KN.dur[n]=d;KN.lp[n]=lp||null;Q.has[n]=1;Q.n++;KN.n++};
     /* รอบ 192: ทุกชุดใช้ตัวรับเดียวกันตามเลขชุดใน e และ beds (ชุด 1 = sfx192a.bin เสียงชนผนังและเสียงไอเทมใหม่ ลูปบรรยากาศอยู่ชุด 2 และ 3)
        ชื่อแฝงที่ไฟล์จริงยังไม่มา (alp) รอไฟล์ของตัวเอง ไม่ยืมเสียงอื่นมาแทน (ข้อ 2) ชุดเสียงมาถึงจึงผูกทันที แล้วเรียกรายการ onPackH ของรอบถัดไป */
     const add9=pi=>{try{const B=X.blob&&X.blob[pi];if(!B)return 0;let c=0;
       M.e.forEach(e=>{if(e[1]!==pi||KN.url[e[0]])return;put(e[0],URL.createObjectURL(B.slice(e[2],e[2]+e[3],'audio/mpeg')),+e[4]||.5,null);c++});
       Object.keys(M.beds||{}).forEach(k=>{const b=M.beds[k];if(b[1]!==pi||KN.url[b[0]])return;put(b[0],URL.createObjectURL(B.slice(b[2],b[2]+b[3],'audio/mpeg')),b[4]+2*b[5],[b[5],b[5]+b[4]]);Q.beds++;c++});
       return c}catch(e){Q.err++;return 0}};
     const alias9=()=>{let c=0;try{Object.keys(M.al||{}).forEach(a=>{const t=M.al[a];if(KN.url[a])return;if(!KN.url[t]){Q.alp[a]=t;return}
       KN.url[a]=KN.url[t];KN.dur[a]=KN.dur[t];KN.lp[a]=null;if(KN.bytes[t])KN.bytes[a]=KN.bytes[t];Q.has[a]=1;if(Q.alp[a]){delete Q.alp[a];Q.alLate++}else Q.al++;c++})}catch(e){Q.err++}return c};
     (Array.isArray(M.packs)?M.packs:[]).forEach((p,i)=>add9(i));alias9();window.__Q9AL=alias9;
     X.onPack=pi=>{Q.late+=add9(pi);alias9();(X.onPackH||[]).forEach(f=>{try{f(pi)}catch(e){Q.err++}})};
     if(!(X.blob&&X.blob[0]))Q.miss=String(X.miss||'ยังโหลดชุดเสียงประจำไม่เสร็จตอนเข้าเกม')}
    else Q.miss=X?String(X.miss||'ไม่มีรายการชุดเสียงประจำ'):'ตัวโหลดไม่ได้อ่านชุดเสียงประจำ';
    window.__Q9BED=z=>{try{if(!z||!M||!M.beds)return null;let k=z.id;if(k==='c'&&window.__CAPD){const d=window.__CAPD(S.x,S.y);if(d&&M.beds['c:'+d])k='c:'+d}const b=M.beds[k];return b?[b[0],b[6],0]:null}catch(e){return null}}}
   catch(e){try{(window.__Q9X=window.__Q9X||{}).miss='รวมชุดเสียงประจำไม่สำเร็จ '+(e&&e.message)}catch(x){}}
   KN.pack=KN.n>0;if(KN.pack)try{el.textContent=''}catch(e){}}/* อ่านข้อมูลเสียงเสร็จแล้ว ลบข้อความ base64 ในแท็กทิ้ง คืนหน่วยความจำราว 5 เมกะไบต์ (ข้อมูลเสียงอยู่ใน KN.bytes แล้ว) */
  else KN.pack=false}catch(e){KN.pack=false;KN.bad.push('อ่านข้อมูลชุดเสียงไม่ได้ '+(e&&e.message))}
 const knEnt=(n,kg)=>({u:KN.url[n],d:KN.dur[n],kn:n,kg:kg||.75});
 const KNR={};Object.keys(KN.url).concat(Object.keys((window.__Q9X&&window.__Q9X.alp)||{})).forEach(n=>{const m=/^r_(.+)_\d+$/.exec(n);if(m&&n!=='r_quill_4')(KNR[m[1]]=KNR[m[1]]||[]).push(n)});
 const knExp=k=>KN.url[k]?[k]:(KNR[k]||[]);
 /* รอบ 189 (กฎหมวด 30): ทุกชุดเหลือเสียงจากการอัดครั้งเดียวกันของสิ่งเดียวกัน (เสียงที่เกิดถี่หมุนได้ไม่เกิน 8 แบบ ที่เหลือเสียงเดียวตายตัว) ทุกหน้าที่เสียงชี้เสียงของตัวเอง */
 const Q9CUR=window.__Q9CUR=(T,why)=>{try{const M=window.__SFXX189&&window.__SFXX189.man;if(!M||!M.cur)return 0;let n=0;const OFF=window.__Q9OFF=window.__Q9OFF||{};Object.keys(M.cur).forEach(k=>{const A=T[k];if(!A)return;const keep=M.cur[k].filter(x=>KN.url[x]);if(!keep.length)return;A.forEach(x=>{if(keep.indexOf(x)<0)OFF[x]=1});A.length=0;keep.forEach(x=>A.push(x));n++});return n}catch(e){try{window.__Q9X.err++}catch(x){}return 0}};
 try{const M=window.__SFXX189&&window.__SFXX189.man;if(M&&M.cur){window.__Q9X.curK=Q9CUR(KNR);Object.keys(M.knb||{}).forEach(r=>{if(!KNB[r])return;const L9=M.knb[r].filter(x=>KN.url[x]);if(L9.length)KNB[r]=L9})}}catch(e){}/* ชื่อไฟล์ หรือชื่อชุด -> รายชื่อไฟล์ */
 try{if(EXT188.sets.scissors>0&&Array.isArray(KNB.n_tailor)&&!KNB.n_tailor.includes('scissors'))KNB.n_tailor.push('scissors')}catch(e){}/* รอบ 188: ช่างตัดเสื้อทำงานมีเสียงกรรไกรตัดผ้าจริง */
 if(KN.pack){
  Object.keys(KNB).forEach(r=>{const R=ROLE[r];if(!R){KN.bad.push('ไม่มีหน้าที่เสียง '+r);return}const L=[];KNB[r].forEach(k=>{const E=knExp(k);if(!E.length)KN.bad.push('ไม่มีไฟล์ '+k+' สำหรับ '+r);E.forEach(n=>L.push(knEnt(n,/^(swoosh|clash|punch|hurt|hurt2|spell|fire|thunder|ice|earth|explosion|whoosh|chat(in)?[mpt]?)$/.test(r)?1:0)))});if(!L.length)return;
   const loc=KN_LOCAL[r]?(R.urls||[]).filter(u=>/^sounds\//.test(u)):[];if(loc.length){R.urls=loc.slice(0,1);R.vars=R.urls.map(u=>({u,d:2}));R.knf=L}else{R.kn=L;R.urls=[];R.vars=[]}});
  Object.keys(ROLE).forEach(r=>{const R=ROLE[r];if(R.kn||R.knf)return;R.urls=[];R.vars=[];if(!KN_SILENT[r])KN.bad.push('หน้าที่เสียง '+r+' ไม่มีเสียงจริง')})}
 /* หาจุดที่เสียงเริ่มจริงในบัฟเฟอร์ (ข้ามช่วงเงียบหน้าไฟล์ที่ตัวถอดรหัส MP3 ใส่มา) ไม่เกิน 0.08 วินาที */
 const onsetOf=b=>{try{const d=b.getChannelData(0),n=Math.min(d.length,Math.floor(b.sampleRate*.6));let pk=0;for(let i=0;i<n;i++){const a=d[i]<0?-d[i]:d[i];if(a>pk)pk=a}if(!(pk>0))return 0;const th=pk*.05;
   for(let i=0;i<n;i++){if((d[i]<0?-d[i]:d[i])>th)return Math.min(.08,Math.max(0,i/b.sampleRate-.002))}}catch(e){}return 0};
 /* คิวถอดรหัสเสียง: q รายชื่อที่รอถอด (ทีละเสียง ไม่แย่งเครื่อง) fail จำนวนครั้งที่ถอดไม่ได้ (เกิน 3 ครั้งเลิกลอง) t เวลาที่คิวทำงานล่าสุด sec ความยาวรวมของเสียงนอกชุดหลักที่ถอดไว้ ev จำนวนเสียงที่คืนหน่วยความจำแล้ว */
 const KQ={q:[],busy:false,fail:{},t:0,n:0,ev:0,sec:0,max:240,eager:[],eagerSet:new Set()};
 const knDec1=async(c,n)=>{const w=WAB.get(KN.url[n]);let b=null;
   if(w&&w.s==='ok')b=w.b;else{const src=KN.bytes[n];let ab=null;if(src)ab=src.buffer.slice(0);else if((EXT188.has[n]||(window.__Q9X&&window.__Q9X.has[n]))&&KN.url[n])ab=await (await fetch(KN.url[n])).arrayBuffer();/* รอบ 188: เสียงเสริมอ่านจาก blob */if(!ab)throw new Error('no data');b=await new Promise((ok,no)=>{const p=c.decodeAudioData(ab,ok,no);if(p&&p.catch)p.catch(no)});WAMEM+=b.length*b.numberOfChannels*4}
   const off=KN.lp[n]?0:onsetOf(b),rec={s:'ok',b,off};rec.p=Promise.resolve(rec);WAB.set(KN.url[n],rec);KN.buf[n]=b;KN.off[n]=off;KN.ok++;if(!KQ.eagerSet.has(n))KQ.sec+=b.duration;
   const fi=KN.fail.indexOf(n);if(fi>=0)KN.fail.splice(fi,1);delete KQ.fail[n]};
 const knPump=async()=>{if(KQ.busy||!KN.pack||!AC)return;KQ.busy=true;KN.busy=true;
  try{const c=getAC();let guard=0;while(KQ.q.length&&guard++<3000){const n=KQ.q.shift();if(!n||KN.buf[n]||!KN.url[n])continue;KQ.t=Date.now();
    try{await knDec1(c,n);KQ.n++}catch(e){KQ.fail[n]=(KQ.fail[n]||0)+1;if(!KN.fail.includes(n))KN.fail.push(n)}}}catch(e){}
  KQ.busy=false;KN.busy=false;KQ.t=Date.now();if(KQ.eager.length&&KQ.eager.every(n=>KN.buf[n]||KQ.fail[n]))KN.done=true};
 /* ขอให้ถอดรหัสเสียงที่ใกล้จะได้ใช้ (ชื่อไฟล์ ชื่อชุด หรือรายการ) urg = ต้องใช้ตอนนี้ แทรกหน้าคิว */
 const knWant=(x,urg)=>{try{if(!KN.pack||x==null)return;const L=[];(Array.isArray(x)?x:[x]).forEach(k=>{if(typeof k==='string')knExp(k).forEach(n=>L.push(n))});if(L.length>1&&EXT188.n)ext188Cut(L,urg);const now=Date.now();let add=0;
   L.forEach(n=>{KN.use[n]=now;if(KN.buf[n]||(KQ.fail[n]||0)>=3)return;const i=KQ.q.indexOf(n);if(i>=0){if(urg&&i>0){KQ.q.splice(i,1);KQ.q.unshift(n)}return}if(urg)KQ.q.unshift(n);else KQ.q.push(n);add++});
   if(add){KQ.t=now;if(AC)knPump()}}catch(e){}};
 /* รอบ 188: ชุดเสียงเสริมไม่ถอดทั้งชุดพร้อมกัน (หน่วยความจำโทรศัพท์) ขอถอดทั้งชุดได้เฉพาะเสียงเดิม เสียงเสริมถอดทีละเสียงตอนชุดนั้นถูกเล่นจริง (ext188Want) ชุดที่ยังไม่มีเสียงพร้อมเลยและต้องใช้ตอนนี้ ถอดเสียงเสริม 3 เสียงก่อน */
 const ext188Cut=(L,urg)=>{const X=L.filter(n=>EXT188.has[n]);if(!X.length)return;const B=L.filter(n=>!EXT188.has[n]),P=[];if(urg&&!L.some(n=>KN.buf[n])){const U=X.filter(n=>!KN.buf[n]&&(KQ.fail[n]||0)<3);for(let k=0;k<3&&U.length;k++)P.push(U.splice(Math.floor(Math.random()*U.length),1)[0])}L.length=0;B.concat(P).forEach(n=>L.push(n))};
 const ext188Want=L=>{try{const U=L.filter(n=>EXT188.has[n]&&!KN.buf[n]&&(KQ.fail[n]||0)<3);if(U.length)knWant(U[Math.floor(Math.random()*U.length)])}catch(e){}};
 /* ชุดหลักที่ถอดตอนกดปุ่มครั้งแรก: Kenney ทั้งหมด (สั้นๆ) เสียงเท้าทุกพื้น ต่อสู้ ของใช้ เสียงเมนู และเสียงที่เล่นต่อกันหลายจังหวะ (SEQ) เสียงเท้าก่อน */
 const KN_EAGER=/^r_(st_|hit_|thud_|sw_|hum_hurt|fhurt|fdie|packopen|packclose|rustle|pickup|quick|tick|tap|talk|coins|coinpick|cork|drink|wade|splash|swish|twirl_|unsheathe|sheathe|eq_|drop|discard|wake|slain|cure|ring_|whistle_|fizzle_|qibolt_)/;
 const knEagerList=()=>{const E=new Set();Object.keys(KN.url).forEach(n=>{if(!/^r_/.test(n)||KN_EAGER.test(n))E.add(n)});
  Object.keys(ROLE).forEach(r=>{const R=ROLE[r];if(R.bus==='ui')(R.kn||[]).concat(R.knf||[]).forEach(e=>{if(e&&e.kn)E.add(e.kn)})});
  try{Object.keys(SEQ).forEach(k=>(SEQ[k]||[]).forEach(a=>knExp(a[0]).forEach(n=>E.add(n))))}catch(e){}
  Object.keys(EXT188.has).forEach(n=>E.delete(n));['mine','fishflop','scissors','talis'].forEach(k=>{const X=knExp(k).slice();for(let i=0;i<3&&X.length;i++)E.add(X.splice(Math.floor(Math.random()*X.length),1)[0])});/* รอบ 188 */
  try{const USED=new Set();Object.keys(FT).forEach(k=>(FT[k]||[]).forEach(n=>USED.add(n)));Object.keys(RSL).forEach(k=>{if(/^(st_|wade$|splash$)/.test(k))(RSL[k]||[]).forEach(n=>USED.add(n))});[...E].forEach(n=>{if(/^r_st_(dirt|grass|leaves|dryleaf|woods|woodsrun|water)_\d+$/.test(n)&&KN.bytes[n]&&!USED.has(n))E.delete(n)})}catch(e){}/* รอบ 204 */
  const L=[...E],st=L.filter(n=>/^r_st_/.test(n));return st.concat(L.filter(n=>!/^r_st_/.test(n)))};
 const knDecode=async()=>{if(KN.done||!KN.pack)return;KN.tries++;try{if(!KQ.eager.length){KQ.eager=knEagerList();KQ.eagerSet=new Set(KQ.eager)}
   const L=KQ.eager.filter(n=>!KN.buf[n]&&(KQ.fail[n]||0)<3),S0=new Set(L);KQ.q=L.concat(KQ.q.filter(n=>!S0.has(n)));if(!KQ.busy)await knPump()}catch(e){}};
 const knKick=()=>{if(!KN.pack||KN.done)return;if(!KQ.eager.length){knDecode();return}if(!KQ.busy&&KQ.q.length)knPump()};
 ['pointerdown','touchend','keydown','click'].forEach(ev=>addEventListener(ev,knKick,{passive:true,capture:true}));
 try{if(navigator.userActivation&&navigator.userActivation.hasBeenActive)setTimeout(knKick,0)}catch(e){}
 /* คืนหน่วยความจำ: เสียงนอกชุดหลักที่ไม่ได้ใช้นานเกิน 6 นาที หรือถอดไว้รวมกันเกิน KQ.max วินาที (เสียงที่ไม่ได้ใช้นานที่สุดออกก่อน) เสียงที่กำลังเล่นอยู่ยังเล่นต่อจนจบ */
 const knEvict=()=>{try{if(!KQ.eagerSet.size)return;const now=Date.now();let s=0;const L=Object.keys(KN.buf).filter(n=>!KQ.eagerSet.has(n));L.forEach(n=>{s+=KN.buf[n].duration});
   L.sort((a,b)=>(KN.use[a]||0)-(KN.use[b]||0));for(const n of L){const age=now-(KN.use[n]||0);if(age>360000||(s>KQ.max&&age>8000)){const b=KN.buf[n];s-=b.duration;WAMEM=Math.max(0,WAMEM-b.length*b.numberOfChannels*4);delete KN.buf[n];delete KN.off[n];WAB.delete(KN.url[n]);KN.ok--;KQ.ev++}}KQ.sec=s}catch(e){}};
 setInterval(knEvict,10000);
 /* ===== เสียงเดิน (FOOT): เดิน 1 ก้าว = เสียงเท้า 1 ครั้ง ดังทันที เป็นเสียงบันทึกจริงของพื้นที่เหยียบจริง =====
    (คำสั่งผู้บงการ 30 ตุลาคม 2569 รอบที่ 4: เดินบนหญ้าต้องเป็นเสียงหญ้าจริง เหยียบน้ำต้องเป็นเสียงน้ำจริง ห้ามเสียงสังเคราะห์ เอาชั้นเสียงสังเคราะห์เดิมออกหมดแล้ว)
    FT = ชุดเสียงเท้าบันทึกจริง (รองเท้าบู๊ตเดินบนพื้นจริง โดย Nox_Sound จาก freesound ใบอนุญาต CC0) พื้นละ 4 ถึง 9 แบบ สุ่มไม่ซ้ำก้าวก่อน
     grass หญ้า / dirt ดินอัดแน่น / leaves ใบไม้แห้ง / gravel กรวดหิน / stone หิน / wood ไม้ / mud โคลน (รวมเสียงเท้าบนดินเปียกของ rubberduck) / water น้ำตื้น / sand ทรายเปียก / snow หิมะ
     wade น้ำกระเซ็นเบา (ลุยน้ำ) splash น้ำกระเซ็นแรง (ก้าวลงน้ำ) ของ rubberduck ใบอนุญาต CC0
    ริมน้ำ: เดินจากพื้นปกติเข้าแถบโคลนริมน้ำ แล้วก้าวลงน้ำมีเสียงน้ำกระเซ็นแรง 1 ครั้ง เดินในน้ำทุกก้าวเป็นเสียงเท้าลุยน้ำ บางก้าวมีน้ำกระเซ็นซ้อน ก้าวขึ้นจากน้ำมีน้ำหยดกระเซ็นเบาๆ
    FSURF = พื้นแต่ละแบบ: set ชุดเสียงเท้า, r ความเร็วเล่น (ต่ำ = หนักแน่น), g ความดัง, rv เสียงก้อง, cr พื้นไม้ลั่นเอี๊ยดบางก้าว (เสียงจริง Kenney)
     v ดินในหมู่บ้าน / vs ลานหินย่านตลาดกลางหมู่บ้าน / f ทุ่งหญ้า / b ป่าไผ่และชายป่า ใบไม้แห้ง / w หุบเขาหมาป่า กรวด / rd ทางหมาป่า ดิน / m เทือกเขา กรวดหินร่วน / mr เกาะหน้าผาตอนปีนเขา หิน
     c พื้นหินเมืองหลวง ก้อง / k ลานหินสำนัก / in พื้นไม้ในอาคาร / mud ขอบน้ำ โคลน / water ในน้ำตื้น / sand ริมลำธารที่เป็นทราย / bridge สะพานไม้ข้ามน้ำ
    รอบ 204: ดิน หญ้า ใบไม้แห้ง ใบไม้แห้งกรอบ พื้นป่า และน้ำตื้น ใช้ชุดก้าวเต็มทั้งก้าว FT204 (ไฟล์ต้นฉบับ FilmCow Recorded ทั้งไฟล์ ตัดเฉพาะความเงียบหน้าและหาง ปรับความดังเท่ากันทุกไฟล์ ฝังในชุดเสียงหลักจึงถอดรหัสพร้อมตั้งแต่ก้าวแรก)
     เดิมรอบ 188 ถึง 189 ใช้เศษที่ตัดจากไฟล์ยาว เหลือ 0.04 ถึง 0.19 วินาที พื้นป่าเบากว่าพื้นอื่นราว 9 เดซิเบล และเสียงในน้ำตัดจากไฟล์ water rocks ซึ่งไม่ใช่เสียงเท้า ลุยน้ำและก้าวลงน้ำกลับไปใช้เสียงน้ำกระเซ็นเต็มเสียงของ rubberduck
    ก้าวใหม่ตัดหางเสียงก้าวเก่า เสียงเท้าจึงไม่ดังทับกัน กดค้าง (เดินเร็ว) เสียงหนักและแรงขึ้น สวมเกราะเหล็ก หยก เกล็ด หรือศิลา มีเสียงเกราะกระทบกันเบาๆ ทุก 2 ก้าว
    ขี่กระบี่เหาะอยู่ (S.fl) ไม่มีเสียงเท้า ลมบนฟ้าแรงขึ้นตามความเร็วแทน (ส่วน WIND) ชุดพื้นที่ยังถอดรหัสไม่เสร็จ ใช้เสียงดินจริงไปก่อน ไม่มีเสียงสังเคราะห์ */
 const FOOT={moves:0,played:0,synth:0,air:0,err:0,miss:0,html:0,lastN:'',cur:null,t:0,surf:'',wet:0};
 const rsN=k=>Object.keys(KN.url).filter(n=>n.indexOf('r_'+k+'_')===0&&/_\d+$/.test(n));
 /* รอบ 204: FT204 = ชุดเสียงเท้าก้าวเต็มของแต่ละพื้น ftN เลือกชุดก้าวเต็มเมื่อไฟล์ของชุดอยู่ครบ ไม่ครบจึงใช้ชุดเดิม (ชุดเดิมยังอยู่ในไฟล์ ไม่ลบ) */
 const FT204={dirt:['r_st_dirt_201','r_st_dirt_202','r_st_dirt_203','r_st_dirt_204','r_st_dirt_205','r_st_dirt_206','r_st_dirt_207','r_st_dirt_208'],grass:['r_st_grass_201','r_st_grass_202','r_st_grass_203','r_st_grass_204','r_st_grass_205','r_st_grass_206','r_st_grass_207','r_st_grass_208'],leaves:['r_st_leaves_201','r_st_leaves_202','r_st_leaves_203','r_st_leaves_204','r_st_leaves_205','r_st_leaves_206','r_st_leaves_207','r_st_leaves_208'],dryleaf:['r_st_dryleaf_201','r_st_dryleaf_202','r_st_dryleaf_203','r_st_dryleaf_204','r_st_dryleaf_205','r_st_dryleaf_206','r_st_dryleaf_207','r_st_dryleaf_208'],woods:['r_st_woods_201','r_st_woods_202','r_st_woods_203','r_st_woods_204','r_st_woods_205','r_st_woods_206','r_st_woods_207','r_st_woods_208'],water:['r_st_water_201','r_st_water_202','r_st_water_203','r_st_water_204','r_st_water_205'],wade:['r_wade_1','r_wade_2','r_wade_3','r_wade_4','r_wade_5'],splash:['r_splash_1','r_splash_2','r_splash_3','r_splash_4','r_splash_5','r_splash_6']};
 const ftN=(k,old)=>{const W=FT204[k]||[],L=W.filter(n=>KN.url[n]);return W.length&&L.length===W.length?L:old};
 const FT={m5con1:rsN('m5con1'),m5con2:rsN('m5con2'),m5con4:rsN('m5con4'),m5con5:rsN('m5con5'),m5con6:rsN('m5con6'),m5con10:rsN('m5con10'),m5cem:rsN('m5cem'),m5sgr:rsN('m5sgr'),m5grv:rsN('m5grv'),m5til1:rsN('m5til1'),m5til2:rsN('m5til2'),m5til3:rsN('m5til3'),m5hwd:rsN('m5hwd'),m5met:rsN('m5met'),m5crp:rsN('m5crp'),m5wod:rsN('m5wod'),m5dek:rsN('m5dek'),m5mat:rsN('m5mat'),/* รอบ 226: ชุดเสียงเท้าของโลกปัจจุบัน 18 ชุดตามที่ผู้บงการเลือก (แทน 5 ชุดเดิม) *//* รอบ 206: โลกปัจจุบัน คอนกรีต หญ้า กรวด ชุดละ 8 ก้าว */grass:ftN('grass',rsN('st_grass')),dirt:ftN('dirt',rsN('st_dirt')),leaves:ftN('leaves',rsN('st_leaves')),gravel:rsN('st_gravel'),stone:rsN('st_stone'),wood:rsN('st_wood'),mud:rsN('st_mud').concat(rsN('st_wet')),water:ftN('water',rsN('st_water')),sand:rsN('st_sand'),snow:rsN('st_snow'),wade:ftN('wade',rsN('wade')),splash:ftN('splash',rsN('splash')),tallgrass:rsN('st_tallgrass'),woods:ftN('woods',rsN('st_woods').concat(rsN('st_woodsrun'))),dryleaf:ftN('dryleaf',rsN('st_dryleaf'))};/* รอบ 95: พงหญ้าสูง พื้นป่า ใบไม้แห้งกรอบ */
 const FSURF={er:{set:'dirt',r:.98,g:.56},cm:{set:'stone',r:1,g:.5},v:{set:'dirt',r:1,g:.55},vs:{set:'stone',r:1,g:.5,rv:.06},f:{set:'grass',r:1,g:.62},b:{set:'leaves',r:1,g:.6},w:{set:'gravel',r:.97,g:.56},rd:{set:'dirt',r:.98,g:.56},
  m:{set:'gravel',r:.93,g:.6,rv:.1},mr:{set:'stone',r:.96,g:.55,rv:.18},c:{set:'stone',r:.96,g:.6,rv:.24},k:{set:'stone',r:1,g:.55,rv:.18},in:{set:'wood',r:1,g:.56,rv:.08,cr:1},
  dk:{set:'stone',r:.9,g:.58,rv:.3,pr:.9},k4:{set:'stone',r:.9,g:.55,rv:.28,pr:.86},tf:{set:'dirt',r:.99,g:.58,pr:1.04},tg:{set:'tallgrass',r:1,g:.62},wd:{set:'woods',r:1,g:.6},dl:{set:'dryleaf',r:1,g:.6},
  mud:{set:'mud',r:1,g:.66},water:{set:'water',r:1,g:.72},sand:{set:'sand',r:1,g:.6},bridge:{set:'wood',r:1.04,g:.6,cr:1},
  shb:{set:'wood',r:1.06,g:.55,cr:1},shj:{set:'stone',r:1,g:.5,rv:.12},shg4:{set:'stone',r:.96,g:.52,rv:.2,pr:1.06},shgr:{set:'grass',r:1,g:.6},sha:{set:'stone',r:1,g:.5,rv:.1,pr:.95},shf:{set:'gravel',r:.96,g:.56,rv:.1},shw:{set:'mud',r:1,g:.6},shm:{set:'sand',r:1,g:.45},/* รอบ 206: พื้นโลกปัจจุบัน ถนน ทางเท้า ทางม้าลาย ทางเดินในสวน ลาน หญ้า กรวด */m5road_main:{set:'m5con2',r:1,g:.58},m5road_vil:{set:'m5con4',r:1,g:.58},m5cross:{set:'m5cem',r:1,g:.58},m5side_main:{set:'m5cem',r:1,g:.58},m5side_vil:{set:'m5con1',r:1,g:.58},m5plaza_portal:{set:'m5con6',r:1,g:.58},m5grass:{set:'m5sgr',r:1,g:.58},m5path:{set:'m5con4',r:1,g:.58},m5plaza_park:{set:'m5cem',r:1,g:.58},m5fit:{set:'m5til3',r:1,g:.58},m5gravel:{set:'m5grv',r:1,g:.58},m5plaza_store:{set:'m5con6',r:1,g:.58},m5floor_store:{set:'m5con5',r:1,g:.58},m5staff_store:{set:'m5til3',r:1,g:.58},m5door_shop:{set:'m5til3',r:1,g:.58},m5plaza_cafe:{set:'m5con1',r:1,g:.58},m5floor_cafe:{set:'m5con10',r:1,g:.58},m5staff_cafe:{set:'m5hwd',r:1,g:.58},m5yard_rental:{set:'m5con1',r:1,g:.58},m5plaza_condo:{set:'m5til2',r:1,g:.58},m5lobby:{set:'m5til3',r:1,g:.58},m5cab:{set:'m5met',r:1,g:.58},m5hall:{set:'m5crp',r:1,g:.58},m5room_wood:{set:'m5wod',r:1,g:.58},m5room_tile:{set:'m5til2',r:1,g:.58},m5room_bath:{set:'m5til1',r:1,g:.58},m5room_balc:{set:'m5dek',r:1,g:.58},m5fac_land:{set:'m5til2',r:1,g:.58},m5fac_deck:{set:'m5til2',r:1,g:.58},m5fac_gym:{set:'m5mat',r:1,g:.58}/* รอบ 226: พื้นโลกปัจจุบัน 30 พื้นที่ (ผู้บงการเลือกเสียงเดิน หน้าเลือกเสียงชุดที่ 11) ความดังเท่ากันทุกพื้น */};/* รอบ 207: พื้นละชุดเสียงเท้า (ผู้บงการ: คอนกรีต หญ้า ปูน เสียงต้องไม่เหมือนกัน) *//* รอบที่ 28: พื้นในเรือเหาะ */
 const VSQ=[245,278,355,318];/* ย่านตลาดและร้านค้ากลางหมู่บ้าน (x1,y1,x2,y2) ปูพื้นหิน นอกนั้นเป็นดินอัดแน่น */
 const FZ={e1:'er',tf:'tf',cm:'cm',tw:'bridge',dk:'dk',re:'f',rw:'f',rn:'f',rs:'dl',rd:'rd',fb:'wd',fs:'tg',wb:'w',ma:'m',mp:'m',g1:'m',g2:'m',g3:'w',g4:'wd',g5:'b',g6:'m',ew1:'wd',ew2:'m',n1:'m',n2:'w',n3:'m',d1:'w',d2:'b',d3:'m'};const CSURF={ci:'in',cg:'f',cl:'vs'};/* PATCH 34 พื้นเฉพาะย่านในเมืองหลวง และป่าหมูป่า ป่างู *//* ทุ่งกระต่ายเป็นหญ้า ชายป่ากระต่ายใต้เป็นใบไม้แห้ง ทางหมาป่าเป็นดิน */
 const surfAt=(x,y)=>{const ws=waterSurf(x,y);if(ws)return ws;const z=zoneAt(x,y),id=z?z.id:'';if(z&&z.mw&&window.__MW){const k=window.__MW.surf(x,y);if(k&&FSURF[k])return k}/* รอบ 206: พื้นของโลกปัจจุบันตามช่อง */if(/^bd_sh/.test(id)&&window.__SHSURF){const k=window.__SHSURF(x,y,id);if(k&&FSURF[k])return k}if(/^bd_h[mr]/.test(id)&&window.__HMSURF){const k=window.__HMSURF(id,x,y);if(k&&FSURF[k])return k}/* รอบที่ 55: พื้นบ้านตามระดับ */if(/^bd_/.test(id)||id==='ps_in')return 'in';if(id==='k4')return 'k4';if(/^k\d$/.test(id))return 'k';
  if(id==='v'&&x>=VSQ[0]&&x<=VSQ[2]&&y>=VSQ[1]&&y<=VSQ[3])return 'vs';if(id==='c'&&window.__CAPD){const dk=window.__CAPD(x,y);if(dk&&CSURF[dk])return CSURF[dk]}const a=FZ[id]||(window.__FZ77&&window.__FZ77[id])||id;return FSURF[a]?a:'v'};
 const surfOf=()=>S.alt>0?'mr':surfAt(S.x,S.y);/* ปีนเขาอยู่ = เกาะหน้าผาหิน */
 const footCut=c=>{const p=FOOT.cur;FOOT.cur=null;if(!p)return;try{p.g.gain.setTargetAtTime(0,c.currentTime,.012);p.s.stop(c.currentTime+.07)}catch(e){}};
 const stepPlay=()=>{const now=Date.now(),run=FOOT.t>0&&now-FOOT.t<150;/* รอบ 204: เดิม 170 */FOOT.moves++;FOOT.t=now;
  try{const c=waCtx();
   if(S.fl){if(c)footCut(c);FOOT.air++;windKick(now);return}
   if(!c){FOOT.miss++;return}
   const sf=surfOf(),pv=FOOT.surf,P=FSURF[sf]||FSURF.v,set=FT[P.set]||FT.dirt;FOOT.surf=sf;surfNote(sf);let L=set.filter(n=>KN.buf[n]);if(L.length&&L.length<set.length&&EXT188.n&&Math.random()<.6)ext188Want(set);
   if(!L.length){knWant(set,1);FOOT.miss++;return}/* รอบ 189: ไม่เอาเสียงเท้าพื้นอื่นมาแทน */
   if(!L.length){knWant(FT.dirt,1);if(play('steps',.7)){FOOT.html++;FOOT.played++}else FOOT.miss++;return}/* วินาทีแรกที่เสียงยังถอดรหัสไม่เสร็จ เล่นเสียงเท้าจริงจากไฟล์ในหน่วยความจำแทน ทุกก้าวจึงมีเสียง */
   let i=Math.floor(Math.random()*L.length);if(L.length>1&&L[i]===FOOT.lastN)i=(i+1)%L.length;
   const n=L[i],b=KN.buf[n],off=KN.off[n]||0;FOOT.lastN=n;KN.use[n]=now;footCut(c);
   const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=P.pr||1;g.gain.value=P.g*(run?1.15:.92);
   s.connect(g);g.connect(busIn(c,'foot'));if(P.rv)revSend(c,g,P.rv);const rec={s,g};
   s.onended=()=>{try{g.disconnect()}catch(e){}if(FOOT.cur===rec)FOOT.cur=null};
   s.start(0,off);FOOT.cur=rec;FOOT.played++;
   if(sf==='water'){if(pv!=='water'){knSp(FT.splash,.5,{pan:(Math.random()-.5)*.3,lp:0},1,.03,{pri:1,bus:'foot'});FOOT.wet++}else if(Math.random()<.5)knSp(FT.wade,.26,{pan:(Math.random()-.5)*.4,lp:0},1,.06,{bus:'foot'})}
   else if(pv==='water')knSp(FT.wade,.22,{pan:(Math.random()-.5)*.3,lp:0},1,.05,{bus:'foot'});/* ก้าวลงน้ำ น้ำกระเซ็นแรง / ลุยน้ำบางก้าวมีน้ำกระเซ็นซ้อน / ก้าวขึ้นจากน้ำน้ำหยดกระเซ็นเบาๆ */
   if(P.cr)creak(c);if(FOOT.moves%2===0&&heavyArmor())clink(c)}
  catch(e){FOOT.err++}};
 /* ===== ตัวตรวจ (diag) และตัวซ่อม (repair) ของระบบเสียง ใช้โดย selfCheck, watchdog และ CHK ===== */
 const audDiag=()=>{const now=Date.now(),miss=Math.max(0,FOOT.moves-FOOT.played-FOOT.synth-FOOT.air),pr=[];
  if(KN.pack===false)pr.push('ระบบเสียง: ไม่พบข้อมูลชุดเสียงจริง (sfxpack) เกมจะไม่มีเสียงประกอบ');
  else{{const q9n=(window.__Q9X&&window.__Q9X.n)|0;if(KN.n!==KN_TOTAL+EXT188.n+q9n)pr.push('ระบบเสียง: ชุดเสียงจริงมี '+KN.n+' เสียง ควรมี '+(KN_TOTAL+EXT188.n+q9n))}KN.bad.forEach(b=>pr.push('ระบบเสียง: '+b))}
  return{miStep:MI.step,foot:{moves:FOOT.moves,played:FOOT.played,synth:FOOT.synth,air:FOOT.air,err:FOOT.err,miss},footReady:Object.keys(FT).reduce((a,k)=>a+FT[k].filter(n=>KN.buf[n]).length,0),
   menuDuck:typeof mode!=='undefined'&&mode!=='play'&&now>duckUntil+800&&duckCur<.9,duckCur,duckUntil,tick:!!tick,ac:AC?AC.state:'none',
   kn:{pack:KN.pack,n:KN.n,ok:KN.ok,fail:KN.fail.slice(),done:KN.done,busy:KN.busy,tries:KN.tries,q:KQ.q.length,ev:KQ.ev,sec:Math.round(KQ.sec),html:FOOT.html},syn:SYN.n,problems:pr}};
 const audRepair=()=>{const fx=[],now=Date.now();
  if(!(MI.step>=0&&MI.step<=100)){MI.step=0;fx.push(['mi','ช่วงห่างเสียงเท้าผิดปกติ ตั้งกลับเป็นไม่จำกัด เดิน 1 ก้าวมีเสียง 1 ครั้ง'])}
  if(!Number.isFinite(duckCur)){duckCur=1;fx.push(['duckn','ค่าความดังดนตรีผิดปกติ ตั้งกลับเป็นปกติ'])}
  else if(duckCur<.99&&now>duckUntil+1500&&!tick){wake();fx.push(['duck','ดนตรีค้างที่เสียงเบา ปรับกลับเป็นปกติแล้ว'])}
  if(FOOT.cur&&now-FOOT.t>3000)FOOT.cur=null;
  if(AC&&KN.pack&&!KQ.busy&&KN.done&&KN.fail.length&&KN.tries<3){KN.done=false;KN.fail.forEach(n=>{if((KQ.fail[n]||0)<3)delete KQ.fail[n]});knDecode();fx.push(['kn','ถอดรหัสชุดเสียงที่ค้างใหม่อีกครั้ง'])}
  if(AC&&KN.pack&&KQ.q.length&&!KQ.busy&&Date.now()-KQ.t>6000){knPump();fx.push(['kq','คิวถอดรหัสเสียงค้าง สั่งให้ทำงานต่อแล้ว'])}
  return fx};
 /* ตัวตรวจเบื้องหลัง CHK ของระบบเสียง (อ่านอย่างเดียว ทำงานผ่าน bgRound ทุก 4 วินาที) */
 CHK.push(()=>{const o=[],D=audDiag();
  if(!(D.miStep>=0&&D.miStep<=100))o.push('เสียงเดิน: ตั้งช่วงห่างเสียงเท้านานเกินจังหวะก้าว');
  if(D.foot.miss>0)o.push('เสียงเดิน: มีก้าวที่ไม่มีเสียง');
  if(D.foot.err>0)o.push('เสียงเดิน: เคยเล่นผิดพลาด');
  if(D.menuDuck)o.push('เสียง: ดนตรีหรือบรรยากาศถูกหรี่ขณะเปิดเมนู ผิดกฎเหล็กหมวด 2');
  if(D.kn.done&&D.kn.fail.length)o.push('ระบบเสียง: ถอดรหัสชุดเสียงไม่ได้บางเสียง');
  return o.concat(D.problems)});
 /* ตัวตรวจเบื้องหลัง CHK ของสถานะเหาะ: ถ้าอยู่บนฟ้าทั้งที่ยังเหาะไม่ได้ เสียงเดินจะกลายเป็นเสียงลมผิดที่ watchdog ซ่อมให้ภายใน 3 วินาที */
 CHK.push(()=>{const o=[];if(S.fl&&!canFly())o.push('การเหาะ: ตัวละครอยู่บนฟ้าทั้งที่ขั้นพลังหรือวิชายังไม่ถึง');if(S.fl&&!(S.qi>=0))o.push('การเหาะ: ลมปราณผิดปกติระหว่างเหาะ');return o});/* รอบที่ 5: ไม่มีพลังเหาะแล้ว ใช้ลมปราณหลอดเดียว */
  /* ===== รอบ 95 (15 พฤศจิกายน 2569): ตัวตรวจและตัวซ่อมของเสียงชุดใหม่ =====
     ตรวจ: เสียงแชท 6 ช่อง (ส่งและรับ โลก แผนที่ ส่วนตัว) ต้องมีเสียงและห้ามซ้ำกันแม้แต่ไฟล์เดียว / เสียงเข้าเกม ออกเกม ของเข้ากระเป๋า แจ้งเตือน ของหายาก ต้องมีเสียง
     ชุดเสียงอสูร เสียงเท้า และลูปบรรยากาศชุดใหม่ต้องอยู่ครบ ลูปต้องมีจุดวน ลงทะเบียนใน CHK (ทุก 4 วินาที) selfCheck (__R5DGH) และ watchdog (__R5FXH ผูกเสียงใหม่ให้เองถ้าผิดไปจากตาราง KNB) */
  const R95={roles:['chat','chatm','chatp','chatin','chatinm','chatinp'],one:['login','logout','pick','notify','rare','heartbeat','online','summit'],sets:['st_tallgrass','st_woods','st_dryleaf','gstep','golemstep','zom_call','zom_atk','zom_hurt','zom_die','zom_br','dem_call','demb_call','dem_atk','dem_hurt','dem_die','dem_br','drg_call','drg_atk','drg_br','giant_call','lion_call','lion_atk','bigcat_call','wolfking_call','beastbr','grunt','pigdrink','herbeat','blooddrink','tbell','festival','fanfare','geese','bossclang','tstrike','throll','cough','knock','heartb','bellnote','unlock','st_woodsrun'],loops:['cityxian','citychina','crowd','morningbirds','forestbirds2','horror','techhum','shield','searough','seaamb','seawindy','seawave','seaclose','forestbirds','riverbirds','brookbirds','sea','waterflow','breeze','windwood','graveyard','deephum','windblow','campfire','storm']};
  const r95Files=r=>((ROLE[r]&&ROLE[r].kn)||[]).map(e=>e&&e.kn).filter(Boolean);
  const r95Want=r=>{const W=[];(KNB[r]||[]).forEach(k=>knExp(k).forEach(n=>W.push(n)));return W};
  const r95Diag=()=>{const o=[];if(!KN.pack)return o;const seen={};
   R95.roles.forEach(r=>{const F=r95Files(r);if(!F.length)o.push('เสียงแชท: ช่อง '+r+' ไม่มีเสียง');F.forEach(n=>{if(seen[n]&&seen[n]!==r)o.push('เสียงแชท: ช่อง '+r+' ใช้เสียงซ้ำกับช่อง '+seen[n]+' ('+n+')');seen[n]=r})});
   R95.one.forEach(r=>{if(!r95Files(r).length)o.push('เสียงรอบ 95: หน้าที่ '+r+' ไม่มีเสียง')});
   R95.roles.concat(R95.one).forEach(r=>{const W=r95Want(r),F=r95Files(r);if(W.length&&(F.length!==W.length||F.some((n,i)=>n!==W[i])))o.push('เสียงรอบ 95: หน้าที่ '+r+' ผูกเสียงไม่ตรงตาราง')});
   R95.sets.forEach(k=>{if(!knExp(k).length)o.push('เสียงรอบ 95: ไม่มีชุดเสียง '+k)});
   R95.loops.forEach(k=>{const n='r_lp_'+k+'_1';if(!KN.url[n])o.push('เสียงรอบ 95: ไม่มีลูปบรรยากาศ '+k);else if(!KN.lp[n])o.push('เสียงรอบ 95: ลูปบรรยากาศ '+k+' ไม่มีจุดวนลูป')});
   ['tg','wd','dl'].forEach(k=>{const P=FSURF[k];if(!P||!FT[P.set]||!FT[P.set].length)o.push('เสียงรอบ 95: พื้น '+k+' ไม่มีเสียงเท้า')});
   return o};
  const r95Fix=()=>{const fx=[];if(!KN.pack)return fx;R95.roles.concat(R95.one).forEach(r=>{const R=ROLE[r];if(!R)return;const W=r95Want(r),F=r95Files(r);
    if(W.length&&(F.length!==W.length||F.some((n,i)=>n!==W[i]))){R.kn=W.map(n=>knEnt(n,/^chat/.test(r)?1:0));R.urls=[];R.vars=[];fx.push(['r95'+r,'เสียงของหน้าที่ '+r+' ผิดไปจากตาราง ผูกใหม่แล้ว'])}});return fx};
  CHK.push(()=>{try{return r95Diag()}catch(e){return['ตัวตรวจเสียงรอบ 95 ทำงานพลาด: '+e.message]}});
  (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{r95Diag().forEach(m=>is.push(m))}catch(e){is.push('ตัวตรวจเสียงรอบ 95 ทำงานพลาด: '+e.message)}});
  (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{r95Fix().forEach(m=>fx.push(m))}catch(e){}});
  window.__R95={R95,diag:r95Diag,fix:r95Fix};
 const KNBY={"r_mwexs_1":"Freesound เลขเสียง 332387 ชื่อ idle_mitsubishi_lancer_exhaust_rear_side ผู้บันทึก gladkiy ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริงที่ท่อไอเสียท้ายรถเก๋ง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/dev/332387.wav ตัดช่วงวินาที 2.0 ถึง 6.3 ทำลูปต่อเนื่อง (เหลื่อม 0.3 วินาที) ปรับความดัง ใช้เป็นเสียงท่อไอเสียของรถเก๋งเล็ก รถเก๋งกลาง และรถหรู","r_mwexp_1":"Freesound เลขเสียง 113180 ชื่อ Aston Exhaust 2 ผู้บันทึก victormalloy ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริงที่ท่อไอเสียรถสปอร์ต ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/dev/113180.wav ตัดช่วงวินาที 1.0 ถึง 3.6 ทำลูปต่อเนื่อง ปรับความดัง ใช้เป็นเสียงท่อไอเสียของรถสปอร์ต","r_mwexb_1":"Freesound เลขเสียง 49643 ชื่อ 68 Galaxie tailpipe idle ผู้บันทึก acousticmirror ใบอนุญาต CC BY 3.0 (ให้เครดิตผู้บันทึก acousticmirror) เสียงบันทึกจริงที่ปลายท่อไอเสียของรถเครื่องใหญ่ 8 สูบ ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/dev/49643.wav ตัดช่วงวินาที 8.6 ถึง 11.9 ช่วงเสียงทุ้ม ทำลูปต่อเนื่อง ปรับความดัง ใช้เป็นเสียงท่อไอเสียของรถตู้และรถบรรทุก (รถบรรทุกเล่นช้าลงให้ทุ้มลึกกว่า)","r_mwrevb_1":"Freesound เลขเสียง 196567 ชื่อ truck backup beeps ผู้บันทึก tambascot ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/dev/196567.wav เสียงเตือนถอยหลังของรถบรรทุกดังติ๊ดหนึ่งครั้ง ใช้เป็นเสียงเตือนถอยหลัง (ไฟถอยมีเสียง) ของรถเช่าทุกคัน ตัดช่วงวินาที 1.10 ถึง 1.72 ค่อยๆ เข้าและออก ปรับระดับ -3.0 dB รอบ 228","r_m5cem_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ cement2step1 ใช้เป็นเสียงเท้าบนปูนซีเมนต์ ของทางม้าลายพื้นปูน ทางเท้าพื้นปูนริมถนนเลียบเมือง ลานพื้นปูนกลางสวน ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.394 วินาที ปรับความดังเป็น -22.5 dB (-4.4 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5cem_2":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ cement2step2 ใช้เป็นเสียงเท้าบนปูนซีเมนต์ ของทางม้าลายพื้นปูน ทางเท้าพื้นปูนริมถนนเลียบเมือง ลานพื้นปูนกลางสวน ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.230 วินาที ปรับความดังเป็น -22.5 dB (-3.7 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5cem_3":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ cement2step3 ใช้เป็นเสียงเท้าบนปูนซีเมนต์ ของทางม้าลายพื้นปูน ทางเท้าพื้นปูนริมถนนเลียบเมือง ลานพื้นปูนกลางสวน ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.348 วินาที ปรับความดังเป็น -22.5 dB (-4.9 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5cem_4":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ cement2step4 ใช้เป็นเสียงเท้าบนปูนซีเมนต์ ของทางม้าลายพื้นปูน ทางเท้าพื้นปูนริมถนนเลียบเมือง ลานพื้นปูนกลางสวน ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.370 วินาที ปรับความดังเป็น -22.5 dB (-1.4 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5cem_5":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ cement2step5 ใช้เป็นเสียงเท้าบนปูนซีเมนต์ ของทางม้าลายพื้นปูน ทางเท้าพื้นปูนริมถนนเลียบเมือง ลานพื้นปูนกลางสวน ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.368 วินาที ปรับความดังเป็น -22.5 dB (-9.2 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con10_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concrete13step1 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 10 ของพื้นคอนกรีตในร้านกาแฟ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.360 วินาที ปรับความดังเป็น -22.5 dB (-3.9 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con10_2":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concrete13step2 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 10 ของพื้นคอนกรีตในร้านกาแฟ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.320 วินาที ปรับความดังเป็น -22.5 dB (-6.8 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con10_3":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concrete13step3 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 10 ของพื้นคอนกรีตในร้านกาแฟ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.228 วินาที ปรับความดังเป็น -22.5 dB (-6.9 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con10_4":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concrete13step4 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 10 ของพื้นคอนกรีตในร้านกาแฟ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.253 วินาที ปรับความดังเป็น -22.5 dB (-2.9 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con10_5":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concrete13step5 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 10 ของพื้นคอนกรีตในร้านกาแฟ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.235 วินาที ปรับความดังเป็น -22.5 dB (-5.6 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con1_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concretestep1 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 1 ของทางเท้าคอนกรีตในหมู่บ้าน ลานคอนกรีตหน้าร้านกาแฟ ลานคอนกรีตร้านเช่ารถ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.394 วินาที ปรับความดังเป็น -22.5 dB (-4.4 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con1_2":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concretestep2 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 1 ของทางเท้าคอนกรีตในหมู่บ้าน ลานคอนกรีตหน้าร้านกาแฟ ลานคอนกรีตร้านเช่ารถ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.230 วินาที ปรับความดังเป็น -22.5 dB (-3.6 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con1_3":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concretestep3 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 1 ของทางเท้าคอนกรีตในหมู่บ้าน ลานคอนกรีตหน้าร้านกาแฟ ลานคอนกรีตร้านเช่ารถ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.353 วินาที ปรับความดังเป็น -22.5 dB (-5.2 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con1_4":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concretestep4 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 1 ของทางเท้าคอนกรีตในหมู่บ้าน ลานคอนกรีตหน้าร้านกาแฟ ลานคอนกรีตร้านเช่ารถ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.370 วินาที ปรับความดังเป็น -22.5 dB (-1.2 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con1_5":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concretestep5 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 1 ของทางเท้าคอนกรีตในหมู่บ้าน ลานคอนกรีตหน้าร้านกาแฟ ลานคอนกรีตร้านเช่ารถ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.341 วินาที ปรับความดังเป็น -22.5 dB (-2.9 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con1_6":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concretestep6 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 1 ของทางเท้าคอนกรีตในหมู่บ้าน ลานคอนกรีตหน้าร้านกาแฟ ลานคอนกรีตร้านเช่ารถ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.222 วินาที ปรับความดังเป็น -22.5 dB (+1.1 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con2_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concrete1step1 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 2 ของถนนคอนกรีตเลียบเมือง ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.198 วินาที ปรับความดังเป็น -22.5 dB (-7.5 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con2_2":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concrete1step2 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 2 ของถนนคอนกรีตเลียบเมือง ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.265 วินาที ปรับความดังเป็น -22.5 dB (-7.7 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con2_3":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concrete1step3 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 2 ของถนนคอนกรีตเลียบเมือง ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.223 วินาที ปรับความดังเป็น -22.5 dB (-5.8 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con2_4":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concrete1step4 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 2 ของถนนคอนกรีตเลียบเมือง ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.183 วินาที ปรับความดังเป็น -22.5 dB (-7.1 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con2_5":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concrete1step5 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 2 ของถนนคอนกรีตเลียบเมือง ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.237 วินาที ปรับความดังเป็น -22.5 dB (-7.6 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con4_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concrete3step2 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 4 ของถนนคอนกรีตในหมู่บ้าน ทางเดินคอนกรีตในสวน ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.115 วินาที ปรับความดังเป็น -22.5 dB (+7.9 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con4_2":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concrete3step3 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 4 ของถนนคอนกรีตในหมู่บ้าน ทางเดินคอนกรีตในสวน ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.125 วินาที ปรับความดังเป็น -22.5 dB (+3.2 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con4_3":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concrete3step4 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 4 ของถนนคอนกรีตในหมู่บ้าน ทางเดินคอนกรีตในสวน ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.130 วินาที ปรับความดังเป็น -22.5 dB (-0.8 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con5_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concrete4step1 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 5 ของพื้นคอนกรีตในร้านสะดวกซื้อ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.155 วินาที ปรับความดังเป็น -22.5 dB (+0.3 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con5_2":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concrete4step2 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 5 ของพื้นคอนกรีตในร้านสะดวกซื้อ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.125 วินาที ปรับความดังเป็น -22.5 dB (-0.6 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con5_3":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concrete4step3 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 5 ของพื้นคอนกรีตในร้านสะดวกซื้อ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.135 วินาที ปรับความดังเป็น -22.5 dB (+0.5 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con6_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concrete5step1 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 6 ของลานคอนกรีตหน้าประตูมิติ ลานคอนกรีตหน้าร้านสะดวกซื้อ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.210 วินาที ปรับความดังเป็น -22.5 dB (-7.4 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con6_2":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concrete5step2 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 6 ของลานคอนกรีตหน้าประตูมิติ ลานคอนกรีตหน้าร้านสะดวกซื้อ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.140 วินาที ปรับความดังเป็น -22.5 dB (-6.0 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con6_3":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concrete5step3 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 6 ของลานคอนกรีตหน้าประตูมิติ ลานคอนกรีตหน้าร้านสะดวกซื้อ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.235 วินาที ปรับความดังเป็น -22.5 dB (-10.2 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5con6_4":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concrete5step4 ใช้เป็นเสียงเท้าบนคอนกรีต แบบ 6 ของลานคอนกรีตหน้าประตูมิติ ลานคอนกรีตหน้าร้านสะดวกซื้อ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.245 วินาที ปรับความดังเป็น -22.5 dB (-9.8 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5crp_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ carpet2step1 ใช้เป็นเสียงเท้าบนพรม แบบ 3 ของพรมทางเดินชั้นห้องพัก ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.245 วินาที ปรับความดังเป็น -22.5 dB (-0.9 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5crp_2":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ carpet2step2 ใช้เป็นเสียงเท้าบนพรม แบบ 3 ของพรมทางเดินชั้นห้องพัก ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.170 วินาที ปรับความดังเป็น -22.5 dB (-11.5 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5crp_3":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ carpet2step3 ใช้เป็นเสียงเท้าบนพรม แบบ 3 ของพรมทางเดินชั้นห้องพัก ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.175 วินาที ปรับความดังเป็น -22.5 dB (-10.1 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5crp_4":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ carpet2step4 ใช้เป็นเสียงเท้าบนพรม แบบ 3 ของพรมทางเดินชั้นห้องพัก ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.180 วินาที ปรับความดังเป็น -22.5 dB (-5.9 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5crp_5":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ carpet2step5 ใช้เป็นเสียงเท้าบนพรม แบบ 3 ของพรมทางเดินชั้นห้องพัก ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.175 วินาที ปรับความดังเป็น -22.5 dB (-4.9 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5dek_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ deckstep1 ใช้เป็นเสียงเท้าบนไม้ระเบียง ของพื้นไม้ระเบียงห้องพัก ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.231 วินาที ปรับความดังเป็น -22.5 dB (-10.8 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5dek_2":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ deckstep2 ใช้เป็นเสียงเท้าบนไม้ระเบียง ของพื้นไม้ระเบียงห้องพัก ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.262 วินาที ปรับความดังเป็น -22.5 dB (-10.1 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5dek_3":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ deckstep3 ใช้เป็นเสียงเท้าบนไม้ระเบียง ของพื้นไม้ระเบียงห้องพัก ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.258 วินาที ปรับความดังเป็น -22.5 dB (-12.4 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5dek_4":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ deckstep4 ใช้เป็นเสียงเท้าบนไม้ระเบียง ของพื้นไม้ระเบียงห้องพัก ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.270 วินาที ปรับความดังเป็น -22.5 dB (-9.3 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5dek_5":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ deckstep5 ใช้เป็นเสียงเท้าบนไม้ระเบียง ของพื้นไม้ระเบียงห้องพัก ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.306 วินาที ปรับความดังเป็น -22.5 dB (-12.1 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5grv_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ gravelstep1 ใช้เป็นเสียงเท้าบนกรวด แบบ 1 ของลานกรวด ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.330 วินาที ปรับความดังเป็น -22.5 dB (-2.2 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5grv_2":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ gravelstep2 ใช้เป็นเสียงเท้าบนกรวด แบบ 1 ของลานกรวด ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.350 วินาที ปรับความดังเป็น -22.5 dB (-3.6 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5grv_3":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ gravelstep3 ใช้เป็นเสียงเท้าบนกรวด แบบ 1 ของลานกรวด ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.330 วินาที ปรับความดังเป็น -22.5 dB (-3.1 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5grv_4":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ gravelstep4 ใช้เป็นเสียงเท้าบนกรวด แบบ 1 ของลานกรวด ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.265 วินาที ปรับความดังเป็น -22.5 dB (-3.0 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5grv_5":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ gravelstep5 ใช้เป็นเสียงเท้าบนกรวด แบบ 1 ของลานกรวด ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.335 วินาที ปรับความดังเป็น -22.5 dB (-2.6 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5hwd_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ hardwood1step1 ใช้เป็นเสียงเท้าบนไม้เนื้อแข็ง แบบ 1 ของพื้นไม้หลังบาร์ร้านกาแฟ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.106 วินาที ปรับความดังเป็น -22.5 dB (-10.3 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5hwd_2":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ hardwood1step2 ใช้เป็นเสียงเท้าบนไม้เนื้อแข็ง แบบ 1 ของพื้นไม้หลังบาร์ร้านกาแฟ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.106 วินาที ปรับความดังเป็น -22.5 dB (-12.7 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5hwd_3":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ hardwood1step3 ใช้เป็นเสียงเท้าบนไม้เนื้อแข็ง แบบ 1 ของพื้นไม้หลังบาร์ร้านกาแฟ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.135 วินาที ปรับความดังเป็น -22.5 dB (-6.6 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5hwd_4":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ hardwood1step4 ใช้เป็นเสียงเท้าบนไม้เนื้อแข็ง แบบ 1 ของพื้นไม้หลังบาร์ร้านกาแฟ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.115 วินาที ปรับความดังเป็น -22.5 dB (-9.7 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5hwd_5":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ hardwood1step5 ใช้เป็นเสียงเท้าบนไม้เนื้อแข็ง แบบ 1 ของพื้นไม้หลังบาร์ร้านกาแฟ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.100 วินาที ปรับความดังเป็น -22.5 dB (-8.0 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kbig1_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallbigmetal ใช้เป็นเสียงชนโลหะชิ้นใหญ่ แบบ 1 เมื่อเดินชนเกาะตู้จ่ายน้ำมันในร้านเช่ารถ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.765 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-7.1 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kbig2_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallbigmetal1 ใช้เป็นเสียงชนโลหะชิ้นใหญ่ แบบ 2 เมื่อเดินชนแผงกั้นถนนสุดเขต ปลายถนนเลียบเมืองทั้งสองข้าง ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.670 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-6.5 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kbrk_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallbrick ใช้เป็นเสียงชนอิฐ แบบ 1 เมื่อเดินชนกำแพงสุดเขตย่านรื่นรมย์ ขอบแผนที่ทั้งสี่ด้าน / ผนังในคอนโด ล็อบบี้ ทางเดิน ห้องพัก และชั้น 8 ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.200 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-5.9 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kbsh_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallbrush1 ใช้เป็นเสียงชนพุ่มไม้ แบบ 2 เมื่อเดินชนแนวพุ่มไม้ ขอบลาน สุดซอย ริมลานคอนโด และที่ว่างทั่วไป ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 1.336 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (+10.0 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kcar_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallcar ใช้เป็นเสียงชนรถยนต์ แบบ 1 เมื่อเดินชนรถยนต์ที่จอดอยู่ คือรถเช่าของเจ้า รถของผู้เล่นคนอื่น และรถที่จอดรอบนถนน ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.395 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-5.9 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kcnt_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallcounter ใช้เป็นเสียงชนเคาน์เตอร์ เมื่อเดินชนเคาน์เตอร์คิดเงินร้านสะดวกซื้อ / เคาน์เตอร์บาร์ร้านกาแฟ / เคาน์เตอร์ร้านเช่ารถ / เคาน์เตอร์นิติบุคคลในล็อบบี้คอนโด / เคาน์เตอร์ครัวในห้องพัก ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.360 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-4.8 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kcon_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallconcrete ใช้เป็นเสียงชนคอนกรีต เมื่อเดินชนกำแพงหมู่บ้านรื่นรมย์ แนวกำแพงริมถนนเลียบเมือง ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.562 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-4.5 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kdor_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ walldoor ใช้เป็นเสียงชนประตู แบบ 1 เมื่อเดินชนประตูลิฟต์ ที่ล็อบบี้ ชั้นห้องพัก และชั้น 8 / ประตูห้องพัก ชนจากทางเดินหรือจากในห้อง ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.571 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-4.4 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kfen1_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallfence ใช้เป็นเสียงชนรั้ว แบบ 1 เมื่อเดินชนรั้วเหล็กสวนสาธารณะ / รั้วบ้านเดี่ยวและทาวน์เฮาส์ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 1.335 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-3.5 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kfen2_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallfence1 ใช้เป็นเสียงชนรั้ว แบบ 2 เมื่อเดินชนรั้วลวดหนามที่ดินว่าง ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 1.240 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-2.0 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kgat_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallgate1 ใช้เป็นเสียงชนประตูรั้ว แบบ 2 เมื่อเดินชนประตูรั้วบ้านที่ล็อกอยู่ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.710 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-2.6 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kgen_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallgeneric ใช้เป็นเสียงชนทั่วไป แบบ 5 เมื่อเดินชนผนังด้านข้างและด้านหลังร้านสะดวกซื้อ ชนได้ทั้งจากในร้านและนอกร้าน / ผนังด้านข้างและด้านหลังร้านกาแฟ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.136 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-3.3 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kgls1_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallglass ใช้เป็นเสียงชนกระจก แบบ 1 เมื่อเดินชนผนังกระจกหน้าร้านกาแฟ / ผนังกระจกคอนโดด้านนอก ริมลานหน้าล็อบบี้ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.805 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-3.7 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kgls6_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallglass5 ใช้เป็นเสียงชนกระจก แบบ 6 เมื่อเดินชนผนังกระจกหน้าร้านสะดวกซื้อ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.665 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-3.0 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kgls7_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallglass6 ใช้เป็นเสียงชนกระจก แบบ 7 เมื่อเดินชนประตูกระจกล็อบบี้คอนโดตอนล็อกอยู่ หรือตอนชนจากข้างใน ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.945 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-2.9 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kgyp_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallsheetrock ใช้เป็นเสียงชนผนังยิปซัม เมื่อเดินชนผนังห้องน้ำในห้องพัก ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.345 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-3.4 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5khrn_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ vehicle_bmv_horn ใช้เป็นเสียงแตรรถ เมื่อเดินชนรถกำลังวิ่งผ่านตรงหน้า เกมไม่ให้ก้าวลงไป ไม่ได้ชนจริง ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.431 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-3.5 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kmet1_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallmetal ใช้เป็นเสียงชนโลหะ แบบ 1 เมื่อเดินชนตู้แช่เครื่องดื่มและอาหารในร้านสะดวกซื้อ / โต๊ะเตาอุ่นอาหารและเครื่องทำน้ำร้อนในร้านสะดวกซื้อ / เครื่องออกกำลังกายในห้องฟิตเนส ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.326 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (+5.5 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kmet4_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallmetal3 ใช้เป็นเสียงชนโลหะ แบบ 4 เมื่อเดินชนตู้จดหมายในล็อบบี้คอนโด ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.573 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-0.9 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kmet5_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallmetal4 ใช้เป็นเสียงชนโลหะ แบบ 5 เมื่อเดินชนผนังลิฟต์และแผงปุ่มในลิฟต์ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 1.600 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-0.1 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kmet6_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallmetal5 ใช้เป็นเสียงชนโลหะ แบบ 6 เมื่อเดินชนชั้นวางสินค้าในร้านสะดวกซื้อ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.825 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-1.1 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kpol_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallpole ใช้เป็นเสียงชนเสา เมื่อเดินชนฝักบัวข้างสระว่ายน้ำ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.341 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (+6.3 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5krai_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallrail ใช้เป็นเสียงชนราวเหล็ก เมื่อเดินชนรั้วข้างร้าน คือร้านสะดวกซื้อ ร้านกาแฟ และร้านเช่ารถ / ราวระเบียงห้องพัก ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.635 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-3.7 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5ksof_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallsofa ใช้เป็นเสียงชนโซฟา แบบ 1 เมื่อเดินชนโซฟาในห้องพัก ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.281 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (+0.2 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5ktab_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ walltable ใช้เป็นเสียงชนโต๊ะ เมื่อเดินชนโต๊ะลูกค้าในร้านกาแฟ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.305 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-0.8 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5ktil_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ walltile ใช้เป็นเสียงชนผนังกระเบื้อง เมื่อเดินชนอ่างล้างหน้าและชักโครกในห้องน้ำ / ขอบสระว่ายน้ำชั้น 8 ตรงที่ยังลงสระไม่ได้ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.124 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (+1.7 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5ktre_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ walltree ใช้เป็นเสียงชนต้นไม้ เมื่อเดินชนต้นไม้ใหญ่ในสวนสาธารณะ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.725 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (+2.1 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5ktrip_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ concrete4trip ใช้เป็นเสียงสะดุดขอบพื้นคอนกรีต แบบ 4 เมื่อเดินชนขอบเกาะกลางถนนเลียบเมือง ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.841 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-2.2 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kwal3_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wall2 ใช้เป็นเสียงชนทั่วไป แบบ 3 เมื่อเดินชนผนังสำนักงานร้านเช่ารถ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.157 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-6.3 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kwal4_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wall3 ใช้เป็นเสียงชนทั่วไป แบบ 4 เมื่อเดินชนผนังป้อมยามหมู่บ้าน ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.415 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (+2.9 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5kwod_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wallwood2 ใช้เป็นเสียงชนไม้ แบบ 2 เมื่อเดินชนเตียงในห้องพัก ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.595 วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (-1.7 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5mat_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ matstep1 ใช้เป็นเสียงเท้าบนเสื่อ ของพื้นเสื่อในห้องฟิตเนส ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.370 วินาที ปรับความดังเป็น -22.5 dB (+0.3 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5mat_2":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ matstep2 ใช้เป็นเสียงเท้าบนเสื่อ ของพื้นเสื่อในห้องฟิตเนส ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.525 วินาที ปรับความดังเป็น -22.5 dB (-2.8 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5mat_3":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ matstep3 ใช้เป็นเสียงเท้าบนเสื่อ ของพื้นเสื่อในห้องฟิตเนส ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.400 วินาที ปรับความดังเป็น -22.5 dB (-5.9 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5met_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ metal1step2 ใช้เป็นเสียงเท้าบนโลหะ แบบ 2 ของพื้นโลหะในลิฟต์ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.318 วินาที ปรับความดังเป็น -22.5 dB (-3.5 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5met_2":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ metal1step3 ใช้เป็นเสียงเท้าบนโลหะ แบบ 2 ของพื้นโลหะในลิฟต์ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.298 วินาที ปรับความดังเป็น -22.5 dB (-0.8 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5met_3":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ metal1step4 ใช้เป็นเสียงเท้าบนโลหะ แบบ 2 ของพื้นโลหะในลิฟต์ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.363 วินาที ปรับความดังเป็น -22.5 dB (-0.7 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5met_4":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ metal1step5 ใช้เป็นเสียงเท้าบนโลหะ แบบ 2 ของพื้นโลหะในลิฟต์ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.326 วินาที ปรับความดังเป็น -22.5 dB (-2.0 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5sgr_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ shortgrassstep1 ใช้เป็นเสียงเท้าบนหญ้าสั้น ของสนามหญ้าสั้นในสวน ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.385 วินาที ปรับความดังเป็น -22.5 dB (+5.3 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5sgr_2":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ shortgrassstep2 ใช้เป็นเสียงเท้าบนหญ้าสั้น ของสนามหญ้าสั้นในสวน ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.305 วินาที ปรับความดังเป็น -22.5 dB (+6.5 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5sgr_3":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ shortgrassstep3 ใช้เป็นเสียงเท้าบนหญ้าสั้น ของสนามหญ้าสั้นในสวน ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.332 วินาที ปรับความดังเป็น -22.5 dB (+6.7 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5sgr_4":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ shortgrassstep4 ใช้เป็นเสียงเท้าบนหญ้าสั้น ของสนามหญ้าสั้นในสวน ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.354 วินาที ปรับความดังเป็น -22.5 dB (+7.0 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5til1_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ tilestep1 ใช้เป็นเสียงเท้าบนกระเบื้อง แบบ 1 ของพื้นกระเบื้องห้องน้ำ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.192 วินาที ปรับความดังเป็น -22.5 dB (-4.7 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5til1_2":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ tilestep2 ใช้เป็นเสียงเท้าบนกระเบื้อง แบบ 1 ของพื้นกระเบื้องห้องน้ำ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.175 วินาที ปรับความดังเป็น -22.5 dB (-6.0 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5til1_3":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ tilestep3 ใช้เป็นเสียงเท้าบนกระเบื้อง แบบ 1 ของพื้นกระเบื้องห้องน้ำ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.338 วินาที ปรับความดังเป็น -22.5 dB (-2.6 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5til1_4":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ tilestep4 ใช้เป็นเสียงเท้าบนกระเบื้อง แบบ 1 ของพื้นกระเบื้องห้องน้ำ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.175 วินาที ปรับความดังเป็น -22.5 dB (-7.0 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5til1_5":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ tilestep5 ใช้เป็นเสียงเท้าบนกระเบื้อง แบบ 1 ของพื้นกระเบื้องห้องน้ำ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.185 วินาที ปรับความดังเป็น -22.5 dB (-2.1 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5til2_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ tile1step1 ใช้เป็นเสียงเท้าบนกระเบื้อง แบบ 2 ของลานกระเบื้องหน้าคอนโด พื้นกระเบื้องในห้องพัก พื้นกระเบื้องโถงหน้าลิฟต์ชั้น 8 พื้นกระเบื้องริมสระว่ายน้ำ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.160 วินาที ปรับความดังเป็น -22.5 dB (+1.1 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5til2_2":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ tile1step2 ใช้เป็นเสียงเท้าบนกระเบื้อง แบบ 2 ของลานกระเบื้องหน้าคอนโด พื้นกระเบื้องในห้องพัก พื้นกระเบื้องโถงหน้าลิฟต์ชั้น 8 พื้นกระเบื้องริมสระว่ายน้ำ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.160 วินาที ปรับความดังเป็น -22.5 dB (+5.2 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5til2_3":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ tile1step3 ใช้เป็นเสียงเท้าบนกระเบื้อง แบบ 2 ของลานกระเบื้องหน้าคอนโด พื้นกระเบื้องในห้องพัก พื้นกระเบื้องโถงหน้าลิฟต์ชั้น 8 พื้นกระเบื้องริมสระว่ายน้ำ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.155 วินาที ปรับความดังเป็น -22.5 dB (+3.4 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5til2_4":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ tile1step4 ใช้เป็นเสียงเท้าบนกระเบื้อง แบบ 2 ของลานกระเบื้องหน้าคอนโด พื้นกระเบื้องในห้องพัก พื้นกระเบื้องโถงหน้าลิฟต์ชั้น 8 พื้นกระเบื้องริมสระว่ายน้ำ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.155 วินาที ปรับความดังเป็น -22.5 dB (+5.2 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5til2_5":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ tile1step5 ใช้เป็นเสียงเท้าบนกระเบื้อง แบบ 2 ของลานกระเบื้องหน้าคอนโด พื้นกระเบื้องในห้องพัก พื้นกระเบื้องโถงหน้าลิฟต์ชั้น 8 พื้นกระเบื้องริมสระว่ายน้ำ ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.135 วินาที ปรับความดังเป็น -22.5 dB (+0.7 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5til3_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ tile2step1 ใช้เป็นเสียงเท้าบนกระเบื้อง แบบ 3 ของลานกระเบื้องออกกำลังกายในสวน พื้นกระเบื้องหลังเคาน์เตอร์ร้านสะดวกซื้อ พื้นกระเบื้องตรงประตูกระจก พื้นกระเบื้องล็อบบี้คอนโด ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.200 วินาที ปรับความดังเป็น -22.5 dB (+3.4 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5til3_2":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ tile2step2 ใช้เป็นเสียงเท้าบนกระเบื้อง แบบ 3 ของลานกระเบื้องออกกำลังกายในสวน พื้นกระเบื้องหลังเคาน์เตอร์ร้านสะดวกซื้อ พื้นกระเบื้องตรงประตูกระจก พื้นกระเบื้องล็อบบี้คอนโด ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.195 วินาที ปรับความดังเป็น -22.5 dB (-0.3 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5til3_3":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ tile2step3 ใช้เป็นเสียงเท้าบนกระเบื้อง แบบ 3 ของลานกระเบื้องออกกำลังกายในสวน พื้นกระเบื้องหลังเคาน์เตอร์ร้านสะดวกซื้อ พื้นกระเบื้องตรงประตูกระจก พื้นกระเบื้องล็อบบี้คอนโด ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.205 วินาที ปรับความดังเป็น -22.5 dB (+2.8 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5til3_4":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ tile2step4 ใช้เป็นเสียงเท้าบนกระเบื้อง แบบ 3 ของลานกระเบื้องออกกำลังกายในสวน พื้นกระเบื้องหลังเคาน์เตอร์ร้านสะดวกซื้อ พื้นกระเบื้องตรงประตูกระจก พื้นกระเบื้องล็อบบี้คอนโด ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.380 วินาที ปรับความดังเป็น -22.5 dB (+2.6 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5til3_5":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ tile2step5 ใช้เป็นเสียงเท้าบนกระเบื้อง แบบ 3 ของลานกระเบื้องออกกำลังกายในสวน พื้นกระเบื้องหลังเคาน์เตอร์ร้านสะดวกซื้อ พื้นกระเบื้องตรงประตูกระจก พื้นกระเบื้องล็อบบี้คอนโด ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.190 วินาที ปรับความดังเป็น -22.5 dB (+4.4 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5wod_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wood1step1 ใช้เป็นเสียงเท้าบนไม้ แบบ 1 ของพื้นไม้ในห้องพัก ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.145 วินาที ปรับความดังเป็น -22.5 dB (-3.6 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5wod_2":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wood1step2 ใช้เป็นเสียงเท้าบนไม้ แบบ 1 ของพื้นไม้ในห้องพัก ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.170 วินาที ปรับความดังเป็น -22.5 dB (-4.3 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5wod_3":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wood1step3 ใช้เป็นเสียงเท้าบนไม้ แบบ 1 ของพื้นไม้ในห้องพัก ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.195 วินาที ปรับความดังเป็น -22.5 dB (-1.9 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5wod_4":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wood1step4 ใช้เป็นเสียงเท้าบนไม้ แบบ 1 ของพื้นไม้ในห้องพัก ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.180 วินาที ปรับความดังเป็น -22.5 dB (-5.6 dB) ไม่ดัดระดับเสียง รอบ 226","r_m5wod_5":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wood1step5 ใช้เป็นเสียงเท้าบนไม้ แบบ 1 ของพื้นไม้ในห้องพัก ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว 0.175 วินาที ปรับความดังเป็น -22.5 dB (-7.0 dB) ไม่ดัดระดับเสียง รอบ 226","r_lnc0e_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ dogan_slx_idle_ext ใช้เป็นเสียงเครื่องเดินเบาฟังจากนอกรถ ของรถเช่าคันที่ 1 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ลูปทั้งไฟล์ยาว 1.109 วินาที ปรับระดับ +10.0 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc0i_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ dogan_slx_idle_int ใช้เป็นเสียงเครื่องเดินเบาฟังจากในรถ ของรถเช่าคันที่ 1 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ลูปทั้งไฟล์ยาว 1.994 วินาที ปรับระดับ +16.0 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc0o_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ dogan_slx_stop_int ใช้เป็นเสียงดับเครื่องฟังจากในรถ ของรถเช่าคันที่ 1 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.00 ถึง 2.11 ปรับระดับ +7.5 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc0p_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ dogan_slx_stop_ext ใช้เป็นเสียงดับเครื่องฟังจากนอกรถ ของรถเช่าคันที่ 1 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.00 ถึง 3.40 ปรับระดับ +14.3 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc0s_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ dogan_slx_start_int ใช้เป็นเสียงสตาร์ทเครื่องฟังจากในรถ ของรถเช่าคันที่ 1 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.00 ถึง 4.00 ปรับระดับ +4.4 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc0t_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ dogan_slx_start_ext ใช้เป็นเสียงสตาร์ทเครื่องฟังจากนอกรถ ของรถเช่าคันที่ 1 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.00 ถึง 4.00 ปรับระดับ -6.6 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc1e_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ police_car_super_idle_ext ใช้เป็นเสียงเครื่องเดินเบาฟังจากนอกรถ ของรถเช่าคันที่ 2 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ลูปทั้งไฟล์ยาว 2.904 วินาที ปรับระดับ +10.9 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc1i_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ police_car_super_idle_int ใช้เป็นเสียงเครื่องเดินเบาฟังจากในรถ ของรถเช่าคันที่ 2 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ลูปทั้งไฟล์ยาว 3.554 วินาที ปรับระดับ +16.5 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc1o_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ police_car_super_stop_int ใช้เป็นเสียงดับเครื่องฟังจากในรถ ของรถเช่าคันที่ 2 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.00 ถึง 3.73 ปรับระดับ +6.8 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc1p_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ police_car_super_stop_ext ใช้เป็นเสียงดับเครื่องฟังจากนอกรถ ของรถเช่าคันที่ 2 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.00 ถึง 1.51 ปรับระดับ +11.5 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc1s_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ vehicle_bmv_enginestart ใช้เป็นเสียงสตาร์ทเครื่องฟังจากในรถ ของรถเช่าคันที่ 2 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.03 ถึง 1.54 ปรับระดับ -3.1 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc2e_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ bmv_idle_ext ใช้เป็นเสียงเครื่องเดินเบาฟังจากนอกรถ ของรถเช่าคันที่ 3 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ลูปเฟดไขว้ภายในไฟล์ยาว 2.789 วินาที ปรับระดับ +9.9 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc2i_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ bmv_idle_int ใช้เป็นเสียงเครื่องเดินเบาฟังจากในรถ ของรถเช่าคันที่ 3 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ลูปเฟดไขว้ภายในไฟล์ยาว 1.560 วินาที ปรับระดับ +13.2 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc2o_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ bmv_stop_int ใช้เป็นเสียงดับเครื่องฟังจากในรถ ของรถเช่าคันที่ 3 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.00 ถึง 2.24 ปรับระดับ +1.5 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc2s_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ bmv_start_int ใช้เป็นเสียงสตาร์ทเครื่องฟังจากในรถ ของรถเช่าคันที่ 3 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.05 ถึง 4.05 ปรับระดับ +0.8 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc2t_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ bmv_start_ext ใช้เป็นเสียงสตาร์ทเครื่องฟังจากนอกรถ ของรถเช่าคันที่ 3 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.05 ถึง 4.05 ปรับระดับ +7.2 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc3e_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ police_car_idle_ext ใช้เป็นเสียงเครื่องเดินเบาฟังจากนอกรถ ของรถเช่าคันที่ 4 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ลูปทั้งไฟล์ยาว 1.701 วินาที ปรับระดับ +16.6 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc3i_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ police_car_idle_int ใช้เป็นเสียงเครื่องเดินเบาฟังจากในรถ ของรถเช่าคันที่ 4 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ลูปทั้งไฟล์ยาว 1.701 วินาที ปรับระดับ +26.3 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc3o_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ police_car_stop_int ใช้เป็นเสียงดับเครื่องฟังจากในรถ ของรถเช่าคันที่ 4 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.00 ถึง 0.81 ปรับระดับ +1.3 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc3p_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ police_car_stop_ext ใช้เป็นเสียงดับเครื่องฟังจากนอกรถ ของรถเช่าคันที่ 4 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.00 ถึง 1.43 ปรับระดับ +14.5 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc3s_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ police_car_start_int ใช้เป็นเสียงสตาร์ทเครื่องฟังจากในรถ ของรถเช่าคันที่ 4 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.03 ถึง 4.03 ปรับระดับ -1.8 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc3t_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ police_car_start_ext ใช้เป็นเสียงสตาร์ทเครื่องฟังจากนอกรถ ของรถเช่าคันที่ 4 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.06 ถึง 4.05 ปรับระดับ +0.3 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc4e_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ ford_engine_ext ใช้เป็นเสียงเครื่องเดินเบาฟังจากนอกรถ ของรถเช่าคันที่ 5 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ลูปเฟดไขว้ภายในไฟล์ยาว 2.421 วินาที ปรับระดับ -3.0 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc4i_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ ford_engine_int ใช้เป็นเสียงเครื่องเดินเบาฟังจากในรถ ของรถเช่าคันที่ 5 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ลูปเฟดไขว้ภายในไฟล์ยาว 2.421 วินาที ปรับระดับ +3.7 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc4o_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ ford_stop_int ใช้เป็นเสียงดับเครื่องฟังจากในรถ ของรถเช่าคันที่ 5 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.00 ถึง 0.76 ปรับระดับ +1.3 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc4p_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ ford_stop_ext ใช้เป็นเสียงดับเครื่องฟังจากนอกรถ ของรถเช่าคันที่ 5 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.00 ถึง 1.05 ปรับระดับ -4.6 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc4s_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ ford_start_int ใช้เป็นเสียงสตาร์ทเครื่องฟังจากในรถ ของรถเช่าคันที่ 5 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.04 ถึง 1.58 ปรับระดับ -0.0 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc4t_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ ford_start_ext ใช้เป็นเสียงสตาร์ทเครื่องฟังจากนอกรถ ของรถเช่าคันที่ 5 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.00 ถึง 1.58 ปรับระดับ -4.9 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc5e_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ truck_idle_ext ใช้เป็นเสียงเครื่องเดินเบาฟังจากนอกรถ ของรถเช่าคันที่ 6 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ลูปทั้งไฟล์ยาว 3.931 วินาที ปรับระดับ +4.2 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc5i_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ truck_idle_int ใช้เป็นเสียงเครื่องเดินเบาฟังจากในรถ ของรถเช่าคันที่ 6 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ลูปทั้งไฟล์ยาว 2.595 วินาที ปรับระดับ +14.5 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc5o_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ vehicle_bmv_enginestop ใช้เป็นเสียงดับเครื่องฟังจากในรถ ของรถเช่าคันที่ 6 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.00 ถึง 1.66 ปรับระดับ +18.2 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc5s_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ truck_start_int ใช้เป็นเสียงสตาร์ทเครื่องฟังจากในรถ ของรถเช่าคันที่ 6 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.00 ถึง 4.00 ปรับระดับ +7.8 dB ไม่ดัดระดับเสียง รอบ 223","r_lnc5t_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ truck_start_ext ใช้เป็นเสียงสตาร์ทเครื่องฟังจากนอกรถ ของรถเช่าคันที่ 6 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.68 ถึง 4.68 ปรับระดับ -0.0 dB ไม่ดัดระดับเสียง รอบ 223","r_lncbl_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ piscapisca ใช้เป็นไฟเลี้ยวตอนเลี้ยวรถ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.00 ถึง 0.66 ปรับระดับ +6.0 dB ไม่ดัดระดับเสียง รอบ 223","r_lncdc_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ vehicle_bmv_doorclose ใช้เป็นปิดประตูรถ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.05 ถึง 0.41 ปรับระดับ -3.6 dB ไม่ดัดระดับเสียง รอบ 223","r_lncdo_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ vehicle_bmv_dooropen ใช้เป็นเปิดประตูรถ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.11 ถึง 0.80 ปรับระดับ -0.1 dB ไม่ดัดระดับเสียง รอบ 223","r_lnchn_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ horn1 ใช้เป็นแตรรถตู้และรถบรรทุก ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.00 ถึง 0.80 ปรับระดับ +4.8 dB ไม่ดัดระดับเสียง รอบ 223","r_lnclf_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ vehicle_lowfuel ใช้เป็นเตือนน้ำมันใกล้หมด ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.01 ถึง 2.30 ปรับระดับ +4.7 dB ไม่ดัดระดับเสียง รอบ 223","r_lncrf_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ vehicle_refuel ใช้เป็นเติมน้ำมัน ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงวินาที 0.00 ถึง 5.51 ปรับระดับ -4.0 dB ไม่ดัดระดับเสียง รอบ 223","r_lncwd_1":"ไฟล์ตัวอย่างคุณภาพสูงของ Freesound 369057 car_window_open.wav โดย AndrewAlexander ใบอนุญาต CC0 (คำอธิบายของผู้บันทึก: Honda CRV power window being rolled down from interior) ใช้เป็นเสียงเปิดกระจกรถ (กระจกไฟฟ้าเลื่อนลง ฟังจากในรถ) ตัดช่วงวินาที 0.00 ถึง 3.99 ปรับระดับ +12.0 dB ไม่ดัดระดับเสียง รอบ 223","r_lncwu_1":"ไฟล์ตัวอย่างคุณภาพสูงของ Freesound 369060 car_window_close.wav โดย AndrewAlexander ใบอนุญาต CC0 (คำอธิบายของผู้บันทึก: Honda CRV power window being rolled up from interior) ใช้เป็นเสียงปิดกระจกรถ (กระจกไฟฟ้าเลื่อนขึ้น ฟังจากในรถ) ตัดช่วงวินาที 0.00 ถึง 4.31 ปรับระดับ +9.2 dB ไม่ดัดระดับเสียง รอบ 223","r_lnnm_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ newmotd ผู้บงการฟังแล้วเลือกเองเป็นเสียงประกาศจากผู้พัฒนาและประกาศจากผู้ดูแลเกม (หน้าฟังเลือกชุดที่ 10 ตัวเลือก 7) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnev_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ notify7 ผู้บงการฟังแล้วเลือกเองเป็นเสียงเปิดกิจกรรม (หน้าฟังเลือกชุดที่ 9 ตัวเลือก 22 ผู้บงการบอกว่าเหมาะกับการเปิดกิจกรรม) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnle_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ questfinished ผู้บงการฟังแล้วเลือกเองเป็นเสียงเรียนวิชาสำเร็จ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnea_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ eat_apple ผู้บงการฟังแล้วเลือกเองเป็นเสียงกินผลไม้ สมุนไพร และของกิน ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lndw_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ drink2 ผู้บงการฟังแล้วเลือกเองเป็นเสียงดื่มน้ำค้างวิญญาณและเครื่องดื่ม ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnbw_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ boiling4 ผู้บงการฟังแล้วเลือกเองเป็นเสียงปรุงโอสถสำเร็จ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnrc_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ fishcast ผู้บงการฟังแล้วเลือกเองเป็นเสียงทิ้งเบ็ดลงน้ำ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnft_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ fishsplash3 ผู้บงการฟังแล้วเลือกเองเป็นเสียงใส่ปลาลงตู้ปลา ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lntn_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ turn ผู้บงการฟังแล้วเลือกเองเป็นเสียงหันซ้ายขวา ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnra_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ chime ผู้บงการฟังแล้วเลือกเองเป็นเสียงได้ของหายาก ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnse_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ safezoneenter ผู้บงการฟังแล้วเลือกเองเป็นเสียงเข้าเขตสำนัก หุบเขาโอสถ หรืออาราม ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnmt_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ windandbirds ผู้บงการฟังแล้วเลือกเองเป็นเสียงปีนถึงยอดเขา ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnsc_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ drawpaper ผู้บงการฟังแล้วเลือกเองเป็นเสียงเรียนรู้วิชาจากคัมภีร์และรับส่งภารกิจ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lncu_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ rocksstep1 ผู้บงการฟังแล้วเลือกเองเป็นเสียงปีนขึ้นเขา ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lncd_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ ledgeland ผู้บงการฟังแล้วเลือกเองเป็นเสียงปีนลงเขา ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnrv_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ gasp_m ผู้บงการฟังแล้วเลือกเองเป็นเสียงฟื้นที่ลานเกิด ตัวละครชาย ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnrf_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ gasp_f ผู้บงการฟังแล้วเลือกเองเป็นเสียงฟื้นที่ลานเกิด ตัวละครหญิง ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lngs_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ getsword ผู้บงการฟังแล้วเลือกเองเป็นเสียงถอดอาวุธ เก็บกระบี่ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnvh_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wearvest ผู้บงการฟังแล้วเลือกเองเป็นเสียงสวมเกราะเหล็ก หยก เกล็ด หรือศิลา ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnpl_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ drawsleeping_pill ผู้บงการฟังแล้วเลือกเองเป็นเสียงกินโอสถ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnpp_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ getpaper ผู้บงการฟังแล้วเลือกเองเป็นเสียงเปิดหมวดและรายละเอียดในบันทึกการอัพเดท ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnbb_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ getbook ผู้บงการฟังแล้วเลือกเองเป็นเสียงปิดคู่มือและบันทึกการอัพเดท ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnsx_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ invselect ผู้บงการฟังแล้วเลือกเองเป็นเสียงติดตั้งวิชาลงปุ่มตัวเลข ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lntt_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ bufferswitch ผู้บงการฟังแล้วเลือกเองเป็นเสียงเปิดปิดตัวเลือก และปุ่มตามสถานการณ์ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lndd_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ delivery_drop ผู้บงการฟังแล้วเลือกเองเป็นเสียงทิ้งของ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lncm_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ gnpub ผู้บงการฟังแล้วเลือกเองเป็นเสียงส่งข้อความแชทแผนที่ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnrj_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ removejacket ผู้บงการฟังแล้วเลือกเองเป็นเสียงถอดเกราะ เสื้อผ้า และเครื่องประดับ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lncl_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ clock1 ผู้บงการฟังแล้วเลือกเองเป็นเสียงนับถอยหลัง 5 ถึง 1 วินาทีก่อนรีเซ็ตเกม ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lntp_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ teleporter_flying ผู้บงการฟังแล้วเลือกเองเป็นเสียงเคลื่อนย้ายด้วยยันต์หรือค่ายกล ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lncf_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ forge1 ผู้บงการฟังแล้วเลือกเองเป็นเสียงสร้างของสำเร็จ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnhv_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ weedfall ผู้บงการฟังแล้วเลือกเองเป็นเสียงเก็บเกี่ยวสวนสมุนไพร ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lncp_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ getcoins ผู้บงการฟังแล้วเลือกเองเป็นเสียงขายปลาและรับค่าชมตู้ปลา ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lngv_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ auctionwon ผู้บงการฟังแล้วเลือกเองเป็นเสียงประมูลสำเร็จ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnfg_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ getfish ผู้บงการฟังแล้วเลือกเองเป็นเสียงได้ปลา ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnsg_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ health_orb_stop ผู้บงการฟังแล้วเลือกเองเป็นเสียงยันต์ทำงานหรือรักษาเรียบร้อย ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lntr_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ garbagecollect ผู้บงการฟังแล้วเลือกเองเป็นเสียงล้างขยะ ผู้พัฒนาเก็บกวาดของตกพื้นทั้งเซิร์ฟเวอร์ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lngm_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ appear ผู้บงการฟังแล้วเลือกเองเป็นเสียงผู้พัฒนาเรียกตัว ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lneq_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ sworddraw ผู้บงการฟังแล้วเลือกเองเป็นเสียงสวมใส่อาวุธ ชักกระบี่ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnuq_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ removehelmet ผู้บงการฟังแล้วเลือกเองเป็นเสียงถอดอาวุธหรือของ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnwc_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wearwaterproof_vest ผู้บงการฟังแล้วเลือกเองเป็นเสียงสวมชุดผ้าหรือชุดหนัง ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnwh_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wearmedallion ผู้บงการฟังแล้วเลือกเองเป็นเสียงสวมเกราะเหล็ก หยก เกล็ด หรือศิลา ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnpo_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ energydrink ผู้บงการฟังแล้วเลือกเองเป็นเสียงกินโอสถ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnab_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ health_orb_start ผู้บงการฟังแล้วเลือกเองเป็นเสียงดูดซับหินวิญญาณหรือโอสถเพิ่มปราณ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnlv_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ levelup ผู้บงการฟังแล้วเลือกเองเป็นเสียงเลื่อนขั้น ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnbf_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ wpfail ผู้บงการฟังแล้วเลือกเองเป็นเสียงทะลวงขั้นล้มเหลว ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnsu_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ stand ผู้บงการฟังแล้วเลือกเองเป็นเสียงลุกจากการนั่งสมาธิ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnsd_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ shieldbreak ผู้บงการฟังแล้วเลือกเองเป็นเสียงเกราะปราณสลายไป ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnlg_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ welcome2 ผู้บงการฟังแล้วเลือกเองเป็นเสียงเข้าเกม ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnio_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ notify_pingping ผู้บงการฟังแล้วเลือกเองเป็นเสียงอินเทอร์เน็ตของเจ้ากลับมาเชื่อมต่อ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnif_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ lostconnection ผู้บงการฟังแล้วเลือกเองเป็นเสียงอินเทอร์เน็ตของเจ้าหลุด ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnpg_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ virandopapel ผู้บงการฟังแล้วเลือกเองเป็นเสียงเปิดคู่มือและบันทึกการอัพเดท ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnpf_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ writespace ผู้บงการฟังแล้วเลือกเองเป็นเสียงเปิดหมวดและรายละเอียดในบันทึกการอัพเดท ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnbk_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ closewoodbox ผู้บงการฟังแล้วเลือกเองเป็นเสียงปิดคู่มือและบันทึกการอัพเดท ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnss_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ colocandogancho ผู้บงการฟังแล้วเลือกเองเป็นเสียงติดตั้งวิชาลงปุ่มตัวเลข ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnpu_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ updated ผู้บงการฟังแล้วเลือกเองเป็นเสียงระบบแก้ไขอัตโนมัติแล้ว ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnrg_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ welcome1 ผู้บงการฟังแล้วเลือกเองเป็นเสียงสร้างบัญชีใหม่ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnu6_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ notify_trumpet ผู้บงการฟังแล้วเลือกเองเป็นเสียงประกาศมีการอัปเดตเกม เกมจะรีเซ็ตในอีก 60 วินาที ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnuc_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ warn3 ผู้บงการฟังแล้วเลือกเองเป็นเสียงนับถอยหลังก่อนรีเซ็ต 45 30 20 และ 10 วินาที ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnu5_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ hospitalbipe ผู้บงการฟังแล้วเลือกเองเป็นเสียงนับถอยหลังก่อนรีเซ็ต 5 4 3 2 1 วินาที ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnus_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ record ผู้บงการฟังแล้วเลือกเองเป็นเสียงกำลังบันทึกและรีเซ็ตเกม ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnmb_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ menumove ผู้บงการฟังแล้วเลือกเองเป็นเสียงเลื่อนในเมนูและกดเลือก ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnmo_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ menuopen3 ผู้บงการฟังแล้วเลือกเองเป็นเสียงเปิดเมนูและหน้าต่าง ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnmc_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ menuvolta2 ผู้บงการฟังแล้วเลือกเองเป็นเสียงปิดเมนู ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lntg_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ equipec ผู้บงการฟังแล้วเลือกเองเป็นเสียงเปิดปิดตัวเลือก และปุ่มตามสถานการณ์ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnbm_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ invmover1 ผู้บงการฟังแล้วเลือกเองเป็นเสียงเลื่อนดูของในกระเป๋า ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnpk_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ invput ผู้บงการฟังแล้วเลือกเองเป็นเสียงเก็บของเข้ากระเป๋า ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lndp_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ dragstop ผู้บงการฟังแล้วเลือกเองเป็นเสียงทิ้งของ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnby_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ cash_register ผู้บงการฟังแล้วเลือกเองเป็นเสียงจ่ายเงินซื้อของและแลกเงิน ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnsl_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ coin2 ผู้บงการฟังแล้วเลือกเองเป็นเสียงขายของได้เงิน ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnnt_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ notify_dingding ผู้บงการฟังแล้วเลือกเองเป็นเสียงแจ้งเตือนทั่วไป ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnlo_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ gamestop ผู้บงการฟังแล้วเลือกเองเป็นเสียงออกจากเกมด้วย F10 ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnbo_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ invopen ผู้บงการฟังแล้วเลือกเองเป็นเสียงเปิดกระเป๋า ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnbc_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ invclose ผู้บงการฟังแล้วเลือกเองเป็นเสียงปิดกระเป๋า ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnon_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ online ผู้บงการฟังแล้วเลือกเองเป็นเสียงผู้เล่นคนอื่นเข้าเกม ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnoff_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ offline ผู้บงการฟังแล้วเลือกเองเป็นเสียงผู้เล่นคนอื่นออกจากเกม ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnsw_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ gnsubmitted ผู้บงการฟังแล้วเลือกเองเป็นเสียงส่งข้อความแชทโลก ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnrw_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ received ผู้บงการฟังแล้วเลือกเองเป็นเสียงได้รับข้อความแชทโลก ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnsm_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ notify_text4 ผู้บงการฟังแล้วเลือกเองเป็นเสียงส่งข้อความแชทแผนที่ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnrm_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ notify6 ผู้บงการฟังแล้วเลือกเองเป็นเสียงได้รับข้อความแชทแผนที่ ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnsp_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ notify_bigbang ผู้บงการฟังแล้วเลือกเองเป็นเสียงส่งข้อความส่วนตัว ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnrp_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ pm2 ผู้บงการฟังแล้วเลือกเองเป็นเสียงได้รับข้อความส่วนตัว ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_lnst_1":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ attention ผู้บงการฟังแล้วเลือกเองเป็นเสียงส่งข้อความติดต่อทีมงาน ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222","r_mwblend_1":"Freesound เลขเสียง 158737 ชื่อ blender ice crush.wav ผู้บันทึก jackofall29 ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/158737.wav เครื่องปั่นปั่นน้ำแข็ง ตัดช่วงวินาที 0.50 ถึง 5.50 ปรับระดับ -3.0 dB รอบ 221","r_mwcfamb_1":"Freesound เลขเสียง 403065 ชื่อ MS STEREO Coffee Shop, 6 People, low chatter, refrigerator, barista movement 1.WAV ผู้บันทึก AwenAudio ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงไฟล์ฟังตัวอย่างคุณภาพสูงจาก cdn.freesound.org บรรยากาศในร้านกาแฟ ลูกค้า 6 คนคุยกันเบาๆ ตู้แช่ และบาริสต้าทำงาน ช่วงวินาที 66.00 ถึง 81.65 ทำลูป 14.453 วินาที (เฟดไขว้ 1.2 วินาทีภายในไฟล์เดียวกัน) ปรับระดับ +25.2 dB รอบ 221","r_mwcfbell_1":"Freesound เลขเสียง 209580 ชื่อ Entrance Bell ผู้บันทึก Zott820 ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงไฟล์ฟังตัวอย่างคุณภาพสูงจาก cdn.freesound.org กระดิ่งโลหะใบเล็กแขวนที่ประตูร้านดังหนึ่งครั้ง (ครั้งแรกของไฟล์) ตัดช่วงวินาที 0.00 ถึง 3.30 ปรับระดับ -5.4 dB รอบ 221","r_mwgrind_1":"Freesound เลขเสียง 539313 ชื่อ Grinder Short.wav ผู้บันทึก RobinMetzler ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงไฟล์ฟังตัวอย่างคุณภาพสูงจาก cdn.freesound.org เครื่องบดเมล็ดกาแฟของร้านบดสองช่วง (บันทึกที่เครื่องชงกาแฟ La Marzocco ของร้าน) ตัดช่วงวินาที 1.60 ถึง 5.00 ปรับระดับ -2.6 dB รอบ 221","r_mwgrind_2":"Freesound เลขเสียง 539320 ชื่อ Grinding Coffee.wav ผู้บันทึก RobinMetzler ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงไฟล์ฟังตัวอย่างคุณภาพสูงจาก cdn.freesound.org เครื่องบดเมล็ดกาแฟของร้านบดต่อเนื่อง ตัดช่วงวินาที 14.00 ถึง 19.00 ปรับระดับ +5.3 dB รอบ 221","r_mwhotw_1":"Freesound เลขเสียง 657668 ชื่อ hot_water_pouring_paper_cup_1.wav ผู้บันทึก remisshka ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงไฟล์ฟังตัวอย่างคุณภาพสูงจาก cdn.freesound.org รินน้ำร้อนลงแก้วกระดาษ ตัดช่วงวินาที 3.90 ถึง 8.40 ปรับระดับ +15.7 dB รอบ 221","r_mwlid_1":"Freesound เลขเสียง 657670 ชื่อ Paper_Cup_Closing_with_hot_water.wav ผู้บันทึก remisshka ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงไฟล์ฟังตัวอย่างคุณภาพสูงจาก cdn.freesound.org กดฝาลงบนแก้วกระดาษที่ใส่น้ำร้อนจนล็อก (กดหนึ่งครั้งแล้วฝาดีดล็อก) ตัดช่วงวินาที 18.30 ถึง 19.45 ปรับระดับ +17.3 dB รอบ 221","r_mwmilk_1":"Freesound เลขเสียง 757199 ชื่อ Drink Pouring ผู้บันทึก HenKonen ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงไฟล์ฟังตัวอย่างคุณภาพสูงจาก cdn.freesound.org รินเครื่องดื่มที่ไม่อัดลมลงแก้ว (ใช้เป็นการเทนมสดลงแก้ว) ตัดช่วงวินาที 0.20 ถึง 3.70 ปรับระดับ +6.1 dB รอบ 221","r_mwpump_1":"Freesound เลขเสียง 151735 ชื่อ Hand Sanitizer Dispenser ผู้บันทึก Eakoontz ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงไฟล์ฟังตัวอย่างคุณภาพสูงจาก cdn.freesound.org กดหัวปั๊มขวดหนึ่งครั้ง (ต้นฉบับเป็นขวดเจลล้างมือแบบหัวปั๊ม กลไกเดียวกับขวดน้ำเชื่อมหัวปั๊มของร้านกาแฟ ใช้แทนเพราะหาเสียงปั๊มน้ำเชื่อมจริงไม่พบ) ตัดช่วงวินาที 0.15 ถึง 1.40 ปรับระดับ +4.6 dB รอบ 221","r_mwshot_1":"Freesound เลขเสียง 785884 ชื่อ expresso coffee machine ผู้บันทึก bruno.auzet ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงไฟล์ฟังตัวอย่างคุณภาพสูงจาก cdn.freesound.org เครื่องชงเอสเปรสโซกำลังสกัดกาแฟ เสียงปั๊มของเครื่อง ตัดช่วงวินาที 0.20 ถึง 6.20 ปรับระดับ +13.9 dB รอบ 221","r_mwsink_1":"Freesound เลขเสียง 172753 ชื่อ Pouring_drain_1.wav ผู้บันทึก coldwellw ใบอนุญาต CC BY 3.0 ให้เครดิตผู้บันทึก coldwellw เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/172753.wav เทของเหลวทิ้งลงท่อระบายน้ำ (ใช้เป็นการเทเครื่องดื่มที่ทำเสียทิ้งลงซิงก์) ตัดช่วงวินาที 0.60 ถึง 6.20 ปรับระดับ +15.9 dB รอบ 221","r_mwsteam_1":"Freesound เลขเสียง 539317 ชื่อ Steaming Milk_short.wav ผู้บันทึก RobinMetzler ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงไฟล์ฟังตัวอย่างคุณภาพสูงจาก cdn.freesound.org ก้านสตีมของเครื่องชงกาแฟ La Marzocco สตีมนมในเหยือก ตัดช่วงวินาที 2.60 ถึง 6.20 ปรับระดับ -0.2 dB รอบ 221","r_mwsteam_2":"Freesound เลขเสียง 410748 ชื่อ MILK FROTHING.wav ผู้บันทึก simo170075 ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงไฟล์ฟังตัวอย่างคุณภาพสูงจาก cdn.freesound.org ตีฟองนมด้วยก้านสตีมสำหรับคาปูชิโน ตัดช่วงวินาที 0.25 ถึง 5.25 ปรับระดับ +14.6 dB รอบ 221","r_mwstir_1":"Freesound เลขเสียง 181716 ชื่อ stirring coffee.wav ผู้บันทึก keweldog ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/181716.wav ช้อนคนเครื่องดื่มในแก้ว ตัดช่วงวินาที 0.40 ถึง 4.40 ปรับระดับ +6.6 dB รอบ 221","r_mwair_1":"Freesound เลขเสียง 393663 ชื่อ WaHi Airbrakes blast.mp3 ผู้บันทึก chripei ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/393663.wav เบรกลมของรถบรรทุกคันใหญ่ปล่อยลมหนึ่งครั้ง บันทึกบนถนนในนิวยอร์ก ด้วย Tascam DR-07 ตัดช่วงวินาที 0.30 ถึง 1.90 ปรับระดับ +1.3 dB รอบ 220","r_mwbdo_1":"Freesound เลขเสียง 379372 ชื่อ bus_door_opening.wav ผู้บันทึก 13FPanska_Sychra_Petr ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/379372.wav ประตูรถเมล์เปิด ตัดช่วงวินาที 1.40 ถึง 2.00 ปรับระดับ +13.2 dB รอบ 220","r_mwbdo_2":"Freesound เลขเสียง 379373 ชื่อ bus_door_opening and closing at bus stop .wav ผู้บันทึก 13FPanska_Sychra_Petr ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/379373.wav ประตูรถเมล์เปิดตอนจอดที่ป้าย (ช่วงก่อนเสียงเตือนของรถ) ตัดช่วงวินาที 1.60 ถึง 3.20 ปรับระดับ +12.2 dB รอบ 220","r_mwbgo_1":"Freesound เลขเสียง 219558 ชื่อ Bus Driving Off.flac ผู้บันทึก qubodup ใบอนุญาต CC BY 3.0 ให้เครดิตผู้บันทึก qubodup เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/219558.wav รถเมล์ออกจากสถานีตอนกลางคืน ตัดช่วงวินาที 0.30 ถึง 7.30 ปรับระดับ -0.1 dB รอบ 220","r_mwbill_1":"Freesound เลขเสียง 407138 ชื่อ Counting Money (Bills).wav ผู้บันทึก contadordehistoriascast ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงไฟล์ฟังตัวอย่างคุณภาพสูงจาก cdn.freesound.org นับแบงก์ช้า หยิบแบงก์ใบเดียว ตัดช่วงวินาที 0.90 ถึง 1.50 ปรับระดับ +17.8 dB รอบ 220","r_mwbill_2":"Freesound เลขเสียง 407137 ชื่อ Counting Money faster (bills).wav ผู้บันทึก contadordehistoriascast ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงไฟล์ฟังตัวอย่างคุณภาพสูงจาก cdn.freesound.org นับแบงก์เร็ว หลายใบ ตัดช่วงวินาที 1.15 ถึง 2.65 ปรับระดับ +21.5 dB รอบ 220","r_mwbird_1":"Freesound เลขเสียง 182503 ชื่อ Birds Chirping 01 - Down small park lane ผู้บันทึก swiftoid ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/182503.wav นกร้องตามทางเดินในสวนเล็กวันแดดออก บันทึก 24 บิต 96 กิโลเฮิรตซ์ ช่วงวินาที 2.00 ถึง 11.27 ทำลูป 8.266 วินาที (เฟดไขว้ 1.0 วินาทีภายในไฟล์เดียวกัน) ปรับระดับ +3.2 dB รอบ 220","r_mwbus_1":"Freesound เลขเสียง 264309 ชื่อ Bus Passing.aif ผู้บันทึก olliehahn12 ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/264309.wav รถเมล์ขับผ่าน บันทึกที่ซิดนีย์ ด้วยไมค์ Rode NT4 และ Zoom H4n ตัดช่วงวินาที 5.05 ถึง 11.05 ยอดเสียงอยู่ที่วินาทีที่ 3.0 ของไฟล์ ปรับระดับ -1.0 dB รอบ 220","r_mwbus_2":"Freesound เลขเสียง 138247 ชื่อ Bus Passing.wav ผู้บันทึก Hupguy ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/138247.wav รถเมล์ขับผ่าน ตัดช่วงวินาที 8.32 ถึง 14.32 ยอดเสียงอยู่ที่วินาทีที่ 3.0 ของไฟล์ ปรับระดับ +17.3 dB รอบ 220","r_mwbusid_1":"Freesound เลขเสียง 54909 ชื่อ Bus Motor/Engine Sound Loop ผู้บันทึก qubodup ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/54909.wav รถเมล์จอดติดเครื่อง บันทึกด้วย Zoom H2 ช่วงวินาที 1.00 ถึง 9.74 ทำลูป 7.938 วินาที (เฟดไขว้ 0.8 วินาทีภายในไฟล์เดียวกัน) ปรับระดับ +7.4 dB รอบ 220","r_mwcool_1":"Freesound เลขเสียง 413566 ชื่อ Refrigerator Hum ผู้บันทึก p0lter ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/413566.wav ตู้เย็นหรือตู้แช่เดินเครื่อง ช่วงวินาที 2.00 ถึง 9.27 ทำลูป 6.466 วินาที (เฟดไขว้ 0.8 วินาทีภายในไฟล์เดียวกัน) ปรับระดับ +32.5 dB รอบ 220","r_mwcrick_1":"Freesound เลขเสียง 129678 ชื่อ crickets ผู้บันทึก FreethinkerAnon ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/129678.wav จิ้งหรีดร้อง ช่วงวินาที 1.00 ถึง 9.04 ทำลูป 7.439 วินาที (เฟดไขว้ 0.6 วินาทีภายในไฟล์เดียวกัน) ปรับระดับ +18.0 dB รอบ 220","r_mwloud_1":"Freesound เลขเสียง 157803 ชื่อ motorcycle passing.mp3 ผู้บันทึก SoundCollectah ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/157803.wav มอเตอร์ไซค์เสียงดังมากขับผ่านหน้าต่าง ใช้ช่วงวินาที 0.00 ถึง 5.31 เติมช่วงเงียบด้านหน้า 0.69 วินาที ยอดเสียงอยู่ที่วินาทีที่ 3.0 ของไฟล์ ปรับระดับ +10.5 dB รอบ 220","r_mwloud_2":"Freesound เลขเสียง 120145 ชื่อ hd1200.mp3 ผู้บันทึก kaldan ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/120145.wav มอเตอร์ไซค์ฮาร์เลย์รุ่นเก่าขับผ่าน บันทึกด้วย Edirol R09 ตัดช่วงวินาที 6.78 ถึง 12.78 ยอดเสียงอยู่ที่วินาทีที่ 3.0 ของไฟล์ ปรับระดับ -0.6 dB รอบ 220","r_mwphvib_1":"Freesound เลขเสียง 69585 ชื่อ CellPhoneVibrate.aif ผู้บันทึก JamesOC ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/69585.wav โทรศัพท์ Sony Ericsson W300i สั่นตอนถืออยู่ในมือ (ช่วงหลังของไฟล์) สั่น 2 ครั้ง ตัดช่วงวินาที 11.52 ถึง 13.20 ปรับระดับ +34.4 dB รอบ 220","r_mwphvib_2":"Freesound เลขเสียง 369842 ชื่อ Cell phone vibrate, in bag backpack.wav ผู้บันทึก SpliceSound ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/369842.wav โทรศัพท์ iPhone 6 สั่นอยู่ในกระเป๋าเป้ สั่น 2 ครั้ง ตัดช่วงวินาที 0.36 ถึง 3.62 ปรับระดับ +32.8 dB รอบ 220","r_mwplate_1":"Freesound เลขเสียง 321077 ชื่อ Raod Noise Over Steel Plates Bangkok.WAV ผู้บันทึก freesoundjon01 ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/321077.wav ล้อรถทับแผ่นเหล็กบนถนนในกรุงเทพฯ บันทึกด้วย Zoom H1 (รถคันแรกของไฟล์) ตัดช่วงวินาที 3.10 ถึง 4.10 ปรับระดับ +3.4 dB รอบ 220","r_mwsemi_1":"Freesound เลขเสียง 183488 ชื่อ Semi Pass.wav ผู้บันทึก ecfike ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/183488.wav รถพ่วง (semi truck) ขับผ่านบนทางหลวง ตัดช่วงวินาที 8.30 ถึง 14.30 ยอดเสียงอยู่ที่วินาทีที่ 3.0 ของไฟล์ ปรับระดับ +9.5 dB รอบ 220","r_mwsemiid_1":"Freesound เลขเสียง 21187 ชื่อ idling diesel loop.wav ผู้บันทึก cognito perceptu ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/21187.wav รถบรรทุกโม่ปูนจอดติดเครื่องเดินเบา (รถบรรทุกหนักเครื่องดีเซล ไม่ใช่รถพ่วงคันเดียวกัน) ช่วงวินาที 0.05 ถึง 1.14 ทำลูป 0.992 วินาที (เฟดไขว้ 0.1 วินาทีภายในไฟล์เดียวกัน) ปรับระดับ +4.2 dB รอบ 220","r_mwsong_1":"Freesound เลขเสียง 20012 ชื่อ HC_Toyota Pickup_Spaced Omni's.wav ผู้บันทึก stinkhorn ใบอนุญาต CC BY 3.0 ให้เครดิตผู้บันทึก stinkhorn เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/20012.wav รถกระบะโตโยต้าขับผ่าน บันทึกด้วยไมค์รอบทิศสองตัววางห่างกัน (ใช้เป็นรถสองแถว ซึ่งดัดแปลงจากรถกระบะ) ตัดช่วงวินาที 0.99 ถึง 6.99 ยอดเสียงอยู่ที่วินาทีที่ 3.0 ของไฟล์ ปรับระดับ +2.5 dB รอบ 220","r_mwsongid_1":"Freesound เลขเสียง 325808 ชื่อ Motor Loop.wav ผู้บันทึก soundjoao ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/325808.wav เครื่องดีเซลของรถตู้ บันทึกด้วย Zoom H2 (ใช้เป็นรถสองแถวจอดเดินเบา รถดีเซลขนาดเล็กชั้นเดียวกัน) ช่วงวินาที 0.05 ถึง 2.26 ทำลูป 2.012 วินาที (เฟดไขว้ 0.2 วินาทีภายในไฟล์เดียวกัน) ปรับระดับ +15.1 dB รอบ 220","r_mwtokay_1":"Freesound เลขเสียง 351301 ชื่อ gekko.mp3 ผู้บันทึก mopedmetzger ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/351301.wav เสียงตุ๊กแกร้อง 3 ครั้ง ตัดช่วงวินาที 1.05 ถึง 7.60 ปรับระดับ -1.0 dB รอบ 220","r_mwtruck_1":"Freesound เลขเสียง 134898 ชื่อ Truck Driving ผู้บันทึก jberkuta14 ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/134898.wav รถบรรทุกดัมป์ขับผ่าน ตัดช่วงวินาที 2.88 ถึง 8.88 ยอดเสียงอยู่ที่วินาทีที่ 3.0 ของไฟล์ ปรับระดับ +0.4 dB รอบ 220","r_mwtruckid_1":"Freesound เลขเสียง 134897 ชื่อ Dump Truck ผู้บันทึก jberkuta14 ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/134897.wav รถบรรทุกดัมป์จอดเดินเบารอไฟแดง ช่วงวินาที 4.20 ถึง 7.65 ทำลูป 2.953 วินาที (เฟดไขว้ 0.5 วินาทีภายในไฟล์เดียวกัน) ปรับระดับ +8.0 dB รอบ 220","r_mwtuk_1":"Freesound เลขเสียง 339682 ชื่อ 3Wheeler Starts ผู้บันทึก azdipu ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/339682.wav สามล้อเครื่อง (auto rickshaw หรือตุ๊กตุ๊ก) ติดเครื่องอยู่ ช่วงหลังสตาร์ทติดแล้ว ช่วงวินาที 18.00 ถึง 25.02 ทำลูป 6.517 วินาที (เฟดไขว้ 0.5 วินาทีภายในไฟล์เดียวกัน) ปรับระดับ +21.9 dB รอบ 220","r_mwcoin_1":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds ชุด Kenney RPG Audio (kenney.nl) เสียงบันทึกจริง ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ kenney_rpgaudio/Audio/handleCoins2.ogg ตัดช่วงวินาที 0.01 ถึง 0.34 ปรับระดับ +8.3 dB รอบ 219","r_mwphlk_1":"เสียงระบบของโทรศัพท์แอนดรอยด์จริง จากโครงการ Android Open Source Project (Copyright The Android Open Source Project) ใบอนุญาต Apache License 2.0 ผ่านคลัง github.com/aosp-mirror/platform_frameworks_base คอมมิต 1cdfff555f4a ไฟล์ data/sounds/effects/ogg/Lock.ogg ตัดช่วงวินาที 0.00 ถึง 0.22 ปรับระดับ +5.8 dB รอบ 219","r_mwphnote_1":"เสียงระบบของโทรศัพท์แอนดรอยด์จริง จากโครงการ Android Open Source Project (Copyright The Android Open Source Project) ใบอนุญาต Apache License 2.0 ผ่านคลัง github.com/aosp-mirror/platform_frameworks_base คอมมิต 1cdfff555f4a ไฟล์ data/sounds/notifications/ogg/Adara.ogg ตัดช่วงวินาที 0.00 ถึง 0.34 ปรับระดับ +0.7 dB รอบ 219","r_mwphnote_2":"เสียงระบบของโทรศัพท์แอนดรอยด์จริง จากโครงการ Android Open Source Project (Copyright The Android Open Source Project) ใบอนุญาต Apache License 2.0 ผ่านคลัง github.com/aosp-mirror/platform_frameworks_base คอมมิต 1cdfff555f4a ไฟล์ data/sounds/notifications/ogg/Tethys.ogg ตัดช่วงวินาที 0.02 ถึง 0.79 ปรับระดับ -1.1 dB รอบ 219","r_mwphring_1":"เสียงระบบของโทรศัพท์แอนดรอยด์จริง จากโครงการ Android Open Source Project (Copyright The Android Open Source Project) ใบอนุญาต Apache License 2.0 ผ่านคลัง github.com/aosp-mirror/platform_frameworks_base คอมมิต 1cdfff555f4a ไฟล์ data/sounds/ringtones/ogg/Andromeda.ogg ตัดช่วงวินาที 0.01 ถึง 1.84 ปรับระดับ +1.6 dB รอบ 219","r_mwphring_2":"เสียงระบบของโทรศัพท์แอนดรอยด์จริง จากโครงการ Android Open Source Project (Copyright The Android Open Source Project) ใบอนุญาต Apache License 2.0 ผ่านคลัง github.com/aosp-mirror/platform_frameworks_base คอมมิต 1cdfff555f4a ไฟล์ data/sounds/ringtones/ogg/Rigel.ogg ตัดช่วงวินาที 0.00 ถึง 3.26 ปรับระดับ +1.9 dB รอบ 219","r_mwphring_3":"เสียงระบบของโทรศัพท์แอนดรอยด์จริง จากโครงการ Android Open Source Project (Copyright The Android Open Source Project) ใบอนุญาต Apache License 2.0 ผ่านคลัง github.com/aosp-mirror/platform_frameworks_base คอมมิต 1cdfff555f4a ไฟล์ data/sounds/ringtones/ogg/Centaurus.ogg ตัดช่วงวินาที 0.00 ถึง 3.50 ปรับระดับ +3.1 dB รอบ 219","r_mwphtap_1":"เสียงระบบของโทรศัพท์แอนดรอยด์จริง จากโครงการ Android Open Source Project (Copyright The Android Open Source Project) ใบอนุญาต Apache License 2.0 ผ่านคลัง github.com/aosp-mirror/platform_frameworks_base คอมมิต 1cdfff555f4a ไฟล์ data/sounds/effects/ogg/KeypressStandard.ogg ตัดช่วงวินาที 0.00 ถึง 0.10 ปรับระดับ +14.3 dB รอบ 219","r_mwphtap_2":"เสียงระบบของโทรศัพท์แอนดรอยด์จริง จากโครงการ Android Open Source Project (Copyright The Android Open Source Project) ใบอนุญาต Apache License 2.0 ผ่านคลัง github.com/aosp-mirror/platform_frameworks_base คอมมิต 1cdfff555f4a ไฟล์ data/sounds/effects/ogg/KeypressReturn.ogg ตัดช่วงวินาที 0.00 ถึง 0.09 ปรับระดับ +4.6 dB รอบ 219","r_mwphun_1":"เสียงระบบของโทรศัพท์แอนดรอยด์จริง จากโครงการ Android Open Source Project (Copyright The Android Open Source Project) ใบอนุญาต Apache License 2.0 ผ่านคลัง github.com/aosp-mirror/platform_frameworks_base คอมมิต 1cdfff555f4a ไฟล์ data/sounds/effects/ogg/Unlock.ogg ตัดช่วงวินาที 0.00 ถึง 0.19 ปรับระดับ +6.1 dB รอบ 219","r_mwstrap_1":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds ชุด Kenney RPG Audio (kenney.nl) เสียงบันทึกจริง ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ kenney_rpgaudio/Audio/clothBelt.ogg ตัดช่วงวินาที 0.03 ถึง 0.72 ปรับระดับ +1.9 dB รอบ 219","r_mwstrap_2":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds ชุด Kenney RPG Audio (kenney.nl) เสียงบันทึกจริง ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ kenney_rpgaudio/Audio/clothBelt2.ogg ตัดช่วงวินาที 0.00 ถึง 0.58 ปรับระดับ +3.5 dB รอบ 219","r_mwwallet_1":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds ชุด Kenney RPG Audio (kenney.nl) เสียงบันทึกจริง ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ kenney_rpgaudio/Audio/handleSmallLeather.ogg ตัดช่วงวินาที 0.04 ถึง 0.28 ปรับระดับ +10.9 dB รอบ 219","r_mwwallet_2":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds ชุด Kenney RPG Audio (kenney.nl) เสียงบันทึกจริง ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ kenney_rpgaudio/Audio/handleSmallLeather2.ogg ตัดช่วงวินาที 0.06 ถึง 0.31 ปรับระดับ +14.1 dB รอบ 219","r_mwbar_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ G/granola bar wrapper 2.wav ตัดช่วงวินาที 0.06 ถึง 0.69 ปรับระดับ +6.5 dB รอบ 218","r_mwbar_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ G/granola bar wrapper 5.wav ตัดช่วงวินาที 0.04 ถึง 0.62 ปรับระดับ +4.0 dB รอบ 218","r_mwbinl_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ T/toilet lid closed 1.wav ตัดช่วงวินาที 0.11 ถึง 0.35 ปรับระดับ +5.3 dB รอบ 218","r_mwbinl_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ T/toilet lid closed 2.wav ตัดช่วงวินาที 0.08 ถึง 0.30 ปรับระดับ +4.3 dB รอบ 218","r_mwbinr_1":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds เสียงบันทึกจริงของ Ben Burnes ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ BB_Retail Therapy Sample Pack/Rolling Bin of Plastic 1.wav ตัดช่วงวินาที 0.00 ถึง 2.00 ปรับระดับ +2.4 dB รอบ 218","r_mwbinr_2":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds เสียงบันทึกจริงของ Ben Burnes ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ BB_Retail Therapy Sample Pack/Rolling Bin of Plastic 2.wav ตัดช่วงวินาที 0.00 ถึง 2.00 ปรับระดับ +0.5 dB รอบ 218","r_mwbotl_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ B/bottles dropped 1.wav ตัดช่วงวินาที 0.12 ถึง 1.79 ปรับระดับ -0.7 dB รอบ 218","r_mwbotl_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ B/bottles dropped 2.wav ตัดช่วงวินาที 0.01 ถึง 2.01 ปรับระดับ -1.1 dB รอบ 218","r_mwcans_1":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds เสียงบันทึกจริงของ Ben Burnes ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ Micro Pack - Small Can/Small Crushed Can - Clatter 2.wav ตัดช่วงวินาที 0.00 ถึง 1.35 ปรับระดับ -4.1 dB รอบ 218","r_mwcans_2":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds เสียงบันทึกจริงของ Ben Burnes ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ Micro Pack - Small Can/Small Can - Crush 1.wav ตัดช่วงวินาที 0.00 ถึง 1.40 ปรับระดับ -4.2 dB รอบ 218","r_mwcate_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ C/cat eating.wav ตัดช่วงวินาที 18.35 ถึง 21.35 รอบจุดที่ดังที่สุด ปรับระดับ +6.2 dB รอบ 218","r_mwcrate_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ C/crate moved around 4.wav ตัดช่วงวินาที 0.10 ถึง 2.10 ปรับระดับ +6.7 dB รอบ 218","r_mwcrate_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ C/crate moved around 5.wav ตัดช่วงวินาที 0.17 ถึง 2.17 ปรับระดับ +1.0 dB รอบ 218","r_mwcupf_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ F/filling up a cup at the sink 2.wav ตัดช่วงวินาที 0.04 ถึง 2.04 ปรับระดับ +8.4 dB รอบ 218","r_mwflash_1":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds เสียงบันทึกจริงของ Ben Burnes ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ bb - Toolbox Rummaging (Sept 2021)/Flashlight Clicky 1.wav ตัดช่วงวินาที 0.00 ถึง 1.20 ปรับระดับ -0.0 dB รอบ 218","r_mwflash_2":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds เสียงบันทึกจริงของ Ben Burnes ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ bb - Toolbox Rummaging (Sept 2021)/Flashlight Clicky 2.wav ตัดช่วงวินาที 0.00 ถึง 1.20 ปรับระดับ -0.6 dB รอบ 218","r_mwgarb_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ G/garbage pile hit 2.wav ตัดช่วงวินาที 0.10 ถึง 0.97 ปรับระดับ +5.2 dB รอบ 218","r_mwgarb_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ G/garbage pile hit 4.wav ตัดช่วงวินาที 0.14 ถึง 1.64 ปรับระดับ +2.6 dB รอบ 218","r_mwice_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ I/iced beverage in plastic cup 1.wav ตัดช่วงวินาที 0.00 ถึง 1.30 ปรับระดับ +4.4 dB รอบ 218","r_mwice_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ I/iced beverage in plastic cup 2.wav ตัดช่วงวินาที 0.00 ถึง 0.90 ปรับระดับ +4.7 dB รอบ 218","r_mwjug_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ W/water cooler pick up 1.wav ตัดช่วงวินาที 0.07 ถึง 1.42 ปรับระดับ +1.0 dB รอบ 218","r_mwjug_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ W/water cooler slam 2.wav ตัดช่วงวินาที 0.05 ถึง 1.65 ปรับระดับ -1.0 dB รอบ 218","r_mwleaf_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ L/land in leaves 1.wav ตัดช่วงวินาที 0.00 ถึง 0.57 ปรับระดับ +3.5 dB รอบ 218","r_mwleaf_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ L/land in leaves 2.wav ตัดช่วงวินาที 0.04 ถึง 0.59 ปรับระดับ +4.8 dB รอบ 218","r_mwlever_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ L/lever big 1.wav ตัดช่วงวินาที 0.10 ถึง 0.47 ปรับระดับ +1.4 dB รอบ 218","r_mwlever_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ L/lever big 2.wav ตัดช่วงวินาที 0.06 ถึง 0.33 ปรับระดับ +3.7 dB รอบ 218","r_mwmeow_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ M/meow 2.wav ตัดช่วงวินาที 0.00 ถึง 0.33 ปรับระดับ +12.0 dB รอบ 218","r_mwmeow_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ M/meow 3.wav ตัดช่วงวินาที 0.00 ถึง 0.45 ปรับระดับ +15.9 dB รอบ 218","r_mwmeow_3":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ M/meow 1.wav ตัดช่วงวินาที 0.00 ถึง 0.46 ปรับระดับ +21.5 dB รอบ 218","r_mwmeter_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ P/plastic panel open 1.wav ตัดช่วงวินาที 0.01 ถึง 0.66 ปรับระดับ +2.4 dB รอบ 218","r_mwmeter_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ P/plastic panel close 1.wav ตัดช่วงวินาที 0.07 ถึง 0.42 ปรับระดับ +0.9 dB รอบ 218","r_mwpage_1":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds เสียงบันทึกจริงของ Ben Burnes ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ bb - Books, Paper, Writing (Jan 2021)/Page Turn 1.wav ตัดช่วงวินาที 0.00 ถึง 2.00 ปรับระดับ +1.7 dB รอบ 218","r_mwpage_2":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds เสียงบันทึกจริงของ Ben Burnes ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ bb - Books, Paper, Writing (Jan 2021)/Page Turn 3.wav ตัดช่วงวินาที 0.14 ถึง 2.14 ปรับระดับ +5.9 dB รอบ 218","r_mwpage_3":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds เสียงบันทึกจริงของ Ben Burnes ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ bb - Books, Paper, Writing (Jan 2021)/Page Turn 2.wav ตัดช่วงวินาที 0.03 ถึง 2.03 ปรับระดับ +13.3 dB รอบ 218","r_mwpaper_1":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds เสียงบันทึกจริงของ Ben Burnes ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ BB_Retail Therapy Sample Pack/Shoofing Papers 1.wav ตัดช่วงวินาที 0.00 ถึง 0.98 ปรับระดับ +9.5 dB รอบ 218","r_mwpaper_2":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds เสียงบันทึกจริงของ Ben Burnes ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ BB_Retail Therapy Sample Pack/Flipping Pages 3.wav ตัดช่วงวินาที 0.01 ถึง 1.41 ปรับระดับ +4.2 dB รอบ 218","r_mwparcel_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ C/cardboard box handled 1.wav ตัดช่วงวินาที 0.15 ถึง 1.65 ปรับระดับ +9.5 dB รอบ 218","r_mwparcel_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ C/cardboard box handled 2.wav ตัดช่วงวินาที 0.10 ถึง 1.00 ปรับระดับ +11.6 dB รอบ 218","r_mwpen_1":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds เสียงบันทึกจริงของ Ben Burnes ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ bb - Books, Paper, Writing (Jan 2021)/Pen Writing 3.wav ตัดช่วงวินาที 0.19 ถึง 2.19 ปรับระดับ +12.0 dB รอบ 218","r_mwpen_2":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds เสียงบันทึกจริงของ Ben Burnes ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ bb - Books, Paper, Writing (Jan 2021)/Pen Writing 2.wav ตัดช่วงวินาที 0.00 ถึง 2.00 ปรับระดับ +20.9 dB รอบ 218","r_mwplast_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ P/plastic cascade 1.wav ตัดช่วงวินาที 0.03 ถึง 1.11 ปรับระดับ +3.1 dB รอบ 218","r_mwplast_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ P/plastic cascade 3.wav ตัดช่วงวินาที 0.00 ถึง 1.05 ปรับระดับ +2.3 dB รอบ 218","r_mwpop_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ F/fudge pop 1.wav ตัดช่วงวินาที 0.17 ถึง 1.46 ปรับระดับ +2.7 dB รอบ 218","r_mwpop_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ F/fudge pop 5.wav ตัดช่วงวินาที 0.15 ถึง 1.05 ปรับระดับ +3.3 dB รอบ 218","r_mwpop_3":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ F/fudge pop 2.wav ตัดช่วงวินาที 0.20 ถึง 0.99 ปรับระดับ +10.1 dB รอบ 218","r_mwpot_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ C/coffee pot mishandled 1.wav ตัดช่วงวินาที 0.07 ถึง 1.16 ปรับระดับ -1.9 dB รอบ 218","r_mwpot_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ C/coffee pot mishandled 3.wav ตัดช่วงวินาที 0.05 ถึง 0.75 ปรับระดับ -0.7 dB รอบ 218","r_mwpurr_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ C/cat purring.wav ตัดช่วงวินาที 1.82 ถึง 4.82 รอบจุดที่ดังที่สุด ปรับระดับ +13.6 dB รอบ 218","r_mwsack_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ G/garbage rustle 3.wav ตัดช่วงวินาที 0.13 ถึง 1.73 ปรับระดับ +0.1 dB รอบ 218","r_mwsack_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ G/garbage pile hit 1.wav ตัดช่วงวินาที 0.03 ถึง 0.93 ปรับระดับ +2.4 dB รอบ 218","r_mwsauce_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ R/ranch dressing 1.wav ตัดช่วงวินาที 0.07 ถึง 1.77 ปรับระดับ -1.1 dB รอบ 218","r_mwsauce_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ R/ranch dressing 2.wav ตัดช่วงวินาที 0.06 ถึง 1.66 ปรับระดับ +3.3 dB รอบ 218","r_mwshake_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ B/bottle with liquid shaken 2.wav ตัดช่วงวินาที 0.04 ถึง 1.54 ปรับระดับ +1.9 dB รอบ 218","r_mwshake_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ B/bottle with liquid shaken 3.wav ตัดช่วงวินาที 0.01 ถึง 1.61 ปรับระดับ +13.1 dB รอบ 218","r_mwslurp_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ S/sipping through empty straw 3.wav ตัดช่วงวินาที 0.05 ถึง 1.02 ปรับระดับ +9.1 dB รอบ 218","r_mwspray_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ S/spray bottle 1.wav ตัดช่วงวินาที 0.06 ถึง 0.43 ปรับระดับ +1.5 dB รอบ 218","r_mwspray_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ S/spray bottle 2.wav ตัดช่วงวินาที 0.01 ถึง 0.42 ปรับระดับ +1.2 dB รอบ 218","r_mwstock_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ P/plastic wrapped item set down on wood 1.wav ตัดช่วงวินาที 0.25 ถึง 0.57 ปรับระดับ +6.2 dB รอบ 218","r_mwstock_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ P/plastic wrapped item set down on wood 3.wav ตัดช่วงวินาที 0.15 ถึง 0.59 ปรับระดับ +7.7 dB รอบ 218","r_mwstock_3":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ P/plastic wrapped item set down on wood 5.wav ตัดช่วงวินาที 0.30 ถึง 0.56 ปรับระดับ +5.3 dB รอบ 218","r_mwstraw_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ P/plastic straw 1.wav ตัดช่วงวินาที 0.11 ถึง 0.57 ปรับระดับ +11.6 dB รอบ 218","r_mwtapf_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ S/sink faucet running 2.wav ตัดช่วงวินาที 1.00 ถึง 4.00 ปรับระดับ +3.5 dB รอบ 218","r_mwtoast_1":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds เสียงบันทึกจริงของ Ben Burnes ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ BB_Retail Therapy Sample Pack/Toaster 1.wav ตัดช่วงวินาที 0.00 ถึง 0.90 ปรับระดับ -1.1 dB รอบ 218","r_mwtoast_2":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds เสียงบันทึกจริงของ Ben Burnes ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ BB_Retail Therapy Sample Pack/Toaster 2.wav ตัดช่วงวินาที 0.00 ถึง 1.00 ปรับระดับ +0.3 dB รอบ 218","r_mwtong_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ S/spatulas hitting eachother 4.wav ตัดช่วงวินาที 0.13 ถึง 1.33 ปรับระดับ -1.3 dB รอบ 218","r_mwtong_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ S/spatulas hitting eachother 1.wav ตัดช่วงวินาที 0.09 ถึง 1.29 ปรับระดับ -0.9 dB รอบ 218","r_mwtray_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ T/tray open 1.wav ตัดช่วงวินาที 0.05 ถึง 0.52 ปรับระดับ +13.1 dB รอบ 218","r_mwtray_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ T/tray close 1.wav ตัดช่วงวินาที 0.03 ถึง 0.61 ปรับระดับ +2.5 dB รอบ 218","r_mwwater_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ L/liquid hit ground 1.wav ตัดช่วงวินาที 0.08 ถึง 1.75 ปรับระดับ +4.2 dB รอบ 218","r_mwwater_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ L/liquid hit ground 2.wav ตัดช่วงวินาที 0.10 ถึง 2.50 ปรับระดับ +1.9 dB รอบ 218","r_mwwipe_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ F/foam friction 2.wav ตัดช่วงวินาที 0.01 ถึง 1.05 ปรับระดับ +4.3 dB รอบ 218","r_mwwipe_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ F/foam friction 3.wav ตัดช่วงวินาที 0.04 ถึง 1.12 ปรับระดับ +5.5 dB รอบ 218","r_mwfall_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ B/body fall 10.wav เสียงร่างคนล้มลงพื้น ตัดช่วงวินาที 0.03 ถึง 1.10 ปรับระดับ +5.2 dB รอบ 216","r_mwcapc_1":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds (ใบอนุญาต CC0) คอมมิต f2b6264f9ab8 ไฟล์ BB_Retail Therapy Sample Pack/Plastic Lid 1.wav เสียงบันทึกจริงของฝาพลาสติก เสียงกระทบครั้งสุดท้าย ตัดช่วงวินาที 2.47 ถึง 2.84 ปรับระดับ +16.6 dB รอบ 215","r_mwcapo_1":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds (ใบอนุญาต CC0) คอมมิต f2b6264f9ab8 ไฟล์ BB_Retail Therapy Sample Pack/Plastic Lid 1.wav เสียงบันทึกจริงของฝาพลาสติก เสียงกระทบครั้งแรก ตัดช่วงวินาที 0.43 ถึง 0.57 ปรับระดับ +10.5 dB รอบ 215","r_mwbkid_1":"คลิปเสียงบันทึกที่ฝังในคลัง github.com/LuminaBench/lumina-sfx (PCM 24000 Hz) คอมมิต 81939e56b880 ไฟล์ recipes/_recordings/isolated-motorcycle-under-load.ts ช่วงแรก ต้นฉบับ Freesound 361407 Single Cylinder Motorcycle โดย richwise ใบอนุญาต CC0 (คลังตรวจใบอนุญาต 2026-11-21) เดินเบาราว 1,520 รอบต่อนาที ลูปจากวินาที 0.90 ยาว 2.130 วินาที เฟดไขว้ 0.25 วินาทีภายในไฟล์เดียวกัน ปรับระดับ +15.6 dB รอบ 214","r_mwbigid_1":"คลัง github.com/OrehRuoy/StimpadCode (เสียงบันทึกจริงบน Freesound ใบอนุญาต CC0) คอมมิต 5527ad31c433 ไฟล์ assets/audio/motorcycle_idle.ogg ลูปจากวินาที 0.30 ยาว 7.826 วินาที เฟดไขว้ 0.60 วินาทีภายในไฟล์เดียวกัน ปรับระดับ +0.4 dB รอบ 213","r_mwbkhorn_1":"คลัง github.com/Serious-Sam97/yutopia (ตัดจากเสียงบันทึกจริงบน Freesound ใบอนุญาต CC0) คอมมิต ee85c274bd01 ไฟล์ apps/client/public/sfx/cars/horn-small-a1.mp3 ตัดช่วงวินาที 0.00 ถึง 0.55 ปรับระดับ +2.6 dB รอบ 213","r_mwbkhorn_2":"คลัง github.com/Serious-Sam97/yutopia (ตัดจากเสียงบันทึกจริงบน Freesound ใบอนุญาต CC0) คอมมิต ee85c274bd01 ไฟล์ apps/client/public/sfx/cars/horn-small-a2.mp3 ตัดช่วงวินาที 0.00 ถึง 0.58 ปรับระดับ +1.9 dB รอบ 213","r_mwtwoid_1":"คลัง github.com/Serious-Sam97/yutopia (ตัดจากเสียงบันทึกจริงบน Freesound ใบอนุญาต CC0) คอมมิต ee85c274bd01 ไฟล์ apps/client/public/sfx/cars/engines/two-a-off-ex-3.mp3 ลูปจากวินาที 0.00 ยาว 0.930 วินาที เฟดไขว้ 0.15 วินาทีภายในไฟล์เดียวกัน ปรับระดับ +9.7 dB รอบ 213","r_mwtwomv_1":"คลัง github.com/Serious-Sam97/yutopia (ตัดจากเสียงบันทึกจริงบน Freesound ใบอนุญาต CC0) คอมมิต ee85c274bd01 ไฟล์ apps/client/public/sfx/cars/engines/two-a-on-ex-3.mp3 ลูปจากวินาที 0.00 ยาว 0.469 วินาที เฟดไขว้ 0.08 วินาทีภายในไฟล์เดียวกัน ปรับระดับ +10.1 dB รอบ 213","r_mwtworv_1":"คลัง github.com/Serious-Sam97/yutopia (ตัดจากเสียงบันทึกจริงบน Freesound ใบอนุญาต CC0) คอมมิต ee85c274bd01 ไฟล์ apps/client/public/sfx/cars/engines/two-c-on-ex-4.mp3 ลูปจากวินาที 0.00 ยาว 0.413 วินาที เฟดไขว้ 0.08 วินาทีภายในไฟล์เดียวกัน ปรับระดับ +6.8 dB รอบ 213","r_mwtwost_1":"คลัง github.com/Serious-Sam97/yutopia (ตัดจากเสียงบันทึกจริงบน Freesound ใบอนุญาต CC0) คอมมิต ee85c274bd01 ไฟล์ apps/client/public/sfx/cars/start-two-a1.mp3 ตัดช่วงวินาที 0.00 ถึง 3.60 ปรับระดับ +2.7 dB รอบ 213","r_mwcan_1":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ Micro Pack - Small Can/Small Can - Pluck Tab 1.wav ตัดช่วงวินาที 0.00 ถึง 1.00 ปรับระดับ +15.5 dB รอบ 212","r_mwcan_2":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ Micro Pack - Small Can/Small Can - Pluck Tab 2.wav ตัดช่วงวินาที 0.00 ถึง 0.20 ปรับระดับ +4.9 dB รอบ 212","r_mwfizz_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ A/air duster 1.wav ตัดช่วงวินาที 0.04 ถึง 0.28 ปรับระดับ +1.2 dB รอบ 212","r_mwfizz_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ A/air duster 2.wav ตัดช่วงวินาที 0.02 ถึง 0.42 ปรับระดับ +2.0 dB รอบ 212","r_mwspoon_1":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ BB_Retail Therapy Sample Pack/Silverware 1.wav ตัดช่วงวินาที 0.00 ถึง 0.80 ปรับระดับ +2.6 dB รอบ 212","r_mwspoon_2":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ BB_Retail Therapy Sample Pack/Silverware 2.wav ตัดช่วงวินาที 0.00 ถึง 0.80 ปรับระดับ -2.9 dB รอบ 212","r_mwspoon_3":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ BB_Retail Therapy Sample Pack/Silverware 3.wav ตัดช่วงวินาที 0.00 ถึง 0.80 ปรับระดับ -3.2 dB รอบ 212","r_mwbalc_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ S/sliding door large close 1.wav ตัดช่วงวินาที 0.61 ถึง 3.69 ปรับระดับ +4.4 dB รอบ 211","r_mwbalo_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ S/sliding door large open 1.wav ตัดช่วงวินาที 0.04 ถึง 2.19 ปรับระดับ +8.3 dB รอบ 211","r_mwbed_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ S/sit down on squeaky couch 1.wav ตัดช่วงวินาที 0.05 ถึง 0.51 ปรับระดับ +13.5 dB รอบ 211","r_mwbed_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ F/foam friction 1.wav ตัดช่วงวินาที 0.04 ถึง 0.79 ปรับระดับ +2.1 dB รอบ 211","r_mwclick_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ C/clicky button 1.wav ตัดช่วงวินาที 0.03 ถึง 0.30 ปรับระดับ -1.7 dB รอบ 211","r_mwdcls_1":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ 100-CC0-SFX/door_close_01.ogg ตัดช่วงวินาที 0.03 ถึง 0.40 ปรับระดับ -3.5 dB รอบ 211","r_mwdcls_2":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ 100-CC0-SFX/door_close_02.ogg ตัดช่วงวินาที 0.01 ถึง 0.56 ปรับระดับ -3.0 dB รอบ 211","r_mwding_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ O/oven ding 2.wav ตัดช่วงวินาที 0.08 ถึง 1.73 ปรับระดับ -1.5 dB รอบ 211","r_mwdopn_1":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ 100-CC0-SFX/door_open.ogg ตัดช่วงวินาที 0.04 ถึง 0.36 ปรับระดับ -2.4 dB รอบ 211","r_mwfill_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ F/filling up a cup at the sink 1.wav ตัดช่วงวินาที 0.09 ถึง 4.53 ปรับระดับ +1.7 dB รอบ 211","r_mwflush_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ T/toilet flushing lid up 1.wav ตัดช่วงวินาที 0.30 ถึง 12.86 ปรับระดับ -1.1 dB รอบ 211","r_mwfrdg_1":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ bb - Fans and Drones (Jul 2021)/Refridgerator.wav ลูปจากวินาที 5.00 ยาว 7.308 วินาที เฟดไขว้ 0.60 วินาทีภายในไฟล์เดียวกัน ปรับระดับ +20.7 dB รอบ 211","r_mwfscan_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ B/beep 3.wav ตัดช่วงวินาที 0.01 ถึง 0.20 ปรับระดับ +4.9 dB รอบ 211","r_mwkey_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ B/button pressed 1.wav ตัดช่วงวินาที 0.04 ถึง 0.34 ปรับระดับ +7.2 dB รอบ 211","r_mwkey_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ B/button pressed 10.wav ตัดช่วงวินาที 0.00 ถึง 0.24 ปรับระดับ +8.0 dB รอบ 211","r_mwkey_3":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ B/button pressed 11.wav ตัดช่วงวินาที 0.02 ถึง 0.52 ปรับระดับ +6.0 dB รอบ 211","r_mwlatch_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ S/security system latch 1.wav ตัดช่วงวินาที 0.19 ถึง 0.95 ปรับระดับ +1.0 dB รอบ 211","r_mwlatch_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ S/security system latch 2.wav ตัดช่วงวินาที 0.12 ถึง 1.14 ปรับระดับ -0.6 dB รอบ 211","r_mwlftc_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ E/elevator door close 1.wav ตัดช่วงวินาที 0.04 ถึง 2.52 ปรับระดับ +13.1 dB รอบ 211","r_mwlfto_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ E/elevator door open 1.wav ตัดช่วงวินาที 0.06 ถึง 2.65 ปรับระดับ +5.6 dB รอบ 211","r_mwltof_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ L/light switch off.wav ตัดช่วงวินาที 0.01 ถึง 0.31 ปรับระดับ +6.0 dB รอบ 211","r_mwlton_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ L/light switch on.wav ตัดช่วงวินาที 0.01 ถึง 0.18 ปรับระดับ -2.7 dB รอบ 211","r_mwmbox_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ M/metal latch 1.wav ตัดช่วงวินาที 0.07 ถึง 0.56 ปรับระดับ +0.2 dB รอบ 211","r_mwmwc_1":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ 100-CC0-SFX/microwave_door_close.ogg ตัดช่วงวินาที 0.04 ถึง 0.62 ปรับระดับ -3.1 dB รอบ 211","r_mwmwh_1":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ bb - Fans and Drones (Jul 2021)/Microwave.wav ลูปจากวินาที 5.00 ยาว 6.082 วินาที เฟดไขว้ 0.60 วินาทีภายในไฟล์เดียวกัน ปรับระดับ +12.4 dB รอบ 211","r_mwmwo_1":"คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds ใบอนุญาต CC0 สาธารณสมบัติ คอมมิต f2b6264f9ab8 ไฟล์ 100-CC0-SFX/microwave_door_open.ogg ตัดช่วงวินาที 0.00 ถึง 0.71 ปรับระดับ -0.4 dB รอบ 211","r_mwpool_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ A/ambience - pool and pump.wav ลูปจากวินาที 0.50 ยาว 7.167 วินาที เฟดไขว้ 0.60 วินาทีภายในไฟล์เดียวกัน ปรับระดับ +16.6 dB รอบ 211","r_mwrise_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ B/body get up 1.wav ตัดช่วงวินาที 0.01 ถึง 1.42 ปรับระดับ +24.8 dB รอบ 211","r_mwshwr_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ S/shower.wav ลูปจากวินาที 2.00 ยาว 8.181 วินาที เฟดไขว้ 0.60 วินาทีภายในไฟล์เดียวกัน ปรับระดับ +12.7 dB รอบ 211","r_mwsofa_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ S/sitting on couch 1.wav ตัดช่วงวินาที 0.00 ถึง 0.85 ปรับระดับ +16.0 dB รอบ 211","r_mwswim_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ W/water sounds 2.wav ตัดช่วงวินาที 2.88 ถึง 5.38 รอบจุดที่ดังที่สุด ปรับระดับ -1.0 dB รอบ 211","r_mwswim_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ W/water sounds 5.wav ตัดช่วงวินาที 0.00 ถึง 2.50 รอบจุดที่ดังที่สุด ปรับระดับ +2.6 dB รอบ 211","r_mwswim_3":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ W/water sounds 6.wav ตัดช่วงวินาที 5.45 ถึง 7.95 รอบจุดที่ดังที่สุด ปรับระดับ -1.8 dB รอบ 211","r_mwswim_4":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ W/water sounds 8.wav ตัดช่วงวินาที 1.59 ถึง 4.09 รอบจุดที่ดังที่สุด ปรับระดับ +3.3 dB รอบ 211","r_mwtap_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ S/sink faucet running 1.wav ตัดช่วงวินาที 0.05 ถึง 6.55 ปรับระดับ +3.2 dB รอบ 211","r_mwtvof_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ T/tube tv turn off 1.wav ตัดช่วงวินาที 0.09 ถึง 0.36 ปรับระดับ -0.8 dB รอบ 211","r_mwtvon_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ T/tube tv turn on 1.wav ตัดช่วงวินาที 0.00 ถึง 1.92 ปรับระดับ +2.4 dB รอบ 211","r_mwvent_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ V/ventilation hum.wav ลูปจากวินาที 0.50 ยาว 6.859 วินาที เฟดไขว้ 0.60 วินาทีภายในไฟล์เดียวกัน ปรับระดับ +17.0 dB รอบ 211","r_mwtbrk_1":"BigSoundBank.com เสียงหมายเลข 2368 Screeching tires 1 ใบอนุญาต CC0 สาธารณสมบัติ (ไฟล์ดิบตั้งชื่อแบบ BigSoundBank) ผ่านคลัง github.com/Harshit17x/Slop-Drift คอมมิต eeebfd5e2e9d ไฟล์ car-sound/VEHSkid_Screeching tires 1 (ID 2368)_BigSoundBank.com.wav ไฟล์ดิบ 2.152 วินาที 48 kHz 24 บิต ตัดช่วง 0.037 ถึง 2.152 วินาทีของไฟล์นั้น ปรับระดับ -1.7 dB รอบ 210","r_mwthorn_1":"ไฟล์ตัดในคลัง github.com/smarty-kiki/game ซึ่งประกาศ CC0 ทุกไฟล์และจดที่มาไว้ในไฟล์ site/games/bilibili-theft-auto/licenses/audio-sfx-CC0.md คอมมิต c5e4dbd5cb15 ไฟล์ site/games/bilibili-theft-auto/audio/sfx/horn_car_4.ogg ต้นฉบับ Freesound 734253 Car Horn โดย yfjesse ใบอนุญาต CC0 (ผู้ทำคลังตัดช่วง 0.00 ถึง 0.70 วินาที) ตัดช่วง 0.000 ถึง 0.405 วินาทีของไฟล์นั้น ปรับระดับ -0.4 dB รอบ 210","r_mwtidle_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ A/ambience - car sedan idling.wav ช่วง 30.000 ถึง 46.880 วินาที ทำลูป 15.880 วินาที (เฟดไขว้ 1 วินาทีภายในไฟล์เดียวกัน) ปรับระดับ +20.4 dB รอบ 210","r_mwtmid_1":"ไฟล์ตัดในคลัง github.com/smarty-kiki/game ซึ่งประกาศ CC0 ทุกไฟล์และจดที่มาไว้ในไฟล์ site/games/bilibili-theft-auto/licenses/audio-sfx-CC0.md คอมมิต c5e4dbd5cb15 ไฟล์ site/games/bilibili-theft-auto/audio/sfx/eng_moto_idle.ogg ต้นฉบับ Freesound 362941 ignition, engine start, idle, motorcycle, bike, CB400 vtec 3 โดย AlexanderChe ใบอนุญาต CC0 (ผู้ทำคลังตัดวินาที 21 ถึง 30 ทำเป็นลูป) ใช้ทั้งไฟล์เป็นลูป 9.000 วินาที (รอยต่อเดิมกระโดด 0.0327 ไม่เกินการกระโดดปกติ 0.1109) ปรับระดับ +4.8 dB รอบ 210","r_mwtmop_1":"คลิปเสียงบันทึกที่ฝังในคลัง github.com/LuminaBench/lumina-sfx (PCM 22050 Hz) คอมมิต 81939e5 ไฟล์ recipes/_recordings/small-motorbike-road-pass.ts ต้นฉบับ Freesound 828204 Small Motorbike Passing By โดย IENBA ใบอนุญาต CC0 (คลังตรวจใบอนุญาต 2026-11-21) ใช้ทั้งคลิป 3.850 วินาที เติมความเงียบด้านหน้า 1.544 วินาที ปรับระดับ +0.1 dB รอบ 210","r_mwac_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ A/ambience - air conditioner.wav ช่วง 20 ถึง 32 วินาที ทำลูป 10 วินาที รอบ 209","r_mwbag_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ P/plastic wrapped item being handled 3.wav รอบ 209","r_mwbag_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ P/plastic wrapped item being handled 5.wav รอบ 209","r_mwbeep_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ B/beep 1.wav รอบ 209","r_mwbeep_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ B/beep 2.wav รอบ 209","r_mwbox_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ P/plastic case opened.wav รอบ 209","r_mwchime_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ D/ding 3.wav รอบ 209","r_mwchips_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ B/bag of tortilla chips 1.wav รอบ 209","r_mwchips_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ B/bag of tortilla chips 2.wav รอบ 209","r_mwcloth_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ C/clothing movement 10.wav รอบ 209","r_mwcloth_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ C/clothes ruffle 1.wav รอบ 209","r_mwcloth_3":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ C/clothes ruffle 2.wav รอบ 209","r_mwdrink_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ D/drinking and swallowing 2.wav รอบ 209","r_mwdrink_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ D/drinking and swallowing 3.wav รอบ 209","r_mwgetup_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ B/body get up 3.wav รอบ 209","r_mwgulp_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ G/gulp 1.wav รอบ 209","r_mwknock_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ D/door knock 1.wav รอบ 209","r_mwknock_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ D/door knock 3.wav รอบ 209","r_mwlitter_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ P/paper crunchy 1.wav รอบ 209","r_mwlitter_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ P/paper crunchy 3.wav รอบ 209","r_mwmicro_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ O/oven ding 1.wav รอบ 209","r_mwpickb_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ G/glass taken off shelf 1.wav รอบ 209","r_mwpickb_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ G/glass taken off shelf 3.wav รอบ 209","r_mwpickb_3":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ G/glass taken off shelf 5.wav รอบ 209","r_mwpickp_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ P/plastic wrapped item lifted off wood 1.wav รอบ 209","r_mwpickp_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ P/plastic wrapped item lifted off wood 4.wav รอบ 209","r_mwpickp_3":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ P/plastic wrapped item lifted off wood 5.wav รอบ 209","r_mwpour_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ W/water pouring into glass 3.wav รอบ 209","r_mwput_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ P/plastic wrapped item set down on wood 2.wav รอบ 209","r_mwput_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ J/juice bottle set down 1.wav รอบ 209","r_mwrcpt_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ P/paper handled 1.wav รอบ 209","r_mwrustle_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ G/garbage rustle 1.wav รอบ 209","r_mwrustle_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ G/garbage rustle 4.wav รอบ 209","r_mwrustle_3":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ G/garbage rustle 5.wav รอบ 209","r_mwsdoor_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ S/sliding door large open 2.wav รอบ 209","r_mwsdoor_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ S/sliding door large open 3.wav รอบ 209","r_mwsip_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ S/sipping 1.wav รอบ 209","r_mwsip_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ S/sipping 4.wav รอบ 209","r_mwwrap_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ G/granola bar wrapper 1.wav รอบ 209","r_mwwrap_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ G/granola bar wrapper 4.wav รอบ 209","r_mwcar_4":"Moodist (github.com/remvze/moodist) ใบอนุญาต Pixabay Content License หรือ CC0 ไฟล์ moodist public/sounds/urban/road.mp3 ช่วง 29.62 ถึง 35.62 วินาที รอบ 207","r_mwcar_5":"Moodist (github.com/remvze/moodist) ใบอนุญาต Pixabay Content License หรือ CC0 ไฟล์ moodist public/sounds/urban/road.mp3 ช่วง 41.38 ถึง 47.38 วินาที รอบ 207","r_mwcar_6":"Moodist (github.com/remvze/moodist) ใบอนุญาต Pixabay Content License หรือ CC0 ไฟล์ moodist public/sounds/urban/road.mp3 ช่วง 49.12 ถึง 55.12 วินาที รอบ 207","r_mwcar_7":"Moodist (github.com/remvze/moodist) ใบอนุญาต Pixabay Content License หรือ CC0 ไฟล์ moodist public/sounds/urban/road.mp3 ช่วง 79.38 ถึง 85.38 วินาที รอบ 207","r_mwroad_1":"Moodist (github.com/remvze/moodist) ใบอนุญาต Pixabay Content License หรือ CC0 ไฟล์ moodist public/sounds/urban/highway.mp3 ช่วง 69 ถึง 86 วินาที ทำลูป 16 วินาที รอบ 207","r_mwgate_1":"rubberduck (opengameart.org) ชุด 50 CC0 Sci-Fi SFX ใบอนุญาต CC0 ไฟล์ 50-cc0-sci-fi-sfx/teleport_02.ogg รอบ 206","r_mwgate_2":"rubberduck (opengameart.org) ชุด 50 CC0 Sci-Fi SFX ใบอนุญาต CC0 ไฟล์ 50-cc0-sci-fi-sfx/teleport_01.ogg รอบ 206","r_mwcar_1":"Moodist (github.com/remvze/moodist) ใบอนุญาต Pixabay Content License หรือ CC0 ไฟล์ moodist public/sounds/urban/road.mp3 ช่วง 0.88 ถึง 6.88 วินาที รอบ 207","r_mwcar_2":"Moodist (github.com/remvze/moodist) ใบอนุญาต Pixabay Content License หรือ CC0 ไฟล์ moodist public/sounds/urban/road.mp3 ช่วง 8.88 ถึง 14.88 วินาที รอบ 207","r_mwcar_3":"Moodist (github.com/remvze/moodist) ใบอนุญาต Pixabay Content License หรือ CC0 ไฟล์ moodist public/sounds/urban/road.mp3 ช่วง 22.62 ถึง 28.62 วินาที รอบ 207","r_mwmoto_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ A/ambience - motorcycle speeding off.wav ช่วง 6.5 ถึง 18.0 วินาที รอบ 206","r_mwcdoor_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ C/car sedan door shut 1.wav รอบ 206","r_mwcdoor_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ C/car sedan door shut 3.wav รอบ 206","r_mwcdoor_3":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ C/car sedan door shut 5.wav รอบ 206","r_mwlock_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ C/car mazda locked 1.wav รอบ 206","r_mwlock_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ C/car mazda locked 2.wav รอบ 206","r_mwscro_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ S/screen door open 1.wav รอบ 206","r_mwscro_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ S/screen door open 2.wav รอบ 206","r_mwscrc_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ S/screen door close 1.wav รอบ 206","r_mwscrc_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ S/screen door close 2.wav รอบ 206","r_mwamb_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไฟล์ A/ambience - woods near suburbs.wav ช่วง 50 ถึง 62 วินาที รอบ 206","r_s5kettle_1":"rubberduck (opengameart.org) ชุด 100 CC0 SFX ใบอนุญาต CC0 100-CC0-SFX/pot_01.ogg รอบ 205","r_s5kettle_2":"rubberduck (opengameart.org) ชุด 100 CC0 SFX ใบอนุญาต CC0 100-CC0-SFX/pot_02.ogg รอบ 205","r_s5rinse_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) L/liquid pouring 1.wav รอบ 205","r_s5rinse_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) L/liquid pouring 7.wav รอบ 205","r_s5pour_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) W/water pouring into glass 2.wav รอบ 205","r_s5pour_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) L/liquid pouring 6.wav รอบ 205","r_s5fill_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) L/liquid pouring 2.wav รอบ 205","r_s5fill_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) L/liquid pouring 3.wav รอบ 205","r_s5lid_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) T/teapot handled 7.wav รอบ 205","r_s5lid_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) T/teapot handled 8.wav รอบ 205","r_s5lid_3":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) T/teapot handled 11.wav รอบ 205","r_s5lid_4":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) T/teapot handled 32.wav รอบ 205","r_s5pot_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) T/teapot on table 11.wav รอบ 205","r_s5pot_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) T/teapot on table 12.wav รอบ 205","r_s5pot_3":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) T/teapot on table 14.wav รอบ 205","r_s5serve_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) T/teapot on table 8.wav รอบ 205","r_s5serve_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) T/teapot on table 9.wav รอบ 205","r_s5serve_3":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) T/teapot on table 15.wav รอบ 205","r_s5serve_4":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) T/teapot on table 17.wav รอบ 205","r_s5tap_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) T/teapot on table 3.wav รอบ 205","r_s5tap_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) T/teapot on table 6.wav รอบ 205","r_s5tap_3":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) T/teapot on table 7.wav รอบ 205","r_s5plate_1":"rubberduck (opengameart.org) ชุด 100 CC0 SFX ใบอนุญาต CC0 100-CC0-SFX/dishes_01.ogg รอบ 205","r_s5plate_2":"rubberduck (opengameart.org) ชุด 100 CC0 SFX ใบอนุญาต CC0 100-CC0-SFX/dishes_02.ogg รอบ 205","r_s5plate_3":"rubberduck (opengameart.org) ชุด 100 CC0 SFX ใบอนุญาต CC0 100-CC0-SFX/dishes_03.ogg รอบ 205","r_s5plate_4":"rubberduck (opengameart.org) ชุด 100 CC0 SFX ใบอนุญาต CC0 100-CC0-SFX/dishes_04.ogg รอบ 205","r_s5drop_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) O/object dropped in water 1.wav รอบ 205","r_s5drop_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) O/object dropped in water 2.wav รอบ 205","r_s5drop_3":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) O/object dropped in water 4.wav รอบ 205","r_s5drop_4":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) O/object dropped in water 5.wav รอบ 205","r_s5bell_1":"rubberduck (opengameart.org) ชุด 100 CC0 SFX ใบอนุญาต CC0 100-CC0-SFX/bell_01.ogg รอบ 205","r_s5sit_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) S/sit down on squeaky couch 4.wav รอบ 205","r_s5sit_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) S/sit down on squeaky couch 5.wav รอบ 205","r_s5sit_3":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) S/sit down on squeaky couch 7.wav รอบ 205","r_s5sit_4":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) S/sit down on squeaky couch 8.wav รอบ 205","r_s5tip_1":"rubberduck (opengameart.org) ชุด 80 CC0 RPG SFX ใบอนุญาต CC0 80-CC0-RPG-SFX/item_coins_02.ogg รอบ 205","r_s5tip_2":"rubberduck (opengameart.org) ชุด 80 CC0 RPG SFX ใบอนุญาต CC0 80-CC0-RPG-SFX/item_coins_03.ogg รอบ 205","r_s5clap_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) W/wood hitting tree 9.wav รอบ 205","r_s5clap_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) W/wood hitting tree 2.wav รอบ 205","r_s5wood_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) W/wood hitting tree 4.wav รอบ 205","r_s5wood_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) W/wood hitting tree 8.wav รอบ 205","r_s5wood_3":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) W/wood hitting tree 11.wav รอบ 205","r_s5dump_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) P/pouring water down sink 1.wav รอบ 205","r_s5dump_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) P/pouring water down sink 4.wav รอบ 205","r_s5open_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) S/sliding door large open 2.wav รอบ 205","r_s5open_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) S/sliding door large open 3.wav รอบ 205","r_s5close_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) S/sliding door large close 2.wav รอบ 205","r_s5close_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) S/sliding door large close 3.wav รอบ 205","r_s5bath_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) B/bath getting into.wav รอบ 205","r_s5bathw_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) B/bath sounds.wav รอบ 205","r_s5crate_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) C/crate moved around 3.wav รอบ 205","r_s5crate_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) C/crate moved around 1.wav รอบ 205","r_s5clay_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) S/squishy and wet 1.wav รอบ 205","r_s5clay_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) S/squishy and wet 2.wav รอบ 205","r_s5weave_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) W/wood scrape 3.wav รอบ 205","r_s5weave_2":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) W/wood scrape 5.wav รอบ 205","r_s5scrape_1":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) S/scraping across floor 3.wav รอบ 205","r_s5boil_1":"rubberduck (opengameart.org) ชุด 30 CC0 SFX Loops ใบอนุญาต CC0 30-cc0-sfx-loops/water_boiling.ogg รอบ 205","r_st_dirt_201":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep dirt 1.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_dirt_202":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep dirt 2.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_dirt_203":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep dirt 8.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_dirt_204":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep dirt 9.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_dirt_205":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep dirt 14.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_dirt_206":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep dirt 17.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_dirt_207":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep dirt 18.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_dirt_208":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep dirt 28.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_grass_201":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep grass 3.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_grass_202":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep grass 12.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_grass_203":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep grass 16.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_grass_204":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep grass 17.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_grass_205":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep grass 24.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_grass_206":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep grass 27.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_grass_207":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep grass 28.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_grass_208":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep grass 32.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_leaves_201":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep leaves 6.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_leaves_202":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep leaves 8.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_leaves_203":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep leaves 15.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_leaves_204":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep leaves 16.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_leaves_205":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep leaves 17.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_leaves_206":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep leaves 32.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_leaves_207":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep leaves 41.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_leaves_208":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep leaves 42.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_dryleaf_201":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep leaves 9.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_dryleaf_202":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep leaves 18.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_dryleaf_203":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep leaves 26.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_dryleaf_204":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep leaves 31.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_dryleaf_205":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep leaves 33.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_dryleaf_206":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep leaves 35.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_dryleaf_207":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep leaves 40.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_dryleaf_208":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep leaves 43.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_woods_201":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep grass and leaves 1.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_woods_202":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep grass and leaves 4.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_woods_203":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep grass and leaves 5.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_woods_204":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep grass and leaves 7.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_woods_205":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep grass and leaves 10.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_woods_206":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep grass and leaves 11.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_woods_207":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep grass and leaves 13.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_woods_208":"FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) F/footstep grass and leaves 19.wav ก้าวเต็มทั้งก้าว รอบ 204","r_st_water_201":"Nox_Sound (freesound CC0) เสียงเท้าเดินในน้ำตื้นชุดเดิม r_st_water_1 ตัดช่วงก่อนน้ำกระเซ็นให้สั้นลง รอบ 204","r_st_water_202":"Nox_Sound (freesound CC0) เสียงเท้าเดินในน้ำตื้นชุดเดิม r_st_water_2 ตัดช่วงก่อนน้ำกระเซ็นให้สั้นลง รอบ 204","r_st_water_203":"Nox_Sound (freesound CC0) เสียงเท้าเดินในน้ำตื้นชุดเดิม r_st_water_3 ตัดช่วงก่อนน้ำกระเซ็นให้สั้นลง รอบ 204","r_st_water_204":"Nox_Sound (freesound CC0) เสียงเท้าเดินในน้ำตื้นชุดเดิม r_st_water_4 ตัดช่วงก่อนน้ำกระเซ็นให้สั้นลง รอบ 204","r_st_water_205":"Nox_Sound (freesound CC0) เสียงเท้าเดินในน้ำตื้นชุดเดิม r_st_water_5 ตัดช่วงก่อนน้ำกระเซ็นให้สั้นลง รอบ 204","r_fhurt_1":"cookiecheese hurt sound 531758 (Pixabay Content License)","r_fdie_1":"pushkin pandoramachineannalisaloefflerscreams_03 241591 (Freesound CC0 ผ่าน C-Dogs SDL) รอบ 188","r_lp_cityxian_1":"freesound_community 047463_street market in xi39an china 67322 (Pixabay Content License)","r_lp_citychina_1":"freesound_community china 77457 (Pixabay Content License)","r_lp_crowd_1":"Mixkit (mixkit.co) walking crowd at subway station loop 358, Mixkit Sound Effects Free License","r_lp_morningbirds_1":"Mixkit (mixkit.co) morning birds 2472, Mixkit Sound Effects Free License","r_lp_forestbirds2_1":"Mixkit (mixkit.co) forest birds ambience 1210, Mixkit Sound Effects Free License","r_lp_horror_1":"Mixkit (mixkit.co) horror ambience 2482, Mixkit Sound Effects Free License","r_lp_techhum_1":"Mixkit (mixkit.co) technological futuristic hum 2133, Mixkit Sound Effects Free License","r_tbell_1":"universfield school bell 199584 (Pixabay Content License)","r_tbell_2":"freesound_community bell 98033 (Pixabay Content License)","r_tbell_3":"u_omspjqprot bell 222490 (Pixabay Content License)","r_tbell_4":"freesound_community ac bel 105874 (Pixabay Content License)","r_tbell_5":"freesound_community chinese dragon tempel bell vi cross fade 19802 (Pixabay Content License)","r_festival_1":"prettyjohn1 chinese new year_33sec 483355 (Pixabay Content License)","r_fanfare_1":"Mixkit (mixkit.co) trumpet fanfare 2293, Mixkit Sound Effects Free License","r_quill_4":"Mixkit (mixkit.co) keyboard typing 1386, Mixkit Sound Effects Free License","r_geese_1":"Mixkit (mixkit.co) flock of wild geese 20, Mixkit Sound Effects Free License","r_tp_out_5":"Mixkit (mixkit.co) vacuum swoosh transition 1465, Mixkit Sound Effects Free License","r_portal_3":"Mixkit (mixkit.co) cinematic tunnel reverb woosh 1486, Mixkit Sound Effects Free License","r_engt4_1":"Mixkit (mixkit.co) truck start engine หมายเลข 1623, Mixkit Sound Effects Free License","r_engst4_1":"Mixkit (mixkit.co) truck start engine หมายเลข 1623, Mixkit Sound Effects Free License","r_throll_3":"Mixkit (mixkit.co) distant thunder explosion หมายเลข 1278, Mixkit Sound Effects Free License","r_throll_4":"Mixkit (mixkit.co) thunder with rain in the storm หมายเลข 1294, Mixkit Sound Effects Free License","r_tstrike_1":"Mixkit (mixkit.co) fast thunder impact หมายเลข 1279, Mixkit Sound Effects Free License","r_tstrike_2":"Mixkit (mixkit.co) thunder with rain in the storm หมายเลข 1294, Mixkit Sound Effects Free License","r_tstrike_3":"Mixkit (mixkit.co) distant thunder explosion หมายเลข 1278, Mixkit Sound Effects Free License","r_old_engst4b_1":"Mixkit (mixkit.co) truck start engine หมายเลข 1623, Mixkit Sound Effects Free License","r_old_engt4b_1":"Mixkit (mixkit.co) truck accelerating หมายเลข 1617, Mixkit Sound Effects Free License","r_engrev_3":"Mixkit (mixkit.co) truck accelerates หมายเลข 1622, Mixkit Sound Effects Free License","r_engoff_2":"Mixkit (mixkit.co) stopping truck หมายเลข 1626, Mixkit Sound Effects Free License","r_lp_shield_1":"Mixkit (mixkit.co) shot light energy flowing หมายเลข 2589, Mixkit Sound Effects Free License","r_bossclang_1":"Mixkit (mixkit.co) sewer lid closed with echo หมายเลข 2928, Mixkit Sound Effects Free License","r_bossclang_2":"Mixkit (mixkit.co) metal sewer lid opened หมายเลข 2927, Mixkit Sound Effects Free License","r_bossclang_3":"Mixkit (mixkit.co) metal hit woosh หมายเลข 1485, Mixkit Sound Effects Free License","r_lp_searough_1":"Mixkit (mixkit.co) rough sea waves loop หมายเลข 1194, Mixkit Sound Effects Free License","r_lp_seaamb_1":"Mixkit (mixkit.co) sea waves ambience หมายเลข 1189, Mixkit Sound Effects Free License","r_lp_seawindy_1":"Mixkit (mixkit.co) windy sea loop หมายเลข 1200, Mixkit Sound Effects Free License","r_lp_seawave_1":"Mixkit (mixkit.co) sea waves loop หมายเลข 1196, Mixkit Sound Effects Free License","r_lp_seaclose_1":"Mixkit (mixkit.co) close sea waves loop หมายเลข 1195, Mixkit Sound Effects Free License","r_horse_2":"Mixkit (mixkit.co) stallion horse neigh หมายเลข 1762, Mixkit Sound Effects Free License","r_horse_3":"Mixkit (mixkit.co) intense horse stallion neigh หมายเลข 76, Mixkit Sound Effects Free License","r_horse_4":"Mixkit (mixkit.co) scared horse neighing หมายเลข 85, Mixkit Sound Effects Free License","r_horse_5":"Mixkit (mixkit.co) scared stallion horse หมายเลข 30, Mixkit Sound Effects Free License","r_horse_6":"Mixkit (mixkit.co) hard big horse snort หมายเลข 80, Mixkit Sound Effects Free License","r_horse_7":"Mixkit (mixkit.co) horse stallion snore หมายเลข 75, Mixkit Sound Effects Free License","r_horse_8":"Mixkit (mixkit.co) horse trot on a concrete surface หมายเลข 82, Mixkit Sound Effects Free License","r_horse_9":"Mixkit (mixkit.co) horse walking fast on concrete หมายเลข 84, Mixkit Sound Effects Free License","r_horse_10":"Mixkit (mixkit.co) horse fast gallop on a concrete surface หมายเลข 83, Mixkit Sound Effects Free License","r_horse_11":"Mixkit (mixkit.co) horse gallop on puddles in the road หมายเลข 79, Mixkit Sound Effects Free License","r_horse_12":"Mixkit (mixkit.co) horse fast walking on dirt ground หมายเลข 78, Mixkit Sound Effects Free License","r_horse_13":"Mixkit (mixkit.co) horse fast gallop in the dirt หมายเลข 77, Mixkit Sound Effects Free License","r_eat_3":"Mixkit (mixkit.co) human eating a potato chip หมายเลข 131, Mixkit Sound Effects Free License","r_eat_4":"Mixkit (mixkit.co) eating crispy cookies หมายเลข 122, Mixkit Sound Effects Free License","r_eat_5":"Mixkit (mixkit.co) eating crunchy food with mouth open หมายเลข 120, Mixkit Sound Effects Free License","r_eat_6":"Mixkit (mixkit.co) chewing something crunchy หมายเลข 2244, Mixkit Sound Effects Free License","r_drink_3":"Mixkit (mixkit.co) swallowing a water drink in the throat หมายเลข 150, Mixkit Sound Effects Free License","r_ahh_2":"Mixkit (mixkit.co) human male enjoy humm หมายเลข 129, Mixkit Sound Effects Free License","r_cough_1":"Mixkit (mixkit.co) very sick man coughing หมายเลข 2219, Mixkit Sound Effects Free License","r_cough_2":"Mixkit (mixkit.co) sick man coughing หมายเลข 2221, Mixkit Sound Effects Free License","r_boil_2":"Mixkit (mixkit.co) kettle boiling หมายเลข 1817, Mixkit Sound Effects Free License","r_pour_3":"Mixkit (mixkit.co) filling sink with water หมายเลข 1819, Mixkit Sound Effects Free License","r_pour_4":"Mixkit (mixkit.co) pouring soda in a glass หมายเลข 2833, Mixkit Sound Effects Free License","r_pour_5":"Mixkit (mixkit.co) pouring foamy soda หมายเลข 3181, Mixkit Sound Effects Free License","r_clink_2":"Mixkit (mixkit.co) dropping ice into a glass หมายเลข 2834, Mixkit Sound Effects Free License","r_blooddrink_3":"Mixkit (mixkit.co) animal eating flesh หมายเลข 2245, Mixkit Sound Effects Free License","r_blooddrink_4":"Mixkit (mixkit.co) animal eating juicy meat หมายเลข 2246, Mixkit Sound Effects Free License","r_sw_sword_7":"Mixkit (mixkit.co) dagger woosh หมายเลข 1487, Mixkit Sound Effects Free License","r_sw_sword_8":"u_xjrmmgxfru, sword slash 02 (Pixabay 266315, Pixabay Content License)","r_sw_sword_9":"u_xjrmmgxfru, sword slash 05 (Pixabay 266312, Pixabay Content License)","r_sw_sword_10":"Mixkit (mixkit.co) quick saber cut หมายเลข 2158, Mixkit Sound Effects Free License","r_sw_sword_11":"Mixkit (mixkit.co) sword slash swoosh หมายเลข 1476, Mixkit Sound Effects Free License","r_sw_sword_12":"universfield, fast swoosh (Pixabay 131853, Pixabay Content License)","r_unsheathe_4":"freesound_community, draw sword1 (Pixabay 44724, Pixabay Content License)","r_sw_staff_4":"stereogenicstudio, swish swoosh woosh sfx 17 (Pixabay 357183, Pixabay Content License)","r_sw_staff_5":"stereogenicstudio, swish swoosh woosh sfx 27 (Pixabay 357164, Pixabay Content License)","r_sw_staff_6":"mrstokes302, swish whip sfx mrstokes302 (Pixabay 530188, Pixabay Content License)","r_hit_strike_5":"ribhavagrawal, hit by a wood (Pixabay 230542, Pixabay Content License)","r_hit_strike_6":"u_kir90yky9e, woodhitsfx (Pixabay 390569, Pixabay Content License)","r_hit_strike_7":"populouswildman, deceleration of wood sticks hitting (Pixabay 609165, Pixabay Content License)","r_thud_s_3":"freesound_community, salto en madera (Pixabay 46539, Pixabay Content License)","r_knock_1":"freesound_community, loud knock on door (Pixabay 82328, Pixabay Content License)","r_hit_crush_5":"Mixkit (mixkit.co) fast impact blow หมายเลข 2655, Mixkit Sound Effects Free License","r_bossimp_3":"Mixkit (mixkit.co) big cinematic impact หมายเลข 788, Mixkit Sound Effects Free License","r_bossimp_4":"Mixkit (mixkit.co) short bass hit หมายเลข 2299, Mixkit Sound Effects Free License","r_heartb_1":"Mixkit (mixkit.co) deep heartbeat impact หมายเลข 498, Mixkit Sound Effects Free License","r_wardrum_2":"Mixkit (mixkit.co) big army crowd marching หมายเลข 461, Mixkit Sound Effects Free License","r_imp_earth2_3":"Mixkit (mixkit.co) car explosion debris หมายเลข 1562, Mixkit Sound Effects Free License","r_old_dazzle_1":"Mixkit (mixkit.co) cartoon dazzle hit and birds หมายเลข 746, Mixkit Sound Effects Free License","r_old_static_1":"Mixkit (mixkit.co) electricity static power up หมายเลข 2600, Mixkit Sound Effects Free License","r_twirl_6":"Mixkit (mixkit.co) fast rocket whoosh หมายเลข 1714, Mixkit Sound Effects Free License","r_cast_heal2_3":"Mixkit (mixkit.co) magic sparkle whoosh หมายเลข 2350, Mixkit Sound Effects Free License","r_portal_2":"Mixkit (mixkit.co) magic transition sweep presentation หมายเลข 2638, Mixkit Sound Effects Free License","r_cast_fire2_3":"Mixkit (mixkit.co) soft woosh fire หมายเลข 1346, Mixkit Sound Effects Free License","r_leaves_3":"Mixkit (mixkit.co) papers blowing in the windstorm หมายเลข 2653, Mixkit Sound Effects Free License","r_thunder_3":"Mixkit (mixkit.co) thunder with rain in the storm หมายเลข 1294, Mixkit Sound Effects Free License","r_st_woodsrun_1":"Mixkit (mixkit.co) running through the forest หมายเลข 1232, Mixkit Sound Effects Free License","r_st_woodsrun_2":"Mixkit (mixkit.co) running through the forest หมายเลข 1232, Mixkit Sound Effects Free License","r_st_woodsrun_3":"Mixkit (mixkit.co) running through the forest หมายเลข 1232, Mixkit Sound Effects Free License","r_st_woodsrun_4":"Mixkit (mixkit.co) running through the forest หมายเลข 1232, Mixkit Sound Effects Free License","r_splash_6":"Mixkit (mixkit.co) water splash หมายเลข 1311, Mixkit Sound Effects Free License","r_plop_3":"Mixkit (mixkit.co) water bubble หมายเลข 1317, Mixkit Sound Effects Free License","r_plop_4":"Mixkit (mixkit.co) liquid bubble หมายเลข 3000, Mixkit Sound Effects Free License","r_tap_3":"Mixkit (mixkit.co) bubble pop up alert notification หมายเลข 2357, Mixkit Sound Effects Free License","r_tap_4":"Mixkit (mixkit.co) hard pop click หมายเลข 2364, Mixkit Sound Effects Free License","r_bellnote_1":"Mixkit (mixkit.co) bell notification หมายเลข 933, Mixkit Sound Effects Free License","r_unlock_1":"Mixkit (mixkit.co) unlock game notification หมายเลข 253, Mixkit Sound Effects Free License","r_tradedone_2":"Mixkit (mixkit.co) magical coin win หมายเลข 1936, Mixkit Sound Effects Free License","r_chs_w_1":"Mixkit (mixkit.co) long pop หมายเลข 2358, Mixkit Sound Effects Free License","r_chs_m_1":"Mixkit (mixkit.co) correct answer tone หมายเลข 2870, Mixkit Sound Effects Free License","r_chs_p_1":"Mixkit (mixkit.co) page back chime หมายเลข 1108, Mixkit Sound Effects Free License","r_chi_w_1":"Mixkit (mixkit.co) happy bells notification หมายเลข 937, Mixkit Sound Effects Free License","r_chi_m_1":"Mixkit (mixkit.co) alert quick chime หมายเลข 766, Mixkit Sound Effects Free License","r_chi_p_1":"Mixkit (mixkit.co) magic notification ring หมายเลข 2344, Mixkit Sound Effects Free License","r_login_1":"Mixkit (mixkit.co) software interface start หมายเลข 2574, Mixkit Sound Effects Free License","r_logout_1":"Mixkit (mixkit.co) software interface back หมายเลข 2575, Mixkit Sound Effects Free License","r_pick_1":"Mixkit (mixkit.co) confirmation tone หมายเลข 2867, Mixkit Sound Effects Free License","r_winchime_1":"Mixkit (mixkit.co) winning chimes หมายเลข 2015, Mixkit Sound Effects Free License","r_notif_1":"Mixkit (mixkit.co) positive notification หมายเลข 951, Mixkit Sound Effects Free License","r_coinclink_1":"Mixkit (mixkit.co) clinking coins หมายเลข 1993, Mixkit Sound Effects Free License","r_coinhandle_1":"Mixkit (mixkit.co) coins handling หมายเลข 1939, Mixkit Sound Effects Free License","r_coinprize_1":"Mixkit (mixkit.co) gold coin prize หมายเลข 1999, Mixkit Sound Effects Free License","r_wardrum_1":"Mixkit (mixkit.co) drums of war call หมายเลข 2780, Mixkit Sound Effects Free License","r_sipw_1":"Mixkit (mixkit.co) sip of water หมายเลข 1307, Mixkit Sound Effects Free License","r_ahh_1":"Mixkit (mixkit.co) satisfied drink voice หมายเลข 2832, Mixkit Sound Effects Free License","r_recharge_1":"Mixkit (mixkit.co) video game health recharge หมายเลข 2837, Mixkit Sound Effects Free License","r_pourw_1":"Mixkit (mixkit.co) pouring water in a glass หมายเลข 2826, Mixkit Sound Effects Free License","r_potionfx_1":"Mixkit (mixkit.co) magic potion music and fx หมายเลข 2831, Mixkit Sound Effects Free License","r_clink_1":"Mixkit (mixkit.co) glasses clinking หมายเลข 2836, Mixkit Sound Effects Free License","r_cutlery_1":"Mixkit (mixkit.co) stirring cutlery in ceramic plate หมายเลข 2835, Mixkit Sound Effects Free License","r_zom_call_1":"Mixkit (mixkit.co) zombie monster growl หมายเลข 1973, Mixkit Sound Effects Free License","r_zom_br_1":"Mixkit (mixkit.co) single zombie breath หมายเลข 2233, Mixkit Sound Effects Free License","r_zom_atk_1":"Mixkit (mixkit.co) monster growl หมายเลข 1966, Mixkit Sound Effects Free License","r_zom_hurt_1":"Mixkit (mixkit.co) wild creature growl หมายเลข 1957, Mixkit Sound Effects Free License","r_zom_die_1":"Mixkit (mixkit.co) terrifying creature breath หมายเลข 2234, Mixkit Sound Effects Free License","r_dem_call_1":"Mixkit (mixkit.co) little devil laughing หมายเลข 413, Mixkit Sound Effects Free License","r_demb_call_1":"Mixkit (mixkit.co) troll warrior laugh หมายเลข 409, Mixkit Sound Effects Free License","r_dem_br_1":"Mixkit (mixkit.co) creepy demon heavy breathing หมายเลข 2240, Mixkit Sound Effects Free License","r_dem_atk_1":"Mixkit (mixkit.co) angry monster scream หมายเลข 1963, Mixkit Sound Effects Free License","r_dem_hurt_1":"Mixkit (mixkit.co) monsters scream หมายเลข 1958, Mixkit Sound Effects Free License","r_dem_die_1":"Mixkit (mixkit.co) monsters scream หมายเลข 1958, Mixkit Sound Effects Free License","r_drg_call_1":"Mixkit (mixkit.co) angry dragon growl หมายเลข 309, Mixkit Sound Effects Free License","r_drg_atk_1":"Mixkit (mixkit.co) dinosaur monster roar หมายเลข 1976, Mixkit Sound Effects Free License","r_drg_br_1":"Mixkit (mixkit.co) monster breath หมายเลข 1978, Mixkit Sound Effects Free License","r_giant_call_1":"Mixkit (mixkit.co) giant monster roar หมายเลข 1972, Mixkit Sound Effects Free License","r_lion_call_1":"Mixkit (mixkit.co) wild lion animal roar หมายเลข 6, Mixkit Sound Effects Free License","r_lion_call_2":"Mixkit (mixkit.co) wild beast roar หมายเลข 12, Mixkit Sound Effects Free License","r_lion_call_3":"Mixkit (mixkit.co) aggressive monster beast roar หมายเลข 14, Mixkit Sound Effects Free License","r_lion_atk_1":"Mixkit (mixkit.co) aggressive beast roar หมายเลข 13, Mixkit Sound Effects Free License","r_bigcat_call_1":"Mixkit (mixkit.co) big wild cat slow moan หมายเลข 90, Mixkit Sound Effects Free License","r_bigcat_call_2":"Mixkit (mixkit.co) wild creature growl หมายเลข 1957, Mixkit Sound Effects Free License","r_wolfking_call_1":"Mixkit (mixkit.co) wolf creature howling roar หมายเลข 1777, Mixkit Sound Effects Free License","r_beastbr_1":"Mixkit (mixkit.co) loud creature breathing หมายเลข 2231, Mixkit Sound Effects Free License","r_grunt_1":"Mixkit (mixkit.co) wild animal hungry grunting หมายเลข 8, Mixkit Sound Effects Free License","r_grunt_2":"Mixkit (mixkit.co) wild animal hungry grunting หมายเลข 8, Mixkit Sound Effects Free License","r_pigdrink_1":"Mixkit (mixkit.co) farm pig drinking water หมายเลข 2242, Mixkit Sound Effects Free License","r_pigdrink_2":"Mixkit (mixkit.co) farm pig drinking water หมายเลข 2242, Mixkit Sound Effects Free License","r_herbeat_1":"Mixkit (mixkit.co) animal eating herb หมายเลข 2241, Mixkit Sound Effects Free License","r_blooddrink_1":"Mixkit (mixkit.co) creature drinking blood หมายเลข 2827, Mixkit Sound Effects Free License","r_blooddrink_2":"Mixkit (mixkit.co) creature drinking blood หมายเลข 2827, Mixkit Sound Effects Free License","r_gstep_1":"Mixkit (mixkit.co) giant monster footstep หมายเลข 1974, Mixkit Sound Effects Free License","r_gstep_2":"Mixkit (mixkit.co) monster footstep หมายเลข 1975, Mixkit Sound Effects Free License","r_golemstep_1":"Mixkit (mixkit.co) rock golem walking หมายเลข 3127, Mixkit Sound Effects Free License","r_golemstep_2":"Mixkit (mixkit.co) rock golem walking หมายเลข 3127, Mixkit Sound Effects Free License","r_golemstep_3":"Mixkit (mixkit.co) rock golem walking หมายเลข 3127, Mixkit Sound Effects Free License","r_golemstep_4":"Mixkit (mixkit.co) rock golem walking หมายเลข 3127, Mixkit Sound Effects Free License","r_sw_sword_1":"Mixkit (mixkit.co) sword blade swish หมายเลข 1506, Mixkit Sound Effects Free License","r_sw_sword_2":"Mixkit (mixkit.co) fast sword whoosh หมายเลข 2792, Mixkit Sound Effects Free License","r_sw_sword_3":"floraphonic, swing whoosh weapon 1 (Pixabay 189819, Pixabay Content License)","r_sw_sword_4":"floraphonic, swing whoosh weapon 3 (Pixabay 189823, Pixabay Content License)","r_sw_sword_5":"floraphonic, swing whoosh weapon 4 (Pixabay 189820, Pixabay Content License)","r_sw_sword_6":"floraphonic, swing whoosh weapon 5 (Pixabay 189821, Pixabay Content License)","r_hit_clash_1":"Mixkit (mixkit.co) metallic sword strike หมายเลข 2160, Mixkit Sound Effects Free License","r_hit_clash_2":"Mixkit (mixkit.co) samurai sword impact หมายเลข 2789, Mixkit Sound Effects Free License","r_hit_clash_3":"Mixkit (mixkit.co) heavy sword hit หมายเลข 2794, Mixkit Sound Effects Free License","r_hit_clash_4":"Mixkit (mixkit.co) swift sword strike หมายเลข 2166, Mixkit Sound Effects Free License","r_hit_clash_5":"Mixkit (mixkit.co) sword strikes armor หมายเลข 2765, Mixkit Sound Effects Free License","r_hit_slash_5":"Mixkit (mixkit.co) sword cutting flesh หมายเลข 2788, Mixkit Sound Effects Free License","r_hit_slash_6":"Mixkit (mixkit.co) gore video game blood splash หมายเลข 263, Mixkit Sound Effects Free License","r_hit_mail_3":"Mixkit (mixkit.co) sword blade lashes chainmail armor หมายเลข 2776, Mixkit Sound Effects Free License","r_unsheathe_1":"koiroylers, draw sword (Pixabay 357574, Pixabay Content License)","r_unsheathe_2":"Mixkit (mixkit.co) medieval metal sword blade หมายเลข 2766, Mixkit Sound Effects Free License","r_unsheathe_3":"Mixkit (mixkit.co) metallic sword scrape หมายเลข 2799, Mixkit Sound Effects Free License","r_hit_punch_5":"Mixkit (mixkit.co) strong punches to the body หมายเลข 2198, Mixkit Sound Effects Free License","r_hit_punch_6":"Mixkit (mixkit.co) strong punches to the body หมายเลข 2198, Mixkit Sound Effects Free License","r_hit_punch_7":"Mixkit (mixkit.co) strong punches to the body หมายเลข 2198, Mixkit Sound Effects Free License","r_hit_crush_4":"Mixkit (mixkit.co) impact of a blow หมายเลข 2150, Mixkit Sound Effects Free License","r_anvil_4":"Mixkit (mixkit.co) metal hammer hit หมายเลข 833, Mixkit Sound Effects Free License","r_door_1":"Mixkit (mixkit.co) creaky door open หมายเลข 195, Mixkit Sound Effects Free License","r_door_2":"Mixkit (mixkit.co) scary wooden door opening หมายเลข 190, Mixkit Sound Effects Free License","r_doorshut_1":"Mixkit (mixkit.co) slamming a door หมายเลข 194, Mixkit Sound Effects Free License","r_doorheavy_2":"Mixkit (mixkit.co) heavy sliding door หมายเลข 1523, Mixkit Sound Effects Free License","r_thunder_1":"Mixkit (mixkit.co) fast thunder impact หมายเลข 1279, Mixkit Sound Effects Free License","r_thunder_2":"Mixkit (mixkit.co) distant thunder explosion หมายเลข 1278, Mixkit Sound Effects Free License","r_imp_fire2_3":"Mixkit (mixkit.co) fire explosion หมายเลข 1343, Mixkit Sound Effects Free License","r_fireball_4":"Mixkit (mixkit.co) short fire whoosh หมายเลข 1345, Mixkit Sound Effects Free License","r_fireball_5":"Mixkit (mixkit.co) fire swoosh burning หมายเลข 1328, Mixkit Sound Effects Free License","r_imp_air2_3":"Mixkit (mixkit.co) heavy electric shockwave impact หมายเลข 2599, Mixkit Sound Effects Free License","r_tp_out_4":"Mixkit (mixkit.co) air zoom vacuum หมายเลข 2608, Mixkit Sound Effects Free License","r_tp_in_4":"Mixkit (mixkit.co) fairy teleport หมายเลข 868, Mixkit Sound Effects Free License","r_buff_3":"Mixkit (mixkit.co) fairy magic sparkle หมายเลข 871, Mixkit Sound Effects Free License","r_cast_air2_3":"Mixkit (mixkit.co) short wind swoosh หมายเลข 1461, Mixkit Sound Effects Free License","r_cast_air2_4":"Mixkit (mixkit.co) air woosh หมายเลข 1489, Mixkit Sound Effects Free License","r_twirl_5":"Mixkit (mixkit.co) woosh wind หมายเลข 1168, Mixkit Sound Effects Free License","r_st_tallgrass_1":"Mixkit (mixkit.co) footsteps on tall grass หมายเลข 532, Mixkit Sound Effects Free License","r_st_tallgrass_2":"Mixkit (mixkit.co) footsteps on tall grass หมายเลข 532, Mixkit Sound Effects Free License","r_st_tallgrass_3":"Mixkit (mixkit.co) footsteps on tall grass หมายเลข 532, Mixkit Sound Effects Free License","r_st_tallgrass_4":"Mixkit (mixkit.co) footsteps on tall grass หมายเลข 532, Mixkit Sound Effects Free License","r_st_tallgrass_5":"Mixkit (mixkit.co) footsteps on tall grass หมายเลข 532, Mixkit Sound Effects Free License","r_st_tallgrass_6":"Mixkit (mixkit.co) footsteps on tall grass หมายเลข 532, Mixkit Sound Effects Free License","r_st_woods_1":"Mixkit (mixkit.co) footsteps in woods loop หมายเลข 533, Mixkit Sound Effects Free License","r_st_woods_2":"Mixkit (mixkit.co) footsteps in woods loop หมายเลข 533, Mixkit Sound Effects Free License","r_st_woods_3":"Mixkit (mixkit.co) footsteps in woods loop หมายเลข 533, Mixkit Sound Effects Free License","r_st_woods_4":"Mixkit (mixkit.co) footsteps in woods loop หมายเลข 533, Mixkit Sound Effects Free License","r_st_woods_5":"Mixkit (mixkit.co) footsteps in woods loop หมายเลข 533, Mixkit Sound Effects Free License","r_st_woods_6":"Mixkit (mixkit.co) footsteps in woods loop หมายเลข 533, Mixkit Sound Effects Free License","r_st_dryleaf_1":"Mixkit (mixkit.co) walking through dry forest leaves หมายเลข 1222, Mixkit Sound Effects Free License","r_st_dryleaf_2":"Mixkit (mixkit.co) walking through dry forest leaves หมายเลข 1222, Mixkit Sound Effects Free License","r_st_dryleaf_3":"Mixkit (mixkit.co) walking through dry forest leaves หมายเลข 1222, Mixkit Sound Effects Free License","r_st_dryleaf_4":"Mixkit (mixkit.co) walking through dry forest leaves หมายเลข 1222, Mixkit Sound Effects Free License","r_st_dryleaf_5":"Mixkit (mixkit.co) walking through dry forest leaves หมายเลข 1222, Mixkit Sound Effects Free License","r_st_dryleaf_6":"Mixkit (mixkit.co) walking through dry forest leaves หมายเลข 1222, Mixkit Sound Effects Free License","r_lp_forestbirds_1":"Mixkit (mixkit.co) windy humming forest with birds หมายเลข 1238, Mixkit Sound Effects Free License","r_lp_riverbirds_1":"Mixkit (mixkit.co) river in the forest with birds หมายเลข 1216, Mixkit Sound Effects Free License","r_lp_brookbirds_1":"Mixkit (mixkit.co) natural ambience with flowing water and birds หมายเลข 61, Mixkit Sound Effects Free License","r_lp_sea_1":"Mixkit (mixkit.co) sea waves with birds loop หมายเลข 1185, Mixkit Sound Effects Free License","r_lp_waterflow_1":"Mixkit (mixkit.co) water flowing ambience loop หมายเลข 3126, Mixkit Sound Effects Free License","r_lp_breeze_1":"Mixkit (mixkit.co) breeze through the trees หมายเลข 2427, Mixkit Sound Effects Free License","r_lp_windwood_1":"Mixkit (mixkit.co) wind in the forest หมายเลข 1237, Mixkit Sound Effects Free License","r_lp_graveyard_1":"Mixkit (mixkit.co) scary graveyard wind หมายเลข 1157, Mixkit Sound Effects Free License","r_lp_deephum_1":"Mixkit (mixkit.co) deep cinematic wind hum หมายเลข 1177, Mixkit Sound Effects Free License","r_lp_windblow_1":"Mixkit (mixkit.co) wind blowing ambience หมายเลข 2658, Mixkit Sound Effects Free License","r_lp_campfire_1":"Mixkit (mixkit.co) campfire crackles หมายเลข 1330, Mixkit Sound Effects Free License","r_lp_storm_1":"Mixkit (mixkit.co) rain and thunder storm หมายเลข 2390, Mixkit Sound Effects Free License","r_hullcreak_1":"jlerossignol, 100 CC0 metal and wood SFX (OpenGameArt, CC0) ผ่าน GitHub lavenderdotpet/CC0-Public-Domain-Sounds","r_hullcreak_2":"jlerossignol, 100 CC0 metal and wood SFX (OpenGameArt, CC0) ผ่าน GitHub lavenderdotpet/CC0-Public-Domain-Sounds","r_hullcreak_3":"jlerossignol, 100 CC0 metal and wood SFX (OpenGameArt, CC0) ผ่าน GitHub lavenderdotpet/CC0-Public-Domain-Sounds","r_hullcreak_4":"jlerossignol, 100 CC0 metal and wood SFX (OpenGameArt, CC0) ผ่าน GitHub lavenderdotpet/CC0-Public-Domain-Sounds","r_hullcreak_5":"jlerossignol, 100 CC0 metal and wood SFX (OpenGameArt, CC0) ผ่าน GitHub lavenderdotpet/CC0-Public-Domain-Sounds","r_shipdoor_1":"jlerossignol, 100 CC0 metal and wood SFX (OpenGameArt, CC0) ผ่าน GitHub lavenderdotpet/CC0-Public-Domain-Sounds","r_shipdoorc_1":"jlerossignol, 100 CC0 metal and wood SFX (OpenGameArt, CC0) ผ่าน GitHub lavenderdotpet/CC0-Public-Domain-Sounds","r_spring_1":"jlerossignol, 30 CC0 SFX loops (OpenGameArt, CC0) ผ่าน GitHub lavenderdotpet/CC0-Public-Domain-Sounds","r_boil_1":"jlerossignol, 30 CC0 SFX loops (OpenGameArt, CC0) ผ่าน GitHub lavenderdotpet/CC0-Public-Domain-Sounds","r_whoosh_2":"qubodup (Freesound 60013, CC0)","r_whoosh_3":"Shinplaster (Freesound 264777, CC0)","r_whoosh_4":"Halgrimm (Freesound 169867, CC0)","r_whoosh_5":"dave.des (Freesound 127197, CC0)","r_whoosh_6":"florianreichelt (Freesound 683101, CC0)","r_whoosh_7":"MeanRaccoon (Freesound 830856, CC0)","r_bossimp_1":"qubodup (Freesound 222517, CC0)","r_bossimp_2":"DeVern (Freesound 524817, CC0)","r_levit_1":"ลอยขึ้นจากพื้น (dragon-studio, Pixabay)","r_blink_1":"เทเลพอร์ต (universfield, Pixabay)","r_portal_1":"sci-fi portal jump (dragon-studio, Pixabay)","r_whoosh_1":"whoosh (dragon-studio, Pixabay)","r_cast_heal_9":"healing spell (vadim_makes_sound, Pixabay)","r_ward_9":"magic spell (soumages, Pixabay)","r_hit_block_9":"sword slash with metal shield (daviddumaisaudio, Pixabay)","r_hit_slash_9":"sword blade slicing flesh (universfield, Pixabay)","r_anvil_1":"Versilian Studios (Sam Gossner)","r_anvil_2":"Versilian Studios (Sam Gossner)","r_anvil_3":"Versilian Studios (Sam Gossner)","r_bat_1":"coelhoigor","r_bat_2":"coelhoigor","r_bat_3":"coelhoigor","r_bear_atk_1":"AntumDeluge (from the U.S. Fish & Wildlife Service)","r_bear_atk_2":"AntumDeluge (from the U.S. Fish & Wildlife Service)","r_bear_atk_3":"NPS (Yellowstone sound library) (สาธารณสมบัติ)","r_bear_call_1":"NPS/Dan Bergum (สาธารณสมบัติ)","r_bear_call_2":"NPS/Dan Bergum (สาธารณสมบัติ)","r_bear_call_3":"NPS/Dan Bergum (สาธารณสมบัติ)","r_bear_die_1":"NPS/Dan Bergum (สาธารณสมบัติ)","r_bear_die_2":"NPS (Yellowstone sound library) (สาธารณสมบัติ)","r_bear_hurt_1":"NPS/Dan Bergum (สาธารณสมบัติ)","r_bear_hurt_2":"NPS/Dan Bergum (สาธารณสมบัติ)","r_bellows_1":"noisymichael","r_bellows_2":"noisymichael","r_bellows_3":"noisymichael","r_bird_dawn_1":"NPS/Jennifer Jerrett (สาธารณสมบัติ)","r_bird_dawn_2":"NPS/Jennifer Jerrett (สาธารณสมบัติ)","r_bird_day_1":"richwise","r_bird_day_2":"Sacha.Julien","r_bird_day_3":"Sacha.Julien","r_bird_day_4":"Sacha.Julien","r_boar_atk_1":"felix.blume","r_boar_atk_2":"felix.blume","r_boar_atk_3":"felix.blume","r_boar_call_1":"Garuda1982","r_boar_call_2":"Garuda1982","r_boar_call_3":"Garuda1982","r_boar_die_1":"felix.blume","r_boar_die_2":"felix.blume","r_boar_hurt_1":"felix.blume","r_boar_hurt_2":"felix.blume","r_boar_hurt_3":"felix.blume","r_bookopen_1":"j1987","r_bookopen_2":"j1987","r_breath_1":"Lashim","r_breath_2":"Lashim","r_breath_3":"Lashim","r_buff_1":"Versilian Studios LLC (Versilian Community Sample Library, VCSL)","r_buff_2":"Versilian Studios LLC (Versilian Community Sample Library, VCSL)","r_cast_air2_1":"joseph.larralde, lentikula, follytowers","r_cast_air2_2":"lentikula, kev_durr","r_cast_air_1":"TheLittleCrow, joseph.larralde","r_cast_air_2":"TheLittleCrow, joseph.larralde","r_cast_air_3":"TheLittleCrow, joseph.larralde","r_cast_earth2_1":"NahuelMartinez, JoseDu, AlanCat","r_cast_earth2_2":"JoseDu, PostProdDog, AlanCat","r_cast_earth_1":"NahuelMartinez, JoseDu","r_cast_earth_2":"NahuelMartinez, JoseDu","r_cast_earth_3":"JoseDu, PostProdDog","r_cast_fire2_1":"Nox_Sound, rubberduck, National Park Service (Yellowstone) (สาธารณสมบัติ)","r_cast_fire2_2":"Nox_Sound, National Park Service (Yellowstone) (สาธารณสมบัติ), lentikula","r_cast_fire_1":"Nox_Sound","r_cast_fire_2":"Nox_Sound","r_cast_fire_3":"rubberduck, Nox_Sound","r_cast_heal2_1":"hollandm, Versilian Studios LLC (Versilian Community Sample Library, VCSL)","r_cast_heal2_2":"hollandm, Versilian Studios LLC (Versilian Community Sample Library, VCSL)","r_cast_heal_1":"hollandm, Versilian Studios LLC (Versilian Community Sample Library, VCSL)","r_cast_heal_2":"hollandm, Versilian Studios LLC (Versilian Community Sample Library, VCSL)","r_cast_heal_3":"hollandm, Versilian Studios LLC (Versilian Community Sample Library, VCSL)","r_cast_water2_1":"radwoc, rucisko, bassimat","r_cast_water2_2":"radwoc, rucisko, wubitog","r_cast_water_1":"rubberduck, radwoc, rucisko","r_cast_water_2":"radwoc, rucisko, rubberduck","r_cast_water_3":"radwoc, rucisko, rubberduck","r_cat_atk_1":"Sadiquecat","r_cat_atk_2":"Sadiquecat","r_cat_atk_3":"Zabuhailo","r_cat_call_1":"Sadiquecat","r_cat_call_2":"Sadiquecat","r_cat_call_3":"Sadiquecat","r_cat_die_1":"Sadiquecat","r_cat_die_2":"Sadiquecat","r_cat_hurt_1":"Sadiquecat","r_cat_hurt_2":"Sadiquecat","r_cat_hurt_3":"Sadiquecat","r_chestclose_1":"The_Frisbee_of_Peace","r_chestclose_2":"Vrymaa","r_chestopen_1":"The_Frisbee_of_Peace","r_chickens_1":"evsecrets","r_chickens_2":"evsecrets","r_coinpick_1":"SpaceJoe","r_coinpick_2":"SpaceJoe","r_coins_1":"SpaceJoe","r_coins_2":"SpaceJoe","r_coins_3":"SpaceJoe","r_cork_1":"Jan Schupke ('Vehicle', vehiclemusic.eu)","r_cork_2":"Jan Schupke ('Vehicle', vehiclemusic.eu)","r_cow_1":"felix.blume","r_crackle_1":"SKrafft","r_crackle_2":"SKrafft","r_creaktree_1":"felix.blume","r_creaktree_2":"felix.blume","r_croc_call_1":"D.jones","r_croc_call_2":"D.jones","r_croc_hurt_1":"felix.blume","r_croc_hurt_2":"felix.blume","r_crow_1":"Setuniman","r_crow_2":"Setuniman","r_cure_1":"Versilian Studios LLC (Versilian Community Sample Library, VCSL), inoshirodesign","r_cure_2":"Versilian Studios LLC (Versilian Community Sample Library, VCSL), inoshirodesign","r_discard_1":"Vrymaa","r_discard_2":"Vrymaa","r_discard_3":"Vrymaa","r_dogbark_1":"ScouseMouseJB","r_dogbark_2":"ScouseMouseJB","r_dogbark_3":"ScouseMouseJB","r_dogbark_4":"ScouseMouseJB","r_old_door_1":"kyles","r_old_door_2":"kyles","r_doorheavy_1":"Denis Chapon","r_drag_atk_1":"NPS/Jennifer Jerrett (สาธารณสมบัติ), GJ55GB","r_drag_atk_2":"NPS/Jennifer Jerrett (สาธารณสมบัติ), GJ55GB","r_drag_atk_3":"NPS/Jennifer Jerrett (สาธารณสมบัติ), GJ55GB","r_drag_call_1":"GJ55GB, D.jones","r_drag_call_2":"GJ55GB, D.jones","r_drag_call_3":"GJ55GB, D.jones","r_drag_die_1":"NPS/Jennifer Jerrett (สาธารณสมบัติ), GJ55GB","r_drag_die_2":"NPS/Jennifer Jerrett (สาธารณสมบัติ), GJ55GB","r_drag_hurt_1":"NPS/Jennifer Jerrett (สาธารณสมบัติ)","r_drag_hurt_2":"NPS/Jennifer Jerrett (สาธารณสมบัติ)","r_drink_1":"Jan Schupke ('Vehicle', vehiclemusic.eu), Vrymaa","r_drink_2":"Jan Schupke ('Vehicle', vehiclemusic.eu), Vrymaa","r_drop_1":"vintage2005","r_drop_2":"vintage2005","r_eat_1":"Vrymaa","r_eat_2":"Vrymaa","r_eq_cloth_1":"Kenney (kenney.nl)","r_eq_cloth_2":"Kenney (kenney.nl)","r_eq_leather_1":"Vrymaa","r_eq_leather_2":"Vrymaa","r_eq_mail_1":"artisticdude","r_eq_mail_2":"artisticdude","r_fireball_1":"Nox_Sound, hnhnh, TheLittleCrow","r_fireball_2":"Nox_Sound, National Park Service (Yellowstone) (สาธารณสมบัติ), TheLittleCrow","r_fireball_3":"Nox_Sound, TheLittleCrow, rubberduck","r_fizzle_1":"bassimat, Nox_Sound","r_fizzle_2":"bassimat, Nox_Sound","r_fizzle_3":"bassimat, Nox_Sound","r_frog_1":"SpliceSound","r_frog_2":"SpliceSound","r_frog_3":"SpliceSound","r_frog_4":"NPS (สาธารณสมบัติ)","r_gate_1":"launemax","r_grind_1":"florianreichelt","r_grind_2":"florianreichelt","r_gull_1":"Canardo55","r_gull_2":"Canardo55","r_gull_3":"Canardo55","r_hammer_1":"ldezem","r_hammer_2":"ldezem","r_hiss_1":"rabban625","r_hiss_2":"TRP","r_hit_block_1":"Ben Jaszczak & Brian Nelson (Still North Media)","r_hit_block_2":"Ben Jaszczak & Brian Nelson (Still North Media)","r_old_hit_clash_1":"Ben Jaszczak & Brian Nelson (Still North Media)","r_old_hit_clash_2":"Ben Jaszczak & Brian Nelson (Still North Media)","r_old_hit_clash_3":"Ben Jaszczak & Brian Nelson (Still North Media)","r_old_hit_clash_4":"Ben Jaszczak & Brian Nelson (Still North Media)","r_hit_crush_1":"Kinoton","r_hit_crush_2":"Kinoton","r_hit_crush_3":"Kinoton","r_hit_hack_1":"qubodup","r_hit_hack_2":"qubodup","r_hit_hack_3":"qubodup","r_hit_leather_1":"Vrymaa","r_hit_leather_2":"Vrymaa","r_hit_mail_1":"kermite607","r_hit_mail_2":"kermite607","r_hit_pierce_1":"JoeDinesSound","r_hit_pierce_2":"JoeDinesSound","r_hit_pierce_3":"JoeDinesSound","r_hit_punch_1":"Vrymaa","r_hit_punch_2":"Vrymaa","r_hit_punch_3":"Vrymaa","r_hit_punch_4":"Vrymaa","r_hit_slash_1":"qubodup","r_hit_slash_2":"qubodup","r_hit_slash_3":"qubodup","r_hit_slash_4":"qubodup","r_hit_strike_1":"eveninx","r_hit_strike_2":"eveninx","r_hit_strike_3":"eveninx","r_hit_strike_4":"eveninx","r_horse_1":"3bagbrew","r_hum_atk_1":"ale-batec","r_hum_atk_2":"ale-batec","r_hum_atk_3":"ale-batec","r_hum_atk_4":"ale-batec","r_hum_die_1":"tonsil5","r_hum_die_2":"aphexx_","r_hum_die_3":"aphexx_","r_hum_hurt_1":"elynch0901","r_hum_hurt_2":"MrFossy","r_hum_hurt_3":"tonsil5","r_hum_hurt_4":"aphexx_","r_imp_air2_1":"lentikula, kev_durr","r_imp_air2_2":"lentikula, kev_durr, DaniloSFX","r_imp_air_1":"TheLittleCrow, rubberduck","r_imp_air_2":"TheLittleCrow, rubberduck","r_imp_air_3":"TheLittleCrow, JoseDu, betchkal","r_imp_earth2_1":"Nox_Sound, AlanCat","r_imp_earth2_2":"Nox_Sound, AlanCat","r_imp_earth_1":"AlanCat, Nox_Sound","r_imp_earth_2":"AlanCat, Nox_Sound","r_imp_earth_3":"AlanCat, Nox_Sound","r_imp_fire2_1":"Nox_Sound, lentikula","r_imp_fire2_2":"Nox_Sound, kingsrow, lentikula","r_imp_fire_1":"Nox_Sound, kingsrow","r_imp_fire_2":"Nox_Sound, hnhnh","r_imp_fire_3":"Nox_Sound, kingsrow, rubberduck","r_imp_heal_1":"Versilian Studios LLC (Versilian Community Sample Library, VCSL)","r_imp_heal_2":"Versilian Studios LLC (Versilian Community Sample Library, VCSL)","r_imp_water2_1":"bassimat, vero.marengere","r_imp_water2_2":"radwoc, wubitog, lentikula","r_imp_water_1":"bassimat, vero.marengere","r_imp_water_2":"bassimat, vero.marengere","r_imp_water_3":"vero.marengere, rubberduck","r_leaves_1":"bruno.auzet","r_leaves_2":"bruno.auzet","r_levelup_1":"Versilian Studios (Sam Gossner)","r_levelup_2":"Versilian Studios (Sam Gossner)","r_lp_frogs_1":"NPS/Neal Herbert (สาธารณสมบัติ)","r_lp_lake_1":"TRP","r_lp_market_1":"scholzn","r_lp_night_1":"Nox_Sound","r_lp_rain_1":"jmbphilmes","r_lp_river_1":"Auxide_Audio","r_lp_stream_1":"Nox_Sound","r_lp_windforest_1":"Nox_Sound","r_lp_windhigh_1":"felix.blume","r_lp_windopen_1":"felix.blume","r_mapunfold_1":"Breviceps","r_owl_1":"Gerent","r_owl_2":"Gerent","r_packclose_1":"Jan Schupke ('Vehicle', vehiclemusic.eu)","r_packclose_2":"Jan Schupke ('Vehicle', vehiclemusic.eu)","r_packopen_1":"Jan Schupke ('Vehicle', vehiclemusic.eu)","r_packopen_2":"Jan Schupke ('Vehicle', vehiclemusic.eu)","r_packopen_3":"Jan Schupke ('Vehicle', vehiclemusic.eu)","r_pageturn_1":"rubberduck","r_pageturn_2":"rubberduck","r_pickup_1":"Jan Schupke ('Vehicle', vehiclemusic.eu)","r_pickup_2":"Jan Schupke ('Vehicle', vehiclemusic.eu)","r_pickup_3":"Jan Schupke ('Vehicle', vehiclemusic.eu)","r_plop_1":"rubberduck","r_plop_2":"rubberduck","r_pour_1":"zembacraftworks","r_pour_2":"Kinoton","r_qibolt_1":"TheLittleCrow, Versilian Studios LLC (Versilian Community Sample Library, VCSL)","r_qibolt_2":"TheLittleCrow, Versilian Studios LLC (Versilian Community Sample Library, VCSL)","r_qibolt_3":"TheLittleCrow, Versilian Studios LLC (Versilian Community Sample Library, VCSL)","r_questdone_1":"Versilian Studios (Sam Gossner)","r_quick_1":"Jan Schupke ('Vehicle', vehiclemusic.eu)","r_quick_2":"Jan Schupke ('Vehicle', vehiclemusic.eu)","r_quill_1":"Vrymaa","r_quill_2":"Vrymaa","r_quill_3":"Vrymaa","r_rat_atk_1":"Zabuhailo","r_rat_atk_2":"Zabuhailo","r_rat_call_1":"Zabuhailo","r_rat_call_2":"Zabuhailo","r_rat_die_1":"Zabuhailo","r_rat_hurt_1":"Zabuhailo","r_rat_hurt_2":"Zabuhailo","r_rooster_1":"lonemonk","r_rooster_2":"lonemonk","r_rustle_1":"Nox_Sound","r_rustle_2":"Nox_Sound","r_rustle_3":"Nox_Sound","r_rustle_4":"Nox_Sound","r_scroll_1":"spookymodem","r_scroll_2":"spookymodem","r_sheathe_1":"Ben Jaszczak & Brian Nelson (Still North Media)","r_sheep_1":"Yuval","r_shockbolt_1":"lentikula, follytowers, kev_durr","r_shockbolt_2":"follytowers, lentikula, kev_durr","r_shockbolt_3":"kev_durr, follytowers, lentikula","r_slain_1":"Versilian Studios (Sam Gossner)","r_smallwings_1":"Kinoton","r_smallwings_2":"sinewave1kHz","r_snake_atk_1":"florianreichelt","r_snake_atk_2":"florianreichelt","r_snake_atk_3":"TheKingOfGeeks360","r_snake_call_1":"JesterWhoo","r_snake_call_2":"JesterWhoo","r_snake_call_3":"schreibsel","r_snake_die_1":"JesterWhoo","r_snake_die_2":"schreibsel","r_snake_hurt_1":"TheKingOfGeeks360","r_snake_hurt_2":"florianreichelt","r_splash_1":"rubberduck","r_splash_2":"rubberduck","r_splash_3":"rubberduck","r_splash_4":"rubberduck","r_splash_5":"rubberduck","r_st_dirt_1":"Nox_Sound","r_st_dirt_2":"Nox_Sound","r_st_dirt_3":"Nox_Sound","r_st_dirt_4":"Nox_Sound","r_st_dirt_5":"Nox_Sound","r_st_dirt_6":"Nox_Sound","r_st_grass_1":"Nox_Sound","r_st_grass_2":"Nox_Sound","r_st_grass_3":"Nox_Sound","r_st_grass_4":"Nox_Sound","r_st_grass_5":"Nox_Sound","r_st_grass_6":"Nox_Sound","r_st_gravel_1":"Nox_Sound","r_st_gravel_2":"Nox_Sound","r_st_gravel_3":"Nox_Sound","r_st_gravel_4":"Nox_Sound","r_st_gravel_5":"Nox_Sound","r_st_gravel_6":"Nox_Sound","r_st_leaves_1":"Nox_Sound","r_st_leaves_2":"Nox_Sound","r_st_leaves_3":"Nox_Sound","r_st_leaves_4":"Nox_Sound","r_st_leaves_5":"Nox_Sound","r_st_leaves_6":"Nox_Sound","r_st_mud_1":"Nox_Sound","r_st_mud_2":"Nox_Sound","r_st_mud_3":"Nox_Sound","r_st_mud_4":"Nox_Sound","r_st_mud_5":"Nox_Sound","r_st_mud_6":"Nox_Sound","r_st_sand_1":"Nox_Sound","r_st_sand_2":"Nox_Sound","r_st_sand_3":"Nox_Sound","r_st_sand_4":"Nox_Sound","r_st_sand_5":"Nox_Sound","r_st_sand_6":"Nox_Sound","r_st_snow_1":"Nox_Sound","r_st_snow_2":"Nox_Sound","r_st_snow_3":"Nox_Sound","r_st_snow_4":"Nox_Sound","r_st_stairs_1":"NachtmahrTV","r_st_stairs_2":"NachtmahrTV","r_st_stone_1":"Nox_Sound","r_st_stone_2":"Nox_Sound","r_st_stone_3":"Nox_Sound","r_st_stone_4":"Nox_Sound","r_st_stone_5":"Nox_Sound","r_st_stone_6":"Nox_Sound","r_st_water_1":"Nox_Sound","r_st_water_2":"Nox_Sound","r_st_water_3":"Nox_Sound","r_st_water_4":"Nox_Sound","r_st_water_5":"Nox_Sound","r_st_wet_1":"rubberduck","r_st_wet_2":"rubberduck","r_st_wet_3":"rubberduck","r_st_wood_1":"Nox_Sound","r_st_wood_2":"Nox_Sound","r_st_wood_3":"Nox_Sound","r_st_wood_4":"Nox_Sound","r_st_wood_5":"Nox_Sound","r_st_wood_6":"Nox_Sound","r_stoneshot_1":"TheLittleCrow, JoseDu","r_stoneshot_2":"TheLittleCrow, JoseDu","r_sw_kick_1":"Vrymaa","r_sw_kick_2":"Vrymaa","r_sw_punch_1":"Nox_Sound","r_sw_punch_2":"Nox_Sound","r_sw_punch_3":"Nox_Sound","r_sw_staff_1":"Nightflame","r_sw_staff_2":"Nightflame","r_sw_staff_3":"Nightflame","r_old_sw_sword_1":"Ben Jaszczak & Brian Nelson (Still North Media)","r_old_sw_sword_2":"Ben Jaszczak & Brian Nelson (Still North Media)","r_old_sw_sword_3":"Ben Jaszczak & Brian Nelson (Still North Media)","r_old_sw_sword_4":"Ben Jaszczak & Brian Nelson (Still North Media)","r_swish_1":"Benjamin Burnes (Abstraction)","r_swish_2":"Benjamin Burnes (Abstraction)","r_swish_3":"Benjamin Burnes (Abstraction)","r_swish_4":"Benjamin Burnes (Abstraction)","r_swish_5":"Benjamin Burnes (Abstraction)","r_swish_6":"Benjamin Burnes (Abstraction)","r_talk_1":"Kenney (kenney.nl)","r_talk_2":"Kenney (kenney.nl)","r_tap_1":"Vrymaa","r_tap_2":"Vrymaa","r_thud_b_1":"jmdh","r_thud_b_2":"leonelmail","r_thud_m_1":"Wigglesworth","r_thud_m_2":"Wigglesworth","r_thud_s_1":"Wigglesworth","r_thud_s_2":"Wigglesworth","r_old_thunder_1":"richwise","r_old_thunder_2":"richwise","r_tick_1":"Versilian Studios (Sam Gossner)","r_tick_2":"Versilian Studios (Sam Gossner)","r_tp_in_1":"TheLittleCrow, Versilian Studios LLC (Versilian Community Sample Library, VCSL), Vehicle (Jan Schupke)","r_tp_in_2":"TheLittleCrow, Versilian Studios LLC (Versilian Community Sample Library, VCSL), Vehicle (Jan Schupke)","r_tp_in_3":"TheLittleCrow, Versilian Studios LLC (Versilian Community Sample Library, VCSL), Vehicle (Jan Schupke)","r_tp_out_1":"TheLittleCrow, Versilian Studios LLC (Versilian Community Sample Library, VCSL), Vehicle (Jan Schupke)","r_tp_out_2":"TheLittleCrow, Versilian Studios LLC (Versilian Community Sample Library, VCSL), Vehicle (Jan Schupke)","r_tp_out_3":"TheLittleCrow, Versilian Studios LLC (Versilian Community Sample Library, VCSL), Vehicle (Jan Schupke)","r_tradedone_1":"SpaceJoe, Versilian Studios (Sam Gossner)","r_troll_atk_1":"Halgrimm","r_troll_atk_2":"Halgrimm","r_troll_atk_3":"Halgrimm","r_troll_call_1":"Kodack","r_troll_call_2":"Kodack","r_troll_call_3":"Kodack","r_troll_die_1":"NPS/Jennifer Jerrett (สาธารณสมบัติ)","r_troll_die_2":"tonsil5","r_troll_hurt_1":"Halgrimm","r_troll_hurt_2":"Halgrimm","r_troll_hurt_3":"Halgrimm","r_twirl_1":"Benjamin Burnes (Abstraction)","r_twirl_2":"Benjamin Burnes (Abstraction)","r_twirl_3":"Benjamin Burnes (Abstraction)","r_twirl_4":"Benjamin Burnes (Abstraction)","r_twirls_1":"Benjamin Burnes (Abstraction)","r_twirls_2":"Benjamin Burnes (Abstraction)","r_twirls_3":"Benjamin Burnes (Abstraction)","r_old_unsheathe_1":"Ben Jaszczak & Brian Nelson (Still North Media)","r_old_unsheathe_2":"Ben Jaszczak & Brian Nelson (Still North Media)","r_wade_1":"rubberduck","r_wade_2":"rubberduck","r_wade_3":"rubberduck","r_wade_4":"rubberduck","r_wade_5":"rubberduck","r_wake_1":"Versilian Studios (Sam Gossner)","r_ward_1":"Versilian Studios LLC (Versilian Community Sample Library, VCSL)","r_ward_2":"Versilian Studios LLC (Versilian Community Sample Library, VCSL)","r_waterbolt_1":"TheLittleCrow, rubberduck","r_waterbolt_2":"TheLittleCrow, rubberduck","r_waterbolt_3":"TheLittleCrow, Renjility","r_wingbeat_1":"2create","r_wingbeat_2":"2create","r_wingbeat_3":"2create","r_wolf_atk_1":"qubodup","r_wolf_atk_2":"qubodup","r_wolf_atk_3":"qubodup","r_wolf_call_1":"betchkal","r_wolf_call_2":"betchkal","r_wolf_call_3":"betchkal","r_wolf_die_1":"unfa","r_wolf_die_2":"Soundscape_Leuphana","r_wolf_hurt_1":"unfa","r_wolf_hurt_2":"unfa","r_wolf_hurt_3":"unfa","r_throll_1":"rubberduck","r_throll_2":"Fission9","r_swell_1":"Versilian Studios LLC (Versilian Community Sample Library, VCSL)","r_swell_2":"Versilian Studios LLC (Versilian Community Sample Library, VCSL)","r_firechg_1":"kyles","r_firechg_2":"Nox_Sound","r_coldwind_1":"rubberduck","r_iceshat_1":"rubberduck","r_iceshat_2":"rubberduck","r_iceshat_3":"rubberduck","r_ring_1":"Versilian Studios LLC (Versilian Community Sample Library, VCSL)","r_whistle_1":"Benjamin Burnes (Abstraction)","r_gong_1":"Versilian Studios LLC (Versilian Community Sample Library, VCSL)","r_gong_2":"rubberduck"};/* ผู้บันทึกเสียงของแต่ละไฟล์ (ใบอนุญาต CC0 ถ้าไม่ได้ระบุว่าสาธารณสมบัติ) */
 /* ===== คลังเสียงจริง (เมนูผู้พัฒนา หัวข้อ เสียง): ฟังทุกเสียงในชุดทีละเสียง บอกชื่อ ใช้กับอะไร ผู้บันทึกเสียง และเสียงไหนเป็นเสียงสำรอง ===== */
 const KNTH={Footstep:'เสียงเท้าก้าว (Kenney)',DoorOpen:'เปิดประตูไม้',DoorClose:'ปิดประตูไม้',BookOpen:'เปิดหนังสือ',BookClose:'ปิดหนังสือ',BookFlip:'พลิกหน้าหนังสือ',BookPlace:'วางหนังสือลงโต๊ะ',Chop:'สับหรือตัดด้วยมีด',Cloth:'ผ้าเสียดสี',ClothBelt:'ผ้ากับเข็มขัดหนัง',Creak:'ไม้ลั่นเอี๊ยด',DrawKnife:'ชักกระบี่ออกจากฝัก',DropLeather:'ถุงหนังตกพื้น',HandleCoins:'กำเหรียญในมือ',HandleSmallLeather:'จับถุงหนังใบเล็ก',KnifeSlice:'ใบมีดเฉือน',MetalClick:'คลิกโลหะ',MetalLatch:'กลอนโลหะลงล็อก',MetalPot:'หม้อโลหะกระทบกัน',BeltHandle:'จับเข็มขัดหนัง',footstep_concrete:'ก้าวบนพื้นหิน (Kenney)',footstep_wood:'ก้าวบนพื้นไม้ (Kenney)',footstep_carpet:'ก้าวบนพรมหรือเสื่อ',impactMetal_light:'เหล็กกระทบเบา',impactPlate_light:'แผ่นโลหะกระทบเบา',impactSoft_medium:'ฟันหรือต่อยโดนเนื้อ',impactSoft_heavy:'กระแทกทึบหนัก',impactGeneric_light:'มือเกาะหิน',impactPlate_medium:'โลหะปะทะโลหะ'};
 const ROLETH={button:'เลื่อนในเมนูและกดเลือก',whoosh:'หันซ้ายขวา',open:'เปิดเมนูและหน้าต่าง',close:'ปิดเมนู',toggle:'เปิดปิดตัวเลือก และปุ่มตามสถานการณ์ขึ้นใหม่บนโทรศัพท์',slotset:'ติดตั้งวิชาลงปุ่มตัวเลข',bump:'เดินชนสิ่งกีดขวางหรือขอบแผนที่',
  notify:'แจ้งเตือน',chat:'ส่งข้อความแชทโลก',chatm:'ส่งข้อความแชทแผนที่',chatp:'ส่งข้อความส่วนตัว',chatt:'ส่งข้อความติดต่อทีมงาน',chatin:'มีข้อความแชทโลกเข้า',chatinm:'มีข้อความแชทแผนที่เข้า',chatinp:'มีข้อความส่วนตัวเข้า',purge:'ระบบแก้ไขอัตโนมัติแล้ว',page:'เปิดคู่มือและบันทึกการอัพเดท',pageflip:'เปิดหมวดและรายละเอียดในบันทึกการอัพเดท',bookclose:'ปิดคู่มือและบันทึกการอัพเดท',scroll:'เรียนรู้วิชาจากคัมภีร์',learn:'เรียนวิชาสำเร็จ',
  login:'เข้าเกม',register:'สร้างบัญชีใหม่ (สำรองของไฟล์ sounds/start)',online:'อินเทอร์เน็ตกลับมา',offline:'อินเทอร์เน็ตหลุด',logout:'ออกจากเกม (F10)',plon:'ผู้เล่นคนอื่นเข้าเกม',ploff:'ผู้เล่นคนอื่นออกจากเกม',achv:'ได้ใจยุทธ์หรือปลดล็อกตำราลับ (สำรอง)',starting:'นั่งสมาธิ (สำรอง)',
  pick:'เก็บของเข้ากระเป๋า',buy:'จ่ายเงินซื้อของและแลกเงิน',sell:'ขายของได้เงิน',coinpour:'ขายปลาและรับค่าชมตู้ปลา',gavel:'ประมูลสำเร็จ',drop:'ทิ้งของ',rare:'ได้ของหายาก (สำรอง)',
  bagopen:'เปิดกระเป๋า (สำรอง)',bagclose:'ปิดกระเป๋า (สำรอง)',bagmove:'เลื่อนดูของในกระเป๋า',potion:'กินโอสถ (สำรอง)',eat:'กินผลไม้ สมุนไพร และของกิน',sip:'ดื่มน้ำค้างวิญญาณ',equip:'ชักกระบี่ สวมอาวุธ',unequip:'เก็บกระบี่ ถอดของ',wear:'สวมชุดผ้าหรือชุดหนัง',wearh:'สวมเกราะเหล็ก หยก เกล็ด หรือศิลา',
  absorb:'ดูดซับหินวิญญาณหรือโอสถเพิ่มปราณ',shielddown:'เกราะปราณสลายไป',brkfail:'ทะลวงขั้นล้มเหลว',sigh:'ยันต์ทำงานหรือรักษาเรียบร้อย',horn:'เข้าสังกัดสำนัก (สำรอง)',situp:'ลุกจากการนั่งสมาธิ',door:'เข้าอาคาร',doorclose:'ออกจากอาคาร',
  harvest:'เก็บเกี่ยวสวนสมุนไพร',brew:'ปรุงโอสถสำเร็จ (สำรอง)',craft:'สร้างของสำเร็จ (สำรอง)',fishget:'ได้ปลา (สำรอง)',rod:'ทิ้งเบ็ดลงน้ำ (สำรอง)',tankput:'ใส่ปลาลงตู้ปลา (สำรอง)',teleport:'เคลื่อนย้าย (สำรอง)',
  climbup:'ปีนขึ้นเขา มือเกาะหิน (Page Up)',climbdn:'ปีนลงเขา (Page Down)',pcloth:'ผู้เล่นอื่นยืนอยู่ใกล้ เสื้อผ้าขยับตามทิศ',summit:'ปีนถึงยอดเขา (สำรอง)',medstart:'เริ่มนั่งสมาธิ (สำรอง)',
  land:'ลงจากกระบี่ (สำรอง)',fly:'ขี่กระบี่ลอยขึ้นฟ้า ลมหมุน',hurt:'เจ้าร้องเจ็บเมื่อถูกตี (สำรอง)',hurt2:'เจ้าร้องเจ็บตอนเลือดน้อย (สำรอง)',die:'เจ้าตาย (สำรองของไฟล์ sounds/lose)',revive:'ฟื้นที่ลานเกิด (สำรอง)',levelup:'เลื่อนขั้น (สำรอง)',qi:'พลังปราณ',heartbeat:'เลือดเหลือน้อย (สำรอง)',
  steps:'เสียงเท้าช่วงแรกที่เสียงยังถอดรหัสไม่เสร็จ',swoosh:'โจมตีทั่วไป',punch:'หมัดโดนตัว',clash:'ปะทะ',mdie:'อสูรตาย (สำรอง)',bosskill:'ปราบบอสสำเร็จ (สำรองของไฟล์ sounds/win)',bossSpawn:'บอสเกิดใหม่ (สำรอง)',bossnear:'บอสอยู่ใกล้ (สำรอง)',arena:'ลานประลอง (สำรอง)',gong:'ฆ้อง (สำรอง)',sectenter:'เข้าเขตสำนัก (สำรอง)',
  spell:'ใช้พลังทั่วไป',fire:'ไฟ',thunder:'ฟ้าร้อง',ice:'น้ำแข็ง',earth:'ศิลา',heal:'รักษา',buff:'พลังห่อหุ้มตัว',explosion:'ระเบิด'};
 const FSN={v:'บนดินในหมู่บ้าน',vs:'บนลานหินกลางหมู่บ้าน',f:'บนทุ่งหญ้า',tg:'บนพงหญ้าสูง',wd:'บนพื้นป่า',dl:'บนใบไม้แห้งกรอบ',b:'บนใบไม้แห้งในป่าไผ่และชายป่า',w:'บนกรวดในหุบเขาหมาป่า',rd:'บนดินทางหมาป่า',m:'บนกรวดหินในเทือกเขา',mr:'เกาะหน้าผาตอนปีนเขา',c:'บนพื้นหินเมืองหลวง',k:'บนลานหินสำนัก',dk:'บนท่าหินดำชื้นของเมืองตลาดมืด',k4:'บนลานหินดำของสำนักมารเงาโลหิต',tf:'บนดินอัดปนฟางของหมู่บ้านทุ่งรวงทอง',in:'บนพื้นไม้ในอาคาร',mud:'บนโคลนริมน้ำ',water:'ในน้ำตื้น',sand:'บนทรายเปียกริมลำธาร',bridge:'บนสะพานไม้'};
 const PLATH={kfire:'ใช้วิชาไฟ',kearth:'ใช้วิชาศิลา',kair:'ใช้วิชาลมหรือสายฟ้า',kwater:'ใช้วิชาน้ำหรือน้ำแข็ง',ksword:'ใช้วิชากระบี่',kfist:'ใช้วิชาหมัดฝ่ามือ',kqi:'ใช้ดัชนีปราณ',kheal:'ใช้วิชารักษา',kbuff:'ใช้เกราะปราณ',fly:'ขี่กระบี่ลอยขึ้น',land:'ลงจากกระบี่',med:'นั่งสมาธิ',up:'ลุกจากสมาธิ',pick:'เก็บของ',bag:'เปิดกระเป๋า',drink:'กินโอสถ',lvl:'เลื่อนขั้น',die:'ตาย',rev:'ฟื้น',rsp:'ฟื้นที่ลานเกิด',frsp:'ฟื้นที่ลานเกิด',climbd:'ปีนลงเขา',eat:'กินของ',sip:'ดื่ม',pill:'กินโอสถ',brew:'ปรุงโอสถ',cft:'สร้างของ',rod:'ทิ้งเบ็ด',tank:'ใส่ปลาลงตู้',climb:'ปีนเขา',door:'เข้าออกประตู',hurt:'ถูกตี',tp:'เคลื่อนย้าย',craft:'สร้างของ',fish:'ตกปลา',eq:'สวมอาวุธหรือเกราะ',coin:'ซื้อขาย',scroll:'เรียนคัมภีร์'};
 const knName=n=>{let m=/^r_(.+)_(\d+)$/.exec(n);if(m)return(RSTH[m[1]]||m[1])+' แบบ '+m[2]+' ('+n+')';
  m=/^([A-Za-z]+?)(\d*)$/.exec(n);let b=n,k='';if(m){b=m[1];k=m[2]}else{m=/^([A-Za-z_]+?)_(\d+)$/.exec(n);if(m){b=m[1];k=String(+m[2]+1)}}return(KNTH[b]||n)+(k?' แบบ '+k:'')+' ('+n+')'};/* ชื่อแบบ r_st_grass_3 แบบ Footstep3 และแบบ footstep_wood_002 */
 /* ดัชนีว่าแต่ละไฟล์ใช้กับอะไร สร้างครั้งเดียวตอนเปิดคลังเสียง */
 let KNU=null;
 const knUseIdx=()=>{const U={},add=(n,t)=>{if(!n||!t)return;const L=U[n]=U[n]||[];if(!L.includes(t))L.push(t)};
  Object.keys(FSURF).forEach(k=>{(FT[FSURF[k].set]||[]).forEach(n=>add(n,'เดิน'+(FSN[k]||k)))});FT.wade.forEach(n=>add(n,'ลุยน้ำ'));FT.splash.forEach(n=>add(n,'ก้าวลงน้ำและลงจากกระบี่ในน้ำ'));
  Object.keys(ROLE).forEach(r=>{const R=ROLE[r];(R.kn||[]).concat(R.knf||[]).forEach(e=>{if(e&&e.kn)add(e.kn,ROLETH[r]||(/^sk_/.test(r)?'วิชา '+((SK[r.slice(3)]||{}).n||r.slice(3))+' (สำรอง)':/^m_/.test(r)?'อสูร '+((MD[r.slice(2)]||{}).n||r.slice(2))+' ร้อง (สำรอง)':/^n_/.test(r)?'ผู้คน '+r.slice(2)+' ทำงานอยู่ใกล้ๆ':/^amb_/.test(r)?'บรรยากาศเขต '+r.slice(4)+' (สำรอง)':r))})});
  Object.keys(SEQ).forEach(k=>SEQ[k].forEach(a=>knExp(a[0]).forEach(n=>add(n,SEQTH[k]||k))));
  Object.keys(MVOX).forEach(k=>{const v=MVOX[k],nm=(MD[k]&&MD[k].n)||k;MVT.forEach(t=>rs(v[t]).forEach(n=>add(n,'อสูร '+nm+' '+MVTH[t])))});
  Object.keys(SK).forEach(id=>{const k=SK[id];if(!k||k.passive)return;const C=SKC(id,k);[C.ch,C.rel,C.imp].forEach(x=>{if(x)rs(x).forEach(n=>add(n,'วิชา '+k.n))});if(C.th)rs('thunder').forEach(n=>add(n,'วิชา '+k.n))});
  WATERS.forEach(f=>add(f.loop,'เสียงน้ำ '+f.n));add('r_lp_frogs_1','กบร้องที่บึง');add('r_lp_windhigh_1','ลมตอนขี่กระบี่และตอนเกาะภูเขา');
  Object.keys(ZBED).forEach(z=>{const q=Z.find(a=>a.id===z);add(ZBED[z][0],'บรรยากาศ'+(q?q.n:'ในอาคาร'))});
  Object.keys(SCN).forEach(z=>{const q=Z.find(a=>a.id===z);SCN[z].forEach(e=>{const k=({smith:'anvil',bird:'bird_day',creak:'creaktree',wings:'wingbeat',practice:'sw_sword'})[e[0]]||e[0];rs(k).forEach(n=>add(n,'เสียงชีวิต'+(q?q.n:({cm:'ย่านตลาดเซียน',cl:'ย่านหอคัมภีร์',ci:'ย่านโรงเตี๊ยม',cq:'ลานภารกิจ',cg:'สวนศิลา',cs:'ลานกว้างใต้เมืองหลวง'})[z]||z)))})});
  Object.keys(PLA).forEach(k=>PLA[k].forEach(a=>rs(a[0]).forEach(n=>add(n,'ผู้เล่นอื่น'+(PLATH[k]||k)))));
  CREAK.forEach(n=>add(n,'พื้นไม้ลั่นในอาคาร'));IMP.plate.forEach(n=>add(n,'เกราะโลหะกระทบกันเวลาเดิน'));['hit_block','hit_crush','hit_punch','hit_leather'].forEach(k=>rs(k).forEach(n=>add(n,'อสูรตีโดนเจ้า')));
  ['thud_s','thud_m','thud_b'].forEach(k=>rs(k).forEach(n=>add(n,'ร่างอสูรล้มลงตอนตาย')));rs('hum_hurt').forEach(n=>add(n,'เจ้าร้องเจ็บเมื่อถูกตี'));rs('fhurt').forEach(n=>add(n,'ตัวละครเพศหญิงร้องเจ็บเมื่อถูกตี'));rs('fdie').forEach(n=>add(n,'ตัวละครเพศหญิงร้องตอนตาย'));rs('hit_clash').forEach(n=>add(n,'ฟันโดนอสูรผิวแข็ง'));
  [['throll','รวมพลังสายฟ้า ฟ้าคำรามครืนในก้อนเมฆ และฟ้าร้องก้องตามหลังฟ้าผ่า'],['swell','รวมพลัง ฉาบสั่นค่อยๆ ดังขึ้นจนถึงตอนปล่อยพลัง'],['firechg','รวมพลังไฟ ไฟลุกพรึ่บๆ ค่อยๆ แรงขึ้น'],['coldwind','รวมพลังพายุหิมะ ลมหนาวหวีดหวิว'],['iceshat','พายุหิมะโดนเป้า น้ำแข็งแตก'],['ring','ชักกระบี่ เสียงใบกระบี่ดังเช้งงง'],['whistle','คลื่นกระบี่แหวกอากาศหวีดหวิว'],['gong','บอสคำราม ฆ้องสะท้านใจ หวาดกลัว']].forEach(a=>rs(a[0]).forEach(n=>add(n,a[1])));
  ['r_lp_windopen_1','r_lp_windforest_1','r_lp_windhigh_1'].forEach(n=>add(n,'ลมพัดเป็นระลอกยาว 5 ถึง 8 วินาที (บรรยากาศหลายชั้น)'));rs('leaves').forEach(n=>add(n,'ใบไม้ไหวตามลม และลมผ่านกิ่งต้นไม้ใหญ่'));add('r_lp_night_1','แมลงร้องเบาๆ ในทุ่งและป่า');
  (window.__KNUSE||[]).forEach(a=>{try{add(a[0],a[1])}catch(e){}});/* รอบที่ 77: เสียงที่ระบบเรียกตรงจากโค้ด บอกหน้าที่ไว้ที่ window.__KNUSE */
  return U};
 window.__KNUIDX188=()=>knUseIdx();/* รอบ 188: ตัวตรวจนับเสียงเสริมที่ไม่ได้ใช้ */const knUse=n=>{if(!KNU)KNU=knUseIdx();const L=KNU[n]||[];return L.length>6?L.slice(0,6).join(' / ')+' และอีก '+(L.length-6)+' อย่าง':L.join(' / ')};
 const knPlay=n=>{const R=ROLE.knlib;if(!R||!KN.url[n])return false;knWant(n,1);R.kn=[knEnt(n,1)];return !!play('knlib',1)};
 const libMenu=()=>{const names=Object.keys(KN.url);if(!names.length)return say('ไม่พบชุดเสียงในไฟล์นี้');KNU=knUseIdx();
  const used=names.filter(n=>KNU[n]&&KNU[n].length),spare=names.filter(n=>!(KNU[n]&&KNU[n].length)),D=audDiag(),dec=Object.keys(KN.buf).length,by=n=>KNBY[n]||(EXT188.src[n]?'FilmCow (Jason Steele) ชุด Recorded ไฟล์ '+EXT188.src[n]:(/^r_/.test(n)?'ไม่ระบุ':'Kenney'));
  const it=[{t:'สถานะ ชุดเสียงจริง '+KN.n+' เสียง ถอดรหัสพร้อมเล่นตอนนี้ '+dec+' เสียง รอถอด '+KQ.q.length+' เสียง'+(KN.fail.length?' ถอดไม่ได้ '+KN.fail.length+' เสียง':'')+' คืนหน่วยความจำแล้ว '+KQ.ev+' ครั้ง เดินไปแล้ว '+D.foot.moves+' ก้าว'+(D.foot.miss?' ไม่มีเสียง '+D.foot.miss+' ก้าว':' มีเสียงทุกก้าว')+(SYN.n?' เหตุการณ์ที่หาเสียงจริงไม่ได้ '+SYN.n+' ครั้ง':' ไม่มีเสียงสังเคราะห์')},
   {t:'ใช้อยู่ '+used.length+' เสียง กด Enter ที่ชื่อเสียงเพื่อฟัง'}].concat(used.map(n=>({t:knName(n)+' — ใช้กับ '+knUse(n)+' — บันทึกเสียงโดย '+by(n),n})),[{t:'สำรอง ยังไม่ได้ใช้ '+spare.length+' เสียง เก็บไว้ใช้ภายหลัง'}],spare.map(n=>({t:knName(n)+' — สำรอง — บันทึกเสียงโดย '+by(n),n})));
  it.unshift({t:'โหมดฟังเสียง ตอนนี้: '+(window.__LIBALL?'ผู้เล่นทั้งเกมได้ยินด้วย':'เจ้าได้ยินคนเดียว')+' กด Enter เพื่อสลับ',tog:1});/* รอบที่ 75: ผู้พัฒนาเลือกได้ว่าเสียงที่กดฟังให้ทั้งเกมได้ยินหรือได้ยินคนเดียว */
  menu('คลังเสียงจริง '+KN.n+' เสียง',it,{ent:x=>{if(x.tog){window.__LIBALL=!window.__LIBALL;mode='play';mn=null;say('โหมดฟังเสียง: '+(window.__LIBALL?'ผู้เล่นทั้งเกมได้ยินด้วย':'เจ้าได้ยินคนเดียว'),1);return libMenu()}if(x.n){if(!knPlay(x.n))say('เล่นเสียงนี้ไม่ได้');else if(window.__LIBALL){try{window.__SND75&&window.__SND75.send(x.n)}catch(e){}}}else say(x.t,1)}})};
 /* ===== ดนตรีจีนโบราณ (MUS) แต่งสดตามสถานที่ เล่นจากเสียงเครื่องดนตรีจริงที่ฝังในไฟล์ =====
    เสียงเครื่องดนตรี: Fluid R3 GM SoundFont โดย Frank Wen ใบอนุญาต CC BY 3.0 (ไฟล์จาก gleitz/midi-js-soundfonts) ตัดเฉพาะโน้ตบันไดเสียงจีนห้าเสียง กง ซาง เจวี๋ย เจิง อวี่ (D E F# A B)
     zheng = กู่เจิง (จากเสียงพิณโคโตะ) / xiao = ขลุ่ยเซียว (จากเสียงขลุ่ยไม้ไผ่ชากุฮาจิ) / yq = หยางฉิน (ขิมจีน) / pipa = พิณผีผา (จากเสียงซามิเซ็ง)
     drum = กลองศึก / bell = ระฆังวัด / muyu = มู่อวี๋ (เกราะไม้วัด)
    ข้อมูลอยู่ในแท็ก script ชนิด application/json ที่มี id ชื่อ muspack ท้ายไฟล์ ถอดรหัสตอนผู้เล่นกดปุ่มครั้งแรก
    MSTY = แบบเพลงของแต่ละสถานที่: bpm ความเร็ว, tr เลื่อนคีย์ (ครึ่งเสียง), ctr เสียงหลักของบทเพลง (0 กง 1 ซาง 2 เจวี๋ย 3 เจิง 4 อวี่),
     arp/al/ah เครื่องดีดพื้นหลังและช่วงเสียง, mel/ml/mh ทำนองหลักและช่วงเสียง, bass เสียงต่ำ, perc+pp จังหวะเครื่องเคาะ 8 จังหวะย่อยต่อห้อง, pe เคาะทุกกี่ห้อง,
     bell ระฆังทุกกี่ห้อง, dens ความถี่โน้ตพื้นหลัง, gl โอกาสรูดสายกู่เจิงตอนขึ้นวลีใหม่, vol ความดังของแบบเพลง, fi เวลาค่อยๆ ดังขึ้นตอนเริ่มแบบเพลง (ค่าเริ่ม 0.4)
    ทำนองแต่งใหม่ตลอด (วลีละ 3 ถึง 6 โน้ต เดินทีละขั้นในบันไดเสียงห้าเสียง จบวลีที่เสียงหลัก) จึงไม่วนซ้ำจนน่าเบื่อ
    เปลี่ยนสถานที่: เพลงเดิมค่อยๆ เบาลง 1 วินาทีแล้วแบบเพลงใหม่ค่อยๆ ดังขึ้น ต่อสู้อยู่ (ออโต้ หรือเป้าหมายที่สู้กันอยู่ใกล้ตัว) เปลี่ยนเป็นเพลงศึก ค้างไว้ 8 วินาทีหลังสู้เสร็จ
    ปรับเสียง: Shift+Page Up ดังขึ้น Shift+Page Down เบาลง ระดับ 0 ถึง 10 (S.bgmLv ค่าเริ่ม 5 บันทึกในเซฟ) ระดับ 0 = ปิดดนตรี F3 = ปิดเปิดดนตรีและบรรยากาศทั้งหมด
    ดนตรีเบาลงชั่วครู่เฉพาะเหตุการณ์ใหญ่ (duck) ไม่เบาลงตอนเปิดเมนู ตามกฎเหล็กหมวด 2 */
 const MUS={ready:false,busy:false,tries:0,n:0,ok:0,fail:[],buf:{},bus:null,style:'',on:false,fadeT:0,nt:0,step:0,bar:0,ph:null,prog:null,notes:0,last:0,err:0,want:'',fightT:0,force:null};
 let MPK=null;try{const el=document.getElementById('muspack');MPK=el?JSON.parse(el.textContent||'null'):null;if(MPK&&typeof MPK==='object')Object.keys(MPK).forEach(i=>{MUS.n+=Object.keys(MPK[i]||{}).length});else MPK=null}catch(e){MPK=null}
 const MPC={C:0,D:2,E:4,'F#':6,G:7,A:9,B:11};
 const n2m=nt=>{const m=/^([A-G]#?)(\d)$/.exec(nt);return m?12*(+m[2]+1)+MPC[m[1]]:60};
 const PENT=[0,2,4,7,9];
 const deg=i=>50+12*Math.floor(i/5)+PENT[((i%5)+5)%5];/* ลำดับโน้ตในบันไดเสียงห้าเสียง 0 = D3, 5 = D4, 10 = D5, 15 = D6 */
 const MSTY={
  village:{bpm:72,tr:0,ctr:0,arp:'zheng',al:5,ah:12,mel:'xiao',ml:6,mh:13,bass:'zheng',perc:'muyu',pp:[0,0,.32,0,0,0,.28,0],pe:1,bell:0,dens:.5,gl:.2,vol:1},
  bamboo:{bpm:66,tr:2,ctr:4,arp:'zheng',al:5,ah:11,mel:'xiao',ml:10,mh:15,bass:'zheng',perc:'muyu',pp:[.24,0,0,.2,0,0,0,0],pe:1,bell:0,dens:.35,gl:.15,vol:1},
  valley:{bpm:58,tr:-2,ctr:1,arp:'zheng',al:3,ah:9,mel:'xiao',ml:5,mh:11,bass:'zheng',perc:'drum',pp:[.6,0,0,0,0,0,0,0],pe:2,bell:0,dens:.3,gl:.1,vol:1},
  mountain:{bpm:50,tr:-3,ctr:4,arp:'zheng',al:2,ah:10,mel:'xiao',ml:6,mh:12,bass:'zheng',perc:'',pp:[],pe:1,bell:4,dens:.25,gl:.1,vol:1},
  city:{bpm:92,tr:0,ctr:3,arp:'yq',al:6,ah:13,mel:'xiao',ml:8,mh:14,bass:'zheng',perc:'muyu',pp:[.38,0,.24,0,.38,0,.24,0],pe:1,bell:0,dens:.72,gl:.1,vol:.95},
  sect:{bpm:56,tr:0,ctr:0,arp:'zheng',al:5,ah:11,mel:'xiao',ml:5,mh:12,bass:'zheng',perc:'muyu',pp:[.2,0,0,0,0,0,0,0],pe:1,bell:4,dens:.3,gl:.1,vol:1},
  herbsect:{bpm:64,tr:2,ctr:3,arp:'yq',al:6,ah:12,mel:'xiao',ml:8,mh:13,bass:'zheng',perc:'',pp:[],pe:1,bell:8,dens:.4,gl:.15,vol:.95},
  temple:{bpm:48,tr:-2,ctr:4,arp:'zheng',al:3,ah:8,mel:'',ml:0,mh:0,bass:'zheng',perc:'muyu',pp:[.36,0,.36,0,.36,0,.36,0],pe:1,bell:2,dens:.2,gl:0,vol:.9},
  indoor:{bpm:70,tr:2,ctr:3,arp:'zheng',al:5,ah:12,mel:'',ml:0,mh:0,bass:'zheng',perc:'',pp:[],pe:1,bell:0,dens:.45,gl:.1,vol:.8},
  arena:{bpm:120,tr:-2,ctr:1,arp:'pipa',al:3,ah:8,mel:'pipa',ml:5,mh:8,bass:'zheng',perc:'drum',pp:[.85,0,.4,0,.7,0,.4,.3],pe:1,bell:0,dens:.8,gl:0,vol:.95},
  battle:{bpm:112,tr:-2,ctr:1,arp:'pipa',al:3,ah:8,mel:'xiao',ml:6,mh:12,bass:'zheng',perc:'drum',pp:[.75,0,0,.38,.6,0,.3,0],pe:1,bell:0,dens:.7,gl:.2,vol:.95},
  meditate:{bpm:40,tr:0,ctr:0,arp:'zheng',al:10,ah:13,mel:'xiao',ml:5,mh:10,bass:'zheng',perc:'',pp:[],pe:1,bell:4,dens:.18,gl:0,vol:.72,fi:1.5},/* นั่งสมาธิ: ช้า เบา ลอยๆ ค่อยๆ ดังขึ้นช้ากว่าเพลงอื่น (fi = เวลาค่อยๆ ดังขึ้น) */
  peak:{bpm:46,tr:-3,ctr:4,arp:'zheng',al:8,ah:14,mel:'xiao',ml:9,mh:15,bass:'',perc:'',pp:[],pe:1,bell:2,dens:.22,gl:.25,vol:.9},
  sky:{bpm:80,tr:3,ctr:3,arp:'zheng',al:8,ah:13,mel:'xiao',ml:10,mh:14,bass:'',perc:'',pp:[],pe:1,bell:0,dens:.5,gl:.3,vol:.95},
   /* PATCH 35 ดนตรีเฉพาะย่านของเมืองหลวง ใช้เครื่องดนตรีจีนโบราณเดิม (เจิ้ง ขลุ่ย หยางฉิน ผีผา กลอง ระฆัง) */
   cmk:{bpm:100,tr:2,ctr:3,arp:'yq',al:7,ah:14,mel:'xiao',ml:9,mh:15,bass:'zheng',perc:'muyu',pp:[.4,0,.3,0,.4,0,.3,.2],pe:1,bell:0,dens:.8,gl:.1,vol:.95},
   clb:{bpm:44,tr:-2,ctr:0,arp:'zheng',al:5,ah:10,mel:'xiao',ml:6,mh:11,bass:'',perc:'',pp:[],pe:1,bell:4,dens:.22,gl:.12,vol:.8},
   cin:{bpm:76,tr:2,ctr:4,arp:'pipa',al:4,ah:10,mel:'xiao',ml:6,mh:12,bass:'zheng',perc:'muyu',pp:[.3,0,0,.2,0,0,.3,0],pe:1,bell:0,dens:.55,gl:.1,vol:.9},
   cqm:{bpm:108,tr:-2,ctr:1,arp:'pipa',al:3,ah:9,mel:'xiao',ml:5,mh:11,bass:'zheng',perc:'drum',pp:[.7,0,0,.3,.5,0,.3,0],pe:1,bell:0,dens:.6,gl:.05,vol:.92},
   cgd:{bpm:52,tr:2,ctr:3,arp:'zheng',al:7,ah:13,mel:'xiao',ml:9,mh:15,bass:'',perc:'',pp:[],pe:1,bell:8,dens:.3,gl:.3,vol:.85},
   /* รอบ 205: โรงน้ำชาสมาคม (ช้า เบา ไม่กลบเสียงชงชา) และเมืองหลินเจียง (ตลาดริมแม่น้ำ) */
   rjtea:{bpm:64,tr:2,ctr:4,arp:'zheng',al:5,ah:11,mel:'xiao',ml:7,mh:12,bass:'zheng',perc:'muyu',pp:[.2,0,0,0,.16,0,0,0],pe:1,bell:0,dens:.34,gl:.15,vol:.7},
   rjcity:{bpm:84,tr:0,ctr:3,arp:'yq',al:6,ah:13,mel:'xiao',ml:8,mh:14,bass:'zheng',perc:'muyu',pp:[.32,0,.2,0,.32,0,.2,0],pe:1,bell:0,dens:.6,gl:.12,vol:.9},
   /* รอบ 206: หมู่บ้านรื่นรมย์ โลกปัจจุบัน ทำนองของตัวเอง (หยางฉินสดใส ขลุ่ยเซียว คีย์สูงกว่าทุกที่ กลางวลีที่ขั้นที่สาม) ยังเป็นเครื่องดนตรีจีนโบราณตามกฎหมวด 7 ข้อ 10 */
   mwres:{bpm:76,tr:5,ctr:2,arp:'yq',al:7,ah:13,mel:'xiao',ml:8,mh:14,bass:'zheng',perc:'muyu',pp:[.22,0,0,.16,0,.2,0,0],pe:1,bell:0,dens:.5,gl:.1,vol:.8},
   cst:{bpm:84,tr:0,ctr:0,arp:'zheng',al:4,ah:11,mel:'xiao',ml:7,mh:13,bass:'zheng',perc:'drum',pp:[.5,0,0,0,.3,0,0,0],pe:2,bell:4,dens:.5,gl:.15,vol:.95}};
  const CMUS={cm:'cmk',cl:'clb',ci:'cin',cq:'cqm',cg:'cgd',cs:'cst'};
 const MSTYTH={village:'หมู่บ้านและทุ่ง',bamboo:'ป่าไผ่และชายป่า',valley:'หุบเขาและทางหมาป่า',mountain:'เทือกเขา',city:'เมืองหลวง',sect:'สำนักกระบี่',herbsect:'หุบเขาโอสถ',temple:'อารามวัชระ',indoor:'ในอาคาร',arena:'ลานประลอง',battle:'ต่อสู้',meditate:'นั่งสมาธิ',peak:'บนภูเขาที่ปีนขึ้นไป',sky:'ขี่กระบี่เหาะ',cmk:'ย่านตลาดเซียน',clb:'ย่านหอคัมภีร์',cin:'ย่านโรงเตี๊ยมและร้านน้ำชา',cqm:'ลานภารกิจเมืองหลวง',cgd:'สวนศิลาและสระบัวทอง',cst:'ลานกว้างใต้เมืองหลวง',rjtea:'โรงน้ำชาสมาคม ดาวเหรินเจียน',rjcity:'เมืองหลินเจียง ดาวเหรินเจียน',mwres:'หมู่บ้านรื่นรมย์ โลกปัจจุบัน'};
 const INSTH={zheng:'กู่เจิง',xiao:'ขลุ่ยเซียว',yq:'หยางฉิน',pipa:'ผีผา',drum:'กลองศึก',bell:'ระฆัง',muyu:'มู่อวี๋'};
 const INSV={zheng:.9,xiao:.62,yq:.78,pipa:.8,drum:.95,bell:.55,muyu:.45},INSP={zheng:-.28,xiao:.26,yq:-.18,pipa:.18,drum:0,bell:.06,muyu:-.34};
 const musDecode=async()=>{if(MUS.busy||MUS.ready||!MPK)return;MUS.busy=true;MUS.tries++;
  try{const c=getAC();
   for(const ins of Object.keys(MPK)){const L=MUS.buf[ins]=MUS.buf[ins]||[];
    for(const nt of Object.keys(MPK[ins])){if(L.some(x=>x.nt===nt))continue;
     try{const bin=atob(MPK[ins][nt]),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
      const b=await new Promise((ok,no)=>{const p=c.decodeAudioData(u8.buffer,ok,no);if(p&&p.catch)p.catch(no)});
      L.push({nt,m:n2m(nt),b,off:onsetOf(b)});MUS.ok++;const fi=MUS.fail.indexOf(ins+':'+nt);if(fi>=0)MUS.fail.splice(fi,1)}
     catch(e){if(!MUS.fail.includes(ins+':'+nt))MUS.fail.push(ins+':'+nt)}}
    L.sort((a,b)=>a.m-b.m)}
   MUS.ready=Object.keys(MPK).every(i=>MUS.buf[i]&&MUS.buf[i].length>0)}catch(e){MUS.err++}
  MUS.busy=false};
 const musKick=()=>{if(MPK&&!MUS.ready&&!MUS.busy&&MUS.tries<3)musDecode()};
 ['pointerdown','touchend','keydown','click'].forEach(ev=>addEventListener(ev,musKick,{passive:true,capture:true}));
 try{if(navigator.userActivation&&navigator.userActivation.hasBeenActive)setTimeout(musKick,50)}catch(e){}
 /* ห้องก้องเดิมที่สร้างจากสัญญาณสุ่ม (irBuf) เอาออกแล้ว ใช้ Freeverb (rvMake) ของช่องเสียงรวมแทน */
 /* ทางเสียง: เครื่องดนตรีแต่ละชิ้นวางซ้ายขวาต่างกันเหมือนวงดนตรีนั่งเล่น ผ่านเสียงก้องและตัวคุมความดัง
    ทางดนตรี (out) ดังตามระดับ Shift+Page Up/Down ส่วนทางเสียงเหตุการณ์ (fxOut) ดังคงที่ ไม่ขึ้นกับระดับดนตรี */
 const musGraph=c=>{if(MUS.bus&&MUS.bus.c===c)return MUS.bus;
  const B={c,ins:{},fx:{}},hall=rvMake(c);hall.set({room:.78,damp:.35,wet:.3},.01);/* รอบที่ 5: ห้องก้องของดนตรีเป็น Freeverb แบบศาลาใหญ่ แทนห้องก้องเดิมที่สร้างจากสัญญาณสุ่ม */
  const mk=(gainV,wetV,isFx)=>{const out=c.createGain();out.gain.value=gainV;const comp=c.createDynamicsCompressor();comp.threshold.value=-12;comp.ratio.value=3;out.connect(comp);comp.connect(busIn(c,isFx?'ui':'bgm'));
   const dry=c.createGain(),send=c.createGain(),wet=c.createGain();wet.gain.value=wetV/.3;dry.connect(out);if(isFx){const M=mixInit(c);if(M.rv)send.connect(M.rv.in)}else{send.connect(hall.in);hall.out.connect(wet);wet.connect(out)}
   const ch={};Object.keys(INSV).forEach(k=>{const g=c.createGain();g.gain.value=INSV[k]*(isFx?1.1:1);let n=g;if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=isFx?0:INSP[k];g.connect(p);n=p}n.connect(dry);n.connect(send);ch[k]=g});
   return{out,ch}};
  const m=mk(0,.3,false),f=mk(1,.22,true);B.out=m.out;B.ins=m.ch;B.fxOut=f.out;B.fx=f.ch;MUS.bus=B;return B};
 const nearest=(ins,m)=>{const L=MUS.buf[ins];if(!L||!L.length)return null;let b=L[0],bd=1e9;for(const x of L){const d=Math.abs(x.m-m);if(d<bd){bd=d;b=x}}return b};
 /* เล่นโน้ต 1 ตัว: ins เครื่องดนตรี, m ระดับเสียง (เลข MIDI), t เวลา, vel ความดัง, dur ความยาว (ว่าง = ปล่อยจนเสียงจาง), toFx = ทางเสียงเหตุการณ์ */
 const vox=(ins,m,t,vel,dur,toFx)=>{const B=MUS.bus,s0=nearest(ins,m);if(!B||!s0)return false;const c=B.c,dst=(toFx?B.fx:B.ins)[ins];if(!dst)return false;
  const s=c.createBufferSource(),g=c.createGain(),r=Math.pow(2,(m-s0.m)/12);s.buffer=s0.b;s.playbackRate.value=r;
  g.gain.setValueAtTime(Math.max(0,Math.min(1.2,vel)),t);const len=(s0.b.duration-s0.off)/r;let end=t+len;
  if(dur&&dur<len){g.gain.setTargetAtTime(0,t+dur,.12);end=Math.min(end,t+dur+.7)}
  s.connect(g);g.connect(dst);s.onended=()=>{try{g.disconnect()}catch(e){}};s.start(t,s0.off);s.stop(end+.02);MUS.notes++;return true};
 const PROGS=[[0,3,4,0],[0,2,3,0],[0,4,3,0],[0,3,0,4],[0,1,3,0]];
 const clampI=(i,lo,hi)=>{while(i<lo)i+=5;while(i>hi)i-=5;return Math.max(lo,Math.min(hi,i))};
 const nearCtr=(i,ctr)=>{for(let d=0;d<3;d++){if(((i+d)%5+5)%5===ctr)return i+d;if(((i-d)%5+5)%5===ctr)return i-d}return i};
 const mkPhrase=st=>{const n=3+Math.floor(Math.random()*4),D=[2,2,1,1,3,4,2,6],ph=[];let i=clampI(st.ml+Math.floor(Math.random()*(st.mh-st.ml+1)),st.ml,st.mh),s=0;
  for(let k=0;k<n&&s<14;k++){const d=k===n-1?Math.max(3,D[Math.floor(Math.random()*D.length)]):D[Math.floor(Math.random()*D.length)];
   if(k===n-1)i=clampI(nearCtr(i,st.ctr),st.ml,st.mh);ph.push({s,i,d});s+=d;i=clampI(i+[-2,-1,-1,1,1,2][Math.floor(Math.random()*6)],st.ml,st.mh)}
  return ph};
 /* แต่ง 1 จังหวะย่อย (โน้ตเขบ็ต 1 ชั้น) ที่เวลา t */
 const musStep=t=>{const st=MSTY[MUS.style];if(!st)return;const sp=MUS.step%8,bar=MUS.bar,dt=60/st.bpm/2,T=st.tr;
  if(sp===0&&(!MUS.prog||bar%4===0))MUS.prog=PROGS[Math.floor(Math.random()*PROGS.length)];
  const root=st.ctr+(MUS.prog?MUS.prog[bar%4]:0);
  if(st.bass&&sp===0)vox(st.bass,deg(clampI(root,0,4))+T,t,.5);
  if(st.bass&&sp===4&&Math.random()<.45)vox(st.bass,deg(clampI(root+3,0,6))+T,t,.3);
  if(st.arp&&Math.random()<st.dens*(sp%2?.8:1.1)){const pat=[0,2,3,5,3,2,1,3],i=clampI(root+st.al+pat[sp],st.al,st.ah);vox(st.arp,deg(i)+T,t,(sp===0?.5:.34)+Math.random()*.08)}
  if(st.mel){if(sp===0&&!MUS.ph&&bar%2===0&&Math.random()<.8){MUS.ph={n:mkPhrase(st),s0:MUS.step};
    if(st.gl&&Math.random()<st.gl){const top=clampI(st.al+5,st.al,st.ah+3);for(let k=0;k<6;k++)vox('zheng',deg(top-5+k)+T,t+k*dt*.18,.18+k*.04)}}
   if(MUS.ph){const rel=MUS.step-MUS.ph.s0;MUS.ph.n.forEach(nn=>{if(nn.s===rel){const long=st.mel==='xiao';vox(st.mel,deg(nn.i)+T,t,long?.55:.5,long?nn.d*dt*1.05:0)}});if(rel>16)MUS.ph=null}}
  else if(st.gl&&sp===0&&bar%4===2&&Math.random()<st.gl){const top=clampI(st.al+5,st.al,st.ah+3);for(let k=0;k<6;k++)vox('zheng',deg(top-5+k)+T,t+k*dt*.18,.16+k*.035)}
  if(st.perc&&st.pp[sp]&&bar%(st.pe||1)===0)vox(st.perc,st.perc==='drum'?(sp===0?36:43):(sp%4===0?72:79),t,st.pp[sp]*(.85+Math.random()*.3));
  if(st.bell&&sp===0&&bar%st.bell===0)vox('bell',deg(0)+T,t,.32)};
 /* เลือกแบบเพลงตามสถานะและสถานที่ คืนค่าว่าง = ไม่เล่นดนตรี */
 const musWant=()=>{if(!ux||!ambOn||document.hidden||!(S.bgmLv>0))return '';const now=Date.now();
  if(MUS.force&&now<MUS.force.until&&MSTY[MUS.force.st])return MUS.force.st;
  const z=zoneAt(S.x,S.y),id=z?z.id:'';
  if(S.med)return 'meditate';
  if((typeof auto!=='undefined'&&auto)||(typeof target!=='undefined'&&target&&!target.dead&&target.ag&&dist(S,target)<=12))MUS.fightT=now;
  if(now-MUS.fightT<8000)return 'battle';
  if(S.fl)return 'sky';if(S.alt>0)return 'peak';
  if(id==='bd_arena')return 'arena';{const pm=window.__PWMUS&&window.__PWMUS(id,S.x,S.y);if(pm)return pm}if(z&&z.rj)return id==='zrj_tea'?'rjtea':'rjcity';if(z&&z.mw)return 'mwres';/* รอบ 206: โลกปัจจุบันมีทำนองของตัวเอง *//* รอบ 205: ดาวเหรินเจียน โรงน้ำชาและเมืองหลินเจียงมีทำนองของตัวเอง (เดิมเป็นทำนองหมู่บ้าน) */if(/^bd_/.test(id))return 'indoor';if(id==='k1'||id==='k4')return 'sect';if(id==='k2')return 'herbsect';if(id==='k3')return 'temple';if(id==='c'){const dk=window.__CAPD?window.__CAPD(S.x,S.y):null;return(dk&&CMUS[dk])||'city'}if(/^(m|ma|mp|g1|g2|g6|n1|n3|d3)$/.test(id))return 'mountain';
  const a=(window.__FA||{})[id]||id;if(a==='b'||a==='f')return 'bamboo';if(a==='w'||id==='rd')return 'valley';return 'village'};
 const musLevel=()=>.42*(Math.max(0,Math.min(10,S.bgmLv|0))/5)*(Number.isFinite(duckCur)?duckCur:1)*((MSTY[MUS.style]||{}).vol||1);
 const musTick=()=>{try{if((S.med?0:1)!==medCur)wake();/* ให้ตัวคุมความดังทำงานต่อจนเสียงรอบตัวจางหรือกลับมาครบ */const want=musWant();MUS.want=want;const c=waCtx();
   if(!c||!MUS.ready||!want){if(MUS.bus&&MUS.on){MUS.bus.out.gain.setTargetAtTime(0,MUS.bus.c.currentTime,.3)}MUS.on=false;MUS.fadeT=0;MUS.style=want?MUS.style:'';return}
   const B=musGraph(c),now=Date.now();
   if(want!==MUS.style){if(MUS.on&&MUS.style){if(!MUS.fadeT){MUS.fadeT=now;B.out.gain.setTargetAtTime(0,c.currentTime,want==='meditate'?.8:.3)}if(now-MUS.fadeT<1100)return}
    MUS.style=want;MUS.fadeT=0;MUS.on=false}
   else MUS.fadeT=0;
   if(!MUS.on){MUS.on=true;MUS.nt=c.currentTime+.12;MUS.step=0;MUS.bar=0;MUS.ph=null;MUS.prog=null}
   B.out.gain.setTargetAtTime(musLevel(),c.currentTime,MSTY[MUS.style].fi||.4);
   if(MUS.nt<c.currentTime-.5)MUS.nt=c.currentTime+.05;
   let guard=0;while(MUS.nt<c.currentTime+.35&&guard++<16){musStep(MUS.nt);MUS.nt+=60/MSTY[MUS.style].bpm/2;MUS.step++;if(MUS.step%8===0)MUS.bar++}
   MUS.last=now}catch(e){MUS.err++}};
 setInterval(musTick,100);
 /* เสียงเหตุการณ์จากเครื่องดนตรีจีน (ใช้แทนลิงก์เสียงเดิมที่ไม่มีไฟล์อยู่จริง) เล่นผ่านทางเสียงเหตุการณ์ ดังตามปกติไม่ขึ้นกับระดับดนตรี
    ถ้าเครื่องดนตรียังไม่พร้อม หน้าที่เสียงนั้นใช้ลิงก์สำรองหรือเสียงสังเคราะห์ตามเดิม */
 const INSEV={
  learn:(t,g)=>{for(let k=0;k<11;k++)vox('zheng',deg(5+k),t+k*.045,(.22+k*.035)*g,0,1);vox('zheng',deg(15),t+.56,.55*g,0,1)},
  levelup:(t,g)=>{vox('bell',deg(5),t,.45*g,0,1);[0,2,3,5,7].forEach((i,k)=>vox('zheng',deg(i+5),t+.06+k*.075,(.32+k*.07)*g,0,1))},
  sectenter:(t,g)=>{vox('bell',deg(0),t,.8*g,0,1);vox('xiao',deg(10),t+.45,.4*g,1.8,1)},
  bossSpawn:(t,g)=>{[0,.3,.6,.75,.9].forEach((d,k)=>vox('drum',k<3?36:43,t+d,(.6+k*.08)*g,0,1));vox('bell',deg(0)-5,t+.9,.5*g,0,1)},
  gong:(t,g)=>{vox('bell',deg(0)-5,t,.85*g,0,1);vox('drum',36,t,.7*g,0,1)},
  fly:(t,g)=>{for(let k=0;k<8;k++)vox('zheng',deg(8+k),t+k*.035,(.15+k*.03)*g,0,1);vox('xiao',deg(12),t+.3,.35*g,1,1)},
  summit:(t,g)=>{vox('bell',deg(5),t,.6*g,0,1);vox('xiao',deg(14),t+.2,.45*g,1.6,1);vox('zheng',deg(10),t+.2,.3*g,0,1)},
  medstart:(t,g)=>{vox('bell',deg(0),t,.42*g,0,1);vox('xiao',deg(5),t+.9,.24*g,2.2,1)},
  bossnear:(t,g)=>{vox('drum',36,t,.5*g,0,1);vox('drum',36,t+.42,.44*g,0,1);vox('bell',deg(0)-7,t+.84,.36*g,0,1)},
  heartbeat:(t,g)=>{vox('drum',36,t,.34*g,0,1);vox('drum',36,t+.17,.24*g,0,1)},
  revive:(t,g)=>{vox('bell',deg(0),t,.4*g,0,1);vox('xiao',deg(7),t+.35,.32*g,1.4,1)},
  rare:(t,g)=>{[0,2,4,7].forEach((i,k)=>vox('zheng',deg(i+10),t+k*.06,(.25+k*.05)*g,0,1));vox('bell',deg(10),t+.3,.3*g,0,1)}};
 const INSEVTH={learn:'เรียนวิชาสำเร็จ (รูดสายกู่เจิง)',levelup:'เลื่อนขั้น (ระฆังกับกู่เจิง)',sectenter:'เข้าเขตสำนัก (ระฆังกับขลุ่ยเซียว)',bossSpawn:'บอสเกิดใหม่ (กลองศึก)',gong:'ลานประลอง (ฆ้องและกลอง)',fly:'ขี่กระบี่ลอยขึ้นฟ้า (รูดสายกู่เจิงขึ้น)',summit:'ปีนถึงยอดเขา (ระฆังกับขลุ่ยเซียว)',medstart:'เริ่มนั่งสมาธิ (ระฆังเบาๆ กับขลุ่ยเซียวเสียงต่ำ)',bossnear:'บอสอยู่ใกล้ไม่เกิน 12 ก้าว (กลองศึกเตือนภัย)',heartbeat:'เลือดเหลือน้อย (กลองเบาเป็นจังหวะหัวใจ)',revive:'ฟื้นที่ลานเกิด (ระฆังกับขลุ่ยเซียวเสียงขึ้น)',rare:'ได้ของหายาก (รูดสายกู่เจิงกับระฆัง)'};
 const insPlay=(name,g)=>{const f=INSEV[name],c=waCtx();if(!f||!c||!MUS.ready)return false;try{musGraph(c);f(c.currentTime+.01,Math.max(.1,Math.min(1.2,g==null?1:g)));return true}catch(e){MUS.err++;return false}};
 const INSBIND=[/* รอบ 222: เลื่อนขั้นเลิกผูกทำนองเครื่องดนตรีจีน ผู้บงการเลือกเสียงบันทึกจริงแทน (ทำนองยังอยู่ในเมนูดนตรีโบราณ และชุดเสียงอื่นที่ใช้ชุด levelup ยังเหมือนเดิม) *//* รอบ 222 ส่วนที่ 8: เรียนวิชาสำเร็จ เข้าเขตสำนัก ปีนถึงยอดเขา ได้ของหายาก เลิกผูกทำนองเช่นกัน ผู้บงการเลือกเสียงบันทึกจริงแทน (ทำนองยังฟังได้ในเมนูดนตรีของผู้พัฒนา) */['bossSpawn','bossSpawn'],['arena','gong'],['gong','gong'],['horn','gong'],['fly','fly'],['medstart','medstart'],['bossnear','bossnear'],['heartbeat','heartbeat']];/* รอบ 222 ส่วนที่ 8: ฟื้นที่ลานเกิดเลิกผูกทำนองด้วย ใช้เสียงหายใจเฮือกตามเพศตัวละคร */
 INSBIND.forEach(([r,n])=>{if(ROLE[r])ROLE[r].ins=n});
 /* ปรับเสียงดนตรี: Shift+Page Up ดังขึ้น Shift+Page Down เบาลง (ทำงานได้แม้เปิดเมนูอยู่ และไม่หยุดการเดินอัตโนมัติ) */
 const musSay=()=>{const v=S.bgmLv|0;say('เสียงดนตรี '+v+' จาก 10'+(v===0?' ปิดดนตรี':'')+(!ambOn?' ตอนนี้ดนตรีและเสียงบรรยากาศปิดอยู่ กด F3 เพื่อเปิด':''),1);
  const c=waCtx();if(c&&MUS.ready&&v>0&&ambOn){musGraph(c);vox('zheng',deg(10),c.currentTime+.02,.35*v/5,0,1)}};
 A.musUp=function(){S.bgmLv=Math.min(10,(Number.isInteger(S.bgmLv)?S.bgmLv:5)+1);musSay();save()};
 A.musDn=function(){S.bgmLv=Math.max(0,(Number.isInteger(S.bgmLv)?S.bgmLv:5)-1);musSay();save()};
 const musDiag=()=>{const pr=[];if(!MPK)pr.push('ดนตรี: ไม่พบข้อมูลเครื่องดนตรี (muspack) จะไม่มีดนตรีประกอบ');else{if(MUS.n!==48)pr.push('ดนตรี: โน้ตเครื่องดนตรีมี '+MUS.n+' โน้ต ควรมี 48');
   Object.keys(MSTY).forEach(k=>{const s=MSTY[k];['arp','mel','bass','perc'].forEach(f=>{if(s[f]&&!MPK[s[f]])pr.push('ดนตรี: แบบเพลง '+k+' ใช้เครื่องดนตรี '+s[f]+' ที่ไม่มี')});if(!(s.bpm>20&&s.bpm<200))pr.push('ดนตรี: ความเร็วแบบเพลง '+k+' ผิด');if(!MSTYTH[k])pr.push('ดนตรี: แบบเพลง '+k+' ไม่มีชื่อไทย')});
   INSBIND.forEach(([r,n])=>{if(!ROLE[r])pr.push('ดนตรี: ไม่มีหน้าที่เสียง '+r);if(!INSEV[n])pr.push('ดนตรี: ไม่มีเสียงเหตุการณ์ '+n)})}
  return{ready:MUS.ready,n:MUS.n,ok:MUS.ok,fail:MUS.fail.slice(),style:MUS.style,want:MUS.want,on:MUS.on,notes:MUS.notes,last:MUS.last,err:MUS.err,lv:S.bgmLv,problems:pr}};
 const musRepair=()=>{const fx=[];if(!Number.isInteger(S.bgmLv)||S.bgmLv<0||S.bgmLv>10){S.bgmLv=5;fx.push(['mlv','ระดับเสียงดนตรีผิดปกติ ตั้งกลับเป็น 5'])}
  if(MUS.on&&MUS.last&&Date.now()-MUS.last>4000){MUS.on=false;MUS.style='';fx.push(['mst','ตัวเล่นดนตรีค้าง เริ่มใหม่แล้ว'])}
  if(AC&&MPK&&!MUS.ready&&!MUS.busy&&MUS.tries>0&&MUS.tries<3){musKick();fx.push(['mdec','ถอดรหัสเสียงเครื่องดนตรีใหม่อีกครั้ง'])}
  if(MUS.force&&!(MUS.force.until>0))MUS.force=null;
  return fx};
 /* เมนูผู้พัฒนา หัวข้อ เสียง: ฟังดนตรีทีละแบบเพลง (40 วินาที) และเสียงเหตุการณ์จากเครื่องดนตรี */
 const insOf=k=>{const s=MSTY[k],L=[];['arp','mel','bass','perc'].forEach(f=>{if(s[f]&&!L.includes(s[f]))L.push(s[f])});if(s.bell)L.push('bell');return L.map(i=>INSTH[i]||i).join(' ')};
 const musMenu=()=>{const D=musDiag();
  const it=[{t:'สถานะ ดนตรี'+(D.ready?'พร้อมเล่น':'ยังไม่พร้อม กดปุ่มใดก็ได้หนึ่งครั้งเพื่อเริ่มเสียง')+' โน้ตเครื่องดนตรี '+D.ok+' จาก '+D.n+' แบบเพลงตอนนี้ '+(MSTYTH[D.style]||'ไม่มี')+' ระดับเสียง '+D.lv+' จาก 10 เล่นไปแล้ว '+D.notes+' โน้ต'}]
   .concat(Object.keys(MSTY).map(k=>({t:'แบบเพลง'+MSTYTH[k]+' ความเร็ว '+MSTY[k].bpm+' จังหวะต่อนาที เครื่องดนตรี '+insOf(k),k})),Object.keys(INSEV).map(k=>({t:'เสียงเหตุการณ์ '+INSEVTH[k],ev:k})),fxMenuItems());/* fxMenuItems = เสียงเมืองและสำนัก เสียงรวมพลังทักษะ เสียงหายใจอสูร (ส่วน fx) */
  menu('ดนตรีโบราณ '+Object.keys(MSTY).length+' แบบเพลง',it,{ent:x=>{if(x.k){if(!ambOn||!(S.bgmLv>0))return say('ดนตรีปิดอยู่ กด F3 หรือ Shift+Page Up ก่อน');MUS.force={st:x.k,until:Date.now()+40000};say('ฟังแบบเพลง'+MSTYTH[x.k]+' 40 วินาที ปิดเมนูแล้วฟังต่อได้')}
   else if(x.ev){if(!insPlay(x.ev,1))say('เสียงเครื่องดนตรียังไม่พร้อม')}else if(!fxMenuDo(x))say(x.t,1)}})};
 /* ตัวตรวจเบื้องหลัง CHK ของดนตรี */
 CHK.push(()=>{const o=[],D=musDiag();if(!Number.isInteger(S.bgmLv)||S.bgmLv<0||S.bgmLv>10)o.push('ดนตรี: ระดับเสียงดนตรีผิดปกติ');
  if(D.ready&&D.want&&waCtx()&&D.on&&Date.now()-D.last>3000)o.push('ดนตรี: ตัวเล่นดนตรีหยุดค้าง');
  if(D.ready&&D.fail.length)o.push('ดนตรี: ถอดรหัสโน้ตเครื่องดนตรีไม่ได้บางโน้ต');
  if(D.err)o.push('ดนตรี: ตัวเล่นดนตรีเคยผิดพลาด');return o.concat(D.problems)});
 /* ===== เสียงเชิงพื้นที่ (กฎเหล็กหมวด 2) =====
    เสียงรอบตัวรู้ตำแหน่งต้นเสียง: ซ้ายขวาตามมุมเทียบกับทิศที่หันหน้า, อยู่ข้างหลังเสียงทึบลง (ตัดเสียงแหลม), ไกลออกไปเสียงเบาและทึบลงเรื่อยๆ จนพ้นระยะได้ยิน
    ความดังตามระยะ = (1 - ระยะ / ระยะได้ยิน) ยกกำลัง 1.6 อยู่ติดตัวดังเต็มที่ ถอยห่างค่อยๆ เบาลง ถึงขอบระยะเงียบสนิท
    HEAR = ระยะได้ยินเสียงอสูร (ก้าว) ตามขนาดตัว: อสูรทั่วไป 20 ถึง 49 ก้าว ใกล้เคียงระยะได้ยินผู้เล่น บอสและอสูรระดับสูง 100 ถึง 140 ก้าว เพื่อเตือนภัยล่วงหน้า
    อสูรแต่ละตัวส่งเสียงร้องจริงของชนิดนั้นเป็นระยะ (ตัวที่กำลังไล่ล่าเจ้าส่งเสียงถี่ขึ้น) ได้ยินพร้อมกันไม่เกิน 2 ตัว ตัวที่ใกล้ที่สุดก่อน ปิดได้ด้วยโหมดข้อความเงียบหรือ F3
    ผู้เล่นอื่น: ได้ยินทุกการกระทำของเขาตามตำแหน่งจริง เดิน (เสียงเท้าตามพื้น) เหาะ (เสียงลมผ่าน) ใช้วิชา (เสียงวิชาตามธาตุ) นั่งสมาธิ ลุก เก็บของ เปิดกระเป๋า กินโอสถ เลื่อนขั้น ตาย ฟื้น ปีนเขา เข้าประตู ถูกตี เคลื่อนย้าย สร้างของ ตกปลา
    PL_R = ระยะได้ยินผู้เล่นอื่น (ระบบออนไลน์) 45 ก้าว: ได้ยินเสียงฝีเท้าตามเส้นทางที่เขาเดินจริงแบบเรียลไทม์ (เดินผ่านจากซ้ายไปขวา เสียงเท้าก็เคลื่อนจากซ้ายไปขวา) และเสียงเสื้อผ้าขยับเป็นระยะเมื่อยืนอยู่ใกล้
    นั่งสมาธิอยู่: เสียงรอบตัวทั้งหมดค่อยๆ จางหาย (medCur) ลุกขึ้นแล้วค่อยๆ กลับมา
    ทิศซ้ายขวาและเสียงทึบด้านหลังทำงานกับเสียงที่ถอดรหัสไว้แล้ว (ชุดเสียงที่ฝังในไฟล์ และลิงก์ที่เว็บต้นทางอนุญาต) ลิงก์อื่นยังเบาลงตามระยะเหมือนกัน */
 const HEAR={rab:20,fox:30,boar:32,snake:28,wolf:45,bear:45,leo:45,ape:45,phx:49,pboar:100,bsnake:110,king:120,lion:140},PL_R=45;Object.keys(GV).forEach(k=>{HEAR[k]=GV[k].hear});
 const SPA={mon:0,steps:0,cue:0,imp:0,mstep:0,chg:0,br:0,act:0,err:0,lastMon:0,others:{},q:[],chN:0,lost:0,stale:0,capped:0,ded:0,vdrop:0,wait:0,nobuf:0,first:0,nw:0,susp:0,pq:{},alog:[],lw:[]};const ACT_RING=6,SPA_STALE=4500;window.__SPAS=SPA;/* ACT_RING = จำนวนรหัสสูงสุดที่รับต่อครั้ง SPA_STALE = การกระทำที่เก่ากว่านี้ (มิลลิวินาที) ไม่เล่นย้อน */const ACT_M=1679616;/* ACT_M = รอบของลำดับการกระทำ (36 ยกกำลัง 4) ต้องตรงกับส่วน MP */
 /* ตำแหน่งเสียงเทียบกับผู้เล่น: d ระยะ, g ความดัง 0 ถึง 1, pan ซ้าย (-) ขวา (+), lp ความถี่ตัดเสียงแหลม (0 = ไม่ตัด) คืน null ถ้าพ้นระยะได้ยิน */
 /* รอบที่ 5 (กฎหมวด 9.5): ความดังตามระยะใช้โมเดล inverse ของ Web Audio (PannerNode distanceModel inverse) refDistance 10 maxDistance 100 rolloffFactor 1
    ความดัง = 10 / (10 + (ระยะ - 10)) ใกล้กว่า 10 ก้าวดังเต็มที่ 20 ก้าว 0.5 50 ก้าว 0.2 100 ก้าว 0.1 แล้ว 20% สุดท้ายของระยะได้ยินค่อยๆ จางจนเงียบ (ไม่ตัดฉับ)
    ซ้ายขวาด้วย StereoPannerNode ตามมุมจริง อยู่ซ้ายเสียงมาซ้าย อยู่ขวามาขวา อยู่ข้างหลังเบาลง 20% และลดเสียงแหลมเล็กน้อย (5200 เฮิรตซ์ ยังใส ไม่อับ) ไกลเกิน 60 ก้าว อากาศกลืนเสียงแหลมนิดหน่อย */
 const SPREF=10,SPMAX=100,SPROLL=1;
 const invG=d=>{const dd=Math.min(Math.max(d,SPREF),SPMAX);return SPREF/(SPREF+SPROLL*(dd-SPREF))};
 const spOf=(x,y,R)=>{const dx=x-S.x,dy=y-S.y,d=Math.hypot(dx,dy);if(!(R>0)||!(d<=R))return null;if(!window.__SPRAW&&window.__MW&&window.__MW.occ&&!(window.__MW.occ(x,y)>0))return null;/* รอบ 212: ต้นเสียงอยู่คนละฝั่งของผนังอาคารในโลกปัจจุบัน (ร้านสะดวกซื้อ คอนโด) ไม่ได้ยิน */
  const fx=DX[S.f],fy=DY[S.f],fl=Math.hypot(fx,fy)||1,ux=fx/fl,uy=fy/fl;
  const fw=d>.5?(dx*ux+dy*uy)/d:1,lt=d>.5?(dx*-uy+dy*ux)/d:0,back=fw<-.35,edge=Math.max(0,Math.min(1,(R-d)/Math.max(2,R*.2)));
  const lp=back?5200:(d>60?Math.max(6000,12000-(d-60)*150):0);
  return{d,g:invG(d)*edge*(back?.8:1),pan:Math.max(-.95,Math.min(.95,lt*.95)),lp,back}};
 /* เสียงอสูร: เรียกจากรอบเวลาหลักของเกมทุก 1 วินาที */
 monVoices=function(){try{if(!ambOn||document.hidden||S.quiet||medCur<.05)return;const now=Date.now(),C=[];
  const gp=MAPC.g;for(const m of MS){if(m.dead||!MONR[m.k])continue;if(HOOK.aiGrp&&HOOK.aiGrp(m.z)!==gp)continue;/* รอบที่ 5: ได้ยินเฉพาะอสูรในแผนที่เดียวกัน */const R=HEAR[m.k]||30,p=spOf(m.x,m.y,R);if(!p)continue;
   if(!m.sv){m.sv=now+1500+Math.random()*(m.k==='rab'?20000:6000);continue}if(now<m.sv)continue;C.push({m,p,boss:R>=100})}
  if(!C.length)return;C.sort((a,b)=>a.p.d-b.p.d);
  const busy=MS.filter(m=>!m.dead&&(m.vt||0)>now).length;let n=0;/* อสูรที่กำลังส่งเสียงอยู่ นับรวมไม่เกิน 2 ตัว เสียงจึงไม่ทับกันมั่ว */
  for(const c of C){if(busy+n>=2||now-SPA.lastMon<700)break;
   c.m.sv=now+(c.boss?9000+Math.random()*7000:(c.m.ag?4000+Math.random()*3000:(c.m.k==='rab'?25000+Math.random()*25000:7000+Math.random()*7000)));/* กระต่ายเป็นสัตว์เงียบ ร้องห่างๆ ทุ่ง 100 ตัวจึงไม่หนวกหู */
   if(c.p.g*medCur<.03)continue;const q={pan:c.p.pan,lp:c.p.lp,g:c.p.g*(c.boss?1:.85)};if(mvPlay(c.m,'call',q,0)){SPA.lastMon=now;n++}}
  }catch(e){SPA.err++}};
 /* ทางเสียงเชิงพื้นที่: ต้นเสียง -> ความดัง -> ตัดเสียงแหลม (ถ้าอยู่หลังหรือไกล) -> ซ้ายขวา -> ลำโพง */
 const spNode=(c,s,g,p,bn)=>{const L=[g];let n=g;s.connect(g);if(p.lp>0){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=p.lp;n.connect(f);n=f;L.push(f)}
  if(c.createStereoPanner){const pn=c.createStereoPanner();pn.pan.value=p.pan||0;n.connect(pn);n=pn;L.push(pn)}n.connect(busIn(c,bn||'skill'));s.onended=()=>{L.forEach(x=>{try{x.disconnect()}catch(e){}})}};
 /* ผู้เล่นอื่นก้าว 1 ก้าวที่ตำแหน่ง x y เสียงเท้าจริงตามพื้นตรงนั้น (หญ้า ดิน หิน ไม้ โคลน น้ำ ฯลฯ) */
 const plStep=(x,y)=>{const p=spOf(x,y,PL_R);if(!p||p.g*medCur<.03)return;const c=waCtx();if(!c)return;const P=FSURF[surfAt(x,y)]||FSURF.v,set=FT[P.set]||FT.dirt;
  let L=set.filter(n=>KN.buf[n]);if(!L.length){knWant(set);L=FT.dirt.filter(n=>KN.buf[n])}if(!L.length)return;
  const n=L[Math.floor(Math.random()*L.length)],s=c.createBufferSource(),g=c.createGain();s.buffer=KN.buf[n];s.playbackRate.value=P.pr||1;g.gain.value=.42*p.g*medCur;
  spNode(c,s,g,p,'pl');s.start(0,KN.off[n]||0);SPA.steps++;if(P.set==='water'&&Math.random()<.5)knSp(FT.wade,.2*p.g*medCur,p,1,.05)};/* เขาลุยน้ำ บางก้าวมีน้ำกระเซ็น */
 /* การกระทำของผู้เล่นอื่น (ช่อง a ในตำแหน่งออนไลน์: สถานะ G เดิน F เหาะ M นั่งสมาธิ C ปีนเขา ตามด้วยรหัสการกระทำล่าสุดและลำดับ) เล่นเสียงจริงที่ตำแหน่งของเขา */
 const PLA={kfire:[['cast_fire',.5,0],['fireball',.8,.13]],kearth:[['cast_earth',.5,0],['stoneshot',.8,.13]],kair:[['cast_air',.5,0],['shockbolt',.8,.13]],kwater:[['cast_water',.5,0],['waterbolt',.8,.13]],
  ksword:[['sw_sword',.85,0]],kfist:[['sw_punch',.9,0],[['impactSoft_heavy_000','impactSoft_heavy_001','impactSoft_heavy_002','impactSoft_heavy_003','impactSoft_heavy_004'],1,.12],['thud_b',.85,.14]],/* รอบ 99: หมัดของผู้เล่นอื่นกระแทกหนักแน่นดังสนั่นเหมือนของเจ้า */kqi:[['qibolt',.8,0]],kheal:[['cast_heal',.7,0]],kbuff:[['ward',.7,0]],fly:[['sw_staff',.7,0],['cast_air2',.4,.1]],land:[['thud_s',.6,0]],
  med:[['cure',.35,0]],up:[['rustle',.6,0]],pick:[['pickup',.6,0]],bag:[['packopen',.6,0],['rustle',.45,.18]],drink:[['cork',.55,0],['drink',.6,.3]],lvl:[['levelup',.6,0]],die:[['r_hum_die_2',1.2,0],['r_hum_die_1',1,.06],['r_hum_die_3',1.2,.95],['r_hum_die_2',.8,1.75],['r_thud_b_1',1.2,2.45],['r_thud_b_2',1,2.55]],rev:[['r_q9n44x_1',.55,0]],rsp:[['wake',.55,0]],frsp:[['wake',.55,0]],climbd:[['st_stone',.55,0]],eat:[['eat',.6,0]],sip:[['sipw',.6,0]],pill:[['cork',.55,0]],brew:[['pourw',.55,0]],cft:[['anvil',.5,0]],rod:[['swish',.45,0]],tank:[['pour',.5,0]],/* รอบ 222 ส่วนที่ 8: rev ตรึงเสียงเดิม รหัสใหม่ได้เสียงจาก SEQ หรือ KNB ของการกระทำนั้นตอนโหลด (คนรอบตัวได้ยินเสียงเดียวกับเจ้าของ) */
  climb:[['st_stone',.55,0]],door:[['door',.6,0]],hurt:[['hit_punch',.6,0],['hum_hurt',.55,.12]],fhurt:[['fhurt',.6,0]],fdie:[['r_fhurt_1',1.2,0],['r_fdie_1',1.2,.35],['r_fhurt_1',.7,1.85],['r_thud_b_1',1.2,2.45],['r_thud_b_2',1,2.55]]/* รอบ 188 (ผู้บงการสั่ง): เสียงผู้หญิงตายใหม่ กรีดร้องจริงยาว 1.3 วินาที ร้องครั้งเดียวไม่ซ้อนตัวเอง แล้วครางเบาลง ร่างล้ม */,tp:[['tp_out',.6,0]],craft:[['anvil',.5,0]],fish:[['swish',.45,0],['plop',.5,.45]],
  eq:[['unsheathe',.5,0]],coin:[['coins',.5,0]],scroll:[['scroll',.45,0]],trcloud:[['thunder',.6,0]],trcharge:[['cast_air',.6,0],['old_thunder',.6,.1],['crackle',.45,2.2]],trstrike:[['tstrike',.95,0],['crackle',.7,.06],['shockbolt',.6,.16],['old_thunder',.55,1]],capdone:[['questdone',.45,0]],capinn:[['door',.45,.2],['wake',.4,1.2]],captea:[['pour',.5,.2],['drink',.45,1]],caplib:[['bookopen',.5,0],['pageturn',.45,.8]],capshop:[['packopen',.45,.3],['coins',.45,.8]],cappoi:[['pickup',.4,0]],caparena:[['gong',.5,0],['hit_clash',.6,.9],['hit_clash',.6,1.4]],capwin:[['ring',.5,0]],caplose:[['discard',.45,0]],
  /* รอบที่ 13: การกระทำที่เดิมผู้เล่นอื่นไม่เคยได้ยิน bump ชนสิ่งกีดขวาง summit ถึงยอดเขา brkfail ทะลวงล้มเหลว shdown เกราะปราณแตก join เข้าสังกัด heal ยันต์หรือรักษาเสร็จ rare ได้ของหายาก
     bosskill ปราบบอส mkill อสูรล้ม sect เข้าสำนักหรืออาราม bagc ปิดกระเป๋า tpo เคลื่อนย้ายออกจากที่เดิม tpin เคลื่อนย้ายมาถึงที่ใหม่ (ฝั่งรับสร้างเอง ไม่ส่ง) */
  bump:[['thud_s',.5,0]],summit:[['wake',.5,0]],brkfail:[['fizzle',.6,0]],shdown:[['iceshat',.6,0]],join:[['gong',.5,0]],heal:[['imp_heal',.5,0]],rare:[['ring',.4,0]],
  bosskill:[['questdone',.6,0]],mkill:[['thud_m',.55,0]],sect:[['gate',.5,0]],bagc:[['packclose',.55,0]],tpo:[['tp_out',.6,0]],tpin:[['tp_in',.6,0]],
  /* รอบ 222 ส่วนที่ 9: ค่าตั้งต้นของรหัสแยก ตอนโหลดถูกแทนด้วย SEQ หรือ KNB ของการกระทำนั้น (คนรอบตัวได้ยินไฟล์เดียวกับเจ้าของ) */
  buy:[['coins',.5,0]],sell:[['coins',.5,0]],cpour:[['coins',.5,0]],gavel:[['coins',.5,0]],learn:[['scroll',.45,0]],absorb:[['levelup',.5,0]],equip:[['unsheathe',.5,0]],wear:[['unsheathe',.5,0]],wearh:[['unsheathe',.5,0]],uneq:[['sheathe',.5,0]],unwear:[['rustle',.5,0]],
  harv:[['pickup',.6,0]],drop:[['pickup',.6,0]],doorc:[['door',.6,0]],soulset:[['MetalLatch',.6,0]],stow:[['rustle',.45,0]],turn:[['rustle',.25,0]]};
  /* ทัณฑ์สายฟ้าของผู้เล่นอื่น: เมฆดำก่อตัว (trcloud) เริ่มรวมพลังและเตือนก่อนฟาด (trcharge) ฟาด (trstrike) ได้ยินไกลกว่าการกระทำปกติ 78 ก้าว (ระบบออนไลน์ส่งคนรอบตัวมาไม่เกินช่อง 3x3 ของ 40 ก้าว) */
  const PLR={trcloud:78,trcharge:78,trstrike:78,kfist:78,die:78,fdie:78};/* รอบ 162: เสียงร้องตายของผู้เล่นอื่นได้ยินไกลสุดที่ระบบออนไลน์ส่งมาถึง 78 ก้าว (เดิมระยะปกติ) *//* รอบ 99: หมัดได้ยินไกลเท่าทัณฑ์สายฟ้า 78 ก้าว (ขั้นสูงไกลขึ้นตามขั้นใหญ่อีก แต่ระบบออนไลน์ส่งข้อมูลคนรอบตัวมาแค่ช่อง 3x3 ของ 40 ก้าว ไกลสุดที่ได้ยินจริงราว 80 ก้าว) */
  CHK.push(()=>{const o=[];if(!PLA.kfist||PLA.kfist.length<3||PLR.kfist!==78)o.push('หมัดผู้เล่นอื่น: ชุดเสียงหมัดหนักหรือระยะได้ยินหาย');if(KN.pack&&['impactSoft_heavy_000','impactSoft_heavy_001','impactSoft_heavy_002','impactSoft_heavy_003','impactSoft_heavy_004'].some(n=>!KN.url[n]))o.push('หมัดหนัก: ไม่มีไฟล์เสียงกระแทกหนัก');return o});
  CHK.push(()=>{const o=[];['trcloud','trcharge','trstrike'].forEach(k=>{if(!PLA[k]||!PLR[k])o.push('ทัณฑ์สายฟ้า: ไม่มีเสียงของผู้เล่นอื่นรหัส '+k)});return o});
 /* รอบที่ 13: น้ำหนักความสำคัญของเสียงแต่ละรหัส ใช้ตอนช่องเสียงเต็ม (คนแน่น) เสียงที่สำคัญและดังกว่าแย่งช่องจากเสียงผู้เล่นอื่นที่เบากว่าได้ ภัยร้ายและการต่อสู้สำคัญกว่าการกระทำทั่วไป */
 const PLW={trstrike:2,trcharge:1.6,trcloud:1.4,die:2.2,hurt:1.4,fdie:2.2,fhurt:1.4,kfire:1.4,kearth:1.4,kair:1.4,kwater:1.4,ksword:1.4,kfist:1.6,kqi:1.4,kheal:1.2,kbuff:1.2,bosskill:1.6,tp:1.2,tpo:1.2,tpin:1.2,caparena:1.2,mkill:.8,pick:.8,coin:.8,bump:.6};
 const plN=k=>Array.isArray(k)?[].concat(...k.map(knExp)):knExp(k);/* รอบที่ 21: ชื่อเสียงแบบเดียวกับฝั่งผู้เล่นเอง (ไฟล์เดี่ยว ชุดเสียง หรือรายการ) */
 const plAct=(code,x,y,o,dl,tr)=>{if(window.__ACTPRIV&&window.__ACTPRIV(code))return true;if(HOOK.drRx){const q9=HOOK.drRx(code,x,y,o,dl,tr);if(q9!==undefined)return q9}/* รอบ 186: รหัสเสียงประตูประจำสถานที่ (dz) เล่นช่วงเสียงจริงชุดเดียวกับเจ้าของ */const L=PLA[code];if(!L)return false;/* รอบที่ 46: เสียงต่อสู้ของผู้ขั้นสูงดังไกลและดังขึ้นตามขั้นใหญ่ (ทุกขั้นใหญ่ไกลขึ้น 35%) */const lm=(o&&/^k|^f?hurt$|^mkill$|^bosskill$/.test(code)&&Number.isFinite(o.lv)&&o.lv>0)?Math.min(4,1+.35*Math.floor(o.lv/10)):1,lb=Math.min(1.6,.85+.15*lm);const p=spOf(x,y,(o&&o.farR>0)?o.farR:(PLR[code]||PL_R)*lm);if(p&&o&&o.farR>0)p.g=Math.max(p.g,(o.farG||.25)*Math.max(0,Math.min(1,(o.farR-p.d)/Math.max(10,o.farR*.15))));/* รอบ 99: เสียงดังไกลจากช่อง boom ได้ยินไกลถึง farR ก้าว ความดังไม่ต่ำกว่า farG แล้วค่อยๆ จางที่ขอบ */if(!p||p.g*medCur<.03)return false;
  const rd=L.filter(a=>plN(a[0]).some(n=>KN.buf[n]));
  if(rd.length<L.length){if((tr||0)<4){L.forEach(a=>knWant(plN(a[0]),1));SPA.wait++;setTimeout(()=>{try{plAct(code,x,y,o,dl,(tr||0)+1)}catch(e){SPA.err++}},350);return false}/* เสียงยังถอดรหัสไม่เสร็จ รอแล้วเล่นตามหลัง ไม่เกิน 1.4 วินาที เสียงการกระทำของเขาจึงไม่หาย */
   SPA.nobuf++}
  if(!rd.length)return false;
  const w=PLW[code]||1,d0=VM.drop;let ok=false;
  rd.forEach(a=>{if(knSp(plN(a[0]),Math.min(1.4,a[1]*p.g*medCur*lb),p,1,a[2]+(dl||0),{pri:1,bus:'pl',val:a[1]*p.g*w*lb}))ok=true});if(ok&&lm>=2.2&&/^k/.test(code)&&Math.random()<.6){const th=['r_thunder_1','r_thunder_2'].filter(n=>KN.buf[n]);if(th.length)knSp(th,Math.min(.9,.18*lm*p.g*medCur),p,1,(dl||0)+.05,{bus:'pl'})}/* ขั้นสูงมาก: ฟ้าดินสะเทือน *//* รอบที่ 13: pri = เล่นได้ถึงช่องเสียงที่ 26 (เดิมถูกทิ้งตั้งแต่ช่องที่ 18) ไม่ตัดเสียงเก่าของคนเดิมอีก val = ความสำคัญไว้แย่งช่องตอนคนแน่น */
  if(ok)SPA.act++;else if(VM.drop>d0)SPA.vdrop++;return ok};
 HOOK.plFar=(code,x,y,lv,R,G)=>plAct(code,x,y,{lv,farR:R,farG:G},0);/* รอบ 99: ตัวเล่นเสียงดังไกล ใช้ชุดเสียงเดียวกับเสียงผู้เล่นอื่นปกติ */
 const plWhoosh=(x,y)=>{const p=spOf(x,y,PL_R);if(!p||p.g*medCur<.03)return;if(knSp(rs('twirls'),.42*p.g*medCur,p,1,0,{bus:'pl'}))SPA.act++};/* เหาะผ่าน: เสียงลมหมุนจริง ไม่ดัด pitch *//* ผู้เล่นอื่นเหาะผ่าน: เสียงลมผ่านตัว */
 const plCue=(x,y)=>{const p=spOf(x,y,PL_R);if(!p||p.g*medCur<.03)return;if(play('pcloth',.8*p.g*medCur,{pan:p.pan,lp:p.lp,sp:1}))SPA.cue++};
 /* รอบที่ 13: เล่นเสียงการกระทำหนึ่งรหัสของผู้เล่นอื่น (ทุกทางเข้าเล่นเสียงผ่านที่นี่ที่เดียว) ไม่ซ้ำรหัสเดิมของคนเดิมภายใน 0.35 วินาที
    จำกัดคนละไม่เกิน 6 เสียงใน 1.5 วินาที (คนเดียวรัวจนกลบคนอื่นไม่ได้) ไม่เล่นตอนหน้าจอซ่อนหรือระบบเสียงหยุด (เสียงจะไม่มาพรึ่บทีเดียวทีหลังตอนกลับมา)
    จดสถิติใน SPA และเก็บ SPA.alog 40 รายการล่าสุดไว้ตรวจ */
 const plHear=(o,cd,x,y,dl,now)=>{if(cd&&window.__MWBKRX&&/^bk([0-9][0-9]|x)$/.test(cd)){try{return !!window.__MWBKRX(o,cd,x,y)}catch(e){return false}}if(cd&&window.__MWCRRX&&/^cr([0-9][0-9]|x|p)$/.test(cd)){/* รอบ 224: crp = เขานั่งรถเป็นผู้โดยสาร */try{return !!window.__MWCRRX(o,cd,x,y)}catch(e){return false}}/* รอบ 223: เสียงเครื่องรถยนต์เช่าของผู้เล่นอื่น */if(!cd||!PLA[cd]||!o||!o.lc||!Array.isArray(o.w))return false;
  const c=waCtx();if(document.hidden||!c||c.state!=='running'){SPA.susp++;return false}
  const te=now+(dl||0)*1000;if(te-(o.lc[cd]||0)<250){SPA.ded++;return false}
  o.w=o.w.filter(t=>now-t<1500);if(o.w.length>=12){SPA.capped++;return false}
  o.lc[cd]=te;o.w.push(now);const ok=plAct(cd,x,y,o,dl);
  SPA.alog.push([now,o.ch,cd,ok?1:0]);if(SPA.alog.length>40)SPA.alog.shift();return ok};
 /* รอบ 15 ชุดที่ 10: ผู้ติดตามจากสำนักส่วนตัวใช้เสียงเท้าและเสียงทักษะชุดเดียวกับผู้เล่นอื่น */
 const FOLO={lc:{},w:[],ch:0};window.__AUDFOL={step:(x,y)=>{try{plStep(x,y);return true}catch(e){return false}},act:(cd,x,y)=>{try{FOLO.w.length=0;return plAct(cd,x,y,FOLO,0)}catch(e){return false}}};
 /* ระบบออนไลน์ส่งรายชื่อคนรอบตัวมาทุกครั้งที่มีใครขยับ (เรียลไทม์) เทียบตำแหน่งเก่ากับใหม่ แล้วเล่นเสียงฝีเท้าไล่ตามเส้นทางนั้นในเวลาเท่ากับที่เขาเดินจริง
    รอบที่ 13: การกระทำของเขา อ่านรหัสใหม่ทุกอย่างตามเลขลำดับ (ไม่เกิน 6 อย่าง เดิม 3) เล่นเรียงกัน ไม่เล่นย้อนหลังที่เก่าเกิน 4.5 วินาที นับรหัสที่ส่งมาไม่ทันใน SPA.lost
    เห็นเขาครั้งแรกแล้วเขาเพิ่งทำอะไรเมื่อครู่ (เวลา q สดไม่เกิน 1.5 วินาที) ก็เล่นเสียงนั้น (เช่นเขาเพิ่งเคลื่อนย้ายมาถึง) เขาลาจากช่องเดิมพร้อมรหัส tpo แล้วโผล่ที่ใหม่ในระยะที่เรามองเห็นได้ เล่นเสียงมาถึง */
 spOthers=function(L,me){try{const now=Date.now(),sn=HOOK.srvNow?HOOK.srvNow():now,seen={};
  (Array.isArray(L)?L:[]).forEach(v=>{if(!v||v.id===me||!Number.isFinite(v.x)||!Number.isFinite(v.y))return;seen[v.id]=1;
   const am=/^([GFMC])([a-z0-9.]{0,40}):([0-9a-z]{1,6})$/.exec(typeof v.a==='string'?v.a:''),q=Number.isFinite(v.q)&&v.q>0?v.q:0,lag=Number.isFinite(v.t)?sn-v.t:0;
   let o=SPA.others[v.id];if(o&&o.ab&&now-o.ab>3000){delete SPA.others[v.id];o=null}/* เขาเคยหายจากรายชื่อ (ออกนอกระยะแล้วกลับมา) เกิน 3 วินาทีก่อนโผล่อีกครั้ง ถือเป็นเห็นครั้งแรก ไม่เล่นรหัสเก่าย้อนหลังและไม่ต่อเสียงเท้าจากตำแหน่งเก่า ส่วนคนที่อยู่ในรายชื่อตลอดแต่ยืนนิ่งไม่มีข้อมูลใหม่นานๆ ไม่ใช่กรณีนี้ (เขาทำหลายอย่างติดกันหลังยืนนิ่ง เรายังต้องได้ยินครบทุกอย่างตามเลขลำดับ และตอนเขาตายหรือวาร์ปออกจากช่องที่เรายืนอยู่ ต้องได้ยินเสียงนั้น) */
   if(!o){o=SPA.others[v.id]={id:v.id,/* รอบ 224: รหัสผู้เล่น ระบบรถรู้ว่าเสียงเครื่องมาจากคนขับรถที่เรานั่งอยู่ */x:v.x,y:v.y,vt:v.t,seenT:now,cue:now+3000+Math.random()*9000,st:am?am[1]:'G',seq:am?am[3]:'',ch:++SPA.chN,lc:{},w:[],lg:[lag],jmp:0,dep:0,ab:0};
    const qa=sn-q;/* เห็นครั้งแรก: ถ้าการกระทำล่าสุดของเขาเกิดเมื่อครู่ไม่เกิน 1.5 วินาที เล่นเสียงนั้นเสียงเดียว (ตายที่อื่นแล้วโผล่ที่ลานเกิดไม่เล่นเสียงตาย) */
    if(am&&q>0&&qa<=1500&&qa>=-5000&&(SPA.pq[v.id]||0)<q){const C=am[2].split('.').filter(Boolean),cd=C[C.length-1];SPA.pq[v.id]=q;
     if(cd){if(cd==='tp'||cd==='tpo'||cd==='die'||cd==='fdie'||cd==='rev'||cd==='rsp'||cd==='frsp'||cd==='mwtp')o.jmp=now;SPA.first++;plHear(o,cd==='tp'?'tpin':cd==='mwtp'?'mwtpin':cd,v.x,v.y,0,now)}/* รอบที่ 75: คนที่อยู่ลานเกิดได้ยินเสียงตายตอนผู้เล่นที่ตายมาโผล่ที่ลานเกิด */}
    return}
   o.seenT=now;o.ab=0;o.lv=v.lv;o.lg.push(lag);if(o.lg.length>10)o.lg.shift();
   const lb=Math.min.apply(null,o.lg),age=Math.max(0,q>0&&Number.isFinite(v.t)?v.t-q:0)+Math.max(0,lag-lb);/* อายุของการกระทำล่าสุด = ช่วงจากที่ทำจนถึงที่ส่ง + สัญญาณของเขามาช้ากว่าปกติของเขาเท่าไร (ตัดความคลาดเคลื่อนของนาฬิกาออก) */
   let jump=false;/* jump = ตาย ฟื้น หรือเคลื่อนย้าย ตำแหน่งกระโดดไปที่ใหม่ ไม่มีเสียงเดินระหว่างทาง */
   if(am){
    if(o.seq&&am[3]!==o.seq){
     const d=(parseInt(am[3],36)-parseInt(o.seq,36)+ACT_M)%ACT_M,all=am[2].split('.').filter(Boolean),C=all.slice(-Math.min(ACT_RING,all.length,d||1));/* d = จำนวนการกระทำใหม่ตามเลขลำดับ */
     if(d>all.length&&d<ACT_M/2)SPA.lost+=d-all.length;/* เลขลำดับกระโดดเกินจำนวนรหัสที่เหลือในคิว = มีการกระทำที่ส่งมาไม่ทัน (ถูกคิวทับ) นับเป็นตกหล่น */
     if(C.some(c=>c==='die'||c==='fdie'||c==='tp'||c==='tpo'||c==='rev'||c==='rsp'||c==='frsp'||c==='mwtp')){jump=true;o.jmp=now}
     if(age>SPA_STALE)SPA.stale+=C.length;/* การกระทำเก่าเกิน 4.5 วินาที (สัญญาณมาช้าหรือแท็บเพิ่งตื่น) ไม่เล่นย้อน เสียงจะได้ไม่มาทีหลังเหตุการณ์จริง */
     else{SPA.nw+=C.length;const far=Math.max(Math.abs(v.x-o.x),Math.abs(v.y-o.y))>3;
      C.forEach((cd,i)=>{const rp=C.slice(0,i).filter(c=>c===cd).length,atOld=far&&(cd==='die'||cd==='fdie'||cd==='tp'||cd==='mwtp'),dl=i*.14+rp*.3;try{if(window.__ACTSAY)window.__ACTSAY(cd,v)}catch(e){}/* รอบที่ 29: การกระทำเดิมซ้ำในชุดเดียว เล่นครบทุกครั้ง เว้นจังหวะกัน *//* ตายแล้วถูกส่งกลับลานเกิด หรือเคลื่อนย้ายออกไป: เสียงออกจากที่เดิมดังที่จุดที่เขาอยู่ก่อนหน้า */
       plHear(o,cd,atOld?o.x:v.x,atOld?o.y:v.y,dl,now);
       if((cd==='die'||cd==='fdie')&&atOld&&Math.max(Math.abs(v.x-o.x),Math.abs(v.y-o.y))>30)plHear(o,cd,v.x,v.y,dl+.6,now);/* รอบที่ 75: ตายแล้วถูกส่งกลับลานเกิด: คนแถวที่ตาย (รวมคนที่ฆ่า) ได้ยินที่จุดตาย และคนที่อยู่ลานเกิดได้ยินอีกครั้งที่ลานเกิดตอนเขาโผล่ */
       if(cd==='tp'||cd==='mwtp')plHear(o,cd==='tp'?'tpin':'mwtpin',v.x,v.y,dl+.45,now);/* รอบ 206: ข้ามประตูมิติ เสียงมาถึงเป็นเสียงประตูมิติ *//* เสียงมาถึงที่ใหม่ ตามหลังเสียงออกจากที่เดิม (เหมือนที่เจ้าได้ยินเมื่อเคลื่อนย้ายเอง) */
       if(cd==='tpo')o.dep=now})}}
    o.seq=am[3];o.st=am[1]}
   const dx=v.x-o.x,dy=v.y-o.y,st=Math.max(Math.abs(dx),Math.abs(dy));
   if(o.dep){if(now-o.dep>=5000)o.dep=0;else if(st>3){plHear(o,'tpin',v.x,v.y,.3,now);jump=true;o.jmp=now;o.dep=0}}/* เขาลาจากที่เดิมด้วยการเคลื่อนย้ายแล้วตำแหน่งกระโดดมาที่ใหม่ในระยะที่เรามองเห็น: เล่นเสียงมาถึง */
   if(!jump&&st>3&&now-o.jmp<1500)jump=true;
   /* span = เวลาที่เขาใช้เดินช่วงนี้ (ผลต่างเวลาที่เขาส่งตำแหน่ง 2 ครั้งล่าสุด ระบบส่งทุกครึ่งวินาทีขณะเดิน) เสียงฝีเท้าจึงเร็วช้าเท่าที่เขาเดินจริง */
   if(st>0&&st<=40&&!jump&&!(o.vehT&&now-o.vehT<4000)){/* รอบ 224: เขานั่งรถหรือขี่รถอยู่ (ส่งรหัสรถภายใน 4 วินาที) ตำแหน่งขยับเพราะรถพาไป ไม่ใช่เดิน ไม่เล่นเสียงฝีเท้า (เดิมคนอื่นได้ยินเสียงเท้ารัวตอนเราขับรถผ่าน) */const k=Math.min(st,24),span=Math.max(300,Math.min(1200,(Number.isFinite(v.t)&&Number.isFinite(o.vt))?v.t-o.vt:1000)),gap=Math.max(60,Math.min(330,span/k));
    SPA.q=SPA.q.filter(s=>s.id!==v.id);const pfly=!!(v.pt&&v.pt[6]===1&&v.pt[8]===1);if(o.st==='F'||pfly){if(now-(o.wT||0)>450){o.wT=now;if(pfly){try{if(window.__PTWING)window.__PTWING(v.x,v.y)}catch(e){}}else plWhoosh(v.x,v.y)}}else if(v.pt&&v.pt[6]===1&&window.__PTPAW){for(let i=1;i<=k;i++){const sx=Math.round(o.x+dx*i/k),sy=Math.round(o.y+dy*i/k),pk=v.pt[0];setTimeout(()=>{try{window.__PTPAW(pk,sx,sy)}catch(e){}},i*gap)}}else for(let i=1;i<=k;i++)SPA.q.push({at:now+i*gap,x:Math.round(o.x+dx*i/k),y:Math.round(o.y+dy*i/k),id:v.id});o.cue=now+k*gap+8000}/* เหาะอยู่: เสียงลมผ่าน ไม่มีเสียงเท้า */
   o.vt=v.t;o.x=v.x;o.y=v.y});
  Object.keys(SPA.others).forEach(id=>{if(seen[id])return;const g=SPA.others[id];if(now-(g.seenT||0)>3000)delete SPA.others[id];else if(!g.ab)g.ab=now});/* เดินข้ามช่องอาจหายจากรายชื่อชั่วครู่ จำตำแหน่งไว้ 3 วินาที เสียงเท้าจึงต่อเนื่อง และจดเวลาที่เริ่มหาย (ab) ถ้าโผล่กลับมาหลังเกิน 3 วินาทีนับเป็นเห็นครั้งแรก */
  SPA.q=SPA.q.filter(s=>SPA.others[s.id]);if(SPA.q.length>200)SPA.q.splice(0,SPA.q.length-200);
  if(Object.keys(SPA.pq).length>300)SPA.pq={}}catch(e){SPA.err++}};
 setInterval(()=>{try{if(!SPA.q.length&&!Object.keys(SPA.others).length)return;const now=Date.now(),on=ambOn&&!document.hidden;
  const due=SPA.q.filter(s=>s.at<=now);if(due.length){SPA.q=SPA.q.filter(s=>s.at>now);if(on)due.forEach(s=>{if(now-s.at<1500)plStep(s.x,s.y)})}
  if(on)Object.keys(SPA.others).forEach(id=>{const o=SPA.others[id];if(now>=o.cue){o.cue=now+12000+Math.random()*8000;plCue(o.x,o.y)}})}catch(e){SPA.err++}},50);
 const spDiag=()=>{const pr=[];Object.keys(MD).forEach(k=>{if(!MONR[k])pr.push('เสียงเชิงพื้นที่: อสูร '+k+' ไม่มีเสียงประจำตัว');else if(!(HEAR[k]>0))pr.push('เสียงเชิงพื้นที่: อสูร '+k+' ไม่มีระยะได้ยิน')});
  BOSSES.forEach(k=>{if(!(HEAR[k]>=100))pr.push('เสียงเชิงพื้นที่: บอส '+k+' ได้ยินไม่ถึง 100 ก้าว')});
  if(!(PL_R>=30&&PL_R<=49))pr.push('เสียงเชิงพื้นที่: ระยะได้ยินผู้เล่นอื่นต้องอยู่ระหว่าง 30 ถึง 49 ก้าว');
  Object.keys(PLA).forEach(k=>PLA[k].forEach(a=>{if(KN.pack&&!plN(a[0]).length)pr.push('เสียงผู้เล่นอื่น: การกระทำ '+k+' ไม่มีไฟล์ '+a[0])}));
  return{mon:SPA.mon,others:Object.keys(SPA.others).length,steps:SPA.steps,cue:SPA.cue,imp:SPA.imp,mstep:SPA.mstep,act:SPA.act,q:SPA.q.length,err:SPA.err,lost:SPA.lost,stale:SPA.stale,capped:SPA.capped,ded:SPA.ded,vdrop:SPA.vdrop,first:SPA.first,nw:SPA.nw,susp:SPA.susp,evict:VM.evict,problems:pr}};
 const spRepair=()=>{const fx=[];if(SPA.q.length>200){SPA.q.splice(0,SPA.q.length-200);fx.push(['spq','คิวเสียงฝีเท้าผู้เล่นอื่นยาวเกิน ตัดให้สั้นลงแล้ว'])}
  Object.keys(SPA.others).forEach(id=>{const o=SPA.others[id];if(!o||!Number.isFinite(o.x)||!Number.isFinite(o.y)||!Number.isFinite(o.cue)||!o.lc||!Array.isArray(o.w)||!Array.isArray(o.lg)){delete SPA.others[id];fx.push(['spo','ข้อมูลตำแหน่งเสียงผู้เล่นอื่นเสีย ลบออกแล้ว'])}});
  MS.forEach(m=>{if(m.sv!=null&&!Number.isFinite(m.sv))m.sv=0});return fx};
 /* ตัวตรวจเบื้องหลัง CHK ของเสียงเชิงพื้นที่ */
 CHK.push(()=>{const o=[],D=spDiag();if(D.q>200)o.push('เสียงเชิงพื้นที่: คิวเสียงฝีเท้าผู้เล่นอื่นค้าง');if(D.err)o.push('เสียงเชิงพื้นที่: เคยผิดพลาด '+D.err+' ครั้ง');
  window.__SPRAW=1;let t=null;try{t=spOf(S.x+3,S.y,10)}finally{window.__SPRAW=0}/* รอบ 212: ตัวตรวจวัดแบบไม่นับผนังอาคาร */if(!t||!(t.g>0&&t.g<=1)||!Number.isFinite(t.pan))o.push('เสียงเชิงพื้นที่: ตัวคำนวณตำแหน่งเสียงผิดปกติ');return o.concat(D.problems)});
 /* ===== ลูปเสียงจริงต่อเนื่อง (BED) น้ำ ลำธาร บึง สระ ตาน้ำ และบรรยากาศแต่ละเขต =====
    BED = ชั้นเสียงวนต่อเนื่องผ่าน Web Audio จากลูปเสียงบันทึกจริงที่ฝังในไฟล์ ต่อหัวท้ายเนียนไม่มีรอยสะดุด เปลี่ยนเสียงค่อยๆ จางเข้าออก ไม่ตัดดังตุ๊บ (กฎเหล็กข้อ 6)
     ชั้น zone = บรรยากาศของเขต (ลมทุ่ง ลมป่าไผ่ ลมภูเขา เสียงผู้คนตลาดเมืองหลวงที่อยู่ไกลๆ) / w1 w2 = เสียงน้ำ 2 แหล่งที่ใกล้ที่สุด / wf = กบร้องที่บึง / wind = ลมตอนขี่กระบี่และตอนเกาะภูเขา (ส่วน WIND)
    WATERS = แหล่งน้ำในโลก (ตามคำสั่งผู้บงการ 30 ตุลาคม 2569 รอบที่ 4): ขอบน้ำเป็นพื้นโคลนก่อนลงน้ำ ลงน้ำแล้วเดินมีเสียงเหยียบน้ำจริง เสียงน้ำไหลได้ยินจากไกล ยิ่งเดินเข้าใกล้ยิ่งดัง ซ้ายขวาตามทิศของน้ำ
     t ชนิด stream ลำธาร (เส้นต่อจุด pts) / marsh บึง / pond สระหรือบ่อ (วงกลม c รัศมี r) / spring ตาน้ำ
     w ครึ่งความกว้างของน้ำ, mud ความกว้างแถบโคลนริมน้ำ, sand ช่วงเส้นที่ริมน้ำเป็นทรายแทนโคลน, bridge สะพานไม้ข้ามน้ำ [x1,y1,x2,y2] เดินบนสะพานเสียงไม้
     loop ลูปเสียงน้ำ, R ระยะได้ยิน (ก้าว), g ความดังเมื่อยืนริมน้ำ พิกัดทั้งหมดเป็นค่าบวกและอยู่ในเขตจริง (selfCheck ตรวจ) */
 const BED={L:{},n:0,err:0,miss:0,zok:Date.now()};/* zok เวลาล่าสุดที่ตัวตั้งลูปประจำเขตเห็นว่าลูปที่เล่นตรงกับเขตที่ยืน (ชุดแก้รอบ 199 ครั้งที่สอง) */
 const bedStop=(L,sec)=>{try{const c=L.g.context,T=c.currentTime;L.g.gain.cancelScheduledValues(T);L.g.gain.setValueAtTime(L.g.gain.value,T);L.g.gain.linearRampToValueAtTime(0,T+sec);L.s.stop(T+sec+.05)}catch(e){}};
 /* ตั้งชั้นเสียง id ให้เล่นลูป name ที่ความดัง g ซ้ายขวา pan ตัดเสียงแหลม lp ความเร็ว rate (tc = ความเร็วในการเปลี่ยนความดัง วินาที) name = null หรือ g = 0 คือค่อยๆ จางหาย */
 const bedSet=(id,name,g,pan,lp,rate,tc)=>{try{if((id==='zone'||id==='ins')&&name&&window.__MW&&window.__MW.ambF){const f9=window.__MW.ambF();if(f9<1){g=g*f9;lp=Math.min(lp>0?lp:20000,1500)}}/* รอบ 212: ในอาคารของโลกปัจจุบัน ลูปบรรยากาศข้างนอกเบาและทึบ */const c=waCtx();let L=BED.L[id];
   if(!c){if(L){bedStop(L,.2);delete BED.L[id]}return}
   if(L&&L.name!==name){bedStop(L,1.4);delete BED.L[id];L=null}/* เปลี่ยนลูป: ลูปเก่าค่อยๆ จางออก ลูปใหม่ค่อยๆ ดังขึ้น */
   if(!name||!(g>.003)){if(L){bedStop(L,1.1);delete BED.L[id]}return}
   KN.use[name]=Date.now();
   if(!L){const b=KN.buf[name];if(!b){knWant(name);BED.miss++;return}
    const s=c.createBufferSource(),f=c.createBiquadFilter(),gg=c.createGain(),lr=KN.lp[name];s.buffer=b;s.loop=true;if(lr&&lr[1]>lr[0]&&lr[1]<=b.duration){s.loopStart=lr[0];s.loopEnd=lr[1]}
    f.type='lowpass';f.frequency.value=lp||20000;gg.gain.value=0;s.connect(f);f.connect(gg);let nd=gg,pn=null;if(c.createStereoPanner){pn=c.createStereoPanner();pn.pan.value=pan||0;gg.connect(pn);nd=pn}nd.connect(busIn(c,'amb'));
    s.onended=()=>{try{f.disconnect();gg.disconnect();if(pn)pn.disconnect()}catch(e){}};
    const off=lr?lr[0]+Math.random()*(lr[1]-lr[0])*.9:0;s.start(c.currentTime,off);L=BED.L[id]={name,s,f,g:gg,pn,t:Date.now()};BED.n++}
   const T=c.currentTime,k=tc||.25;L.g.gain.setTargetAtTime(Math.min(1,g),T,L.t>Date.now()-300?Math.max(k,.6):k);if(L.pn)L.pn.pan.setTargetAtTime(Math.max(-.9,Math.min(.9,pan||0)),T,.2);
   L.f.frequency.setTargetAtTime(lp||20000,T,.3)}catch(e){BED.err++}};/* รอบที่ 5: ไม่เปลี่ยนความเร็วลูปเสียง */HOOK.bedSet=bedSet;/* รอบ 207: ชั้นลูปเสียงจราจรของโลกปัจจุบันใช้ตัวจัดชั้นลูปเดียวกับน้ำและบรรยากาศ */
 const WATERS=[
  {id:'clear',n:'ลำธารใส',t:'stream',w:1.2,mud:1.5,sand:[2],pts:[[300,6],[300,40],[250,72],[212,108],[200,150],[215,210],[232,262],[236,300],[226,345],[200,400],[190,494]],loop:'r_lp_stream_1',R:60,g:.5},
  {id:'marsh',n:'บึงทุ่งกระต่ายตะวันตก',t:'marsh',w:5,mud:2,pts:[[90,243],[75,250],[55,262],[40,273]],bridge:[[75,241,75,259]],loop:'r_lp_lake_1',R:45,g:.45,frogs:1},
  {id:'ford',n:'ลำธารตื้นกลางทางหมาป่า',t:'stream',w:1.5,mud:1.5,pts:[[1059,251],[1062,263],[1066,274]],loop:'r_lp_stream_1',R:50,g:.5},
  {id:'herb',n:'ลำธารหุบเขาโอสถ',t:'stream',w:1,mud:1,pts:[[287,1761],[304,1763],[321,1759]],loop:'r_lp_stream_1',R:45,g:.45},
  {id:'vpond',n:'บ่อปลาลุงเฉินหลง',t:'pond',c:[266,289],r:1.5,mud:1,loop:'r_lp_lake_1',R:16,g:.22},
  {id:'cpond',n:'สระบัวเมืองหลวง',t:'pond',c:[1285,265],r:2,mud:1,loop:'r_lp_lake_1',R:20,g:.25},
  {id:'k1pond',n:'สระบัวสำนักกระบี่',t:'pond',c:[1756,261],r:2,mud:1,loop:'r_lp_lake_1',R:20,g:.25},
  {id:'k3pond',n:'สระบัวอาราม',t:'pond',c:[329,2111],r:2,mud:1,loop:'r_lp_lake_1',R:20,g:.22},
  ...G9.filter(g=>g.eye).reduce((a,g)=>a.concat(g.eyes.map((e,i)=>({id:'eye_'+g.id+'_'+(i+1),n:'ตาน้ำวิญญาณจุดที่ '+(i+1)+' ('+g.n+')',t:'spring',c:[e[0]+2,e[1]],r:1,mud:0,loop:'r_lp_stream_1',R:22,g:.22}))),[])];
 const segD=(px,py,ax,ay,bx,by)=>{const vx=bx-ax,vy=by-ay,L=vx*vx+vy*vy;let t=L?((px-ax)*vx+(py-ay)*vy)/L:0;t=Math.max(0,Math.min(1,t));const qx=ax+vx*t,qy=ay+vy*t;return[Math.hypot(px-qx,py-qy),qx,qy]};
 /* จุดของแหล่งน้ำที่ใกล้ตำแหน่ง x y ที่สุด: raw ระยะถึงเส้นกลางน้ำ (หรือจุดกลางสระ), d ระยะถึงขอบน้ำ, qx qy จุดขอบน้ำที่ใกล้ที่สุด (ต้นเสียง), si ช่วงเส้นที่ใกล้ที่สุด */
 const wNear=(f,x,y)=>{if(f.c){const dx=x-f.c[0],dy=y-f.c[1],d=Math.hypot(dx,dy),k=d>.001?Math.min(1,f.r/d):0;return{raw:d,d:Math.max(0,d-f.r),qx:f.c[0]+dx*k,qy:f.c[1]+dy*k,si:0}}
  let b=null;for(let i=0;i<f.pts.length-1;i++){const a=f.pts[i],e=f.pts[i+1],r=segD(x,y,a[0],a[1],e[0],e[1]);if(!b||r[0]<b.raw)b={raw:r[0],qx:r[1],qy:r[2],si:i}}b.d=Math.max(0,b.raw-f.w);return b};
 WATERS.forEach(f=>{const P=f.c?[[f.c[0]-f.r,f.c[1]-f.r],[f.c[0]+f.r,f.c[1]+f.r]]:f.pts,m=(f.c?0:f.w)+(f.mud||0)+1;f.bb=[Math.min(...P.map(p=>p[0]))-m,Math.min(...P.map(p=>p[1]))-m,Math.max(...P.map(p=>p[0]))+m,Math.max(...P.map(p=>p[1]))+m]});
  window.__ADDWATER=f=>{try{if(WATERS.some(a=>a.id===f.id))return false;const P=f.c?[[f.c[0]-f.r,f.c[1]-f.r],[f.c[0]+f.r,f.c[1]+f.r]]:f.pts,m=(f.c?0:f.w)+(f.mud||0)+1;f.bb=[Math.min(...P.map(p=>p[0]))-m,Math.min(...P.map(p=>p[1]))-m,Math.max(...P.map(p=>p[0]))+m,Math.max(...P.map(p=>p[1]))+m];WATERS.push(f);return true}catch(e){return false}};
 /* พื้นตรงนี้เป็นน้ำ โคลน ทราย หรือสะพาน (null = ไม่ใช่ริมน้ำ ใช้พื้นของเขตตามปกติ) */
 const waterSurf=(x,y)=>{for(const f of WATERS){const B=f.bb;if(x<B[0]||x>B[2]||y<B[1]||y>B[3])continue;const n=wNear(f,x,y),W=f.c?f.r:f.w;
   if(n.raw<=W){if(f.bridge&&f.bridge.some(s=>segD(x,y,s[0],s[1],s[2],s[3])[0]<=.8))return 'bridge';return 'water'}
   if(n.raw<=W+(f.mud||0))return(f.sand&&f.sand.includes(n.si))?'sand':'mud'}return null};
 const waterAt=(x,y)=>{for(const f of WATERS){const B=f.bb;if(x<B[0]||x>B[2]||y<B[1]||y>B[3])continue;const n=wNear(f,x,y);if(n.raw<=(f.c?f.r:f.w)+(f.mud||0))return f}return null};
 /* PATCH 34 บอกชื่อพื้นที่เหยียบทุกครั้งที่พื้นเปลี่ยน และบอกตอนกด R เช็คพิกัด (ชื่อพื้นตรงกับชุดเสียงเท้าจริงที่เล่น) */
  const SURFN={er:'ถนนดินอัดของพ่อค้า',cm:'พื้นหินปูตลาดหินเขียว',v:'ดินอัดแน่นในหมู่บ้าน',vs:'ลานหินปูพื้นกลางหมู่บ้าน',f:'ทุ่งหญ้า',b:'ใบไม้แห้งชายป่า',w:'กรวดหุบเขาหมาป่า',rd:'ทางดินสายหมาป่า',m:'กรวดหินร่วนบนเทือกเขา',mr:'ผาหินที่ปีนอยู่',c:'พื้นหินเมืองหลวง',k:'ลานหินสำนัก',dk:'ท่าหินดำชื้นเค็มของเมืองตลาดมืด',k4:'ลานหินดำเปื้อนเลือดของสำนักมารเงาโลหิต',tf:'ดินอัดปนฟางข้าวในหมู่บ้านทุ่งรวงทอง',tg:'พงหญ้าสูง',wd:'พื้นป่าที่มีกิ่งไม้และใบไม้ทับถม',dl:'ใบไม้แห้งกรอบ','in':'พื้นไม้',shb:'พื้นไม้ไผ่สานของเรือ',shj:'พื้นหยกขาวขัดมันของเรือ',shg4:'พื้นหยกฝังลายทองของเรือมังกร',shgr:'พื้นหญ้าและดินวิญญาณในแปลงสมุนไพร',sha:'พื้นกระเบื้องหินกันไฟในห้องปรุงยา',shf:'พื้นหินดำโรยกรวดเหล็กในห้องหลอมศาสตรา',shw:'พื้นหินเปียกริมบ่อน้ำวิญญาณ',shm:'พื้นเสื่อฟางนุ่มในห้องเงียบ',mud:'โคลนแฉะริมน้ำ',water:'น้ำตื้น',sand:'ทรายเปียกริมน้ำ',bridge:'สะพานไม้',m5road_main:'ถนนคอนกรีตเลียบเมือง',m5road_vil:'ถนนคอนกรีตในหมู่บ้าน',m5cross:'ทางม้าลายพื้นปูน',m5side_main:'ทางเท้าพื้นปูนริมถนนเลียบเมือง',m5side_vil:'ทางเท้าคอนกรีตในหมู่บ้าน',m5plaza_portal:'ลานคอนกรีตหน้าประตูมิติ',m5grass:'สนามหญ้าสั้นในสวน',m5path:'ทางเดินคอนกรีตในสวน',m5plaza_park:'ลานพื้นปูนกลางสวน',m5fit:'ลานกระเบื้องออกกำลังกายในสวน',m5gravel:'ลานกรวด',m5plaza_store:'ลานคอนกรีตหน้าร้านสะดวกซื้อ',m5floor_store:'พื้นคอนกรีตในร้านสะดวกซื้อ',m5staff_store:'พื้นกระเบื้องหลังเคาน์เตอร์ร้านสะดวกซื้อ',m5door_shop:'พื้นกระเบื้องตรงประตูกระจก',m5plaza_cafe:'ลานคอนกรีตหน้าร้านกาแฟ',m5floor_cafe:'พื้นคอนกรีตในร้านกาแฟ',m5staff_cafe:'พื้นไม้หลังบาร์ร้านกาแฟ',m5yard_rental:'ลานคอนกรีตร้านเช่ารถ',m5plaza_condo:'ลานกระเบื้องหน้าคอนโด',m5lobby:'พื้นกระเบื้องล็อบบี้คอนโด',m5cab:'พื้นโลหะในลิฟต์',m5hall:'พรมทางเดินชั้นห้องพัก',m5room_wood:'พื้นไม้ในห้องพัก',m5room_tile:'พื้นกระเบื้องในห้องพัก',m5room_bath:'พื้นกระเบื้องห้องน้ำ',m5room_balc:'พื้นไม้ระเบียงห้องพัก',m5fac_land:'พื้นกระเบื้องโถงหน้าลิฟต์ชั้น 8',m5fac_deck:'พื้นกระเบื้องริมสระว่ายน้ำ',m5fac_gym:'พื้นเสื่อในห้องฟิตเนส'/* รอบ 226: ชื่อตรงกับวัสดุของเสียงเท้าที่เลือก */};/* รอบ 207 *//* รอบ 206: ชื่อพื้นโลกปัจจุบัน */
  const CSN={cm:'ถนนหินย่านตลาดเซียน',cl:'ลานหินเรียบหน้าหอคัมภีร์',ci:'พื้นไม้ระเบียงย่านโรงเตี๊ยม',cq:'ลานหินกว้างหน้าหอภารกิจ',cg:'ทางหญ้าในสวนศิลา',cs:'ลานหินกว้างใต้เมืองหลวง'};
  const surfName=(sf,x,y)=>{try{if(sf==='water'||sf==='mud'||sf==='sand'||sf==='bridge'){const f=waterAt(x,y);return SURFN[sf]+(f?' ของ'+f.n:'')}
   const z=zoneAt(x,y);if(z&&(z.nl77||z.sr82)&&window.__NLSN){const q9=window.__NLSN(sf,z);if(q9)return q9}if(z&&z.id==='c'&&window.__CAPD){const dk=window.__CAPD(x,y);if(dk&&CSN[dk])return CSN[dk]}
   if(z&&/^bd_h[mr]/.test(z.id)&&window.__HMSN){const hn=window.__HMSN(z.id,x,y);if(hn)return hn}/* รอบ 137: บ้านใช้รหัสพื้นชุดเดียวกับเรือ ต้องเช็กชื่อพื้นบ้านก่อน เดิมบอกเป็นพื้นของเรือ */if(/^sh[a-z]/.test(sf)&&SURFN[sf]&&!(z&&/^bd_h[mr]/.test(z.id)))return SURFN[sf];if(z&&/^bd_sh/.test(z.id))return 'พื้นไม้กระดานของเรือ';if(z&&(/^bd_/.test(z.id)||z.id==='ps_in'))return 'พื้นไม้ในอาคาร';if(z&&z.id==='fb')return 'ใบไม้แห้งและรากไม้ในป่าหมูป่า';if(z&&z.id==='fs')return 'หญ้าชื้นและใบไม้เน่าในป่างู';
   return SURFN[sf]||'พื้นดิน'}catch(e){return 'พื้นดิน'}};
  const SN={t:0,last:''};
  const surfNote=sf=>{try{const nm=surfName(sf,S.x,S.y),now=Date.now();if(nm===SN.last||now-SN.t<450)return;SN.last=nm;SN.t=now;say('เหยียบ'+nm)}catch(e){}};
  window.__SURF={at:surfAt,now:()=>{const sf=surfOf();return(S.fl?'ลอยอยู่เหนือ':'')+surfName(sf,S.x,S.y)},SURFN};/* รอบ 206: ส่งตารางชื่อพื้นให้ตัวตรวจของโลกปัจจุบัน */
  /* เสียงน้ำ: ทุก 0.25 วินาที หาแหล่งน้ำที่ได้ยิน เลือก 2 แหล่งที่ดังที่สุด ความดัง = g x (1 - ระยะ/ระยะได้ยิน) ยกกำลัง 1.5 ต้นเสียงอยู่ที่ขอบน้ำจุดที่ใกล้ที่สุด ยืนในน้ำเสียงรอบตัว */
 const WB={upd:0,err:0,near:[],g:0};
 setInterval(()=>{try{const c=waCtx();if(!c||!ambOn||document.hidden){['w1','w2','wf'].forEach(i=>bedSet(i,null));WB.near=[];WB.g=0;return}
  const C=[],gp=MAPC.g;for(const f of WATERS){const B=f.bb,R=f.R;if(S.x<B[0]-R||S.x>B[2]+R||S.y<B[1]-R||S.y>B[3]+R)continue;if(f.grp==null){const p0=f.c||f.pts[0];f.grp=grpKey(zoneAt(p0[0],p0[1]))}if(f.grp!==gp)continue;/* รอบที่ 5: ได้ยินเฉพาะน้ำในแผนที่เดียวกัน */const n=wNear(f,S.x,S.y);if(n.d>R)continue;
   const inside=n.d<1.5,p=inside?null:spOf(n.qx,n.qy,R+(f.c?f.r:f.w)+2),g=f.g*Math.pow(1-n.d/R,1.5)*medCur*(S.fl?.35:1)*(f.t==='stream'?WMOD.v:1);C.push({f,g,pan:p?p.pan:0,lp:p&&p.lp?p.lp:20000,d:n.d})}
  C.sort((a,b)=>b.g-a.g);WB.near=C.map(x=>x.f.id+':'+Math.round(x.d));const a=C[0],b=C.find(x=>a&&x.f.loop!==a.f.loop);WB.g=a?a.g:0;
  bedSet('w1',a?a.f.loop:null,a?a.g:0,a?a.pan:0,a?a.lp:20000,1);bedSet('w2',b?b.f.loop:null,b?b.g*.8:0,b?b.pan:0,b?b.lp:20000,1);
  const fr=C.find(x=>x.f.frogs);bedSet('wf',fr?'r_lp_frogs_1':null,fr?fr.g*.45:0,fr?fr.pan:0,20000,1);WB.upd++}catch(e){WB.err++}},250);
 /* บรรยากาศของแต่ละเขต [ลูป, ความดัง, ตัดเสียงแหลม] (เมืองหลวง: เสียงผู้คนตลาดที่อยู่ไกล ตัดเสียงแหลมจนฟังไม่ออกว่าพูดอะไร ในอาคาร: เสียงข้างนอกแผ่วๆ) */
 const ZBED={mw1:['r_mwamb_1',.3,0],/* รอบ 206: ลูปสำรองของหมู่บ้านรื่นรมย์ เล่นระหว่างรอลูปประจำเขตในชุด sfx206a.bin (รอบ 207 ดังขึ้น 10 เดซิเบล ผู้บงการ: บรรยากาศเบาเกินไป) */v:['r_lp_breeze_1',.1,0],re:['r_lp_morningbirds_1',.11,0],rw:['r_lp_forestbirds2_1',.1,0],rn:['r_lp_brookbirds_1',.11,0],rs:['r_lp_forestbirds_1',.12,0],b:['r_lp_windwood_1',.15,0],
  w:['r_lp_windhigh_1',.12,0],rd:['r_lp_windopen_1',.11,0],m:['r_lp_windhigh_1',.15,0],c:['r_lp_citychina_1',.11,0],k1:['r_lp_windhigh_1',.07,0],k2:['r_lp_riverbirds_1',.08,0],k3:['r_lp_breeze_1',.07,0],in:['r_lp_market_1',.03,1200]};/* รอบที่ 5: เลิกตัดเสียงแหลมจนอับ เหลือเฉพาะเสียงผู้คนในตลาดที่ไกล (2200) และเสียงข้างนอกผ่านผนังอาคาร (1200) */
 const CBED={cm:['r_lp_cityxian_1',.14,0],cl:['r_lp_windopen_1',.05,0],ci:['r_lp_market_1',.1,1500],cq:['r_lp_crowd_1',.09,0],cg:['r_lp_forestbirds_1',.07,0],cs:['r_lp_windopen_1',.09,0]};ZBED.fb=['r_lp_forestbirds_1',.13,0];Object.assign(ZBED,{cm:['r_lp_market_1',.12,2000],e1:['r_lp_windopen_1',.1,0],tf:['r_lp_breeze_1',.09,0],tw:['r_lp_waterflow_1',.07,0],dk:['r_lp_market_1',.09,1700],k4:['r_lp_deephum_1',.1,0],ew1:['r_lp_horror_1',.12,0],ew2:['r_lp_graveyard_1',.14,0]});/* รอบ 15: บรรยากาศสถานที่ใหม่ทางตะวันออก */ZBED.fs=['r_lp_riverbirds_1',.12,0];Object.assign(ZBED,{wb:ZBED.w,ma:ZBED.m,mp:ZBED.m,g1:['r_lp_storm_1',.12,0],g2:ZBED.m,g3:ZBED.w,g4:['r_lp_forestbirds_1',.14,0],g5:['r_lp_riverbirds_1',.13,0],g6:['r_lp_campfire_1',.2,0],n1:['r_lp_storm_1',.12,0],n2:ZBED.w,n3:['r_lp_campfire_1',.2,0],d1:['r_lp_windblow_1',.14,0],d2:ZBED.b,d3:['r_lp_storm_1',.13,0]});/* รอบ 95: บรรยากาศใหม่ ป่ามีนก ลำธารมีนก พายุฝนฟ้าคะนอง ไฟปะทุ ลมหิมะ ลมสุสาน *//* PATCH 34 เสียงพื้นหลังเฉพาะย่านและป่าใหม่ */
  const zbedOf=()=>{const z=zoneAt(S.x,S.y),h=!!z&&/^bd_h[mr]/.test(z.id);if(h&&!zbedOf.h)window.__HMIN99=Date.now();zbedOf.h=h;return bedOfZ(z)};/* จำเวลาเข้าบ้าน ให้ตัวตรวจเว้น 3 วินาทีระหว่างเสียงเมืองค่อยๆ จางออก */
  const bedOfZ=z=>{if(!z)return null;{const e9=ZBED[z.id];if(e9&&/^r_engt[1-4]_1$/.test(String(e9[0])))return e9}/* รอบ 194: ห้องโดยสารเรือเหาะของสมาคมเรือ (sgcab0 ถึง sgcab3) เสียงเครื่องเรือจริงตามชั้นเรือต้องชนะลูปประจำสถานที่ของรอบ 189 เดิมลูปรอบ 189 (เสียงฝนบนเต็นท์ เสียงสนาม) ทับ เสียงเครื่องเรือจึงหาย */{const q9=window.__Q9BED&&window.__Q9BED(z);if(q9&&!(z.mw&&!KN.url[q9[0]]))return q9}/* รอบ 206: โลกปัจจุบันเล่นลูปสำรองระหว่างรอชุดเสียงของลูปประจำเขต *//* รอบ 189: ลูปบรรยากาศประจำสถานที่ ไม่ซ้ำกันทุกแห่ง */if(window.__PWBED){const b9=window.__PWBED(z.id,S.x,S.y);if(b9!==undefined)return b9}/* รอบ 135 โลกใบเล็ก */if(/^bd_h[mr]/.test(z.id))return null;/* รอบ 99: บ้านและถ้ำพำนักของผู้เล่น (bd_hm ห้องหลัก bd_hr ห้องปิด) ไม่ได้อยู่ในเมือง เดิมนับเป็นอาคารทั่วไปจึงได้ยินเสียงตลาดผ่านผนัง ตอนนี้ในบ้านเงียบสงบ */if(/^bd_sh/.test(z.id))return ['r_lp_windhigh_1',.05,650];/* รอบที่ 21: ในเรือเหาะเงียบ ได้ยินลมข้างนอกแผ่วๆ ผ่านลำเรือ ตอนเรือบินลมดังขึ้น */if(z.id==='c'&&window.__CAPD){const k=window.__CAPD(S.x,S.y);if(k&&CBED[k])return CBED[k]}return ZBED[(/^bd_/.test(z.id)||z.id==='ps_in')?'in':z.id]||null};
  HOOK.bedOfZ=bedOfZ;/* รอบ 194: ให้ตัวตรวจถามได้ว่าแต่ละเขตเล่นลูปอะไรจริง */
  (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{Z.forEach(z=>{if(/^bd_h[mr]/.test(z.id)&&!(window.__PWBED&&window.__PWBED(z.id,0,0))&&bedOfZ(z)&&!(window.__Q9BED&&window.__Q9BED(z)))is.push('บ้าน: ในบ้าน '+z.id+' ยังมีเสียงบรรยากาศเมือง')})}catch(e){is.push('บ้าน: ตรวจเสียงในบ้านไม่ได้ '+e.message)}});
  CHK.push(()=>{const o=[];try{const z=zoneAt(S.x,S.y);const L9=BED.L.zone;if(z&&/^bd_h[mr]/.test(z.id)&&!(window.__PWBED&&window.__PWBED(z.id,0,0))&&L9&&L9.name&&!/^r_q9b/.test(L9.name)&&Date.now()-(window.__HMIN99||0)>3000)o.push('บ้าน: มีเสียงบรรยากาศเมืองดังในบ้าน')}catch(e){}return o});
 setInterval(()=>{try{const on=typeof buff!=='undefined'&&buff>0&&Date.now()<buff&&!document.hidden;bedSet('shield',on?'r_lp_shield_1':null,on?.16:0,0,20000,1,.35)}catch(e){BED.err++}},300);/* รอบ 96: กางเกราะปราณ มีเสียงพลังครางต่อเนื่องจนกว่าเกราะจะหมดเวลา */
  setInterval(()=>{try{const B=(ambOn&&!document.hidden&&!S.fl)?zbedOf():null;bedSet('zone',B?B[0]:null,B?B[1]*medCur:0,0,B&&B[2]?B[2]:20000,1,1.1);const L9=BED.L.zone;if(!(L9&&B&&L9.name!==B[0]))BED.zok=Date.now()/* ชุดแก้รอบ 199 ครั้งที่สอง: จดเวลาที่ลูปตรงกับเขตแล้ว ให้ตัวตรวจแยกได้ว่าไม่ตรงชั่วขณะตอนเพิ่งข้ามเขต หรือค้างจริง */}catch(e){BED.err++}},400);
 const waterDiag=()=>{const pr=[];WATERS.forEach(f=>{const P=f.c?[f.c]:f.pts;P.forEach(p=>{if(!(p[0]>=0&&p[1]>=0))pr.push('แหล่งน้ำ '+f.n+' มีพิกัดติดลบ');if(!zoneAt(p[0],p[1]))pr.push('แหล่งน้ำ '+f.n+' อยู่นอกแผนที่')});
   if(KN.pack&&!KN.url[f.loop])pr.push('แหล่งน้ำ '+f.n+' ไม่มีลูปเสียง '+f.loop);if(!(f.R>0&&f.g>0))pr.push('แหล่งน้ำ '+f.n+' ตั้งระยะได้ยินหรือความดังผิด')});
  W.forEach(w=>{if(w.npc&&waterSurf(w.x,w.y)==='water')pr.push('แหล่งน้ำ: '+w.n+' ยืนอยู่ในน้ำ')});
  Object.keys(ZBED).forEach(k=>{if(KN.pack&&!KN.url[ZBED[k][0]])pr.push('บรรยากาศเขต '+k+' ไม่มีลูปเสียง')});return pr};
 /* ตัวตรวจเบื้องหลัง CHK ของน้ำและลูปเสียง */
 CHK.push(()=>{const o=[];if(WB.err)o.push('เสียงน้ำ: เคยผิดพลาด '+WB.err+' ครั้ง');if(BED.err)o.push('ลูปเสียง: เคยผิดพลาด '+BED.err+' ครั้ง');
  const n=Object.keys(BED.L).length;if(n>8)o.push('ลูปเสียง: เปิดค้างพร้อมกัน '+n+' ชั้น');
  if(waCtx()&&ambOn&&!document.hidden&&WB.near.length&&WB.g>.05&&!BED.L.w1&&KN.done&&Object.keys(KQ.fail).length===0&&Date.now()-KQ.t>3000)o.push('เสียงน้ำ: อยู่ใกล้น้ำแต่ไม่มีเสียงน้ำ');
  const s=waterSurf(S.x,S.y);if(s&&!FSURF[s])o.push('เสียงเท้า: พื้นริมน้ำ '+s+' ไม่มีชุดเสียงเท้า');return o});
 /* รอบ 15 ชุดที่ 9: ทุกเขตต้องมีบรรยากาศ พื้นของแต่ละเมืองต้องเป็นของเมืองนั้น ห้ามใช้ซ้ำกับเมืองหลวง */
 CHK.push(()=>{const o=[];const sp=z=>z.inn||/^bd_/.test(z.id)||z.id==='ps_in';
  Z.forEach(z=>{if(sp(z))return;if(!ZBED[z.id])o.push('บรรยากาศ: เขต '+z.id+' ไม่มีลูปพื้นหลัง');if(z.safe&&!SCN[z.id])o.push('บรรยากาศ: เขตปลอดภัย '+z.id+' ไม่มีเสียงชีวิต');
   if(!z.safe&&!AMBP[z.id]&&!(z.cave||/^cave/.test(z.id)))o.push('บรรยากาศ: เขตล่า '+z.id+' ไม่มีระลอกลม');
   if(!/^(v|c|k\d)$/.test(z.id)){const a=FZ[z.id]||(window.__FZ77&&window.__FZ77[z.id])||z.id;if(!FSURF[a])o.push('พื้น: เขต '+z.id+' ไม่มีชุดเสียงเท้า ('+a+')')}});
  ['er','cm','v','vs','f','b','w','rd','m','mr','c','k','in','dk','k4','tf','tg','wd','dl'].forEach(k=>{if(!FSURF[k])o.push('พื้น: ขาดชุด '+k);else if(!SURFN[k])o.push('พื้น: ชุด '+k+' ไม่มีชื่อบอกผู้เล่น')});
  const cf=['c',FZ.cm,FZ.dk];if(new Set(cf).size!==cf.length)o.push('พื้น: เมืองสามแห่งใช้พื้นซ้ำกัน '+cf.join(','));
  const nm=['c','cm','dk','k','k4'].map(k=>SURFN[k]);if(new Set(nm).size!==nm.length)o.push('พื้น: ชื่อพื้นหินของเมืองหรือสำนักซ้ำกัน');
  if(FSURF.dk&&FSURF.c&&FSURF.dk.pr===FSURF.c.pr&&FSURF.dk.g===FSURF.c.g&&FSURF.dk.rv===FSURF.c.rv)o.push('พื้น: พื้นหินเมืองตลาดมืดเสียงเหมือนเมืองหลวง');
  if(FSURF.k4&&FSURF.k&&FSURF.k4.pr===FSURF.k.pr&&FSURF.k4.g===FSURF.k.g&&FSURF.k4.rv===FSURF.k.rv)o.push('พื้น: ลานหินสำนักมารเสียงเหมือนสำนักอื่น');
  Object.keys(FSURF).forEach(k=>{const p=FSURF[k].pr;if(p!=null&&!(p>=.6&&p<=1.4))o.push('พื้น: อัตราเล่นของ '+k+' ผิดปกติ '+p)});
  {const z=zoneAt(S.x,S.y);if(z){const sf=surfOf();if(!FSURF[sf])o.push('พื้น: ที่ยืนอยู่เป็นพื้น '+sf+' ที่ไม่มีชุดเสียง')}}return o});
 /* ===== เสียงจริงของการต่อสู้ อสูร ลม และชีวิตในเมือง (ไม่มีเสียงสังเคราะห์) =====
    (คำสั่งผู้บงการ 30 ตุลาคม 2569 รอบที่ 4: ตรวจทุกเสียง เสียงปลอมหรือสังเคราะห์ให้เอาออก ใช้เสียงจริงแทน อสูรทุกตัวต้องมีเสียงครบทุกแบบ ห้ามมีเสียงดังทับกัน)
    เสียงทั้งหมดเป็นการบันทึกเสียงจริง ใบอนุญาต CC0 และสาธารณสมบัติ (freesound, กรมอุทยานแห่งชาติสหรัฐ NPS, Versilian Studios, Kenney และอื่นๆ รายชื่อครบในคลังเสียงจริงของเมนูผู้พัฒนา และไฟล์ sound-credits.md ที่ส่งมาพร้อมกับเกม)
    knSp = เล่นเสียงจริง 1 เสียงแบบมีตำแหน่ง ซ้ายขวาตามทิศ ไกลเบา อยู่ข้างหลังทึบลง กันเสียงทับกัน: เสียงพร้อมกันไม่เกิน 18 เสียง เสียงบรรยากาศพร้อมกันไม่เกิน 2 เสียง
     ช่องตัดเสียง (ch) เสียงใหม่ในช่องเดียวกันตัดหางเสียงเก่านุ่มๆ เช่น เสียงร้องของอสูรตัวเดียวกัน เสียงวิชาของเจ้า
    MVOX = เสียงของอสูรแต่ละชนิด ครบ 5 แบบ: call ร้องประจำตัว / atk จู่โจม / hurt ร้องเจ็บ / die ร้องตอนตาย / br หายใจ (และเสียงเท้าตามขนาดตัว MSIZE)
     r ความเร็วเล่น (ต่ำกว่า 1 = ตัวใหญ่เสียงต่ำหนัก) g ความดัง อสูรตัวเดียวกันส่งเสียงทีละเสียง ไม่ทับกัน
    posCue(ชนิด,x,y,ข้อมูล) เรียกจากแกนกลางของเกม: hit/cast วิชาโดนเป้า (เสียงกระแทกตามชนิดวิชา แล้วอสูรร้องเจ็บ) / mdie อสูรตาย (ร้องตาย แล้วเสียงร่างล้ม)
     mhit อสูรตีโดนเจ้า (อสูรร้องจู่โจมจากทิศของมัน แล้วเสียงกระแทกที่ตัวเจ้า) / mstep อสูรเดินไล่ (เสียงเท้าจริงตามพื้นตรงที่มันเหยียบ ตัวใหญ่หนัก)
    วิชาโจมตี 3 จังหวะ (skPlay3): 1) รวมพลังตามธาตุ 2) ปล่อยพลังตามหลัง SK_CHG วินาที ไปทางเป้า 3) โดนเป้า (posCue) ท่าแรงมีกลองเบสซ้อน */
 const kseq=(b,n)=>Array.from({length:n},(_,i)=>b+'_'+String(i).padStart(3,'0'));
 const IMP={flesh:kseq('impactSoft_medium',5),heavy:kseq('impactSoft_heavy',5),metal:kseq('impactPlate_medium',5),ring:kseq('impactMetal_light',5),plate:kseq('impactPlate_light',5)};/* ชุด Kenney เดิม (เสียงจริง) plate ใช้เป็นเสียงเกราะโลหะกระทบกันเวลาเดิน ที่เหลือเก็บสำรอง */
 const MSIZE={rab:[1.5,.12],fox:[1.3,.14],snake:[1.15,.08],boar:[.85,.3],pboar:[.7,.42],bsnake:[.85,.22],wolf:[1,.22],bear:[.75,.4],king:[.8,.42],leo:[.95,.28],ape:[.8,.4],phx:[1.2,.1],lion:[.72,.5]};Object.keys(GV).forEach(k=>{MSIZE[k]=MSIZE[GV[k].b].slice()});window.__MSIZE=MSIZE;/* [ความเร็วเล่นเสียงเท้า, ความดังเสียงเท้า] */
 const MSTEP={};window.__MSTEP=MSTEP;Object.keys(GV).forEach(k=>{if(GV[k].b==='lion'&&/บอส/.test(GV[k].n||''))MSTEP[k]='gstep'});['lion','ndrag','ddrag','nlm58','nlb58','nlb59','sr6cm','sr2bb','sr2cb','sr4cb','sr1cb','bkb3','sr5bb','sr6bb','sr5cb'].forEach(k=>{MSTEP[k]='gstep'});['sr3cm','sr4bm','sr6am','sr4bb'].forEach(k=>{MSTEP[k]='golemstep'});/* รอบ 95: เสียงเท้าเฉพาะตัว gstep ฝีเท้าอสูรยักษ์ (บอสราชสีห์ มังกร จอมมาร ราชากระดูก) golemstep หุ่นศิลาเดิน อสูรนอกรายการใช้เสียงเท้าตามพื้นเหมือนเดิม */
 const HARDMON=/^(ape|bear|king|lion|ape2|bear2|king2|lion2|nking|ndrag|dbear|ddrag)$/;/* วานรแขนเหล็ก หมีศิลา ราชาหมาป่า ราชสีห์ ผิวแข็ง ฟันโดนแล้วเสียงคมดาบปะทะ */
 const RSL={};Object.keys(KN.url).concat(Object.keys((window.__Q9X&&window.__Q9X.alp)||{})).forEach(n=>{const m=/^r_(.+)_\d+$/.exec(n);if(m&&n!=='r_quill_4')(RSL[m[1]]=RSL[m[1]]||[]).push(n)});
 const rs=k=>RSL[k]||[];
 try{const M=window.__SFXX189&&window.__SFXX189.man;if(M&&M.cur){window.__Q9X.curR=window.__Q9CUR(RSL);
   Object.keys(FT).forEach(k=>{const A=FT[k];if(!Array.isArray(A)||!A.length)return;if(FT204[k]&&A.length===FT204[k].length&&A.every((x,i)=>x===FT204[k][i]))return;/* รอบ 204: ชุดก้าวเต็มอยู่ครบแล้ว ไม่เปลี่ยนเป็นชุดเศษของรอบ 189 */const m=/^r_(.+)_\d+$/.exec(A[0]);if(!m||!M.cur[m[1]])return;const keep=M.cur[m[1]].filter(x=>KN.url[x]);if(!keep.length)return;A.forEach(x=>{if(keep.indexOf(x)<0)(window.__Q9OFF=window.__Q9OFF||{})[x]=1});A.length=0;keep.forEach(x=>A.push(x))})}
  window.__Q9MV=M&&M.mv||{};
  /* เล่นเสียงประจำของไอเทม: เสียงยังถอดรหัสไม่เสร็จ รอแล้วเล่น ไม่เอาเสียงอื่นมาแทน */
  window.__Q9PLAY=(set,g,tr)=>{try{const L9=rs(set);if(!L9.length)return false;if(!L9.some(n=>KN.buf[n])){knWant(L9,1);if((tr|0)<8)setTimeout(()=>{try{window.__Q9PLAY(set,g,(tr|0)+1)}catch(e){}},90);return true}return knSp(L9,g,{pan:0,lp:0},1,0,{pri:1,bus:'ui'})}catch(e){return false}};
  window.__Q9WANT=set=>{try{const L9=rs(set);if(L9.length&&!L9.some(n=>KN.buf[n]))knWant(L9.slice(0,1))}catch(e){}}}catch(e){try{window.__Q9X.err++}catch(x){}}
 const VM={live:new Set(),drop:0,peak:0,ch:{},n:0,amb:0,evict:0};
 const vmCount=c=>{const t=c.currentTime;let n=0,a=0;VM.live.forEach(r=>{if(r.end<t-.05){VM.live.delete(r);return}n++;if(r.amb)a++});VM.n=n;VM.amb=a;return n};
 const LASTN={};
 /* รอบที่ 13: ช่องเสียงเต็ม (เสียงผู้เล่นอื่นที่มี val เล่นได้ถึง 30 ช่อง) เสียงใหม่ของผู้เล่นอื่นที่สำคัญกว่าแย่งช่องจากเสียงผู้เล่นอื่นที่เบากว่าอย่างน้อย 30% ได้ (หรี่ 6 มิลลิวินาทีแล้วตัด ไม่มีเสียงแตก) ไม่แตะเสียงของเจ้า อสูร หรือบรรยากาศ */
 const vmEvict=(c,val)=>{let b=null;VM.live.forEach(r=>{if(r.val>0&&r.val<val*.7&&(!b||r.val<b.val))b=r});if(!b)return false;
  const t=c.currentTime;try{b.g.gain.cancelScheduledValues(t);b.g.gain.setTargetAtTime(0,t,.006);b.s.stop(t+.04)}catch(e){}
  VM.live.delete(b);VM.n=Math.max(0,VM.n-1);VM.evict++;return true};
 const knSp=(names,g,sp,rate,delay,o)=>{const c=waCtx();o=o||{};if(!c||!(g>.01)||!names||!names.length)return false;
  const L=names.filter(n=>KN.buf[n]);if(!L.length){knWant(names,1);return false}if(L.length<names.length&&EXT188.n&&Math.random()<.6)ext188Want(names);
  vmCount(c);if(o.cat==='amb'&&VM.amb>=2){VM.drop++;return false}if(VM.n>=(o.val>0?30:26)||(VM.n>=18&&!o.pri)){if(!(o.val>0&&vmEvict(c,o.val))){VM.drop++;return false}}/* เสียงสำคัญ (pri) เล่นได้ถึง 26 เสียง เสียงการกระทำของผู้เล่นอื่น (val) ได้ถึง 30 เสียง เกินนั้นแย่งช่องจากเสียงผู้เล่นอื่นที่เบากว่า ไม่มีให้แย่งจึงไม่เล่นเพิ่ม */
  let n=L[Math.floor(Math.random()*L.length)];const key=names[0];if(L.length>1&&LASTN[key]===n)n=L[(L.indexOf(n)+1)%L.length];LASTN[key]=n;KN.use[n]=Date.now();
  const r=o.rt>0?o.rt:1,T=c.currentTime+Math.max(0,delay||0)/* รอบที่ 5: เล่นที่ความเร็วจริงเสมอ ไม่ดัด pitch */,s=c.createBufferSource(),gg=c.createGain();s.buffer=KN.buf[n];s.playbackRate.value=r;gg.gain.value=Math.min(1.2,g);
  if(o.ch){const p=VM.ch[o.ch];if(p&&p.end>c.currentTime){try{const at=Math.max(c.currentTime,T-.015);p.g.gain.setTargetAtTime(0,at,.02);p.s.stop(at+.1)}catch(e){}}}
  const bn=o.bus||(o.cat==='amb'?'amb':'skill');spNode(c,s,gg,{pan:(sp&&sp.pan)||0,lp:(sp&&sp.lp)||0},bn);
  const rec={s,g:gg,end:T+(KN.buf[n].duration-(KN.off[n]||0))/r,amb:o.cat==='amb',bus:bn,grp:MAPC.g,val:o.val>0?o.val:0};
  try{s.start(T,KN.off[n]||0)}catch(e){SPA.err++;return false}
  VM.live.add(rec);if(o.ch)VM.ch[o.ch]=rec;VM.peak=Math.max(VM.peak,VM.live.size);return true};
 /* ===== เสียงทัณฑ์สายฟ้า (รอบที่ 7) =====
    ฟ้าคำรามครืนๆ คล้ายฟ้าก่อนฝนจะตก ได้ยินเฉพาะผู้ที่อยู่ในรัศมีทัณฑ์ (รัศมีเดียวกับระยะสายฟ้าโจมตีและรัศมีฟ้ามืด) ยิ่งใกล้จุดกลางยิ่งดังขึ้น
    แต่ทั่วรัศมีไม่เบากว่า 55 เปอร์เซ็นต์ของจุดกลาง จึงดังสะท้านไปไกลถึงขอบรัศมี (ฟ้าร้องเป็นเสียงจริง r_thunder สองชั้นซ้อนกัน ชั้นที่สองก้องไกลและทุ้มกว่า)
    ช่วงเตรียมตัว 5 นาที: ลมหวีดและเสียงฝนจะตกค่อยๆ ดังขึ้น ฟ้าร้องเริ่มห่างราว 45 วินาที ถี่ขึ้นเรื่อยๆ จนเหลือราว 8 วินาทีตอนใกล้เริ่ม
    ช่วงรวมพลังและฟาด: ฟ้าร้องทุก 5 ถึง 7 วินาที ลมแรงสุด ตอนฟาดมี 3 ชั้น (แสบแหลม กระแทกหนัก ฟ้าร้องก้องตามหลัง) ได้ยินทั่วรัศมี
    ใช้ได้ทั้งทัณฑ์ของตัวเองและของคนอื่นที่ได้รับแจ้งจากเครือข่าย (HOOK.tribSnd รับรายการจาก tribList ทุกครึ่งวินาที) */
 const TSN=['r_thunder_3','r_old_thunder_1','r_old_thunder_2','r_tstrike_1','r_tstrike_2','r_tstrike_3','r_throll_1','r_throll_2','r_thunder_1','r_thunder_2','r_shockbolt_1','r_shockbolt_2','r_shockbolt_3','r_thud_b_1','r_thud_b_2','r_crackle_1','r_crackle_2','r_iceshat_1','r_iceshat_2','r_iceshat_3','r_lp_windopen_1','r_lp_rain_1'];
 const TS={st:{},err:0,lastWant:0,n:0};
 const trK=(d,r)=>1-.45*Math.min(1,Math.max(0,d)/Math.max(1,r));/* ความดังตามระยะ จุดกลาง 1.0 ขอบรัศมี 0.55 */
 const trRoom=m=>{try{const c=waCtx();return !!c&&vmCount(c)<=m}catch(e){return false}};/* ชั้นเสียงเสริมเล่นเฉพาะตอนช่องเสียงยังว่าง (ระบบจำกัดไว้ราว 28 เสียง) */
 HOOK.tribSnd=list=>{try{
  const now=Date.now(),seen={};let near=false,bk=0,pan=0,lp=0,rk=0;
  (list||[]).forEach(v=>{const id=v.uid||'me',d=Math.hypot(S.x-v.x,S.y-v.y);if(!(v.r>0))return;
   if(d<=v.r+40&&now-TS.lastWant>4000){TS.lastWant=now;try{knWant(TSN)}catch(e){}}
   if(d>v.r)return;
   near=true;seen[id]=1;
   const st=TS.st[id]=TS.st[id]||{next:now+1200+Math.random()*2500};
   const prog=v.ph==='prep'?Math.max(0,Math.min(1,(now-v.t0)/Math.max(1,v.tp-v.t0))):1,k=trK(d,v.r),sp=spOf(v.x,v.y,v.r+12)||{pan:0,lp:0};
   const wb=k*(.12+.55*prog);if(wb>bk){bk=wb;pan=sp.pan*.5;lp=sp.lp}
   const rb=k*(v.ph==='prep'?.4*Math.max(0,(prog-.5)/.5):.4);if(rb>rk)rk=rb;
   if(now>=st.next){
    const gap=v.ph==='prep'?(45000-37000*prog):(v.ph==='charge'?5500:7000);st.next=now+gap*(.7+Math.random()*.6);
    knSp(rs('thunder'),Math.min(1.2,(.75+.35*prog)*k*1.15),{pan:sp.pan*.7,lp:d/v.r>.65?2600:0},1,0,{pri:1});
    if((prog>.55||v.ph!=='prep')&&trRoom(12))knSp(rs('thunder'),Math.min(1.1,.6*k),{pan:-sp.pan*.5,lp:1800},1,.7+Math.random()*.8,{pri:1});TS.n++}});
  if(near&&ambOn){bedSet('trib','r_lp_windopen_1',Math.min(.9,bk*1.2),pan,lp,1,1.2);bedSet('tribrain','r_lp_rain_1',Math.min(.8,rk),0,0,1,1.5)}
  else{bedSet('trib',null,0,0,0,1,1.5);bedSet('tribrain',null,0,0,0,1,1.5)}
  Object.keys(TS.st).forEach(id=>{if(!seen[id])delete TS.st[id]})}catch(e){TS.err++}};
 /* สายฟ้าฟาด (ทัณฑ์ของใครก็ตาม): แสบแหลม + กระแทกหนัก + ฟ้าร้องก้องตามหลัง ได้ยินทั่วรัศมี r */
 HOOK.tribBolt=(x,y,f,own,r)=>{try{r=r>0?r:60;const d=Math.hypot(S.x-x,S.y-y);if(d>r+10)return;
  const k=trK(d,r),sp=spOf(x,y,r+12)||{pan:0,lp:0},big=f>=.3;
  knSp(rs('tstrike'),Math.min(1.2,1.15*k),{pan:sp.pan,lp:0},1,0,{pri:1});/* รอบ 97: ทัณฑ์สวรรค์ใช้เสียงฟ้าผ่าแรงชุดใหม่ */
  knSp(['r_thud_b_1','r_thud_b_2'],Math.min(1.2,1.1*k),{pan:sp.pan*.5,lp:0},1,.03,{pri:1});
  knSp(rs('thunder'),Math.min(1.2,1.2*k),{pan:sp.pan*.6,lp:d/r>.6?3500:0},1,.25+Math.min(.5,d/(r*3)),{pri:1});
  if(big&&trRoom(14))knSp(rs('thunder'),Math.min(1.1,1*k),{pan:sp.pan,lp:2500},1,.9,{pri:1});
  knSp(rs('crackle'),Math.min(1.2,1*k),{pan:sp.pan,lp:0},1,.06,{pri:1});knSp(rs('shockbolt'),Math.min(1.2,.95*k),{pan:sp.pan*.7,lp:0},1,.16,{pri:1});knSp(rs('crackle'),Math.min(1.1,.8*k),{pan:-sp.pan*.5,lp:0},1,.42,{pri:1});/* รอบ 99: กระแสไฟฟ้าช็อตแตกเปรี๊ยะตามหลังฟ้าผ่า */
  if(trRoom(18))knSp(rs('old_thunder'),Math.min(1.1,.9*k),{pan:sp.pan*.4,lp:d/r>.6?3000:0},1,1.1,{pri:1});/* รอบ 99: ฟ้าผ่าเปรี้ยงแล้วฟ้าคำรามก้องยาวต่ออีก 4 วินาทีกว่า */TS.n++}catch(e){TS.err++}};
 /* รอบ 99: ก่อนฟ้าผ่า 3 วินาที (จังหวะเดียวกับคำเตือน) ฟ้าคำรามครืนยาวไล่ดังขึ้นจนถึงตอนผ่า มีไฟฟ้าแตกเปรี๊ยะถี่ขึ้นก่อนฟาด ได้ยินทั่วรัศมีทัณฑ์ */
 CHK.push(()=>{const o=[];if(typeof HOOK.tribPre!=='function')o.push('ทัณฑ์สายฟ้า: เสียงฟ้าคำรามก่อนผ่าหาย');['r_thunder_3','r_old_thunder_1','r_tstrike_1','r_crackle_1','r_shockbolt_1'].forEach(n=>{if(KN.pack&&!KN.url[n])o.push('ทัณฑ์สายฟ้า: ไม่มีเสียง '+n)});return o});
 HOOK.tribPre=(x,y,r)=>{try{r=r>0?r:60;const d=Math.hypot(S.x-x,S.y-y);if(d>r+10)return;const k=trK(d,r),sp=spOf(x,y,r+12)||{pan:0,lp:0},lp=d/r>.65?2600:0;
  knSp(['r_thunder_3'],Math.min(1.2,1.1*k),{pan:sp.pan*.6,lp},1,0,{pri:1});knSp(rs('old_thunder'),Math.min(1.2,1*k),{pan:-sp.pan*.4,lp},1,.15,{pri:1});
  if(trRoom(16))knSp(rs('throll'),Math.min(1.1,.85*k),{pan:sp.pan*.3,lp},1,1.1,{pri:1});
  [[1.5,.45],[2.1,.6],[2.6,.8]].forEach(a=>knSp(rs('crackle'),Math.min(1.1,a[1]*k),{pan:(Math.random()-.5)*.8,lp:0},1,a[0],{pri:1}));TS.pre=(TS.pre|0)+1}catch(e){TS.err++}};
 /* สู้สายฟ้า: วิชาโจมตีปะทะสายฟ้า */
 HOOK.tribClash=(x,y)=>{try{knSp(rs('shockbolt'),.9,{pan:0,lp:0},1,0,{pri:1});knSp(rs('crackle'),.8,{pan:0,lp:0},1,.05,{pri:1})}catch(e){TS.err++}};
 /* ศาสตราหรือเกราะแตกสลาย */
 HOOK.tribBreak=()=>{try{knSp(rs('iceshat'),1.1,{pan:0,lp:0},1,0,{pri:1});knSp(rs('thud_b'),.8,{pan:0,lp:0},1,.12,{pri:1})}catch(e){TS.err++}};
 window.__TRSND=TS;
 /* ผู้เล่นอื่นได้ยินการกระทำของเจ้า (ส่งรหัสการกระทำไปกับตำแหน่งออนไลน์ ส่วน MP) */
 const mpAct=c=>{try{if(HOOK.mpAct)HOOK.mpAct(c)}catch(e){}};
 const VXF=()=>{try{return !!(S&&S.sex==='f')}catch(e){return false}};window.__VXF142=VXF;/* รอบ 142: ตัวละครเพศหญิง ใช้เสียงร้องผู้หญิง (ร้องเจ็บ fhurt / ตาย fdie ร้องตอนตายผู้หญิง r_fdie_1 แล้วร่างล้ม) */
 /* ===== เสียงจริงหลายจังหวะต่อกัน (SEQ) สำหรับเหตุการณ์ที่เสียงเดียวสั้นเกินหรือไม่ครบเรื่อง =====
    [ชุดเสียง, ความดัง, เวลาเริ่ม (วินาที)] เช่น เปิดกระเป๋า = ปลดหัวเข็มขัดถุงหนัง แล้วเปิดฝาถุง (ผ้าและหนังขยับ) แล้วล้วงหาของ ยาวราว 1 วินาที
    ถ้าเสียงจังหวะแรกยังถอดรหัสไม่เสร็จ ใช้เสียงเดียวของหน้าที่นั้นแทน (play) จึงไม่เงียบ */
 const SEQ={bagopen:[['r_lnbo_1',.85,0]],bagclose:[['r_lnbc_1',.85,0]],/* รอบ 222: เสียงที่ผู้บงการเลือกเอง (เดิม r_bagop_2 r_bagcl_1 ยังอยู่ในคลัง) */
  potion:[['r_lnpl_1',.85,0]],/* รอบ 222: เสียงกินโอสถที่ผู้บงการเลือกเอง ส่วนที่ 8 เปลี่ยนจากเสียงดื่มกระป๋องเป็นเสียงยาเม็ดตามประเภท (เดิมสามจังหวะ cork drink recharge และ r_lnpo_1 ไฟล์ยังอยู่ในคลัง) */eat:[['r_lnea_1',.85,0]],sip:[['r_lndw_1',.85,0]],brew:[['r_lnbw_1',.8,0]],rod:[['r_lnrc_1',.8,0]],tankput:[['r_lnft_1',.8,0]],/* รอบ 222 ส่วนที่ 8: เสียงกิน ดื่ม (เดิมจิบน้ำแล้วถอนใจ) ปรุงโอสถสำเร็จ (เดิมรินน้ำ หม้อกระทบ เสียงโอสถ) ทิ้งเบ็ด (เดิมเหวี่ยงสายแล้วตกน้ำ) ใส่ปลาลงตู้ (เดิมรินน้ำแล้วน้ำกระเพื่อม) ผู้บงการเลือกเองเสียงเดียว ไฟล์เดิมยังอยู่ในคลัง */revive:[['r_lnrv_1',.85,0]],revivef:[['r_lnrf_1',.85,0]],/* รอบ 222 ส่วนที่ 8: ฟื้นที่ลานเกิด เสียงหายใจเฮือกตามเพศตัวละครที่ผู้บงการเลือกเอง (เดิมทำนองระฆังกับขลุ่ยเซียว) */unwear:[['r_lnrj_1',.85,0]],/* รอบ 222 ส่วนที่ 8: ถอดเกราะ เสื้อผ้า และเครื่องประดับ แยกจากถอดอาวุธ (เดิมใช้เสียงถอดหมวกร่วมกัน) */soulset:[['MetalLatch',.85,0]],/* รอบ 222 ส่วนที่ 8: ฝังวิญญาณแยกจากติดตั้งวิชา ใช้เสียงกลอนโลหะลงช่องที่ออกแบบไว้รอบ 192 */
  teleport:[['r_lntp_1',.8,0]],/* รอบ 222: เสียงเคลื่อนย้ายที่ผู้บงการเลือกเอง (เดิม tp_out แล้ว tp_in ยังอยู่ในคลัง) */tpin:[['tp_in',.6,0]],tpout:[['tp_out',.6,0]],fishget:[['r_lnfg_1',.8,0]]/* รอบ 222: เสียงได้ปลาที่ผู้บงการเลือกเอง (เดิมรอบ 188 น้ำกระเซ็น ปลาดิ้น หยิบเข้ากระเป๋า ไฟล์ยังอยู่ในคลัง) */,craft:[['r_lncf_1',.8,0]],/* รอบ 222: เสียงสร้างของสำเร็จที่ผู้บงการเลือกเอง (เดิมตีทั่งสามครั้ง ยังอยู่ในคลัง) */
  die:[['r_hum_die_2',1.2,0],['r_hum_die_1',1,.06],['r_hum_die_3',1.2,.95],['r_hum_die_2',.8,1.75],['r_thud_b_1',1.2,2.45],['r_thud_b_2',1,2.55]],fdie:[['r_fhurt_1',1.2,0],['r_fdie_1',1.2,.35],['r_fhurt_1',.7,1.85],['r_thud_b_1',1.2,2.45],['r_thud_b_2',1,2.55]]/* รอบ 188 (ผู้บงการสั่ง): เสียงผู้หญิงตายใหม่ กรีดร้องจริงยาว 1.3 วินาที ร้องครั้งเดียวไม่ซ้อนตัวเอง แล้วครางเบาลง ร่างล้ม *//* รอบ 162 (ผู้บงการสั่ง): เสียงร้องตอนตายดังสุดและยาว ร้องเจ็บปวดซ้อนสองชั้น ร้องต่ออีกสองครั้งเสียงค่อยจางลง แล้วร่างล้มกระแทกพื้นหนักสองชั้น ยาวราว 4 วินาที เป็นเสียงบันทึกจริงทั้งหมด ไม่ดัดเสียง */,capdone:[['quill',.5,0],['coins',.7,.5],['questdone',.7,.95]],capinn:[['knock',.5,0],['door',.6,.6],['eat',.6,1.2],['cutlery',.45,1.5],['drink',.55,2],['wake',.5,3]],captea:[['pourw',.7,.4],['clink',.5,2.4],['sipw',.6,2.8]],caplib:[['bookopen',.7,0],['pageturn',.6,.8],['pageturn',.5,1.5],['quill',.4,2.1]],capshop:[['packopen',.55,.35],['coins',.6,.8],['tradedone',.5,1.2]],cappoi:[['pickup',.5,0],['tick',.3,.35]],caparena:[['gong',.6,0],['unsheathe',.7,.9],['sw_sword',.7,1.4],['hit_clash',.75,1.65],['sw_sword',.7,2],['hit_clash',.75,2.25]],capwin:[['fanfare',.55,0],['ring',.5,.3],['coins',.6,.45],['questdone',.6,.9]],caplose:[['discard',.55,0],['tap',.4,.5]]};
 const seqPlay=(name,g)=>{const L=SEQ[name];if(!L||!waCtx())return false;const gg=g==null?1:g;let ok=false;
  for(let i=0;i<L.length;i++){const a=L[i],E=knExp(a[0]);if(!E.length)continue;const r=knSp(E,a[1]*gg,{pan:0,lp:0},1,a[2],{ch:i?null:'seq_'+name,pri:1,bus:'ui'});if(!i&&!r){L.forEach(b=>knWant(b[0],1));const T9=seqPlay.t9||(seqPlay.t9={});if((T9[name]|0)<8){T9[name]=(T9[name]|0)+1;setTimeout(()=>{try{seqPlay(name,g)}catch(e){}},120)}else T9[name]=0;return true}ok=ok||r}/* รอบ 189: เสียงยังไม่พร้อม รอแล้วเล่นเสียงเดิมของการกระทำนี้ ไม่เปลี่ยนเป็นเสียงอื่น */
  if(ok){SPA.seq=(SPA.seq||0)+1;try{if(seqPlay.t9)seqPlay.t9[name]=0}catch(e){}}return ok};
 HOOK.landFx=()=>{mpAct('land');landPlay()};/* แกนกลางเรียกตอนพลังเหาะหมดแล้วลงพื้นเอง */
 /* ลงจากกระบี่ถึงพื้น: เท้า 2 ข้างแตะพื้นจริงตามพื้นตรงนั้น (ลงในน้ำมีน้ำกระเซ็น) */
 const landPlay=()=>{try{const sf=surfOf(),P=FSURF[sf]||FSURF.v,set=FT[P.set]||FT.dirt;FOOT.surf=sf;surfNote(sf);let ok=knSp(set,.8,{pan:-.18,lp:0},P.pr||1,0,{pri:1,bus:'foot'});knSp(set,.62,{pan:.18,lp:0},P.pr||1,.1,{pri:1,bus:'foot'});
   if(sf==='water')knSp(FT.splash,.5,{pan:0,lp:0},1,.03,{pri:1,bus:'foot'});if(!ok)knWant(set,1);return ok}catch(e){return false}};
 /* ===== เสียงอสูรครบทุกแบบ ===== */
 const MVOX={rab:{call:'rat_call',atk:'rat_atk',hurt:'rat_hurt',die:'rat_die',br:'herbeat',r:.9,g:.5},
  fox:{call:'dogbark',atk:'wolf_atk',hurt:'wolf_hurt',die:'wolf_die',br:'beastbr',r:1.32,g:.55},
  boar:{call:'boar_call',atk:'boar_atk',hurt:'boar_hurt',die:'boar_die',br:'pigdrink',r:1,g:.75},pboar:{call:'boar_call',atk:'boar_atk',hurt:'boar_hurt',die:'boar_die',br:'pigdrink',r:.78,g:1},
  snake:{call:'snake_call',atk:'snake_atk',hurt:'snake_hurt',die:'snake_die',br:'hiss',r:1.05,g:.6},bsnake:{call:'croc_call',atk:'snake_atk',hurt:'croc_hurt',die:'snake_die',br:'hiss',r:.8,g:1},
  wolf:{call:'wolf_call',atk:'wolf_atk',hurt:'wolf_hurt',die:'wolf_die',br:'beastbr',r:1,g:.8},king:{call:'wolfking_call',atk:'wolf_atk',hurt:'wolf_hurt',die:'wolf_die',br:'beastbr',r:.8,g:1},
  bear:{call:'bear_call',atk:'bear_atk',hurt:'bear_hurt',die:'bear_die',br:'grunt',r:1,g:.9},leo:{call:'bigcat_call',atk:'cat_atk',hurt:'cat_hurt',die:'cat_die',br:'beastbr',r:.7,g:.85},
  ape:{call:'troll_call',atk:'troll_atk',hurt:'troll_hurt',die:'troll_die',br:'beastbr',r:.86,g:.85},phx:{call:'gull',atk:'wingbeat',hurt:'crow',die:'gull',br:'smallwings',r:.76,g:.8},
  lion:{call:'lion_call',atk:'lion_atk',hurt:'drag_hurt',die:'drag_die',br:'drg_br',r:.92,g:1}};Object.keys(GV).forEach(k=>{const v=MVOX[GV[k].b];MVOX[k]=Object.assign({},v,{r:Math.round(v.r*GV[k].rate*100)/100})});/* รอบ 95: เสียงเฉพาะตระกูลอสูรที่เดิมยืมเสียงสัตว์อื่น zom ซากศพและกระดูก / dem ภูตมาร / demb จอมมาร / drg มังกร / golem หุ่นศิลา / blood อสูรโลหิต (เสียงดูดเลือด) nx = ไม่ซ้อนเสียงประสมของดินแดนใจกลาง */const MVFAM={zom:{call:'zom_call',atk:'zom_atk',hurt:'zom_hurt',die:'zom_die',br:'zom_br'},dem:{call:'dem_call',atk:'dem_atk',hurt:'dem_hurt',die:'dem_die',br:'dem_br'},demb:{call:'demb_call',atk:'dem_atk',hurt:'dem_hurt',die:'dem_die',br:'dem_br'},drg:{call:'drg_call',atk:'drg_atk',hurt:'drag_hurt',die:'drag_die',br:'drg_br'},golem:{call:'giant_call',atk:'imp_earth',hurt:'hit_crush',die:'imp_earth2',br:'golemstep'},blood:{br:'blooddrink'}},MVFK={zom:['bwolf3','bkb3','sr5am','sr5bb','sr6bb','sr5cb'],dem:['sr2am','sr2cm'],demb:['sr2bb','sr2cb','sr4cb','sr1cb'],drg:['ndrag','ddrag','nlm58','nlb58','nlb59','sr6cm'],golem:['sr3cm','sr4bm','sr6am','sr4bb'],blood:['sr1am','sr1bm','sr1cm','sr1bb']};Object.keys(MVFK).forEach(f=>MVFK[f].forEach(k=>{if(MVOX[k])Object.assign(MVOX[k],MVFAM[f],{nx:1})}));window.__MVOX=MVOX;
 window.__KNPOS=(n9,g9,x9,y9,R9)=>{try{const p9=spOf(x9,y9,R9||14);if(!p9)return false;return !!knSp(rs(n9),g9*p9.g,p9,1,0,{bus:'sfx'})}catch(e){return false}};const MVT=['call','atk','hurt','die','br'],MVTH={call:'ร้องประจำตัว',atk:'จู่โจม',hurt:'ร้องเจ็บ',die:'ร้องตอนตาย',br:'หายใจ'};
 const MID=new WeakMap();let midN=0;const mid=m=>{let i=MID.get(m);if(!i){i=++midN;MID.set(m,i)}return i};
 const mvWant=k=>{const v=MVOX[k];if(v)MVT.forEach(t=>{if(v[t])knWant(rs(v[t]))});{const q9=window.__Q9MV&&window.__Q9MV[k];if(q9)MVT.forEach(t=>{if(q9[t])knWant(rs(q9[t]))})}/* รอบ 190: เตรียมเสียงประจำอสูรชนิดนี้ไว้ก่อนด้วย เดิมเตรียมแค่ชุดเดิม เสียงประจำครั้งแรกจึงเงียบ */if(MSTEP[k])knWant(rs(MSTEP[k]));if(MSTEP[k]||/บอส/.test((MD[k]&&MD[k].n)||''))knWant(rs('bossclang'))};
 const DG={t:0,n:0};/* ฆ่าหลายตัวพร้อมกัน (วิชากลุ่ม) เสียงร้องตายพร้อมกันไม่เกิน 2 ตัว ตัวอื่นเหลือเสียงร่างล้มเบาๆ */
 const mvPlay=(m,t,p,delay)=>{try{const v=MVOX[m.k];if(!v||!p||!v[t])return false;const q9=window.__Q9MV&&window.__Q9MV[m.k];let s9=v[t];if(q9&&q9[t]){const L9=rs(q9[t]);if(L9.length){if(L9.some(n=>KN.buf[n]))s9=q9[t];else{knWant(L9,1);SPA.q9fb=(SPA.q9fb|0)+1}}}/* รอบ 189: เสียงประจำอสูรชนิดนี้ รอบ 190: ถ้ายังถอดรหัสไม่เสร็จ ใช้เสียงเดิมของอสูรไปก่อน ไม่เงียบ */const now=Date.now();
   if(t!=='die'&&now<(m.vt||0))return false;
   if(t==='die'){if(now-DG.t>400){DG.t=now;DG.n=0}if(++DG.n>2)return false}
   const big9=t!=='br'&&!!(MSTEP[m.k]||/บอส/.test((MD[m.k]&&MD[m.k].n)||'')),g=Math.min(1.4,v.g*(big9?Math.max(p.g,.65)*1.5:p.g))*medCur*(t==='br'?.42:t==='call'?1:.9);if(g<.02)return false;/* รอบ 98: บอสและอสูรตัวใหญ่ คำราม ร้องเจ็บ จู่โจม ร้องตาย ดังสนั่น แม้อยู่ไกลในระยะได้ยินก็ยังดัง */
   const ok=knSp(rs(s9),g,p,1,delay||0,{ch:'mv'+mid(m),pri:t==='die'||t==='hurt',bus:'mon',rt:v.nl?v.r:0});if(ok&&v.nl&&v.mx&&v.mx[t])knSp(rs(v.mx[t]),g*(v.mg||.45),p,1,(delay||0)+.02,{bus:'mon',rt:v.mr});
   if(ok){m.vt=now+(delay||0)*1000+(t==='call'?1800:t==='br'?900:650);SPA.mon++}return ok}catch(e){SPA.err++;return false}};
 /* ===== วิชา: รวมพลัง ปล่อยพลัง โดนเป้า แยกตามธาตุและชนิดวิชา ===== */
 const SK_CHG=.13;
 const SKC=(id,k)=>{const s=String(id||'');k=k||{};
  if(k.heal)return{el:'heal',ch:null,rel:'cast_heal',imp:'imp_heal'};
  if(k.buff)return{el:'buff',ch:null,rel:'ward',imp:'buff'};
  if(/fire|flame|pyre|blaze/.test(s))return{el:'fire',ch:'cast_fire',rel:'fireball',imp:k.aoe?'imp_fire2':'imp_fire'};
  if(/thunder|thpalm|light/.test(s))return{el:'air',ch:'throll',rel:'shockbolt',imp:'imp_air',th:/thunderfall/.test(s)};/* รอบ 97: รวมพลังสายฟ้าเป็นเสียงฟ้าคำรามก่อนผ่า ไม่ใช้เสียงไฟฟ้าแตกเปรี๊ยะ */
  if(/ice|frost|snow|mist|water/.test(s))return{el:'water',ch:'cast_water',rel:'waterbolt',imp:'imp_water'};
  if(/rock|earth|stone/.test(s))return{el:'earth',ch:'cast_earth',rel:'stoneshot',imp:k.aoe?'imp_earth2':'imp_earth'};
  if(/wind/.test(s))return{el:'air',ch:'cast_air',rel:'cast_air2',imp:'imp_air'};
  if(/sw|sword/.test(s))return{el:'sword',ch:null,rel:'sw_sword',imp:/thrust/.test(s)?'hit_pierce':'hit_slash'};
  if(/fist|palm|vajra|diamond|iron|trap/.test(s))return{el:'fist',ch:null,rel:'sw_punch',imp:(k.m||1)>=2?'hit_crush':'hit_punch'};
  if((k.rng||0)>2)return{el:'qi',ch:null,rel:'qibolt',imp:'hit_pierce'};
  return{el:'fist',ch:null,rel:'sw_punch',imp:'hit_punch'}};
 const skWant=(id,k)=>{const C=SKC(id,k);[C.ch,C.rel,C.imp].forEach(x=>{if(x)knWant(rs(x))});if(C.th)knWant(rs('thunder'))};
 /* รอบ 99: ตั้งแต่ขั้นหลอมความว่างเปล่า (S.step 50 ขึ้นไป) เสียงต่อสู้ของเจ้าดังสนั่น เสียงปล่อยวิชา เสียงกระทบร่าง และเสียงโดนตี ดังขึ้น 1.3 เท่า ขั้นละ 0.022 เพิ่มจนถึง 1.5 เท่า ต่ำกว่านั้นเท่าเดิม */
 const MGT=()=>{const s9=Math.floor(+S.step)||0;return s9>=50?Math.min(1.5,1.3+(s9-50)*.022):1};
 const skPlay3=(id,k,tp,au)=>{const c=waCtx();if(!c)return false;const C=SKC(id,k),gg=(au?.45:1)*MGT();
  if(C.ch)knSp(rs(C.ch),.5*gg,{pan:0,lp:0},1,0,{ch:'skc',pri:1});/* จังหวะที่ 1 รวมพลังตามธาตุ */
  const rd=C.ch?SK_CHG:0,ok=knSp(rs(C.rel),.85*gg,{pan:tp?tp.pan*.6:0,lp:0},1,rd,{ch:'skr',pri:1});/* จังหวะที่ 2 ปล่อยพลัง ไปทางเป้า */
  if(C.th)knSp(rs('thunder'),.5*gg,{pan:tp?tp.pan:0,lp:0},1,rd+.12,{pri:1});
  if(k.heal||k.buff)knSp(rs(C.imp),.45*gg,{pan:0,lp:0},1,.28,{pri:1});/* วิชารักษาและเกราะปราณ: เสียงพลังห่อหุ้มตัวตามมา */
  if(ok)SPA.chg++;try{if(HOOK.mpAct)HOOK.mpAct('k'+C.el)}catch(e){}return ok};
 posCue=function(kind,x,y,o){try{o=o||{};const now=Date.now();
  if(kind==='hit'||kind==='cast'){const p=spOf(x,y,60)||{d:0,g:1,pan:0,lp:0},m=o.mon,C=SKC(o.id,SK[o.id]),dl=o.dl!=null?o.dl:SK_CHG+(kind==='cast'?Math.min(.45,.05+.035*p.d):.07),heavy=(o.m||((SK[o.id]||{}).m)||1)>=2.5;/* จังหวะที่ 3 โดนเป้า */
   let L=rs(C.imp);if(HARDMON.test(o.k||'')&&/^hit_(slash|punch|crush|pierce)$/.test(C.imp))L=rs('hit_clash');
   const big99=!!(MSTEP[o.k||'']||/บอส/.test((MD[o.k]&&MD[o.k].n)||'')),mg99=MGT();
   if(!o.noImp&&knSp(L,(heavy?.95:.8)*mg99*(big99?Math.max(.9,p.g)*1.3:Math.max(.35,p.g)),p,1,dl,{pri:1,bus:'skill'}))SPA.imp++;
   const fist99=C.el==='fist';if(!o.noImp&&fist99){knSp(IMP.heavy,Math.min(1.2,(heavy?1.1:1)*mg99*Math.max(.55,p.g)),p,1,dl,{pri:1,bus:'skill'});knSp(rs('thud_b'),Math.min(1.2,(heavy?.95:.8)*mg99*Math.max(.5,p.g)),p,1,dl+.02,{pri:1,bus:'skill'})}/* รอบ 99: หมัดกระแทกหนักแน่นดังสนั่น เสียงกระแทกร่างหนัก (Kenney impactSoft_heavy เสียงจริงที่ดังที่สุดในชุด) ซ้อนเสียงกระแทกทุ้มก้อง (thud_b) ทุกขั้น ขั้นหลอมความว่างเปล่าขึ้นไปดังขึ้นอีกตาม MGT */
   if(!o.noImp&&!big99&&!fist99&&mg99>1)knSp(rs('hit_crush'),.7*Math.max(.5,p.g),p,1,dl+.02,{pri:1,bus:'skill'});/* รอบ 99: ขั้นหลอมความว่างเปล่าขึ้นไป ตีอสูรทั่วไปมีเสียงกระทบตัวหนักแน่นซ้อน (บอสมีเสียงเหล็กปะทะซ้อนอยู่แล้ว) */
   if(!o.noImp&&(MSTEP[o.k||'']||/บอส/.test((MD[o.k]&&MD[o.k].n)||'')))knSp(rs('bossclang'),.95*mg99*Math.max(.4,p.g),p,1,dl+.03,{pri:1,bus:'skill'});/* รอบ 96: วิชาโดนอสูรตัวใหญ่และบอส มีเสียงเหล็กปะทะเหล็กหนักซ้อน */;
   if(heavy){const c=waCtx();if(c&&MUS.ready){musGraph(c);vox('drum',36,c.currentTime+dl,.42*Math.max(.4,p.g),0,1)}}/* ท่าแรง (ตัวคูณ 2.5 ขึ้นไป) มีเสียงกลองเบสหนักซ้อน */
   if(m){m.impT=now+dl*1000;setTimeout(()=>{try{if(m.dead)return;const q=spOf(m.x,m.y,HEAR[m.k]||40);if(q)mvPlay(m,'hurt',q,0)}catch(e){}},Math.round(dl*1000)+110)}}/* อสูรร้องเจ็บตามหลังเสียงโดน */
  else if(kind==='mdie'){const m=o.mon;if(!m)return;const p=spOf(x,y,HEAR[m.k]||40);if(!p)return;const wt=Math.max(0,(m.impT||0)-now)/1000+.06;
   mvPlay(m,'die',p,wt);const sz=MSIZE[m.k]||[1,.2];knSp(rs(sz[1]>=.38?'thud_b':sz[1]>=.2?'thud_m':'thud_s'),.7*p.g*medCur,p,1,wt+.3,{pri:1,bus:'mon'})}
  else if(kind==='mhit'){const m=o.mon,p=spOf(x,y,20)||{pan:0,lp:0,g:1},sz=MSIZE[o.k]||[1,.2];if(m&&Math.random()<.65)mvPlay(m,'atk',p,0);
   if(!o.noHit&&knSp(o.buff?rs('hit_block'):rs(sz[1]>=.38?'hit_crush':sz[1]>=.2?'hit_punch':'hit_leather'),.8*MGT(),{pan:p.pan*.5,lp:0},1,.09,{pri:1,bus:'skill'}))SPA.imp++;
   if(!o.buff&&now-(SPA.ouchT||0)>1100){SPA.ouchT=now;const low=S.hp<mhp()*.4,fv=VXF();if(!knSp(rs(fv?'fhurt':'hum_hurt'),low?.85:.62,{pan:0,lp:0},1,.17,{ch:'ouch',pri:1,bus:'skill'})&&!fv)play(low?'hurt2':'hurt',low?.9:.7)}}/* เจ้าร้องเจ็บตามหลังเสียงโดน เลือดน้อยร้องหนักขึ้น */
  else if(kind==='mstep'){if(!ambOn||document.hidden||medCur<.05)return;const m=o.m;if(MD[o.k]&&MD[o.k].fly&&HOOK.monFx){HOOK.monFx('fly',m||{k:o.k,x,y},{soft:o.soft});return}/* รอบที่ 18: อสูรบิน เสียงกระพือปีกและลมผ่านแทนเสียงเท้า */if(m&&now-(m.st||0)<190)return;const p=spOf(x,y,30);if(!p)return;const sz=MSIZE[o.k]||[1,.2],g=Math.min(1,sz[1]*p.g*medCur*1.8);if(g<.02)return;if(m)m.st=now;
   const P=FSURF[surfAt(x,y)]||FSURF.v,MS9=MSTEP[o.k]?rs(MSTEP[o.k]):null;if(knSp(MS9&&MS9.length?MS9:(FT[P.set]||FT.dirt),g*(o.soft?.8:1),p,1,0,{bus:'mon'}))SPA.mstep++}}catch(e){SPA.err++}};
 /* ===== พื้นไม้ลั่น และเกราะโลหะกระทบกันเวลาเดิน (เสียงจริงชุด Kenney) ===== */
 const CREAK=['Creak1','Creak2','Creak3'];
 const creak=c=>{if(Math.random()<.14)knSp(CREAK,.16,{pan:(Math.random()-.5)*.4,lp:0},1,.03,{bus:'foot'})};
 const heavyArmor=()=>{if(window.__MW&&window.__MW.hw&&window.__MW.hw())return false;/* รอบ 207: ร่างคนธรรมดาในโลกมนุษย์ไม่ได้สวมเกราะของโลกผู้ฝึกตน */const a=S.arm&&I[S.arm];return !!(a&&/เหล็ก|หยก|เกล็ด|ศิลา/.test(a.n))};HOOK.hvArm=heavyArmor;
 const clink=c=>{knSp(IMP.plate,.1,{pan:(Math.random()-.5)*.3,lp:0},1,.02,{bus:'foot'})};
 /* เสียงก้องของพื้นที่ (เมืองหลวงพื้นหินใหญ่ ภูเขา สำนัก ในอาคาร) ห้องเสียงก้องตัวเดียวร่วมกัน */
 /* รอบที่ 5: ส่งเสียงเท้าบนพื้นหินหรือไม้เข้าห้องก้องของช่องเสียงรวม (Freeverb) แทนห้องก้องเดิมที่สร้างจากสัญญาณสุ่ม */
 const revSend=(c,g,amt)=>{try{const M=mixInit(c);if(!M.rv)return;const sg=c.createGain();sg.gain.value=amt*2;g.connect(sg);sg.connect(M.rv.in);setTimeout(()=>{try{sg.disconnect()}catch(e){}},1500)}catch(e){}};
 /* ===== ลมบนฟ้า (WIND): ลมจริงบนภูเขาวนต่อเนื่อง ยิ่งเหาะเร็ว (กดเดินค้าง) ลมยิ่งแรงและสว่างขึ้น ลงพื้นแล้วค่อยๆ หาย เกาะภูเขาอยู่มีลมภูเขาเบาๆ ===== */
 const WIND={on:false,lvl:0,err:0,steps:[]};
 const windKick=t=>{WIND.steps.push(t);if(WIND.steps.length>30)WIND.steps.shift()};
 const windTick=()=>{try{const now=Date.now(),vis=ambOn&&!document.hidden;WIND.steps=WIND.steps.filter(t=>now-t<1200);const sp=Math.min(1,WIND.steps.length/12);
  let g=0,lp=1800,rate=1;if(vis&&S.fl){g=.22+.36*sp;lp=1800+6000*sp}else if(vis&&S.alt>0){g=(.06+.025*Math.min(6,S.alt))*medCur;lp=1600}
  bedSet('wind',g>0?'r_lp_windhigh_1':null,g,0,lp,rate,g>WIND.lvl?.35:1.1);WIND.lvl=g;WIND.on=g>0&&!!BED.L.wind}catch(e){WIND.err++}};
 setInterval(windTick,150);
 /* ===== เสียงหายใจของอสูร: อสูรที่ไล่ล่าเจ้าอยู่ใกล้ไม่เกิน 6 ก้าว หายใจเป็นระยะจากทิศของมัน (เสียงจริงของชนิดนั้น) ===== */
 setInterval(()=>{try{if(!ambOn||document.hidden||medCur<.05||!waCtx())return;const now=Date.now();let best=null,bd=6;
  for(const m of MS){if(m.dead||!m.ag)continue;const d=Math.hypot(m.x-S.x,m.y-S.y);if(d<=bd){bd=d;best=m}}
  if(!best||now-(best.bt||0)<2600)return;best.bt=now;const p=spOf(best.x,best.y,8);if(p&&mvPlay(best,'br',p,0))SPA.br++}catch(e){SPA.err++}},600);
 /* ===== ชีวิตในแต่ละเขต (กฎเหล็กข้อ 15 เมืองต้องไม่เงียบ): เสียงจริงสุ่มจากจุดรอบตัว ซ้ายขวาตามทิศ ทุก 5 ถึง 15 วินาที ไม่ทับกับเสียงบรรยากาศอื่น =====
    เมืองหลวง: ตีเหล็กจากสมาคมนักหลอมอาวุธ ค้อนตีเหล็กไกลๆ เหรียญซื้อขาย ประตูร้าน ม้าร้อง กลองหอเมือง ระฆังเมือง (เสียงผู้คนอยู่ในลูปบรรยากาศเมือง)
    หมู่บ้าน: ไก่ ไก่ขัน หมาเห่า วัว แกะ นก ตีเหล็กร้านลุงหวัง / ทุ่งและป่า: นก กา ลมพัดใบไม้ ต้นไม้ลั่น / สำนักกระบี่: ศิษย์ซ้อมกระบี่ ระฆัง กลอง / หุบเขาโอสถ: นก ระฆัง / อารามวัชระ: มู่อวี๋ ระฆัง กลอง */
 const SCN={mw1:[['mwcar',.35],['mwmoto',.12],['mwcdoor',.15],['mwlock',.1],['mwscro',.14],['mwscrc',.14]],/* รอบ 206: น้ำหนักตั้งต้น ระบบเสียงของโลกปัจจุบันปรับตามเวลาและที่ยืน */c:[['anvil',.22],['hammer',.14],['bellows',.07],['grind',.06],['coins',.18],['door',.13],['horse',.4],['tbell',.12],['fest',.04],['drum',.1],['bell',.08]],v:[['geese',.06],['chickens',.2],['rooster',.1],['dogbark',.15],['cow',.08],['sheep',.06],['bird',.18],['smith',.17],['frog',.08]],
  re:[['bird',.5],['crow',.2],['leaves',.3]],rw:[['bird',.4],['crow',.15],['leaves',.2],['frog',.25]],rn:[['bird',.6],['leaves',.4]],rs:[['bird',.4],['leaves',.35],['creak',.25]],b:[['leaves',.4],['creak',.25],['bird',.25],['crow',.1]],
  w:[['crow',.35],['leaves',.3],['creak',.2],['bat',.15]],rd:[['bird',.4],['crow',.35],['leaves',.25]],fb:[['bird',.5],['leaves',.35],['creak',.25]],fs:[['bird',.35],['leaves',.4],['frog',.25]],m:[['crow',.35],['wings',.25],['leaves',.25],['bat',.15]],k1:[['practice',.5],['bell',.3],['drum',.2]],k2:[['bird',.55],['bell',.3],['leaves',.15]],k3:[['muyu',.55],['bell',.3],['drum',.15]],cm:[['talk',.45],['coins',.3],['horse',.15],['whistle',.1],['door',.1]],cl:[['pageturn',.35],['quill',.3],['scroll',.2],['bell',.15],['leaves',.15]],ci:[['talk',.4],['pour',.25],['cork',.2],['drink',.2],['door',.2],['dogbark',.05]],cq:[['talk',.3],['drum',.2],['gate',.1],['swish',.15],['horse',.15],['practice',.2]],cg:[['bird',.4],['splash',.2],['plop',.15],['frog',.15],['leaves',.3],['creak',.1],['bell',.1]],cs:[['horse',.3],['gate',.2],['drum',.2],['talk',.2],['gong',.15],['wings',.1],['whistle',.1]]};
  Object.assign(SCN,{e1:[['horse',.28],['bird',.28],['creak',.2],['coins',.12],['talk',.12],['dogbark',.08]],tf:[['rooster',.14],['chickens',.18],['cow',.18],['sheep',.1],['bird',.25],['rustle',.3],['dogbark',.08]],tw:[['gull',.4],['splash',.15],['creak',.25],['talk',.14],['whistle',.08],['bell',.1],['dogbark',.08]],dk:[['talk',.35],['coins',.25],['door',.15],['gate',.1],['bat',.12],['dogbark',.1],['gull',.1],['cork',.1],['drink',.12]],k4:[['crow',.3],['bat',.25],['gong',.2],['drum',.2],['creak',.1],['practice',.35]],ew1:[['owl',.2],['bat',.25],['creak',.3],['leaves',.3],['crow',.1]],ew2:[['crow',.4],['wings',.25],['bat',.15],['tick',.1],['leaves',.15]],ps_in:[['tick',.25],['bell',.15],['pageturn',.2],['quill',.2],['practice',.3]]});
  Object.assign(SCN,{wb:SCN.w,ma:SCN.m,mp:SCN.m,g1:SCN.m,g2:SCN.m,g3:SCN.w,g4:SCN.b,g5:SCN.b,g6:SCN.m,n1:SCN.m,n2:SCN.w,n3:SCN.m,d1:SCN.w,d2:SCN.b,d3:SCN.m});
  const SCG={talk:['talk',.3,26],whistle:['whistle',.18,40],gong:['gong',.22,60],ring:['ring',.25,35],tick:['tick',.2,18],tap:['tap',.2,18],pageturn:['pageturn',.28,16],quill:['quill',.26,16],scroll:['scroll',.3,20],pour:['pour',.3,14],cork:['cork',.3,14],drink:['drink',.28,14],splash:['splash',.3,22],plop:['plop',.3,20],gate:['gate',.35,60],swish:['swish',.25,26],mapunfold:['mapunfold',.3,20],gull:['gull',.3,70],rustle:['rustle',.28,24],owl:['owl',.26,60]};/* PATCH 34 เสียงจริงเฉพาะย่านของเมืองหลวง */
  const zk=z=>{const k=z&&z.id==='c'&&window.__CAPD?window.__CAPD(S.x,S.y):null;return k||(z?z.id:'')};
 const SCNT={next:0,n:0,last:''};
 const ringPos=r=>{const a=Math.random()*Math.PI*2,d=r*(.4+.6*Math.random());return[S.x+Math.cos(a)*d,S.y+Math.sin(a)*d]};
 const at=(x,y,R)=>spOf(x,y,R)||{g:0,pan:0,lp:0};
 const scnBus=()=>{const z=zoneAt(S.x,S.y),id=z?z.id:'';return(id==='c'||id==='v'||/^k\d$/.test(id))?'world':'amb'};
 const scnOne=(k,g,R,rate)=>{const q=ringPos(R*.6),p=at(q[0],q[1],R);return knSp(rs(k),g*p.g*medCur,p,1,0,{cat:'amb',bus:scnBus()})};
 const SCNX={/* รอบ 206: เสียงชีวิตในหมู่บ้านรื่นรมย์ โลกปัจจุบัน */mwcar:['mwcar',.3,60],mwmoto:['mwmoto',.26,90],mwcdoor:['mwcdoor',.3,35],mwlock:['mwlock',.26,35],mwscro:['mwscro',.25,30],mwscrc:['mwscrc',.25,30],tbell:['tbell',.34,90],fest:['festival',.26,70],geese:['geese',.28,90],
  /* รอบ 108: เสียงชีวิตของสำนัก พระราชวัง แดนศักดิ์สิทธิ์ และดินแดนปิดผนึก [ชุดเสียง ความดัง รัศมี] */s8sw:['sw_sword',.3,40],s8sheath:['sheathe',.25,30],s8chime:['winchime',.25,40],s8belln:['bellnote',.25,60],s8boil:['boil',.3,30],s8pour:['pour',.28,25],s8cork:['cork',.25,20],s8potion:['potionfx',.25,30],s8crack:['crackle',.3,30],s8fire:['firechg',.3,40],s8hiss:['hiss',.25,30],
  s8wolf:['wolf_call',.32,80],s8bear:['bear_call',.32,80],s8cat:['bigcat_call',.3,80],s8lion:['lion_call',.3,90],s8boar:['boar_call',.28,60],s8beast:['beastbr',.3,70],s8drag:['drag_call',.28,120],s8croc:['croc_call',.25,60],s8wingb:['wingbeat',.25,40],s8small:['smallwings',.22,30],
  s8blood:['blooddrink',.25,30],s8dem:['dem_call',.28,90],s8demb:['demb_call',.25,90],s8drum:['wardrum',.28,90],s8zom:['zom_br',.22,40],s8bat:['bat',.22,40],s8gong:['gong',.3,100],s8gate:['gate',.25,40],s8talk:['talk',.3,25],s8fan:['fanfare',.2,100],s8splash:['splash',.25,30],
  s8golem:['golemstep',.3,70],s8giant:['giant_call',.28,110],s8cold:['coldwind',.3,60],s8thun:['thunder',.25,150],s8anvil:['anvil',.35,50],s8ham:['hammer',.32,50],s8bel:['bellows',.3,40],s8grind:['grind',.25,30]};
 /* รอบ 108: เล่นเสียงจากตำแหน่งจริงในแผนที่ (ท่าเรือ เรือ) ดังเบาตามระยะ ซ้ายขวาตามทิศ ใช้ spOf ตัวเดียวกับเสียงอื่น */
 window.__SPOT8=(k,x,y,g,R)=>{try{const L=rs(k);if(!L.length)return false;knWant(L);const p=spOf(x,y,R||80);if(!p)return false;return knSp(L,Math.min(1,g)*p.g,p,.97+Math.random()*.06,0,{cat:'amb'})}catch(e){return false}};
 /* รอบ 99: ม้าวิ่งผ่านตัวไปตามถนน ใช้เสียงฝีเท้าม้าจริง (r_horse_8 ถึง 13 วิ่งเหยาะ วิ่งควบ บนพื้นหินและดิน) เล่นวนต่อกันราว 5 วินาที ม้าเริ่มไกลด้านหนึ่ง วิ่งผ่านข้างตัว 3 ถึง 9 ก้าว แล้วไกลออกไปอีกด้าน
    ความดัง ซ้ายขวา และเสียงอับเมื่ออยู่ข้างหลัง คิดจากตำแหน่งม้าจริงทุก 0.1 วินาที (ใช้ spOf ตัวเดียวกับเสียงอื่น) ไม่ดัดความเร็วเสียง บางครั้งม้าร้องตอนผ่านใกล้ที่สุด เล่นได้ทีละตัว ไม่ทับกัน */
 const HGAL=['r_horse_8','r_horse_9','r_horse_10','r_horse_11','r_horse_12','r_horse_13'],HNEI=['r_horse_1','r_horse_2','r_horse_3','r_horse_4','r_horse_5','r_horse_6','r_horse_7'];
 const HRUN={n:0,on:0,t:0,err:0,nei:0};window.__HRUN99=HRUN;
 const horseRun=()=>{const c=waCtx();if(!c)return false;if(HRUN.on&&Date.now()-HRUN.t<9000)return false;const L=HGAL.filter(n=>KN.buf[n]);if(!L.length){knWant(HGAL,1);return false}
  vmCount(c);if(VM.amb>=2||VM.n>=18){VM.drop++;return false}
  const n=L[Math.floor(Math.random()*L.length)],B=KN.buf[n],off=Math.min(KN.off[n]||0,Math.max(0,B.duration-.6)),dur=Math.max(.6,B.duration-off),TT=Math.min(6,Math.max(4,dur*2));
  const a=Math.random()*Math.PI*2,ux=Math.cos(a),uy=Math.sin(a),sd=(3+Math.random()*6)*(Math.random()<.5?1:-1),sp=9+Math.random()*4,half=sp*TT/2,cx=S.x-uy*sd,cy=S.y+ux*sd,R=48;
  const pos=t=>[cx+ux*(-half+sp*t),cy+uy*(-half+sp*t)],bn=scnBus(),G=.55*medCur;
  const s=c.createBufferSource(),gg=c.createGain(),f=c.createBiquadFilter(),pn=c.createStereoPanner?c.createStereoPanner():null,T0=c.currentTime+.03;
  s.buffer=B;s.loop=true;s.loopStart=off;s.loopEnd=B.duration;f.type='lowpass';
  let mid=null,md=1e9;for(let i=0;i<=Math.ceil(TT*10);i++){const t=Math.min(TT,i/10),q=pos(t),sp9=spOf(q[0],q[1],R),g=sp9?Math.min(1.2,G*sp9.g):0,tt=T0+t;
   if(i===0){gg.gain.setValueAtTime(0,tt);if(pn)pn.pan.setValueAtTime(sp9?sp9.pan:0,tt);f.frequency.setValueAtTime(sp9&&sp9.lp?sp9.lp:20000,tt)}
   else{gg.gain.linearRampToValueAtTime(g,tt);if(pn&&sp9)pn.pan.linearRampToValueAtTime(sp9.pan,tt);f.frequency.linearRampToValueAtTime(sp9&&sp9.lp?sp9.lp:20000,tt)}
   if(sp9&&sp9.d<md){md=sp9.d;mid={t,p:sp9}}}
  gg.gain.linearRampToValueAtTime(0,T0+TT+.08);
  s.connect(gg);gg.connect(f);let last=f;if(pn){f.connect(pn);last=pn}last.connect(busIn(c,bn));
  const rec={s,g:gg,end:T0+TT+.1,amb:true,bus:bn,grp:MAPC.g,val:0};
  s.onended=()=>{HRUN.on=0;VM.live.delete(rec);[s,gg,f,pn].forEach(x=>{try{if(x)x.disconnect()}catch(e){}})};
  try{s.start(T0,off);s.stop(T0+TT+.1)}catch(e){HRUN.err++;return false}
  VM.live.add(rec);KN.use[n]=Date.now();HRUN.on=1;HRUN.t=Date.now();HRUN.n++;
  if(mid&&Math.random()<.35&&knSp(HNEI,.42*medCur*mid.p.g,mid.p,1,Math.max(0,mid.t-.3),{bus:bn}))HRUN.nei++;
  return true};
 CHK.push(()=>{const o=[];if(HRUN.on&&Date.now()-HRUN.t>15000)o.push('ม้าวิ่งผ่าน: เสียงค้างเกิน 15 วินาที');if(HRUN.err>3)o.push('ม้าวิ่งผ่าน: เริ่มเสียงไม่สำเร็จ '+HRUN.err+' ครั้ง');return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(HRUN.on&&Date.now()-HRUN.t>15000){HRUN.on=0;fx.push(['hrun99','เสียงม้าวิ่งผ่านค้าง ปลดให้แล้ว'])}if(HRUN.err>3){HRUN.err=0;fx.push(['hrun99e','ล้างตัวนับเสียงม้าเริ่มไม่สำเร็จ'])}});
 /* รอบ 207: ต้นเสียงเคลื่อนที่ตามทางที่ผู้เรียกกำหนด (รถวิ่งตามช่องจราจรในโลกปัจจุบัน) วิธีเดียวกับม้าวิ่งผ่าน: คิดความดัง ซ้ายขวา และความทึบทุก 0.1 วินาทีจากตำแหน่งจริง
   pos(t) คืนพิกัด [x,y] ของวินาทีที่ t ในไฟล์ หรือ null (ยังไม่เข้าแผนที่หรือออกไปแล้ว = เงียบ) คืนความยาวที่เล่น หรือ 0 ถ้าไม่ได้เล่น (ไม่ได้ยินตลอดทาง เสียงเต็ม ยังถอดรหัสไม่เสร็จ) */
  const MVE={n:0,err:0,far:0};HOOK.MVE=MVE;
  HOOK.mvEmit=(n,pos,o)=>{try{o=o||{};const c=waCtx();if(!c||!n||typeof pos!=='function')return 0;if(!KN.buf[n]){knWant([n],1);return 0}vmCount(c);if(VM.amb>=2||VM.n>=18){VM.drop++;return 0}
   const B=KN.buf[n],off=KN.off[n]||0,TT=Math.max(.3,B.duration-off),R=o.R>0?o.R:60,G=(o.g>0?o.g:.5)*medCur,bn=o.bus||'amb';let on=0;const pts=[];
   for(let i=0;i<=Math.ceil(TT*10);i++){const t=Math.min(TT,i/10),q=pos(t),sp9=q&&Number.isFinite(q[0])&&Number.isFinite(q[1])?spOf(q[0],q[1],R):null,g=sp9?Math.min(1.2,G*sp9.g):0;if(g>.003)on++;pts.push([t,g,sp9?sp9.pan:null,sp9&&sp9.lp?sp9.lp:20000])}
   if(!on){MVE.far++;return 0}const s=c.createBufferSource(),gg=c.createGain(),f=c.createBiquadFilter(),pn=c.createStereoPanner?c.createStereoPanner():null,T0=c.currentTime+.03;s.buffer=B;f.type='lowpass';
   pts.forEach((p,i)=>{const tt=T0+p[0];if(i===0){gg.gain.setValueAtTime(p[1],tt);if(pn)pn.pan.setValueAtTime(p[2]==null?0:p[2],tt);f.frequency.setValueAtTime(p[3],tt)}else{gg.gain.linearRampToValueAtTime(p[1],tt);if(pn&&p[2]!=null)pn.pan.linearRampToValueAtTime(p[2],tt);f.frequency.linearRampToValueAtTime(p[3],tt)}});
   gg.gain.linearRampToValueAtTime(0,T0+TT+.05);s.connect(gg);gg.connect(f);let last=f;if(pn){f.connect(pn);last=pn}last.connect(busIn(c,bn));
   const rec={s,g:gg,end:T0+TT+.1,amb:true,bus:bn,grp:MAPC.g,val:0};s.onended=()=>{VM.live.delete(rec);[s,gg,f,pn].forEach(x=>{try{if(x)x.disconnect()}catch(e){}})};
   try{s.start(T0,off);s.stop(T0+TT+.1)}catch(e){MVE.err++;return 0}VM.live.add(rec);KN.use[n]=Date.now();MVE.n++;return TT}catch(e){MVE.err++;return 0}};
  CHK.push(()=>{const o=[];if(MVE.err>3)o.push('เสียงเคลื่อนที่: เริ่มเสียงไม่สำเร็จ '+MVE.err+' ครั้ง');return o});(window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(MVE.err>3){MVE.err=0;fx.push(['mve207','ล้างตัวนับเสียงเคลื่อนที่เริ่มไม่สำเร็จ'])}});
  const scnPlay=(ev,zid)=>{const c=waCtx();if(!c)return false;const T=c.currentTime,mc=medCur;let ok=false;
  if(/^mw/.test(ev)&&window.__MW&&typeof window.__MW.scnPlay==='function'){ok=!!window.__MW.scnPlay(ev)}/* รอบ 207: เสียงชีวิตของโลกปัจจุบันเกิดที่บ้านจริง เสียงรถอยู่ตัวจัดตารางรถ ไม่สุ่มลอยรอบตัว */else if(SCNX[ev]){const a9=SCNX[ev];ok=scnOne(a9[0],a9[1],a9[2])}/* รอบ 98: เสียงชีวิตเมืองชุดใหม่ ระฆังวัด ฝูงชนเดิน งานเทศกาล ฝูงห่าน */
  else if(ev==='anvil'){const w=W.find(q=>q.go&&q.z===zid&&/หลอมอาวุธ/.test(q.n));let p=w?spOf(w.x,w.y,120):null;if(!p){const q=ringPos(25);p=at(q[0],q[1],40)}ok=knSp(rs('anvil'),.4*p.g*mc,p,.97+Math.random()*.06,0,{cat:'amb'})}
  else if(ev==='smith'){const w=W.find(q=>q.z===zid&&q.npc==='smith'),p=w?spOf(w.x,w.y,60):null;if(p)ok=knSp(rs('anvil'),.32*p.g*mc,p,1.04,0,{cat:'amb'})}/* ร้านตีเหล็กลุงหวังในหมู่บ้าน */
  else if(ev==='hammer')ok=scnOne('hammer',.3,60);
  else if(ev==='coins')ok=scnOne('coins',.45,22);
  else if(ev==='door')ok=scnOne('door',.4,26);
  else if(ev==='horse'){ok=Math.random()<.6&&horseRun();if(!ok){const q=ringPos(27),p=at(q[0],q[1],45);ok=knSp(HNEI,.5*p.g*mc,p,1,0,{cat:'amb',bus:scnBus()})}}/* รอบ 99: ส่วนใหญ่เป็นม้าวิ่งผ่านตัว ที่เหลือม้าร้องจากจุดสุ่ม */
  else if(ev==='chickens')ok=scnOne('chickens',.3,30);else if(ev==='rooster')ok=scnOne('rooster',.28,55);else if(ev==='dogbark')ok=scnOne('dogbark',.32,45);
  else if(ev==='cow')ok=scnOne('cow',.26,50);else if(ev==='sheep')ok=scnOne('sheep',.24,40);
  else if(ev==='bird')ok=scnOne(Math.random()<.25?'bird_dawn':'bird_day',.3,30);else if(ev==='crow')ok=scnOne('crow',.3,45);else if(ev==='leaves')ok=scnOne('leaves',.32,25);
  else if(ev==='creak')ok=scnOne('creaktree',.3,30);else if(ev==='wings')ok=scnOne('wingbeat',.25,35,.85);else if(ev==='bat')ok=scnOne('bat',.22,25);
  else if(ev==='bellows'||ev==='grind'){const w=W.find(q=>q.go&&q.z===zid&&/หลอมอาวุธ/.test(q.n));const p=w?spOf(w.x,w.y,90):null;if(p)ok=knSp(rs(ev),.3*p.g*mc,p,1,0,{cat:'amb'})}/* เป่าเตาหลอมและลับคมกระบี่ ที่สมาคมนักหลอมอาวุธ */
  else if(ev==='frog'){let b=null,bd=45;for(const f of WATERS){const n=wNear(f,S.x,S.y);if(n.d<bd){bd=n.d;b=n}}if(b){const p=spOf(b.qx,b.qy,48);if(p)ok=knSp(rs('frog'),.3*p.g*mc,p,.95+Math.random()*.1,0,{cat:'amb'})}}/* กบร้องจากริมน้ำที่ใกล้ที่สุด */
  else if(ev==='practice'){const q=ringPos(18),p=at(q[0],q[1],40);for(let i=0;i<3;i++){if(knSp(rs('sw_sword'),.3*p.g*mc,p,.95+Math.random()*.1,i*.55,{cat:i?'':'amb'}))ok=true;knSp(rs('hit_clash'),.28*p.g*mc,p,1,i*.55+.14)}}
  else if(SCG[ev])ok=scnOne(SCG[ev][0],SCG[ev][1],SCG[ev][2]);
   else if(MUS.ready){musGraph(c);const g=.8*mc;ok=true;if(ev==='bell')vox('bell',deg(0)-(zid==='c'?7:0),T,.35*g,0,1);else if(ev==='drum'){vox('drum',36,T,.32*g,0,1);vox('drum',36,T+.5,.26*g,0,1)}else if(ev==='muyu'){for(let i=0;i<8;i++)vox('muyu',72,T+i*.42,(.24+(i%4===0?.08:0))*g,0,1);vox('bell',deg(0),T+8*.42,.25*g,0,1)}else ok=false}
  if(ok){SCNT.n++;SCNT.last=ev}return ok};
 setInterval(()=>{try{const now=Date.now();if(now<SCNT.next)return;if(!ambOn||document.hidden||medCur<.1||S.fl||!waCtx())return;const z=zoneAt(S.x,S.y),L=z&&SCN[zk(z)];if(!L){SCNT.next=now+3000;return}
  if(now-(WG.any||0)<3000){SCNT.next=now+1500;return}/* เว้นช่วงกับเสียงบรรยากาศอื่น ไม่ดังทับกัน */
  SCNT.next=now+(z.id==='c'||z.id==='v'?5000:8000)+Math.random()*7000;let r=Math.random()*L.reduce((a,b)=>a+b[1],0);for(const [ev,w] of L){r-=w;if(r<=0){if(scnPlay(ev,z.id))WG.any=now;break}}}catch(e){SPA.err++}},1000);
 /* เตรียมเสียงล่วงหน้า (ถอดรหัสเฉพาะที่ใกล้จะได้ใช้ ประหยัดหน่วยความจำโทรศัพท์): อสูรในเขต ทักษะที่ติดตั้ง ลูปบรรยากาศ น้ำใกล้ตัว ลม และเสียงชีวิตในเขต */
 const preWant=()=>{try{if(!waCtx())return;const z=zoneAt(S.x,S.y);if(!z)return;const ks=new Set((z.mons||[]).concat(z.boss?[z.boss[0]]:[]));
  MS.forEach(m=>{if(!m.dead&&m.z===z.id&&Math.hypot(m.x-S.x,m.y-S.y)<80)ks.add(m.k)});ks.forEach(mvWant);
  const B=zbedOf();if(B)knWant(B[0]);WATERS.forEach(f=>{const b=f.bb,R=f.R+25;if(S.x>b[0]-R&&S.x<b[2]+R&&S.y>b[1]-R&&S.y<b[3]+R){knWant(f.loop);if(f.frogs)knWant('r_lp_frogs_1')}});
  if(S.fl||S.alt>0||(S.known||[]).includes('fly')||S.step>=20){knWant('r_lp_windhigh_1');knWant(rs('twirl'))}(S.slots||[]).forEach(id=>{const k=id&&SK[id];if(k&&!k.passive){skWant(id,k);skWant5(id,k)}});if(z.boss){knWant(rs('gong'));knWant(rs(({king:'troll_call',bsnake:'hiss',lion:'cat_call',pboar:'bear_call'})[(GV[z.boss[0]]||{b:z.boss[0]}).b]||'troll_call'))}
  {const P=AMBP[envKey(z)];if(P){P.gust.forEach(n=>knWant(n));knWant(rs('leaves'));if(P.ins)knWant('r_lp_night_1');if(P.creak)knWant(rs('creaktree'))}}
  const E={anvil:'anvil',smith:'anvil',hammer:'hammer',bellows:'bellows',grind:'grind',coins:'coins',door:'door',horse:'horse',chickens:'chickens',rooster:'rooster',dogbark:'dogbark',cow:'cow',sheep:'sheep',bird:'bird_day',crow:'crow',leaves:'leaves',creak:'creaktree',wings:'wingbeat',bat:'bat',frog:'frog',practice:'sw_sword'};
  (SCN[zk(z)]||[]).forEach(e=>{if(E[e[0]])knWant(rs(E[e[0]]));else if(SCG[e[0]])knWant(rs(SCG[e[0]][0]));else if(SCNX[e[0]])knWant(rs(SCNX[e[0]][0]))});
  if(Object.keys(SPA.others).length&&!(window.__MW&&window.__MW.hw&&window.__MW.hw()))/* รอบ 218: ในโลกมนุษย์ไม่เตรียมเสียงวิชาของโลกผู้ฝึกตน */Object.keys(PLA).forEach(k=>{if(/^q9i|^w[bc][a-z0-9]{6}$/.test(k))return;PLA[k].forEach(a=>knWant(rs(a[0])))})}catch(e){}};/* รอบ 192: เดิมถอดเสียงไอเทมทั้ง 1,215 ชิ้นทุก 2 วินาทีเมื่อมีคนอยู่ใกล้ หน่วยความจำโทรศัพท์เต็ม ตอนนี้เสียงไอเทมและเสียงชนผนังของคนอื่นถอดตอนได้ยินจริง (รอเสียงของตัวเอง) *//* มีผู้เล่นอื่นอยู่ใกล้ เตรียมเสียงการกระทำของผู้เล่นทุกแบบไว้ */
 setInterval(preWant,2000);
 /* บอกในคลังเสียงของผู้พัฒนาว่าแต่ละไฟล์ใช้กับอะไร */
 const RSTH={mine:'ขุดสายแร่ หินกระทบกัน',fishflop:'ปลาดิ้นตอนตกปลาได้',scissors:'ช่างตัดเสื้อใช้กรรไกรตัดผ้า',talis:'ฉีกยันต์ตอนใช้ยันต์',st_tallgrass:'เดินบนพงหญ้าสูง',st_woods:'เดินบนพื้นป่า',st_dryleaf:'เดินบนใบไม้แห้งกรอบ',chs_w:'ส่งข้อความแชทโลก',chs_m:'ส่งข้อความแชทแผนที่',chs_p:'ส่งข้อความส่วนตัว',chi_w:'มีข้อความแชทโลกเข้า',chi_m:'มีข้อความแชทแผนที่เข้า',chi_p:'มีข้อความส่วนตัวเข้า',login:'เข้าเกม',logout:'ออกเกม',pick:'ของเข้ากระเป๋า',winchime:'ได้ของหายากหรือของขวัญ',notif:'แจ้งเตือน',coinclink:'จ่ายเงิน เหรียญกระทบกัน',coinhandle:'ได้เงิน หยิบจับเหรียญ',coinprize:'รับเงินก้อน เหรียญทอง',wardrum:'กลองศึกลานประลอง',sipw:'จิบน้ำ',ahh:'ถอนใจพอใจหลังดื่ม',recharge:'พลังฟื้นหลังกินโอสถ',pourw:'รินน้ำ',potionfx:'โอสถสำเร็จ',clink:'จอกกระทบกัน',cutlery:'ช้อนกระทบชาม',zom_call:'ซากศพคำราม',zom_br:'ซากศพหายใจ',zom_atk:'ซากศพจู่โจม',zom_hurt:'ซากศพร้องเจ็บ',zom_die:'ซากศพสิ้นลม',dem_call:'ภูตมารหัวเราะ',demb_call:'จอมมารหัวเราะ',dem_br:'มารหายใจหนัก',dem_atk:'มารกรีดร้องจู่โจม',dem_hurt:'มารร้องเจ็บ',dem_die:'มารกรีดร้องตอนตาย',drg_call:'มังกรคำราม',drg_atk:'มังกรจู่โจม',drg_br:'มังกรและราชสีห์หายใจ',giant_call:'อสูรยักษ์คำราม',lion_call:'ราชสีห์คำราม',lion_atk:'ราชสีห์จู่โจม',bigcat_call:'เสือดาวครางขู่',wolfking_call:'ราชาหมาป่าหอนคำราม',beastbr:'สัตว์ร้ายหายใจ',grunt:'หมีครางหิว',pigdrink:'หมูป่าดื่มน้ำ',herbeat:'กระต่ายเคี้ยวหญ้า',blooddrink:'อสูรโลหิตดูดเลือด',gstep:'ฝีเท้าอสูรยักษ์',golemstep:'หุ่นศิลาเดิน',doorshut:'ปิดประตูดังปัง',lp_forestbirds:'ป่ามีลมและนก (ลูป)',lp_riverbirds:'แม่น้ำในป่ามีนก (ลูป)',lp_brookbirds:'ลำธารมีนก (ลูป)',lp_sea:'คลื่นทะเลและนก (ลูป)',lp_waterflow:'น้ำไหล (ลูป)',lp_breeze:'สายลมผ่านต้นไม้ (ลูป)',lp_windwood:'ลมในป่า (ลูป)',lp_graveyard:'ลมสุสาน (ลูป)',lp_deephum:'ลมทุ้มลึก (ลูป)',lp_windblow:'ลมพัดแรง (ลูป)',lp_campfire:'ไฟปะทุ (ลูป)',lp_storm:'พายุฝนฟ้าคะนอง (ลูป)',lp_shield:'เกราะปราณครางต่อเนื่อง (ลูป)',lp_cityxian:'ตลาดถนนเมืองจีน (ลูป)',lp_citychina:'เสียงเมืองจีน (ลูป)',lp_crowd:'ฝูงชนเดิน (ลูป)',lp_morningbirds:'นกยามเช้า (ลูป)',lp_forestbirds2:'นกในป่า (ลูป)',lp_horror:'บรรยากาศน่าขนลุก (ลูป)',lp_techhum:'พลังโบราณฮัม (ลูป)',tbell:'ระฆังวัดและระฆังเมือง',festival:'งานเทศกาลจีน',fanfare:'แตรชัยชนะลานประลอง',geese:'ฝูงห่านป่าบินผ่าน',tstrike:'ฟ้าผ่าแรง ทัณฑ์สวรรค์',old_static:'ไฟฟ้าสถิต (เอาออกแล้ว เก็บสำรอง)',old_dazzle:'เสียงการ์ตูน (เอาออกแล้ว เก็บสำรอง)',old_engt4b:'เครื่องเรือระดับสูงสุดแบบเร่งขึ้นลง (เอาออกแล้ว เก็บสำรอง)',old_engst4b:'สตาร์ทเรือระดับสูงสุดแบบยาว (เอาออกแล้ว เก็บสำรอง)',lp_searough:'ทะเลคลื่นแรง (ลูป)',lp_seaamb:'คลื่นทะเลไกลๆ (ลูป)',lp_seawindy:'ทะเลลมแรง (ลูป)',lp_seawave:'คลื่นทะเล (ลูป)',lp_seaclose:'คลื่นซัดฝั่งใกล้ๆ (ลูป)',bossclang:'เหล็กปะทะเหล็กหนัก วิชาโดนอสูรตัวใหญ่',cough:'คนป่วยไอที่สถานพยาบาล',knock:'เคาะประตู',heartb:'หัวใจเต้นตอนเลือดน้อย',bellnote:'ระฆังอินเทอร์เน็ตกลับมา',unlock:'ปีนถึงยอดเขา',st_woodsrun:'วิ่งบนพื้นป่า',old_engt2:'เครื่องเรือระดับกลาง ชุดเก่า (เก็บสำรอง)',old_engst2:'สตาร์ทเรือระดับกลาง ชุดเก่า (เก็บสำรอง)',old_sw_sword:'ฟันกระบี่ ชุดเก่า (เก็บสำรอง)',old_hit_clash:'คมกระบี่ปะทะ ชุดเก่า (เก็บสำรอง)',old_unsheathe:'ชักกระบี่ ชุดเก่า (เก็บสำรอง)',old_door:'ประตูไม้ ชุดเก่า (เก็บสำรอง)',old_thunder:'ฟ้าคำรามยาว ก่อนและหลังฟ้าผ่า (ทัณฑ์สายฟ้าและวิชาสายฟ้า)',st_grass:'เดินบนหญ้า',st_dirt:'เดินบนดิน',st_stone:'เดินบนหิน',st_wood:'เดินบนไม้',st_sand:'เดินบนทรายเปียก',st_gravel:'เดินบนกรวดหิน',st_mud:'เดินบนโคลน',st_leaves:'เดินบนใบไม้แห้ง',st_water:'เดินในน้ำตื้น',st_snow:'เดินบนหิมะ',st_stairs:'เดินขึ้นบันไดไม้',
  sw_sword:'ฟันกระบี่',sw_staff:'กวัดแกว่งไม้พลอง',sw_punch:'ต่อยหมัด',sw_kick:'เตะ',hit_slash:'คมกระบี่โดนเนื้อ',hit_hack:'ฟันฉับ',hit_strike:'ตีด้วยไม้',hit_punch:'หมัดโดนตัว',hit_crush:'หมัดหนักโดนตัว',hit_pierce:'แทงหรือพลังเจาะโดนเป้า',hit_clash:'คมกระบี่ปะทะผิวแข็ง',hit_block:'ปัดป้อง',hit_leather:'กระแทกเบาโดนตัว',hit_mail:'โดนเกราะโซ่',
  unsheathe:'ชักกระบี่',sheathe:'เก็บกระบี่',thud_s:'ร่างเล็กล้ม',thud_m:'ร่างกลางล้ม',thud_b:'ร่างใหญ่ล้ม',cast_fire:'รวมพลังไฟ',cast_fire2:'รวมพลังไฟแรง',imp_fire:'ไฟโดนเป้า',imp_fire2:'ไฟระเบิดกลุ่ม',fireball:'ปล่อยลูกไฟ',
  cast_earth:'รวมพลังศิลา',cast_earth2:'รวมพลังศิลาแรง',imp_earth:'หินกระแทก',imp_earth2:'หินถล่มกลุ่ม',stoneshot:'ปล่อยก้อนหิน',cast_air:'รวมพลังลมและสายฟ้า',cast_air2:'ปล่อยคมลม',imp_air:'ลมและสายฟ้าโดนเป้า',imp_air2:'ลมกระแทกแรง',shockbolt:'ปล่อยสายฟ้า',
  cast_water:'รวมพลังน้ำและน้ำแข็ง',cast_water2:'รวมพลังน้ำแรง',imp_water:'น้ำและน้ำแข็งโดนเป้า',imp_water2:'น้ำแข็งแตก',waterbolt:'ปล่อยพลังน้ำ',cast_heal:'วิชารักษา',cast_heal2:'วิชารักษาแรง',imp_heal:'พลังรักษาห่อหุ้มตัว',qibolt:'ปล่อยดัชนีปราณ',buff:'พลังห่อหุ้มตัว',ward:'เกราะปราณ',cure:'ชามสวดเสียงก้อง ดูดซับปราณ',thunder:'ฟ้าร้อง',
  wolf_call:'หมาป่าหอน',wolf_atk:'หมาป่าขู่จู่โจม',wolf_hurt:'หมาป่าร้องเจ็บ',wolf_die:'หมาป่าร้องตาย',bear_call:'หมีคำราม',bear_atk:'หมีจู่โจม',bear_hurt:'หมีร้องเจ็บ',bear_die:'หมีร้องตาย',boar_call:'หมูป่าร้อง',boar_atk:'หมูป่าจู่โจม',boar_hurt:'หมูป่าร้องเจ็บ',boar_die:'หมูป่าร้องตาย',
  cat_call:'แมวป่าขู่',cat_atk:'แมวป่าจู่โจม',cat_hurt:'แมวป่าร้องเจ็บ',cat_die:'แมวป่าร้องตาย',rat_call:'สัตว์เล็กร้องจี๊ด',rat_atk:'สัตว์เล็กจู่โจม',rat_hurt:'สัตว์เล็กร้องเจ็บ',rat_die:'สัตว์เล็กร้องตาย',snake_call:'งูขู่ฟ่อ',snake_atk:'งูฉก',snake_hurt:'งูร้องเจ็บ',snake_die:'งูร้องตาย',
  troll_call:'สัตว์ใหญ่คำรามลึก',troll_atk:'สัตว์ใหญ่จู่โจม',troll_hurt:'สัตว์ใหญ่ร้องเจ็บ',troll_die:'สัตว์ใหญ่ร้องตาย',drag_call:'ราชสีห์คำราม',drag_atk:'ราชสีห์จู่โจม',drag_hurt:'ราชสีห์ร้องเจ็บ',drag_die:'ราชสีห์ร้องตาย',croc_call:'จระเข้คำรามต่ำ',croc_hurt:'จระเข้ร้อง',
  gull:'นกใหญ่ร้องแหลม',crow:'การ้อง',wingbeat:'ปีกใหญ่กระพือ',smallwings:'ปีกเล็กกระพือ',dogbark:'สุนัขเห่า',hiss:'เสียงฟ่อ',breath:'หายใจหอบ',lp_stream:'ลำธารไหล (ลูป)',lp_river:'แม่น้ำบนเขา (ลูป)',lp_lake:'น้ำกระเพื่อมริมบึง (ลูป)',lp_windopen:'ลมพัดทุ่งหญ้า (ลูป)',
  lp_windhigh:'ลมบนภูเขา (ลูป)',lp_windforest:'ลมพัดป่า (ลูป)',lp_night:'จิ้งหรีดกลางคืน (ลูป)',lp_frogs:'กบร้องที่บึง (ลูป)',lp_market:'ผู้คนในตลาด (ลูป)',lp_rain:'ฝนตก (ลูป)',bird_day:'นกร้องกลางวัน',bird_dawn:'นกร้องยามเช้า',owl:'นกฮูก',rooster:'ไก่ขัน',chickens:'ไก่',cow:'วัว',sheep:'แกะ',horse:'ม้าร้องและม้าวิ่งผ่านตัว',
  leaves:'ลมพัดใบไม้',creaktree:'ต้นไม้ลั่น',anvil:'ตีเหล็กบนทั่ง',hammer:'ค้อนตีเหล็กไกลๆ',crackle:'ไฟปะทุ',coins:'เหรียญกระทบกัน',coinpick:'หยิบเหรียญ',door:'ประตูไม้',doorheavy:'ประตูไม้หนัก',gate:'ประตูเหล็ก',packopen:'เปิดหัวเข็มขัดถุงหนัง',packclose:'ปิดหัวเข็มขัดถุงหนัง',rustle:'ผ้าขยับ',
  pickup:'หยิบของ',drop:'ถุงหนังวางลง',eq_cloth:'สวมเสื้อผ้า',eq_leather:'สวมชุดหนัง',eq_mail:'สวมเกราะโซ่',cork:'เปิดจุกขวดโอสถ',drink:'ดื่มโอสถ',eat:'กินผลไม้',scroll:'คลี่คัมภีร์',bookopen:'เปิดหนังสือ',pageturn:'พลิกหน้าหนังสือ',mapunfold:'คลี่แผนที่',chestopen:'เปิดหีบ',tradedone:'ซื้อขายสำเร็จ',
  levelup:'พิณเลื่อนขั้น',questdone:'พิณภารกิจสำเร็จ',tick:'เกราะไม้เคาะเบา',tap:'เคาะกล่องไม้',talk:'สนทนา',slain:'ระฆังมือเสียงต่ำ',wake:'ระฆังมือเสียงใส',quick:'หยิบของเร็ว',
  st_wet:'เดินบนดินเปียก',wade:'น้ำกระเซ็นเบาตอนลุยน้ำ',splash:'น้ำกระเซ็นแรง',plop:'ของตกน้ำดังจ๋อม',swish:'ลมวูบตอนขยับตัวหรือหันตัว',twirl:'ลมหมุนตอนกระบี่พาลอยขึ้น',twirls:'ลมหมุนเบา',hum_hurt:'คนร้องเจ็บ',fhurt:'ผู้หญิงร้องเจ็บ',fdie:'ผู้หญิงร้องตอนตาย',hum_die:'คนร้องตอนตาย',hum_atk:'คนตะโกนตอนออกแรงตี',
  frog:'กบร้อง',bat:'ค้างคาว',tp_out:'พลังเคลื่อนย้ายพาหายไป',tp_in:'พลังเคลื่อนย้ายพามาถึง',fizzle:'ไฟมอดดับ มีไอน้ำฉ่า (ทะลวงล้มเหลว)',pour:'รินน้ำ',bellows:'เป่าเตาหลอม',grind:'ลับคมกระบี่บนหินลับ',discard:'อาวุธตกพื้น',chestclose:'ปิดหีบไม้',quill:'พู่กันเขียนบนกระดาษ'};
 /* ฟังเสียงชุดนี้ทีละเสียงจากเมนูผู้พัฒนา (F8 ดนตรีจีนโบราณและเสียงรอบตัว) ใส่หูฟังฟังซ้ายขวาได้ตามกฎเหล็กข้อ 20 */
 const SCNTH={anvil:'ตีเหล็ก (เมืองหลวง)',hammer:'ค้อนตีเหล็กไกลๆ (เมืองหลวง)',bellows:'เป่าเตาหลอม (เมืองหลวง)',grind:'ลับคมกระบี่ (เมืองหลวง)',frog:'กบร้องจากริมน้ำที่ใกล้ที่สุด',bat:'ค้างคาว (หุบเขาและเทือกเขา)',coins:'เหรียญซื้อขาย (เมืองหลวง)',door:'ประตูร้าน (เมืองหลวง)',horse:'ม้าร้องและม้าวิ่งผ่านตัว (เมืองหลวงและนคร)',drum:'กลองหอเมืองและกลองสำนัก',bell:'ระฆังเมืองและระฆังสำนัก',chickens:'ไก่ (หมู่บ้าน)',rooster:'ไก่ขัน (หมู่บ้าน)',dogbark:'หมาเห่า (หมู่บ้าน)',cow:'วัว (หมู่บ้าน)',sheep:'แกะ (หมู่บ้าน)',smith:'ร้านตีเหล็กลุงหวัง (หมู่บ้าน)',bird:'นก',crow:'กา',leaves:'ลมพัดใบไม้',creak:'ต้นไม้ลั่น',wings:'ปีกใหญ่กระพือ (เทือกเขา)',practice:'ศิษย์ซ้อมกระบี่ (สำนักกระบี่)',muyu:'มู่อวี๋เคาะจังหวะสวดมนต์ (อารามวัชระ)'};
 const fxMenuItems=()=>[{t:'รอบที่ 5 รวมพลังสายฟ้า 3 วินาที แล้วฟ้าผ่าเปรี้ยง 3 ชั้น เป้าทางขวา',r5:'thunder'},{t:'รอบที่ 5 รวมพลังไฟ 3 วินาที ไฟวิ่งวูบแล้วระเบิดบึ้ม เป้าทางขวา',r5:'fire'},{t:'รอบที่ 5 รวมพลังพายุหิมะ 2 วินาที แล้วน้ำแข็งแตก เป้าทางขวา',r5:'ice'},{t:'รอบที่ 5 ชักกระบี่ เช้งงง แล้วฟัน',r5:'sword'},{t:'รอบที่ 5 ลมพัดระลอกยาว 5 ถึง 8 วินาที ค่อยๆ จาง',r5:'gust'},{t:'รอบที่ 5 พายุหุบเขาหมาป่า แล้วเหลือใบไผ่เสียดสี',r5:'storm'},{t:'รอบที่ 5 บอสคำราม ฆ้องหวาดกลัว ทางซ้าย',r5:'roar'}].concat(Object.keys(SCNTH).map(k=>({t:'เสียงชีวิตในเขต '+SCNTH[k]+' ดังจากทิศสุ่มรอบตัว',sc:k}))).concat(['fire','earth','air','water','heal'].map(e=>({t:'เสียงวิชา 3 จังหวะ ธาตุ'+({fire:'ไฟ',earth:'ดินและศิลา',air:'ลมและสายฟ้า',water:'น้ำและน้ำแข็ง',heal:'รักษา'})[e],el:e})),
  Object.keys(MVOX).map(k=>({t:'เสียงอสูร '+((MD[k]&&MD[k].n)||k)+' ครบ 5 แบบ ร้อง จู่โจม เจ็บ ตาย หายใจ ทางขวา',mv:k})),
  Object.keys(SEQ).map(k=>({t:'เสียงหลายจังหวะ '+(SEQTH[k]||k),sq:k})));
 const SEQTH={tpin:'พลังเคลื่อนย้ายพามาถึง (ถูกเรียกตัว ผู้ติดตามมาข้างกาย)',tpout:'ส่งพลังเคลื่อนย้ายดึงตัวคนอื่น',bagopen:'เปิดกระเป๋า ปลดหัวเข็มขัด เปิดถุง ล้วงหาของ',bagclose:'ปิดกระเป๋า',potion:'เปิดจุกขวดแล้วดื่มโอสถ',eat:'กินผลไม้ สมุนไพร หรือของกิน',sip:'ดื่มน้ำค้างวิญญาณ',brew:'ปรุงโอสถ รินน้ำลงหม้อ',rod:'เหวี่ยงเบ็ดลงน้ำ',tankput:'ปล่อยปลาลงตู้',teleport:'เคลื่อนย้าย หายไปแล้วมาถึง',fishget:'ได้ปลา น้ำกระเซ็น',craft:'สร้างของ ตีเหล็ก 3 ครั้ง',die:'เจ้าตาย ร้องแล้วร่างล้มลง'};
 const fxMenuDo=x=>{if(!x||!(x.sc||x.el||x.mv||x.sq||x.r5))return false;const c=waCtx();if(!c){say('เสียงยังไม่พร้อม กดปุ่มใดก็ได้หนึ่งครั้งก่อน');return true}
  if(x.r5){const A5=HOOK.R5A;if(!A5)return true;const fake={k:'wolf',x:S.x+DX[(S.f+2)%8]*5,y:S.y+DY[(S.f+2)%8]*5,vt:0,hp:1,z:''};const ids={thunder:'thunderfall',fire:'firestorm',ice:'blizzard',sword:'skysword'};
   if(ids[x.r5]){const id=ids[x.r5],k=SK[id];skWant5(id,k);if(x.r5==='sword'){SKS.sw.out=false;HOOK.skFx('air',id,k,{x:fake.x,y:fake.y})}else{HOOK.skFx('charge',id,k,{dur:k.ct||2});setTimeout(()=>{try{HOOK.skFx('air',id,k,{x:fake.x,y:fake.y});setTimeout(()=>{try{const el=elOf(id,k);envPlay(one(el==='fire'?'imp_fire2':el==='ice'?'iceshat':'imp_air2'),{g:.8,pan:.7})}catch(e){}},350)}catch(e){}},(k.ct||2)*1000)}return true}
   if(x.r5==='gust'||x.r5==='storm'){knWant(['r_lp_windopen_1','r_lp_windhigh_1','r_leaves_1','r_leaves_2']);if(!gust(x.r5==='storm'?AMBP.w:AMBP.re))say('กำลังเตรียมเสียง กด Enter อีกครั้ง');return true}
   if(x.r5==='roar'){mvWant('king');knWant(rs('gong'));const m={k:'king',x:S.x+DX[(S.f+6)%8]*6,y:S.y+DY[(S.f+6)%8]*6,vt:0};HOOK.bossFx('roar',m);return true}return true}
  if(x.sq){if(!seqPlay(x.sq,1))say('กำลังเตรียมเสียง กด Enter อีกครั้ง');return true}
  if(x.sc){if(!scnPlay(x.sc,(zoneAt(S.x,S.y)||{}).id)){knWant(rs(({smith:'anvil',bird:'bird_day',creak:'creaktree',wings:'wingbeat',practice:'sw_sword'})[x.sc]||x.sc),1);say('กำลังเตรียมเสียง กด Enter อีกครั้ง'+(/^(anvil|bellows|grind|smith|frog)$/.test(x.sc)?' (เสียงนี้ดังจากจุดจริงในเขตของมันเท่านั้น)':''))}return true}
  if(x.el){const id=({fire:'firestorm',earth:'rockfall',air:'thunderfall',water:'mist',heal:'heal1'})[x.el],k=SK[id]||{rng:5,m:1.5,heal:x.el==='heal'?.3:0};skWant(id,k);if(!skPlay3(id,k,{pan:.6},false))say('กำลังเตรียมเสียง กด Enter อีกครั้ง');else if(!k.heal)setTimeout(()=>{try{posCue('cast',S.x+3,S.y,{id,m:1.5})}catch(e){}},0);return true}
  const v=MVOX[x.mv];mvWant(x.mv);const fake={k:x.mv,x:S.x+4,y:S.y,vt:0};let i=0;const p={g:1,pan:.7,lp:0};
  MVT.forEach((t,j)=>setTimeout(()=>{try{fake.vt=0;if(mvPlay(fake,t,p,0))i++}catch(e){}},j*1600));return true};
 const fxDiag=()=>{const pr=[];Object.keys(MD).forEach(k=>{const v=MVOX[k];if(!v)pr.push('เสียงอสูร: '+k+' ไม่มีชุดเสียง');else MVT.forEach(t=>{if(!v[t]||!rs(v[t]).length)pr.push('เสียงอสูร: '+((MD[k]&&MD[k].n)||k)+' ไม่มีเสียง'+MVTH[t])});if(!MSIZE[k])pr.push('เสียงเท้าอสูร: '+k+' ไม่มีขนาดตัว')});
  Object.keys(FT).forEach(k=>{if(KN.pack&&!FT[k].length)pr.push('เสียงเท้า: พื้น '+k+' ไม่มีไฟล์เสียงจริง')});Object.keys(FSURF).forEach(k=>{if(!FT[FSURF[k].set])pr.push('เสียงเท้า: พื้น '+k+' ชี้ไปชุดที่ไม่มี')});
  Object.keys(SK).forEach(id=>{const k=SK[id];if(k.passive)return;const C=SKC(id,k);[C.ch,C.rel,C.imp].forEach(x=>{if(x&&KN.pack&&!rs(x).length)pr.push('เสียงวิชา: '+k.n+' ไม่มีไฟล์ '+x)})});
  Object.keys(SCN).forEach(k=>{if(!Z.some(z=>z.id===k)&&!/^(c[mliqgs]|fb|fs)$/.test(k))pr.push('เสียงชีวิตในเขต: ไม่มีเขต '+k)});/* cm cl ci cq cg cs คือย่านในเมืองหลวง fb fs คือป่าใหม่ ไม่ใช่เขตแยก */
  CREAK.concat(IMP.plate).forEach(n=>{if(KN.pack&&!KN.url[n])pr.push('เสียงพื้นไม้หรือเกราะ: ไม่มีไฟล์ '+n)});
  Object.keys(SEQ).forEach(k=>SEQ[k].forEach(a=>{if(KN.pack&&!knExp(a[0]).length)pr.push('เสียงหลายจังหวะ: '+k+' ไม่มีไฟล์ '+a[0])}));
  if(KN.pack)Object.keys(ROLE).forEach(r=>{const R=ROLE[r];if(!R.kn&&!R.knf&&!KN_SILENT[r])pr.push('หน้าที่เสียง '+r+' ไม่มีเสียงจริง')});
  if(SYN.n)pr.push('ระบบเสียง: มีเหตุการณ์ที่หาเสียงจริงไม่ได้ '+SYN.n+' ครั้ง ล่าสุด '+SYN.last);
  return{wind:WIND.on,windLvl:WIND.lvl,windErr:WIND.err,imp:SPA.imp,mstep:SPA.mstep,chg:SPA.chg,br:SPA.br,seq:SPA.seq||0,scn:SCNT.n,scnLast:SCNT.last,vm:{n:VM.n,peak:VM.peak,drop:VM.drop},kq:{q:KQ.q.length,busy:KQ.busy,n:KQ.n,ev:KQ.ev,sec:Math.round(KQ.sec),fail:Object.keys(KQ.fail).length},syn:SYN.n,problems:pr.concat(waterDiag())}};
 CHK.push(()=>{const o=[],D=fxDiag();if(D.windErr)o.push('ลมบนฟ้า: ตัวเล่นเสียงลมเคยผิดพลาด');if(S.fl&&ambOn&&!document.hidden&&waCtx()&&KN.buf['r_lp_windhigh_1']&&!WIND.on)o.push('ลมบนฟ้า: ขี่กระบี่อยู่แต่ไม่มีเสียงลม');
  if(!S.fl&&!(S.alt>0)&&WIND.lvl>0){if(!WIND.gT)WIND.gT=Date.now();else if(Date.now()-WIND.gT>1500)o.push('ลมบนฟ้า: ลงพื้นแล้วแต่เสียงลมยังตั้งค่าดังอยู่')}else WIND.gT=0;/* รอบ 202 (B202-01): ตัวตั้งเสียงลมเดินทุก 150 มิลลิวินาที ตัวตรวจที่มาตรงช่วงสั้นๆ หลังลงพื้นจึงเคยฟ้องผิด ตอนนี้ฟ้องเมื่อเห็นค้างสองรอบติดกันเท่านั้น */const c=waCtx();if(c&&vmCount(c)>48)o.push('เสียงซ้อน: เสียงเล่นพร้อมกันเกิน 48 เสียง');/* รอบ 105: เพดานจริงของเสียงซ้อนคือ 48 (ฝนกระบี่หลายเล่ม) ตัวตรวจเดิมใช้ 32 ไม่ตรงกับเพดานที่ออกแบบ */
  if(AC&&KQ.q.length&&!KQ.busy&&Date.now()-KQ.t>8000)o.push('ระบบเสียง: คิวถอดรหัสเสียงค้าง '+KQ.q.length+' เสียง');if(KQ.sec>KQ.max*3)o.push('ระบบเสียง: ถอดรหัสเสียงค้างไว้มากเกินไป หน่วยความจำอาจเต็ม');return o.concat(D.problems)});
 /* ---------- 6) ปิดเสียงสังเคราะห์เดิมทั้งหมด (Oscillator / noise / beep) ---------- */
 let bpT=0;beep=function(f,d,v){try{if(v!=null&&v<.01)return;const t=Date.now();if(t-bpT<90)return;bpT=t;if(f===250||f===350)play('whoosh',.25);else play('button',.35)}catch(e){}};
 /* ---------- 7) ผูกเหตุการณ์ในเกมกับหน้าที่เสียง ---------- */
 const skRole=(id,k)=>{if(ROLE['sk_'+id])return 'sk_'+id;return k&&k.heal?'heal':k&&k.buff?'buff':k&&k.rng>2?'spell':'swoosh'};
 const NPCROLE=id=>{const b=id.replace(/_[1-4]$/,'').replace(/^tailorc$/,'tailor').replace(/^(vwarp|circle)$/,'warp').replace(/^(elder[1-4])$/,'elder').replace(/^forge$/,'smith').replace(/^royalarm$/,'armor').replace(/^(alch|herb2)$/,'herb').replace(/^trade$/,'exch');return ROLE['n_'+b]?'n_'+b:'n_gen'};
 const MONR={rab:'m_rab',fox:'m_fox',boar:'m_boar',pboar:'m_pboar',snake:'m_snake',bsnake:'m_bsnake',wolf:'m_wolf',bear:'m_bear',king:'m_king',leo:'m_leo',ape:'m_ape',phx:'m_phx',lion:'m_lion'};Object.keys(GV).forEach(k=>{MONR[k]=MONR[GV[k].b]});window.__MONR=MONR;/* รอบ 141: ให้อสูรที่สร้างทีหลัง (ราชันอสูรโลกใบเล็ก) ยืมเสียงตัวต้นแบบ */
 const AUTO=[[/fire|boom|bomb|burst|explod/,'explosion'],[/heal|med|recover|qi/,'spell'],[/hit|attack|slash|cut/,'swoosh'],[/clash|block|parry/,'clash'],[/walk|step|run/,'steps'],[/click|select|menu|btn|ui/,'button'],[/coin|gold|buy|sell|shop/,'buy'],[/get|pick|loot|item/,'pick'],[/die|dead|lose/,'die'],[/win|up|success|done|quest/,'levelup'],[/roar|growl|beast|mon/,'roar'],[/wind/,'wind'],[/water|river|rain/,'water'],[/bird/,'bird'],[/night|insect|cricket|cicada/,'cricket']];
 const MI2={step:0,/* เสียงเท้า: 0 = ไม่จำกัด เดิน 1 ก้าวมีเสียง 1 ครั้งเสมอ (เดิม 380 ทำให้ดังได้ไม่เกิน 1 ครั้งต่อ 0.38 วินาที ดังช้ากว่าก้าวจริง) ก้าวใหม่ตัดหางเสียงก้าวเก่าเองจึงไม่ซ้อนกัน */hit:200,cast:200,hurt:350,pick:150,bump:300,open:120,buy:150};Object.assign(MI,MI2);
 ['wolf','bear','king','lion','leo','ape','phx','pboar'].concat(Object.keys(GV)).forEach(k=>{VD[k]=2.5});['bsnake','fox','snake','boar','rab'].forEach(k=>{VD[k]=1});['bird','cricket','cicada','owl','wind','windh','water'].forEach(k=>{VD[k]=3.5});
 const OWNER={};
 /* ===== ตัวจ่ายเสียงตัวเดียว แยกสองทางอิสระ ไม่ใช้ตัวนับหรือด่านร่วมกัน =====
  ทางผู้เล่น: ฝีเท้า ชน เปิดเมนู หยิบ ซื้อ ต่อสู้ ถูกตี เลื่อนขั้น ตาย นั่งสมาธิ ผ่านเฉพาะตัวหน่วง MI ของแต่ละเสียง
  ทางรอบข้าง: ผู้คน อสูร และธรรมชาติ ผ่านด่านของตัวเอง (โหมดข้อความเงียบ ระยะ ช่วงห่าง voice) ไม่แตะทางผู้เล่น
  เสียงรอบข้างที่เกิดจากการกระทำของผู้เล่น (ชน ผู้คน ส่งค่า v=1.01) ข้ามด่านได้ */
 const AMBK={bird:1,owl:1,cricket:1,cicada:1,wind:1,windh:1,water:1};
 const isWorld=k=>/^npc_/.test(k)||!!MONR[k]||!!AMBK[k];
 const WG={npc:0,mon:0};
 let LVQ=0,LVB=0;const GENQ={},GENB={},GENR={pick:'pick',buy:'buy'};const genAct=c=>{try{if((HOOK.lq|0)>0||(HOOK.uq|0)>0)return;if(Date.now()-(GENB[c]||0)<400)return;clearTimeout(GENQ[c]);GENQ[c]=setTimeout(()=>{GENQ[c]=0;mpAct(c)},120)}catch(e){}};/* รอบ 222 ส่วนที่ 9: GENQ = รหัสเก็บของหรือซื้อที่รอส่ง GENB = เวลาที่มีเหตุการณ์ใช้รหัสของตัวเองแทน (คนรอบตัวได้ยินเสียงเดียวกับเจ้า ไม่ซ้อนสองเสียง) *//* LVQ = เสียงเลื่อนขั้นที่รอเล่น LVB = เวลาที่มีเหตุการณ์ใช้เสียงของตัวเองแทนเสียงเลื่อนขั้น */
 const sfxPlayer=(k,dv)=>{const t=Date.now();if(MI[k]){if(t-(lastT[k]||0)<MI[k])return;lastT[k]=t}
  switch(k){
   case'step':return stepPlay();/* เดิน 1 ก้าว = เสียงเท้า 1 ครั้งทันที ดูส่วน FOOT */
   case'bump':mpAct('bump');return play('bump',.8);case'pbump':if(window.__WB192){window.__WB192.pb();return}mpAct('bump');return play('bump',.8);/* รอบ 192: เดินชนคน เสียงไหล่กระทบเสื้อผ้า */case'climbno':if(window.__WB192){window.__WB192.cn();return}mpAct('bump');return play('bump',.8);/* รอบ 192: ปีนต่อไม่ได้ เท้ากระแทกพื้น */
   case'doorclose':mpAct('doorc');return play('doorclose',.85);/* รอบ 192: เดิมตกไปตัวเดาชื่อ (close มีคำว่า lose) เล่นเสียงตาย */case'heal':return play('heal',.9);/* รอบ 192: เดิมตัวเดาชื่อเล่นเสียงยิงปราณ */case'coinpour':mpAct('cpour');return play('coinpour',.9);case'cpourq':return play('coinpour',.9);/* รอบ 222 ส่วนที่ 9: ชื่อลงท้าย q = เงินหรือของที่เข้ากระเป๋าเอง (ศิษย์กลับจากงาน) ได้ยินคนเดียว *//* รอบ 192: เดิมตัวเดาชื่อเล่นเสียงซื้อของ */
   case'rare':return play('rare',.9);case'scroll':return play('scroll',.85);case'slotset':return play('slotset',.85);case'tap':return play('toggle',.5);case'drink':return play('sip',.85);/* รอบ 192: ชื่อเหล่านี้เดิมไม่มีกรณีของตัวเองจึงเงียบ */
   case'tp_in':mpAct('tpin');return seqPlay('tpin',1);case'tp_out':mpAct('tpo');return seqPlay('tpout',1);/* รอบ 192: เดิมเงียบ */
   case'wear':if(Date.now()-((window.__Q9IQ&&window.__Q9IQ.t)||0)<350)return;return play('wear',.8);/* รอบ 192: เดิมเงียบ ไอเทมเพิ่งดังเสียงของตัวเอง (ถอดเข้ากระเป๋า) ไม่ซ้อนเสียงสวม */
   case'open':return play('open',.9);case'door':mpAct('door');return play('door',.85);/* รอบ 222 ส่วนที่ 8: ผ่านประตูที่ไม่มีเสียงประจำสถานที่ */case'soulset':mpAct('soulset');return seqPlay('soulset',.85)||play('slotset',.85);/* รอบ 222 ส่วนที่ 8: ฝังวิญญาณ */
   case'pick':genAct('pick');return play('pick',1);case'pickq':return play('pick',1);
   case'buy':genAct('buy');return play('buy',1);case'buyq':return play('buy',1);
   case'levelup':if(t-LVB<300)return;clearTimeout(LVQ);LVQ=setTimeout(()=>{LVQ=0;try{play('levelup',1)}catch(e){}},70);return;/* รอบ 222 ส่วนที่ 9: เสียงสำเร็จทั่วไปได้ยินคนเดียว รหัส lvl ส่งตอนทะลวงขั้นสำเร็จเท่านั้น (A.brk และทัณฑ์สายฟ้า) *//* รอ 0.07 วินาที ถ้ามีเหตุการณ์ที่มีเสียงของตัวเองแทนเสียงเลื่อนขั้น (ได้ใจยุทธ์ ตำราลับ ดูดซับ เข้าสังกัด ใส่ปลาลงตู้) ใช้เสียงนั้นเสียงเดียว ไม่ดังทับกัน */
   case'die':{const f9=VXF();mpAct(f9?'fdie':'die');seqPlay(f9?'fdie':'die',1)}setTimeout(()=>{try{play('die',.9)}catch(e){}},3900);/* รอบ 162: เสียงบอกว่าตายเล่นหลังร่างล้มจบ ไม่ทับเสียงร้อง */return;/* เจ้าตาย: ร้องแล้วร่างล้มลง แล้วจึงเสียงตาย ไม่ดังทับกัน */
   case'climbup':mpAct('climb');return play('climbup',.9);case'climbdn':mpAct('climbd');return play('climbdn',.9);case'summit':mpAct('summit');return play('summit',1);
   case'med':mpAct('med');return play('medstart',.9);/* เริ่มนั่งสมาธิ: ระฆังเบาๆ แล้วเสียงรอบตัวค่อยๆ จาง (เสียงเดียว ไม่มีเสียงอื่นซ้อน) */
   case'bagopen':mpAct('bag');return seqPlay('bagopen',.9)||play('bagopen',.9);case'bagmove':return play('bagmove',.55);case'stow':mpAct('stow');return play('bagmove',.55);/* รอบ 222 ส่วนที่ 9: ฝากเบิกของในคลังและถอดวิญญาณเข้ากระเป๋า คนรอบตัวได้ยิน (เลื่อนดูของในกระเป๋ายังได้ยินคนเดียว) *//* เปิดกระเป๋า: ปลดหัวเข็มขัด เปิดถุง ล้วงหาของ ยาวราว 1 วินาที */
   case'toggle':return play('toggle',.5);/* เปิดปิดตัวเลือก และปุ่มตามสถานการณ์ขึ้นใหม่บนโทรศัพท์ */case'logout':return play('logout',1);
   case'hurt':mpAct(VXF()?'fhurt':'hurt');return;/* เสียงร้องเจ็บของเจ้าดังตามหลังเสียงโดน ใน posCue mhit (ส่วน fx) */
   case'hit':case'cast':if(k==='cast'&&Date.now()-rodT<400)return;if(k==='hit'&&window.__WKHIT&&window.__WKHIT())return;return play(k==='hit'?'swoosh':'spell',.9);
  }
  if(/^cap[a-z]+$/.test(k)&&SEQ[k]){mpAct(k);return seqPlay(k,dv==null?1:dv)}/* PATCH 34 เสียงกิจกรรมเมืองหลวง ส่งรหัสให้ผู้เล่นอื่นได้ยินด้วย */
  for(const x of AUTO)if(x[0].test(k))return play(x[1],Math.max(.2,dv))};
 const sfxWorld=(k,dv,forced,p)=>{const o={world:1};if(Number.isFinite(p)&&p)o.pan=Math.max(-.9,Math.min(.9,p));/* p = ต้นเสียงอยู่ซ้าย (-) หรือขวา (+) */
  if(!forced){const nw=Date.now(),q=!!S.quiet;/* กฎเหล็กหมวด 2: เปิดเมนูแล้วเสียงรอบตัว (ผู้คน อสูร ธรรมชาติ) ยังดังตามปกติ */
   if(/^npc_/.test(k)){if(q||dv<.84||nw-WG.npc<8000)return;WG.npc=nw}
   else if(MONR[k]){if(q||dv<.43||nw-WG.mon<6000)return;WG.mon=nw}
   if(nw-(WG.any||0)<5000)return;if(VD[k]&&!voice(VD[k]))return;WG.any=nw}
  switch(k){
   case'bird':return play('bird',Math.max(.2,dv),o);
   case'owl':return play('owl',Math.max(.2,dv),o);
   case'cricket':return play('cricket',Math.max(.2,dv),o);case'cicada':return play('cicada',Math.max(.2,dv),o);
   case'wind':return play('wind',Math.max(.2,dv),o);case'windh':return play('windh',Math.max(.2,dv),o);
   case'water':return play('water',Math.max(.2,dv),o);
  }
  if(MONR[k])return play(MONR[k],Math.max(.2,dv),o);
  const rr=NPCROLE(k.slice(4));return play(rr,Math.max(.12,dv*.55),o)};
 sfx=function(k,p,v){try{const dv=v==null?1:v;if(isWorld(k))return sfxWorld(k,dv,v===1.01,p);return sfxPlayer(k,dv)}catch(e){}};
 /* ใช้วิชา: จำวิชาที่ใช้ เพื่อเลือกเสียงให้ตรงกับธาตุและประเภทของวิชา (รวมวิชารักษา/เกราะที่เกมเดิมไม่มีเสียง) */
 /* ใช้วิชา: เสียงวิชาลงทะเบียนเป็นตะขอ HOOK.skFx ส่วนรอบที่ 5 ขึ้นและลงกระบี่ HOOK.flyFx (เดิมห่อ useSlot และ A.fly ซ้อน ยุบรวมแล้ว กฎหมวด 6) */
 /* อ่านข้อความเหตุการณ์ในเกม เพื่อใส่เสียงให้เหตุการณ์ที่เกมเดิมไม่ได้เรียก sfx */
 let rodT=0;
 /* [regex, role, ตัดเสียงอื่นที่ยิงก่อนหน้า, ช่วงห่าง ms, หน่วงเวลาก่อนเล่น ms] อสูรตายใช้เสียงจริงตามตำแหน่งใน posCue mdie ไม่มีเสียงทั่วไปซ้อนแล้ว
    ปราบบอสหน่วง 1.3 วินาทีให้เสียงร้องตายจบก่อน ฟื้นที่ลานเกิดหน่วง 2.3 วินาทีให้เสียงตายจบก่อน */
 const SAYR=[[/^สังหาร .*\(บอส\)/,'bosskill',['pick'],0,1300],[/ฟื้นที่ลานเกิด/,'revive',null,0,2300],[/เกิดใหม่แล้ว$/,'bossSpawn'],
  [/^กินโอสถ/,'potion'],[/^กิน(?!โอสถ)/,'eat'],[/^ดื่ม/,'sip'],[/^ดูดซับ/,'absorb',['levelup']],[/^เรียนรู้ /,'scroll'],[/^เรียน .* สำเร็จ/,'learn',['buy']],
  [/^สวมใส่ /,'equip'],[/^สวม .*(เหล็ก|หยก|เกล็ด|ศิลา)/,'wearh'],[/^สวม /,'wear'],[/^สวม(หมวก|รองเท้า|เข็มขัด|กำไล|แหวน|สร้อยคอ) /,'wear'],[/^ถอด(?!วิญญาณ|รหัส|เสียง)/,'unequip'],[/^ทิ้งแล้ว/,'drop'],[/^ปิดเมนู/,'close'],[/ติดตั้งที่ปุ่ม \d/,'slotset'],
  [/^เกราะปราณสลายไป/,'shielddown'],[/^ทะลวงล้มเหลว/,'brkfail'],[/^เข้าสังกัด /,'horn',['levelup']],[/^(ยันต์ทำงาน|รักษาเรียบร้อย)/,'sigh',['spell']],
  [/^เคลื่อนย้ายสู่ /,'teleport',['spell']],[/^ทิ้งเบ็ดลงน้ำ/,'rod'],[/^ได้ปลา /,'fishget',['pick']],[/^เก็บเกี่ยว /,'harvest',['pick']],[/^ใส่ .* ลงตู้ปลา/,'tankput',['levelup']],
  [/^(ขายปลา|รับค่าชมตู้ปลา)/,'coinpour',['buy']],[/^ขายแล้ว/,'sell',['buy']],[/^ประมูลสำเร็จ/,'gavel',['buy']],[/^สร้าง โอสถ.* สำเร็จ/,'brew',['buy']],[/^สร้าง .* สำเร็จ/,'craft',['buy']],
  [/^เข้าสู่ (สำนัก|หุบเขาโอสถ|อาราม)/,'sectenter'],[/^(คู่มือเกม|คู่มือปุ่ม|บันทึกการอัพเดท) /,'page',['open']],[/^(หมวด .* เรียงจาก|รายละเอียดอัพเดทที่ )/,'pageflip',['open']],
  [/^(เปิด|ปิด)การใช้ทักษะอัตโนมัติ|^โหมดข้อความเงียบ|^เสียงบรรยากาศ|^เสียงพูดของเกม/,'toggle'],[/^ลุกขึ้นจากการนั่งสมาธิ/,'situp'],
  [/^ได้รับ: .*(แก่นวิญญาณ|กระบี่|เกราะ|แผงคอ|เขี้ยวราชา|ดีงู|เขี้ยวทองคำ)/,'rare'],[/ยินดีต้อนรับสู่มรรคาเซียนออนไลน์/,'login'],[/แก้ไขอัตโนมัติแล้ว/,'purge'],[/^ฝึกฝนจากการต่อสู้ ได้ใจยุทธ์|^ปลดล็อกตำราลับ/,'achv',['levelup'],1500]];
 /* การกระทำที่ผู้เล่นอื่นควรได้ยิน (หน้าที่เสียง -> รหัสการกระทำ ส่วน MP) */
 const SAYM={potion:'pill',eat:'eat',sip:'sip',revive:'rsp',revivef:'frsp',unwear:'unwear',situp:'up',door:'door',doorclose:'doorc',teleport:'tp',craft:'cft',brew:'brew',rod:'rod',fishget:'fish',equip:'equip',wear:'wear',wearh:'wearh',unequip:'uneq',scroll:'scroll',learn:'learn',sell:'sell',coinpour:'cpour',gavel:'gavel',harvest:'harv',drop:'drop',absorb:'absorb',tankput:'tank',bosskill:'bosskill',shielddown:'shdown',brkfail:'brkfail',horn:'join',sigh:'heal',sectenter:'sect',rare:'rare',bagclose:'bagc'};
 /* ===== รอบที่ 13: ทะเบียนเสียงการกระทำที่ผู้เล่นอื่นต้องได้ยิน (กฎผู้บงการ: ได้ยินทุกการกระทำ ไม่ว่าจะเดิน เหาะ หรือทำอะไร) =====
    ACTREG = รหัสทั้งหมดที่ส่งได้ (ตรงกับรหัสในช่อง a ของตำแหน่งออนไลน์) ACTRX = รหัสที่ฝั่งรับสร้างเอง ไม่ส่ง
    ACTMAP = หน้าที่เสียงของเจ้า -> รหัสที่ส่งให้ผู้เล่นอื่น / ACT_EXEMPT = หน้าที่เสียงที่ไม่ต้องส่ง เพราะเป็นเสียงเมนู หน้าจอ ระบบ หรือส่งทางอื่นอยู่แล้ว (ฝีเท้าตามตำแหน่ง วิชาตามธาตุ เสียงโลกรอบตัว)
    เพิ่มหน้าที่เสียงใหม่เมื่อไร ต้องจัดเข้า ACTMAP หรือ ACT_EXEMPT ตัวตรวจ actRegistry จะแจ้งถ้าลืม */
 const ACTREG=['kfire','kearth','kair','kwater','ksword','kfist','kqi','kheal','kbuff','fly','land','med','up','pick','bag','drink','lvl','die','rev','rsp','frsp','climb','climbd','eat','sip','pill','brew','cft','rod','tank','door','hurt','fhurt','fdie','tp','tpo','craft','fish','eq','coin','scroll',
  'trcloud','trcharge','trstrike','capdone','capinn','captea','caplib','capshop','cappoi','caparena','capwin','caplose','bump','summit','brkfail','shdown','join','heal','rare','bosskill','mkill','sect','bagc',
  'buy','sell','cpour','gavel','learn','absorb','equip','wear','wearh','uneq','unwear','harv','drop','doorc','soulset','stow','turn'];/* รอบ 222 ส่วนที่ 9: รหัสแยก (coin eq scroll pick lvl door เดิมยังรับได้) */
 const ACTRX=['tpin','mwtpin'];const ACT_PRIV=['rare','sect','swpt'];window.__ACTPRIV=c=>typeof c==='string'&&(ACT_PRIV.indexOf(c)>=0||/^pb/.test(c));/* รอบ 222 ส่วนที่ 10 (ผู้บงการสั่ง 12 ธ.ค. 2569 20:24): เสียงเข้าเขตสำนัก หุบเขาโอสถ และอาราม (รหัส sect) กลับมาได้ยินคนเดียวเหมือนเดิม และแต้มสงครามสำนักที่เข้ากระเป๋าเองตอนเจ้า ศิษย์ หรือสัตว์อสูรฆ่าอสูร (รหัส swpt เสียงเหรียญลงถุง) ได้ยินคนเดียว ตามคำสั่ง 18:27 *//* รอบ 222 ส่วนที่ 9 (ผู้บงการสั่ง 12 ธ.ค. 2569 18:27 แทนรายการได้ยินคนเดียวของรอบ 213): การกระทำทุกอย่างคนรอบตัวได้ยิน ได้ของ เงิน กระเป๋า สวมถอด ตำรา ทะลวงขั้น ประตู ประตูมิติ ประตูสำนัก แดนลับ พิธี เรียกออก เก็บ จับสัตว์อสูร ได้ยินคนเดียวเฉพาะสิ่งที่ไม่ใช่การกระทำ: เสียงแจ้งได้ของหายาก (rare ได้จากการตีอสูร) เสียงหายใจของสัตว์อสูร (pb) เสียงร้องเล่นของสัตว์อสูร (ฝั่งสัตว์อสูรไม่ส่ง) และของ เงิน แต้มที่เข้ากระเป๋าเองตอนเจ้า สัตว์อสูร ศิษย์ ผู้อาวุโสตีอสูร (HOOK.lq และ sfx ชื่อ pickq buyq cpourq) *//* รอบ 206: mwtpin = ผู้เล่นมาถึงทางประตูมิติ ฝั่งรับสร้างเองจาก mwtp */
 const ACTMAP=Object.assign({},SAYM,{soulset:'soulset',bagmove:'stow',whoosh:'turn',/* รอบ 222 ส่วนที่ 9: ฝังวิญญาณ ฝากเบิกของ หันตัว */pick:'pick',buy:'buy',levelup:'lvl',die:'die',climbup:'climb',climbdn:'climbd',summit:'summit',medstart:'med',bagopen:'bag',hurt:'hurt',bump:'bump',fly:'fly',land:'land',mdie:'mkill',arena:'caparena'});
 /* รอบที่ 21: เสียงที่ผู้เล่นอื่นได้ยินต้องเป็นเสียงเดียวกับที่เจ้าของการกระทำได้ยิน (เดิมเปลี่ยนเสียงฝั่งตัวเองแล้ว แต่คนข้างๆ ยังได้ยินเสียงชุดเก่า เช่น เปิดกระเป๋า)
    รหัสที่มาจากการกระทำเดียว ใช้ลำดับเสียง (SEQ) หรือเสียงหลัก (KNB) ของการกระทำนั้นเลย รหัสพิธีการ (cap...) ใช้ SEQ ชื่อเดียวกัน วิชาและทัณฑ์ใช้ชุดเดิม */
 try{const one4={};Object.keys(ACTMAP).forEach(k=>{const c=ACTMAP[k];(one4[c]=one4[c]||[]).push(k)});
  Object.keys(PLA).forEach(c=>{if(/^k|^tr/.test(c))return;const ks=one4[c]||[];const vol=(PLA[c][0]&&PLA[c][0][1])||.6;
   if(ks.length===1){const k=ks[0];if(SEQ[k])PLA[c]=SEQ[k].map(a=>[a[0],a[1],a[2]]);else if(KNB[k]&&[].concat(KNB[k]).length)PLA[c]=[[[].concat(KNB[k]),vol,0]]}
   else if(!ks.length&&SEQ[c])PLA[c]=SEQ[c].map(a=>[a[0],a[1],a[2]])});
  if(SEQ.bagclose)PLA.bagc=SEQ.bagclose.map(a=>[a[0],a[1],a[2]]);if(SEQ.teleport)PLA.tp=SEQ.teleport.map(a=>[a[0],a[1],a[2]]);
  PLA.fly=[['whoosh',.35,0]];/* รอบ 92: ตัดเสียงลมหมุนแหลมตอนผู้เล่นอื่นขึ้นขี่กระบี่ เหลือลมเบาๆ */}catch(e){console.error('R21 เสียงผู้เล่นอื่น',e)}
 const ACT_EXEMPT_RE=/^(sk_|m_|n_|amb_|steps)/;
 const ACT_EXEMPT=['button','slotset','open','close','toggle','chat','chatm','chatp','chatt','chatin','chatinm','chatinp','notify','login','register','online','offline','logout','plon','ploff','purge','page','pageflip','bookclose','bagmove','knlib','achv','starting','heartbeat','hurt2','qi','pcloth','whoosh',
  'swoosh','punch','clash','spell','fire','thunder','ice','earth','heal','buff','explosion','gong','bossSpawn','bossnear','bird','owl','cricket','cicada','wind','windh','water','frog','bat','rain'];
 /* actRegistry: ทุกรหัสที่ส่งได้ต้องมีเสียงฝั่งรับ (และไฟล์เสียงจริง ตรวจโดย spDiag) ทุกเสียงฝั่งรับต้องอยู่ในทะเบียน ทุกหน้าที่เสียงของเจ้าต้องถูกจัดว่าส่งหรือไม่ส่ง ไม่มีเสียงตกหล่นเงียบๆ */
 const chkActRegistry=()=>{const o=[];
  ACTREG.forEach(k=>{if(!/^[a-z0-9]{1,10}$/.test(k))o.push('เสียงผู้เล่นอื่น: รหัส '+k+' รูปแบบผิด (ต้อง a-z 0-9 ยาว 1 ถึง 10 ตัว)');else if(!PLA[k])o.push('เสียงผู้เล่นอื่น: รหัสที่ส่งได้ '+k+' ไม่มีเสียงฝั่งรับ')});
  Object.keys(PLA).forEach(k=>{if(!ACTREG.includes(k)&&!ACTRX.includes(k))o.push('เสียงผู้เล่นอื่น: เสียงฝั่งรับ '+k+' ไม่มีในทะเบียนรหัส')});
  Object.keys(PLR).forEach(k=>{if(!PLA[k])o.push('เสียงผู้เล่นอื่น: ระยะได้ยินของ '+k+' ไม่มีเสียงรองรับ')});
  Object.keys(PLW).forEach(k=>{if(!PLA[k])o.push('เสียงผู้เล่นอื่น: น้ำหนักของ '+k+' ไม่มีเสียงรองรับ')});
  Object.keys(ACTMAP).forEach(r=>{if(!ACTREG.includes(ACTMAP[r]))o.push('เสียงผู้เล่นอื่น: หน้าที่เสียง '+r+' ชี้ไปรหัส '+ACTMAP[r]+' ที่ไม่มีในทะเบียน')});
  Object.keys(EL2PL).forEach(k=>{if(!ACTREG.includes(EL2PL[k]))o.push('เสียงผู้เล่นอื่น: วิชาธาตุ '+k+' ชี้ไปรหัส '+EL2PL[k]+' ที่ไม่มีในทะเบียน')});
  Object.keys(ROLE).forEach(r=>{if(ACT_EXEMPT_RE.test(r)||ACT_EXEMPT.includes(r)||ACTMAP[r])return;o.push('เสียงผู้เล่นอื่น: หน้าที่เสียง '+r+' ยังไม่ได้จัดว่าส่งให้ผู้เล่นอื่นได้ยินหรือไม่ (ใส่ใน ACTMAP หรือ ACT_EXEMPT)')});
  return o};
 /* actLoss (ดูเฉพาะ 60 วินาทีหลังสุด ไม่ใช้ตัวนับสะสมทั้งเกม): ตัวนับเสียงสะสมไม่เคยลดลง ถ้านับทั้งเกมแล้วช่วงคนแน่นชั่วคราวจะฟ้องค้างไปตลอดทั้งที่หมดเรื่องแล้ว
    SPA.lw = ตัวอย่างของตัวนับ บันทึกทุก 5 วินาที เก็บ 16 ช่อง (80 วินาที) ช่วงที่ดู = ตัวอย่างที่เก่าสุดที่ไม่เกิน 65 วินาที (ถ้าหน้าจอซ่อนจนตัวจับเวลาช้า ไม่มีตัวอย่างในช่วง ก็ไม่ตัดสิน)
    รหัสการกระทำที่ส่งมาไม่ทัน (ถูกคิวทับ) ต้องไม่เกิน 25% ของรหัสทั้งหมดในช่วงนั้น เสียงที่ถูกทิ้งเพราะช่องเสียงเต็มต้องไม่เกิน 50% ของเสียงที่ควรเล่น
    (คนแน่นมากช่องเสียงเต็มเป็นเรื่องปกติของการออกแบบ ตัวตรวจดูแค่ว่าไม่ถึงกับเล่นไม่ออกเลย) ทั้งสองอย่างต้องมีเหตุการณ์ในช่วงนั้นอย่างน้อย 100 ครั้งถึงตัดสิน ผ่านไป 60 วินาทีหลังหมดคนแน่นแล้วคำเตือนหายเอง */
 const SPA_ALLK=['lost','stale','capped','ded','vdrop','wait','nobuf','first','nw','act','susp'],SPA_WK=['nw','lost','act','vdrop'],SPA_WIN=60000,SPA_SAMP=5000,SPA_WMAX=16;
 const spaSample=()=>{const t=Date.now(),w=SPA.lw;if(!Array.isArray(w))return;if(w.length&&t-w[w.length-1].t<SPA_SAMP-1000)return;const s={t};SPA_WK.forEach(k=>{s[k]=SPA[k]});w.push(s);while(w.length>SPA_WMAX)w.shift()};
 setInterval(()=>{try{spaSample()}catch(e){SPA.err++}},SPA_SAMP);
 const spaWin=()=>{const w=SPA.lw,now=Date.now();if(!Array.isArray(w)||!w.length)return null;
  let b=null;for(let i=0;i<w.length;i++){if(w[i]&&now-w[i].t<=SPA_WIN+SPA_SAMP){b=w[i];break}}if(!b)return null;
  const r={span:now-b.t};for(let i=0;i<SPA_WK.length;i++){const k=SPA_WK[i];r[k]=SPA[k]-b[k];if(!(r[k]>=0))return null}/* ตัวนับถูกตั้งใหม่กลางทาง (ผลต่างติดลบ) ไม่ตัดสิน */
  return r};
 const chkActLoss=()=>{const o=[];
  SPA_ALLK.forEach(k=>{if(!(Number.isFinite(SPA[k])&&SPA[k]>=0))o.push('เสียงผู้เล่นอื่น: ตัวนับ '+k+' เสีย')});
  if(!Array.isArray(SPA.lw)||SPA.lw.length>SPA_WMAX)o.push('เสียงผู้เล่นอื่น: ตัวอย่างตัวนับผิดรูป');
  else{const w=spaWin();
   if(w){const tot=w.nw+w.lost,pl=w.act+w.vdrop,sec=Math.round(w.span/1000);
    if(tot>=100&&w.lost/tot>.25)o.push('เสียงผู้เล่นอื่น: การกระทำที่ส่งมาไม่ทันตกหล่น '+Math.round(w.lost/tot*100)+'% ('+w.lost+' จาก '+tot+' ใน '+sec+' วินาทีหลังสุด)');
    if(pl>=100&&w.vdrop/pl>.5)o.push('เสียงผู้เล่นอื่น: เสียงถูกทิ้งเพราะช่องเสียงเต็ม '+Math.round(w.vdrop/pl*100)+'% ('+w.vdrop+' จาก '+pl+' ใน '+sec+' วินาทีหลังสุด)')}}
  if(!Array.isArray(SPA.alog)||SPA.alog.length>40)o.push('เสียงผู้เล่นอื่น: บันทึกเสียงล่าสุดผิดรูป');
  return o};
 /* voiceBudget: เสียงที่เล่นพร้อมกันไม่เกินเพดาน (26 เสียงทั่วไป 30 เสียงของผู้เล่นอื่น) รายการเสียงที่เล่นอยู่ไม่ค้าง ตัวนับไม่เสีย และอัตราเสียงที่ถูกทิ้งไม่เกิน 600 ครั้งต่อนาที */
 const VB={t:0,drop:0};
 const chkVoiceBudget=()=>{const o=[],c=waCtx();if(!c)return o;const n=vmCount(c),t=Date.now();
  if(n>48)o.push('ช่องเสียง: เล่นพร้อมกัน '+n+' เสียง เกินเพดาน (26 เสียงทั่วไป 30 เสียงของผู้เล่นอื่น 48 เสียงรวมวิชาซ้อน)');
  if(VM.live.size>80)o.push('ช่องเสียง: รายการเสียงที่กำลังเล่นค้าง '+VM.live.size+' รายการ');
  ['drop','evict','peak'].forEach(k=>{if(!(Number.isFinite(VM[k])&&VM[k]>=0))o.push('ช่องเสียง: ตัวนับ '+k+' เสีย')});
  if(VB.t&&t-VB.t>=30000){const mins=(t-VB.t)/60000,dd=VM.drop-VB.drop;if(dd/mins>600)o.push('ช่องเสียง: เสียงถูกทิ้ง '+Math.round(dd/mins)+' ครั้งต่อนาที (ช่องเสียงเต็มบ่อย)')}
  if(!VB.t||t-VB.t>=30000){VB.t=t;VB.drop=VM.drop}
  return o};
 const c13s=[[chkActRegistry,'ทะเบียนเสียงผู้เล่นอื่น (actRegistry)'],[chkActLoss,'เสียงผู้เล่นอื่นตกหล่น (actLoss)'],[chkVoiceBudget,'งบช่องเสียง (voiceBudget)']].map(([f,nm])=>()=>{try{return f()}catch(e){return['ตัวตรวจ'+nm+'ทำงานพลาด: '+e.message]}});
 CHK.push(...c13s);
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{c13s.forEach(f=>f().forEach(m=>is.push(m)))});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{
  /* ตัวนับเสียผิดรูป: คืนเป็น 0 / ล้างบันทึกและตัวอย่างที่ผิดรูป (ตัวนับถูกแก้แล้วตัวอย่างเดิมไม่ตรงอีก ล้างทิ้งให้เริ่มเก็บใหม่) */
  let bad=0;SPA_ALLK.forEach(k=>{if(!(Number.isFinite(SPA[k])&&SPA[k]>=0)){SPA[k]=0;bad++}});
  if(!Array.isArray(SPA.alog)||SPA.alog.length>40){SPA.alog=[];bad++}
  if(!Array.isArray(SPA.lw)||SPA.lw.length>SPA_WMAX||bad){SPA.lw=[];if(!bad)bad++}
  if(!SPA.pq||typeof SPA.pq!=='object'){SPA.pq={};bad++}
  ['drop','evict','peak'].forEach(k=>{if(!(Number.isFinite(VM[k])&&VM[k]>=0)){VM[k]=0;bad++}});
  if(bad)fx.push(['sndcnt','ตัวนับเสียงผู้เล่นอื่นหรือช่องเสียงผิดรูป '+bad+' รายการ คืนค่าแล้ว']);
  /* รายการเสียงที่เล่นอยู่ค้างเกิน 60 รายการ (ตัวจบเสียงไม่ทำงาน): หรี่และตัดเสียงที่เก่าที่สุดเหลือ 40 */
  try{const c=waCtx();if(c){vmCount(c);if(VM.live.size>60){const t=c.currentTime,L=[...VM.live].sort((a,b)=>a.end-b.end).slice(0,VM.live.size-26);L.forEach(r=>{try{r.g.gain.cancelScheduledValues(t);r.g.gain.setTargetAtTime(0,t,.01);r.s.stop(t+.05)}catch(e){}VM.live.delete(r)});fx.push(['vmleak','รายการเสียงที่เล่นอยู่ค้างเกินกำหนด ตัดทิ้ง '+L.length+' รายการแล้ว'])}}}catch(e){}});
 let sayT={};sayCue=function(t,sys){try{if(typeof t!=='string')return;for(const x of SAYR){if(x[0].test(t)){if(x[1]==='revive'&&!(Date.now()-(window.__RSP9||0)<8000)){window.__RSPX=(window.__RSPX|0)+1;continue}/* รอบ 224 ตรวจแก้ (ผู้บงการแจ้ง 13 ธ.ค. 2569 เพศตัวละครกับเสียงไม่ตรงกันทั้งสองทาง): เสียงหายใจเฮือกตามเพศเล่นเฉพาะตอนเจ้าฟื้นเอง ตัวฟื้นจดเวลา __RSP9 ก่อนพูด ข้อความอื่นที่มีคำว่าฟื้นที่ลานเกิด (คู่ต่อสู้ตายแล้วฟื้นที่ลานเกิดของเขา ข่าว คู่มือ) ไม่เล่นเสียงตามเพศของเจ้า และไม่ส่งเสียงฟื้นให้คนรอบตัว */const n=Date.now();if(x[1]==='rod')rodT=n;if(n-(sayT[x[1]]||0)>(x[3]||800)){sayT[x[1]]=n;if(x[2])LIVE.forEach(e=>{if(x[2].includes(e.role)&&!e.fade)fadeOut(e,20)});let r=x[1]==='login'&&window.__NEWACC?'register':x[1]==='revive'&&typeof window.__VXF142==='function'&&window.__VXF142()?'revivef':x[1]==='unequip'&&typeof window.__UQW222==='function'&&!window.__UQW222(t)?'unwear':x[1];/* รอบ 222 ส่วนที่ 8: ฟื้นที่ลานเกิด ตัวละครหญิงใช้เสียงผู้หญิง ถอดของที่ไม่ใช่อาวุธใช้เสียงถอดเกราะและเสื้อผ้า */const mt124=String(mn?(mn.t||''):(window.__LMT124&&window.__LMT124.u>Date.now()?window.__LMT124.t:''));if(r==='close'&&/^(คู่มือ|บันทึกการอัพเดท|หมวด |รายละเอียดอัพเดท)/.test(mt124))r='bookclose';else if(r==='close'&&/^กระเป๋า/.test(mt124))r='bagclose';if(r==='bagclose'||r==='bookclose')window.__LMT124=null;/* รอบ 124: รอบ 104 ล้างเมนูก่อนพูด ปิดเมนู เสียงผูกถุงจึงหาย ตอนนี้จำชื่อเมนูไว้ 0.9 วินาที *//* ปิดกระเป๋า เสียงผูกถุง *//* ปิดคู่มือหรือบันทึกการอัพเดท ใช้เสียงปิดหนังสือ */
   if(x[2]&&x[2].includes('levelup')){LVB=n;if(LVQ){clearTimeout(LVQ);LVQ=0}}if(x[2])x[2].forEach(g=>{const c=GENR[g];if(c){GENB[c]=n;if(GENQ[c]){clearTimeout(GENQ[c]);GENQ[c]=0}}});/* รอบ 222 ส่วนที่ 9: ไม่ส่งรหัสเก็บของหรือซื้อซ้อนกับรหัสของเหตุการณ์นี้ *//* เหตุการณ์นี้มีเสียงของตัวเอง ไม่เล่นเสียงเลื่อนขั้นซ้อน */
   const uq9=(HOOK.uq|0)>0,go=()=>{try{if(!(SEQ[r]&&seqPlay(r,.9)))play(r,.9);if(SAYM[r]&&!uq9)mpAct(SAYM[r])}catch(e){}};/* รอบ 222 ส่วนที่ 10: ข้อความที่เกิดตอนศิษย์หรือสัตว์อสูรฆ่าอสูร (เช่น ปราบบอส หน่วง 1.3 วินาที) ไม่ส่งรหัสตามมาทีหลัง */if(x[4])setTimeout(go,x[4]);else go()}break}}}catch(e){}};/* เหตุการณ์ที่มีเสียงหลายจังหวะ (SEQ) เช่น กินโอสถ เล่นเรียงจังหวะ */
 if(NPC7.arena){const _ar=NPC7.arena;NPC7.arena=function(n){play('arena',.9);mpAct('caparena');return _ar(n)}}
 /* ---------- 8) เสียงบรรยากาศฉาก: ลูปเสียงจริงต่อเนื่องของแต่ละเขตผ่านระบบ BED (ส่วนน้ำและลูปเสียง) ลม น้ำ ผู้คน ค่อยๆ จางเข้าออก ปิดได้ด้วย F3 (ดนตรีประกอบเล่นสดจากเครื่องดนตรีจีน ดูส่วน MUS)
    setLayer เก็บไว้ให้ส่วนอื่นเรียกเล่นเสียงวนแบบเดิมได้ ตอนนี้ไม่มีชั้นบรรยากาศแบบเดิมเปิดค้างแล้ว ---------- */
 const LAYER={amb:null};
 const setLayer=(n,role)=>{const c=LAYER[n],nw=Date.now();if(c&&c.role===role){if(LIVE.has(c.e))return;if(nw-c.t<30000)return}if(c&&c.e){fadeOut(c.e,1500)}LAYER[n]=null;if(!role)return;const e=play(role,1,{loop:1,fadeIn:1800});if(e)LAYER[n]={role:role,e,t:nw}};
 const onUx=()=>{ux=1};['keydown','pointerdown','touchstart'].forEach(ev=>window.addEventListener(ev,onUx,{passive:true}));
 setInterval(()=>{try{if(!ux||typeof S==='undefined'||!S)return;const on=(typeof ambOn==='undefined')?true:!!ambOn;if(!on||document.hidden){setLayer('amb',null);if(!S.med)stopRole('qi',600);return}
  }catch(e){}},1500);/* นั่งสมาธิไม่มีเสียงพลังวนแล้ว เหลือดนตรีจีนโบราณแบบนั่งสมาธิ (ส่วน MUS) ตามที่ผู้บงการสั่ง */

 /* ===== รอบที่ 5 (31 ตุลาคม 2569): เสียงระดับเกม AAA ตามคำสั่งผู้บงการ (กฎหมวด 9.1 ถึง 9.6) =====
    1) envPlay = เล่นเสียงจริง 1 เสียงพร้อมซอง ADSR (ค่อยดังขึ้น ลดลงเล็กน้อย ค้าง ค่อยจาง) ซ้ายขวาเลื่อนได้ เข้าช่องเสียงของตัวเอง ทุกเสียงจึงไม่ดังพรึ่บและไม่ตัดฉับ
    2) เสียงวิชา (HOOK.skFx): รวมพลังค่อยๆ ดังขึ้นตลอดเวลารวมพลังจริง / ปล่อยพลังมีหางเสียง / โดนเป้าตามระยะทาง / ชักกระบี่ เช้งงง แล้วค่อยฟัน
       สายฟ้า: รวมพลัง = ฟ้าคำรามครืนในก้อนเมฆ + ฉาบสั่นค่อยๆ ดัง + ไฟช็อตถี่ขึ้นเรื่อยๆ ปล่อย = แสบแหลมตอนผ่า + ระเบิดหนักตอนกระทบ + ฟ้าร้องก้องยาวตามหลัง (3 ชั้น)
       ไฟ: รวมพลัง = ไฟลุกพรึ่บๆ ค่อยๆ แรงขึ้น ปล่อย = ไฟวิ่งวูบไปทางเป้า แล้วกระแทกบึ้ม มีไฟปะทุตามหลัง
       พายุหิมะ: รวมพลัง = ลมหนาวหวีดหวิวค่อยๆ แรง ปล่อย = พายุลมกระแทกฟู่ม แล้วน้ำแข็งแตก
    3) บรรยากาศหลายชั้น (AMB): ลมพัดเป็นระลอกยาว 5 ถึง 8 วินาที ค่อยๆ ดังแล้วค่อยๆ จาง ใบไม้ไหวตามลม แมลงร้องเบาๆ สุ่มความดังและทิศทุกครั้ง ไม่วนลูปเดิมจนจับได้
       หุบเขาหมาป่าวายุ: พายุพัดมาแรงก่อน แล้วค่อยๆ เบาลง เหลือเสียงใบไผ่เสียดสี / ป่าไผ่: ลมถูกกอไผ่บังจนนุ่มลง แต่เสียงรอบตัวใส ก้องนิดๆ / ใกล้ต้นไม้ใหญ่ (ต้นพุทรา ต้นมะขาม) ได้ยินลมผ่านกิ่งก้านจากทิศของต้นไม้
       ลำธาร: ไหลต่อเนื่อง จังหวะซ่าเบาสลับแรง
    4) เปลี่ยนแผนที่ (onMapChange): หยุดเสียงบรรยากาศเก่าทั้งหมด หยุดเสียงอสูรเก่าทั้งหมด แล้วจึงเล่นบรรยากาศของแผนที่ใหม่ ภายใน 0.1 วินาทีหลังย้าย ไม่มีเสียงแผนที่เก่าลากมา
    5) บอส: คำรามซ้อนเสียงคำรามต่ำ แล้วฆ้องสะท้านใจ (หวาดกลัว) / ตั้งท่าเตือนจากทิศของบอส / ฟาดลงตรงจุดที่ตั้งเป้าไว้ */
 const clampP=v=>Math.max(-.95,Math.min(.95,Number(v)||0));
 const one=k=>{const L=KN.url[k]?[k]:rs(k);if(!L.length)return null;const ok=L.filter(n=>KN.buf[n]);if(ok.length&&ok.length<L.length&&EXT188.n&&Math.random()<.6)ext188Want(L);const P=ok.length?ok:L;let n=P[Math.floor(Math.random()*P.length)];if(P.length>1&&LASTN['1:'+k]===n)n=P[(P.indexOf(n)+1)%P.length];LASTN['1:'+k]=n;return n};
 const MAPC={g:'',n:0,t:0,last:''};
 const grpKey=z=>!z?'':(z.open?'v':z.id);
 const fadeRec=(r,sec)=>{try{const T=r.g.context.currentTime;r.g.gain.cancelScheduledValues(T);r.g.gain.setValueAtTime(r.g.gain.value,T);r.g.gain.linearRampToValueAtTime(0,T+sec);r.s.stop(T+sec+.03);r.end=Math.min(r.end,T+sec+.03)}catch(e){}};
 const R5={env:0,chg:0,rel:0,imp:0,air:0,cancel:0,draw:0,gust:0,leaves:0,tree:0,ins:0,boss:0,map:0,miss:0,err:0},LV={hot:0,fix:0,rms:0,buf:null};
 /* เล่นเสียงจริง 1 เสียงพร้อมซอง ADSR: o = {bus ช่องเสียง, g ความดังสูงสุด, at หน่วงก่อนเริ่ม (วินาที), dur ความยาว, att เวลาค่อยดังขึ้น, dec sus ลดลงสู่ระดับค้าง, rel เวลาค่อยจาง, off จุดเริ่มในไฟล์, loop, pan panTo ซ้ายขวา, lp ตัดเสียงแหลม, tag} */
 const envPlay=(name,o)=>{try{o=o||{};const c=waCtx();if(!c||!name)return null;const b=KN.buf[name];if(!b){knWant(name,1);R5.miss++;return null}KN.use[name]=Date.now();
   vmCount(c);if(VM.n>=48){VM.drop++;return null}/* เพิ่มจาก 30 ให้ฝนกระบี่ซ้อนหลายเล่มได้ */
   const off=Math.min(Math.max(0,o.off||0),Math.max(0,b.duration-.05)),left=b.duration-off,dur=Math.max(.05,o.dur||left),loop=!!o.loop||dur>left+.01;
   const T=c.currentTime+Math.max(0,o.at||0),s=c.createBufferSource(),g=c.createGain();s.buffer=b;if(o.pr>0)s.playbackRate.value=Math.max(.4,Math.min(2.5,o.pr));if(loop){s.loop=true;const lr=KN.lp[name];if(lr&&lr[1]>lr[0]&&lr[1]<=b.duration){s.loopStart=lr[0];s.loopEnd=lr[1]}}
   const pk=Math.max(0,Math.min(1.2,Number(o.g)||0)),A=Math.min(dur*.9,Math.max(.004,o.att||.006)),Rl=Math.min(dur-A,Math.max(.02,o.rel||.04)),sl=o.sus!=null?pk*o.sus:pk;
   const tA=T+A,tD=o.sus!=null?Math.min(T+dur-Rl,tA+(o.dec||.4)):tA,tR=Math.max(tD,T+dur-Rl);
   g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(pk,tA);if(o.sus!=null&&tD>tA)g.gain.linearRampToValueAtTime(sl,tD);g.gain.setValueAtTime(sl,tR);g.gain.linearRampToValueAtTime(0,T+dur);
   let n=g;s.connect(g);const L=[g];if(o.lp>0){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;n.connect(f);n=f;L.push(f)}
   if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.setValueAtTime(clampP(o.pan),T);if(o.panTo!=null)p.pan.linearRampToValueAtTime(clampP(o.panTo),T+dur);n.connect(p);n=p;L.push(p)}
   n.connect(busIn(c,o.bus||'skill'));s.onended=()=>{L.forEach(x=>{try{x.disconnect()}catch(e){}})};
   s.start(T,off);s.stop(T+dur+.05);
   const rec={s,g,end:T+dur+.05,amb:o.bus==='amb',bus:o.bus||'skill',grp:MAPC.g,tag:o.tag||''};VM.live.add(rec);VM.peak=Math.max(VM.peak,VM.live.size);R5.env++;return rec}catch(e){R5.err++;return null}};
 /* ---------- เสียงวิชา ---------- */
 const elOf=(id,k)=>{const s=String(id||'');if(k&&k.heal)return 'heal';if(k&&k.buff)return 'buff';if(/thpalm|thunder|light/.test(s))return 'thunder';if(/blizzard|frost|snow|ice/.test(s))return 'ice';
  if(/fire|flame|pyre|blaze/.test(s))return 'fire';if(/rock|earth|stone/.test(s))return 'earth';if(/sword|^sw_|flysword|windslash/.test(s))return 'sword';if(/fist|palm|vajra|diamond|iron|trap|qiblast/.test(s))return 'fist';return 'qi'};
 const EL2PL={thunder:'kair',ice:'kwater',fire:'kfire',earth:'kearth',sword:'ksword',fist:'kfist',qi:'kqi',heal:'kheal',buff:'kbuff'};
 const SKW={thunder:['throll','swell','shockbolt','cast_air','imp_air2','thunder','hit_crush','imp_earth2','tstrike','crackle','old_thunder'],fire:['firechg','cast_fire','fireball','imp_fire2','imp_fire','crackle'],ice:['coldwind','swell','iceshat','imp_water2','cast_air2','st_snow'],
  sword:['unsheathe','ring','whistle','sw_sword','sheathe','hit_slash','hit_clash','swish','DrawKnife1','DrawKnife2','DrawKnife3'],fist:['sw_punch','hit_punch','hit_crush','thud_b','impactSoft_heavy_000','impactSoft_heavy_001','impactSoft_heavy_002','impactSoft_heavy_003','impactSoft_heavy_004'],qi:['qibolt','hit_pierce','swish'],earth:['cast_earth','stoneshot','imp_earth','imp_earth2'],heal:['cast_heal','imp_heal'],buff:['ward','buff']};
 const skWant5=(id,k)=>{(SKW[elOf(id,k)]||[]).forEach(x=>knWant(rs(x).length?rs(x):x));knWant('r_lp_windhigh_1')};
 const SKS={chg:[],sw:{out:false,t:0}};
 const chgStop=sec=>{SKS.chg.forEach(r=>{if(r)fadeRec(r,sec)});SKS.chg=[]};
 /* รวมพลัง dur วินาที: เสียงค่อยๆ ดังขึ้นจนถึงตอนปล่อยพลัง */
 const chgStart=(el,D)=>{chgStop(.05);const L=[];D=Math.max(.6,D||1);
  const swell=a=>{const nm=one('swell');if(nm){const pkT=nm==='r_swell_1'?3.42:1.24;L.push(envPlay(nm,{g:a,dur:D+.12,att:Math.min(D*.9,pkT),rel:.12,off:Math.max(0,pkT-D),tag:'chg'}))}};
  if(el==='thunder'){L.push(envPlay(one('throll'),{g:.95,dur:D+.25,att:D*.9,rel:.25,tag:'chg'}));swell(.45);envPlay(one('old_thunder'),{g:.7,dur:Math.min(4.4,Math.max(3.5,D+2.5)),att:Math.min(1.2,D*.8),rel:1.8});/* รอบ 99: ฟ้าคำรามยาวตั้งแต่รวมพลัง ไม่ถูกตัดตอนปล่อยวิชา ก้องต่อหลังผ่า */
   {const nc=Math.max(2,Math.round(D*3));for(let i=0;i<nc;i++)L.push(envPlay(one('crackle'),{g:.15+.4*(i+1)/nc,at:D*(i+.5)/nc,att:.003,rel:.08,pan:(Math.random()-.5)*.7,tag:'chg'}))}/* ไฟฟ้าแตกเปรี๊ยะถี่ขึ้นระหว่างรวมพลัง */
   const n=Math.max(3,Math.round(D*5));for(let i=0;i<n;i++){const t=D*(1-Math.pow(1-(i+1)/(n+1),1.7));L.push(envPlay(one(i%2?'shockbolt':'cast_air'),{g:.1+.5*(i+1)/n,at:t,att:.004,rel:.06,pan:(Math.random()-.5)*.5,tag:'chg'}))}}
  else if(el==='fire'){L.push(envPlay(one('firechg'),{g:.65,dur:D+.25,att:D*.9,rel:.25,off:Math.random()*2,tag:'chg'}));
   const n=Math.max(2,Math.round(D*2.5));for(let i=0;i<n;i++){const t=D*(1-Math.pow(1-(i+1)/(n+1),1.5));L.push(envPlay(one('cast_fire'),{g:.12+.35*(i+1)/n,at:t,att:.01,rel:.12,pan:(Math.random()-.5)*.4,tag:'chg'}))}}
  else if(el==='ice'){const w=KN.buf['r_lp_windhigh_1']?'r_lp_windhigh_1':null;if(w)L.push(envPlay(w,{g:.55,dur:D+.25,att:D*.9,rel:.25,off:Math.random()*5,loop:true,tag:'chg'}));
   L.push(envPlay(one('coldwind'),{g:.4,dur:Math.min(2.6,D+.2),att:Math.min(2,D*.7),rel:.25,tag:'chg'}));swell(.22);
   const n=Math.max(2,Math.round(D*1.5));for(let i=0;i<n;i++)L.push(envPlay(one('st_snow'),{g:.1+.18*(i+1)/n,at:D*(i+1)/(n+1),att:.004,rel:.08,pan:(Math.random()-.5)*.6,tag:'chg'}))}
  else{swell(.3);L.push(envPlay(one('cast_'+(el==='earth'?'earth':'air')),{g:.4,at:Math.max(0,D-.55),tag:'chg'}))}
  SKS.chg=L.filter(Boolean);R5.chg++};
 /* ปล่อยพลัง: tp = ตำแหน่งเป้า (ซ้ายขวา ระยะ) คืนเวลาที่เสียงโดนเป้าควรดัง (วินาที) */
 /* หลายกระบี่ (ฝนกระบี่ พายุกระบี่ กระบี่บิน): ฟันถี่รัวซ้อนกันหลายสิบเสียง กระจายซ้ายขวา เสียงไล่ดังขึ้นแล้วปิดท้ายด้วยเสียงกระบี่ก้อง
   ทยอยเล่นตามเวลาจริง ไม่จองเสียงล่วงหน้า เพื่อไม่ชนเพดานจำนวนเสียงพร้อมกัน */
const swarm=(id,pan)=>{const now=Date.now(),full=now-SWL.t>900;if(!full&&now-SWL.l<140)return;SWL.l=now;if(full)SWL.t=now;const st=/storm/.test(id),fl=/fly/.test(id),N=full?(st?44:fl?16:30):3,span=(full?(st?2.6:fl?1.3:1.8):.2)*1000,G=st?1.2:1.1,at=(ms,f)=>{if(ms>0)setTimeout(()=>{try{f()}catch(e){}},ms);else{try{f()}catch(e){}}};
at(0,()=>envPlay(one('whistle'),{g:.55*G,pan:0,panTo:pan,att:.01,rel:.4}));
for(let i=0;i<N;i++){const u=N>1?i/(N-1):0,ms=Math.max(0,span*u+(Math.random()-.5)*span/N),pn=(Math.random()*2-1)*.9,g=Math.min(1.2,(.55+.4*Math.random())*G*(full?.75+.45*u:1));at(ms,()=>{envPlay(shing(),{g,pan:pn,att:.002,rel:.15});if(i%3===2)envPlay(one('ring'),{g:g*.3,pan:pn*.6,dur:.6,att:.008,rel:.45});if(i%3===0)envPlay(one('hit_clash'),{g:g*.8,at:.012,pan:-pn*.6,att:.002,rel:.1});if(i%4===2)envPlay(one('swish'),{g:g*.6,pan:pn*.5,att:.004,rel:.15})})}
if(full)at(span*.5,()=>envPlay(one('ring'),{g:.36*G,att:.01,rel:1.6}))};
const relPlay=(el,id,k,tp,air)=>{const pan=tp?tp.pan*.7:0,d=tp?tp.d:0,trv=Math.min(.45,.05+.035*d);R5.rel++;const gx=(k&&(k.aoe>=3||k.c>=150)||/storm|fall|rain|burst|fire|blizzard|thunder|rock|quake|meteor|dragon|vajra|sw_thrust/.test(String(id)))?1.25:1,ep=(n,o)=>{o=o||{};return envPlay(n,Object.assign({},o,{g:(Number(o.g)||0)*gx}))};/* วิชาใหญ่ดังขึ้น 25% */
  if(el==='thunder'){const T3=/thunderfall/.test(String(id));ep(one('shockbolt'),{g:1.1,pan,att:.002,rel:.12});ep(one('imp_air2'),{g:1,at:.03,pan,att:.003,rel:.3});ep(one('hit_crush'),{g:.9,at:.05,pan,att:.003,rel:.3});ep(one('tstrike'),{g:.95,at:.04,dur:2.95,att:.004,rel:1.4,pan:pan*.8,panTo:pan*.4});ep(one('thunder'),{g:.7,at:.35,dur:T3?4.4:3.8,att:.05,rel:T3?2.6:2.2,pan:pan*.5});ep(one('crackle'),{g:.75,at:.06,pan,att:.002,rel:.1});ep(one('crackle'),{g:.6,at:.3,pan:-pan*.5,att:.002,rel:.1});ep(one('shockbolt'),{g:.55,at:.48,pan:pan*.6,att:.002,rel:.15});/* รอบ 99: ผ่าเปรี้ยงยาว ฟ้าก้องตามยาว และกระแสไฟฟ้าช็อตแตกเปรี๊ยะ */if(T3){ep(one('shockbolt'),{g:.9,at:.12,pan:-pan,att:.002,rel:.2});ep(one('imp_earth2'),{g:.85,at:.1,pan,att:.004,rel:.5});ep(one('throll'),{g:.7,at:.35,dur:3,att:.1,rel:2.2,pan:-pan*.6})}return .03}/* ฟ้าผ่าและทัณฑ์สวรรค์: แสบแหลม กระแทกหนัก ฟ้าร้องก้องยาว (ทัณฑ์สวรรค์ซ้อนหลายชั้น) *//* เปรี้ยง แสบแหลม + ระเบิดหนัก + ฟ้าร้องก้องยาวตามหลัง */
  if(el==='fire'){ep(one('fireball'),{g:.85,pan:0,panTo:pan,att:.01,rel:.15});if(air)ep(one('crackle'),{g:.35,at:trv,pan,att:.02,rel:.3});return trv}
  if(el==='ice'){ep(one('cast_air2'),{g:.8,pan:0,panTo:pan,att:.01,rel:.2});ep(one('coldwind'),{g:.35,dur:1.4,att:.05,rel:.9,pan:0,panTo:pan});return trv}
  if(el==='sword'){const w=k&&effRng(k)>1.5;if(/swordrain|swordstorm|flysword/.test(String(id))){swarm(String(id),pan);return w?trv:.07}ep(shing(),{g:1,pan:pan*.4,att:.003,rel:.15});ep(one('hit_clash'),{g:.5,at:.015,pan:pan*.4,att:.002,rel:.1});{const nr=Date.now();if(nr-SWL.r>700){SWL.r=nr;ep(one('ring'),{g:.3,at:.03,att:.01,rel:1.4,pan:pan*.4})}}if(w)ep(one('whistle'),{g:.5,at:.04,pan:0,panTo:pan,att:.01,rel:.35});return w?trv:.07}
  if(el==='fist'){ep(one('sw_punch'),{g:1.05,pan:pan*.3});if(k&&effRng(k)>2)ep(one('swish'),{g:.35,at:.03,pan:0,panTo:pan});return effRng(k)>2?trv:.07}
  if(el==='earth'){ep(one('cast_earth'),{g:.5});ep(one('stoneshot'),{g:.8,at:.12,pan:0,panTo:pan});return .12+trv}
  if(el==='heal'||el==='buff'){ep(one(el==='heal'?'cast_heal':'ward'),{g:.8,rel:.3});ep(one(el==='heal'?'imp_heal':'buff'),{g:.5,at:.28,rel:.4});return 0}
  ep(one('qibolt'),{g:.85,pan:0,panTo:pan,att:.004,rel:.1});return trv};
 /* โดนเป้า: ชั้นเสียงกระแทกตามธาตุ (ฟ้าผ่า ไฟระเบิด น้ำแข็งแตก) แล้วให้อสูรร้องเจ็บ (posCue) */
 const impPlay=(el,m,dl)=>{const p=spOf(m.x,m.y,60)||{d:0,g:1,pan:0,lp:0};R5.imp++;
  if(el==='fire'){envPlay(one('imp_fire2'),{g:.9*Math.max(.4,p.g),at:dl,pan:p.pan,att:.003,rel:.2});envPlay(one('crackle'),{g:.4*Math.max(.4,p.g),at:dl+.25,pan:p.pan,att:.05,rel:.4});posCue('cast',m.x,m.y,{mon:m,k:m.k,noImp:1,dl})}
  else if(el==='ice'){envPlay(one('iceshat'),{g:.85*Math.max(.4,p.g),at:dl,pan:p.pan,att:.002,rel:.15});envPlay(one('imp_water2'),{g:.5*Math.max(.4,p.g),at:dl+.05,pan:p.pan,att:.01,rel:.3});posCue('cast',m.x,m.y,{mon:m,k:m.k,noImp:1,dl})}
  else if(el==='thunder'){envPlay(one('hit_crush'),{g:.5*Math.max(.4,p.g),at:dl+.02,pan:p.pan});posCue('cast',m.x,m.y,{mon:m,k:m.k,noImp:1,dl})}
  else posCue(el==='sword'||el==='fist'?'hit':'cast',m.x,m.y,{mon:m,k:m.k,dl,id:m._lastSk})};
 /* ชักกระบี่: ถ้ากระบี่อยู่ในฝัก (ไม่ได้ฟันมา 12 วินาที) ชักกระบี่ เช้งงงง ก่อน แล้วค่อยฟัน คืนเวลาหน่วงก่อนฟัน */
 const swDraw=()=>{const now=Date.now(),out=SKS.sw.out&&now-SKS.sw.t<12000;SKS.sw.t=now;if(out)return 0;SKS.sw.out=true;R5.draw++;
  envPlay(one('unsheathe'),{g:1,att:.003,rel:.12});envPlay(one('ring'),{g:.55,at:.05,dur:3,att:.01,rel:2.2});return .32};
 setInterval(()=>{try{if(SKS.sw.out&&Date.now()-SKS.sw.t>12000){SKS.sw.out=false;if(ambOn&&waCtx())envPlay(one('sheathe'),{g:.45})}}catch(e){}},1000);/* ไม่ได้ใช้ 12 วินาที เก็บกระบี่เข้าฝัก */
 HOOK.skFx=(ph,id,k,o)=>{try{const c=waCtx();if(!c){skWant5(id,k);return}k=k||SK[id]||{};const el=elOf(id,k);o=o||{};R5[ph==='charge'?'chg':ph]=(R5[ph==='charge'?'chg':ph]||0);
  if(ph==='charge'){skWant5(id,k);chgStart(el,o.dur);if(!SKS.chg.length){R5.miss++;envPlay(one('qibolt'),{g:.3,att:.02,rel:.2,tag:'chg'})}/* เสียงรวมพลังยังโหลดไม่เสร็จ: เล่นเสียงปราณสั้นๆ ที่โหลดไว้แล้วแทน ผู้เล่นรู้ว่าเริ่มรวมพลังแล้ว */return}
  if(ph==='cancel'){R5.cancel++;chgStop(.35);envPlay(one('fizzle'),{g:.35});return}
  if(ph==='cast'){chgStop(.05);relPlay(el,id,k,null,false);try{if(HOOK.mpAct)HOOK.mpAct(EL2PL[el]||'kqi')}catch(e){}return}
  chgStop(.04);let pre=0;if(el==='sword')pre=swDraw();
  const m=o.mon,tp=m?spOf(m.x,m.y,60):(o.x!=null?spOf(o.x,o.y,60):null);if(m&&pre>0)m.impT=Date.now()+(pre+.12)*1000;/* ชักกระบี่ก่อนฟัน: เสียงร้องตายของอสูรรอให้เสียงฟันโดนก่อน */
  const go=()=>{try{const dl=relPlay(el,id,k,tp,ph==='air');if(ph==='hit'&&m){m._lastSk=id;impPlay(el,m,dl)}else R5.air++}catch(e){R5.err++}};
  if(pre>0)setTimeout(go,pre*1000);else go();try{if(HOOK.mpAct)HOOK.mpAct(EL2PL[el]||'kqi')}catch(e){}}catch(e){R5.err++}};
 HOOK.flyFx=on=>{try{mpAct(on?'fly':'land');if(on){{const wn=one('whoosh');if(wn)envPlay(wn,{g:.55,att:.005,rel:.3,bus:'skill'})}const tw=knSp(rs('twirl'),.5,{pan:0,lp:0},1,0,{pri:1,bus:'skill'});if(!(tw&&!MUS.ready))play('fly',.9)}else landPlay()}catch(e){R5.err++}};
 /* ---------- เสียงบอส ---------- */
 const BLAY={king:'troll_call',bsnake:'hiss',pboar:'bear_call',lion:'cat_call'};Object.keys(GV).forEach(k=>{if(GV[k].base)BLAY[k]=BLAY[GV[k].b]});
 HOOK.bossFx=(kind,m,o)=>{try{const c=waCtx();if(!c||!m)return;R5.boss++;try{if(MD[m.k]&&MD[m.k].el&&HOOK.monFx)HOOK.monFx('b'+kind,m,o||{})}catch(e){R5.err++}/* รอบที่ 18: ชั้นเสียงพลังธาตุของบอส */const p=spOf(m.x,m.y,HEAR[m.k]||120)||{g:.25,pan:0,lp:0,d:60};
  if(kind==='roar'){m.vt=0;mvPlay(m,'call',p,0);const ly=BLAY[m.k];if(ly)knSp(rs(ly),.7*p.g,p,1,.06,{bus:'mon',pri:1});envPlay(one('gong'),{g:.5,at:.4,dur:3.4,att:.01,rel:2.6,bus:'skill',tag:'fear'});return}
  if(kind==='tele'){const nm={king:'r_lp_windhigh_1',lion:one('firechg'),bsnake:one('hiss'),pboar:one('boar_call')}[(GV[m.k]||{b:m.k}).b]||'r_lp_windhigh_1';envPlay(nm,{g:.6*Math.max(.35,p.g),dur:1.25,att:1.1,rel:.15,off:Math.random()*3,pan:p.pan,bus:'mon',tag:'tele',loop:nm==='r_lp_windhigh_1'});return}
  if(kind==='slam'){const q=spOf(o.x,o.y,40)||p;const L={king:['imp_air2','leaves'],bsnake:['imp_water','hiss'],pboar:['hit_crush','thud_b'],lion:['imp_fire2','crackle']}[(GV[m.k]||{b:m.k}).b]||['hit_crush','thud_b'];
   envPlay(one(L[0]),{g:.85*Math.max(.4,q.g),pan:q.pan,att:.003,rel:.2,bus:'skill'});envPlay(one(L[1]),{g:.5*Math.max(.4,q.g),at:.08,pan:q.pan,att:.02,rel:.5,bus:'skill'})}}catch(e){R5.err++}};
 /* ---------- รอบที่ 18 (10 พ.ย. 2569): เสียงทักษะธาตุของอสูร และเสียงบินของอสูรบิน (HOOK.monFx) ----------
    shot / melee: อสูรธาตุยิงหรือตีใส่เจ้า ได้ยินเสียงปล่อยพลังที่ตำแหน่งของมัน แล้วเสียงพลังธาตุนั้นกระทบตัวเจ้าตรงกลาง (สายฟ้าเปรี้ยงแล้วฟ้าร้องก้อง ไฟระเบิด น้ำแข็งแตก ศิลากระแทก พิษสาด คมลม ปราณมืด) แบบเดียวกับตอนผู้เล่นใช้วิชาใส่กัน
    btele / bslam: บอสตั้งท่า ได้ยินเสียงรวมพลังธาตุที่ตัวบอส ฟาดโดนเจ้าได้ยินเสียงกระทบที่ตัว หลบพ้นได้ยินเสียงกระทบพื้นตรงจุดนั้น
    takeoff / fly: อสูรบินเริ่มไล่ ได้ยินเสียงทะยานขึ้นฟ้า (twirl เสียงเดียวกับตอนผู้เล่นขึ้นกระบี่) บินอยู่ได้ยินเสียงกระพือปีกและลมผ่าน (ลมบนฟ้าชุดเดียวกับตอนผู้เล่นเหาะ) ไม่มีเสียงเท้า */
 const MEFX={thunder:{rel:'shockbolt',cast:'cast_air',chg:'throll',imp:[['shockbolt',1,0],['imp_air2',.95,.03],['hit_crush',.8,.05],['thunder',.7,.08,2.4]]},
  fire:{rel:'fireball',cast:'cast_fire',chg:'firechg',imp:[['imp_fire2',.95,0],['crackle',.45,.22,.8]]},
  ice:{rel:'coldwind',cast:'cast_air2',chg:'coldwind',imp:[['iceshat',.95,0],['imp_water2',.55,.05]]},
  earth:{rel:'stoneshot',cast:'cast_earth',chg:'cast_earth',imp:[['imp_earth',.9,0],['imp_earth2',.6,.06]]},
  poison:{rel:'waterbolt',cast:'hiss',chg:'hiss',imp:[['imp_water',.85,0],['hiss',.45,.1]]},
  wind:{rel:'swish',cast:'cast_air2',chg:'cast_air2',imp:[['imp_air',.9,0],['leaves',.4,.08]]},
  dark:{rel:'qibolt',cast:'swell',chg:'swell',imp:[['hit_pierce',.85,0],['imp_air',.45,.05]]}};
 const MFXW=new WeakMap();
 const mfxImp=(E,at,pan,g,gx)=>{E.imp.forEach(a=>{const n=one(a[0]);if(!n)return;const o={g:Math.min(1.2,a[1]*g*gx),at:at+a[2],pan,att:.003,rel:a[3]?Math.min(1.6,a[3]*.6):.25,bus:'skill'};if(a[3])o.dur=a[3];envPlay(n,o)})};
 HOOK.monFx=(kind,m,o)=>{try{const c=waCtx();if(!c||!m)return;o=o||{};const d0=MD[m.k]||{},el=o.el||d0.el,E=MEFX[el],boss=BOSSES.includes(m.k);R5.mfx=(R5.mfx||0)+1;
  const p=spOf(m.x,m.y,Math.max(HEAR[m.k]||60,60))||{g:.3,pan:0,lp:0,d:30};
  if(kind==='shot'||kind==='melee'){if(!E)return;const rg=kind==='shot',trv=rg?Math.min(.45,.05+.035*(p.d||0)):.03,gx=boss?1.2:1;
   if(rg){const cn=one(E.cast);if(cn)envPlay(cn,{g:.5*Math.max(.35,p.g),pan:p.pan,att:.005,rel:.15,bus:'skill'});const rn=one(E.rel);if(rn)envPlay(rn,{g:.8*Math.max(.4,p.g),at:.06,pan:p.pan,panTo:0,att:.006,rel:.2,bus:'skill'})}
   mfxImp(E,(rg?.06:0)+trv,0,o.buff?.55:.9,gx);return}
  if(kind==='btele'){if(!E)return;const n=one(E.chg);const cx9=window.__CHGX?window.__CHGX(m):.6;if(n)envPlay(n,{g:cx9*Math.max(cx9>.6?.6:.35,p.g),dur:1.25,att:1,rel:.15,pan:p.pan,bus:'skill',tag:'mtele'});
   if(el==='thunder')for(let i=0;i<4;i++){const s=one(i%2?'shockbolt':'cast_air');if(s)envPlay(s,{g:(.12+.12*i)*Math.max(.35,p.g),at:.1+.25*i,pan:p.pan,att:.004,rel:.08,bus:'skill'})}
   if(d0.fly){const tw=rs('twirl');if(tw.length)knSp(tw,.5*Math.max(.3,p.g),p,.85,0,{bus:'mon',pri:1})}return}
  if(kind==='bslam'){if(!E)return;{const bi=one('bossimp');if(bi){const q=o.hit?{pan:0,g:1}:(spOf(o.x,o.y,40)||p);envPlay(bi,{g:(o.hit?1:.75)*Math.max(.4,q.g),at:.01,pan:q.pan,att:.003,rel:.6,bus:'skill'})}}/* รอบที่ 20: เสียงกระแทกหนักบันทึกจริง */if(o.hit)mfxImp(E,.02,0,1,1.25);else{const q=spOf(o.x,o.y,40)||p;mfxImp(E,.02,q.pan,.8*Math.max(.35,q.g),1)}return}
  if(kind==='takeoff'){if(!d0.fly)return;const tw=rs('twirl');if(tw.length)knSp(tw,.55*Math.max(.3,p.g),p,boss?.8:1,0,{bus:'mon',pri:1});
   envPlay('r_lp_windhigh_1',{g:.35*Math.max(.3,p.g),dur:1.6,att:.25,rel:1,off:Math.random()*4,pan:p.pan,loop:true,bus:'mon',tag:'mfly'});return}
  if(kind==='fly'){if(!d0.fly||!ambOn||document.hidden||medCur<.05)return;const now=Date.now();let L=typeof m==='object'&&m.ai?MFXW.get(m):null;if(!L){L={w:0,a:0};if(m.ai)MFXW.set(m,L)}
   const q=spOf(m.x,m.y,boss?60:36);if(!q)return;const g=Math.min(1,q.g*medCur*(o.soft?.8:1));if(g<.02)return;
   if(now-L.w>=(boss?700:480)){L.w=now;knSp(rs(boss||Math.random()<.6?'wingbeat':'smallwings'),(boss?.9:.7)*g,q,boss?.75:1,0,{bus:'mon'})}
   if(now-(L.s||0)>=1500&&Math.random()<.5){L.s=now;const wn=one('whoosh');if(wn)envPlay(wn,{g:(boss?.55:.4)*g,pan:q.pan,att:.005,rel:.25,bus:'mon'})}/* รอบที่ 20: ลมวืดผ่านตัวตอนบินโฉบ */
   if(now-L.a>=2400){L.a=now;envPlay('r_lp_windhigh_1',{g:(boss?.4:.28)*g,dur:1.8,att:.4,rel:1.1,off:Math.random()*4,pan:q.pan,panTo:q.pan*.5,loop:true,bus:'mon',tag:'mfly'})}
   return}}catch(e){R5.err++}};
 /* รอบที่ 19: เล่นเสียงจริงตามชื่อชุดเสียง (ไม่มีเสียงสังเคราะห์) ยังถอดรหัสไม่เสร็จ รอแล้วเล่นตามหลังครั้งเดียว */
 HOOK.snd18=(k,g,at,tr)=>{try{const c=waCtx();if(!c)return false;const n=one(k);if(!n)return false;if(!KN.buf[n]){knWant(n,1);if(!tr)setTimeout(()=>{try{HOOK.snd18(k,g,at,1)}catch(e){}},450);return true}return !!envPlay(n,{g:g==null?.8:g,at:at||0,att:.005,rel:.3,bus:'skill'})}catch(e){R5.err++;return false}};
 HOOK.eng2={c:()=>waCtx(),bus:(c,n)=>busIn(c,n),buf:n=>KN.buf[n],want:n=>{try{knWant(n,1)}catch(e){}},lp:n=>KN.lp[n],env:(n,o)=>envPlay(n,o),med:()=>medCur};HOOK.envK=(k,o)=>{try{const n=one(k);if(!n)return null;if(!KN.buf[n]){knWant(n,1);return null}return envPlay(n,o)}catch(e){return null}};HOOK.spAt=(x,y,R)=>{try{const p=spOf(x,y,R);return p?{g:p.g*medCur,pan:p.pan}:null}catch(e){return null}};
 HOOK.sndAt=(k,x,y,R,g,tr)=>{try{const c=waCtx();if(!c)return false;const p=spOf(x,y,R||30);if(!p||!(p.g>.02))return false;const n=one(k);if(!n)return false;if(!KN.buf[n]){knWant(n,1);if(!tr)setTimeout(()=>{try{HOOK.sndAt(k,x,y,R,g,1)}catch(e){}},450);return false}return !!envPlay(n,{g:Math.min(1,(g==null?.5:g)*p.g*medCur),pan:p.pan,att:.01,rel:.4,bus:'amb'})}catch(e){R5.err++;return false}};/* รอบที่ 21: เสียงจริงที่ตำแหน่งในโลก (เรือเหาะที่จอดอยู่) */
 /* ---------- บรรยากาศหลายชั้น (AMB) ---------- */
 const AMBP={v:{gust:['r_lp_windopen_1'],every:[11,20],gg:[.08,.14],att:[1.2,2],sus:[1,2],rel:[2.5,3.5],leaves:.45,ins:.022},
  re:{gust:['r_lp_windopen_1'],every:[8,16],gg:[.12,.2],att:[1.2,2],sus:[1,2],rel:[2.5,3.5],leaves:.55,ins:.04},rw:{gust:['r_lp_windopen_1'],every:[8,16],gg:[.11,.18],att:[1.2,2],sus:[1,2],rel:[2.5,3.5],leaves:.6,ins:.04},
  rn:{gust:['r_lp_windopen_1'],every:[9,17],gg:[.11,.18],att:[1.2,2],sus:[1,2],rel:[2.5,3.5],leaves:.55,ins:.035},rs:{gust:['r_lp_windforest_1'],every:[8,15],gg:[.12,.2],att:[1.4,2],sus:[1,2],rel:[2.8,3.5],leaves:.75,creak:.25,ins:.035},
  b:{gust:['r_lp_windforest_1'],every:[8,15],gg:[.12,.19],att:[1.6,2.2],sus:[1,1.8],rel:[2.8,3.6],leaves:.9,creak:.35,ins:.03,canopy:3600},
  w:{gust:['r_lp_windhigh_1'],storm:1,every:[9,16],gg:[.3,.46],att:[.7,1.1],sus:[.8,1.5],rel:[3.5,4.5],leaves:.95,creak:.2},
  rd:{gust:['r_lp_windopen_1'],every:[10,19],gg:[.12,.2],att:[1.2,2],sus:[1,2],rel:[2.5,3.5],leaves:.5,ins:.03},m:{gust:['r_lp_windhigh_1'],storm:1,every:[8,14],gg:[.26,.4],att:[.8,1.2],sus:[.8,1.6],rel:[3.5,4.5],leaves:.3},
  k2:{gust:['r_lp_windforest_1'],every:[12,20],gg:[.08,.13],att:[1.4,2],sus:[1,2],rel:[2.5,3.5],leaves:.7,ins:.025},
  e1:{gust:['r_lp_windopen_1'],every:[9,17],gg:[.1,.17],att:[1.2,2],sus:[1,2],rel:[2.5,3.5],leaves:.3},tf:{gust:['r_lp_windopen_1'],every:[8,15],gg:[.1,.17],att:[1.2,2],sus:[1,2],rel:[2.5,3.5],leaves:.2,ins:.02},tw:{gust:['r_lp_windopen_1'],every:[10,18],gg:[.1,.16],att:[1.2,2],sus:[1,2],rel:[2.5,3.5],leaves:.05},
  k4:{gust:['r_lp_windhigh_1'],every:[9,15],gg:[.14,.22],att:[.9,1.4],sus:[1,2],rel:[3,4],leaves:.4,creak:.2},ew1:{gust:['r_lp_windforest_1'],every:[8,14],gg:[.12,.2],att:[1.6,2.2],sus:[1,1.8],rel:[2.8,3.6],leaves:.9,creak:.4,ins:.03,canopy:2800},ew2:{gust:['r_lp_windhigh_1'],storm:1,every:[8,14],gg:[.28,.42],att:[.8,1.2],sus:[.8,1.6],rel:[3.5,4.5],leaves:.3}};window.__AMBP=AMBP;/* รอบที่ 77: ระลอกลมของสถานที่ใหม่ลงทะเบียนเพิ่มได้ */
 const ENVRV={b:{room:.5,damp:.4,wet:.09},k2:{room:.5,damp:.4,wet:.08},w:{room:.8,damp:.25,wet:.13},m:{room:.85,damp:.22,wet:.13},c:{room:.7,damp:.3,wet:.12},k1:{room:.68,damp:.3,wet:.12},k3:{room:.75,damp:.28,wet:.13},in:{room:.42,damp:.55,wet:.1},dk:{room:.66,damp:.32,wet:.12},k4:{room:.78,damp:.26,wet:.15},ew1:{room:.5,damp:.4,wet:.09},ew2:{room:.85,damp:.22,wet:.13},cave:{room:.88,damp:.2,wet:.17}};
 /* วัดจริงด้วย OfflineAudioContext (เสียงฟัน เสียงกระบี่ เสียงคน เสียงเท้า): ป่าไผ่ก้องเบากว่าเสียงตรง 20 dB จางใน 1.2 วินาที (ก้องนิดๆ) หุบเขา 13 dB ภูเขา 12 dB จาง 2 ถึง 3 วินาที เมืองหลวงพื้นหิน 15 dB ในอาคาร 20 dB ถ้ำ (โซนที่มี cave:1 หรือรหัสขึ้นต้น cave) 10 dB จางราว 3 วินาที หมู่บ้านและทุ่งโล่งไม่ก้อง */
 window.__AMBP=AMBP;/* รอบที่ 54: ดินแดนลับลงทะเบียนระลอกลม */Object.assign(AMBP,{fb:AMBP.b,fs:AMBP.rs,wb:AMBP.w,ma:AMBP.m,mp:AMBP.m,g1:AMBP.m,g2:AMBP.m,g3:AMBP.w,g4:AMBP.b,g5:AMBP.b,g6:AMBP.m,n1:AMBP.m,n2:AMBP.w,n3:AMBP.m,d1:AMBP.w,d2:AMBP.b,d3:AMBP.m});Object.assign(ENVRV,{fb:ENVRV.b,fs:ENVRV.b,wb:ENVRV.w,ma:ENVRV.m,mp:ENVRV.m,g1:ENVRV.m,g2:ENVRV.m,g3:ENVRV.w,g4:ENVRV.b,g5:ENVRV.b,g6:ENVRV.m,n1:ENVRV.m,n2:ENVRV.w,n3:ENVRV.m,d1:ENVRV.w,d2:ENVRV.b,d3:ENVRV.m,cm:{room:.66,damp:.3,wet:.1}});/* รอบ 15 ชุดที่ 9: เขตล่าเก่าที่เคยไม่มีลมและห้องก้อง ใช้ชุดของเขตพี่น้อง */
 const envKey=z=>!z?'':(window.__PWENV&&window.__PWENV(z.id,S.x,S.y))||((z.cave||/^cave/.test(z.id))?'cave':(/^bd_/.test(z.id)||z.id==='ps_in')?'in':z.id);
 const rvEnv=(z,tc)=>{try{const c=waCtx();if(!c)return;const M=mixInit(c),k=envKey(z);if(M.env===k)return;M.env=k;if(M.rv)M.rv.set(ENVRV[k]||null,tc||.6)}catch(e){R5.err++}};
 const AMB={next:0,tree:0,ins:{v:1,tg:1,t:0},err:0};
 const TREES=()=>W.filter(w=>w.lm&&/^ต้น.*ใหญ่/.test(w.n));
 const nearTree=()=>{const z=zoneAt(S.x,S.y);if(!z)return null;let b=null,bd=26;TREES().forEach(w=>{if(w.z!==z.id)return;const d=Math.hypot(w.x-S.x,w.y-S.y);if(d<bd){bd=d;b=w}});return b};
 const gust=p=>{const nm=p.gust[Math.floor(Math.random()*p.gust.length)],b=KN.buf[nm];if(!b){knWant(nm,1);return false}
  const rn=a=>a[0]+Math.random()*(a[1]-a[0]),A=rn(p.att),D=.5;let Sd=rn(p.sus),Rl=rn(p.rel),tot=A+D+Sd+Rl;if(tot>8){Rl=Math.max(1.5,Rl-(tot-8));tot=A+D+Sd+Rl}if(tot<5){Sd+=5-tot;tot=5}/* ลมหนึ่งระลอกยาว 5 ถึง 8 วินาทีเสมอ (คำสั่งผู้บงการ) */const pk=rn(p.gg)*medCur;if(pk<.01)return false;
  const ps=(Math.random()<.5?-1:1)*(.3+Math.random()*.45),r=envPlay(nm,{bus:'amb',g:pk,dur:tot,att:A,dec:D,sus:p.storm?.5:.75,rel:Rl,off:Math.random()*Math.max(0,b.duration-2),loop:true,pan:ps,panTo:-ps*.6,lp:p.canopy||0,tag:'gust'});
  if(!r)return false;R5.gust++;
  if(Math.random()<(p.leaves||0)){const lt=p.storm?A+D+Sd*.5:A*.6;if(envPlay(one('leaves'),{bus:'amb',g:Math.min(.5,pk*(p.storm?.9:.8)),at:lt,dur:2.9,att:.35,rel:1.3,pan:ps*.5,panTo:-ps*.3,tag:'leaves'}))R5.leaves++}/* ใบไม้ไหวตามลม พายุจางแล้วเหลือเสียงใบไผ่เสียดสี */
  if(p.creak&&Math.random()<p.creak)envPlay(one('creaktree'),{bus:'amb',g:pk*.6,at:A+.4,att:.05,rel:.6,pan:-ps*.4,tag:'creak'});
  const tr=nearTree();if(tr){const q=spOf(tr.x,tr.y,26);if(q&&envPlay(one('leaves'),{bus:'amb',g:Math.min(.6,.25+pk*1.5)*q.g,at:A*.5,dur:2.9,att:.4,rel:1.3,pan:q.pan,lp:q.lp,tag:'tree'}))R5.tree++}/* ใกล้ต้นไม้ใหญ่ ลมผ่านกิ่งก้านดังจากทิศของต้นไม้ */
  return true};
 setInterval(()=>{try{const now=Date.now(),c=waCtx(),z=zoneAt(S.x,S.y),p=z?AMBP[envKey(z)]:null,on=!!(c&&ambOn&&!document.hidden&&!S.fl&&medCur>.08);
   if(c)rvEnv(z);
   /* แมลงร้องเบาๆ สุ่มความดังขึ้นลงช้าๆ */
   if(on&&p&&p.ins&&!(window.__Q9BED&&window.__Q9BED(z))){const I=AMB.ins;if(now>I.t){I.t=now+3000+Math.random()*3000;I.tg=.55+Math.random()*.6}I.v+=(I.tg-I.v)*.08;bedSet('ins','r_lp_night_1',p.ins*I.v*medCur,0,20000,1,1.2);R5.ins=1}else if(BED.L.ins)bedSet('ins',null);
   if(!on||!p)return;if(now<AMB.next)return;
   if(now-(WG.any||0)<1200){AMB.next=now+800;return}/* เว้นจังหวะกับเสียงชีวิตในเขตอื่น ไม่ทับกัน */
   AMB.next=now+(p.every[0]+Math.random()*(p.every[1]-p.every[0]))*1000;gust(p)}catch(e){AMB.err++}},250);
 /* ใกล้ต้นไม้ใหญ่ระหว่างระลอกลม: ใบไม้ไหวเบาๆ จากทิศของต้นไม้ทุก 4 ถึง 8 วินาที */
 setInterval(()=>{try{const now=Date.now();if(now<AMB.tree||!ambOn||document.hidden||S.fl||medCur<.1||!waCtx())return;AMB.tree=now+4000+Math.random()*4000;const tr=nearTree();if(!tr)return;const q=spOf(tr.x,tr.y,26);if(!q)return;
  if(envPlay(one(Math.random()<.2?'creaktree':'leaves'),{bus:'amb',g:.32*q.g*medCur,dur:2.6,att:.5,rel:1.2,pan:q.pan,lp:q.lp,tag:'tree'}))R5.tree++}catch(e){AMB.err++}},500);
 /* ---------- เปลี่ยนแผนที่: หยุดเสียงเก่าก่อนเล่นเสียงใหม่ (กฎหมวด 9.6) ---------- */
 function stopAllAmbience(){['zone','w1','w2','wf','ins'].forEach(id=>{const L=BED.L[id];if(L){bedStop(L,.25);delete BED.L[id]}});
  VM.live.forEach(r=>{if(r.amb||r.bus==='amb'||r.bus==='world')fadeRec(r,.25)});LIVE.forEach(e=>{if((e.bus==='amb'||/^n_/.test(e.role))&&!e.fade)fadeOut(e,250)});
  const n=Date.now();AMB.next=n+2500;SCNT.next=n+3000;WG.any=n}
 function stopAllMonsterSounds(){VM.live.forEach(r=>{if(r.bus==='mon'||r.bus==='pl')fadeRec(r,.15)});LIVE.forEach(e=>{if(/^m_/.test(e.role)&&!e.fade)fadeOut(e,150)});
  MS.forEach(m=>{m.sv=0;m.vt=0});SPA.q=[];SPA.lastMon=Date.now()}
 function playNewAmbience(g,z){const B=zbedOf();if(B&&ambOn&&!S.fl&&!document.hidden)bedSet('zone',B[0],B[1]*medCur,0,B[2]||20000,1,.5);rvEnv(z,.3);
  if(MUS.bus&&MUS.on&&MUS.bus.c){MUS.bus.out.gain.setTargetAtTime(0,MUS.bus.c.currentTime,.12);MUS.fadeT=Date.now()-850}/* ดนตรีเดิมจางเร็ว เพลงของสถานที่ใหม่ขึ้นตามหลัง 0.25 วินาที */
  AMB.next=Date.now()+1500+Math.random()*2500}
 function onMapChange(from,to,z){MAPC.n++;MAPC.t=Date.now();MAPC.last=(from||'-')+' > '+to;R5.map++;stopAllAmbience();stopAllMonsterSounds();playNewAmbience(to,z)}
 mapCheck=function(){const z=zoneAt(S.x,S.y);if(!z)return;const g=grpKey(z);if(g===MAPC.g)return;const from=MAPC.g;MAPC.g=g;if(!from){playNewAmbience(g,z);return}onMapChange(from,g,z)};
 setInterval(()=>{try{mapCheck()}catch(e){R5.err++}},100);/* ทุกทางที่ย้ายตำแหน่ง (เดิน วงเวทย์ ประตู ตาย ยันต์ ผู้พัฒนาวาร์ป) ตรวจภายใน 0.1 วินาที */
 const WMOD={v:1,tg:1,t:0};/* ลำธารซ่าเบาสลับแรง */
 setInterval(()=>{const n=Date.now();if(n>WMOD.t){WMOD.t=n+2000+Math.random()*3000;WMOD.tg=.7+Math.random()*.45}WMOD.v+=(WMOD.tg-WMOD.v)*.12},250);
 /* ---------- ตัวตรวจเบื้องหลัง CHK ของเสียงรอบที่ 5 ---------- */
 CHK.push(()=>{const o=[],c=waCtx();if(!c)return o;const M=mixInit(c),now=c.currentTime;
  Object.keys(BUSG).forEach(k=>{const b=M.bus[k];if(!b)o.push('ช่องเสียง: ไม่มีช่อง '+k);else if(Math.abs(b.g.gain.value-BUSG[k])>.001)o.push('ช่องเสียง: ความดังช่อง '+k+' ผิดจาก '+BUSG[k])});
  if(M.bus.mon&&(Math.abs(M.bus.mon.hp.frequency.value-300)>1||Math.abs(M.bus.mon.lp.frequency.value-3000)>1))o.push('ช่องเสียงอสูร: ย่านความถี่ไม่ใช่ 300 ถึง 3000 เฮิรตซ์');
  if(Date.now()-MAPC.t>800){let old=0;VM.live.forEach(r=>{if(r.end>now+.2&&(r.bus==='amb'||r.bus==='mon'||r.bus==='world')&&r.grp&&r.grp!==MAPC.g)old++});if(old)o.push('เปลี่ยนแผนที่: เสียงของแผนที่เก่ายังค้างอยู่')}
  const z=zoneAt(S.x,S.y),B=zbedOf();if(BED.L.zone&&B&&BED.L.zone.name!==B[0]&&Date.now()-MAPC.t>3000&&Date.now()-(BED.zok||0)>3000)o.push('เปลี่ยนแผนที่: ลูปบรรยากาศไม่ตรงกับแผนที่ปัจจุบัน');/* ชุดแก้รอบ 199 ครั้งที่สอง: ฟ้องเมื่อไม่ตรงค้างเกิน 3 วินาทีจริง (ตัวตั้งลูปไม่เห็นว่าตรงเลย 3 วินาที) เดิมฟ้องผิดทุกครั้งที่ตัวตรวจวนมาตรงช่วง 0.4 วินาทีหลังข้ามเขตเปิดที่ลูปต่างกัน (เขตเปิดเป็นแผนที่เดียวกัน ไม่มีช่วงผ่อนผันของการเปลี่ยนแผนที่) */
  window.__SPRAW=1;let t=null;try{t=spOf(S.x+30,S.y,100)}finally{window.__SPRAW=0}/* รอบ 212: ตัวตรวจโมเดลระยะวัดแบบไม่นับผนังอาคาร */if(!t||Math.abs(t.g-(10/30))>.05&&!t.back)o.push('เสียงเชิงพื้นที่: โมเดลระยะ inverse ผิด');
  if(R5.err)o.push('เสียงรอบที่ 5: เคยผิดพลาด ดูจำนวนใน Shift+F8');if(AMB.err)o.push('บรรยากาศหลายชั้น: เคยผิดพลาด ดูจำนวนใน Shift+F8');
  RVL.forEach((R,i)=>{if(R.combs.some(x=>!(x.lp.Q.value<=-3)||!(x.fb.gain.value<.96)))o.push('ห้องก้อง: วงป้อนกลับเสี่ยงหอน ชุดที่ '+(i+1))});if(LV.fix)o.push('ระบบเสียง: เคยพบเสียงรวมดังค้างผิดปกติและล้างห้องก้องแล้ว');
  ['r_throll_1','r_swell_1','r_firechg_1','r_coldwind_1','r_iceshat_1','r_ring_1','r_whistle_1','r_gong_1'].forEach(n=>{if(KN.pack&&!KN.url[n])o.push('ชุดเสียงใหม่: ไม่มีไฟล์ '+n)});return o});
 /* เสียงของวิชาที่ติดตั้งอยู่: แจ้งว่ายังใช้อยู่ทุก 20 วินาที ระบบคืนหน่วยความจำจะไม่ลบทิ้ง และโหลดใหม่ทันทีถ้าหาย (กันกดวิชาแล้วเงียบ) */
 setInterval(()=>{try{if(!KN.pack)return;(S.slots||[]).forEach(id=>{const k=id&&SK[id];if(k&&!k.passive){skWant(id,k);skWant5(id,k)}})}catch(e){R5.err++}},20000);
 /* ตัวเฝ้าระดับเสียงรวม (ตรวจทุก 1 วินาที): ดังเกิน -3 dBFS ค้าง 5 วินาที หรือดังเกินเต็มสเกล (ห้องก้องหอน) ล้างห้องก้องทุกชุดให้เอง แล้วบันทึกบั๊ก */
 setInterval(()=>{try{if(window.__PERF&&window.__PERF.low&&(LV.sk=(LV.sk|0)+1)%3)return;/* รอบที่ 68: โหมดลื่นวัดระดับเสียงห่างขึ้น */const c=waCtx();if(!c||!MIX.an||MIX.c!==c||c.state!=='running')return;if(!LV.buf)LV.buf=new Float32Array(MIX.an.fftSize);MIX.an.getFloatTimeDomainData(LV.buf);let s=0;for(let i=0;i<LV.buf.length;i++)s+=LV.buf[i]*LV.buf[i];const rms=Math.sqrt(s/LV.buf.length);LV.rms=rms;
  if(rms>2||(rms>.7&&++LV.hot>=5)){LV.hot=0;LV.fix++;RVL.forEach(R=>R.flush());bugLog('ระบบเสียง','เสียงรวมดังค้างผิดปกติ ล้างห้องก้องให้แล้ว',{rms:+Math.min(rms,1e6).toFixed(2)})}else if(rms<=.7)LV.hot=0}catch(e){R5.err++}},1000);/* ดังเกินเต็มสเกล 2 เท่า (เสียงจริงดังขนาดนี้ไม่ได้) = หอนแน่นอน ล้างทันทีภายใน 1 วินาที */
 HOOK.R5A={R5,MIX,MAPC,AMB,SKS,BUSG,elOf,envPlay,chgStart,gust,onMapChange,stopAllAmbience,stopAllMonsterSounds,playNewAmbience,nearTree,spOf,grpKey,RVL,LV};
 /* รอบ 107: เสียงแป้นพิมพ์จริง (r_quill_4 keyboard typing ของ Mixkit เดิมถูกปนอยู่ในชุดเสียงพู่กัน) ดังทีละแป้นตอนพิมพ์ในช่องพิมพ์ทุกช่อง แชท ตั้งชื่อ ใส่จำนวน */
 const KBT={t:0,n:0};const kbTap=()=>{const n=Date.now();if(n-KBT.t<45)return;KBT.t=n;if(!KN.url.r_quill_4)return;if(!KN.buf.r_quill_4){knWant('r_quill_4',1);return}const d=KN.buf.r_quill_4.duration;KBT.n++;envPlay('r_quill_4',{g:.42,off:Math.random()*Math.max(0,d-.2),dur:.11,att:.003,rel:.05})};
 try{const IN=document.getElementById('in');if(IN)IN.addEventListener('input',()=>{try{kbTap()}catch(e){}})}catch(e){}
 window.__AUDIO={ROLE,LIVE,play,NCAT,nMuted,KBT,stopRole,setLayer,skRole,R5A:HOOK.R5A,dbg:()=>({duckCur,duckUntil,now:Date.now(),tick:!!tick}),KN,FOOT,diag:()=>{const D=audDiag(),M=musDiag(),P=spDiag(),F=fxDiag();D.mus=M;D.sp=P;D.fx=F;D.problems=D.problems.concat(M.problems,P.problems,F.problems);return D},repair:()=>audRepair().concat(musRepair(),spRepair()),libMenu,knPlay,stepPlay,MUS,MSTY,musDiag,musMenu,insPlay,SPA,spOf,HEAR,WIND,fxDiag,FT,FT204,FSURF,surfAt,IMP,med:()=>medCur,scnPlay,SCN,SCNX,skPlay3,SKC,MVOX,mvPlay,fxMenuItems,BED,WATERS,waterSurf,WB,VM,knWant,KQ,rs,SEQ,seqPlay,landPlay,KNB,knExp,SYN,KN_SILENT,KN_LOCAL,mpAct,knEvict,knPump,ZBED,KNBY,PLA,PLR,PLW,plAct,plHear,ACTREG,ACTRX,ACTMAP,ACT_EXEMPT,ACT_EXEMPT_RE,SAYM,vmEvict,chkActRegistry,chkActLoss,chkVoiceBudget,VB,spaSample,spaWin};
TIPS.push('กด Home เพิ่มเสียงรอบข้าง กด End ลดเสียงรอบข้าง ได้เหมือน Shift+Home และ Shift+End');
 TIPS.push('ดนตรีจีนโบราณเปลี่ยนตามสถานที่ Shift+Page Up หรือ Shift+Page Down ปรับเสียงดนตรี F3 เปิดปิดดนตรีและเสียงบรรยากาศ ถ้าไม่ได้ยินให้กดปุ่มใดก็ได้หนึ่งครั้งก่อน');
 TIPS.push('Shift+Home เพิ่มเสียงรอบข้าง คือเสียงบรรยากาศ สัตว์ อาวุธ เอฟเฟกต์ และของใช้ Shift+End ลดเสียงรอบข้าง ระดับ 0 ถึง 10 ค่าเริ่มต้น 5');
 NEWS.push({id:18,d:'2026-10-26',c:[C_SYS],h:'ระบบเสียงใหม่ จากไฟล์เสียงจริงทั้งหมด',t:'เปลี่ยนเสียงปี๊บเป็นไฟล์เสียงจริง มีคลังเสียงกลาง ดนตรีประกอบ เสียงบรรยากาศ และเสียงวิชาแยกตามธาตุ',x:[
  'ปิดเสียงปี๊บและเสียงสังเคราะห์ทุกชนิด เปลี่ยนเป็นไฟล์เสียงจริง ลิงก์ไหนเสียจะลองลิงก์สำรองเองอัตโนมัติ',
  'เสียงแบ่งเป็น 4 ช่อง คือ เมนู ต่อสู้ บรรยากาศ และดนตรี เสียงสำคัญเช่นระเบิดวิชา เลื่อนขั้น และตาย จะทำให้ดนตรีและบรรยากาศเบาลงชั่วครู่',
  'วิชาแต่ละธาตุมีเสียงของตัวเอง เช่น ไฟ สายฟ้า น้ำแข็ง ศิลา รักษา และเกราะปราณ',
  'เสียงสั้นเล่นสั้นตามธรรมชาติ เสียงต่อเนื่องเล่นเต็มไฟล์ เสียงเดินและฟันกระบี่เปลี่ยนโทนเล็กน้อยไม่ให้ซ้ำเหมือนเดิม',
  'กด F3 เปิดปิดดนตรีและเสียงบรรยากาศ']});
  /* ===== PATCH 14 AUDIO FIX (เพิ่มต่อท้าย) ถ้าต้องการย้อนกลับ ใช้ไฟล์สำรอง index.backup-before-patch14.html ===== */
  try{
   ROLE.button.cap=.12;ROLE.button.vol=.45;ROLE.open.cap=.35;
   ['swoosh','punch','spell','fire','thunder','ice','earth','heal','buff','whoosh','explosion','clash'].forEach(r=>{const R=ROLE[r];if(R){R.mode='short';R.cap=Math.min(R.cap||.65,({clash:2.5,swoosh:1.2,thunder:3.5})[r]||.65)}});
   
   if(typeof NEWS!=='undefined')NEWS.push({id:19,d:'2026-10-26',c:[C_SYS],h:'แก้เสียงซ้อนในเมนูและกระเป๋า',t:'เสียงเลื่อนเมนูและกระเป๋านิ่งและสั้นลง ไม่ซ้อนกัน เสียงมอนสเตอร์ ผู้คน และบรรยากาศไม่ดังทะลุเข้าเมนู วิชาแต่ละครั้งมีเสียงเดียว',x:[
    'เสียงเมนูเล่นทีละเสียง ใช้ไฟล์เดียวและโทนเดียวทุกครั้ง',
    'เปิดกระเป๋าแล้วใช้ไอเทม ไม่ยิงเสียงเปิดกระเป๋าซ้ำ',
    'ขณะอยู่ในเมนู กระเป๋า หรือหน้าตั้งค่า ดนตรีและบรรยากาศเบาลง และไม่มีเสียงมอนสเตอร์หรือ ผู้คน',
    'ผู้คนส่งเสียงเฉพาะตัวที่อยู่ใกล้ในระยะ 6 ก้าว ห่างกันอย่างน้อย 8 วินาที มอนสเตอร์ระยะ 8 ก้าว ห่างกัน 6 วินาที ปิดได้ด้วยโหมดข้อความเงียบ',
    'วิชาแต่ละครั้งเล่นเสียงเดียว ตอนออโต้เสียงเบาลงและห่างกันอย่างน้อย 1.2 วินาที']});
  }catch(e){}
  /* ===== PATCH 16 AUDIO: เสียงใหม่ทั้งหมดจาก audio_links.txt ===== */
  try{
   const lastW={};const once=(k,ms)=>{const n=Date.now();if(n-(lastW[k]||0)<ms)return false;lastW[k]=n;return true};
   setInterval(()=>{try{/* กฎเหล็กหมวด 2: เปิดเมนูหรือช่องพิมพ์ เสียงเตือนและบรรยากาศยังดังตามปกติ */
    if(S.hp>0&&S.hp<mhp()*.3&&once('hb',6000))play('heartbeat',.8);
    const z=zoneAt(S.x,S.y);
    if(z&&!z.safe){const b=MS.find(m=>!m.dead&&BOSSES.includes(m.k)&&m.z===z.id&&dist(S,m)<=12);if(b&&once('bn',20000))play('bossnear',.9);}/* ฝน ค้างคาว และกบแบบสุ่มไม่มีทิศเดิมเอาออกแล้ว กบร้องจากริมน้ำจริง ค้างคาวในหุบเขาและเทือกเขา เป็นเสียงชีวิตในเขต (ส่วน fx) */
    }catch(e){}},2000);
   window.addEventListener('offline',()=>play('offline',.8));window.addEventListener('online',()=>play('online',.8));
   /* เสียงออกจากระบบ ยุบรวมไว้ใน A.logout ต้นฉบับแล้ว (sfx('logout')) */
   NEWS.push({id:21,d:'2026-10-27',c:[C_SYS],h:'เปลี่ยนเสียงทั้งหมดเป็นชุดใหม่ ทุกทักษะ ทุกอสูร ทุกแผนที่มีเสียงของตัวเอง',t:'ลบเสียงเก่าออกหมด ใช้ลิงก์เสียงชุดใหม่ 176 ลิงก์ ทักษะ 29 วิชา อสูร 13 ชนิด ผู้คน บรรยากาศ และดนตรีแยกตามแผนที่มีเสียงเฉพาะตัว',x:[
    'ลบคลังเสียงเก่าทั้งหมดออกจากเกม ทั้งไฟล์ในโฟลเดอร์ sounds และลิงก์ชุดเดิม ใช้เฉพาะลิงก์ในไฟล์เสียงชุดใหม่',
    'ทุกทักษะมีเสียงของตัวเอง ทั้งหมัด ดัชนีปราณ กระบี่ ไฟ สายฟ้า ศิลา รักษา เกราะปราณ และวิชาของสามสำนัก',
    'อสูรแต่ละชนิดมีเสียงเฉพาะตัว ตั้งแต่กระต่ายจนถึงราชสีห์เพลิงสวรรค์ และมีเสียงเตือนเมื่อเข้าใกล้บอส',
    'แต่ละแผนที่มีเสียงบรรยากาศและดนตรีของตัวเอง เดินเท้าบนพื้นต่างชนิดเสียงฝีเท้าต่างกัน',
    'เสียงเข้าสู่ระบบ สร้างบัญชี ออกจากระบบ ซื้อขาย สวมใส่ ถอด ทิ้งของ ทะลวงสำเร็จหรือล้มเหลว หัวใจเต้นเมื่อเลือดต่ำ มีเสียงของตัวเอง',
    'ลิงก์ไหนโหลดไม่ได้ ระบบข้ามไปใช้เสียงสำรองในหมวดเดียวกันเอง']});
  }catch(e){}

  renderMob()}

//#endregion [game 001200]

//#region [game 001400] อัปเดต 30 ตุลาคม 2569: เสียงเดินดังทุกก้าว เปิดเมนูไม่หรี่เสียง ชุดเสียงใหม่ และแก้ต…
/* ===== อัปเดต 30 ตุลาคม 2569: เสียงเดินดังทุกก้าว เปิดเมนูไม่หรี่เสียง ชุดเสียงใหม่ และแก้ตัวตรวจเบื้องหลัง (ประกาศไว้ท้ายสุดเพื่อให้เป็นอัปเดตล่าสุดตอนเข้าเกม) ===== */
try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-10-30',c:[C_SYS,C_FIX],h:'เสียงเดินดังทุกก้าว เปิดเมนูไม่หรี่เสียง และชุดเสียงใหม่ 51 เสียง',t:'เดิน 1 ก้าวมีเสียงเท้า 1 ครั้งเสมอแม้กดค้าง เปิดเมนูหรือกระเป๋าแล้วดนตรีและเสียงรอบตัวดังตามปกติ และเพิ่มชุดเสียงใหม่ฝังในเกม',x:[
 'เสียงเท้าดังทันทีทุกก้าวที่เดินได้จริง ทั้งกดลูกศรทีละครั้งและกดค้างที่เดิน 10 ก้าวต่อวินาที เดิมเสียงเท้าดังได้ไม่เกิน 1 ครั้งต่อ 0.38 วินาที จึงดังช้ากว่าก้าวจริงและขาดหายบางก้าว',
 'เสียงเท้ามี 10 แบบ สุ่มสลับไม่ซ้ำกับก้าวก่อน โทนเปลี่ยนตามพื้น ดินในหมู่บ้าน หญ้าและใบไม้ในทุ่งและป่า ป่าไผ่ กรวดในหุบเขาและทางหมาป่า หินบนภูเขา พื้นหินในเมืองหลวงและสำนัก และพื้นไม้ในอาคาร',
 'ขณะขี่กระบี่เหาะ ไม่มีเสียงเท้า เปลี่ยนเป็นเสียงลมเบาๆ ทุกก้าว',
 'เปิดเมนู กระเป๋า หรือช่องพิมพ์ข้อความ ดนตรีและเสียงบรรยากาศดังเท่าเดิม และยังได้ยินเสียงผู้คน อสูร และธรรมชาติรอบตัวตามปกติ เดิมดนตรีและบรรยากาศลดเหลือประมาณ 12 เปอร์เซ็นต์และเสียงรอบตัวเงียบ',
 'ดนตรียังเบาลงชั่วครู่เฉพาะเหตุการณ์ใหญ่ เช่น เลื่อนขั้น ตาย ปราบบอส และข้อความแชทเข้า เพื่อให้ได้ยินเสียงเตือนชัด',
 'ชุดเสียงใหม่ 51 เสียงฝังอยู่ในเกม ไม่ต้องโหลดจากเว็บอื่น ใช้กับ เดิน เข้าและออกอาคาร เปิด พลิก และปิดคู่มือกับบันทึกการอัพเดท เรียนคัมภีร์ ทิ้งของ ชักกระบี่ สวมชุด ติดตั้งวิชาลงปุ่ม ลุกจากสมาธิ ซื้อ ขาย เก็บของ เก็บเกี่ยวสวนสมุนไพร ปรุงโอสถ เปิดปิดตัวเลือก และเสียงฟันทั่วไป',
 'เสียงชุดใหม่ที่ยังไม่ได้ใช้ 15 เสียง เก็บไว้ในคลังเสียงสำรอง พร้อมใช้ในอัปเดตต่อไป',
 'แก้ระบบตรวจเบื้องหลังที่ทำให้เกมหยุดกลางทาง รายชื่อคนออนไลน์ ข้อความส่วนตัว แชทโลก แชทแผนที่ และของขวัญกลับมาทำงาน']})}catch(e){}

//#endregion [game 001400]

//#region [game 001420] อัปเดต 31 ตุลาคม 2569 รอบที่ 4: เสียงจริงทั้งเกม เสียงเท้าตามพื้นจริง ริมน้ำเป็นโคลน…
/* ===== อัปเดต 31 ตุลาคม 2569 รอบที่ 4: เสียงจริงทั้งเกม เสียงเท้าตามพื้นจริง ริมน้ำเป็นโคลน ลำธารได้ยินจากไกล อสูรมีเสียงครบ ไม่ดังทับกัน ได้ยินการกระทำของผู้เล่นอื่น (ประกาศไว้ท้ายสุดเพื่อให้เป็นอัปเดตล่าสุด) ===== */
try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-10-31',c:[C_FIX,C_SYS],h:'เสียงจริงทั้งเกม เสียงเท้าตามพื้นที่เหยียบจริง ริมน้ำเป็นโคลน ลำธารได้ยินจากไกล อสูรมีเสียงครบทุกแบบ ได้ยินการกระทำของผู้เล่นอื่น',t:'เอาเสียงสังเคราะห์และลิงก์เสียงที่ใช้ไม่ได้ออกทั้งหมด เปลี่ยนเป็นเสียงบันทึกจริง 541 เสียงที่ฝังในไฟล์เกม ใบอนุญาต CC0 และสาธารณสมบัติ',x:[
 'เสียงเท้าเป็นเสียงบันทึกจริงของพื้นที่เหยียบจริง หญ้า ดิน ใบไม้แห้ง กรวด หิน ไม้ โคลน น้ำตื้น ทรายเปียก พื้นละ 5 ถึง 9 แบบ สุ่มไม่ซ้ำก้าวก่อน เดิมเป็นเสียงสังเคราะห์ดังๆ ที่ไม่เหมือนพื้นจริง',
 'ทุกแหล่งน้ำมีขอบเป็นแถบโคลนก่อนลงน้ำ เดินเข้าแถบโคลนได้ยินเสียงเท้าบนโคลน ก้าวลงน้ำมีน้ำกระเซ็นแรง เดินในน้ำเป็นเสียงลุยน้ำ บางก้าวมีน้ำกระเซ็นซ้อน ก้าวขึ้นจากน้ำมีน้ำหยดกระเซ็น ริมลำธารใสบางช่วงเป็นทรายเปียก มีสะพานไม้ข้ามบึง',
 'แหล่งน้ำ 11 แห่ง ลำธารใสยาวผ่านหมู่บ้านลงไปทางใต้ บึงทุ่งกระต่ายตะวันตกมีกบร้อง ลำธารตื้นกลางทางหมาป่า ลำธารหุบเขาโอสถ บ่อปลาลุงเฉินหลง สระบัวเมืองหลวง สระบัวสำนักกระบี่ สระบัวอาราม และตาน้ำวิญญาณ 3 จุดบนเทือกเขา',
 'เสียงน้ำไหลได้ยินจากไกลถึง 60 ก้าว ยิ่งเดินเข้าใกล้ยิ่งดัง ซ้ายขวาตามทิศของน้ำ อยู่ข้างหลังเสียงทึบลง ยืนในน้ำเสียงน้ำรอบตัว ได้ยินพร้อมกันได้ 2 แหล่ง เป็นลูปเสียงจริงยาว 20 วินาที ต่อหัวท้ายเนียน ไม่รู้สึกว่าวนซ้ำ',
 'บรรยากาศแต่ละเขตเป็นลูปเสียงจริงต่อเนื่อง ลมพัดทุ่งหญ้า ลมพัดป่า ลมบนภูเขา เสียงผู้คนตลาดเมืองหลวงที่อยู่ไกลๆ ในอาคารได้ยินข้างนอกแผ่วๆ เปลี่ยนเขตแล้วค่อยๆ จางเข้าจางออก',
 'อสูรทั้ง 13 ชนิดมีเสียงจริงครบ 5 แบบ ร้องประจำตัว จู่โจม ร้องเจ็บ ร้องตอนตาย หายใจตอนไล่ล่าใกล้ตัว และเสียงเท้าตามขนาดตัวบนพื้นที่มันเหยียบ ตัวใหญ่เสียงต่ำหนัก',
 'ต่อสู้เป็นเสียงจริงเรียงจังหวะ ไม่ดังทับกัน วิชาโจมตี รวมพลังตามธาตุ ปล่อยพลังไปทางเป้า แล้วเสียงโดนเป้าตามชนิดวิชา แล้วอสูรร้องเจ็บ อสูรตายร้องก่อนแล้วเสียงร่างล้ม แล้วเสียงเก็บของตามมา อสูรตีโดนเจ้า มันร้องจู่โจม เสียงกระแทก แล้วเจ้าร้องเจ็บ',
 'เปิดกระเป๋าเป็นเสียงจริง 3 จังหวะยาวราว 1 วินาที ปลดหัวเข็มขัดถุงหนัง เปิดถุง แล้วล้วงหาของ ปิดกระเป๋า กินโอสถ ปรุงโอสถ ตกปลา สร้างของ และเคลื่อนย้าย เป็นเสียงจริงหลายจังหวะเหมือนกัน',
 'กันเสียงทับกัน เสียงเล่นพร้อมกันไม่เกิน 18 เสียง เสียงบรรยากาศพร้อมกันไม่เกิน 2 เสียง อสูรตัวเดียวกันส่งเสียงทีละเสียง ฆ่าหลายตัวพร้อมกันได้ยินเสียงร้องตายไม่เกิน 2 ตัว ตาย ฟื้น และปราบบอส เสียงเรียงกันไม่ซ้อน นั่งสมาธิมีเสียงเริ่มเดียว',
 'ผู้เล่นอื่นได้ยินทุกการกระทำของเจ้า ตามตำแหน่งจริงในระยะ 45 ก้าว เดิน เหาะ ลงจากกระบี่ ใช้วิชาตามธาตุ นั่งสมาธิ ลุก เก็บของ เปิดกระเป๋า กินโอสถ เลื่อนขั้น ตาย ฟื้น ปีนเขา เข้าประตู ถูกตี เคลื่อนย้าย สร้างของ ตกปลา สวมอาวุธ ซื้อขาย เรียนคัมภีร์ ทำหลายอย่างติดกันก็ได้ยินครบ',
 'ชีวิตในเขตเพิ่ม กบร้องจากริมน้ำที่ใกล้ที่สุด ค้างคาวในหุบเขาและเทือกเขา สมาคมนักหลอมอาวุธในเมืองหลวงมีเสียงเป่าเตาหลอมและลับคมกระบี่ ผู้คนมีเสียงงานของตัวเองเมื่อเดินผ่านใกล้ๆ',
 'เสียงเตือนเป็นเครื่องดนตรีจีน บอสอยู่ใกล้เป็นกลองศึก เลือดน้อยเป็นกลองเบาจังหวะหัวใจ ฟื้นที่ลานเกิดเป็นระฆังกับขลุ่ยเซียว ได้ของหายากเป็นกู่เจิงกับระฆัง เข้าสังกัดสำนักเป็นฆ้อง',
 'เสียงในโฟลเดอร์ sounds ข้างไฟล์เกม (เข้าเกม ออกเกม ตาย ปราบบอส ได้ใจยุทธ์) ยังใช้ก่อนถ้ามี ถ้าโหลดไม่ได้ใช้เสียงจริงในไฟล์เกมแทน',
 'เสียงถอดรหัสเฉพาะที่ใกล้จะได้ใช้ ไม่ได้ใช้นานคืนหน่วยความจำ โทรศัพท์ไม่หน่วง ไฟล์เกมใหญ่ขึ้นเป็นราว 6 เมกะไบต์ เพราะฝังเสียงจริงไว้ในไฟล์ โหลดครั้งเดียวแล้วเล่นได้แม้เน็ตช้า',
 'เครดิตเสียง ชุดหลักใบอนุญาต CC0 และสาธารณสมบัติ เสียงชุดใหม่รอบ 95 จาก Mixkit (Mixkit Sound Effects Free License) และ Pixabay (Pixabay Content License) จากผู้บันทึกเสียงใน freesound เช่น Nox_Sound, felix.blume, TRP, Auxide_Audio, scholzn กรมอุทยานแห่งชาติสหรัฐ (NPS) Versilian Studios, Jan Schupke (Vehicle), Vrymaa, SpaceJoe, rubberduck, Benjamin Burnes, Kenney คัดเลือกจากคลังเสียงของเกม conquest ของ hoffspot รายชื่อครบอยู่ในไฟล์ sound-credits.md ที่ส่งมาพร้อมกับเกม']})}catch(e){}

//#endregion [game 001420]

//#region [game 001550] PATCH 42 (รอบที่ 16, 9 พ.ย. 2569) เสียงคุยกับคนใกล้ตัว ปุ่ม ; (รอบ 176: ย้ายไป Shift…
/* ===== PATCH 42 (รอบที่ 16, 9 พ.ย. 2569) เสียงคุยกับคนใกล้ตัว ปุ่ม ; (รอบ 176: ย้ายไป Shift ; ปุ่ม ; เป็นข้อความเสียง ปิดเสียงคุยทั้งหมดอยู่ในเมนูข้อความเสียง) =====
   กด ; แล้วพูดได้เลย คนในระยะ 39 ก้าวได้ยินเสียงเจ้าทันที กด ; อีกครั้งเพื่อหยุดพูด (หรือกดค้างไว้นานกว่า 0.6 วินาทีแล้วปล่อย = พูดเฉพาะตอนกดค้าง)
   ผู้เล่นออนไลน์ทุกคนได้ยินคนใกล้ตัวอัตโนมัติ ไม่ต้องกดเปิดก่อน ไม่บอกว่าใครพูด พูดยาวแค่ไหนก็ได้ (ไม่มีจำกัดตัวอักษรเพราะเป็นเสียง ไม่ใช่ข้อความ)
   Shift+; ปิดเสียงคุยทั้งหมด (ไม่ได้ยินและไม่ส่งเสียง) กด ; เพื่อเปิดใหม่
   - เชื่อมเสียงกับผู้เล่นในระยะ 39 ก้าว เกิน 45 ก้าวตัดออกเอง (เผื่อไว้กันเชื่อมๆ ตัดๆ) เชื่อมพร้อมกันได้สูงสุด 6 คน เสียงเบาลงตามระยะ
   - เสียงวิ่งตรงจากเครื่องถึงเครื่อง (WebRTC) ไม่ผ่านเซิร์ฟเวอร์เกม ช่องที่ใช้เซิร์ฟเวอร์มีแค่ข้อมูลเริ่มเชื่อมต่อ voice/{uid ผู้รับ}/{uid ผู้ส่ง}
   - ต้องวางกฎ voice ใน Realtime Database 1 ครั้ง (ข้อความกฎอยู่ที่ window.__VOICE_RULES และไฟล์ voice-rules.txt) ถ้ายังไม่วาง ระบบอื่นไม่กระทบ ผู้เล่นที่กด ; จะได้รับแจ้งสาเหตุ
   - ปิดทั้งระบบได้ด้วย window.__VOICE_OFF=true ถ้าต้องการย้อนกลับ ลบทั้งบล็อกนี้ และบรรทัด HOOK.vc ในบล็อกออนไลน์ */
try{
 window.__VOICE_RULES='"voice":{"$to":{".read":"auth != null && auth.uid === $to","$from":{".write":"auth != null && (auth.uid === $from || auth.uid === $to)",".validate":"newData.hasChildren([\'k\',\'s\',\'t\']) && newData.child(\'k\').isString() && newData.child(\'k\').val().length <= 1 && newData.child(\'s\').isString() && newData.child(\'s\').val().length <= 8000 && newData.child(\'t\').val() === now","$other":{".validate":false}}}}';
 const VC={R:39,DROP:45,MAXP:6,on:false,off:false,asked:false,joining:false,talk:false,stream:null,track:null,peers:{},cool:{},ask:{},seen:{},blk:false,unsub:null,tm:null,k:0,busy:false,down:0,talkT:0};
 const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}]};
 const API=()=>{try{if(window.__VOICE_OFF)return null;const a=HOOK.vc&&HOOK.vc(),u=a&&a.MP&&a.MP.auth&&a.MP.auth.currentUser;if(a&&a.MP.ready&&!a.MP.failed&&a.MP.rt&&a.MP.rdb&&u&&!window.__MP_OFF&&!window.__DUP)return{a,rt:a.MP.rt,db:a.MP.rdb,uid:u.uid,now:a.srvNow}}catch(e){}return null};
 const perm=e=>/permission_denied|permission denied/i.test(String((e&&e.code)||'')+' '+String((e&&e.message)||''));
 const sup=()=>!!(window.RTCPeerConnection&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
 window.__VOICE_STATE=()=>({on:VC.on,off:VC.off,talk:VC.talk,blocked:VC.blk,mic:!!VC.track,peers:Object.keys(VC.peers).map(k=>({id:k,n:VC.peers[k].n,open:VC.peers[k].open}))});/* ใช้ตรวจเมื่อเสียงมีปัญหา พิมพ์ __VOICE_STATE() ในคอนโซลเบราว์เซอร์ */
 const nearAll=api=>{let L=[];try{L=api.a.liveList()}catch(e){}return L.filter(v=>v&&v.id!==api.uid&&Number.isFinite(v.x)&&Number.isFinite(v.y))};
 const near=(api,lim)=>nearAll(api).filter(v=>dist(S,v)<=lim).sort((p,q)=>dist(S,p)-dist(S,q));
 const find=(api,id)=>nearAll(api).find(v=>v.id===id);
 const peerN=()=>Object.keys(VC.peers).length;
 const gathered=pc=>new Promise(res=>{if(pc.iceGatheringState==='complete')return res();const f=()=>{if(pc.iceGatheringState==='complete'){try{pc.removeEventListener('icegatheringstatechange',f)}catch(e){}res()}};try{pc.addEventListener('icegatheringstatechange',f)}catch(e){}setTimeout(res,4000)});/* รอรวบรวมเส้นทางเชื่อมต่อครบ แล้วส่งทีเดียว ไม่ต้องส่งทีละเส้น */
 const sig=async(api,to,k,s)=>{if(VC.blk)return false;try{await api.rt.set(api.rt.ref(api.db,'voice/'+to+'/'+api.uid),{k,s:String(s).slice(0,7900),t:api.rt.serverTimestamp()});return true}catch(e){if(perm(e))block(e);return false}};
 const del=(api,from)=>{try{const r=api.rt.remove(api.rt.ref(api.db,'voice/'+api.uid+'/'+from));if(r&&r.catch)r.catch(()=>{})}catch(e){}};
 const block=e=>{if(VC.blk)return;VC.blk=Date.now();VC.bn=(VC.bn|0)+1;/* รอบที่ 68: ไม่เตือนบ่อย บอกผู้เล่นเฉพาะตอนเพิ่งกด ; (ภายใน 8 วินาที) และบอกครั้งเดียวต่อการกด ไม่พูดถึงผู้พัฒนาหรือกฎ ถ้าเคยต่อได้ในรอบนี้ถือว่าสะดุดชั่วคราว ลองใหม่เองเงียบๆ */const fresh=VC.askT&&Date.now()-VC.askT<8000;if(fresh&&!VC.saidBlk){VC.saidBlk=1;say(VC.okOnce?'เสียงคุยสะดุดชั่วคราว เกมกำลังเชื่อมต่อใหม่ให้เอง':'เสียงคุยยังเชื่อมต่อไม่ได้ตอนนี้ เกมจะลองเชื่อมต่อใหม่ให้เอง กด Shift ; อีกครั้งภายหลังได้')}if(VC.bn<=1)try{bugLog('รอบที่ 16','เสียงคุย: ฐานข้อมูลไม่อนุญาตช่อง voice (ดู window.__VOICE_RULES) '+e)}catch(x){}leave()};/* ถ้ายังไม่วางกฎ เงียบไว้ ไม่รบกวนผู้เล่นที่ไม่ได้กดพูด */
 const drop=id=>{const p=VC.peers[id];if(!p)return;delete VC.peers[id];try{p.pc.ontrack=null;p.pc.onconnectionstatechange=null;p.pc.close()}catch(e){}try{if(p.audio){p.audio.srcObject=null;if(p.audio.remove)p.audio.remove()}}catch(e){}};
 const leave=()=>{Object.keys(VC.peers).forEach(drop);if(VC.tm){clearInterval(VC.tm);VC.tm=null}if(VC.unsub){try{VC.unsub()}catch(e){}VC.unsub=null}
  try{if(VC.stream)VC.stream.getTracks().forEach(t=>t.stop())}catch(e){}
  VC.stream=null;VC.track=null;VC.on=false;VC.talk=false;VC.joining=false;VC.cool={};VC.ask={};VC.seen={}};
 const attach=(p,st)=>{try{if(!p.audio){p.audio=document.createElement('audio');p.audio.autoplay=true;p.audio.style.display='none';(document.body||document.documentElement).appendChild(p.audio)}
  p.audio.srcObject=st;const r=p.audio.play();if(r&&r.catch)r.catch(()=>{VC.np=(VC.np|0)+1;if(!VC.npSaid){VC.npSaid=1;say('มีคนพูดอยู่ใกล้ตัว กดปุ่มใดก็ได้ 1 ครั้งเพื่อฟังเสียงเขา')}})}catch(e){}};/* รอบ 99: เบราว์เซอร์ไม่ยอมเล่นเสียงคนอื่นเอง (ยังไม่ได้แตะหน้าเกม) เดิมเงียบหายไปเลย ตอนนี้บอกผู้เล่น และลองเล่นใหม่ตอนกดปุ่มหรือแตะจอครั้งถัดไป */
 const replay=()=>{try{Object.keys(VC.peers).forEach(id=>{const a=VC.peers[id].audio;if(a&&a.srcObject&&a.paused){const r=a.play();if(r&&r.then)r.then(()=>{VC.npOk=(VC.npOk|0)+1}).catch(()=>{})}})}catch(e){}};
 ['keydown','pointerdown','touchstart'].forEach(ev=>document.addEventListener(ev,replay,{capture:true,passive:true}));
 CHK.push(()=>{const o=[];try{const now=Date.now();Object.keys(VC.peers).forEach(id=>{const p=VC.peers[id];if(p.open&&p.audio&&p.audio.srcObject&&p.audio.paused&&now-p.t>15000)o.push('เสียงคุย: เสียงของ '+p.n+' ถูกเบราว์เซอร์หยุดไว้ ยังไม่ได้เล่น')})}catch(e){}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{let n=0;Object.keys(VC.peers).forEach(id=>{const a=VC.peers[id].audio;if(a&&a.srcObject&&a.paused)n++});if(n){replay();fx.push(['vcplay','สั่งเล่นเสียงคุยของคนใกล้ตัวใหม่ '+n+' คน'])}}catch(e){}});
 const mk=(id,n,off)=>{const pc=new window.RTCPeerConnection(ICE),p={id,n:String(n||'ผู้ฝึกตน').slice(0,20),pc,t:Date.now(),open:false,far:0,audio:null,snd:null};
  if(off){try{const t=pc.addTransceiver('audio',{direction:'sendrecv'});p.snd=t.sender;if(VC.track)t.sender.replaceTrack(VC.track).catch(()=>{})}catch(e){}}/* เปิดช่องรับส่งไว้ก่อนเลย พอเปิดไมค์ค่อยใส่เสียง ไม่ต้องต่อใหม่ */
  pc.ontrack=e=>attach(p,(e.streams&&e.streams[0])||new MediaStream([e.track]));
  pc.onconnectionstatechange=()=>{const s=pc.connectionState;if(s==='connected')p.open=true;else if(s==='failed'||s==='closed'){if(VC.peers[id]===p){drop(id);VC.cool[id]=Date.now()+10000}}};
  VC.peers[id]=p;return p};
 const offer=async(api,f)=>{const p=mk(f.id,f.n,true);try{const o=await p.pc.createOffer();await p.pc.setLocalDescription(o);await gathered(p.pc);if(VC.peers[f.id]!==p)return;await sig(api,f.id,'o',p.pc.localDescription.sdp)}catch(e){if(VC.peers[f.id]===p)drop(f.id);VC.cool[f.id]=Date.now()+15000}};
 const onMsg=async(api,from,v)=>{
  const key=from+':'+(v&&v.k)+':'+(v&&v.t);if(VC.seen[key])return;VC.seen[key]=1;if(Object.keys(VC.seen).length>200)VC.seen={};del(api,from);
  if(!v||typeof v.k!=='string'||typeof v.s!=='string')return;
  if(typeof v.t==='number'&&api.now()-v.t>25000)return;/* ข้อความค้างเก่า ทิ้ง */
  const f=find(api,from);if(!f||dist(S,f)>VC.DROP)return;/* รับเฉพาะคนที่อยู่ใกล้จริง */
  try{
   if(v.k==='r'){if(api.uid<from&&!VC.peers[from]&&peerN()<VC.MAXP)await offer(api,f);return}/* อีกฝั่งขอให้เราเป็นฝ่ายเริ่ม (uid น้อยกว่าเป็นฝ่ายเริ่มเสมอ กันต่างคนต่างเริ่มพร้อมกัน) */
   if(v.k==='o'){const old=VC.peers[from];if(old&&!old.open&&old.pc.signalingState==='have-local-offer'&&from>api.uid)return;if(old)drop(from);if(peerN()>=VC.MAXP)return;
    const p=mk(from,f.n,false);await p.pc.setRemoteDescription({type:'offer',sdp:v.s});
    try{const t=p.pc.getTransceivers().find(x=>x.receiver&&x.receiver.track&&x.receiver.track.kind==='audio');if(t){t.direction='sendrecv';p.snd=t.sender;if(VC.track)t.sender.replaceTrack(VC.track).catch(()=>{})}}catch(e){}
    const a=await p.pc.createAnswer();await p.pc.setLocalDescription(a);await gathered(p.pc);if(VC.peers[from]!==p)return;await sig(api,from,'a',p.pc.localDescription.sdp);return}
   if(v.k==='a'){const p=VC.peers[from];if(p&&p.pc.signalingState==='have-local-offer')await p.pc.setRemoteDescription({type:'answer',sdp:v.s})}
  }catch(e){drop(from);VC.cool[from]=Date.now()+15000}};
 const listen=api=>{if(VC.unsub)return;VC.unsub=api.rt.onValue(api.rt.ref(api.db,'voice/'+api.uid),snap=>{VC.okOnce=1;try{snap.forEach(ch=>{onMsg(api,ch.key,ch.val())})}catch(e){}},e=>{if(perm(e))block(e)})};
 const manage=async api=>{if(VC.busy)return;VC.busy=true;try{const now=Date.now();
  Object.keys(VC.peers).forEach(id=>{const p=VC.peers[id],f=find(api,id),d=f?dist(S,f):1e9;
   if(d>VC.DROP){p.far=p.far||now;if(now-p.far>4000)drop(id)}else{p.far=0;if(p.audio)p.audio.volume=Math.max(.25,Math.min(1,1-.75*d/VC.R))}/* เบาลงตามระยะ ไกลสุดยังเหลือ 25% */
   if(VC.peers[id]&&!p.open&&now-p.t>15000){drop(id);VC.cool[id]=now+15000}});
  for(const f of near(api,VC.R)){if(peerN()>=VC.MAXP)break;if(VC.peers[f.id]||(VC.cool[f.id]||0)>now)continue;
   if(api.uid<f.id)await offer(api,f);else if(now-(VC.ask[f.id]||0)>15000){VC.ask[f.id]=now;sig(api,f.id,'r','r')}}}finally{VC.busy=false}};
 const setTalk=on=>{VC.talk=!!on;if(VC.track)VC.track.enabled=!!on;VC.talkT=Date.now();try{beep(on?880:520,.08)}catch(e){}};
 const tick=()=>{const api=API();if(!api){if(VC.on)leave();return}
  const now=Date.now();VC.k++;
  if(VC.talk&&now-VC.talkT>120000){setTalk(false);say('ปิดไมค์ให้อัตโนมัติ เพราะเปิดค้างเกิน 2 นาที กด Shift ; เพื่อพูดต่อ')}
  if(VC.k%4===0)manage(api).catch(()=>{})};
 const startListen=api=>{if(VC.on||VC.blk)return;VC.on=true;listen(api);VC.tm=setInterval(tick,250)};/* ฟังคนใกล้ตัวอัตโนมัติ ไม่ขอไมค์ ไม่ต้องกดอะไร */
 const getMic=async()=>{VC.joining=true;try{VC.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});VC.track=VC.stream.getAudioTracks()[0]||null;if(!VC.track)throw new Error('no track');VC.track.enabled=false;
   Object.keys(VC.peers).forEach(id=>{const p=VC.peers[id];if(p.snd)p.snd.replaceTrack(VC.track).catch(()=>{})});VC.joining=false;return true}
  catch(e){VC.joining=false;VC.stream=null;VC.track=null;say('เปิดไมโครโฟนไม่ได้ '+((e&&e.name==='NotAllowedError')?'เบราว์เซอร์ไม่อนุญาตให้ใช้ไมโครโฟน กดอนุญาตที่แถบที่อยู่เว็บ แล้วกด Shift ; ใหม่':'ไม่พบไมโครโฟน')+' ยังได้ยินคนอื่นอยู่');return false}};
 A.voice=function(){
  const api=API();if(!api)return say('ต้องเข้าเกมแบบออนไลน์ก่อน จึงใช้เสียงคุยได้');
  if(!sup())return say('เบราว์เซอร์นี้ไม่รองรับเสียงคุย ลองใช้ Chrome Edge Firefox หรือ Safari รุ่นใหม่');
  VC.asked=true;VC.askT=Date.now();VC.saidBlk=0;
  if(VC.blk){VC.blk=false;VC.bn=0}/* รอบที่ 61: กด ; ลองเชื่อมใหม่ทุกครั้ง ไม่ค้างสถานะใช้ไม่ได้ทั้งรอบที่เล่น (เดิมถ้าพลาดครั้งเดียว ต้องรีเฟรชหน้าเกมจึงจะลองใหม่) */
  if(VC.joining)return;VC.down=Date.now();
  if(VC.off){VC.off=false;say('เปิดเสียงคุยแล้ว')}
  startListen(api);
  if(!VC.track){getMic().then(ok=>{if(!ok||!VC.on)return;VC.down=Date.now();setTalk(true);say('ไมค์เปิด พูดได้เลย คนในระยะ '+VC.R+' ก้าวได้ยิน กด Shift ; อีกครั้งเพื่อหยุดพูด');vcDiag()});return}
  if(VC.talk){setTalk(false);say('ปิดไมค์')}else{setTalk(true);say('ไมค์เปิด พูดได้เลย');vcDiag()}};
 /* รอบ 99: หลังเปิดไมค์ 7 วินาที บอกผู้พูดว่ามีใครได้ยินจริงไหม ถ้าไม่มีบอกสาเหตุ: ฐานข้อมูลยังไม่เปิดช่อง voice / ไม่มีใครในระยะ / มีคนในระยะแต่เชื่อมต่อตรงไม่ได้ (เครือข่ายกั้น) */
 let vcDT=0;const vcDiag=()=>{if(vcDT)clearTimeout(vcDT);vcDT=setTimeout(()=>{vcDT=0;try{if(!VC.talk)return;const api=API();VC.diagN=(VC.diagN|0)+1;
   if(VC.blk){const gm=typeof isGM==='function'&&isGM();return say(gm?'เสียงคุย: ฐานข้อมูลปฏิเสธช่อง voice ไม่มีใครได้ยินเจ้า ต้องวางกฎ voice ใน Realtime Database ก่อน':'เสียงคุยยังใช้ไม่ได้ตอนนี้ เซิร์ฟเวอร์ยังไม่เปิดช่องเสียงคุย ยังไม่มีใครได้ยินเจ้า')}
   if(!api)return say('หลุดจากระบบออนไลน์ ยังไม่มีใครได้ยินเจ้า');const n=near(api,VC.R).length,op=Object.keys(VC.peers).filter(k=>VC.peers[k].open).length;VC.diag={t:Date.now(),n,op};
   if(!n)return say('ตอนนี้ไม่มีผู้เล่นอยู่ในระยะ '+VC.R+' ก้าว ยังไม่มีใครได้ยินเจ้า');
   if(!op)return say('มีผู้เล่นในระยะ '+n+' คน แต่ยังเชื่อมเสียงไม่สำเร็จ เครือข่ายของเครื่องใดเครื่องหนึ่งอาจกั้นการเชื่อมต่อตรง เช่นเน็ตมือถือบางค่าย ลองใช้ไวไฟทั้งสองฝั่ง');
   say('เชื่อมเสียงแล้ว '+op+' คน จาก '+n+' คนในระยะ คนเหล่านั้นได้ยินเจ้า')}catch(e){}},7000)};
 A.voiceOff=function(){VC.asked=true;if(VC.off&&!VC.on)return say('เสียงคุยปิดอยู่ กด Shift ; เพื่อเปิด');VC.off=true;leave();try{beep(300,.1)}catch(e){}say('ปิดเสียงคุยทั้งหมด ไมโครโฟนปิดสนิท และจะไม่ได้ยินเสียงใคร กด Shift ; เพื่อเปิดใหม่')};
 A.voiceIsOff=()=>!!VC.off;/* รอบ 176: เมนูข้อความเสียง (ปุ่ม ;) ใช้บอกสถานะเสียงคุยสด */
 setInterval(()=>{try{if(VC.blk&&!VC.on&&Date.now()-VC.blk>Math.min(300000,20000*(VC.bn|1)))VC.blk=false;if(!VC.on&&!VC.off&&!VC.blk&&!VC.joining&&sup()){const api=API();if(api)startListen(api)}}catch(e){}},2000);/* ออนไลน์เมื่อไร เริ่มฟังเมื่อนั้น (ยังไม่ขอไมค์จนกว่าจะกด ;) */
 document.addEventListener('keydown',e=>{try{if(e.code==='Semicolon'&&!e.repeat)VC.shDn=!!e.shiftKey}catch(x){}},true);
 document.addEventListener('keyup',e=>{try{if(e.code==='Semicolon'&&VC.shDn&&VC.talk&&VC.down&&Date.now()-VC.down>600){VC.down=0;VC.shDn=false;setTalk(false);say('ปล่อยปุ่มแล้ว ปิดไมค์')}}catch(x){}});/* กด Shift ; ค้างนานกว่า 0.6 วินาทีแล้วปล่อย = พูดเฉพาะตอนกดค้าง (รอบ 176: ปล่อย Shift ก่อนหรือหลังก็ได้ นับจากตอนกดลง) */
 addEventListener('pagehide',()=>{try{leave()}catch(e){}});
 if(KEYS['S+Semicolon']&&KEYS['S+Semicolon']!=='voice')bugLog('รอบ 176','ปุ่ม Shift ; ชนกับคำสั่งอื่น: '+KEYS['S+Semicolon']);
 KEYS['S+Semicolon']='voice';/* รอบ 176: ปุ่ม ; เป็นข้อความเสียง (ผูกในบล็อกรอบ 174) */
 [['เสียงคุยสด พูดให้คนในระยะ 39 ก้าวได้ยิน (Shift+;)','S+Semicolon']].forEach(m=>{if(!MAIN.some(x=>x[1]===m[1]))MAIN.push(m)});
 try{const g=MOBG.find(x=>x[0]==='chat');if(g&&g[2])['Semicolon','S+Semicolon'].forEach(c=>{if(!g[2].includes(c))g[2].push(c)})}catch(e){}
 try{if(!$('pad').querySelector('[data-code="S+Semicolon"]')){const b=document.createElement('button');b.tabIndex=-1;b.onmousedown=e=>e.preventDefault();b.textContent='พูด';b.setAttribute('aria-label','ปุ่ม เสียงคุยสด พูดให้คนใกล้ตัวได้ยิน Shift ;');b.setAttribute('data-code','S+Semicolon');b.onclick=()=>{if(mode==='input')return;handle({code:'Semicolon',shiftKey:true});render()};$('pad').appendChild(b)}}catch(e){}
 try{CHK.push(()=>{const o=[];if(KEYS['S+Semicolon']!=='voice')o.push('เสียงคุย: ปุ่ม Shift ; ไม่ได้ผูกกับเสียงคุยสด');if(typeof A.voice!=='function'||typeof A.voiceOff!=='function')o.push('เสียงคุย: ไม่มีคำสั่งเสียงคุย');if(!HOOK.vc)o.push('เสียงคุย: ไม่พบตัวเชื่อมกับระบบออนไลน์');return o})}catch(e){}
 try{(window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(KEYS['S+Semicolon']!=='voice'){KEYS['S+Semicolon']='voice';fx.push(['vcsemi','ผูกปุ่ม Shift ; กับเสียงคุยสดคืนแล้ว'])}})}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-09',c:[C_SYS],h:'เสียงคุย กด ; แล้วพูดให้คนใกล้ตัวได้ยิน',t:'กด ; แล้วพูดได้เลย ผู้เล่นที่อยู่ในระยะ 39 ก้าวจะได้ยินเสียงของเจ้าทันที ไม่ต้องตั้งค่าอะไร',x:[
  'กด ; ครั้งแรก เบราว์เซอร์จะถามขอใช้ไมโครโฟน กดอนุญาต แล้วพูดได้เลย กด ; อีกครั้งเพื่อหยุดพูด หรือกดค้างไว้แล้วปล่อยเพื่อพูดเฉพาะตอนกดค้าง',
  'ผู้เล่นในระยะ 39 ก้าวได้ยินเสียงของกันและกันอัตโนมัติ ไม่ต้องกดเปิดก่อน ยิ่งไกลเสียงยิ่งเบา เกิน 45 ก้าวตัดออกเอง ได้ยินพร้อมกันสูงสุด 6 คน',
  'เป็นเสียงจริงของผู้พูด พูดยาวแค่ไหนก็ได้ ไม่มีจำกัดตัวอักษร',
  'กด Shift และ ; เพื่อปิดเสียงคุยทั้งหมด ไมโครโฟนปิดสนิท และจะไม่ได้ยินเสียงใคร กด ; เพื่อเปิดใหม่ ไมค์ที่เปิดค้างเกิน 2 นาทีปิดให้เอง',
  'เสียงส่งตรงระหว่างเครื่องผู้เล่น ผู้เล่นที่เชื่อมเสียงกันอาจเห็นที่อยู่เครือข่าย (IP) ของกันและกัน ถ้าไม่ต้องการ กด Shift และ ; ปิดไว้',
  'บางเครือข่าย (เช่น ไวไฟบางแห่งหรืออินเทอร์เน็ตมือถือบางเจ้า) อาจเชื่อมเสียงไม่ติด ลองเปลี่ยนเครือข่าย',
  'บนโทรศัพท์ มีปุ่มพูดในหมวดแชทและผู้เล่นออนไลน์']})}catch(e){}
 try{TIPS.push('กด Shift ; แล้วพูดได้เลย คนในระยะ 39 ก้าวได้ยินเสียงของเจ้าทันที กด Shift ; อีกครั้งเพื่อหยุดพูด / กด ; อัดข้อความเสียงส่งแชท')}catch(e){}
}catch(e){console.error('R16 เสียงคุย',e);try{bugLog('รอบที่ 16','ใส่ระบบเสียงคุยไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001550]

//#region [game 001650] รอบที่ 25 (10 พ.ย. 2569): เสียงสตาร์ทและเร่งเครื่องเรือเหาะ ผู้ติดตามสำนักเดินไปไหนก…

/* ===== รอบที่ 25 (10 พ.ย. 2569): เสียงสตาร์ทและเร่งเครื่องเรือเหาะ ผู้ติดตามสำนักเดินไปไหนก็ได้ ผู้เล่นอื่นเห็น คุยและตอบคำถามในแชทได้ (ไม่ต้องเพิ่มกฎฐานข้อมูล) ===== */
try{(()=>{
 const sd=(k,g,at)=>{try{return HOOK.snd18&&HOOK.snd18(k,g,at)}catch(e){return false}};
 /* ----- เสียงเรือเหาะ: ผู้เล่นอื่นได้ยินชุดเดียวกัน ----- */
 const AU=window.__AUDIO;
 try{if(AU&&AU.PLA&&AU.ACTREG){AU.PLA.shipst=[['firechg',.55,0],['swell',.5,.3],['bellows',.45,.8],['portal',.4,1.2],['whoosh',.65,1.8],['quick',.45,1.9]];AU.PLA.shipfly=[['bellows',.28,0],['hullcreak',.22,.5]];AU.PLA.shipland=[['swell',.4,0],['thud_b',.55,.7],['creaktree',.45,.9]];
  ['shipst','shipfly','shipland'].forEach(c=>{if(!AU.ACTREG.includes(c))AU.ACTREG.push(c)})}}catch(e){bugLog('รอบที่ 25','ลงทะเบียนเสียงเรือไม่สำเร็จ '+e)}
 const T=(ms,f)=>setTimeout(()=>{try{f()}catch(e){}},ms);
 const SHS={start(){/* จุดไฟแท่นค่ายกล เครื่องหมุนเร่งขึ้น ค่ายกลส่งเสียงหึ่ง แล้วพุ่งออกไป */sd('firechg',.6);T(300,()=>sd('swell',.55));T(800,()=>sd('bellows',.5));T(1200,()=>sd('portal',.45));T(1500,()=>sd('bellows',.55));T(1800,()=>sd('whoosh',.75));T(1900,()=>sd('quick',.5));T(2100,()=>sd('hullcreak',.4));mp18('shipst')},
  land(){sd('swell',.45);T(500,()=>sd('bellows',.3));T(700,()=>sd('thud_b',.6));T(900,()=>sd('creaktree',.5));mp18('shipland')}};
 window.__SHSND=SHS;
 let flT=0,flM=0;setInterval(()=>{try{if(window.__ENGLOOP)return;const now=Date.now(),EG=window.__SHENG||{},lv=EG.lv||2,zq=zoneAt(S.x,S.y),idle=!!(EG.on&&S.shp&&zq&&/^bd_sh/.test(zq.id)),fly=!!(S.boat&&S.fl)||!!window.__SHTRV;if(!fly&&!idle)return;
  if(now>flT){flT=now+(fly?[2600,1900,1300][lv-1]:3200)+Math.random()*400;sd('bellows',fly?(window.__SHTRV?.14:[.16,.22,.3][lv-1]):.1);if(Math.random()<.45)T(600,()=>sd('hullcreak',.18))}/* เครื่องเรือครางต่อเนื่องตลอดที่บิน */
  if(now>flM){flM=now+7000;mp18('shipfly')}}catch(e){}},400);
 /* เรือที่จอดอยู่: แท่นค่ายกลหึ่งเบาๆ ทั้งเรือตัวเองและเรือของผู้อื่น */
 let idT=0;setInterval(()=>{try{if(window.__ENG2)return;const now=Date.now();if(now<idT||!HOOK.sndAt)return;idT=now+9000+Math.random()*6000;const z=zoneAt(S.x,S.y);if(!z)return;
  const L=W.filter(w=>(w.shipIn||w.shf)&&w.z===z.id).sort((a,b)=>dist(S,a)-dist(S,b));const w=L[0];if(w&&dist(S,w)<=22)HOOK.sndAt('portal',w.x,w.y-2,22,.22)}catch(e){}},1000);
 /* ----- ผู้ติดตามของผู้เล่นอื่นที่อยู่ไกลเจ้าสำนัก: อ่านจากข้อมูลตำแหน่งทั้งเกมทุก 6 วินาที ----- */
 const cl=(t,k)=>String(t==null?'':t).replace(/[^฀-๿a-zA-Z0-9 ]/g,'').trim().slice(0,k);
 let busy=0;const scan=async()=>{if(busy)return;try{const V=HOOK.vc&&HOOK.vc();if(!V||!V.MP)return;const M=V.MP;if(!M.ready||M.failed||window.__MP_OFF||window.__DUP||!M.auth||!M.auth.currentUser||!M.rt)return;busy=1;
  const me=M.auth.currentUser.uid,snap=await M.rt.get(M.rt.ref(M.rdb,'presence')),n0=V.srvNow(),out={},xp={};
  snap.forEach(cs=>{cs.forEach(us=>{const v=us.val(),uid=String(us.key);try{if(v&&uid!==me&&typeof v.t==='number'&&v.t>=n0-20000&&typeof v.z==='string'&&/^(mj[1-5]|bd_mr[1-5]_\d+|sw[1-4]|sr[1-6][abc])$/.test(v.z)&&typeof v.x==='number'&&typeof v.y==='number'&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&(!xp[uid]||xp[uid].t<v.t))xp[uid]={id:uid,x:v.x,y:v.y,z:v.z.slice(0,20),t:v.t,c:'glob',n:String(v.n||'ผู้ฝึกตน').slice(0,20),pv:1}}catch(e){}/* รอบ 163: ผู้เล่นในเขตสู้ได้เสมอ ใช้ตรวจคนที่ตีศิษย์ของเจ้าตอนเจ้าอยู่ไกล */if(!v||uid===me||typeof v.t!=='number'||v.t<n0-75000||typeof v.sn!=='string')return;const fl=Array.isArray(v.fl)?v.fl:(v.fl&&typeof v.fl==='object'?Object.keys(v.fl).sort((a,b)=>a-b).map(k=>v.fl[k]):[]);
   const sn=cl(v.sn,16),ow=cl(v.n||'ผู้ฝึกตน',20)||'ผู้ฝึกตน';if(!sn)return;fl.slice(0,12).forEach((f0,j)=>{const f=Array.isArray(f0)?f0:(f0&&typeof f0==='object'?[0,1,2,3,4,5,6].map(i=>f0[i]):null);if(!f||typeof f[0]!=='string'||typeof f[2]!=='number'||typeof f[3]!=='number'||!(f[2]>=0&&f[3]>=0))return;const nm=cl(f[0],16);if(!nm)return;
    const id=uid+'~'+j,o={id,n:nm,x:f[2],y:f[3],t:v.t,c:'glob',a:'',q:0,lv:typeof f[4]==='number'?f[4]:-1,pv:0,z:typeof f[5]==='string'?f[5].slice(0,20):(typeof v.z==='string'?v.z.slice(0,20):''),md:typeof f[6]==='string'?f[6].slice(0,6):'fol',npc:1,sn,rk:f[1]==='e'?'e':'d',ow,sh:typeof v.sh==='string'?v.sh.slice(0,40):''};if(!out[id]||out[id].t<o.t)out[id]=o})})});
  window.__XLIVE=Object.values(out);window.__XPL163={m:xp,t:Date.now(),n:Object.keys(xp).length};try{HOOK.liveRefresh&&HOOK.liveRefresh()}catch(e){}}catch(e){}finally{busy=0}};
 setInterval(scan,6000);setTimeout(scan,3000);
 /* ----- ข้อมูลผู้ติดตามทุกคนที่มองเห็น (ของตัวเองและของคนอื่น) ----- */
 const myUid=()=>{try{const V=HOOK.vc&&HOOK.vc();return V&&V.MP&&V.MP.auth&&V.MP.auth.currentUser?V.MP.auth.currentUser.uid:''}catch(e){return ''}};
 const MDT={fol:'เดินตามเจ้าสำนัก',roam:'เดินเล่นสำรวจแผนที่',guard:'เฝ้าจุดอยู่',go:'ทำงานตามคำสั่งเจ้าสำนัก',hunt:'ล่าอสูรอยู่'};
 function folAll(){const L=[];try{const all=HOOK.liveAll?HOOK.liveAll():[];all.forEach(v=>{if(v&&v.npc&&typeof v.n==='string')L.push({id:v.id,n:v.n,x:v.x,y:v.y,z:v.z,lv:v.lv,sn:v.sn,ow:v.ow,rk:v.rk,md:v.md||'fol',mine:String(v.id).split('~')[0]===myUid()})})}catch(e){}
  try{const p=S.ps;if(p&&window.__PSX&&window.__PSX.fol){window.__PSX.fol().forEach((o,j)=>{const id=myUid()+'~'+j;if(L.some(q=>q.id===id))return;const f=FOv(o);L.push({id,n:o.n,x:o.x,y:o.y,z:o.z,lv:f.lv,sn:cl(p.name,16),ow:cl(S.pname||'ผู้ฝึกตน',20),rk:o.r==='e'?'e':'d',md:f.md,mine:true})})}}catch(e){}return L}
 const FOv=o=>{let lv=-1,md='fol';try{const F=(window.__PSX&&window.__PSX.folPub)?window.__PSX.folPub():null;const r=F&&F.fl.find(a=>a[0]===o.n);if(r){lv=r[4];md=r[6]||'fol'}}catch(e){}return{lv,md}};
 const RK=r=>r==='e'?'ผู้อาวุโส':'ศิษย์';
 const hs=t=>{let h=2166136261;for(const c of String(t))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
 const pick=(L,seed)=>L[hs(seed)%L.length];
 function answer(f,q,asker){const z=Z.find(a=>a.id===f.z),zn=z?z.n:'แถวนี้',me=RK(f.rk)+' '+f.n,lv=f.lv>=0?realmName(f.lv):'ไม่บอก',s=String(q||'');
  if(/ชื่อ|ใคร|เป็นใคร/.test(s))return 'ข้าคือ'+me+' แห่งสำนัก'+f.sn+' เจ้าสำนักของข้าคือท่าน'+f.ow;
  if(/ระดับ|ขั้น|พลัง|เก่ง/.test(s))return 'ข้าฝึกตนถึงขั้น'+lv+' ยังต่ำกว่าท่านเจ้าสำนัก'+f.ow+'อีกมาก';
  if(/ทำอะไร|ทำไร|ทำไม/.test(s))return 'ข้า'+(MDT[f.md]||'ทำตามคำสั่งเจ้าสำนัก')+' ที่'+zn;
  if(/ที่ไหน|อยู่ไหน|ตรงไหน|พิกัด/.test(s))return 'ข้าอยู่ที่'+zn+' พิกัด '+locTxt(f.x,f.y);
  if(/เจ้าสำนัก|อาจารย์|นาย/.test(s))return 'ท่านเจ้าสำนักของข้าคือ'+f.ow+' อยากพบท่าน ส่งข้อความส่วนตัวหาท่านได้เลย';
  if(/สำนัก/.test(s))return 'สำนัก'+f.sn+'ของพวกข้าเปิดรับคนดี หากสนใจลองถามท่าน'+f.ow+'ดู';
  if(/สวัสดี|หวัดดี|ทัก|ดีครับ|ดีค่ะ|hello|hi/i.test(s))return 'คารวะท่าน'+asker+' ข้าคือ'+me+' แห่งสำนัก'+f.sn+' ตอนนี้ข้า'+(MDT[f.md]||'ทำตามคำสั่งเจ้าสำนัก');
  if(/ขอบคุณ|ขอบใจ/.test(s))return 'ด้วยความยินดี ท่าน'+asker;
  if(/อสูร|บอส|ล่า/.test(s)){const zz=Z.find(a=>a.id===f.z),ms=zz&&zz.mons?zz.mons.filter(k=>MD[k]).map(k=>MD[k].n):[];return ms.length?'ที่'+zn+'มีอสูร '+ms.join(' ')+(zz.boss&&MD[zz.boss[0]]?' และบอส '+MD[zz.boss[0]].n:'')+' เข้าได้ตั้งแต่'+realmName(zz.min||0):zn+'เป็นเขตปลอดภัย ไม่มีอสูร'}
  return 'ข้าตอบได้ 7 เรื่อง คือ ชื่อ ระดับ งานที่ทำ ที่อยู่ เจ้าสำนัก สำนัก และอสูรแถวนี้ เรื่องอื่นโปรดถามท่านเจ้าสำนัก'+f.ow}
 const chatOut=(line,cat)=>{try{S.chat[cat].push(line);S.chat[0].push(line);if(S.chat[cat].length>100)S.chat[cat].splice(0,S.chat[cat].length-100);if(S.chat[0].length>100)S.chat[0].splice(0,S.chat[0].length-100)}catch(e){}say(line);sd('talk',.45)};
 /* ผู้เล่นพิมพ์แชทแมพเอ่ยชื่อผู้ติดตาม ชื่อสำนัก หรือคำว่าศิษย์ ผู้ติดตามที่อยู่แผนที่เดียวกันตอบ ทุกเครื่องคำนวณคำตอบเดียวกันเอง ไม่ต้องส่งข้อมูลเพิ่ม */
 window.__FOLCHAT=(who,msg,zid)=>{try{const m=String(msg||'').slice(0,120);if(!m||!zid)return;const L=folAll().filter(f=>f.z===zid);if(!L.length)return;
  let hit=L.filter(f=>m.includes(f.n));if(!hit.length)hit=L.filter(f=>f.sn&&m.includes(f.sn));if(!hit.length&&/ศิษย์|ผู้อาวุโส|ผู้ติดตาม/.test(m))hit=L.slice().sort((a,b)=>hs(a.id+m)-hs(b.id+m)).slice(0,1);
  hit.slice(0,2).forEach((f,i)=>T(250+i*900,()=>chatOut('[แผนที่] '+RK(f.rk)+' '+f.n+' (สำนัก'+f.sn+'): '+answer(f,m,cl(who,20)||'ผู้ฝึกตน'),2)))}catch(e){}};
 /* คุยกันเองเป็นครั้งคราว ทุกคนที่อยู่ใกล้ได้ยินประโยคเดียวกัน */
 /* รอบที่ 28: ไม่สุ่มคำพูดแล้ว ผู้ติดตามของผู้อื่นทักทายตามแบบแผนเดียว เมื่อเจ้าเดินเข้าใกล้ 5 ก้าว (คนละครั้งต่อ 10 นาที) */
 const said={};setInterval(()=>{try{if(mode!=='play')return;const z=zoneAt(S.x,S.y);if(!z)return;const now=Date.now(),me=cl(S.pname||'ผู้ฝึกตน',20);
  const f=folAll().find(q=>!q.mine&&q.z===z.id&&Math.hypot(q.x-S.x,q.y-S.y)<=5&&!(said[q.id]>now));if(!f)return;said[f.id]=now+600000;
  chatOut('[ใกล้ตัว] '+RK(f.rk)+' '+f.n+' (สำนัก'+f.sn+'): คารวะท่าน'+me+' ข้าเป็น'+RK(f.rk)+'ของท่าน'+f.ow+' ตอนนี้ข้า'+(MDT[f.md]||'ทำตามคำสั่งเจ้าสำนัก')+' มีอะไรให้ถาม กด Enter ข้างข้าได้',2)}catch(e){}},1500);
 /* ----- กด Enter ข้างผู้ติดตามของผู้เล่นอื่น: ถามได้ ----- */
 const _talk25=A.talk;A.talk=function(){try{if(mode==='play'&&!npcNear()){const z=zoneAt(S.x,S.y);const f=z&&folAll().filter(q=>!q.mine&&q.z===z.id&&Math.hypot(q.x-S.x,q.y-S.y)<=2.5).sort((a,b)=>Math.hypot(a.x-S.x,a.y-S.y)-Math.hypot(b.x-S.x,b.y-S.y))[0];
  if(f){sd('talk',.45);const nm=cl(S.pname||'ผู้ฝึกตน',20);return menu(RK(f.rk)+' '+f.n+' แห่งสำนัก'+f.sn+' (ผู้ติดตามของ '+f.ow+')',[{t:'ถามชื่อ',q:'ชื่อ'},{t:'ถามระดับพลัง',q:'ระดับ'},{t:'ถามว่ากำลังทำอะไร',q:'ทำอะไร'},{t:'ถามว่าอยู่ที่ไหน',q:'ที่ไหน'},{t:'ถามถึงเจ้าสำนัก',q:'เจ้าสำนัก'},{t:'ทักทาย',q:'สวัสดี'},{t:'ถามเรื่องอสูร',q:'อสูร'}],{ent:x=>{mode='play';mn=null;sd('talk',.4);say(RK(f.rk)+' '+f.n+' ตอบว่า '+answer(f,x.q,nm))}})}}}catch(e){bugLog('ผู้ติดตาม',e.message)}return _talk25.apply(this,arguments)};
 /* ----- ตัวซ่อมและตัวตรวจ ----- */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const p=S.ps;if(!p||!Array.isArray(p.npcs))return;p.npcs.forEach(n=>{const c=n&&n.cmd;if(!c)return;const ok=typeof c==='object'&&['roam','guard','go','hunt'].includes(c.m)&&(c.m==='roam'||c.m==='hunt'?(c.z==null||(typeof c.z==='string'&&Z.some(q=>q.id===c.z))):(Number.isFinite(c.x)&&Number.isFinite(c.y)&&typeof c.z==='string'&&Z.some(q=>q.id===c.z)));if(!ok){delete n.cmd;fx.push(['focmd','คำสั่งผู้ติดตามเสีย ล้างแล้ว'])}})}catch(e){}});
 CHK.push(()=>{const o=[];try{if(AU&&AU.PLA)['shipst','shipfly','shipland'].forEach(c=>{if(!AU.PLA[c]||!AU.ACTREG.includes(c))o.push('เสียงเรือ: รหัส '+c+' ไม่ครบ')});if(typeof HOOK.liveAll!=='function')o.push('ผู้ติดตาม: ระบบออนไลน์ไม่มีตัวอ่านรายชื่อ');
  (window.__PSX&&window.__PSX.fol?window.__PSX.fol():[]).forEach(f=>{const q=zoneAt(f.x,f.y);if(!q||q.id!==f.z)o.push('ผู้ติดตาม: '+f.n+' ตกนอกแผนที่')})}catch(e){o.push('รอบที่ 25: '+e.message)}return o});
 try{TIPS.push('กด Enter คุยกับผู้ติดตามของเจ้า เลือกสั่งงาน ให้เดินเล่นทั่วแผนที่ เฝ้าจุด ไปยังสถานที่ หรือล่าอสูรเอง ผู้เล่นอื่นเห็นและคุยกับเขาได้','พิมพ์แชทแมพเอ่ยชื่อผู้ติดตามของใครก็ได้ เช่น ถามชื่อ ระดับ ทำอะไร อยู่ที่ไหน เขาจะตอบในแชท')}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-10',c:[C_SYS],h:'เสียงสตาร์ทเรือเหาะ และผู้ติดตามสำนักทำงานเองได้',t:'เรือเหาะมีเสียงสตาร์ท เร่งเครื่อง บิน ลงจอด ผู้ติดตามสำนักรับคำสั่ง เดินไปไหนก็ได้ ผู้เล่นอื่นเห็น ถามแล้วตอบได้',x:[
  'ขับเรือ: ขึ้นเรือ ไปห้องบังคับเรือบนดาดฟ้า กด Enter เลือกขับเรือออกบิน หรือเดินทางไกล ตอนสตาร์ทได้ยินเสียงจุดไฟแท่นค่ายกล เครื่องหมุนเร่ง แล้วพุ่งออกไป ระหว่างบินมีเสียงเครื่องครางตลอด ลงจอดมีเสียงลดระดับและกระแทกพื้น ผู้เล่นอื่นได้ยินด้วย',
  'ตอนบินใช้ลูกศรบังคับทิศ กด X ลงจอด เรือที่จอดอยู่มีเสียงแท่นค่ายกลหึ่งเบาๆ',
  'ผู้ติดตามสำนัก กด Enter คุยแล้วเลือกสั่งงาน: ติดตาม เดินเล่นทั่วแผนที่ เฝ้าจุด ไปยังสถานที่ ไปเฝ้าจุดที่เจ้ายืน หรือล่าอสูรเอง สั่งทุกคนพร้อมกันได้ คำสั่งจำไว้แม้ออกจากเกม',
  'ผู้ติดตามที่อยู่ไกลเจ้าสำนัก ผู้เล่นอื่นก็เห็น ได้ยินเสียงเท้า กด Enter ข้างเขาเพื่อถามชื่อ ระดับ ทำอะไร อยู่ไหน',
  'พิมพ์แชทแมพเอ่ยชื่อผู้ติดตาม ชื่อสำนัก หรือคำว่าศิษย์ เขาจะตอบในแชท และบางครั้งพูดคุยกันเองให้คนใกล้ๆ ได้ยิน',
  'ผู้ติดตามทำงานอยู่ตอนที่เจ้าสำนักออนไลน์ ล่าอสูรได้เฉพาะแผนที่เดียวกับเจ้าสำนัก']})}catch(e){}
})()}catch(e){console.error('R25',e);try{bugLog('รอบที่ 25','ระบบเรือและผู้ติดตามไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001650]

//#region [game 001700] รอบที่ 30 (11 พ.ย. 2569): เสียงเครื่องเรือเหาะแบบยาวต่อเนื่อง ได้ยินทั้งในเรือ นอกเร…

/* ===== รอบที่ 30 (11 พ.ย. 2569): เสียงเครื่องเรือเหาะแบบยาวต่อเนื่อง ได้ยินทั้งในเรือ นอกเรือ ตอนบิน และจากเรือของผู้อื่น เร่งเครื่องแล้วเสียงสูงขึ้น =====
   ใช้เสียงจริงชุด portal (เสียงค่ายกลหึ่ง) เล่นซ้อนเหลื่อมกันทุก 1.1 วินาทีพร้อมเฟดเข้าออก จึงฟังเป็นเสียงยาวไม่ขาด ความถี่เสียงสูงขึ้นตามคันเร่ง */
try{(()=>{window.__ENGLOOP=1;const AU=window.__AUDIO;
 const PRE=['portal','bellows','firechg','swell','whoosh','quick','hullcreak','thud_b','creaktree','fizzle','tick','gong','anvil','hammer','crackle','iceshat','ring','levelup','chestopen','chestclose','coinpick','twirl','questdone','st_stairs','pageturn','tap','talk','bossimp','levit','coins'];
 const pre=()=>{try{if(AU&&AU.knWant&&AU.rs)PRE.forEach(k=>{const L=AU.rs(k);if(L.length)AU.knWant(L)})}catch(e){}};setTimeout(pre,3000);setTimeout(pre,12000);
 let next=0,revT=0;const st={g:0,src:''};window.__ENGST=st;
 const _rev=window.__SHSND&&window.__SHSND.rev;if(window.__SHSND)window.__SHSND.rev=function(lv){revT=Date.now()+1800;next=0;return _rev&&_rev.apply(this,arguments)};
 setInterval(()=>{try{const now=Date.now(),E=window.__SHENG||{},lv=Math.max(1,Math.min(3,E.lv||2)),z=zoneAt(S.x,S.y);let g=0,pan=0,pr=1,src='';
  if((S.boat&&S.fl)||window.__SHTRV){g=window.__SHTRV?.3:.42;pr=[.95,1.15,1.4][lv-1];src='fly'}
  else if(E.on&&S.shp&&z){if(/^bd_sh/.test(z.id)){g=.24;pr=[.7,.8,.9][lv-1];src='in'}
   else if(!z.inn&&z.id!=='ps_in'&&!/^bd_/.test(z.id)&&HOOK.spAt){const p=HOOK.spAt(S.shp.x,S.shp.y-2,40);if(p&&p.g>.02){g=Math.min(.6,.75*p.g);pan=p.pan;pr=[.7,.8,.9][lv-1];src='own'}}}
  if(z&&HOOK.spAt){W.forEach(w=>{if(!w.shf||!(w.eng>0)||z.inn||z.id==='ps_in'||/^bd_/.test(z.id))return;const p=HOOK.spAt(w.x,w.y-2,40);if(!p)return;let gg=Math.min(.6,.75*p.g),rr=[.7,.8,.9][w.eng-1];const fr=window.__FREV;if(fr&&fr[0]===w.shf&&now-fr[1]<1800){gg=Math.min(.8,gg*1.5);rr*=1.45}if(gg>g){g=gg;pan=p.pan;pr=rr;src='other'}})}
  if(src&&src!=='other'&&now<revT){g=Math.min(.8,g*1.5);pr*=1.45}
  st.g=g;st.src=src;st.pr=pr;if(!(g>.02)||now<next||!HOOK.envK||window.__ENG2)return;
  const r=HOOK.envK('portal',{g,pan,pr,off:.5,dur:2.3,att:.75,rel:.75,loop:true,bus:'amb',tag:'eng'});next=now+(r?1100:400);st.n=(st.n||0)+(r?1:0)}catch(e){}},150);
 CHK.push(()=>{const o=[];if(typeof HOOK.envK!=='function'||typeof HOOK.spAt!=='function')o.push('เสียงเครื่องเรือ: ไม่พบตัวเล่นเสียงยาว');return o});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-11',c:[C_SYS],h:'แก้เสียงเครื่องเรือเหาะ เป็นเสียงยาวต่อเนื่อง ได้ยินนอกเรือด้วย',t:'สตาร์ทเครื่องแล้วลงจากเรือยังได้ยินเสียงเครื่อง',x:[
  'แก้บั๊ก: สตาร์ทเครื่องแล้วออกมานอกเรือไม่ได้ยินเสียงเครื่อง เพราะเสียงเดินเบาเล่นเฉพาะตอนอยู่ในเรือ ตอนนี้ได้ยินจากนอกเรือ ดังเบาตามระยะและทิศ ไกลสุด 40 ก้าว',
  'เสียงเครื่องเป็นเสียงยาวต่อเนื่อง ไม่เป็นท่อนๆ แล้ว คันเร่งสูงเสียงสูงขึ้น ตอนบินเสียงดังและสูงกว่าตอนจอด เร่งเครื่องแล้วเสียงพุ่งขึ้นชั่วครู่',
  'แก้บั๊ก: เสียงบางชุดเงียบในครั้งแรกเพราะยังโหลดไม่เสร็จ ตอนนี้โหลดเสียงของระบบใหม่ทั้งหมดไว้ล่วงหน้า และเสียงตามตำแหน่งที่ยังไม่พร้อมจะเล่นตามหลังทันที',
  'สตาร์ท ดับเครื่อง เร่งเครื่อง หรือเปลี่ยนคันเร่ง ส่งสถานะขึ้นเซิร์ฟเวอร์ทันที คนอื่นที่อยู่ใกล้เรือจะได้ยินตามภายในไม่กี่วินาที',
  'แก้บั๊กเมนูค้าง: เมนูหลอมตอนวัตถุดิบไม่พอหรือหลอมเต็มแล้ว และเมนูถามผู้ติดตาม ปิดเองหลังเลือกแล้ว']})}catch(e){}
})()}catch(e){console.error('R30',e);try{bugLog('รอบที่ 30','เสียงเครื่องเรือไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001700]

//#region [game 001710] รอบ 96: เรือระดับสูงสุดใช้เสียงเครื่องชุดใหม่ เรือระดับกลางใช้เสียงเดิมของระดับสูงสุ…
try{(()=>{const E2=HOOK.eng2,SH=window.__SHIP;if(!E2||!SH)throw new Error('ไม่พบตัวเล่นเสียงหรือระบบเรือ');window.__ENG2=1;
 const ENG=()=>window.__SHENG||{on:false,lv:2},tOf=id=>{try{return Math.max(1,Math.min(4,SH.tOf(id)||1))}catch(e){return 1}},cl=(v,a,b)=>Math.max(a,Math.min(b,v));
 const NM=['r_engt1_1','r_engt2_1','r_engt3_1','r_engt4_1','r_engst1_1','r_engst2_1','r_engst3_1','r_engst4_1','r_engoff_1','r_engrev_1','r_engrev_2','r_englift_1','r_engrev_3','r_engoff_2'];/* รอบ 96: เรือระดับสูงสุดใช้เสียงเครื่องชุดใหม่ เรือระดับกลางใช้เสียงเดิมของระดับสูงสุด */
 const pre=()=>NM.forEach(n=>E2.want(n));[1500,5000,15000].forEach(t=>setTimeout(pre,t));
 const ENGX=1.7;/* รอบ 99: เสียงเรือเหาะทั้งหมด (เครื่องเดิน สตาร์ท ดับ เร่ง) ดังขึ้น 1.7 เท่า */
  const o1=(n,g,pr,pan,k)=>{try{if(!E2.buf(n)||!E2.c()){E2.want(n);k=k||0;if(k<30)setTimeout(()=>o1(n,g,pr,pan,k+1),200);return null}return E2.env(n,{g:cl(g*ENGX,0,1.6)*E2.med(),pr:pr||1,pan:pan||0,att:.01,rel:.3,bus:'amb'})}catch(e){return null}};
 const oAt=(n,x,y,R,g,pr)=>{const p=HOOK.spAt(x,y,R);if(p&&p.g>.03)o1(n,g*p.g/Math.max(.01,E2.med()),pr,p.pan)};
 /* ----- เสียงเครื่องยนต์ต่อเนื่อง: วนซ้ำไร้รอยต่อ ปรับความดัง รอบเครื่อง และความทึบของเสียงแบบนุ่มนวล ----- */
 const V={};
 function vOpen(k,t){const c=E2.c();if(!c)return null;const n=NM[t-1],b=E2.buf(n);if(!b){E2.want(n);return null}
  const s=c.createBufferSource();s.buffer=b;s.loop=true;const lp=E2.lp(n);if(lp&&lp[1]<=b.duration){s.loopStart=lp[0];s.loopEnd=lp[1]}
  const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=900;f.Q.value=.6;const g=c.createGain();g.gain.value=0;s.connect(f);f.connect(g);let o=g,p=null;
  if(c.createStereoPanner){p=c.createStereoPanner();g.connect(p);o=p}o.connect(E2.bus(c,'amb'));s.start(c.currentTime,(lp?lp[0]:0)+Math.random()*7);
  s.onended=()=>{[s,f,g,p].forEach(x=>{try{x&&x.disconnect()}catch(e){}})};return V[k]={s,f,g,p,t}}
 function vSet(v,g,pr,cut,pan){const c=E2.c();if(!c)return;const T=c.currentTime;v.g.gain.setTargetAtTime(cl(g*ENGX,0,1.6),T,.12);v.s.playbackRate.setTargetAtTime(cl(pr,.45,2.4),T,.16);v.f.frequency.setTargetAtTime(cl(cut,200,12000),T,.16);if(v.p)v.p.pan.setTargetAtTime(cl(pan||0,-1,1),T,.1)}
 function vClose(k){const v=V[k];delete V[k];if(!v)return;try{const c=E2.c(),T=c.currentTime;v.g.gain.cancelScheduledValues(T);v.g.gain.setTargetAtTime(0,T,.18);v.s.stop(T+1)}catch(e){}}
 /* แต่ละระดับเรือเสียงไม่เหมือนกัน: ต่ำ เครื่องเรือเล็กเสียงแหลมเร็ว กลาง เครื่องเรือยนต์ สูง เครื่องดีเซลหนัก สูงสุด เรือใหญ่เสียงทุ้มลึกมีเสียงหึ่งค่ายกล */
 const TP=[1.08,1,.94,.86],TC=[1.15,1,.85,.75];
 /* ----- ขับเรือ (รอบ 32): นั่งที่หางเสือในห้องบังคับเรือ อยู่ในเรือตลอด ตัวเรือเคลื่อนไปบนแผนที่ ไม่ขึ้นฟ้า ไม่มีเสียงเหาะ
    ลูกศรขึ้นค้างเร่งไล่เกียร์ ลงเบรก/ถอย ซ้ายขวาหรือ Q E หันทีละครึ่งทิศ (45 องศา) บอกทิศทุกครั้ง เลข 1 2 3 ใส่เกียร์ D ลุก ----- */
 const D={gl:5,on:false,mode:'',v:0,acc:0,keys:{},cg:0,mv:0,pu:0,pd:0,up:false,fb:0,svT:0};window.__DRV=D;
 const VMX=t=>{const d=I['s18_'+t]||{};return 6*Math.max(1,d.spd||1.2)};
 const GF=[.2,.4,.6,.8,1],band=u=>Math.max(1,Math.min(5,Math.ceil(u*5-1e-9))),GN=['','เกียร์ 1 ช้าสุด','เกียร์ 2','เกียร์ 3','เกียร์ 4','เกียร์ 5 เร็วสุด'];
 /* พูดทันทีแม้ข้อความเกิดจากตัวจับเวลา (ระบบอ่านถือว่าเป็นผลของปุ่มที่กด ไม่ถูกโหมดข้อความเงียบตัดทิ้ง) */
 const mk=()=>{try{document.dispatchEvent(new Event('pointerdown'))}catch(e){}},usay=t=>{mk();say(t)};
 const inOwn=()=>{const z=zoneAt(S.x,S.y);return !!(z&&/^bd_sh/.test(z.id)&&S.shp&&I[S.shp.id]&&!S.gst)};
 const hd=()=>D.mode==='rem'?((D.rh|0)%8+8)%8:D.mode==='ship'?(((S.shp&&S.shp.h)|0)%8+8)%8:S.f;
 const setH=h=>{if(D.mode==='rem')D.rh=h;else if(D.mode==='ship'&&S.shp)S.shp.h=h;else S.f=h};
 const vmx=()=>D.mode==='ship'?VMX(tOf(S.shp.id)):VMX(tOf(S.boat));
 /* ----- แขกขับเรือ: แขกส่งคันบังคับ (เร่ง เบรก ทิศ เกียร์) ผ่านข้อมูลตำแหน่งของตัวเอง เครื่องเจ้าของเรือเป็นคนขยับเรือ ----- */
 const myId=()=>{try{const m=HOOK.vc().MP;return m.auth&&m.auth.currentUser?m.auth.currentUser.uid:''}catch(e){return ''}};
 const gDeck=()=>{const z=zoneAt(S.x,S.y);return !!(S.gst&&z&&/^bd_sh/.test(z.id))};
 /* ----- รอบ 198: แขกขับเรือได้จริง โดยไม่แก้กฎฐานข้อมูล
    ต้นเหตุเดิม: เจ้าของส่งสิทธิ์แขกและทิศหัวเรือในช่อง sb ช่องที่ 6 และ 7 แต่ตัวคุมการส่งตำแหน่ง (รอบ 123) ตัด sb เหลือ 6 ช่องตามกฎทุกครั้ง ข้อมูลจึงไม่เคยถึงเครื่องแขก
    แขกได้ยินว่าเจ้าของยังไม่อนุญาตเสมอ ห้องในเรือใช้ไม่ได้ และเครื่องเจ้าของเห็นหางเสือของแขกได้เฉพาะตอนยืนชั้นเดียวกับแขกและเปิดหน้าเกมอยู่
    ตอนนี้: เจ้าของส่งข้อมูลเรือในช่องหางเสือ hl ของตัวเอง (กฎเดิมรับอยู่แล้ว 6 ช่อง ตัวเลขหรือข้อความไม่เกิน 40 ตัว)
    ['#'+แขกที่เครื่องเจ้าของกำลังตอบ, สิทธิ์แขก, ทิศหัวเรือ, สถานะเรือ, ผลการรับหางเสือ+เกียร์x16, เลขที่นั่งของแขก]
    สถานะเรือ: 1 มีหินวิญญาณ 2 เปิดหน้าเกมอยู่ 4 เจ้าของนั่งหางเสือเอง 8 เรือกำลังเดินทาง 16 เรือชนหรือติด (ชนิดคูณ 128) 32 ทัณฑ์สายฟ้า 64 เครื่องติด
    ผลการรับหางเสือ: 1 รับแล้ว 2 เจ้าของดับเครื่อง 3 ไม่มีกุญแจและไม่ใช่ทีม 4 หินวิญญาณหมด 5 เจ้าของนั่งหางเสือ 6 เรือเดินทาง 7 เจ้าของพักหน้าจอ 8 ทัณฑ์สายฟ้า 9 ไม่อนุญาตให้ขับ
    เครื่องเจ้าของฟังช่องตำแหน่งที่ครอบภายในเรือระดับของตัวเองโดยตรง เจ้าของอยู่ตรงไหนก็ได้ แขกฟังบันทึกตำแหน่งของเจ้าของเรือโดยตรง ----- */
 const RC=['','','เจ้าของเรือดับเครื่องเรือ','เจ้าไม่ได้ถือกุญแจเรือลำนี้และไม่ได้อยู่ทีมเดียวกับเจ้าของ ขับเรือลำนี้ไม่ได้','แท่นค่ายกลของเรือไม่มีหินวิญญาณ เครื่องเรือติดไม่ได้ เจ้าของเรือต้องเติมหินวิญญาณก่อน','เจ้าของเรือนั่งหางเสือขับเรือเองอยู่','เรือกำลังเดินทาง ขับเองไม่ได้จนกว่าจะถึงที่หมาย','เครื่องของเจ้าของเรือพักหน้าจอหรือสลับไปแอปอื่นอยู่ เรือแล่นได้เมื่อเจ้าของเรือเปิดหน้าเกมไว้','เจ้าของเรือกำลังรับทัณฑ์สายฟ้า เรือแล่นไม่ได้ชั่วคราว','เจ้าของเรือยังไม่อนุญาตให้แขกขับเรือ ขอให้เจ้าของเปิดสิทธิ์ในเมนู T'];
 const BKM=['เรือชนสิ่งกีดขวาง หยุดแล้ว','เรือถึงขอบแผนที่ ไปต่อไม่ได้','ข้างหน้าเป็นเขตที่เรือเข้าไม่ได้ เรือหยุดแล้ว','เขตข้างหน้าเจ้าของเรือยังเข้าไม่ได้ เรือหยุดแล้ว'];
 const stOf=h=>{const a=Array.isArray(h)?h:(h&&typeof h==='object'?[h[0],h[1],h[2],h[3],h[4],h[5]]:null);if(!a||typeof a[0]!=='string'||a[0].charAt(0)!=='#')return null;const c4=Math.max(0,+a[4]|0);return{u:a[0].slice(1),m:(+a[1]|0)&255,h:(((+a[2]|0)%8)+8)%8,f:Math.max(0,+a[3]|0),c:c4&15,g:(c4>>4)&7,s:+a[5]||0}};window.__STOF=stOf;
 const trv=()=>!!(window.__SHTRV||S.voy77),tag=u=>String(u||'').slice(0,39);
 const HS={u:'',c:0,s:0,n:'',ko:null,err:0,last:'',nt:{},hid:[],acc:0,ok:{}};
 const ownStatus=()=>{try{if(!S.shp||!I[S.shp.id]||(D.on&&D.mode==='rem'))return null;let f=0;if(bfOf(S.shp.id)>0)f|=1;if(!document.hidden)f|=2;if(D.on&&D.mode==='ship'&&!D.rem)f|=4;if(trv())f|=8;
   if(D.rem&&(D.blk||Date.now()-(D.bT||0)<1500))f|=16|(((D.bk|0)&3)<<7);if(TB.on)f|=32;if(ENG().on)f|=64;
   return['#'+tag(HS.u),(window.__GMASK?window.__GMASK():0)&255,(((S.shp.h|0)%8)+8)%8,f,(HS.c&15)+16*(D.rem?(D.cg|0)&7:0),HS.s||0]}catch(e){return null}};
 const pexHl=()=>{if(D.on&&D.mode==='rem'&&D.hl)return D.hl;if(D.kn&&Date.now()<D.kn.u&&S.gst&&S.gst.o)return[String(S.gst.o),0,0,0,D.kn.c|0,-1];return ownStatus()};/* เลขที่นั่ง -1 = แขกเคาะขอขับ ช่อง 4 = เหตุที่ขับไม่ได้ (9 ไม่อนุญาต 4 หินหมด 7 พักหน้าจอ) เครื่องเจ้าของแค่บอกเจ้าของ ไม่รับเป็นหางเสือ */
 window.__PEX=pl=>{const h=pexHl();D.pxS=h?JSON.stringify(h):'';if(h){pl.hl=h;if(h===D.hl)D.pxT=Date.now()}};
 /* การส่งตำแหน่งที่สั่งไว้ระหว่างที่อีกครั้งกำลังส่งอยู่ ถูกเขียนทับเวลา (MP.lastW) จนหาย: ย้ำทุกรอบจนกว่าข้อมูลหางเสือล่าสุดได้ส่งจริง และแขกที่นั่งอยู่ส่งซ้ำอย่างน้อยทุก 2.5 วินาที */
 const pexEnsure=()=>{try{const h=pexHl(),k=h?JSON.stringify(h):'';if(k!==D.pxS||(D.on&&D.mode==='rem'&&D.hl&&Date.now()-(D.pxT||0)>2500)){const M=HOOK.vc().MP;if(M&&!M.busy)M.lastW=0}}catch(e){}};
 /* เจ้าของ: ฟังช่องตำแหน่งทุกช่องที่ครอบดาดฟ้าและห้องของเรือระดับเดียวกับเรือตัวเอง เก็บเฉพาะแขกบนเรือของเจ้า (sh ตรงกับเจ้า) ที่ส่งหางเสือมาหาเจ้า */
 const HLS={subs:{},tok:{},data:{},k:'',n:0,err:0,errT:0,cc:{}};
 const hlCells=t=>{const ck=t+':'+Z.length;if(HLS.cc[ck])return HLS.cc[ck];const cs=new Set();Z.forEach(z=>{if(!z||!Array.isArray(z.r)||!/^bd_sh/.test(String(z.id)))return;const d=SH.deckOf(z.id),tt=d?d.t:(z.sht|0);if(tt!==t)return;
   for(let x=Math.floor(z.r[0]/40);x<=Math.floor(z.r[2]/40);x++)for(let y=Math.floor(z.r[1]/40);y<=Math.floor(z.r[3]/40);y++)cs.add(x+'_'+y)});return HLS.cc[ck]=[...cs].sort()};
 const inMine=(zid,t)=>{const z0=String(zid||'');if(!/^bd_sh/.test(z0))return false;const d=SH.deckOf(z0);if(d)return d.t===t;const z=Z.find(q=>q.id===z0);return !!(z&&(z.sht|0)===t)};
 const hlTick=()=>{try{const V=HOOK.vc(),M=V&&V.MP,u=myId();let want=[];
   if(M&&M.ready&&!M.failed&&M.rt&&!window.__MP_OFF&&!window.__DUP&&u&&S.shp&&I[S.shp.id]&&Date.now()-HLS.errT>30000)want=hlCells(tOf(S.shp.id));
   const k=want.join(',');if(k===HLS.k)return;
   Object.keys(HLS.subs).forEach(c=>{if(!want.includes(c)){const f=HLS.subs[c];delete HLS.subs[c];delete HLS.tok[c];delete HLS.data[c];try{f()}catch(e){}}});
   want.forEach(c=>{if(HLS.subs[c])return;const tok={};HLS.tok[c]=tok;
    const un=M.rt.onValue(M.rt.ref(M.rdb,'presence/'+c),sn=>{if(HLS.tok[c]!==tok)return;const me=myId(),m={};sn.forEach(us=>{const v=us.val();if(!v||typeof v.t!=='number'||v.sh!==me)return;const h=v.hl,a=Array.isArray(h)?h:(h&&typeof h==='object'?[h[0],h[1],h[2],h[3],h[4],h[5]]:null);if(!a||a[0]!==me)return;
      m[us.key]={id:String(us.key),n:String(v.n||'ผู้ฝึกตน').slice(0,20),t:v.t,z:typeof v.z==='string'?v.z:'',hl:a.slice(0,6)}});HLS.data[c]=m;HLS.n++},
     e=>{if(HLS.tok[c]!==tok)return;HLS.err++;HLS.errT=Date.now();const f=HLS.subs[c];delete HLS.subs[c];delete HLS.tok[c];delete HLS.data[c];HLS.k='';try{f&&f()}catch(x){}});
    if(HLS.tok[c]===tok)HLS.subs[c]=un;else try{un()}catch(e){}});
   HLS.k=k}catch(e){HLS.err++}};
 setInterval(hlTick,1500);
 const remCands=()=>{const u=myId();if(!u||!S.shp||!I[S.shp.id])return [];const n0=HOOK.vc().srvNow(),t=tOf(S.shp.id),L={};
   Object.keys(HLS.data).forEach(c=>{const m=HLS.data[c];Object.keys(m).forEach(id=>{const v=m[id];if(!L[id]||L[id].t<v.t)L[id]=v})});
   try{(HOOK.liveAll()||[]).forEach(v=>{if(!v||!v.hl||String(v.id).includes('~')||v.sh!==u)return;const h=v.hl,a=Array.isArray(h)?h:(typeof h==='object'?[h[0],h[1],h[2],h[3],h[4],h[5]]:null);if(!a||a[0]!==u)return;
     if(!L[v.id]||L[v.id].t<v.t)L[v.id]={id:String(v.id),n:String(v.n||'ผู้ฝึกตน').slice(0,20),t:v.t,z:String(v.z||''),hl:a.slice(0,6)}})}catch(e){}
   return Object.values(L).filter(v=>v.id!==u&&n0-(+v.t||0)<7000&&(+v.t||0)<=n0+5000&&inMine(v.z,t)).sort((a,b)=>((+a.hl[5]||0)-(+b.hl[5]||0))||(a.id<b.id?-1:1))};
 const mine=uid=>{try{return !!(window.__PTY&&typeof window.__PTY.mine==='function'&&window.__PTY.mine(uid))}catch(e){return false}};
 const oSay=msg=>{if(document.hidden){HS.hid.push(msg);if(HS.hid.length>3)HS.hid.shift();return}usay(msg)};/* เจ้าของพักหน้าจออยู่ เก็บข้อความไว้บอกตอนกลับมาเปิดหน้าเกม */
 const hNote=(k,msg)=>{const now=Date.now();if(now<(HS.nt[k]||0))return;HS.nt[k]=now+30000;oSay(msg)};
 /* เจ้าของ ทุกรอบของตัวขับ (60 มิลลิวินาที): รับหรือปฏิเสธหางเสือของแขก แล้วส่งข้อมูลเรือใหม่ทันทีเมื่อเปลี่ยน */
 const ownHelm=now=>{
  if(!S.shp||!I[S.shp.id]){if(D.rem){D.rem=0;D.on=false;D.mode='';D.v=0;D.keys={}}if(HS.u||HS.c){HS.u='';HS.c=0;HS.s=0;HS.n=''}return}
  const A0=remCands(),C=A0.filter(v=>(+v.hl[5]||0)>0);let pick=null,code=0;
  A0.forEach(v=>{if((+v.hl[5]||0)>=0||!mine(v.id))return;const kc=+v.hl[4]|0;if(kc===9&&!(S.shpm&&S.shpm.drive))hNote('n9'+v.id,v.n+' แขกบนเรือ อยากขับเรือของเจ้า แต่เจ้ายังไม่อนุญาตให้แขกขับเรือ เปิดได้ในเมนู T เลือก สิทธิ์ของแขกบนเรือ');else if(kc===4&&!(bfOf(S.shp.id)>0))hNote('n4'+v.id,v.n+' แขกบนเรือ อยากขับเรือของเจ้า แต่หินวิญญาณในแท่นค่ายกลหมด เติมหินวิญญาณก่อน');else if(kc===7&&document.hidden)hNote('n7'+v.id,'ระหว่างเจ้าพักหน้าจอ '+v.n+' แขกบนเรือ อยากขับเรือของเจ้า เรือแล่นได้เฉพาะตอนเจ้าเปิดหน้าเกมไว้')});
  if(C.length){pick=C.find(v=>v.id===HS.u)||C[0];const seat=+pick.hl[5]||0;
   code=!(S.shpm&&S.shpm.drive)?9:!mine(pick.id)?3:(D.on&&!D.rem)?5:trv()?6:document.hidden?7:TB.on?8:(HS.ko&&HS.ko.u===pick.id&&HS.ko.s===seat)?2:!(bfOf(S.shp.id)>0)?4:1;
   if(code===1){const h=pick.hl,up=+h[1]===1,dn=+h[2]===1,hh=(((+h[3]|0)%8)+8)%8,g=cl(+h[4]||5,1,5);
    HS.ok[pick.id+':'+seat]=1;if(!D.rem||HS.u!==pick.id){D.on=true;D.mode='ship';D.rem=1;D.v=0;D.acc=0;D.cg=0;D.mv=0;D.lat=0;D.ap=null;D.blk=0;D.pd=0;if(S.shp.h==null)S.shp.h=0;HS.acc++;
     const E=ENG();if(!E.on){E.on=true;E.rev=Math.floor(Date.now()/1000);try{SN.ign()}catch(e){}if(inOwn())try{mp18('shiprev')}catch(e){}}
     usay(pick.n+' แขกบนเรือนั่งหางเสือ กำลังขับเรือของเจ้า เจ้าเดินหรือทำอย่างอื่นได้ตามปกติ ถ้าจะขับเอง เข้าไปในเรือแล้วกด D')}
    if(!up||hh!==((((S.shp.h|0)%8)+8)%8))D.blk=0;D.keys={};if(up)D.keys.up=1;if(dn)D.keys.dn=1;S.shp.h=hh;D.gl=g}
   else if(HS.ok[pick.id+':'+seat]){}/* ที่นั่งนี้เคยขับอยู่ (เจ้าของเพิ่งปิดสิทธิ์ ดับเครื่อง หรือพักหน้าจอ) ไม่บอกซ้ำว่าแขกอยากขับ */
   else if(code===9)hNote('n9'+pick.id,pick.n+' แขกบนเรือ อยากขับเรือของเจ้า แต่เจ้ายังไม่อนุญาตให้แขกขับเรือ เปิดได้ในเมนู T เลือก สิทธิ์ของแขกบนเรือ');
   else if(code===4)hNote('n4'+pick.id,pick.n+' แขกบนเรือ อยากขับเรือของเจ้า แต่หินวิญญาณในแท่นค่ายกลหมด เติมหินวิญญาณก่อน');
   else if(code===7)hNote('n7'+pick.id,'ระหว่างเจ้าพักหน้าจอ '+pick.n+' แขกบนเรือ อยากขับเรือของเจ้า เรือแล่นได้เฉพาะตอนเจ้าเปิดหน้าเกมไว้');
   else if(code===5)hNote('n5'+pick.id,pick.n+' แขกบนเรือ อยากขับเรือ แต่เจ้านั่งหางเสืออยู่')}
  if(code!==1&&D.rem){const nm=HS.n||'แขก';D.rem=0;D.on=false;D.mode='';D.v=0;D.acc=0;D.keys={};D.lat=0;D.blk=0;try{save()}catch(e){}if(code!==5)oSay(nm+(code===0?' ลุกจากหางเสือแล้ว เรือหยุด':code===7?' หยุดขับเรือของเจ้า เพราะเจ้าพักหน้าจอ เรือแล่นได้เฉพาะตอนเจ้าเปิดหน้าเกมไว้':' หยุดขับเรือแล้ว เรือหยุด'))}
  const nu=pick?pick.id:'',ns=pick?(+pick.hl[5]||0):0;if(nu!==HS.u||code!==HS.c||ns!==HS.s){HS.u=nu;HS.c=code;HS.s=ns;HS.n=pick?pick.n:''}
  if(HS.ko&&!C.some(v=>v.id===HS.ko.u&&(+v.hl[5]||0)===HS.ko.s))HS.ko=null;{const ks=Object.keys(HS.ok);if(ks.length>20)ks.slice(0,ks.length-20).forEach(k=>{delete HS.ok[k]})}
  };
 document.addEventListener('visibilitychange',()=>{try{if(S.shp&&I[S.shp.id])HOOK.vc().MP.lastW=0;if(!document.hidden&&HS.hid.length){const L=HS.hid.splice(0);setTimeout(()=>{try{usay(L.join(' '))}catch(e){}},700)}}catch(e){}});
 /* แขก: ฟังบันทึกตำแหน่งของเจ้าของเรือโดยตรง (ได้สิทธิ์ การตอบรับ และตำแหน่งเรือทันที ไม่ต้องรอรายชื่อเรือทุก 4 วินาที) */
 const OW={un:null,k:'',u:'',v:null,n:0,err:0,errT:0,tok:null};
 const owTick=()=>{try{const V=HOOK.vc(),M=V&&V.MP;let want='',u='';
   if(S.gst&&S.gst.o&&M&&M.ready&&!M.failed&&M.rt&&!window.__MP_OFF&&!window.__DUP&&Date.now()-OW.errT>30000){u=String(S.gst.o);let c='',t=-1;
    try{const f=(window.__SHF.list()||[]).find(q=>q.uid===u);if(f&&f.c){c=String(f.c);t=+f.t||0}}catch(e){}
    try{const o=(HOOK.liveAll()||[]).find(v=>v&&String(v.id)===u);if(o&&o.c&&(+o.t||0)>=t)c=String(o.c)}catch(e){}
    if(c)want=c+'/'+u}
   if(want===OW.k)return;const f0=OW.un;OW.un=null;OW.v=null;OW.k=want;OW.u=u;OW.tok=null;try{f0&&f0()}catch(e){}if(!want)return;
   const tok={};OW.tok=tok;const un=M.rt.onValue(M.rt.ref(M.rdb,'presence/'+want),sn=>{if(OW.tok!==tok)return;const v=sn.val();OW.n++;OW.v=v&&typeof v.t==='number'?{c:want.split('/')[0],sb:sbOf(v.sb),hl:v.hl||null,t:v.t}:null},
    e=>{if(OW.tok!==tok)return;OW.err++;OW.errT=Date.now();OW.tok=null;const f=OW.un;OW.un=null;OW.k='';OW.v=null;try{f&&f()}catch(x){}});
   if(OW.tok===tok)OW.un=un;else try{un()}catch(e){}}catch(e){OW.err++}};
 setInterval(owTick,1000);
 const owRec=()=>{try{const g=S.gst;if(!g||!g.o)return null;const u=String(g.o),L=[];
   if(OW.v&&OW.u===u)L.push(OW.v);
   try{const o=(HOOK.liveAll()||[]).find(v=>v&&String(v.id)===u);if(o)L.push({c:o.c,sb:sbOf(o.sb),hl:o.hl,t:+o.t||0})}catch(e){}
   try{const f=(window.__SHF.list()||[]).find(q=>q.uid===u);if(f)L.push({c:f.c,sb:sbOf(f.sb),hl:f.hl,t:+f.t||0})}catch(e){}
   let b=null;L.forEach(r=>{if(r&&(!b||r.t>b.t))b=r});if(!b)return null;const o=Object.assign({},b);if(!o.sb){const q=L.find(r=>r&&r.sb);if(q)o.sb=q.sb}
   o.st=stOf(o.hl);const h=o.hl,a0=Array.isArray(h)?h[0]:(h&&typeof h==='object'?h[0]:null);o.gh=!o.st&&typeof a0==='string'&&!!a0&&a0.charAt(0)!=='#';return o}catch(e){return null}};
 const ownSb=()=>{try{const r=owRec();return r&&r.sb?r.sb:null}catch(e){return null}};
 const gPos=()=>{const b=ownSb();return b&&Number.isFinite(+b[1])&&Number.isFinite(+b[2])&&String(b[3]||'').slice(0,2)!=='F:'?{x:+b[1],y:+b[2],z:String(b[3])}:null};
 window.__GSTST=()=>{try{const r=owRec();return r&&r.st?r.st:null}catch(e){return null}};
 const gWhy=st=>{const me=tag(myId());if(!(st.m&1))return RC[9];if(st.f&4)return RC[5];if(st.f&8)return RC[6];if(!(st.f&2))return RC[7];if(st.f&32)return RC[8];if(!(st.f&1))return RC[4];if(st.u&&st.u!==me&&st.c===1)return 'แขกอีกคนนั่งหางเสือขับเรืออยู่ รอให้เขาลุกก่อน';return ''};
 const G={lm:null,lo:'',gf:null,lr:null,ukT:0};
 const gKnock=c=>{D.kn={u:Date.now()+4000,c};try{HOOK.vc().MP.lastW=0}catch(e){}clearTimeout(G.kT);G.kT=setTimeout(()=>{try{if(D.kn&&Date.now()>=D.kn.u-60){D.kn=null;HOOK.vc().MP.lastW=0}}catch(e){}},4100)};/* แขกกด D แล้วขับไม่ได้เพราะเจ้าของยังไม่อนุญาต หินหมด หรือพักหน้าจอ: เคาะบอกเครื่องเจ้าของ 4 วินาที (เจ้าของได้ยินไม่เกิน 30 วินาทีครั้งต่อเรื่อง) */

 /* แขก ทุกรอบของตัวขับ: อ่านข้อมูลเรือจากเครื่องของเจ้าของ คืนข้อความลุกจากหางเสือ หรือข้อความว่าง (ขับต่อ) */
 const gHelm=(now,up)=>{const r=owRec(),st=r&&r.st,me=tag(myId()),n0=HOOK.vc().srvNow();let why='';
  if(!r||n0-(+r.t||0)>45000)why='สัญญาณจากเครื่องของเจ้าของเรือขาดหายไป เจ้าของเรืออาจออฟไลน์';
  else if(!st)why=r.gh?'เจ้าของเรือกำลังนั่งหางเสือเรือลำอื่นอยู่':'ไม่ได้รับข้อมูลหางเสือจากเครื่องของเจ้าของเรือ';
  else if(st.u===me&&st.s===D.seat&&st.c>1)why=RC[st.c]||'เครื่องของเจ้าของเรือไม่รับหางเสือ';
  else why=gWhy(st);
  if(why){if(!D.bw||D.bw.k!==why)D.bw={k:why,t:now};else if(now-D.bw.t>=1000){G.lr={t:Date.now(),why:why.slice(0,60)};return why+' ลุกจากหางเสือแล้ว'}}else D.bw=null;
  const ack=!!(st&&st.u===me&&st.s===D.seat&&st.c===1);
  if(ack&&!D.ack){D.ack=1;D.la=0;usay('เรือตอบรับหางเสือแล้ว ขับได้เลย')}
  if(!D.ack){if(now-(D.sitT||now)>8000){const nh=!!(window.__PRS123&&window.__PRS123.noHlUntil>Date.now());G.gf={t:Date.now(),why:nh?'ส่งช่องหางเสือขึ้นเซิร์ฟเวอร์ไม่ได้':'เครื่องเจ้าของไม่ตอบรับใน 8 วินาที'};
    return (nh?'ส่งคำสั่งหางเสือขึ้นเซิร์ฟเวอร์ไม่สำเร็จ':'เครื่องของเจ้าของเรือยังไม่ตอบรับหางเสือ เรือจึงไม่ขยับ')+' ลุกจากหางเสือแล้ว ลองกด D ใหม่อีกครั้ง'}return ''}
  if(!ack){if(!D.la)D.la=now;else if(now-D.la>6000){G.gf={t:Date.now(),why:'เครื่องเจ้าของหยุดตอบรับ'};return 'เครื่องของเจ้าของเรือหยุดรับหางเสือ เรือหยุด ลุกจากหางเสือแล้ว'}return ''}
  D.la=0;
  const bl=!!(st.f&16);if(bl&&!D.gbl)usay(BKM[(st.f>>7)&3]+' หันหัวเรือหรือขับไปทางอื่น');D.gbl=bl;
  const zz=r.sb?String(r.sb[3]||''):'';if(zz&&zz.slice(0,2)!=='F:'){if(D.gz&&zz!==D.gz){const q=Z.find(a=>a.id===zz);if(q)usay('เรือข้ามเข้าสู่ '+q.n)}D.gz=zz}
  const g=st.g;if(D.gg!=null&&now>(D.nsT||0)){if(g>D.gg&&D.gg>0&&up)say('เกียร์ '+g);else if(g<D.gg&&g>0&&!up)say('ลดเกียร์ '+g)}if(D.gg!=null&&D.gg>0&&g===0)usay('เรือหยุดนิ่ง');D.gg=g;
  return ''};
 /* แขกบนเรือ: เจ้าของเปลี่ยนสิทธิ์ระหว่างที่อยู่บนเรือ บอกทันที */
 setInterval(()=>{try{if(!S.gst||!gDeck()){G.lm=null;G.lo='';G.ukT=0;return}const st=window.__GSTST();if(!st){if(!G.ukT)G.ukT=Date.now();return}G.ukT=0;
   if(G.lo!==S.gst.o){G.lo=S.gst.o;G.lm=st.m;return}if(G.lm!=null&&st.m!==G.lm){const T=window.__GPTXT?window.__GPTXT(st.m):'';usay('เจ้าของเรือเปลี่ยนสิทธิ์แขกแล้ว '+T)}G.lm=st.m}catch(e){}},1000);
 window.__HELM198={HS,HLS,OW,G,RC,BKM,owRec,ownStatus,stOf,remCands,hlCells,inMine,gWhy,hlTick,owTick,ownHelm,gHelm,gPos,pexHl,pexEnsure};
 function turn(d){D.blk=0;const h=(hd()+(d<0?7:1))%8;setH(h);D.nsT=Date.now()+2500;say((d<0?'หันซ้าย':'หันขวา')+' หัวเรือชี้ไป'+DN[h],1)}
 D.gear=v=>{D.gl=v;say('ใส่'+GN[v]+(v<5?' เรือเร่งได้ไม่เกินเกียร์นี้':' เร่งได้เต็มที่'))};
 const HELP=' กดลูกศรขึ้นค้างไว้เพื่อเร่ง บนโทรศัพท์แตะลูกศรขึ้นครั้งเดียวเรือเร่งค้างให้ แตะลูกศรลงเพื่อเบรก ซ้ายขวาหันทิศ R ฟังตำแหน่งเรือ M ฟังสิ่งรอบเรือ T เลือกปลายทางให้เรือแล่นไปเอง Space เร่งเครื่องอยู่กับที่ เลข 1 ถึง 5 จำกัดเกียร์ เลข 6 เลือกสถานที่หรือผู้เล่นในแผนที่นี้ให้เรือแล่นไปหาเอง เลข 7 เช็คผู้เล่นนอกเรือ D ลุก';
 const stand=m=>{D.ap=null;if(D.mode==='rem'){D.hl=null;D.ack=0;D.bw=null;D.la=0;try{HOOK.vc().MP.lastW=0}catch(e){}if(m){try{snd('rustle',.4)}catch(e){}try{mp18('up')}catch(e){}}}D.rem=0;D.on=false;D.lat=0;D.v=0;D.keys={};D.acc=0;D.mode='';try{save()}catch(e){}if(m)say(m)};
 D.sitShip=()=>{if(!inOwn())return say('ต้องอยู่ในเรือของตัวเองที่จอดอยู่ จึงนั่งที่หางเสือได้');const id=S.shp.id;
  if(!(bfOf(id)>0))return say('ในแท่นค่ายกลไม่มีหินวิญญาณ เติมหินวิญญาณก่อน');const E=ENG(),st=!E.on;if(st){E.on=true;E.rev=Math.floor(Date.now()/1000);try{SN.ign()}catch(e){}try{mp18('shiprev')}catch(e){}}
  if(S.shp.h==null)S.shp.h=0;D.on=true;D.mode='ship';D.rem=0;D.ap=null;D.blk=0;D.v=0;D.acc=0;D.keys={};D.cg=0;D.mv=0;walk=false;
  D.gl=5;say('นั่งลงที่หางเสือแล้ว'+(st?' สตาร์ทเครื่องให้แล้ว':'')+' หัวเรือชี้ไป'+DN[hd()]+HELP)};
 D.sit=on=>{if(D.rem&&D.mode==='ship'){if(on===false)return;if(!inOwn())return say(gDeck()?'แขกกำลังขับเรือของเจ้าอยู่ นั่งหางเสือเรือลำอื่นไม่ได้จนกว่าแขกจะลุกจากหางเสือ':'แขกกำลังขับเรือของเจ้าอยู่ ต้องเข้าไปในเรือก่อนจึงนั่งหางเสือขับเองแทนได้');D.rem=0;D.on=false;D.mode='';D.keys={};D.v=0;return D.sitShip()}/* รอบ 198: เจ้าของกด D ในเรือระหว่างแขกขับ = นั่งหางเสือขับเองแทนแขก */
  if(on==null)on=!D.on;if(!on)return stand('ลุกจากหางเสือ เรือหยุดนิ่ง กด D นั่งใหม่');
  if(inOwn())return D.sitShip();
  if(gDeck()){const r=owRec(),st=r&&r.st,n0=HOOK.vc().srvNow();if(!r||n0-(+r.t||0)>45000)return say('ไม่ได้รับสัญญาณจากเครื่องของเจ้าของเรือ เจ้าของเรือต้องออนไลน์และเปิดเกมอยู่ เรือจึงแล่นได้ ลองใหม่อีกครั้ง');
   if(!st)return say(r.gh?'เจ้าของเรือกำลังนั่งหางเสือเรือลำอื่นอยู่ ขับเรือลำนี้ไม่ได้ตอนนี้':'ยังไม่ได้รับข้อมูลหางเสือจากเครื่องของเจ้าของเรือ ถ้าเจ้าของเรือยังไม่ได้รีเฟรชเกม ขอให้รีเฟรชแล้วลองใหม่');
   {const why=gWhy(st);if(why){{const kc=why===RC[9]?9:why===RC[4]?4:why===RC[7]?7:0;if(kc)gKnock(kc)}return say(why)}}
   D.on=true;D.mode='rem';D.rh=st.h;D.gl=5;D.v=0;D.keys={};D.lat=0;D.pd=0;D.hl=null;D.hk='';D.ack=0;D.bw=null;D.la=0;D.gbl=0;D.gg=null;D.gz=r.sb?String(r.sb[3]||''):'';D.seat=(Date.now()%1e9)||1;D.sitT=Date.now();walk=false;try{snd('rustle',.4)}catch(e){}try{mp18('up')}catch(e){}
   return say('นั่งลงที่หางเสือเรือของเจ้าของแล้ว หัวเรือชี้ไป'+DN[hd()]+' รอเรือตอบรับสักครู่ กดลูกศรขึ้นค้างเพื่อเร่ง บนโทรศัพท์แตะลูกศรขึ้นครั้งเดียวเรือเร่งค้างให้ ลงเบรก ซ้ายขวาหันทิศ เลข 1 ถึง 5 จำกัดเกียร์ R ฟังตำแหน่งเรือ M ฟังสิ่งรอบเรือ D ลุก')}
  return say('ต้องอยู่ในเรือของตัวเองก่อน วางเรือจากกระเป๋า เดินเข้าประตูเรือ แล้วกด D เพื่อนั่งที่หางเสือ')};
 /* เซฟเก่าที่ยังบินแบบเหาะอยู่: จอดเรือลงที่พื้นให้เอง แล้วขับจากในเรือแทน (ไม่มีการเหาะอีกแล้ว) */
 setInterval(()=>{try{if(!(S.boat&&S.fl)||window.__SHTRV||(typeof BT18!=='undefined'&&BT18.on)||mode!=='play')return;const id=S.boat;S.boat=0;S.fl=false;D.on=false;let ok=false;try{ok=SH.land(id,1)}catch(e){}
  say('เรือเหาะไม่บินขึ้นฟ้าแล้ว'+(S.shp?' จอดเรือลงที่พื้นให้แล้ว เดินเข้าประตูเรือ แล้วกด D นั่งที่หางเสือเพื่อขับ':' เก็บเรือเข้ากระเป๋าแล้ว วางเรือจากกระเป๋าแล้วเข้าไปขับในเรือ'));try{save()}catch(e){}}catch(e){}},1000);
 D.rev=rp=>{const now=Date.now();revT=now+1500;if(!rp||now-(D.rvS||0)>1400){D.rvS=now;try{SN.rev()}catch(e){}try{mp18('shiprev')}catch(e){}if(!rp)say('เร่งเครื่อง')}};
 {const oa=A.auto;if(typeof oa==='function')A.auto=function(){if(D.on&&!D.rem&&mode==='play')return D.rev(false);return oa.apply(this,arguments)}}
 A.shipSit=function(){return D.sit()};if(!KEYS.d)KEYS.d='shipSit';if(!MAIN.some(m=>m[1]==='KeyD'))MAIN.push(['นั่งหรือลุกจากหางเสือเรือเหาะ (D)','KeyD']);
 const AK={ArrowUp:'up',ArrowDown:'dn',ArrowLeft:'l',ArrowRight:'r'};
 addEventListener('keydown',e=>{try{if(mode!=='play'||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||window.__INLOG(e))return;const tg=e.target;if(tg&&(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||tg.isContentEditable))return;
   if(e.code==='KeyD'&&!e.shiftKey){if(D.rem&&!inOwn()&&!gDeck())return;if(!D.on&&!inOwn()&&!gDeck())return;mk();e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)D.sit();return}
   if(!D.on||D.rem)return;const a=AK[e.key];/* รอบ 198: แขกขับเรืออยู่ ปุ่มของเจ้าของไม่ถูกยึด เดินและทำอย่างอื่นได้ */if(a||/^(Key[QERMTX]|Digit[1-7]|Numpad[1-7]|Space)$/.test(e.code))mk();
   if(e.code==='Space'&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();D.rev(e.repeat);return}
   if(a){e.preventDefault();e.stopImmediatePropagation();if(!D.keys[a]){D.keys[a]=1;if(a==='l'||a==='r')turn(a==='l'?-1:1)}return}
   if((e.code==='KeyQ'||e.code==='KeyE')&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)turn(e.code==='KeyQ'?-1:1);return}
   if((e.code==='KeyR'||e.code==='KeyM')&&!e.shiftKey&&(D.mode==='ship'||D.mode==='rem')){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)(e.code==='KeyR'?D.where:D.around)();return}
   if((e.code==='Digit7'||e.code==='Numpad7')&&!e.shiftKey&&D.mode==='ship'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)D.who();return}
   if((e.code==='Digit6'||e.code==='Numpad6')&&!e.shiftKey&&D.mode==='ship'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)D.goMenu();return}
   if(e.code==='KeyT'&&!e.shiftKey&&D.mode==='ship'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){D.v=0;D.lat=0;try{SH.room('ctl')}catch(x){}}return}
   if(e.code==='KeyX'&&D.mode==='ship'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)say('นั่งอยู่ที่หางเสือ เรือขับไปบนพื้นได้เลย ไม่ต้องขึ้นฟ้า กด D เพื่อลุก');return}
   const m=/^(Digit|Numpad)([1-5])$/.exec(e.code);if(m&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)D.gear(+m[2]);return}}catch(x){}},true);
 addEventListener('keyup',e=>{const a=AK[e.key];if(a&&!D.rem){delete D.keys[a];if(a==='up')D.blk=0}},true);addEventListener('blur',()=>{D.keys={}});
 /* ปุ่มบนโทรศัพท์: กดค้างลูกศรขึ้นเร่ง ลงเบรก ซ้ายขวาหันทิศ */
 /* ปุ่มบนจอโทรศัพท์ (แตะทีละครั้ง กดค้างไม่ได้): แตะลูกศรขึ้น = เร่งค้างไว้ให้ แตะลูกศรลง = ผ่อนและเบรก แตะซ้ำตอนหยุดแล้ว = ถอยหลัง ซ้ายขวา Q E = หันครึ่งทิศ */
 ['fwd','back','left','right','tl','tr'].forEach(k=>{const o=A[k];if(typeof o!=='function')return;A[k]=function(){if(D.on&&!D.rem&&mode==='play'){const t=Date.now();
   if(k==='fwd'){D.blk=0;if(!D.lat){D.lat=1;say('เร่งเครื่องค้างไว้ หัวเรือชี้ไป'+DN[hd()]+' แตะลูกศรลงเพื่อผ่อนและเบรก')}return}
   if(k==='back'){if(D.lat){D.lat=0;D.pd=t+2500;say('ผ่อนคันเร่ง เบรก')}else{D.pd=t+1500;if(Math.abs(D.v)<.3)say('ถอยหลัง')}return}
   if(t<(D.tq||0))return;D.tq=t+300;return turn(k==='left'||k==='tl'?-1:1)}return o.apply(this,arguments)}});
 /* เรือเคลื่อน: ตรวจเฉพาะตัวเรือจริง (ไม่ใช้ระยะเว้นตอนวางเรือ) ลอยข้ามเนินและน้ำได้ ชนอาคารหรือคนแล้วหยุด ถึงขอบเขตแผนที่ข้ามไปเขตถัดไปเองถ้าเข้าได้ */
 const dirTo=(dx,dy)=>((Math.round(Math.atan2(dx,-dy)/(Math.PI/4))%8)+8)%8;
 function foot(t,x,y,zid){const s=SH.SZ[t],w=s[2],h=s[3],x0=x-(w>>1);for(let a=x0;a<x0+w;a++)for(let b=y-h;b<=y;b++){const zz=zoneAt(a,b);if(!zz)return{edge:1};if(zz.id!==zid)return{other:zz};
   const so=solidAt(a,b);if(so&&!so.shd&&(so.shf||so.shipIn))return{hit:'ชน'+String(so.n).slice(0,40)}}return null}/* เรือลอยเหนือพื้น ข้ามป้าย ผู้คน อาคาร เนิน และน้ำได้ ชนได้เฉพาะเรือลำอื่นและขอบแผนที่ */
 function shipStep(f){const p=S.shp,t=tOf(p.id),nx=p.x+DX[f],ny=p.y+DY[f],z0=zoneAt(nx,ny),r=foot(t,nx,ny,z0&&z0.id===p.z?p.z:'');
  if(!r){p.x=nx;p.y=ny;SH.mk();return ''}if(r.hit)return r.hit;
  const s=SH.SZ[t];for(let k=2;k<=s[2]+s[3]+6;k++){const x=p.x+DX[f]*k,y=p.y+DY[f]*k,tz=zoneAt(x,y);if(!tz)break;if(tz.id===p.z)continue;
   if(tz.inn||/^(bd_|ps_)/.test(tz.id))return 'ข้างหน้าเป็น'+tz.n+' เรือเข้าไม่ได้';if((tz.min||0)>S.step&&!godOn())return 'ยังเข้า '+tz.n+' ไม่ได้ ต้องถึง'+realmName(tz.min)+'ก่อน';
   const q=foot(t,x,y,tz.id);if(q&&q.other)continue;if(q)return q.hit||'ขอบแผนที่';p.x=x;p.y=y;p.z=tz.id;SH.mk();D.v=Math.min(D.v,vmx()*.4);usay('เรือข้ามเข้าสู่ '+tz.n);try{save()}catch(e){}return ''}
  return r.edge?'ถึงขอบแผนที่แล้ว ไปต่อไม่ได้':'ใกล้ขอบเขตแผนที่ ข้ามไม่ได้'}
 /* เลข 6: เลือกสถานที่ในแผนที่นี้ เรือหันหัวและแล่นไปเองจนถึง กดลูกศรใดก็ได้เพื่อยกเลิกแล้วขับเอง */
 /* เลข 7: เช็คผู้เล่นที่อยู่นอกเรือรอบๆ ตัวเรือ (อ่านจากเซิร์ฟเวอร์ครั้งเดียว) */
 D.outside=async()=>{const p=S.shp;if(!p)return[];try{const V=HOOK.vc(),M=V.MP,u=myId(),n0=V.srvNow(),o=[];const snap=await M.rt.get(M.rt.ref(M.rdb,'presence'));
   snap.forEach(cs=>{cs.forEach(us=>{const v=us.val();if(!v||us.key===u||typeof v.t!=='number'||v.t<n0-60000||v.z!==p.z||!Number.isFinite(+v.x)||!Number.isFinite(+v.y))return;const d=Math.hypot(v.x-p.x,v.y-p.y);if(d<=120)o.push({n:String(v.n||'ผู้ฝึกตน').slice(0,20),x:+v.x,y:+v.y,d})})});return o.sort((a,b)=>a.d-b.d).slice(0,12)}catch(e){return[]}};
 D.who=()=>{say('กำลังดูรอบเรือ');D.outside().then(L=>{mk();say(L.length?'นอกเรือมีผู้เล่น '+L.length+' คน: '+L.map(o=>o.n+' ทาง'+DN[dirTo(o.x-S.shp.x,o.y-S.shp.y)]+' '+Math.round(o.d)+' ก้าว').join(' , '):'ไม่มีผู้เล่นอยู่นอกเรือในระยะ 120 ก้าว')})};
 D.goMenu=async()=>{const p=S.shp;if(!p)return;const PL=(await D.outside()).filter(o=>o.d>6).map(o=>({w:{x:o.x,y:o.y,n:'ผู้เล่น '+o.n},d:o.d}));if(!D.on||D.mode!=='ship'||mode!=='play')return;mk();const L=PL.concat(W.filter(w=>w.z===p.z&&w.n&&!w.shd&&!w.shf&&!w.shipIn&&!w.fo&&Number.isFinite(w.x)).map(w=>({w,d:Math.hypot(w.x-p.x,w.y-p.y)})).filter(o=>o.d>6).sort((a,b)=>a.d-b.d).slice(0,40));
  if(!L.length)return say('แผนที่นี้ไม่มีสถานที่ให้เลือก');D.v=0;D.lat=0;menu('ให้เรือแล่นไปที่ไหนหรือไปหาใครในแผนที่นี้',L.map(o=>({t:String(o.w.n).split(' (')[0].slice(0,40)+' ทาง'+DN[dirTo(o.w.x-p.x,o.w.y-p.y)]+' '+Math.round(o.d)+' ก้าว',o})),{ent:x=>{mode='play';mn=null;D.ap={x:x.o.w.x,y:x.o.w.y,n:String(x.o.w.n).split(' (')[0].slice(0,40)};D.blk=0;say('เรือกำลังแล่นไป '+D.ap.n+' เอง กดลูกศรใดก็ได้เพื่อยกเลิกแล้วขับเอง')}})};
 D.where=()=>{if(D.mode==='rem'){const q=gPos();if(!q)return say('ยังไม่รู้ตำแหน่งเรือ ลองใหม่อีกครั้ง');const zz=Z.find(a=>a.id===q.z);return say('เรืออยู่ที่ '+locTxt(q.x,q.y)+(zz?' ใน'+zz.n:'')+' หัวเรือชี้ไป'+DN[hd()]+((D.gg|0)>0?' กำลังแล่น เกียร์ '+D.gg:' จอดนิ่ง'))}const p=S.shp;if(!p)return;const z=Z.find(a=>a.id===p.z);say('เรืออยู่ที่ '+locTxt(p.x,p.y)+(z?' ใน'+z.n:'')+' หัวเรือชี้ไป'+DN[hd()]+(Math.abs(D.v)>.3?' ความเร็ว '+Math.round(Math.abs(D.v))+' ก้าวต่อวินาที เกียร์ '+Math.max(1,D.cg):' จอดนิ่ง'))};
 D.around=()=>{const p=D.mode==='rem'?gPos():S.shp;if(!p)return D.mode==='rem'?say('ยังไม่รู้ตำแหน่งเรือ ลองใหม่อีกครั้ง'):undefined;const L=W.filter(w=>w.z===p.z&&!w.shd&&w.n&&Number.isFinite(w.x)).map(w=>({w,d:Math.hypot(w.x-p.x,w.y-p.y)})).filter(o=>o.d<=60).sort((a,b)=>a.d-b.d).slice(0,4);
  say(L.length?'รอบเรือ: '+L.map(o=>String(o.w.n).split(' (')[0].slice(0,34)+' ทาง'+DN[dirTo(o.w.x-p.x,o.w.y-p.y)]+' '+Math.round(o.d)+' ก้าว').join(' , '):'รอบเรือไม่มีอะไรในระยะ 60 ก้าว')};
 const PSD={};function passNote(now){const p=S.shp;if(!p||now<(D.pnT||0)||now<(D.nsT||0))return;const w=W.find(o=>o.z===p.z&&!o.shd&&o.n&&Math.hypot(o.x-p.x,o.y-p.y)<=7&&!(PSD[o.n]>now));if(!w)return;PSD[w.n]=now+60000;D.pnT=now+3000;say('ผ่าน'+String(w.n).split(' (')[0].slice(0,34)+' ทาง'+DN[dirTo(w.x-p.x,w.y-p.y)])}
 function drive(dt,now){
  try{ownHelm(now)}catch(e){HS.err++;HS.last=String(e&&e.message||e).slice(0,80)}pexEnsure();/* รอบ 198: เจ้าของรับหางเสือจากแขก และย้ำส่งข้อมูลหางเสือจนถึงเซิร์ฟเวอร์ */
  if(!D.on)return;
  if(D.mode==='rem'){if(!gDeck())return stand('');const play=mode==='play'&&!TB.on,dn=play&&(!!D.keys.dn||now<D.pd),up=play&&!dn&&(!!D.keys.up||!!D.lat);if(D.keys.dn)D.lat=0;
   {const g=gHelm(now,up);if(g)return stand(g)}/* รอบ 198: อ่านข้อมูลเรือจากเครื่องของเจ้าของ */
   const k=[S.gst.o,up?1:0,dn?1:0,hd(),cl(D.gl||5,1,5)],ks=k.join(',');if(ks!==D.hk||now-(D.hT||0)>2500){D.hk=ks;D.hT=now;D.hl=k.concat([D.seat||1]);try{HOOK.vc().MP.lastW=0}catch(e){}}return}
  if(D.mode==='ship'){if(!inOwn()&&!D.rem)return stand('');if(!ENG().on){if(D.rem){HS.ko={u:HS.u,s:HS.s};return stand('เครื่องเรือดับ แขกขับเรือต่อไม่ได้ เรือหยุด')}return stand('เครื่องเรือดับ เรือหยุด ลุกจากหางเสือแล้ว')}}
  else if(!(S.boat&&S.fl&&I[S.boat])||!(S.hp>0))return stand('');
  if(D.ap&&D.mode==='ship'){if(D.keys.up||D.keys.dn||D.keys.l||D.keys.r||now<D.pd){D.ap=null;D.lat=0;usay('ยกเลิกแล่นเอง ขับเองได้เลย')}else{const p=S.shp,dx=D.ap.x-p.x,dy=D.ap.y-p.y,dd=Math.hypot(dx,dy);if(dd<=5||D.blk){const n=D.ap.n,b=D.blk;D.ap=null;D.lat=0;D.gl=5;D.pd=now+900;usay(b?'เรือไปต่อไม่ได้ หยุดแล่นเองแล้ว':'ถึง '+n+' แล้ว เรือชะลอและหยุด')}else{S.shp.h=dirTo(dx,dy);D.lat=1;if(dd<25)D.gl=2;else D.gl=5}}}
  const VM=vmx(),G=cl(D.gl||5,1,5),top=VM*GF[G-1],play=(mode==='play'||!!D.rem)&&!TB.on;const dn=play&&(!!D.keys.dn||now<D.pd),up=play&&!dn&&!D.blk&&(!!D.keys.up||!!D.lat);if(dn||D.keys.dn)D.blk=0;if(D.keys.dn)D.lat=0;if(window.__SHTRV){D.v=0;D.lat=0;return}D.up=up;
  let v=D.v;const cg=Math.min(G,band(Math.abs(v)/VM-.01));
  if(!play)v*=Math.pow(.15,dt);
  else if(up){if(v<0)v=Math.min(0,v+VM*.9*dt);else if(v<top)v=Math.min(top,v+VM*[.4,.32,.26,.2,.15][cg-1]*dt);else v=Math.max(top,v-VM*.3*dt)}
  else if(dn){if(v>0)v=Math.max(0,v-VM*.9*dt);else v=Math.max(-VM*.22,v-VM*.15*dt)}
  else{const k=VM*.12*dt;v=v>0?Math.max(0,v-k):Math.min(0,v+k)}
  D.v=v;const nb=Math.abs(v)>.05?Math.min(G,band(Math.abs(v)/VM-.01)):0;if(v>0&&nb>D.cg&&D.cg>0&&now>(D.nsT||0)&&!D.rem)say('เกียร์ '+nb);if(v>0&&nb<D.cg&&nb>0&&!up&&now>(D.nsT||0)&&!D.rem)say('ลดเกียร์ '+nb);D.cg=nb;
  if(Math.abs(v)>1)D.mv=1;else if(D.mv&&Math.abs(v)<.05){D.mv=0;if(!D.rem)usay('เรือหยุดนิ่ง');if(D.mode==='ship')try{save()}catch(e){}}
  if(D.mode==='ship'&&Math.abs(v)>.05){const id=S.shp.id,d=I[id];D.fb+=(d.burn||1)*[.4,.55,.7,.85,1][Math.max(1,D.cg)-1]*dt;if(D.fb>=1){const k=Math.floor(D.fb);D.fb-=k;bfSet(id,bfOf(id)-k);if(!(bfOf(id)>0)){ENG().on=false;try{mp18('shiprev')}catch(e){}return stand('หินวิญญาณในแท่นค่ายกลหมด เครื่องดับ เรือหยุดแล้ว เติมหินวิญญาณก่อน')}}}
  if(!play){D.acc=0;return}
  D.acc+=Math.abs(v)*dt;let k=0;
  while(D.acc>=1&&k<4){D.acc-=1;k++;const f=v>0?hd():(hd()+4)%8;
   if(D.mode==='ship'){const e=shipStep(f);if(e){const hit=Math.abs(D.v);D.v=0;D.acc=0;D.mv=0;D.lat=0;D.blk=v>0?1:0;D.bk=/^ชน/.test(e)?0:/^ยังเข้า/.test(e)?3:/เรือเข้าไม่ได้/.test(e)?2:1;D.bT=Date.now();usay(D.rem?'เรือที่แขกขับอยู่หยุดแล้ว '+e:(/^ชน/.test(e)?'เรือ'+e+' หยุดแล้ว':'เรือหยุด '+e)+(v>0?' หันหัวเรือหรือถอยหลังก่อน':''));break}}
   else{const ox=S.x,oy=S.y;move(f);if(moveBlocked||(S.x===ox&&S.y===oy)){D.v=0;D.acc=0;D.mv=0;break}}}
  if(D.mode==='ship'&&(D.mv||D.pwL)&&now>(D.pwT||0)){D.pwT=now+3000;D.pwL=D.mv;try{HOOK.vc().MP.lastW=0}catch(e){}}/* ส่งตำแหน่งเรือขึ้นเซิร์ฟเวอร์ทุก 3 วินาทีตอนแล่น คนอื่นและแขกบนเรือเห็นเรือตามจริง */if(D.mode==='ship'&&D.mv&&!D.rem)passNote(now);if(D.mode==='ship'&&now>D.svT&&D.mv){D.svT=now+15000;try{save()}catch(e){}}}
 /* ----- ผู้เล่นอื่นได้ยินเรือที่แล่นอยู่: ส่งตำแหน่งเรือผ่านช่อง sb เดิม ชื่อเขตขึ้นต้น F: (ผู้เล่นอื่นไม่วาดเป็นเรือจอด) ----- */
 if(typeof SH.pub==='function'){const op=SH.pub;SH.pub=function(){const r=op.apply(this,arguments);if(r){try{if(r[4]>0)r[4]=10+Math.round(cl(D.rpm||.05,0,1)*100);r[6]=window.__GMASK?window.__GMASK():(S.shpm&&S.shpm.drive?1:0);r[7]=((S.shp&&S.shp.h)|0)%8}catch(e){}return r}try{if(S.boat&&S.fl&&I[S.boat]){const z=zoneAt(S.x,S.y);if(z&&!z.inn&&!/^(bd_|ps_)/.test(z.id))return[tOf(S.boat),S.x,S.y,('F:'+z.id).slice(0,20),cl(ENG().lv||2,1,3),Math.min(999,Math.round(Math.abs(D.v)*10))]}}catch(e){}return null}}
 const sbOf=q=>Array.isArray(q)?q:(q&&typeof q==='object'?[q[0],q[1],q[2],q[3],q[4],q[5],q[6],q[7]]:null);
 const tierUid=u=>{try{const o=(window.__SHF&&window.__SHF.list()||[]).find(a=>a.uid===u);return o&&o.sb?cl(+o.sb[0]||1,1,4):1}catch(e){return 1}};
 const FLY={},PE={},SM={},RT={},RS={};window.__DBGRT=RT;let revT=0,lx=null,ly=null,mvT=0,lastT=Date.now();
 function sound(dt,now){const c=E2.c();if(!c)return;const E=ENG(),z=zoneAt(S.x,S.y),zid=z?z.id:'',out=!!z&&!z.inn&&zid!=='ps_in'&&!/^bd_/.test(zid),want={},md=E2.med();
  if(S.x!==lx||S.y!==ly){lx=S.x;ly=S.y;mvT=now}
  const rvf=now<revT?(revT-now)/1800:0;
  const rpm=VM=>{const u=Math.abs(D.v)/VM,b=band(u),lo=(b-1)*.2,hi=b*.2;const b0=b===1?.12:.45;let r=u<.02?0:b0+(1-b0)*Math.min(1,(u-lo)/(hi-lo));if(D.up)r=Math.min(1,r+.1);return r};
  if(!E.on)D.rpm=0;
  if(window.__SHTRV&&S.shp&&I[S.shp.id]&&/^bd_sh/.test(zid)){const t=tOf(S.shp.id);want['o'+t]={t,g:.26*md,pan:0,r:.82,cut:.6}}
  else if(S.gst&&/^bd_sh/.test(zid)){/* แขกบนเรือ: ได้ยินเสียงเครื่องของเรือลำนั้นเหมือนเจ้าของ */const sb=ownSb(),t=cl(+S.gst.t||1,1,4),e4=sb?+sb[4]||0:0,on=e4>0,pe=PE.__g;PE.__g={on,t:now};if(pe&&pe.on!==on&&now-pe.t<9000)o1(on?NM[3+t]:'r_engoff_1',.8,on?1:[1.1,1,.95,.85][t-1]);if(on)want['o'+t]={t,g:.2*md,pan:0,r:e4>=10?cl((e4-10)/100,0,1):.05,cut:.5}}
  else if(D.on&&D.mode==='ship'&&S.shp){const t=tOf(S.shp.id);const r0=Math.max(rpm(VMX(t)),.05,rvf*.85);D.rpm=r0;if(!D.rem||inOwn())want['o'+t]={t,g:.2*md,pan:0,r:r0,cut:.5};else if(out){const p=HOOK.spAt(S.shp.x,S.shp.y-2,50);if(p&&p.g>.02)want['o'+t]={t,g:Math.min(.9,1.15*p.g),pan:p.pan,r:r0,cut:.6+.4*p.g}}}/* รอบ 198: แขกขับเรือ เจ้าของอยู่นอกเรือ ได้ยินเรือจากตำแหน่งเรือจริง */
  else if(S.boat&&S.fl&&I[S.boat]){const t=tOf(S.boat),VM=VMX(t);let r;
   if(D.on)r=rpm(VM);
   else r=now-mvT<450?.55:.12;
   want['o'+t]={t,g:.46*md,pan:0,r:Math.max(r,rvf*.8),cut:1}}
  else if(E.on&&S.shp&&I[S.shp.id]){const t=tOf(S.shp.id),r=.05+.75*rvf;D.rpm=r;
   if(/^bd_sh/.test(zid))want['o'+t]={t,g:.2*md,pan:0,r,cut:.5};
   else if(out){const p=HOOK.spAt(S.shp.x,S.shp.y-2,50);if(p&&p.g>.02)want['o'+t]={t,g:Math.min(.9,1.15*p.g),pan:p.pan,r,cut:.6+.4*p.g}}}
  if(out){const L=[],fr=window.__FREV;
   W.forEach(w=>{if(!w.shf||w.z!==zid)return;const t=tierUid(w.shf),q=RT[w.shf],live=q&&now-q.at<9000&&q.sb&&String(q.sb[3])===zid?q.sb:null;
    const e4=live?+live[4]||0:(w.eng||0),on=e4>0,tx=live&&Number.isFinite(+live[1])?+live[1]:w.x,ty=live&&Number.isFinite(+live[2])?+live[2]:w.y,pe=PE[w.shf];PE[w.shf]={on,t:now};
    if(pe&&pe.on!==on&&now-pe.t<9000)oAt(on?NM[3+t]:'r_engoff_1',tx,ty-2,50,.9,on?1:[1.1,1,.95,.85][t-1]);if(!on)return;
    let m=SM[w.shf];if(!m||Math.hypot(tx-m.x,ty-m.y)>80)m=SM[w.shf]={x:tx,y:ty,d:Math.hypot(tx-S.x,ty-S.y),vr:0,sp:0,rp:.05};m.seen=now;
    const ox=m.x,oy=m.y,a=Math.min(1,dt*(live?2.5:.9));m.x+=(tx-m.x)*a;m.y+=(ty-m.y)*a;m.sp=m.sp*.9+.1*Math.hypot(m.x-ox,m.y-oy)/Math.max(dt,.02);
    const dd=Math.hypot(m.x-S.x,m.y-S.y);m.vr=m.vr*.85+.15*(dd-m.d)/Math.max(dt,.02);m.d=dd;
    const p=HOOK.spAt(Math.round(m.x),Math.round(m.y)-2,50);if(!p||!(p.g>.02))return;const rv=fr&&fr[0]===w.shf&&now-fr[1]<1800?1-(now-fr[1])/1800:0,u=cl(m.sp/VMX(t),0,1);
    /* รอบเครื่องจริงของเรือลำนั้น (เจ้าของส่งมาสดๆ) ถ้ายังไม่ได้ข้อมูลสดใช้ความเร็วที่เห็นแทน */
    const rr=e4>=10?cl((e4-10)/100,0,1):Math.max(.05+.75*rv,u>.03?.15+.85*u:0);m.rp=(m.rp||.05)+(rr-(m.rp||.05))*Math.min(1,dt*4);
    L.push({k:'w'+w.shf+'_'+t,t,g:Math.min(.9,1.15*p.g),pan:p.pan,r:m.rp,cut:.6+.4*p.g,dop:cl(1/(1+m.vr/40),.8,1.25)})});
   Object.keys(SM).forEach(k=>{if(now-SM[k].seen>15000)delete SM[k]});
   try{const me=(()=>{try{const m=HOOK.vc().MP;return m.auth&&m.auth.currentUser?m.auth.currentUser.uid:''}catch(e){return ''}})();
    (HOOK.liveAll()||[]).forEach(v=>{const sb=sbOf(v&&v.sb);if(!sb||String(sb[3]).slice(0,2)!=='F:'||String(sb[3]).slice(2)!==zid.slice(0,18)&&String(sb[3]).slice(2)!==zid)return;const id=String(v.id).split('~')[0];if(!id||id===me||v.npc)return;
     const t=cl(+sb[0]||1,1,4),x=Number.isFinite(v.x)?v.x:+sb[1],y=Number.isFinite(v.y)?v.y:+sb[2];if(!Number.isFinite(x)||!Number.isFinite(y))return;
     let f=FLY[id];if(!f)f=FLY[id]={x,y,d:Math.hypot(x-S.x,y-S.y),vr:0};const a=Math.min(1,dt*5);f.x+=(x-f.x)*a;f.y+=(y-f.y)*a;f.seen=now;
     const d=Math.hypot(f.x-S.x,f.y-S.y),vr=(d-f.d)/Math.max(dt,.02);f.d=d;f.vr=f.vr*.85+vr*.15;
     const p=HOOK.spAt(Math.round(f.x),Math.round(f.y),50);if(!p||!(p.g>.02))return;const u=cl((+sb[5]||0)/10/VMX(t),0,1),b=band(u),lo=(b-1)*.2,hi=b*.2,r=u<.02?.1:.12+.88*Math.min(1,(u-lo)/(hi-lo));
     L.push({k:'f'+id+'_'+t,t,g:Math.min(.9,1.15*p.g),pan:p.pan,r,cut:.6+.4*p.g,dop:cl(1/(1+f.vr/40),.75,1.3)})})}catch(e){}
   Object.keys(FLY).forEach(k=>{if(now-FLY[k].seen>10000)delete FLY[k]});
   L.sort((a,b)=>b.g-a.g).slice(0,3).forEach(o=>{want[o.k]=o})}
  Object.keys(V).forEach(k=>{if(!want[k])vClose(k)});
  Object.keys(want).forEach(k=>{const o=want[k],v=V[k]||vOpen(k,o.t);if(!v)return;const r=cl(o.r,0,1);
   vSet(v,o.g*(.68+.5*r),(.78+.72*r)*TP[o.t-1]*(o.dop||1),(450+6800*Math.pow(r,1.3))*TC[o.t-1]*(o.cut||1)+250,o.pan)});
  window.__ENGST={n:Object.keys(V).length,k:Object.keys(want),src:Object.keys(want)[0]||''}}
 /* ----- สดทันที: เจ้าของส่งรอบเครื่องและตำแหน่งเรือขึ้นเซิร์ฟเวอร์ทันทีที่เปลี่ยน (ไม่เกินวินาทีละครั้ง) คนข้างนอกฟังบันทึกของเจ้าของเรือลำที่อยู่ใกล้โดยตรง ----- */
 let pwR=-1,pwX='',pwT2=0;setInterval(()=>{try{const E=ENG(),p=S.shp;if(!p)return;const now=Date.now(),rp=E.on?(D.rpm||.05):-1,k=p.x+','+p.y+','+p.z;
   if((Math.abs(rp-pwR)>.07||k!==pwX)&&now-pwT2>650){pwR=rp;pwX=k;pwT2=now;const M=HOOK.vc().MP;M.lastW=0}}catch(e){}},200);
 setInterval(()=>{try{const V=HOOK.vc(),M=V&&V.MP;if(!M||!M.ready||M.failed||window.__MP_OFF||!M.rt)return;const z=zoneAt(S.x,S.y),zid=z?z.id:'',need={};
   if(z&&!z.inn&&!/^(bd_|ps_)/.test(zid))W.filter(w=>w.shf&&w.z===zid&&Math.hypot(w.x-S.x,w.y-S.y)<=90).sort((a,b)=>Math.hypot(a.x-S.x,a.y-S.y)-Math.hypot(b.x-S.x,b.y-S.y)).slice(0,3).forEach(w=>{const o=(window.__SHF.list()||[]).find(a=>a.uid===w.shf);if(o&&o.c)need[w.shf]=String(o.c)});
   Object.keys(RS).forEach(u=>{if(need[u]!==RS[u].c){try{RS[u].un()}catch(e){}delete RS[u];delete RT[u]}});
   Object.keys(need).forEach(u=>{if(RS[u])return;const c=need[u];let un=null;try{un=M.rt.onValue(M.rt.ref(M.rdb,'presence/'+c+'/'+u),sn=>{const v=sn.val(),q=v&&v.sb,sb=sbOf(q);if(sb)RT[u]={sb,at:Date.now()};else delete RT[u]},()=>{delete RS[u];delete RT[u]})}catch(e){}if(un)RS[u]={c,un}})}catch(e){}},1500);
 const SN=window.__SHSND||(window.__SHSND={}),ownT=()=>tOf((S.shp&&S.shp.id)||S.boat);
 /* เรือมีแต่เสียงเครื่องเรือ: แทนเสียงเดิมทั้งหมด (ไม่มีเสียงไฟ ค่ายกลหึ่ง ลมวูบ หรือเสียงเหาะกระบี่) */
 SN.ign=()=>{o1(NM[3+ownT()],.9)};SN.off=()=>{const t=ownT();o1(t===4?'r_engoff_2':'r_engoff_1',.8,t===4?1:[1.1,1,.95,.85][t-1])};SN.land=()=>{const t=ownT();if(!ENG().on)o1(t===4?'r_engoff_2':'r_engoff_1',.7,t===4?1:[1.1,1,.95,.85][t-1])};
 SN.rev=()=>{revT=Date.now()+1800;const t=ownT();o1(t===4?'r_engrev_3':t>=3?'r_engrev_1':'r_engrev_2',.7,[1.12,1,.9,.8][t-1])};SN.start=()=>{revT=Date.now()+1800;const t=ownT();o1(t>=3?'r_engrev_1':'r_engrev_2',.6,[1.12,1,.9,.8][t-1])};
 try{const AU=window.__AUDIO;if(AU&&AU.PLA){AU.PLA.shipst=[['engst3',.6,0]];AU.PLA.shipland=[['engoff',.6,0]]}}catch(e){}
 if(typeof HOOK.flyFx==='function'){const of=HOOK.flyFx;let wb=0;HOOK.flyFx=function(on){if(on&&S.boat){wb=1;return}if(!on&&wb){wb=0;return}return of.apply(this,arguments)}}
 let errOnce=0;setInterval(()=>{try{const now=Date.now(),dt=Math.min(.25,(now-lastT)/1000);lastT=now;drive(dt,now);sound(dt,now)}catch(e){if(!errOnce){errOnce=1;bugLog('รอบที่ 32','ขับเรือหรือเสียงเครื่องผิดพลาด '+e)}}},60);
 CHK.push(()=>{const o=[];NM.forEach(n=>{if(!(window.__AUDIO&&window.__AUDIO.KN&&window.__AUDIO.KN.url[n]))o.push('เสียงเครื่องเรือ: ไม่พบเสียง '+n)});if(!window.__DRV||typeof window.__DRV.sit!=='function')o.push('ขับเรือ: ไม่พบระบบนั่งหางเสือ');return o});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-11',c:[C_SYS],h:'ขับเรือเหาะเองได้ นั่งที่หางเสือในเรือ ขับได้เลยไม่ขึ้นฟ้า มีเกียร์ และเสียงเครื่องจริงแยกตามระดับเรือ',t:'นั่งหางเสือ ลูกศรขึ้นค้างเร่งไล่เกียร์ ซ้ายขวาเลี้ยว',x:[
  'เข้าห้องบังคับเรือ สตาร์ทเครื่อง แล้วเลือกนั่งลงที่หางเสือ หรือกด D ตัวยังอยู่ในเรือ ขับเรือไปบนแผนที่ได้เลย ไม่ขึ้นฟ้า ไม่มีเสียงเหาะกระบี่ คนนอกเรือเห็นเรือเคลื่อนตามไป','อยู่ในเรือได้ยินเสียงเครื่องเบาๆ คนข้างนอกได้ยินเสียงเครื่องดัง ยิ่งเรือแล่นเร็วรอบเครื่องยิ่งสูง เรือลอยข้ามป้าย ผู้คน อาคาร เนิน และน้ำได้ ไม่ติดกลางทาง หยุดเฉพาะตอนชนเรือลำอื่นหรือสุดขอบแผนที่ มี 5 เกียร์ ความเร็วไม่มาก จอดอยู่กับที่กด Space เร่งเครื่องเล่นได้ ถึงขอบเขตแผนที่ข้ามไปเขตถัดไปเอง','นั่งที่หางเสือแล้วสตาร์ทเครื่องให้เอง ระหว่างขับกด R ฟังตำแหน่งเรือ กด M ฟังสิ่งรอบเรือ แล่นผ่านสถานที่สำคัญจะบอกว่าผ่านอะไร ตัดเมนูคันเร่งออก เหลือแค่ลูกศร',
  'นั่งหางเสือแล้ว กดลูกศรขึ้นค้างไว้ เรือค่อยๆ เร่งไล่จากเกียร์ 1 ไปเกียร์ 2 และ 3 จนถึงเกียร์ที่ใส่ไว้ ปล่อยแล้วเรือไหลช้าลงเอง ลูกศรลงเบรกและถอยหลัง ลูกศรซ้ายขวาหรือ Q E หันทีละครึ่งทิศ บอกทิศทุกครั้ง เลข 1 ถึง 5 จำกัดเกียร์ (ปกติเกียร์ขึ้นเองถึง 5) จอดอยู่กับที่กด Space ค้างเพื่อเร่งเครื่องเล่น',
  'เสียงเครื่องเรือเป็นเสียงเครื่องยนต์จริง เล่นวนต่อเนื่องไร้รอยต่อ เรือแต่ละระดับเสียงไม่เหมือนกัน ระดับต่ำเสียงเครื่องเรือเล็ก ระดับกลางเครื่องยนต์ดีเซลเล็ก (เปลี่ยนเสียงใหม่แล้ว) ระดับสูงเครื่องดีเซลหนัก ระดับสูงสุดเรือใหญ่เสียงทุ้มลึกมีเสียงหึ่งค่ายกล',
  'เสียงสตาร์ท ดับเครื่อง และเร่งเครื่องเป็นเสียงจริงแยกตามระดับเรือ เร่งเร็วรอบเครื่องสูงขึ้น เปลี่ยนเกียร์แล้วรอบตกลงเหมือนรถจริง',
  'เรือของผู้เล่นอื่นที่แล่นอยู่ได้ยินเสียงเครื่อง ดังขึ้นตอนเข้าใกล้ เสียงสูงตอนพุ่งเข้าหาและต่ำลงตอนแล่นผ่านไป']})}catch(e){}
})()}catch(e){console.error('R32',e);try{bugLog('รอบที่ 32','ขับเรือและเสียงเครื่องไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001710]

//#region [game 001810] รอบที่ 48
try{(()=>{/* ===== รอบที่ 48 ===== */
 /* เสียงไม่หายเองตอนยืนนิ่งหรือตีอสูรค้างไว้: เบราว์เซอร์และระบบเครื่อง (มือถือ บลูทูธ ตัวอ่านหน้าจอ) พักตัวเล่นเสียงของหน้าเว็บเองได้
    เดิมต้องกดปุ่มก่อนเสียงถึงกลับมา ตอนนี้ตัวเฝ้าเสียงปลุกตัวเล่นเสียงกลับมาเองทุก 1 วินาทีและทันทีที่ถูกพัก เสียงบรรยากาศ ดนตรี น้ำ ลม ค่อยๆ ดังกลับนุ่มๆ ไม่ต้องกดอะไร
    เสียงวนแบบเก่า (ตัวเล่นเสียงของหน้าเว็บ) ที่ถูกหยุดเองโดยไม่ได้สั่ง เล่นต่อให้เอง */
 const AK={n:0,live:0,last:'',t:0,err:0};window.__AKA=AK;
 const act=()=>{try{return !navigator.userActivation||navigator.userActivation.hasBeenActive}catch(e){return true}};
 const wakeAC=why=>{try{if(typeof AC==='undefined'||!AC||document.hidden||!act())return;const st=AC.state;if(st==='running'||st==='closed')return;AK.n++;AK.last=st+' '+why;AK.t=Date.now();const p=AC.resume();if(p&&p.catch)p.catch(()=>{AK.err++})}catch(e){AK.err++}};
 let hooked=null;
 const hook=()=>{try{if(typeof AC==='undefined'||!AC||hooked===AC)return;hooked=AC;AC.addEventListener('statechange',()=>{if(AC.state!=='running')setTimeout(()=>wakeAC('statechange'),60)})}catch(e){}};
 const liveFix=()=>{try{const U=window.__AUDIO;if(!U||!U.LIVE||document.hidden)return;U.LIVE.forEach(e=>{const a=e&&e.a;if(!a||a._wa||e.fade||!a.loop||!a.paused)return;try{const p=a.play();AK.live++;if(p&&p.catch)p.catch(()=>{})}catch(x){}})}catch(e){}};
 setInterval(()=>{hook();wakeAC('tick');liveFix()},1000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){hook();wakeAC('visible');liveFix()}});
 window.addEventListener('focus',()=>{hook();wakeAC('focus')});
 CHK.push(()=>{const o=[];try{if(typeof AC!=='undefined'&&AC&&!document.hidden&&act()&&AC.state!=='running'&&AC.state!=='closed'&&Date.now()-AK.t>4000)o.push('ระบบเสียง: ตัวเล่นเสียงถูกพักค้าง ('+AC.state+') ตัวเฝ้าเสียงปลุกไม่ขึ้น')}catch(e){}
  try{const R=window.__ANNRE;if(!R)o.push('ประกาศรีเซ็ตเกม: ตัวอ่านประกาศไม่พร้อม');else['ประกาศจากระบบ มีการอัปเดตเกม เกมจะรีเซ็ตเองในอีก 60 วินาที','ประกาศจากผู้ดูแลเกม มีการอัปเดตเกม','เกมจะรีเซ็ตในอีก 10 วินาที','กำลังบันทึกและรีเซ็ตเกม'].forEach(t=>{if(!R.test(t))o.push('ประกาศรีเซ็ตเกม: ข้อความ "'+t.slice(0,30)+'" ไม่ถูกอ่านทันที')});if(R&&R.test('ประกาศจากระบบ'))o.push('ประกาศรีเซ็ตเกม: จับข้อความกว้างเกินไป')}catch(e){o.push('ประกาศรีเซ็ตเกม: ตรวจไม่ได้ '+e.message)}return o});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-11',c:[C_SYS],h:'ประกาศรีเซ็ตเกมอ่านให้ทุกคนฟังเสมอ และเสียงไม่หายเองตอนยืนนิ่ง',t:'ปิดไม่ได้ เสียงบรรยากาศกลับมาเองไม่ต้องกดปุ่ม',x:[
  'ประกาศว่าเกมจะรีเซ็ตและนับถอยหลังทุกครั้ง อ่านออกเสียงให้ทุกคนที่ออนไลน์ฟังทันทีเสมอ แม้ปิดเสียงอ่านทั้งหมดใน F6 หรือเปิดโหมดเงียบไว้ ปิดไม่ได้ ทุกคนจะได้รู้ก่อนเกมรีเซ็ต',
  'แก้เสียงค่อยๆ เบาลงแล้วหายไปเองตอนยืนนิ่งนานๆ หรือตีอสูรค้างไว้ที่ต้องกดปุ่มก่อนเสียงถึงกลับมา ตอนนี้เกมปลุกเสียงกลับมาเองทุกวินาที เสียงบรรยากาศ ดนตรี น้ำ และลม ต่อเนื่องไม่สะดุด',
  'ถ้ายังได้ยินเสียงเกมเบาลงตอนตัวอ่านหน้าจอพูดยาวๆ ให้ปิดการหรี่เสียงแอปอื่นของตัวอ่านหน้าจอ (NVDA กด NVDA+Shift+D จนเป็นไม่หรี่เสียง)']})}catch(e){}
})()}catch(e){console.error('R48',e);try{bugLog('รอบที่ 48','ระบบรอบ 48 ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001810]

//#region [game 001850] try{CHK.push(()=>{const o=[];['r_bagop_2','r_bagcl_1'].forEa






try{CHK.push(()=>{const o=[];['r_bagop_2','r_bagcl_1'].forEach(n=>{if(!(window.__AUDIO&&window.__AUDIO.KN&&window.__AUDIO.KN.url[n]))o.push('เสียงกระเป๋า: ไม่พบเสียง '+n)});if(!window.__XFG)o.push('ส่งของ: ปุ่ม Space ในกระเป๋าไม่พร้อม');return o});
 NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-11',c:[C_SYS],h:'ส่งของให้ผู้เล่นอื่นจากในกระเป๋า แก้บั๊กส่งของและเก็บของที่คนอื่นทิ้งไม่ได้ แขกบนเรือได้ยินเสียงเครื่องและขับเรือได้',t:'เปิดกระเป๋า กด Space ที่ของ',x:[
  'แก้บั๊ก: ตั้งแต่มีระบบทีม ส่งของให้คนอื่นไม่ได้ และเก็บของที่คนอื่นทิ้งไม่ได้ เพราะคำสั่งของระบบทีมใช้รหัสซ้ำกับระบบส่งของ ตอนนี้แยกรหัสแล้ว ใช้ได้ทั้งคู่',
  'ส่งของแบบใหม่: เปิดกระเป๋า เลื่อนไปที่ของ กด Space ใส่จำนวน ของเข้ากระเป๋าผู้รับเลย ผู้รับไม่ต้องกดรับ ต้องยืนห่างกันไม่เกิน 5 ก้าว ถ้ามีหลายคนอยู่ใกล้จะให้เลือกผู้รับ Shift Enter แบบเดิมยังใช้ได้',
  'ของที่ทิ้งไว้ ผู้เล่นอื่นเดินมายืนตรงจุดนั้นแล้วกด Enter เก็บได้ ขณะที่เจ้าของของยังออนไลน์อยู่',
  'แขกบนเรือเหาะได้ยินเสียงเครื่องยนต์เหมือนเจ้าของ ทั้งสตาร์ท เร่ง และดับ เจ้าของเรือตั้งได้ในเมนู T ว่าจะอนุญาตให้แขกขับเรือหรือไม่ แขกที่ได้รับอนุญาตกด D นั่งหางเสือขับได้เหมือนเจ้าของ',
  'ขับเรือ: นั่งหางเสือแล้วกดเลข 6 เลือกสถานที่หรือผู้เล่นในแผนที่นี้ เรือหันหัวและแล่นไปหาเองจนถึง กดลูกศรเพื่อยกเลิก กดเลข 7 เช็คผู้เล่นที่อยู่นอกเรือ พร้อมทิศและระยะ กด R เช็คพิกัดเรือเหมือนเดิม',
  'ชื่อของในร้านค้า กระเป๋า และเมนูต่างๆ อ่านออกเสียงเสมอ ไม่ถูกปิดตามหมวดใน F6 แล้ว (เดิมของที่ชื่อมีคำว่าฟื้นเลือดถูกปิดเสียงไปด้วย)',
  'เสียงเปิดกระเป๋าเหลือเสียงรูดซิปอย่างเดียว เอาปุ่ม F7 ออกแล้ว คุยด้วยเสียงใช้ปุ่มเดิม']})}catch(e){}

//#endregion [game 001850]

//#region [game 002160] รอบ 162 (22 พ.ย. 2569 ค่ำ): เสียงร้องตอนตายดังและยาว / พลังรวมขึ้นตามชุด (ผู้บงการสั…

/* ===== รอบ 162 (22 พ.ย. 2569 ค่ำ): เสียงร้องตอนตายดังและยาว / พลังรวมขึ้นตามชุด (ผู้บงการสั่ง) =====
   แก้ที่ต้นฉบับ: SEQ.die SEQ.fdie (เสียงตัวเอง) PLA.die PLA.fdie PLR PLW (เสียงที่คนอื่นได้ยิน) / ระบบต่อสู้ผู้เล่นรอบ 161 (cryAt) / POW123 (ส่วนของป้องกันเทียบป้องกันอ้างอิงของขั้น)
   บล็อกนี้: ตัวตรวจ CHK ตัวตรวจตอนเริ่ม __R5DGH ตัวซ่อม __R5FXH คู่มือ U ข่าว F5 */
try{(()=>{
 const bad162=()=>{const o=[];
  try{const AU=window.__AUDIO,SQ=AU&&AU.SEQ,PA=AU&&AU.PLA,PR=AU&&AU.PLR;
   ['die','fdie'].forEach(k=>{const a=SQ&&SQ[k],b=PA&&PA[k];if(!Array.isArray(a)||a.length<5)o.push('รอบ 162: ชุดเสียงตาย '+k+' ของตัวเองหายหรือสั้นลง');if(!Array.isArray(b)||b.length<5)o.push('รอบ 162: ชุดเสียงตาย '+k+' ที่คนอื่นได้ยินหายหรือสั้นลง');
    [a,b].forEach(L=>{if(Array.isArray(L))L.forEach(x=>{if(!x||!(x[1]>0&&x[1]<=1.2)||!(x[2]>=0&&x[2]<4))o.push('รอบ 162: ค่าเสียงตาย '+k+' ผิด')})});if(PR&&PR[k]!==78)o.push('รอบ 162: ระยะได้ยินเสียงตาย '+k+' ไม่ใช่ 78 ก้าว')});
   const K=AU&&AU.KN;if(K&&K.url)['r_hum_die_1','r_hum_die_2','r_hum_die_3','r_fdie_1','r_fhurt_1','r_thud_b_1','r_thud_b_2'].forEach(n=>{if(!K.url[n])o.push('รอบ 162: ไม่พบไฟล์เสียง '+n)})}catch(e){o.push('รอบ 162 ตัวตรวจเสียงพัง '+e.message)}
  try{const D=DREF162;if(D.err>3)o.push('รอบ 162: ตัวคิดป้องกันอ้างอิงผิดพลาด '+D.err+' ครั้ง');const st=Math.max(0,Math.min(R.length-1,S.step|0)),r=pw162Ref(st);
   if(!(r>0))o.push('รอบ 162: ไม่มีป้องกันอ้างอิงของขั้น '+st);
   for(let i=1;i<D.a.length;i++)if(!(D.a[i]>=D.a[i-1])){o.push('รอบ 162: ป้องกันอ้างอิงลดลงตามขั้น');break}
   const h=R[st][1],aa=R[st][0],q=R[st][2],p0=POW123(aa,0,h,q,st),p1=POW123(aa,r,h,q,st),p2=POW123(aa,r*2,h,q,st),p3=POW123(aa,r*3.5,h,q,st),old=d=>Math.round(aa+d*2+(h/10)*(1+d/(100+d))+q/20);
   if(![p0,p1,p2,p3].every(Number.isFinite))o.push('รอบ 162: พลังรวมเป็นค่าที่ไม่ใช่ตัวเลข');
   else{if(!(p0<=p1&&p1<p2&&p2<p3))o.push('รอบ 162: พลังรวมไม่ขึ้นตามป้องกัน');if(p1<old(r)||Math.abs(p1-old(r))>old(r)*.02)o.push('รอบ 162: ชุดดีที่สุดของขั้นพลังรวมไม่เท่าเดิม');[0,r,r*2,r*3.5].forEach(d=>{if(POW123(aa,d,h,q,st)<old(d))o.push('รอบ 162: พลังรวมต่ำกว่าสูตรเดิม')});
}
   {const s4=Math.min(40,R.length-1),r4=pw162Ref(s4),R4=R[s4],q4=d=>POW123(R4[0],d,R4[1],R4[2],s4);if(!(r4>0&&q4(r4*3.5)>=q4(r4)*1.15))o.push('รอบ 162: ชุดตำนานพลังรวมขึ้นไม่ชัด (ขั้น 40)')}/* รอบ 167: ส่วนเกินอ้างอิงเป็นรากที่สอง เกณฑ์ 1.15 เท่า (วัดได้ราว 1.2) */
   if(window.__MYPW&&Math.abs(window.__MYPW()-POW123(atk(),defn(),mhp(),mqi()))>1)o.push('รอบ 162: พลังรวมในปุ่ม L C กับที่ส่งให้ผู้อื่นไม่ตรงกัน')}catch(e){o.push('รอบ 162 ตัวตรวจพลังรวมพัง '+e.message)}
  return o};
 CHK.push(()=>{try{return bad162()}catch(e){return['รอบ 162 ตัวตรวจพัง '+e.message]}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{bad162().forEach(m=>is.push(m))}catch(e){is.push('รอบ 162 ตัวตรวจตอนเริ่มพัง '+e.message)}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{const D=DREF162;if(D.err>3||D.a.some(v=>!Number.isFinite(v))){D.a=[];D.len=-1;D.chk=0;D.err=0;fx.push(['pw162','ตารางป้องกันอ้างอิงเสีย คิดใหม่แล้ว'])}});
 const GL=()=>[{t:'ของใหม่วันที่ 22 พฤศจิกายน ตอนค่ำ รอบ 162'},
  {t:'เสียงร้องตอนตายดังสุดและยาวราว 4 วินาที ร้องเจ็บปวดซ้อนกัน ร้องต่ออีกสองครั้งเสียงค่อยจางลง แล้วร่างล้มกระแทกพื้นหนัก จบแล้วจึงมีเสียงบอกว่าตาย ตัวละครเพศหญิงใช้เสียงร้องผู้หญิง'},
  {t:'คนรอบตัวได้ยินเสียงร้องตายของผู้เล่นอื่นไกลถึง 78 ก้าว ดังกว่าเสียงอื่นทั้งหมดตอนเสียงแน่น และคนที่สู้กับเขาได้ยินเสมอ แม้เขาถูกส่งกลับลานเกิดทันทีจนระบบเสียงผู้เล่นอื่นตามไม่ทัน'},
  {t:'พลังรวมขึ้นตามชุดแล้ว เดิมป้องกันเกินหลักพัน ส่วนของเลือดนับเต็มเกือบ 2 เท่าแล้ว ใส่ชุดดีขึ้นพลังรวมแทบไม่ขยับ ตอนนี้เทียบกับป้องกันอ้างอิงของขั้น คือเกราะและเครื่องประดับดีที่สุดที่หาได้ในขั้นนั้นแบบยังไม่หลอม ไม่นับของร้านหยก'},
  {t:'ใส่ชุดดีที่สุดของขั้นแบบยังไม่หลอม พลังรวมเท่าเดิม / ป้องกันมากกว่านั้นจากการหลอม หรือชุดร้านหยกสวรรค์และตำนาน พลังรวมขึ้นตามป้องกัน (รอบ 167: ส่วนที่เกินอ้างอิงขึ้นแบบรากที่สอง ป้องกัน 4 เท่าของอ้างอิง เลือดนับ 3 เท่า 16 เท่านับ 5 เท่า ไม่พองเกินจริง) / ไม่มีใครพลังรวมต่ำกว่าสูตรเดิม'},
  {t:'กด C ฟังพลังรวม ป้องกันรวม และป้องกันอ้างอิงของขั้นเจ้า พลังรวมที่ผู้อื่นเห็น อันดับ F6 และการสู้ผู้เล่นใช้สูตรเดียวกัน พลังรวมสูงกว่าได้เปรียบในการสู้ผู้เล่นตามกฎเดิม'}];
 try{GUIDE.r162=GL}catch(e){}try{(window.__GOPEN=window.__GOPEN||{}).r162=()=>{try{menu('คู่มือรอบ 162 เสียงร้องตอนตาย และพลังรวมขึ้นตามชุด',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}}}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-22',c:[C_SYS],gd:'r162',h:'เสียงร้องตอนตายดังและยาว คนที่สู้ด้วยได้ยินเสมอ และพลังรวมขึ้นตามชุดและค่าป้องกัน รอบ 162',b:GL().map(x=>x.t)})}catch(e){}
})()}catch(e){console.error('R162',e);try{bugLog('รอบ 162','ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002160]

//#region [game 002260] รอบ 174 (23 พ.ย. 2569 ผู้บงการสั่ง): ข้อความเสียง อัดเสียงส่งในแชทโลก แชทแผนที่ และข…
/* ===== รอบ 174 (23 พ.ย. 2569 ผู้บงการสั่ง): ข้อความเสียง อัดเสียงส่งในแชทโลก แชทแผนที่ และข้อความส่วนตัว คนรับกดฟังได้ว่าใครส่ง =====
   ปุ่ม ; เปิดเมนูข้อความเสียง (รอบ 176 ย้ายจาก Shift ` ตามที่ผู้บงการสั่ง เสียงคุยสดย้ายไป Shift ;) / โทรศัพท์ ปุ่มข้อความเสียงในเมนูหลัก และแผงปุ่ม
   ที่เก็บเสียง vmsg/{uid}/v0..v4 วนทับ 5 ช่อง {n ชื่อ, d ความยาวมิลลิวินาที, mt ชนิดไฟล์, a เสียงฐาน 64, to ผู้รับ * หรือ uid, id รหัสข้อความ, t เวลาเซิร์ฟเวอร์}
   แจ้งในแชทเป็นข้อความธรรมดา "ส่งข้อความเสียง N วินาที" ต่อท้ายด้วยอักษรล่องหน ⁣V ช่อง.รหัส เกมรุ่นใหม่แปลงเป็น "กด ; ฟัง" และเก็บเข้ารายการ
   คนรับโหลดเสียงเฉพาะตอนกดฟัง / ปิดรับเสียงรายคนได้ (Delete ที่รายการ) ปิดรับทั้งหมดได้ / ส่งได้ทุก 8 วินาที ยาวสุด 15 วินาที
   ค่าในเซฟ S.vmSlot (ช่องถัดไป 0 ถึง 4) S.vmMute (uid ที่ปิดรับ) S.vmOff (1 = ปิดรับทั้งหมด) S.vmAuto (0 = ไม่เล่นเอง, ไม่มีค่าหรือ 1 = เล่นทันที) เซฟเก่าไม่มี ใช้ค่าเริ่มต้น
   รอบ 175 (23 พ.ย. 2569 ผู้บงการสั่ง): ข้อความเสียงที่เพิ่งส่งมา ดังให้ฟังทันทีทุกช่อง (โลก แผนที่ ส่วนตัว) ไม่ต้องกดฟัง เล่นทีละข้อความต่อคิว ไม่ดังทับกัน
   ปิดการเล่นทันทีได้ในเมนู ; แล้วกดฟังเองจากรายการ / ระหว่างเสียงดังอยู่ กด ; หยุดเสียงและข้ามคิว / ข้อความเก่า (ส่งมาตอนไม่อยู่) ไม่เล่นเอง / ระหว่างอัดเสียงรอจนอัดเสร็จ */
try{(()=>{
 const VM={rec:null,stream:null,chunks:[],t0:0,tm:0,ch:'',to:'',toN:'',blob:null,mt:'',d:0,list:[],sent:0,got:0,played:0,err:0,last:'',busy:0,perm:0,lastSend:0,audio:null,noMic:0,q:[],qOn:0,qAt:0,qTm:0,auto:0,fetching:0,adone:null,permSaid:0};window.__VM174=VM;
 const MAXMS=15000,GAP=8000,MAXA=100000,SLOTS=5,MARK='⁣V',RX=/⁣V(v[0-4])\.([0-9a-z]{4,12})$/;
 const F=v=>Math.round(+v||0).toLocaleString('en-US');
 const er=(w,e)=>{VM.err++;VM.last=w+': '+String(e&&(e.code||e.message)||e).slice(0,80);try{bugLog('ข้อความเสียง',VM.last)}catch(x){}};
 const isPerm=e=>/permission/i.test(String(e&&(e.code||e.message)||e));
 const api=()=>{try{const vc=HOOK.vc&&HOOK.vc(),M=vc&&vc.MP;return M&&M.ready&&M.rt&&M.rdb&&M.auth&&M.auth.currentUser?{M,vc}:null}catch(e){return null}};
 const mute=()=>{if(!Array.isArray(S.vmMute))S.vmMute=[];return S.vmMute};
 const sup=()=>!!(window.MediaRecorder&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
 const pickMt=()=>{try{for(const m of ['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'])if(MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(m))return m}catch(e){}return ''};
 const chN=c=>c==='w'?'แชทโลก':c==='m'?'แชทแผนที่':'ข้อความส่วนตัว';
 const autoOn=()=>S.vmAuto!==0;
 const vcOff=()=>{try{return typeof A.voiceIsOff==='function'&&A.voiceIsOff()}catch(e){return false}};
 const FRESH=typeof CHAT_FRESH==='number'?CHAT_FRESH:15000,QMAX=6;
 const sNow=()=>{try{return HOOK.srvNow?HOOK.srvNow():Date.now()}catch(e){return Date.now()}};
 const myUid=()=>{try{const A0=api();return A0?A0.M.auth.currentUser.uid:''}catch(e){return ''}};
 const secT=ms=>Math.max(1,Math.round((+ms||0)/1000))+' วินาที';
 /* ---------- รับ: แปลงข้อความแชทที่มีเครื่องหมายข้อความเสียง ---------- */
 window.__VMIN=(kind,uid,name,txt,sentT)=>{try{if(txt==null)return txt;const t=String(txt),m=RX.exec(t);if(!m)return t;const body=t.slice(0,m.index).trim()||'ส่งข้อความเสียง';
   if(typeof uid!=='string'||!/^[A-Za-z0-9_-]{1,40}$/.test(uid))return body;const ch=kind==='w'?'w':kind==='m'?'m':'p';
   if(mute().includes(uid))return body+' (เจ้าปิดรับเสียงจากคนนี้ไว้)';
   const key=uid+'|'+m[1]+'|'+m[2];let q=0;if(!VM.list.some(x=>x.key===key)){const dm=/(\d+)\s*วินาที/.exec(body),it={key,uid,slot:m[1],id:m[2],n:String(name||'ผู้ฝึกตน').slice(0,20),ch,d:dm?+dm[1]*1000:0,at:Date.now()};VM.list.push(it);if(VM.list.length>50)VM.list.splice(0,VM.list.length-50);VM.got++;
    if(autoOn()&&S.vmOff!==1&&Number.isFinite(sentT)&&sNow()-sentT<=FRESH&&uid!==myUid())q=enq(it)}
   return body+(S.vmOff===1?' (ปิดรับข้อความเสียงอยู่)':q?' เล่นให้ฟังทันที':' กด ; ฟัง')}catch(e){er('รับข้อความเสียง',e);return txt}};
 /* ---------- อัด ---------- */
 const stopTracks=()=>{try{if(VM.stream)VM.stream.getTracks().forEach(t=>t.stop())}catch(e){}VM.stream=null};
 const recStart=async(ch,to,toN)=>{try{if(VM.rec)return;if(!sup())return say('เบราว์เซอร์นี้อัดเสียงไม่ได้ ลองใช้ Chrome หรือ Safari รุ่นใหม่',1);
   const left=GAP-(Date.now()-VM.lastSend);if(left>0)return say('ส่งข้อความเสียงได้อีกครั้งในอีก '+Math.ceil(left/1000)+' วินาที',1);
   if(!api())return say('ข้อความเสียงใช้ได้เฉพาะตอนออนไลน์',1);
   if(VM.audio)stopAudio();/* รอบ 175: หยุดเสียงที่ดังอยู่ก่อนอัด ไมค์จะได้ไม่อัดเสียงคนอื่นติดไป ข้อความที่รอเล่นต่อหลังอัดเสร็จ */
   let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch(e){VM.noMic++;return say('เปิดไมโครโฟนไม่ได้ '+((e&&e.name==='NotAllowedError')?'เบราว์เซอร์ไม่อนุญาตให้ใช้ไมโครโฟน กดอนุญาตที่แถบที่อยู่เว็บ แล้วลองใหม่':'ไม่พบไมโครโฟน'),1)}
   const mt=pickMt();let r;try{r=new MediaRecorder(st,mt?{mimeType:mt,audioBitsPerSecond:24000}:{audioBitsPerSecond:24000})}catch(e){try{r=new MediaRecorder(st)}catch(e2){st.getTracks().forEach(t=>t.stop());er('สร้างตัวอัด',e2);return say('อัดเสียงไม่ได้ในเครื่องนี้',1)}}
   VM.stream=st;VM.rec=r;VM.chunks=[];VM.ch=ch;VM.to=to||'*';VM.toN=toN||'';VM.t0=Date.now();VM.blob=null;
   r.ondataavailable=ev=>{try{if(ev.data&&ev.data.size)VM.chunks.push(ev.data)}catch(e){}};
   r.onstop=()=>{try{const d=Math.min(MAXMS,Date.now()-VM.t0);stopTracks();VM.mt=String(r.mimeType||mt||'audio/webm').split(';')[0].slice(0,40);VM.blob=new Blob(VM.chunks,{type:VM.mt});VM.d=d;VM.rec=null;clearTimeout(VM.tm);
     if(!(VM.blob.size>0)||d<500){VM.blob=null;return say('ไม่ได้ยินเสียง หรือสั้นเกินไป ไม่ได้ส่ง',1)}afterRec()}catch(e){VM.rec=null;stopTracks();er('หยุดอัด',e)}};
   r.start(250);try{sfx('toggle')}catch(e){}
   say('เริ่มอัด'+chN(ch)+(toN?' ถึง '+toN:'')+' พูดได้เลย ยาวสุด 15 วินาที กด ; อีกครั้งเพื่อหยุด',1);
   VM.tm=setTimeout(()=>{try{if(VM.rec&&VM.rec.state==='recording'){say('ครบ 15 วินาที หยุดอัดแล้ว',1);VM.rec.stop()}}catch(e){}},MAXMS)}catch(e){VM.rec=null;stopTracks();er('เริ่มอัด',e);say('อัดเสียงไม่สำเร็จ ลองใหม่',1)}};
 const recStop=()=>{try{if(VM.rec&&VM.rec.state==='recording'){try{sfx('toggle')}catch(e){}VM.rec.stop()}}catch(e){VM.rec=null;stopTracks();er('หยุดอัด',e)}};
 /* เล่นเสียงได้ทีละเสียงเท่านั้น เสียงใหม่หยุดเสียงเก่าก่อน และแจ้งคนรอว่าเสียงเก่าจบแล้ว (คิวเล่นทันทีจะได้ไม่ค้าง) */
 const stopAudio=()=>{const a=VM.audio,f=VM.adone;VM.audio=null;VM.adone=null;try{if(a)a.pause()}catch(e){}if(f)try{f()}catch(e){}};
 const playBlob=(b,done)=>{let st=0,end=0,u='';const fin=()=>{if(end)return;end=1;clearTimeout(st);try{if(u)URL.revokeObjectURL(u)}catch(e){}if(VM.adone===fin){VM.audio=null;VM.adone=null}if(done)try{done()}catch(e){}};
  try{stopAudio();u=URL.createObjectURL(b);const a=new Audio(u);VM.audio=a;VM.adone=fin;st=setTimeout(()=>{try{a.pause()}catch(e){}fin()},MAXMS+8000);
   a.onended=fin;a.onerror=()=>{say('เล่นเสียงนี้ไม่ได้ในเครื่องนี้',1);fin()};const p=a.play();if(p&&p.catch)p.catch(()=>{say('เล่นเสียงไม่ได้ กด ; แล้วเลือกฟังจากรายการ',1);fin()})}catch(e){er('เล่นเสียง',e);fin()}};
 /* ---------- เล่นทันทีเมื่อมีคนส่ง (รอบ 175) ---------- */
 const enq=it=>{try{VM.q.push({x:it,at:Date.now()});if(VM.q.length>QMAX)VM.q.splice(0,VM.q.length-QMAX);clearTimeout(VM.qTm);VM.qTm=setTimeout(drain,VM.qOn?600:1500);return 1}catch(e){er('คิวเสียง',e);return 0}};/* รอ 1.5 วินาที ให้เสียงแจ้งแชทและเครื่องอ่านบอกชื่อคนส่งก่อน */
 const drain=()=>{try{clearTimeout(VM.qTm);if(VM.qOn||!VM.q.length)return;if(!autoOn()||S.vmOff===1){VM.q.length=0;return}
   if(VM.rec||VM.fetching||(VM.audio&&!VM.audio.paused)){VM.qTm=setTimeout(drain,1000);return}/* กำลังอัด กำลังโหลด หรือมีเสียงอื่นดังอยู่ รอก่อน ไม่ดังทับ */
   const it=VM.q.shift();if(!it||!it.x||Date.now()-it.at>60000||mute().includes(it.x.uid)){VM.qTm=setTimeout(drain,50);return}
   VM.qOn=1;VM.qAt=Date.now();VM.auto++;play(it.x,1).then(()=>{VM.qOn=0;clearTimeout(VM.qTm);VM.qTm=setTimeout(drain,500)})}catch(e){VM.qOn=0;er('เล่นทันที',e)}};
 const afterRec=()=>{menu('อัดเสร็จ '+secT(VM.d)+' ส่ง'+chN(VM.ch)+(VM.toN?' ถึง '+VM.toN:''),[{t:'ส่งเลย',a:'s'},{t:'ฟังก่อนส่ง',a:'p'},{t:'อัดใหม่',a:'r'},{t:'ยกเลิก ไม่ส่ง',a:'c'}],
   {ent:x=>{if(x.a==='p'){if(VM.blob)playBlob(VM.blob);return}mode='play';mn=null;if(x.a==='s')return sendNow();if(x.a==='r'){const c=VM.ch,t=VM.to,n=VM.toN;VM.blob=null;return recStart(c,t==='*'?'':t,n)}VM.blob=null;say('ยกเลิก ไม่ได้ส่ง',1)},back:()=>{mode='play';mn=null;VM.blob=null;say('ยกเลิก ไม่ได้ส่ง',1)}})};
 const b64=b=>new Promise((res,rej)=>{try{const r=new FileReader();r.onload=()=>{const s=String(r.result||''),i=s.indexOf(',');res(i>=0?s.slice(i+1):'')};r.onerror=()=>rej(r.error);r.readAsDataURL(b)}catch(e){rej(e)}});
 /* ---------- ส่ง ---------- */
 const sendNow=async()=>{if(VM.busy)return say('กำลังส่งข้อความเสียงก่อนหน้าอยู่',1);const b=VM.blob;if(!b)return say('ไม่มีเสียงที่อัดไว้',1);const A0=api();if(!A0)return say('ข้อความเสียงใช้ได้เฉพาะตอนออนไลน์',1);
  VM.busy=1;VM.busyT=Date.now();try{const a=await b64(b);if(!a)throw new Error('ว่าง');if(a.length>MAXA){VM.blob=null;return say('เสียงยาวเกินไปสำหรับเครื่องนี้ ลองพูดสั้นลง',1)}
   const {M,vc}=A0,rd=M.rt,u=M.auth.currentUser.uid,sl=Math.max(0,Math.min(SLOTS-1,S.vmSlot|0)),slot='v'+sl,id=Date.now().toString(36),nm=String(S.pname||'ผู้ฝึกตน').slice(0,20);
   await rd.set(rd.ref(M.rdb,'vmsg/'+u+'/'+slot),{n:nm,d:Math.round(VM.d),mt:VM.mt,a,to:VM.to||'*',id,t:rd.serverTimestamp()});
   S.vmSlot=(sl+1)%SLOTS;try{save()}catch(e){}
   const m='ส่งข้อความเสียง '+secT(VM.d)+MARK+slot+'.'+id,tt=String((window.__CS100&&window.__CS100.tt&&window.__CS100.tt())||(S.title?'ฉายา'+S.title:'')).slice(0,90);
   if(VM.ch==='w'){const rf=rd.ref(M.rdb,'worldchat/'+u);await rd.set(rf,{n:nm,tt,m,t:rd.serverTimestamp()});rd.onDisconnect(rf).remove().catch(()=>{})}
   else if(VM.ch==='m'){const z=zoneAt(S.x,S.y),zk=String(z?z.id:'').replace(/[.#$\[\]\/]/g,'_').slice(0,40);if(!zk)throw new Error('นอกแผนที่');await rd.set(rd.ref(M.rdb,'mapchat/'+zk+'/'+u),{n:nm,tt,m,t:rd.serverTimestamp()})}
   else{if(!VM.to||VM.to==='*')throw new Error('ไม่มีผู้รับ');await rd.set(rd.ref(M.rdb,'pm/'+VM.to+'/'+u),{n:nm,m,t:rd.serverTimestamp()})}
   VM.lastSend=Date.now();VM.sent++;const line='['+(VM.ch==='w'?'โลก':VM.ch==='m'?'แผนที่':'ส่วนตัว')+'] คุณ: ส่งข้อความเสียง '+secT(VM.d)+(VM.toN?' ถึง '+VM.toN:'');const ci=VM.ch==='w'?1:VM.ch==='m'?2:4;
   try{if(Array.isArray(S.chat[ci]))S.chat[ci].push(line);S.chat[0].push(line)}catch(e){}try{chSend(ci)}catch(e){}VM.blob=null;say('ส่งข้อความเสียงแล้ว '+chN(VM.ch)+(VM.toN?' ถึง '+VM.toN:''),1)}
  catch(e){if(isPerm(e)){VM.perm=Date.now();say(isGM()?'[ผู้พัฒนา] ฐานข้อมูลยังไม่รับข้อความเสียง ต้องวางกฎฐานข้อมูลรอบ 174 (ส่วน vmsg) ก่อน':'ระบบข้อความเสียงยังไม่เปิด รอผู้พัฒนาเปิดระบบ',1)}else{er('ส่งข้อความเสียง',e);say('ส่งข้อความเสียงไม่สำเร็จ ลองใหม่',1)}}
  finally{VM.busy=0}};
 /* ---------- ฟัง ---------- */
 /* play คืนค่าเมื่อเสียงจบหรือเล่นไม่ได้ auto=1 คือเล่นเองจากคิว (ไม่พูดซ้ำว่ากำลังเปิด เพราะแชทบอกชื่อคนส่งแล้ว) */
 const play=(x,auto)=>new Promise(res=>{let ok=0;const done=()=>{if(!ok){ok=1;res()}};(async()=>{try{
   if(S.vmOff===1){if(!auto)say('ปิดรับข้อความเสียงอยู่ เปิดได้ในเมนูนี้',1);return done()}const A0=api();if(!A0){if(!auto)say('ฟังข้อความเสียงได้เฉพาะตอนออนไลน์',1);return done()}
   if(mute().includes(x.uid)){if(!auto)say('เจ้าปิดรับเสียงจาก '+x.n+' ไว้ กด Delete ที่รายการเพื่อเปิด',1);return done()}
   if(!auto)say('กำลังเปิดข้อความเสียงจาก '+x.n,1);const {M}=A0;let v=null;VM.fetching=1;try{v=(await M.rt.get(M.rt.ref(M.rdb,'vmsg/'+x.uid+'/'+x.slot))).val()}finally{VM.fetching=0}
   if(!v||v.id!==x.id||typeof v.a!=='string'||!v.a){if(!auto)say('ข้อความเสียงนี้ถูกแทนที่ด้วยข้อความใหม่ของ '+x.n+' แล้ว',1);return done()}
   if(auto&&(!autoOn()||S.vmOff===1||mute().includes(x.uid)||VM.rec))return done();/* ระหว่างโหลด ผู้เล่นปิดการเล่นทันที ปิดรับ หรือเริ่มอัดเสียง */
   const bin=atob(v.a),buf=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);
   VM.played++;playBlob(new Blob([buf],{type:String(v.mt||'audio/webm')}),done)}
  catch(e){VM.fetching=0;if(isPerm(e)){if(!auto||Date.now()-VM.permSaid>60000){VM.permSaid=Date.now();say(isGM()?'[ผู้พัฒนา] ฐานข้อมูลยังไม่ให้อ่านข้อความเสียง ต้องวางกฎรอบ 174':'ฟังข้อความเสียงไม่ได้ ข้อความนี้อาจไม่ได้ส่งถึงเจ้า',1)}}else{er('ฟังข้อความเสียง',e);if(!auto)say('เปิดข้อความเสียงไม่สำเร็จ ลองใหม่',1)}done()}})()});
 /* ---------- เมนู ---------- */
 const nearPl=()=>{try{const A0=api();if(!A0)return[];const u=A0.M.auth.currentUser.uid;return (A0.vc.liveList()||[]).filter(v=>v&&v.id!==u&&typeof v.id==='string'&&/^[A-Za-z0-9_-]{1,40}$/.test(v.id)&&Number.isFinite(v.x)&&Math.hypot(v.x-S.x,v.y-S.y)<=60).slice(0,12).map(v=>({uid:v.id,n:String(v.n||'ผู้ฝึกตน').slice(0,20)}))}catch(e){return[]}};
 const pickTo=()=>{const seen={},L=[];VM.list.slice().reverse().forEach(x=>{if(!seen[x.uid]){seen[x.uid]=1;L.push({uid:x.uid,n:x.n,t:x.n+' (ส่งข้อความเสียงหาเจ้าล่าสุด)'})}});nearPl().forEach(p=>{if(!seen[p.uid]){seen[p.uid]=1;L.push({uid:p.uid,n:p.n,t:p.n+' (อยู่ใกล้เจ้า)'})}});
  if(!L.length)return say('ไม่มีผู้เล่นใกล้ตัวหรือคนที่เคยส่งข้อความเสียงหาเจ้า',1);menu('ส่งข้อความเสียงส่วนตัวถึงใคร',L.concat([{t:'กลับ',bk:1}]),{ent:x=>{if(x.bk)return A.vmsg();mode='play';mn=null;recStart('p',x.uid,x.n)},back:()=>A.vmsg()})};
 A.vmsg=function(){try{if(VM.rec&&VM.rec.state==='recording')return recStop();if(mode!=='play'&&mode!=='menu')return;
   if(mode==='play'&&(VM.qOn||(VM.audio&&!VM.audio.paused))){const n=VM.q.length;VM.q.length=0;stopAudio();return say('หยุดข้อความเสียงแล้ว'+(n?' ข้ามที่รออีก '+n+' ข้อความ':'')+' ฟังย้อนหลังได้ในเมนู ;',1)}/* รอบ 175: เสียงดังอยู่ กดครั้งเดียวหยุด */
   const it=[{t:'เล่นทันทีเมื่อมีคนส่งข้อความเสียง: '+(autoOn()?'เปิด':'ปิด')+' (กดเพื่อสลับ)',a:'auto'},{t:'อัดส่งแชทโลก',a:'w'},{t:'อัดส่งแชทแผนที่',a:'m'},{t:'อัดส่งข้อความส่วนตัว',a:'p'},{t:'รับข้อความเสียง: '+(S.vmOff===1?'ปิด':'เปิด')+' (กดเพื่อสลับ)',a:'off'},{t:'เสียงคุยสดกับคนใกล้ตัว (Shift ;): '+(vcOff()?'ปิดทั้งหมดอยู่ กดเพื่อเปิด':'เปิด กดเพื่อปิดทั้งหมด ไมค์ปิดสนิทและไม่ได้ยินใคร'),a:'vc'}];
   const L=VM.list.slice().reverse().slice(0,30).map(x=>({t:x.n+' '+chN(x.ch)+(x.d?' '+secT(x.d):'')+' เมื่อ '+agoTxt(Date.now()-x.at)+(mute().includes(x.uid)?' ปิดรับคนนี้อยู่':''),x}));
   menu('ข้อความเสียง '+(L.length?'มี '+L.length+' ข้อความ เลือกเพื่อฟัง กด Delete ปิดหรือเปิดรับเสียงจากคนนั้น':'ยังไม่มีข้อความเสียง'),it.concat(L,[{t:'ปิด',cl:1}]),
    {ent:x=>{if(x.cl){mode='play';mn=null;return say('ปิดเมนู')}if(x.x)return play(x.x);if(x.a==='off'){S.vmOff=S.vmOff===1?0:1;if(S.vmOff===1){VM.q.length=0;stopAudio()}try{save()}catch(e){}const i=mn?mn.i:0;A.vmsg();if(mn)mn.i=i;return say('รับข้อความเสียง '+(S.vmOff===1?'ปิด':'เปิด'),1)}
      if(x.a==='auto'){S.vmAuto=autoOn()?0:1;if(S.vmAuto===0){VM.q.length=0;if(VM.qOn)stopAudio()}try{save()}catch(e){}const i=mn?mn.i:0;A.vmsg();if(mn)mn.i=i;return say(S.vmAuto===0?'ปิดการเล่นทันทีแล้ว มีข้อความเสียงมา จะบอกในแชท กด ; เลือกฟังจากรายการ':'เปิดการเล่นทันทีแล้ว ข้อความเสียงที่มีคนส่งมาจะดังให้ฟังเลย',1)}
      if(x.a==='vc'){mode='play';mn=null;try{if(vcOff())A.voice();else A.voiceOff()}catch(e){er('เสียงคุยสดจากเมนู',e)}return}
      if(x.a==='p')return pickTo();mode='play';mn=null;return recStart(x.a)},
     del:x=>{if(!x||!x.x)return;const M0=mute(),i=M0.indexOf(x.x.uid);if(i>=0){M0.splice(i,1);say('เปิดรับเสียงจาก '+x.x.n+' แล้ว',1)}else{M0.push(x.x.uid);if(M0.length>200)M0.shift();VM.q=VM.q.filter(q=>q&&q.x&&q.x.uid!==x.x.uid);say('ปิดรับเสียงจาก '+x.x.n+' แล้ว',1)}try{save()}catch(e){}const k=mn?mn.i:0;A.vmsg();if(mn)mn.i=k}})}catch(e){er('เมนูข้อความเสียง',e)}};
 if(KEYS['Semicolon']&&KEYS['Semicolon']!=='vmsg')bugLog('รอบ 176','ปุ่ม ; ชนกับคำสั่งอื่น: '+KEYS['Semicolon']);
 KEYS['Semicolon']='vmsg';/* รอบ 176: ข้อความเสียงอยู่ปุ่ม ; (เดิม Shift `) */
 try{if(!MAIN.some(x=>x[1]==='Semicolon'))MAIN.push(['ข้อความเสียง อัดส่ง และฟัง (;)','Semicolon']);renderMob()}catch(e){}
 try{const b=document.createElement('button');b.tabIndex=-1;b.onmousedown=e=>e.preventDefault();b.textContent='เสียง';b.setAttribute('aria-label','ปุ่ม ข้อความเสียง อัดส่งและฟัง ;');b.setAttribute('data-code','Semicolon');b.onclick=()=>{if(mode==='input')return;handle({code:'Semicolon',shiftKey:false});render()};$('pad').appendChild(b)}catch(e){}
 /* ---------- ตัวตรวจ ตัวซ่อม ---------- */
 const bad=()=>{const o=[];try{if(KEYS['Semicolon']!=='vmsg'||typeof A.vmsg!=='function')o.push('ข้อความเสียง: ปุ่ม ; ไม่ได้ผูก');if(KEYS['S+Backquote']==='vmsg')o.push('ข้อความเสียง: ปุ่มเก่า Shift ` ยังค้างอยู่');if(typeof A.voiceIsOff!=='function')o.push('ข้อความเสียง: ไม่พบสถานะเสียงคุยสด');if(typeof window.__VMIN!=='function')o.push('ข้อความเสียง: ตัวรับหาย');
   if(S.vmSlot!=null&&!(Number.isInteger(S.vmSlot)&&S.vmSlot>=0&&S.vmSlot<SLOTS))o.push('ข้อความเสียง: ช่องเก็บในเซฟผิด');if(S.vmMute!=null&&!Array.isArray(S.vmMute))o.push('ข้อความเสียง: รายชื่อปิดรับผิดรูป');
   if(VM.rec&&Date.now()-VM.t0>MAXMS+5000)o.push('ข้อความเสียง: ตัวอัดค้าง');if(VM.busy&&Date.now()-(VM.busyT||0)>30000)o.push('ข้อความเสียง: ส่งค้าง');if(VM.list.length>50)o.push('ข้อความเสียง: รายการยาวเกิน');if(VM.err>10)o.push('ข้อความเสียง: ผิดพลาด '+VM.err+' ครั้ง ล่าสุด '+VM.last);
   if(S.vmAuto!=null&&S.vmAuto!==0&&S.vmAuto!==1)o.push('ข้อความเสียง: ค่าเล่นทันทีในเซฟผิด');if(!Array.isArray(VM.q))o.push('ข้อความเสียง: คิวเล่นทันทีเสีย');else{if(VM.q.length>QMAX)o.push('ข้อความเสียง: คิวเล่นทันทียาวเกิน');if(VM.q.length&&!VM.qOn&&Date.now()-(VM.q[0]&&VM.q[0].at||0)>75000)o.push('ข้อความเสียง: คิวเล่นทันทีค้าง')}
   if(VM.qOn&&Date.now()-VM.qAt>MAXMS+20000)o.push('ข้อความเสียง: เล่นทันทีค้าง');if(VM.fetching&&Date.now()-VM.qAt>40000&&VM.qOn)o.push('ข้อความเสียง: โหลดเสียงค้าง')}catch(e){o.push('ข้อความเสียง ตัวตรวจพัง '+e.message)}return o};
 CHK.push(()=>{try{return bad()}catch(e){return['ข้อความเสียง ตัวตรวจพัง '+e.message]}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{bad().forEach(m=>is.push(m))}catch(e){}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{let n=0;if(S.vmSlot!=null&&!(Number.isInteger(S.vmSlot)&&S.vmSlot>=0&&S.vmSlot<SLOTS)){S.vmSlot=0;n++}if(S.vmMute!=null&&!Array.isArray(S.vmMute)){S.vmMute=[];n++}if(S.vmOff!=null&&S.vmOff!==0&&S.vmOff!==1){S.vmOff=0;n++}
   if(VM.rec&&Date.now()-VM.t0>MAXMS+5000){try{VM.rec.stop()}catch(e){}VM.rec=null;stopTracks();n++}if(VM.list.length>50){VM.list.splice(0,VM.list.length-50);n++}if(VM.busy&&Date.now()-(VM.busyT||0)>30000){VM.busy=0;n++}if(VM.err>10){VM.err=0;n++}if(KEYS['Semicolon']!=='vmsg'){KEYS['Semicolon']='vmsg';n++}if(KEYS['S+Backquote']==='vmsg'){delete KEYS['S+Backquote'];n++}
   if(S.vmAuto!=null&&S.vmAuto!==0&&S.vmAuto!==1){S.vmAuto=1;n++}if(!Array.isArray(VM.q)){VM.q=[];n++}if(VM.q.length>QMAX){VM.q.splice(0,VM.q.length-QMAX);n++}
   if(VM.qOn&&Date.now()-VM.qAt>MAXMS+20000){VM.qOn=0;VM.fetching=0;try{stopAudio()}catch(e){}n++}if(VM.q.length&&!VM.qOn&&Date.now()-(VM.q[0]&&VM.q[0].at||0)>75000){VM.q.length=0;n++}if(VM.q.length&&!VM.qOn)drain();
   if(n)fx.push(['vm174','ซ่อมข้อความเสียง '+n+' จุด'])}catch(e){}});
 /* ---------- ข่าว คู่มือ ---------- */
 const GL=()=>[{t:'ของใหม่วันที่ 23 พฤศจิกายน รอบ 174 ข้อความเสียง'},
  {t:'กดปุ่ม ; (อัฒภาค ปุ่มขวาของตัว L) เปิดเมนูข้อความเสียง เลือกอัดส่งแชทโลก แชทแผนที่ หรือข้อความส่วนตัว บนโทรศัพท์ใช้ปุ่มข้อความเสียงในเมนูหลัก หรือปุ่ม เสียง ในแผงปุ่ม'},
  {t:'เสียงคุยสดกับคนใกล้ตัวย้ายไปกด Shift กับ ; แทน (กดอีกครั้งหยุดพูด หรือกดค้างแล้วปล่อย) ปิดเสียงคุยสดทั้งหมดได้ในเมนู ; บนโทรศัพท์ใช้ปุ่ม พูด เหมือนเดิม'},
  {t:'เริ่มอัดแล้วพูดได้เลย ยาวสุด 15 วินาที กด ; อีกครั้งเพื่อหยุด แล้วเลือกส่งเลย ฟังก่อนส่ง อัดใหม่ หรือยกเลิก ส่งได้ทุก 8 วินาที'},
  {t:'คนรับได้ยินในแชทว่า ชื่อผู้ส่ง ส่งข้อความเสียงกี่วินาที แล้วเสียงนั้นดังให้ฟังทันที ไม่ต้องกด ทั้งแชทโลก แชทแผนที่ และข้อความส่วนตัว มีหลายข้อความเล่นต่อกันทีละข้อความ ไม่ดังทับกัน'},
  {t:'ระหว่างข้อความเสียงดังอยู่ กด ; หนึ่งครั้ง หยุดเสียงและข้ามข้อความที่รออยู่ บนโทรศัพท์กดปุ่ม เสียง ในแผงปุ่ม'},
  {t:'ไม่อยากให้ดังเอง เปิดเมนู ; เลือก เล่นทันทีเมื่อมีคนส่งข้อความเสียง เพื่อปิด จากนั้นแชทจะบอกว่า กด ; ฟัง แล้วเลือกฟังเองจากรายการ ข้อความเสียงที่ส่งมาตอนเจ้าไม่อยู่ไม่ดังเอง'},
  {t:'ในเมนูมีรายการข้อความเสียงล่าสุด 30 ข้อความ บอกชื่อผู้ส่ง ช่อง และเวลา กด Enter ฟัง ฟังซ้ำได้'},
  {t:'กด Delete ที่รายการ ปิดหรือเปิดรับเสียงจากคนนั้น ปิดรับข้อความเสียงทั้งหมดได้ในเมนูเดียวกัน'},
  {t:'แต่ละคนเก็บข้อความเสียงล่าสุดไว้ 5 ข้อความ อันเก่ากว่านั้นถูกแทนที่ ข้อความส่วนตัวมีแค่คนรับที่ฟังได้'},
  {t:'เบราว์เซอร์ต้องได้รับอนุญาตใช้ไมโครโฟน iPhone รุ่นเก่าบางเครื่องอาจเล่นเสียงที่อัดจากเครื่องอื่นไม่ได้ เกมจะบอก'}];
 try{GUIDE.r174=GL}catch(e){}
 try{(window.__GOPEN=window.__GOPEN||{}).r174=()=>{try{menu('คู่มือรอบ 174 ข้อความเสียง',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}}}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-23',c:[C_SYS],gd:'r174',h:'ข้อความเสียง อัดเสียงส่งในแชทโลก แชทแผนที่ และข้อความส่วนตัว กด ; รอบ 174',b:GL().map(x=>x.t)})}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-23',c:[C_SYS],gd:'r174',h:'ข้อความเสียงดังให้ฟังทันทีเมื่อมีคนส่ง ไม่ต้องกดฟัง ปิดได้ รอบ 175',b:['ข้อความเสียงที่มีคนส่งมาในแชทโลก แชทแผนที่ และข้อความส่วนตัว ดังให้ฟังทันที ไม่ต้องกด','หลายข้อความเล่นต่อกันทีละข้อความ ไม่ดังทับกัน ระหว่างเจ้ากำลังอัดเสียงจะรอให้อัดเสร็จก่อน','ระหว่างเสียงดัง กด ; หนึ่งครั้งเพื่อหยุด บนโทรศัพท์กดปุ่ม เสียง','ปิดการเล่นทันทีได้ในเมนู ; แล้วกดฟังเองจากรายการเหมือนเดิม']})}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-23',c:[C_SYS],gd:'r174',h:'ข้อความเสียงย้ายมาปุ่ม ; เสียงคุยสดย้ายไป Shift ; รอบ 176',b:['กด ; เปิดเมนูข้อความเสียง อัดส่งแชทโลก แชทแผนที่ ข้อความส่วนตัว และฟังย้อนหลัง (เดิม Shift `)','ระหว่างอัด กด ; อีกครั้งเพื่อหยุดอัด ระหว่างข้อความเสียงดัง กด ; หนึ่งครั้งเพื่อหยุดเสียง','เสียงคุยสดกับคนใกล้ตัว 39 ก้าว ย้ายไปกด Shift ; (กดอีกครั้งหยุดพูด หรือกดค้างแล้วปล่อยเพื่อพูดเฉพาะตอนกดค้าง)','ปิดเสียงคุยสดทั้งหมด (เดิม Shift ;) อยู่ในเมนู ; รายการ เสียงคุยสดกับคนใกล้ตัว กดอีกครั้งเพื่อเปิด','โทรศัพท์: ปุ่ม เสียง = ข้อความเสียง ปุ่ม พูด = เสียงคุยสด เหมือนเดิม']})}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-23',c:[C_FIX],h:'แก้เซฟล็อกค้าง เครื่องที่ถูกล็อกโหลดเซฟล่าสุดให้เอง รอบ 177',b:['เดิมบางเครื่องเล่นเครื่องเดียวแต่ขึ้นว่าล็อกเซฟ แล้วล็อกค้าง สิ่งที่เล่นต่อไม่ถูกบันทึก ขออภัยผู้เล่นทุกท่าน','ตอนนี้ล็อกที่เกิดผิดจะปลดเองภายในราว 20 วินาที ทุกแบบ','ถ้าบนเซิร์ฟเวอร์มีเซฟที่ใหม่กว่าจริง ขณะที่เจ้ากดปุ่มเล่นอยู่ เกมจะโหลดเซฟล่าสุดให้เองภายในราวครึ่งนาที แล้วบันทึกต่อได้ทันที ไม่ต้องกด F10 เอง','ถ้ายังล็อกอยู่หลังโหลดเองแล้ว เกมจะบอกให้ออกจากระบบแล้วเข้าใหม่ และแจ้งผู้ดูแลให้เอง']})}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-24',c:[C_FIX],h:'ไม่มีการเล่นแบบไม่ถูกบันทึกอีก เครื่องหรือแท็บเก่าหยุดเกมเอง รอบ 178',b:['ถ้าบัญชีนี้ถูกเปิดเล่นที่เครื่องหรือแท็บอื่น เครื่องเก่าจะหยุดเกมเองภายในราว 15 วินาที ขึ้นหน้าบอกเหตุผล ตัวอ่านหน้าจออ่านให้ทันที','ถ้าจะเล่นที่เครื่องนั้นต่อ กด Enter หรือแตะปุ่ม เล่นที่เครื่องนี้ เกมโหลดเซฟล่าสุดให้ อีกเครื่องจะหยุดแทน','เล่นเครื่องเดียว รีเฟรชหน้า หรือเน็ตหลุดแล้วต่อกลับ ไม่ถูกหยุดเกม เกมตรวจกับเซิร์ฟเวอร์ 3 ครั้งก่อนตัดสินเสมอ','ถ้าเซฟใหม่กว่าบนเซิร์ฟเวอร์เป็นของเก่าที่ค้างอยู่ เกมโหลดเซฟล่าสุดให้เองทันที แม้กำลังออโต้หรือนั่งสมาธิอยู่']})}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-24',c:[C_FIX],h:'แก้ชื่อตัวละครหายหลังเปลี่ยนชื่อ รอบ 179',b:['เดิมถ้าเซิร์ฟเวอร์อ่านชื่อจากบัญชีไม่ได้ตอนเข้าเกม ชื่อกลายเป็น ผู้ฝึกตน หรือกลับเป็นชื่อเก่า แล้วถูกบันทึกทับ ขออภัยผู้เล่นที่โดน','ตอนนี้เกมใช้ชื่อที่อยู่ในเซฟของเจ้าเมื่ออ่านชื่อจากบัญชีไม่ได้ ชื่อไม่หายอีก','ใครที่ชื่อหายไปแล้ว เข้าเกมใหม่ตอนเซิร์ฟเวอร์ปกติ ชื่อที่เปลี่ยนไว้จะกลับมาเอง ถ้าไม่กลับ แจ้งผู้ดูแล']})}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-24',c:[C_SYS],h:'เน็ตหลุดนาน เกมตัดออกไว้ก่อน ไม่ให้เล่นแบบไม่ถูกบันทึก รอบ 180',b:['ถ้าอินเทอร์เน็ตหลุดหรือเชื่อมเซิร์ฟเวอร์ไม่ได้นานเกิน 20 วินาที เกมจะตัดเจ้าออกไว้ก่อน ขึ้นหน้าบอกเหตุผล ตัวอ่านหน้าจออ่านให้ทันที','ความคืบหน้าก่อนหลุดไม่หาย ต่อเน็ตแล้วกด Enter หรือแตะปุ่ม เข้าเกมใหม่ เกมส่งความคืบหน้าขึ้นเซิร์ฟเวอร์ให้','เน็ตหลุดแป๊บเดียวไม่โดนตัด พักจอโทรศัพท์แล้วกลับมาไม่โดนตัด','ถ้าเชื่อมต่ออยู่แต่ส่งเซฟไม่สำเร็จนานเกิน 5 นาที ก็ตัดออกเช่นกัน','แก้เกมบอกผิดๆ ว่าเล่นอยู่ 2 เครื่อง ทั้งที่เล่นเครื่องเดียว เบราว์เซอร์เดียว: รีเฟรช เข้าเกมใหม่ หรือที่เก็บในเครื่องเต็ม ไม่ถูกนับเป็นเครื่องอื่นแล้ว','ตำแหน่งเก่าที่ค้างจากหน้าก่อนไม่ทำให้ขึ้นเตือนว่าเปิดอยู่ที่เครื่องหรือแท็บอื่นแล้ว เกมจะเตือนเฉพาะเมื่ออีกเครื่องเล่นอยู่จริง','ถ้าเปิดเกมแท็บใหม่ในเบราว์เซอร์เดียวกัน แท็บเก่าบอกว่าเปิดแท็บอื่น ไม่บอกว่าเครื่องอื่น']})}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-24',c:[C_FIX],h:'ความคืบหน้าที่ยังไม่ได้ขึ้นเซิร์ฟเวอร์ ไม่หายทิ้งอีก รอบ 181',b:['ช่วงที่เซฟล็อกหรือเน็ตไม่ดี ความคืบหน้าของเจ้าถูกเก็บแยกไว้ในเครื่อง และส่งขึ้นเป็นเซฟสำรองบนเซิร์ฟเวอร์ทันทีที่ทำได้','ถ้าเข้าเกมใหม่แล้วเกมต้องใช้เซฟบนเซิร์ฟเวอร์ ความคืบหน้าล่าสุดในเครื่องจะไม่ถูกโยนทิ้ง แต่ถูกส่งขึ้นเป็นเซฟสำรองให้ผู้ดูแลกู้คืนให้ได้','ถ้าของหรือความคืบหน้าหาย แจ้งผู้ดูแล ผู้ดูแลกู้คืนถึงจุดล่าสุดจริงได้ ไม่ต้องย้อนไปไกล']})}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-27',c:[C_FIX],h:'เซฟเบาลงมาก เน็ตหลุดแล้วต่อใหม่เอง และเข้าเกมตอนเซิร์ฟเวอร์ไม่ตอบไม่เสียความคืบหน้า รอบ 182',b:['ประวัติข้อความแชทและข้อความระบบเก็บอยู่ในเครื่องที่เจ้าเล่น ไม่อยู่ในเซฟตัวละครแล้ว เซฟจึงเล็กลงมาก ส่งขึ้นเซิร์ฟเวอร์เร็วขึ้น ใช้เน็ตน้อยลง เปลี่ยนเครื่องแล้วของ ความคืบหน้า และตำแหน่งตามไปครบเหมือนเดิม ส่วนประวัติข้อความเริ่มใหม่ที่เครื่องนั้น','ยืนนิ่งเฉยๆ เกมไม่ส่งเซฟซ้ำโดยไม่จำเป็นแล้ว ส่งเฉพาะตอนมีอะไรเปลี่ยนจริง และส่งทีละก้อน เน็ตช้าก็ไม่ค้างซ้อนกัน เซฟที่เข้าเซิร์ฟเวอร์ช้าก็นับว่าสำเร็จ ไม่ถูกตัดออกผิดๆ','เน็ตหลุด เกมเชื่อมต่อใหม่ให้เองทันที ถ้าหลุดนานจนเกมตัดออก พอเน็ตกลับมาเกมพากลับเข้าเกมเอง ไม่ต้องกดปุ่ม','ถ้าเปิดเกมตอนเซิร์ฟเวอร์ไม่ตอบ เกมลองเชื่อมต่อใหม่ให้เองจนเข้าได้ ไม่เข้าเล่นแบบที่ความคืบหน้าไม่ถูกบันทึกอีก','ถ้าเซฟขึ้นเซิร์ฟเวอร์ไม่สำเร็จนานเกิน 2 นาที เกมเตือนครั้งเดียวพร้อมรหัสปัญหาและส่งใหม่ให้เอง ไม่เตือนซ้ำซ้อนหลายข้อความแล้ว ส่งได้แล้วเกมบอกว่าสำเร็จ เปลี่ยนเครื่องได้ตามปกติ']})}catch(e){}
 const TT='ข้อความเสียง รอบ 174';const put=()=>{try{const G=window.__GDX;if(!Array.isArray(G)||G.some(x=>x&&x[0]===TT))return 0;G.unshift([TT,GL().map(x=>x.t).filter(t=>!/^ของใหม่วันที่/.test(t))]);return 1}catch(e){return 0}};put();setTimeout(put,4000);
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(put())fx.push(['gd174','ใส่เรื่องรอบ 174 ในคู่มือละเอียดคืน'])}catch(e){}});
})()}catch(e){console.error('R174',e);try{bugLog('รอบ 174','ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002260]

//#region [game 002360] รอบ 188 (28 พ.ย. 2569 ผู้บงการสั่ง "ไปหาเสียงใหม่ ดาวน์โหลดเสียงใหม่มาเยอะๆ ใส่ในสิ่… | wbHit wbCliff
/* ===== รอบ 188 (28 พ.ย. 2569 ผู้บงการสั่ง "ไปหาเสียงใหม่ ดาวน์โหลดเสียงใหม่มาเยอะๆ ใส่ในสิ่งที่ยังไม่มีเสียง ต้องเป็นเสียงจริงเท่านั้น ห้ามมีเสียงสังเคราะห์ เสียงผู้หญิงตายต้องเป็นเสียงใหม่")
   ชุดเสียงเสริม: เสียงบันทึกจริงจาก FilmCow ชุด Recorded (บันทึกด้วยไมโครโฟน ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่ต้องให้เครดิต) อยู่ในไฟล์ sfx188*.bin ข้างไฟล์เกม
   ตัวโหลดอ่านไว้ก่อนเข้าเกมและเก็บในเครื่อง (Cache Storage) / ชื่อเสียง r_ชุด_เลข ต่อจากชุดเดิม จึงเข้าชุดเดิมเองทุกที่ที่ใช้ชุดนั้น (เสียงเท้า ต่อสู้ ประตู หีบ น้ำ ฯลฯ)
   ไม่ถอดรหัสล่วงหน้า (หน่วยความจำโทรศัพท์) ถอดทีละเสียงเมื่อชุดนั้นถูกเล่น / ถ้าไฟล์ชุดเสียงโหลดไม่ได้ เกมใช้เสียงเดิมในไฟล์เกมทั้งหมด ไม่เงียบ
   ชุดใหม่ที่ผูกกับเหตุการณ์: mine ขุดสายแร่ (เดิมยืมเสียงเหล็กกระทบ) fishflop ปลาดิ้นตอนตกได้ scissors ช่างตัดเสื้อ talis ฉีกยันต์ตอนใช้ / ขึ้นจากบ่อแช่มีเสียงน้ำ (pwsoakout)
   เสียงผู้หญิงตายใหม่ r_fdie_1 (Freesound CC0 ผู้หญิงกรีดร้อง 1.31 วินาที ผู้บงการฟังแล้วเลือกแบบ ก) ลำดับเสียงตายจัดใหม่ไม่ให้ซ้อนตัวเอง */
try{(()=>{
 const AU=()=>window.__AUDIO||{};
 const L=['เสียงจริงใหม่สองพันเจ็ดร้อยสามเสียง เป็นเสียงที่บันทึกด้วยไมโครโฟนจากของจริงทั้งหมด ไม่มีเสียงสังเคราะห์ ใส่เพิ่มในเสียงเดิมของเกมให้หลากหลายขึ้นมาก ไม่ได้ยินซ้ำเดิมบ่อยๆ',
  'เสียงเท้าบนหญ้า ดิน ใบไม้แห้ง พื้นป่า และเดินในน้ำตื้นบนหิน มีเสียงก้าวหลายร้อยแบบ วิ่งบนพื้นป่าก็มีเสียงวิ่งจริง',
  'เสียงต่อสู้ หมัดโดนตัว ฟันฉับ คมกระบี่โดนเนื้อ แทง ตีด้วยไม้ ปัดป้อง คมกระบี่ปะทะ โดนเกราะ และหินกระแทก มีหลายสิบถึงหลายร้อยแบบต่อชนิด',
  'ชักกระบี่ เก็บกระบี่ อาวุธตกพื้น ร่างล้ม ประตูไม้ ประตูหนัก ประตูเหล็ก เคาะประตู เปิดปิดหีบและลิ้นชัก หยิบของ ถุงวางลง สวมเสื้อผ้า ชุดหนัง เกราะโซ่ มีเสียงใหม่เพิ่มทุกอย่าง',
  'ตีเหล็กบนทั่ง ค้อนตีเหล็ก ใบไม้ไหว ต้นไม้ลั่น ไม้ลั่นในเรือ น้ำกระเซ็น ลุยน้ำ ของตกน้ำ น้ำเดือด รินน้ำ ดื่ม คลี่คัมภีร์ พลิกหน้าหนังสือ จอกกระทบกัน ช้อนกระทบชาม มีเสียงใหม่เพิ่ม',
  'ขุดสายแร่ทั้งในดินแดนใจกลางและในโลกใบเล็ก เป็นเสียงหินกระทบกันจริง เดิมใช้เสียงเหล็กกระทบ',
  'ตกปลาได้ในโลกใบเล็ก ได้ยินเสียงปลาดิ้นจริงหลังน้ำกระเซ็น / ช่างตัดเสื้อทำงานมีเสียงกรรไกรตัดผ้า / ใช้ยันต์โล่ปราณและยันต์ส่งกลับ ได้ยินเสียงฉีกยันต์ก่อนยันต์ทำงาน คนรอบตัวได้ยินด้วย',
  'ขึ้นจากบ่อแช่น้ำวิญญาณในโลกใบเล็ก มีเสียงน้ำตอนก้าวขึ้นจากบ่อ คนรอบตัวได้ยินด้วย',
  'เสียงร้องตอนตายของตัวละครเพศหญิงเป็นเสียงใหม่ เสียงผู้หญิงกรีดร้องจริงยาวขึ้น ร้องเจ็บ กรีดร้อง ครางเบาลง แล้วร่างล้มกระแทกพื้น คนรอบตัวและคนที่สู้กับเจ้าได้ยินชุดเดียวกัน',
  'ครั้งแรกที่เข้าเกม เกมโหลดชุดเสียงใหม่ไว้ในเครื่องเอง ครั้งต่อไปไม่ต้องโหลดอีก ถ้าเน็ตช้าจนโหลดไม่ทัน เกมใช้เสียงเดิมไปก่อน เข้าเกมใหม่ครั้งหน้าได้เสียงใหม่ครบ',
  'เสียงชุดใหม่มาจากคลังเสียง FilmCow ของคุณ Jason Steele บันทึกด้วยไมโครโฟน ขอบคุณผู้บันทึกเสียงทุกท่าน'];
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r188=GL}catch(e){}
 try{(window.__GOPEN=window.__GOPEN||{}).r188=()=>{try{menu('คู่มือรอบ 188 เสียงจริงใหม่หลายพันเสียง',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}}}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-28',c:[C_SYS,C_FIX],gd:'r188',h:'เสียงจริงใหม่หลายพันเสียง เสียงผู้หญิงตายใหม่ ขุดแร่ ตกปลา ยันต์ ช่างตัดเสื้อ และขึ้นจากบ่อแช่มีเสียง รอบ 188',b:L.slice()})}catch(e){}
 const TT='เสียงจริงใหม่หลายพันเสียง และเสียงผู้หญิงตายใหม่ รอบ 188';
 const put=()=>{try{const G=window.__GDX;if(!Array.isArray(G)||G.some(x=>x&&x[0]===TT))return 0;G.unshift([TT,L.slice()]);return 1}catch(e){return 0}};put();setTimeout(put,4000);
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(put())fx.push(['gd188','ใส่เรื่องรอบ 188 ในคู่มือละเอียดคืน'])}catch(e){}});
 const NEWSETS=['mine','fishflop','scissors','talis'];
 /* ตัวตรวจ: ส่วนที่ไม่เปลี่ยนระหว่างเล่นคิดครั้งเดียว (ชื่อ ชุด หน้าที่ของทุกเสียงใหม่) ส่วนสถานะโหลดตรวจทุกรอบ */
 const ST={done:0,v:[],spare:0,nouse:[]};
 const once=()=>{if(ST.done)return ST.v;const o=[];try{const A=AU(),K=A.KN||{};const names=Object.keys(EXT188.has);
   if(EXT188.n!==names.length)o.push('เสียงเสริม: จำนวนไม่ตรง '+EXT188.n+' กับ '+names.length);
   let bad=0;names.forEach(n=>{if(!K.url||!K.url[n]||!(K.dur&&K.dur[n]>0))bad++});if(bad)o.push('เสียงเสริม: ไฟล์เสียงหรือความยาวเสีย '+bad+' เสียง');
   if(typeof window.__KNUIDX188==='function'){const U=window.__KNUIDX188();const nu=names.filter(n=>!(U[n]&&U[n].length)&&!(window.__Q9OFF&&window.__Q9OFF[n])&&!(window.__SFXX189&&window.__SFXX189.man&&window.__SFXX189.man.cur&&window.__SFXX189.man.cur[n.replace(/^r_|_\d+$/g,'')]));/* รอบ 189: เสียงที่กฎหมวด 30 ถอดออกจากชุด (อัดคนละครั้ง) ไม่นับเป็นเสียงสำรอง */ST.spare=nu.length;ST.nouse=nu.slice(0,8);if(nu.length)o.push('เสียงเสริม: มีเสียงที่ยังไม่ได้ใช้ (สำรอง) '+nu.length+' เสียง เช่น '+nu.slice(0,3).join(' '))}else o.push('เสียงเสริม: ตัวนับหน้าที่ของเสียงหาย');
   if(K.url&&K.url.r_fdie_1&&!(K.dur.r_fdie_1>1.1))o.push('เสียงผู้หญิงตาย: ยังเป็นไฟล์เดิม');
   const S1=(A.SEQ||{}).fdie;if(!Array.isArray(S1)||S1.filter(e=>e[0]==='r_fdie_1').length!==1)o.push('เสียงผู้หญิงตาย: ลำดับเสียงตัวเองผิด');
   const P1=(A.PLA||{}).fdie;if(!Array.isArray(P1)||JSON.stringify(P1)!==JSON.stringify(S1))o.push('เสียงผู้หญิงตาย: คนรอบตัวได้ยินไม่ตรงกับเจ้าของ');
   const REG=new Set(A.ACTREG||[]),PA=A.PLA||{};['talw','tale','pwsoakout'].forEach(c=>{if(!REG.has(c)||!Array.isArray(PA[c]))o.push('เสียงรอบ 188: รหัสเสียง '+c+' ไม่ได้ลงทะเบียนให้คนรอบตัว')});
   ST.done=1}catch(e){o.push('เสียงเสริม: ตัวตรวจพัง '+e.message)}ST.v=o;return o};
 const chk=()=>{const o=once().slice();try{
   {const X=window.__SFXX||{};if(!X.man)o.push('เสียงเสริม: ตัวโหลดไม่ได้อ่านรายการชุดเสียงเสริม ('+(EXT188.miss||X.miss||'ไม่ทราบสาเหตุ')+')');else if(EXT188.loaded<EXT188.packs&&X.t1&&!X.ok&&X.miss)o.push('เสียงเสริม: ไฟล์ชุดเสียงโหลดไม่ได้ ('+X.miss+') ต้องมีไฟล์ sfx188a.bin และ sfx188b.bin ข้างไฟล์เกม')}
   const Y=window.__SYN187||{};if((Y.osc|0)>0)o.push('เสียงสังเคราะห์: มีโค้ดสร้างคลื่นเสียง (รอบ 188 ตรวจซ้ำ)');
   if(DAILY_ANN.length>9000)o.push('รอบ 188: ประกาศประจำวันยาวเกินไป');
   const n=NEWS.find(x=>x&&x.gd==='r188'),p=NEWS.find(x=>x&&x.gd==='r187');if(!n)o.push('รอบ 188: ไม่มีข่าว');else if(p&&n.id<=p.id)o.push('รอบ 188: ข่าวรอบ 188 ไม่ได้อยู่หลังข่าวรอบ 187');
   if(!window.__GOPEN||typeof window.__GOPEN.r188!=='function')o.push('รอบ 188: ไม่มีคู่มือละเอียด')}catch(e){o.push('รอบ 188 ตัวตรวจพัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 188 ตัวตรวจพัง '+e.message]}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{ST.done=0;chk().forEach(m=>is.push(m));
  try{const A=AU(),K=A.KN||{};NEWSETS.forEach(k=>{if(EXT188.loaded&&!(EXT188.sets[k]>0))is.push('เสียงเสริม: ไม่มีชุด '+k)});
}catch(e){is.push('รอบ 188 ตัวตรวจลึกพัง '+e.message)}});
 window.__R188={chk,once,ST,NEWSETS};
})()}catch(e){console.error('R188',e);try{bugLog('รอบ 188','เสียงเสริมไม่สำเร็จ: '+e)}catch(x){}}

/* ===== รอบ 189 (28 พ.ย. 2569) กฎหมวด 30 เสียงประจำ: ไอเทมทุกชิ้นมีเสียงของตัวเอง คนรอบตัวได้ยินเสียงเดียวกัน / ข่าว คู่มือ ตัวตรวจ ===== */
try{(()=>{const AU=()=>window.__AUDIO||{},X=window.__SFXX189||{},M=X.man||{},IT=M.it||{},IG=M.ig192||{},Q9=()=>window.__Q9X||{};window.__Q9T0=Date.now();
 try{const A=AU();if(A.PLA&&A.ACTREG){const R=new Set(A.ACTREG);Object.keys(IT).forEach(k=>{const c=IT[k];A.PLA[c]=[[c,Math.min(1.2,.62*(IG[k]||1)),0]];/* รอบ 192: ความดังไอเทมใกล้เคียงกัน (ig192) */if(!R.has(c)){A.ACTREG.push(c);R.add(c)}})}}catch(e){bugLog('รอบ 189','ลงทะเบียนเสียงไอเทมไม่สำเร็จ: '+e)}
 const Q={t:0,n:0,ctx:0,last:{},rm:null,err:0};
 const cnt9=id=>{try{return (S.inv.find(a=>a.id===id)||{q:0}).q|0}catch(e){return 0}};
 const snd=(id,g)=>{try{const c=IT[id];if(!c||!window.__Q9PLAY)return false;const now=Date.now();if(now-(Q.last[id]||0)<250||now-Q.t<140)return false;Q.t=now;Q.last[id]=now;
   const ok=window.__Q9PLAY(c,Math.min(1.2,(g==null?.62:g)*(IG[id]||1)));try{if(HOOK.mpAct)HOOK.mpAct(c)}catch(e){}Q.n++;return ok}catch(e){Q.err++;return false}};
 window.__Q9ITEM=snd;window.__Q9IQ=Q;
 const snap=()=>{try{return String(S.wpn)+'|'+String(S.arm)}catch(e){return ''}};
 const wrapU=f=>function(id){const b=cnt9(id),s0=snap();Q.ctx++;let r;try{r=f.apply(this,arguments)}finally{Q.ctx--}try{if(cnt9(id)!==b||snap()!==s0)snd(id)}catch(e){}return r};
 useItem=wrapU(useItem);consumeN=wrapU(consumeN);eatFood=wrapU(eatFood);equipAcc=wrapU(equipAcc);
 {const oa=add;add=function(id,q){const r=oa.apply(this,arguments);try{if(!Q.ctx&&window.__GAME_OK&&Date.now()-window.__Q9T0>5000)snd(id,.55)}catch(e){}return r}}
 {const orn=remN;remN=function(id,n){const r=orn.apply(this,arguments);try{if(!Q.ctx)Q.rm={id,t:Date.now()}}catch(e){}return r}}
 {const os=say;say=function(t){try{const m=Q.rm;if(m&&Date.now()-m.t<400&&/^(ทิ้งแล้ว|ขายแล้ว)/.test(String(t))){Q.rm=null;snd(m.id)}}catch(e){}return os.apply(this,arguments)}}
 /* เสียงของไอเทมในกระเป๋าเตรียมไว้ก่อน (ถอดรหัสทีละเสียง) */
 setInterval(()=>{try{if(!S||!Array.isArray(S.inv)||document.hidden)return;let n=0;for(const a of S.inv){const c=a&&IT[a.id];if(!c)continue;if(window.__Q9WANT)window.__Q9WANT(c);if(++n>=6)break}}catch(e){}},7000);
 const L=['ทุกสถานที่ในเกม 385 แห่ง (ทุกเขต ทุกเกาะ ทุกห้องในบ้าน ทุกห้องในเรือเหาะ ทุกห้องในดินแดนลับ ทุกอาคาร ย่านในเมืองหลวง) มีเสียงบรรยากาศของตัวเอง ไม่ซ้ำกันเลยสักแห่ง เป็นเสียงบันทึกจริงทั้งหมด',
  'ในบ้านเป็นเสียงธรรมชาติเบาๆ ตามชนิดบ้าน ห้องในเรือเหาะได้ยินลมและพายุนอกลำเรือแผ่วๆ ห้องเงียบนั่งสมาธิเงียบที่สุด ห้องปรุงยามีเสียงน้ำเดือด ห้องหลอมมีเสียงเตาไฟ',
  'ไอเทมทุกชิ้น 1,215 ชิ้นมีเสียงของตัวเองไม่ซ้ำกัน ได้ยินตอนได้รับ เก็บ ใช้ กิน สวม ทิ้ง และขาย คนรอบตัวได้ยินเสียงเดียวกัน',
  'การกระทำแต่ละอย่างเป็นเสียงเดิมทุกครั้ง ไม่มีเสียงอื่นแทรก เสียงที่เกิดถี่ เช่น เดิน ฟัน โดน หมุนเฉพาะเสียงจากการอัดครั้งเดียวกัน ไม่ให้แข็งเหมือนหุ่นยนต์',
  'อสูรแต่ละชนิดได้เสียงร้องของตัวเองเพิ่มมาก ได้ยินชัดว่าตัวไหนเป็นตัวไหน',
  'ครั้งแรกที่เข้าเกม เกมโหลดชุดเสียงประจำไว้ในเครื่องก่อนเข้าเกม (รอไม่เกิน 45 วินาที) เสียงบรรยากาศโหลดต่อระหว่างเล่น ครั้งต่อไปไม่ต้องโหลดอีก',
  'เสียงใหม่มาจากคลังเสียงฟรีที่บันทึกจริง เช่น FilmCow, Versilian Studios, Ben Burnes, rubberduck, Kenney, CDDA CC-Sounds, AntumMT, Moodist, Blanket, Noisekun, Red Eclipse, OpenClonk ขอบคุณผู้บันทึกเสียงทุกท่าน'];
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r189=GL}catch(e){}
 try{(window.__GOPEN=window.__GOPEN||{}).r189=()=>{try{menu('คู่มือรอบ 189 เสียงประจำทุกการกระทำ ทุกไอเทม ทุกสถานที่',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}}}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-28',c:[C_SYS],gd:'r189',h:'เสียงประจำทุกการกระทำ ทุกไอเทม และบรรยากาศไม่ซ้ำกันทุกสถานที่ รอบ 189',b:L.slice()})}catch(e){}
 const TT='เสียงประจำทุกการกระทำ ทุกไอเทม ทุกสถานที่ รอบ 189';
 const put=()=>{try{const G=window.__GDX;if(!Array.isArray(G)||G.some(x=>x&&x[0]===TT))return 0;G.unshift([TT,L.slice()]);return 1}catch(e){return 0}};put();setTimeout(put,4000);
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(put())fx.push(['gd189','ใส่เรื่องรอบ 189 ในคู่มือละเอียดคืน'])}catch(e){}});
 /* ตัวตรวจรอบ 189 */
 const chk=()=>{const o=[];try{const A=AU(),K=A.KN||{},q=Q9();
   if(!X.man)o.push('เสียงประจำ: ตัวโหลดไม่ได้อ่านรายการ sfx189 ('+(X.miss||q.miss||'ไม่ทราบสาเหตุ')+')');
   else{if(X.t1&&!X.ok)o.push('เสียงประจำ: โหลด sfx189a.bin ไม่ได้ ('+(X.miss||'')+') ต้องมีไฟล์ข้างไฟล์เกม');
    const nI=Object.keys(I).filter(k=>!IT[k]);if(nI.length)o.push('เสียงประจำ: ไอเทมไม่มีเสียงของตัวเอง '+nI.length+' ชิ้น เช่น '+nI.slice(0,3).join(' '));
    const sets=Object.values(IT);if(new Set(sets).size!==sets.length)o.push('เสียงประจำ: ไอเทมใช้เสียงซ้ำกัน');
    if(X.ok){let bad=0;sets.forEach(c=>{const L9=A.knExp?A.knExp(c):[];if(!L9.length)bad++});if(bad)o.push('เสียงประจำ: เสียงไอเทมหาไฟล์ไม่เจอ '+bad+' ชิ้น')}
    const B=M.beds||{},nz=Z.filter(z=>!B[z.id]);if(nz.length)o.push('เสียงประจำ: สถานที่ไม่มีลูปบรรยากาศ '+nz.length+' แห่ง เช่น '+nz.slice(0,3).map(z=>z.id).join(' '));
    const bn=Object.values(B).map(b=>b[0]);if(new Set(bn).size!==bn.length)o.push('เสียงประจำ: ลูปบรรยากาศซ้ำกัน');
    if(A.PLA){const miss=Object.values(IT).filter(c=>!A.PLA[c]||!(A.ACTREG||[]).includes(c));if(miss.length)o.push('เสียงประจำ: รหัสเสียงไอเทมไม่ได้ลงทะเบียนให้คนรอบตัว '+miss.length)}
    if(q.err)o.push('เสียงประจำ: รวมชุดเสียงพลาด '+q.err+' ครั้ง');if(Q.err)o.push('เสียงประจำ: เล่นเสียงไอเทมพลาด '+Q.err+' ครั้ง')}
   const n=NEWS.find(x=>x&&x.gd==='r189'),p=NEWS.find(x=>x&&x.gd==='r188');if(!n)o.push('รอบ 189: ไม่มีข่าว');else if(p&&n.id<=p.id)o.push('รอบ 189: ข่าวรอบ 189 ไม่ได้อยู่หลังข่าวรอบ 188');
   if(!window.__GOPEN||typeof window.__GOPEN.r189!=='function')o.push('รอบ 189: ไม่มีคู่มือละเอียด')}catch(e){o.push('รอบ 189 ตัวตรวจพัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 189 ตัวตรวจพัง '+e.message]}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m))});
 window.__R189={chk,Q,snd,ui:id=>useItem(id),ad:(id,q)=>add(id,q),cnt:cnt9,inv:()=>S.inv.map(a=>a.id+':'+a.q).slice(0,30),wpn:()=>S.wpn};
})()}catch(e){console.error('R189',e);try{bugLog('รอบ 189','เสียงประจำไม่สำเร็จ: '+e)}catch(x){}}

/* ===== รอบ 190 (29 พ.ย. 2569) แก้เสียงอสูรรอบ 189: เสียงประจำอสูรต้องเป็นเสียงสัตว์จริงตรงหน้าที่ (ร้อง จู่โจม เจ็บ ตาย หายใจ) ห้ามเสียงฝีเท้า คาถา ม้า ต้นไม้ หีบ หน้ากระดาษ
   อสูรที่ยังไม่มีเสียงประจำที่ถูกต้อง ใช้เสียงชุดเดิมของตระกูลอสูร / เตรียมเสียงประจำล่วงหน้า / ไฟล์ในโฟลเดอร์ sounds/sounds ===== */
try{(()=>{const AU=()=>window.__AUDIO||{};
 const RX=/^r_(wolf|bear|boar|cat|rat|snake|troll|drag|croc|zom|dem|demb|drg|lion|bigcat|wolfking|giant)_(call|atk|hurt|die|br)_\d+$/;
 const al=()=>{try{return window.__SFXX189.man.al||{}}catch(e){return {}}};
 const vok=()=>{try{return window.__SFXX189.man.vok||{}}catch(e){return {}}};/* รอบ 191: เสียงที่ตรวจชื่อไฟล์ต้นฉบับแล้ว [หน้าที่, ต้นฉบับ] */
 const okT=(tg,t)=>{if(!tg)return false;const m=RX.exec(tg);if(m)return m[2]===t;const w=vok()[tg];return !!w&&w[0]===t};
 const badMv=()=>{const o=[];try{const MV=window.__Q9MV||{},A=al();Object.keys(MV).forEach(k=>{const v=MV[k]||{};Object.keys(v).forEach(t=>{const tg=A['r_'+v[t]+'_1'];if(!okT(tg,t))o.push(k+'.'+t)})})}catch(e){o.push('อ่านไม่ได้')}return o};
 const L=['แก้เสียงอสูรที่รอบ 189 ใส่ผิด อสูรบางตัวเคยร้องเป็นเสียงฝีเท้า เสียงม้า เสียงคาถา เสียงต้นไม้ลั่น เสียงเปิดหีบ หรือเสียงพลิกหน้ากระดาษ และบางตัวเสียงสลับกัน เช่น ตอนตายกลับได้ยินเสียงหายใจ',
  'ตอนนี้อสูรทุกตัวร้อง จู่โจม ร้องเจ็บ ร้องตาย และหายใจ ด้วยเสียงสัตว์จริงที่ตรงกับการกระทำนั้น อสูรที่ยังไม่มีเสียงประจำของตัวเองที่ถูกต้อง ใช้เสียงเดิมของตระกูลอสูรนั้น',
  'เสียงร้องครั้งแรกของอสูรไม่เงียบแล้ว เกมเตรียมเสียงไว้ก่อนตั้งแต่เข้าเขต ถ้ายังเตรียมไม่เสร็จจะได้ยินเสียงเดิมของอสูรตัวนั้นไปก่อน',
  'เสียงสร้างบัญชีใหม่ เสียงนั่งสมาธิ เสียงฆ่าบอส เสียงตาย และเสียงได้ใจยุทธ์ กลับมาใช้ไฟล์เสียงของตัวเองแล้ว'];
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r190=GL}catch(e){}
 try{(window.__GOPEN=window.__GOPEN||{}).r190=()=>{try{menu('คู่มือรอบ 190 แก้เสียงอสูร',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}}}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-29',c:[C_SYS],gd:'r190',h:'แก้เสียงอสูรร้องผิด และเสียงร้องครั้งแรกไม่เงียบ รอบ 190',b:L.slice()})}catch(e){}
 const TT='แก้เสียงอสูรร้องผิด รอบ 190';
 const put=()=>{try{const G=window.__GDX;if(!Array.isArray(G)||G.some(x=>x&&x[0]===TT))return 0;G.unshift([TT,L.slice()]);return 1}catch(e){return 0}};put();setTimeout(put,4000);
 /* ตัวซ่อม: ถ้ามีเสียงประจำอสูรที่ผิดหน้าที่หลุดเข้ามา ถอดออก อสูรตัวนั้นกลับไปใช้เสียงเดิม */
 const fixMv=()=>{let n=0;try{const MV=window.__Q9MV||{},A=al();Object.keys(MV).forEach(k=>{const v=MV[k]||{};Object.keys(v).forEach(t=>{const tg=A['r_'+v[t]+'_1'];if(!okT(tg,t)){delete v[t];n++}});if(!Object.keys(v).length)delete MV[k]})}catch(e){}return n};
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(put())fx.push(['gd190','ใส่เรื่องรอบ 190 ในคู่มือละเอียดคืน']);const n=fixMv();if(n)fx.push(['mv190','ถอดเสียงอสูรที่ผิดหน้าที่ '+n+' เสียง กลับไปใช้เสียงเดิม'])}catch(e){}});
 const chk=()=>{const o=[];try{const A=AU(),X=window.__SFXX189||{};
   if(X.man){const b=badMv();if(b.length)o.push('เสียงอสูร: เสียงประจำไม่ใช่เสียงสัตว์ที่ตรงหน้าที่ '+b.length+' เสียง เช่น '+b.slice(0,3).join(' '));
    if(A.MVOX&&A.rs){let e=0;Object.keys(A.MVOX).forEach(k=>{const v=A.MVOX[k];['call','atk','hurt','die','br'].forEach(t=>{if(v[t]&&!A.rs(v[t]).length)e++})});if(e)o.push('เสียงอสูร: หน้าที่เสียงไม่มีไฟล์ '+e+' หน้าที่')}}
   if(A.SPA&&(A.SPA.err|0)>50)o.push('เสียงอสูร: เล่นเสียงพลาด '+A.SPA.err+' ครั้ง');
   const n=NEWS.find(x=>x&&x.gd==='r190'),p=NEWS.find(x=>x&&x.gd==='r189');if(!n)o.push('รอบ 190: ไม่มีข่าว');else if(p&&n.id<=p.id)o.push('รอบ 190: ข่าวรอบ 190 ไม่ได้อยู่หลังข่าวรอบ 189');
   if(!window.__GOPEN||typeof window.__GOPEN.r190!=='function')o.push('รอบ 190: ไม่มีคู่มือละเอียด')}catch(e){o.push('รอบ 190 ตัวตรวจพัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 190 ตัวตรวจพัง '+e.message]}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m));try{const A=AU(),R=A.ROLE||{};['register','bosskill','die','achv','starting'].forEach(r=>{const u=(R[r]&&R[r].urls)||[];if(u.some(x=>/^sounds\/(?!sounds\/)/.test(x)))is.push('รอบ 190: เสียง '+r+' ชี้ไฟล์นอกโฟลเดอร์ sounds/sounds')})}catch(e){is.push('รอบ 190 ตัวตรวจลึกพัง '+e.message)}});
 window.__R190={chk,badMv,fixMv,okT};
})()}catch(e){console.error('R190',e);try{bugLog('รอบ 190','แก้เสียงอสูรไม่สำเร็จ: '+e)}catch(x){}}

/* ===== รอบ 191 (29 พ.ย. 2569) อสูร 30 ชนิดได้เสียงของตัวเอง 44 เสียง จากไฟล์ที่ตรวจชื่อต้นฉบับแล้ว (sfx189.vok) หน้าที่ตามชื่อไฟล์ต้นฉบับ
   roar growl howl monster troll bug = ร้องประจำตัว / attack = จู่โจม / hurt = เจ็บ / die = ตาย / breath nose = หายใจ หน้าที่ที่ไม่มีไฟล์ตรงใช้เสียงเดิมของตระกูล ===== */
try{(()=>{const AU=()=>window.__AUDIO||{},X=()=>window.__SFXX189||{};
 const L=['อสูร 30 ชนิดได้เสียงของตัวเองเพิ่ม 44 เสียง ทุกเสียงตรวจชื่อไฟล์ต้นฉบับแล้วว่าเป็นเสียงร้อง จู่โจม เจ็บ ตาย หรือหายใจ ตรงกับการกระทำ',
  'แมงมุมเงามืดไร้แสง ราชินีแมงมุมเงามืดไร้แสง แมงมุมใยดาวกลืนแสง ราชินีแมงมุมใยความว่าง และแมงป่องโลหิตยักษ์ ร้องเป็นเสียงแมลงของตัวเอง เดิมยืมเสียงงูและจระเข้',
  'มารในดินแดนลับและเทพมารโบราณใต้ผนึก มีเสียงคำราม จู่โจม เจ็บ ตาย และหายใจของตัวเอง ได้ยินชัดว่าตัวไหนเป็นตัวไหน',
  'มังกร 4 ตัว ราชสีห์ 5 ตัว หมาไนทะเลหัวหน้าฝูง ราชาหมาป่าคลื่นทะเล พญาวานรหินดำร่างยักษ์ หมีบอส 2 ตัว และพญางูเก้าเศียรเทพแปลงกาย ได้เสียงประจำตัวเพิ่ม',
  'การกระทำที่ยังไม่มีเสียงของตัวเอง ใช้เสียงเดิมของตระกูลอสูรนั้น'];
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r191=GL}catch(e){}
 try{(window.__GOPEN=window.__GOPEN||{}).r191=()=>{try{menu('คู่มือรอบ 191 เสียงประจำอสูร',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}}}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-29',c:[C_SYS],gd:'r191',h:'อสูร 30 ชนิดได้เสียงของตัวเอง รอบ 191',b:L.slice()})}catch(e){}
 const TT='อสูร 30 ชนิดได้เสียงของตัวเอง รอบ 191';
 const put=()=>{try{const G=window.__GDX;if(!Array.isArray(G)||G.some(x=>x&&x[0]===TT))return 0;G.unshift([TT,L.slice()]);return 1}catch(e){return 0}};put();setTimeout(put,4000);
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(put())fx.push(['gd191','ใส่เรื่องรอบ 191 ในคู่มือละเอียดคืน'])}catch(e){}});
 const chk=()=>{const o=[];try{const x=X(),M=x.man;if(!M)return o;const V=M.vok||{},al=M.al||{},MV=window.__Q9MV||{},A=AU();
   const own={};Object.keys(MV).forEach(k=>Object.keys(MV[k]||{}).forEach(t=>{const tg=al['r_'+MV[k][t]+'_1'];if(tg&&V[tg])(own[tg]=own[tg]||[]).push(k+'.'+t)}));
   const two=Object.keys(own).filter(t=>own[t].length>1);if(two.length)o.push('เสียงประจำอสูร: เสียงเดียวมีเจ้าของหลายตัว '+two.length+' เสียง เช่น '+own[two[0]].join(' '));
   if(x.ok&&A.KN){const K=A.KN,miss=Object.keys(V).filter(t=>!K.url[t]);if(miss.length)o.push('เสียงประจำอสูร: ไฟล์ที่ตรวจแล้วหาไม่เจอ '+miss.length+' เสียง เช่น '+miss.slice(0,3).join(' '))}
   const n=NEWS.find(y=>y&&y.gd==='r191'),p=NEWS.find(y=>y&&y.gd==='r190');if(!n)o.push('รอบ 191: ไม่มีข่าว');else if(p&&n.id<=p.id)o.push('รอบ 191: ข่าวรอบ 191 ไม่ได้อยู่หลังข่าวรอบ 190');
   if(!window.__GOPEN||typeof window.__GOPEN.r191!=='function')o.push('รอบ 191: ไม่มีคู่มือละเอียด')}catch(e){o.push('รอบ 191 ตัวตรวจพัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 191 ตัวตรวจพัง '+e.message]}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m))});
 window.__R191={chk};
})()}catch(e){console.error('R191',e);try{bugLog('รอบ 191','เสียงประจำอสูรไม่สำเร็จ: '+e)}catch(x){}}
/* ===== รอบ 192 (29 พ.ย. 2569 ผู้บงการสั่ง "เช็คดูดีๆว่าเสียงไหนไม่ตรงกับหน้าที่อีก แล้วก็หาเสียงเวลาเดินชนผนังมาด้วย ให้มีทุกที่ ห้ามซ้ำกัน ย้ำข้อมูลจริง")
   กฎเสียงชนผนัง (ห้ามละเมิด): 1) ทุกสถานที่ในเกม (ทุกเขต ทุกห้อง ทุกชั้นเรือเหาะ ทุกดินแดนลับ) มีเสียงชนผนังของตัวเอง ทั้งชุดไม่ซ้ำกับที่ไหนเลย
   2) เสียงตามวัสดุจริงของผนัง: ไม้ ไม้ไผ่ ไม้บานใหญ่ เรือเหาะ หิน ถ้ำ กำแพงเมือง กำแพงสำนัก เหล็ก หยก น้ำแข็ง น้ำลึก โคลน ลาวา พุ่มไม้ ลมบนฟ้า ม่านพลังดินแดนลับ
   3) ผนังด้านนอกอาคาร = ผนังเดียวกับโถงในอาคารนั้น ใช้เสียงเดียวกัน / ขอบหน้าผาตอนปีนเขามีเสียงประจำภูเขาแต่ละลูก / ชนคนเป็นเสียงไหล่กระทบเสื้อผ้า / ปีนต่อไม่ได้เป็นเสียงเท้ากระแทกพื้น
   4) ผสมจากเสียงบันทึกจริงที่ตรวจชื่อไฟล์ต้นฉบับแล้วเท่านั้น ตัดช่วง ปรับความดัง ไม่ดัดเสียง ไม่สังเคราะห์ ที่มาของทุกไฟล์อยู่ใน sfx189.src192
   5) คนรอบตัว (30 ก้าว) ได้ยินชุดเดียวกับเจ้าของ รหัส wb ประจำสถานที่ wc ประจำภูเขา pbump climbno ส่งไม่ถี่กว่า 0.7 วินาที
   6) ไฟล์เสียงชนผนังมีเจ้าของผู้เดียว ไม่ใช้ร่วมกับไอเทม ประตู วิชา อสูร บรรยากาศ
   7) กฎหมวด 30 ข้อ 2: เสียงยังถอดรหัสไม่เสร็จ รอแล้วเล่นเสียงของตัวเอง ไม่เอาเสียงชนเดิมมาแทน (ใช้เสียงเดิมเฉพาะตอนระบบนี้พังทั้งระบบ)
   ข้อมูล sfx189.wb192 = {p:{สถานที่:[[ไฟล์,ความดัง,เวลาเริ่ม]...]}, cliff:{ชื่อภูเขา:[...]}, x:{pbump,climbno}} ไฟล์อยู่ใน sfx192a.bin
   เสียงไม่ตรงหน้าที่ที่แก้ในรอบนี้ แก้ที่ต้นฉบับ: ตัวจ่ายเสียง sfxPlayer / ไอเทมที่เปลี่ยนเสียง sfx189.al และ it192 / ความดังไอเทม sfx189.ig192 / หน้าที่เสียง sfx189.knb ===== */
function wbHit(id,k,alt){try{if(window.__WB192)return window.__WB192.hit(id,k,alt)}catch(e){}try{sfx('bump')}catch(e){}return false}
function wbCliff(){try{if(window.__WB192)return window.__WB192.cliff()}catch(e){}try{sfx('bump')}catch(e){}return false}

//#endregion [game 002360]

//#region [game 002370] รอบ 226: D.n = ป้ายของรหัสเสียงชนที่ไม่ใช่เขต
try{(()=>{const AU=()=>window.__AUDIO||{},EN=()=>HOOK.eng2,XX=()=>window.__SFXX189||{},MM=()=>XX().man||{};
 const D=MM().wb192||{},PL=D.p||{},CL=D.cliff||{},EX=D.x||{},SRC=MM().src192||{},IT2=MM().it192||{};
 const h6=s=>{let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return ('00000'+(h%2176782336).toString(36)).slice(-6)};
 const CD={},CC={};Object.keys(PL).forEach(id=>{CD[id]='wb'+h6(id)});Object.keys(CL).forEach(n=>{CC[n]='wc'+h6(n)});
 const ST={n:0,cl:0,pb:0,cn:0,wait:0,nof:0,err:0,last:'',reg:0,regN:0,role:0,pk:0,unk:0};
 const KNo=()=>AU().KN||{url:{},buf:{}};
 const have=L=>Array.isArray(L)&&L.length>0&&L.every(e=>!!KNo().url[e[0]]);
 /* ป้ายหน้าที่ในคลังเสียงและผู้บันทึกเสียง (ใส่ตั้งแต่เริ่ม คลังเสียงจึงไม่ขึ้นว่าสำรอง) */
 try{const U=window.__KNUSE=window.__KNUSE||[],seen={};const lab=(n,t)=>{if(!seen[n]){seen[n]=1;U.push([n,t])}};
  Object.keys(PL).forEach(id=>PL[id].forEach(e=>lab(e[0],(D.n&&D.n[id])?String(D.n[id]):'เสียงชนผนังของ '+((Z.find(z=>z.id===id)||{}).n||id))));/* รอบ 226: D.n = ป้ายของรหัสเสียงชนที่ไม่ใช่เขต */Object.keys(CL).forEach(k=>CL[k].forEach(e=>lab(e[0],'ขอบหน้าผา'+k)));
  (EX.pbump||[]).forEach(e=>lab(e[0],'เดินชนคน ไหล่กระทบเสื้อผ้า'));(EX.climbno||[]).forEach(e=>lab(e[0],'ปีนต่อไม่ได้ เท้ากระแทกพื้น'));
  ((MM().knb||{}).summit||[]).forEach(n=>lab(n,'ถึงยอดเขา ลมพัดแรง'));((MM().knb||{}).windh||[]).forEach(n=>lab(n,'ลมพัดบนที่สูง'));
  const al9=MM().al||{},it9=MM().it||{};Object.keys(it9).forEach(k=>{const t=al9['r_'+it9[k]+'_1'];if(t&&I[k])lab(t,'เสียงประจำไอเทม '+I[k].n)});
  const KB=AU().KNBY;if(KB)Object.keys(SRC).forEach(n=>{if(!KB[n]&&SRC[n]&&SRC[n][1])KB[n]=String(SRC[n][1])})}catch(e){ST.err++}
 /* ลงทะเบียนรหัสให้คนรอบตัว เฉพาะรหัสที่ไฟล์เสียงมาครบแล้ว (ชุด sfx192a.bin โหลดต่อจากชุดแรกทันที) */
 const REG={};
 const reg=()=>{try{const A=AU(),R=A.ACTREG,PA=A.PLA,PR=A.PLR,PW=A.PLW;if(!Array.isArray(R)||!PA)return 0;let n=0;const S0=new Set(R);
   const one=(c,L)=>{if(REG[c]||!have(L))return;if(!S0.has(c)){R.push(c);S0.add(c)}PA[c]=L.map(e=>[[e[0]],Math.min(1.2,e[1]),e[2]]);if(PR)PR[c]=30;if(PW)PW[c]=.6;REG[c]=1;n++};
   Object.keys(PL).forEach(id=>one(CD[id],PL[id]));Object.keys(CL).forEach(k=>one(CC[k],CL[k]));if(EX.pbump)one('pbump',EX.pbump);if(EX.climbno)one('climbno',EX.climbno);
   ST.regN+=n;ST.reg++;return n}catch(e){ST.err++;ST.last='ลงทะเบียน '+e.message;return 0}};
 /* หน้าที่เสียงที่ไฟล์อยู่ในชุด sfx192a.bin (ถึงยอดเขา ลมยอดเขา) เปลี่ยนเป็นเสียงลมจริงทันทีที่ชุดเสียงมาถึง */
 const ROLEFIX={summit:(MM().knb||{}).summit||[],windh:(MM().knb||{}).windh||[]};
 const roleFix=()=>{let n=0;try{const RO=AU().ROLE,K=KNo(),KB=AU().KNB;if(!RO)return 0;Object.keys(ROLEFIX).forEach(r=>{const L=ROLEFIX[r].filter(x=>K.url[x]);const R=RO[r];if(!R||!L.length)return;const cur=(R.kn||[]).map(e=>e&&e.kn).join('|');if(cur===L.join('|'))return;R.kn=L.map(x=>({u:K.url[x],d:K.dur[x],kn:x,kg:.75}));R.urls=[];R.vars=[];if(KB)KB[r]=L.slice();n++})}catch(e){ST.err++}ST.role+=n;return n};/* ตาราง KNB เปลี่ยนตามด้วย (ตัวตรวจรอบ 95 เทียบสองที่นี้) */
 /* เล่นชุดเสียงของเจ้าของ: ยังถอดรหัสไม่เสร็จ ขอถอดแล้วลองใหม่ทุก 0.12 วินาที ไม่เกิน 4 ครั้ง (เสียงของตัวเองเท่านั้น) */
 const playL=(L,tr)=>{const e=EN();if(!e||!e.c())return false;if(!have(L)){ST.nof++;return false}let miss=0;L.forEach(x=>{if(!e.buf(x[0])){miss++;e.want(x[0])}});
  if(miss){ST.wait++;if((tr|0)<4)setTimeout(()=>{try{playL(L,(tr|0)+1)}catch(x){ST.err++}},120);return true}
  let ok=false;L.forEach(x=>{if(e.env(x[0],{g:Math.min(1.2,x[1]),at:x[2],att:.003,rel:.05,bus:'skill'}))ok=true});return ok};
 const LT={};
 const mp=c=>{try{if(REG[c]&&HOOK.mpAct)HOOK.mpAct(c)}catch(e){}};
 const hit=(id,k,alt)=>{try{if(!PL[id]&&alt&&PL[alt])id=alt;if(!id||!PL[id]){ST.unk++;ST.last='ไม่มีเสียงชนผนังของ '+id;try{sfx('bump')}catch(x){}return false}/* สถานที่ที่ไม่มีข้อมูล (ตัวตรวจรายงาน) ใช้เสียงชนเดิม */
   const now=Date.now();if(now-(LT[id]||0)<300)return true;LT[id]=now;/* ชนรัว: เสียงเดียวต่อ 0.3 วินาที เหมือนเดิม */
   playL(PL[id]);ST.n++;ST.lastId=id;ST.lastK=k||'';mp(CD[id]);return true}catch(e){ST.err++;ST.last=String(e&&e.message||e);return false}};
 const cliff=()=>{try{const p=peakAt(S.x,S.y),n=p&&CL[p.n]?p.n:null;if(!n){const z=zoneAt(S.x,S.y);return hit(z&&z.id,'cliff')}const now=Date.now();if(now-(LT['c:'+n]||0)<300)return true;LT['c:'+n]=now;
   playL(CL[n]);ST.cl++;mp(CC[n]);return true}catch(e){ST.err++;return false}};
 const fixed=(k,key)=>{try{const L=EX[k];if(!L)return false;const now=Date.now();if(now-(LT[key]||0)<300)return true;LT[key]=now;playL(L);ST[key]++;mp(k);return true}catch(e){ST.err++;return false}};
 const pb=()=>fixed('pbump','pb'),cn=()=>fixed('climbno','cn');
 /* เตรียมถอดรหัสล่วงหน้าทุก 2.5 วินาที (ไม่แซงคิวเสียงที่ต้องใช้ทันที): เขตที่ยืนอยู่ อาคารใกล้ตัว ภูเขาที่กำลังปีน เสียงชนคน เสียงปีนไม่ได้ */
 const prep=()=>{try{if(document.hidden||!window.__GAME_OK)return;const A=AU(),K=KNo();if(!A.knWant||!K.pack)return;const z=zoneAt(S.x,S.y);if(!z)return;const ids=[z.id];
   try{SOLID.forEach(s=>{if(s&&s.id&&Math.abs(S.x-(s.x0+s.x1)/2)<45&&Math.abs(S.y-(s.y0+s.y1)/2)<35)ids.push(s.id)})}catch(x){}
   const W=[];ids.forEach(id=>(PL[id]||[]).forEach(x=>W.push(x[0])));
   try{if(altFix()>0){const p=peakAt(S.x,S.y);if(p&&CL[p.n])CL[p.n].forEach(x=>W.push(x[0]))}}catch(x){}
   (EX.pbump||[]).concat(EX.climbno||[]).forEach(x=>W.push(x[0]));W.forEach(n=>{if(K.url[n]&&!K.buf[n])A.knWant(n)})}catch(e){}};
 setInterval(prep,2500);
 /* ชุดเสียงมาถึงทีหลัง: ตัวรับชุดเสียงของรอบ 189 เรียกรายการ onPackH ต่อ (ลงทะเบียนรหัสและเปลี่ยนหน้าที่เสียงทันที) */
 try{const X=XX();(X.onPackH=X.onPackH||[]).push(pi=>{ST.pk++;reg();roleFix()})}catch(e){}
 reg();roleFix();setTimeout(()=>{reg();roleFix()},3000);
 /* ข่าว คู่มือ */
 const L=['เดินชนผนังมีเสียงแล้วทุกที่ และไม่ซ้ำกันเลยสักที่ ทุกเขต ทุกห้อง ทุกชั้นเรือเหาะ และทุกดินแดนลับ รวม '+Object.keys(PL).length+' แห่ง เป็นเสียงบันทึกจริงที่ผสมตามวัสดุของผนังที่นั่น',
  'ผนังไม้ในบ้านและร้านเป็นเสียงกระแทกไม้ ห้องไม้ไผ่เบาและกลวงกว่า โถงใหญ่ทุ้มกว่า เรือเหาะได้ยินไม้เรือลั่นตาม ถ้ำ ห้องหิน กำแพงเมือง และกำแพงสำนักเป็นหินกับเสียงกระแทกทึบ โรงหลอมและคลังสมบัติเป็นเหล็ก วังหยกเป็นเสียงหยกกังวาน',
  'ข้างนอก ขอบเกาะและริมน้ำเป็นเสียงน้ำเพราะเป็นน้ำลึก บึงเป็นเสียงโคลน ป่าเป็นเสียงชนต้นไม้กับพุ่มไม้ ทุ่งเป็นเสียงพุ่มไม้ ภูเขาเป็นหิน ลานลาวาเป็นหินกับลาวาเดือด บนฟ้าเป็นลมตีกลับ ดินแดนลับเป็นม่านพลังผลักกลับ',
  'เดินชนผนังด้านนอกของร้านหรือสมาคม ได้ยินเสียงเดียวกับชนผนังในโถงของที่นั่น เพราะเป็นผนังเดียวกัน ปีนเขาแล้วถึงขอบหน้าผาได้ยินเสียงหินของภูเขาลูกนั้น '+Object.keys(CL).length+' ลูกไม่เหมือนกันเลย',
  'เดินชนคนเป็นเสียงไหล่กระทบเสื้อผ้า ไม่ใช่เสียงชนผนังแล้ว กดปีนแต่ปีนต่อไม่ได้เป็นเสียงเท้ากระแทกพื้น คนรอบตัวในระยะ 30 ก้าวได้ยินเสียงชนของเจ้าเป็นเสียงเดียวกัน',
  'แก้เสียงไม่ตรงหน้าที่: ออกจากสำนักเดิมได้ยินเสียงตาย ตอนนี้เป็นเสียงปิดประตู ถูกเพื่อนรักษาเดิมได้ยินเสียงยิงปราณ ตอนนี้เป็นเสียงวิชารักษา บริจาคหิน ได้เบี้ยหวัด และขายสินค้าสมาคมเดิมเป็นเสียงซื้อของ ตอนนี้เป็นเสียงเหรียญไหล',
  'เสียงที่เคยเงียบกลับมามีเสียง: รับและส่งภารกิจสำนักเป็นเสียงม้วนคัมภีร์ ล้างวิญญาณได้ค่าเต็มเป็นเสียงกระดิ่ง เปลี่ยนหมวดปุ่ม A เป็นเสียงสวิตช์ ผู้ติดตามมาข้างกายและถูกเรียกตัวเป็นเสียงพลังเคลื่อนย้าย ฝังวิญญาณอุปกรณ์เป็นเสียงกลอนโลหะลงช่อง มอบชุดให้ผู้อาวุโสหรือศิษย์เป็นเสียงสวมใส่',
  'ลุกจากสมาธิเป็นเสียงเสื้อผ้าขยับ เดิมเป็นเสียงธงสะบัด ถึงยอดเขาเป็นเสียงลมพัดแรงตามที่เกมบอก เดิมเป็นเสียงปลดกลอน ลมพัดบนที่สูงเป็นเสียงลมจริง ลมพัดใบไม้เป็นเสียงลมพัดต้นไม้ หมอยาทำงานเป็นเสียงมีดสับสมุนไพร',
  'ไอเทม '+Object.keys(IT2).length+' ชิ้นได้เสียงใหม่ที่ตรงกับของจริงตามชื่อไฟล์ต้นฉบับ เช่น โอสถเป็นเสียงขวดและเม็ดยา สมุนไพรเป็นเสียงใบไม้ ชุดผ้าเป็นเสียงผ้า เกราะเหล็กเป็นเสียงโลหะ แร่เป็นเสียงหิน ยันต์และตำราเป็นเสียงกระดาษ ทุกชิ้นยังเป็นเสียงของตัวเองไม่ซ้ำกัน และความดังของเสียงไอเทมใกล้เคียงกันแล้ว',
  'ที่มาของเสียงใหม่: FilmCow, Kenney, คลัง CC0 ของ lavenderdotpet และ Versilian Studios (VCSL) ขอบคุณผู้บันทึกเสียงทุกท่าน'];
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r192=GL}catch(e){}
 try{(window.__GOPEN=window.__GOPEN||{}).r192=()=>{try{menu('คู่มือรอบ 192 เสียงชนผนังทุกที่ และเสียงที่ตรงหน้าที่',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}}}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-29',c:[C_SYS,C_FIX],gd:'r192',h:'เดินชนผนังมีเสียงทุกที่ไม่ซ้ำกัน และแก้เสียงที่ไม่ตรงหน้าที่ รอบ 192',b:L.slice()})}catch(e){}
 const TT='เสียงชนผนังทุกที่ และเสียงที่ตรงหน้าที่ รอบ 192';
 const put=()=>{try{const G=window.__GDX;if(!Array.isArray(G)||G.some(x=>x&&x[0]===TT))return 0;G.unshift([TT,L.slice()]);return 1}catch(e){return 0}};put();setTimeout(put,4000);
 /* ตัวตรวจ: ส่วนที่ไม่เปลี่ยนระหว่างเล่นคิดครั้งเดียว (ตัวซ่อมสั่งคิดใหม่ได้) ส่วนสถานะการโหลดตรวจทุกรอบ */
 const ONCE={v:null,zn:0};
 const once=()=>{if(ONCE.v&&ONCE.zn===Z.length)return ONCE.v;const o=[];ONCE.zn=Z.length;try{const M=MM();
   if(!M.wb192){o.push('เสียงชนผนัง: ไม่มีข้อมูล wb192');return ONCE.v=o}
   const nz=Z.map(z=>z.id).filter(id=>!PL[id]);if(nz.length)o.push('เสียงชนผนัง: สถานที่ไม่มีเสียงชนผนัง '+nz.length+' แห่ง เช่น '+nz.slice(0,3).join(' '));
   const sg={};let dup=0;Object.keys(PL).forEach(id=>{if(/^mw\d+_/.test(id))return;const s=PL[id].map(e=>e[0]).sort().join('|');if(sg[s])dup++;sg[s]=1});/* รอบ 226: รหัสเสียงชนตามสิ่งที่ชนในโลกปัจจุบัน (mw1_สิ่งที่ชน) ไม่ใช่สถานที่ สิ่งที่เป็นวัสดุเดียวกันใช้เสียงเดียวกันได้ตามที่ผู้บงการเลือก ตัวตรวจ au_bump26 ของโลกปัจจุบันตรวจแทน */if(dup)o.push('เสียงชนผนัง: ชุดเสียงซ้ำกัน '+dup+' แห่ง');
   const cds=Object.values(CD).concat(Object.values(CC));if(new Set(cds).size!==cds.length)o.push('เสียงชนผนัง: รหัสคนรอบตัวซ้ำกัน');if(cds.some(c=>!/^w[bc][a-z0-9]{6}$/.test(c)))o.push('เสียงชนผนัง: รหัสรูปแบบผิด');
   const np=PEAKS.filter(p=>p&&!CL[p.n]);if(np.length)o.push('เสียงชนผนัง: ภูเขาไม่มีเสียงขอบหน้าผา '+np.length+' ลูก เช่น '+np[0].n);
   const nsol=SOLID.filter(s=>s&&!PL[s.id]);if(nsol.length)o.push('เสียงชนผนัง: อาคารไม่มีเสียงผนังด้านนอก '+nsol.length+' หลัง');
   let bad=0;const all=[];Object.keys(PL).forEach(id=>PL[id].forEach(e=>{all.push(e[0]);if(!(e[1]>0&&e[1]<=1.2)||!(e[2]>=0&&e[2]<1))bad++}));Object.keys(CL).forEach(k=>CL[k].forEach(e=>all.push(e[0])));(EX.pbump||[]).concat(EX.climbno||[]).forEach(e=>all.push(e[0]));
   if(bad)o.push('เสียงชนผนัง: ความดังหรือเวลาเริ่มผิด '+bad+' จุด');
   const nosrc=[...new Set(all)].filter(n=>!SRC[n]);if(nosrc.length)o.push('เสียงชนผนัง: ไฟล์ไม่มีบันทึกที่มาของเสียง '+nosrc.length+' ไฟล์');
   /* ไฟล์มีเจ้าของผู้เดียว: ไฟล์ชนผนังห้ามเป็นเสียงของไอเทม หน้าที่เสียงอื่น หรือชุดเสียงต่อกัน */
   const own=new Set(all),al=M.al||{};const itU=Object.keys(al).filter(a=>own.has(al[a]));if(itU.length)o.push('เสียงชนผนัง: ไฟล์ซ้ำกับเสียงไอเทมหรือชื่อแฝง '+itU.length+' ไฟล์');
   const RO=AU().ROLE||{};let rU=0;Object.keys(RO).forEach(r=>{(RO[r].kn||[]).concat(RO[r].knf||[]).forEach(e=>{if(e&&own.has(e.kn))rU++})});if(rU)o.push('เสียงชนผนัง: ไฟล์ซ้ำกับหน้าที่เสียงอื่น '+rU+' ไฟล์');
   const SQ=AU().SEQ||{};let sU=0;Object.keys(SQ).forEach(k=>(SQ[k]||[]).forEach(a=>{if(a&&own.has(a[0]))sU++}));if(sU)o.push('เสียงชนผนัง: ไฟล์ซ้ำกับเสียงต่อกัน '+sU+' ไฟล์');
   /* ไอเทม: ทุกชิ้นมีเสียงของตัวเองไม่ซ้ำกัน ชิ้นที่เปลี่ยนเสียงต้องมีที่มาตรวจแล้ว */
   const ALL={};let tn=0;Object.keys(M.it||{}).forEach(k=>{const t=al['r_'+M.it[k]+'_1'];if(!t){tn++;return}(ALL[t]=ALL[t]||[]).push(k)});if(tn)o.push('เสียงไอเทม: ไอเทมไม่มีชื่อแฝงเสียง '+tn+' ชิ้น');
   const two=Object.keys(ALL).filter(t=>ALL[t].length>1);if(two.length)o.push('เสียงไอเทม: ไฟล์เดียวมีไอเทมหลายชิ้น '+two.length+' ไฟล์ เช่น '+ALL[two[0]].join(' '));
   const nsr=Object.keys(IT2).filter(k=>!IT2[k]||!(M.it||{})[k]);if(nsr.length)o.push('เสียงไอเทม: ไอเทมที่เปลี่ยนเสียงไม่มีที่มาหรือไม่มีในเกม '+nsr.length+' ชิ้น');
   const IG=M.ig192||{};const gb=Object.keys(IG).filter(k=>!(IG[k]>=.5&&IG[k]<=1.9));if(gb.length)o.push('เสียงไอเทม: ค่าความดังผิด '+gb.length+' ชิ้น');
   ONCE.v=o}catch(e){o.push('รอบ 192 ตัวตรวจพัง '+e.message);ONCE.v=o}return o};
 const chk=()=>{const o=once().slice();try{const X=XX(),K=KNo(),A=AU(),Q=window.__Q9X||{};
   if(MM().wb192&&X.blob&&X.blob[1]&&K.pack){const miss=Object.keys(PL).filter(id=>!have(PL[id]));if(miss.length)o.push('เสียงชนผนัง: ชุดเสียงมาแล้วแต่ไฟล์หาไม่เจอ '+miss.length+' แห่ง');
    const nr=Object.keys(PL).filter(id=>!REG[CD[id]]);if(nr.length)o.push('เสียงชนผนัง: รหัสคนรอบตัวยังไม่ได้ลงทะเบียน '+nr.length+' แห่ง');
    const ap=Object.keys(Q.alp||{});if(ap.length)o.push('เสียงไอเทม: ชุดเสียงมาแล้วแต่ยังผูกเสียงไม่ครบ '+ap.length+' ชิ้น');
    const RO=A.ROLE||{};Object.keys(ROLEFIX).forEach(r=>{const L9=ROLEFIX[r];if(L9.length&&L9.every(x=>K.url[x])&&!(RO[r]&&(RO[r].kn||[]).some(e=>e&&L9.includes(e.kn))))o.push('เสียง'+(r==='summit'?'ถึงยอดเขา':'ลมบนที่สูง')+': ยังไม่ได้เปลี่ยนเป็นเสียงลมจริง')})}
   const PA=A.PLA||{},RG=A.ACTREG||[];let lost=0;Object.keys(REG).forEach(c=>{if(!PA[c]||!RG.includes(c))lost++});if(lost)o.push('เสียงชนผนัง: รหัสหลุดจากทะเบียนคนรอบตัว '+lost+' รหัส');
   if(ST.err>20)o.push('เสียงชนผนัง: เล่นเสียงพลาดหลายครั้ง '+ST.err+' '+ST.last);
   if(typeof wbHit!=='function'||typeof wbCliff!=='function')o.push('เสียงชนผนัง: ตัวเรียกเสียงหาย');
   const n=NEWS.find(x=>x&&x.gd==='r192'),p=NEWS.find(x=>x&&x.gd==='r191');if(!n)o.push('รอบ 192: ไม่มีข่าว');else if(p&&n.id<=p.id)o.push('รอบ 192: ข่าวรอบ 192 ไม่ได้อยู่หลังข่าวรอบ 191');
   if(!window.__GOPEN||typeof window.__GOPEN.r192!=='function')o.push('รอบ 192: ไม่มีคู่มือละเอียด')}catch(e){o.push('รอบ 192 ตัวตรวจพัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 192 ตัวตรวจพัง '+e.message]}});
 /* ตัวซ่อม: ลงทะเบียนรหัสที่หลุด ผูกเสียงไอเทมที่ค้าง เปลี่ยนหน้าที่เสียงที่ยังค้าง ใส่คู่มือคืน */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(put())fx.push(['gd192','ใส่เรื่องรอบ 192 ในคู่มือละเอียดคืน']);
   const A=AU(),PA=A.PLA||{},RG=A.ACTREG||[];let lost=0;Object.keys(REG).forEach(c=>{if(!PA[c]||!RG.includes(c)){delete REG[c];lost++}});const n=reg();if(lost||n)fx.push(['wb192','ลงทะเบียนเสียงชนผนังให้คนรอบตัวคืน '+Math.max(lost,n)+' รหัส']);
   if(window.__Q9AL){const q=window.__Q9AL();if(q)fx.push(['al192','ผูกเสียงไอเทมที่ค้างอยู่ '+q+' ชิ้น'])}
   if(roleFix())fx.push(['rf192','เปลี่ยนเสียงถึงยอดเขาและลมบนที่สูงเป็นเสียงลมจริง'])}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{ONCE.v=null;chk().forEach(m=>is.push(m));
  try{const src=String(move);if(!/wbHit\(/.test(src)||!/wbCliff\(/.test(src))is.push('เสียงชนผนัง: การเดิน (move) ไม่ได้เรียกเสียงชนผนังประจำสถานที่');if(!/sfx\('pbump'\)/.test(src))is.push('เสียงชนผนัง: ชนคนยังใช้เสียงชนผนัง')}catch(e){is.push('รอบ 192 ตัวตรวจลึกพัง '+e.message)}});
 window.__WB192={hit,cliff,pb,cn,PL,CL,EX,CD,CC,ST,REG,reg,roleFix,prep,chk,once,ROLEFIX,playL};
})()}catch(e){console.error('R192',e);try{bugLog('รอบ 192','เสียงชนผนังไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002370]

//#region [game 002440] รอบ 199 (4 ธ.ค. 2569 ผู้บงการ: "ได้ยินเขาโดนตี ได้ยินเสียงเขาร้อง แต่ว่าไม่เจอ ไปช่ว…
/* ===== รอบ 199 (4 ธ.ค. 2569 ผู้บงการ: "ได้ยินเขาโดนตี ได้ยินเสียงเขาร้อง แต่ว่าไม่เจอ ไปช่วยตีก็ไม่เจอ ต้องให้เขาตีเองมันถึงจะตาย" "สัตว์อสูรไง")
   ระบบหลักอยู่ที่ต้นฉบับ (ค้นคำ รอบ 199): โมดูลอสูรร่วม SM199 ต่อจากตาราง BOSSREQ, bsStep, bsTick, hitMon, kill, monAttack, ฟันซ้ำ, ฟาดวิญญาณ, สัตว์อสูรตี, เลือดไหล,
   respawn, resetMon, terrOf, แต้มสงครามสำนัก, ตัวนับกระต่ายสองจุด
   บล็อกนี้: ตัวตรวจ CHK ตัวซ่อม __R5FXH ตัวตรวจตอนเริ่ม __R5DGH ข่าว F5 คู่มือ U คำแนะนำ
   ไม่มีช่องใหม่ในฐานข้อมูล ไม่มีค่าใหม่ในเซฟ ไม่มีปุ่มใหม่ ไม่มีเสียงใหม่ (เสียงอสูรล้ม mdie และรหัสการกระทำ mkill เดิม) ===== */
try{(()=>{
 const Q=window.__R199={err:0,last:'',fix:0};
 const er=(w,e)=>{Q.err++;Q.last=w+': '+String(e&&(e.message||e)).slice(0,90);try{bugLog('รอบ 199',Q.last)}catch(x){}};
 const SM=()=>window.__SM199||null;
 const TT='อสูรร่วมกัน: เห็นและช่วยตีอสูรที่กำลังสู้กับคนอื่น รอบ 199';
 const onl=()=>{try{const M=HOOK.vc().MP;return !!(M&&M.ready&&!M.failed&&M.rt&&!window.__MP_OFF&&!window.__DUP&&M.auth&&M.auth.currentUser)}catch(e){return false}};
 const BAD=/undefined|NaN|\[object|ผู้พัฒนา|ผู้ดูแลเกม|กฎฐานข้อมูล/;
 const pubBad=b=>{if(!Array.isArray(b)||typeof b[0]!=='string'||!/^m~/.test(b[0]))return '';const M=SM();
  if(!M||!M.RX.test(b[0])||b[0].length>40)return 'รหัสอสูรที่ส่งผิดรูป '+String(b[0]).slice(0,40);
  if(!(Number.isFinite(b[1])&&b[1]>=0&&b[1]<=4e8))return 'ความเสียหายที่ส่งเกินช่วง';
  if(!(Number.isFinite(b[2])&&b[2]>=0&&b[2]<=4e12))return 'เวลาล้มที่ส่งเกินช่วง';
  if(b[3]!==2)return 'รุ่นข้อมูลที่ส่งผิด';return ''};
 const chk=()=>{const o=[];try{
   const M=SM();if(!M){o.push('อสูรร่วม: ระบบไม่พร้อม');return o}
   ['eng','tick','pub','nrw','odie','clr','seen','soc'].forEach(f=>{if(typeof M[f]!=='function')o.push('อสูรร่วม: ไม่มีส่วน '+f)});
   const now=Date.now(),q=M.Q;
   if(M.PX.size>M.MAX)o.push('อสูรร่วม: ตัวแทนเกิน '+M.MAX+' ตัว ('+M.PX.size+')');
   M.PX.forEach(m=>{if(!m)return;if(!m.prx||!m.tmp||typeof m.sbid!=='string'||!M.RX.test(m.sbid))o.push('อสูรร่วม: ตัวแทนผิดรูป '+String(m&&m.k));
    if(m.dead&&!m.gone&&now-m.dead>30000)o.push('อสูรร่วม: ตัวแทนที่ล้มแล้วค้างเกิน 30 วินาที '+String(m.k));
    if(!m.gone&&now-(m.mkT||now)>960000)o.push('อสูรร่วม: ตัวแทนค้างเกิน 16 นาที '+String(m.k))});
   const chkSet=s=>s.forEach(m=>{if(m&&M.bossK(m.k))o.push('อสูรร่วม: บอส '+m.k+' ได้รหัสอสูรร่วม (บอสต้องใช้ระบบร่วมล้มบอสเดิม)')});chkSet(M.EG);chkSet(M.PX);
   const pb=pubBad(window.__BDNOW);if(pb)o.push('อสูรร่วม: '+pb);
   if(onl()&&navigator.onLine!==false&&q.tk>0&&now-(q.tkT||now)>15000)o.push('อสูรร่วม: ตัวซิงก์หยุดทำงานเกิน 15 วินาที');
   if(q.tkMs>30)o.push('อสูรร่วม: ตัวซิงก์ใช้เวลา '+Math.round(q.tkMs)+' มิลลิวินาที เกิน 30');
   if(q.err>5)o.push('อสูรร่วม: ผิดพลาด '+q.err+' ครั้ง '+q.last);
   if(!Array.isArray(M.RMQ))o.push('อสูรร่วม: ไม่มีคิวลบบันทึก');else if(M.RMQ.length>150)o.push('อสูรร่วม: คิวลบบันทึกค้าง '+M.RMQ.length+' รายการ');
   const n2=NEWS.find(x=>x&&x.gd==='r199'),p2=NEWS.find(x=>x&&x.gd==='r198');if(!n2)o.push('รอบ 199: ไม่มีข่าว');else if(p2&&n2.id<=p2.id)o.push('รอบ 199: ข่าวรอบ 199 ไม่ได้อยู่หลังข่าวรอบ 198');
   if(!window.__GOPEN||typeof window.__GOPEN.r199!=='function')o.push('รอบ 199: ไม่มีคู่มือละเอียด');
   if(Array.isArray(window.__GDX)&&!window.__GDX.some(x=>x&&x[0]===TT))o.push('รอบ 199: ไม่มีหัวข้อในคู่มือ U');
   if(DAILY_ANN.length>9000)o.push('รอบ 199: ประกาศประจำวันยาวเกินไป');
   if(Q.err>5)o.push('รอบ 199: ผิดพลาด '+Q.err+' ครั้ง '+Q.last);
  }catch(e){o.push('รอบ 199 ตัวตรวจพัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 199 ตัวตรวจพัง '+e.message]}});
 /* ---------- ข่าว คู่มือ ---------- */
 const L=()=>['แก้แล้ว อสูรที่กำลังโจมตีผู้เล่นคนอื่น ท่านมองเห็นและเข้าไปช่วยตีได้แล้ว เดิมได้ยินเสียงเพื่อนโดนตีและร้องเจ็บ แต่หาอสูรตัวนั้นไม่เจอ ตีช่วยไม่ได้ ต้องให้เจ้าตัวตีเองมันจึงตาย',
  'สาเหตุ อสูรในโลกเกิดแยกในเครื่องของแต่ละคน อสูรที่ไล่ตีเพื่อนจึงมีอยู่แค่ในเครื่องของเพื่อน เครื่องของท่านไม่มีตัวนั้นเลย',
  'ตอนนี้ อสูรที่กำลังสู้กับผู้เล่นคนไหน คนรอบตัวในแผนที่เดียวกันระยะ 45 ก้าว เห็นอสูรตัวนั้นยืนอยู่ข้างผู้เล่นคนนั้น เกมบอกว่าอสูรอะไรกำลังสู้กับใคร อยู่ทางไหน ไม่เกินหนึ่งครั้งทุก 10 วินาที',
  'หาอสูรตัวนั้นได้เหมือนอสูรทั่วไป กด Shift O เช็คอสูรรอบตัวและล็อกเป้าตัวที่ใกล้ที่สุด ลูกศรซ้ายขวาสลับเป้า กด Shift A เดินตามไปตี กด F เช็กเลือด ได้ยินเสียงเท้าของมันที่ตัวมัน',
  'เลือดอสูรลดร่วมกัน ทุกคนเห็นเลือดเท่ากัน ใครตีก็ลด อสูรล้มพร้อมกันทุกเครื่อง ได้ยินเสียงอสูรล้มที่ตัวมัน ถ้าอสูรที่ท่านร่วมสู้ถูกคนอื่นตีปิด เกมบอกทุกครั้ง',
  'ทุกคนที่ตีได้ถึงสิบเปอร์เซ็นต์ของเลือดอสูร ได้แต้มฝึกฝนและของตกเต็มทุกคน เหมือนร่วมล้มบอส ไม่ว่าใครเป็นคนตีปิด ความเสียหายจากศิษย์ ผู้ติดตาม และสัตว์อสูรของท่านนับเป็นของท่าน',
  'ตีไม่ถึงสิบเปอร์เซ็นต์ ไม่ได้แต้มและของตก เกมบอกเหตุผล สู้อยู่คนเดียวทุกอย่างเหมือนเดิม ได้รางวัลเต็ม อสูรเกิดใหม่ตามเวลาเดิม',
  'ใช้ได้ทุกที่ที่มีอสูรทั่วไป รวมทั้งสัตว์อสูรคลั่งและดินแดนลับ ยกเว้นสงครามสำนัก ในสงครามสำนักต่างคนต่างมีอสูรของตัวเองเหมือนก่อนรอบ 199 ไม่มีใครเห็นหรือตีอสูรของคนอื่น แต้มสงครามสำนักจึงเป็นของคนที่ล้มอสูรของตัวเองและทีมของเขาเสมอ',
  'บอสยังใช้ระบบร่วมล้มบอสเดิม อสูรในโลกใบเล็กใช้ร่วมกันอยู่แล้ว ส่วนคฤหาสน์ สำนักส่วนตัว และเรือเหาะเป็นที่ส่วนตัว ไม่มีอสูรของคนอื่นเข้ามา',
  'ทุกคนต้องใช้เกมรุ่นล่าสุดจึงเห็นอสูรของกันและกัน ถ้าเพื่อนยังไม่เห็นอสูรที่ท่านสู้อยู่ ให้เพื่อนรีเฟรชหน้าเกม'];
 try{GUIDE.r199=()=>L().map(t=>({t}))}catch(e){}
 const openG=()=>{try{menu('คู่มือรอบ 199 เห็นและช่วยตีอสูรที่กำลังสู้กับคนอื่น',L().map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){er('คู่มือรอบ 199',e)}};
 try{(window.__GOPEN=window.__GOPEN||{}).r199=openG}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-12-04',c:[C_SYS],gd:'r199',h:'แก้แล้ว อสูรที่กำลังสู้กับผู้เล่นคนอื่น มองเห็นและเข้าไปช่วยตีได้ ใครตีถึงสิบเปอร์เซ็นต์ได้รางวัลเต็ม รอบ 199',b:L()})}catch(e){er('ข่าวรอบ 199',e)}
 const put=()=>{try{const G=window.__GDX;if(!Array.isArray(G)||G.some(x=>x&&x[0]===TT))return 0;G.unshift([TT,L()]);return 1}catch(e){return 0}};put();setTimeout(put,4000);
 try{TIPS.push('ได้ยินเพื่อนโดนอสูรตี เข้าไปใกล้ในระยะ 45 ก้าว เกมบอกว่าอสูรอะไรสู้กับเขาอยู่ทางไหน กด Shift O ล็อกเป้าแล้วช่วยตีได้ ใครตีถึงสิบเปอร์เซ็นต์ของเลือดอสูรได้แต้มและของตกเต็มทุกคน')}catch(e){}
 /* ---------- ตัวซ่อม (watchdog ทุก 3 วินาที) ---------- */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const M=SM();if(!M)return;const now=Date.now();
   M.PX.forEach(m=>{if(!m)return;if((m.dead&&now-m.dead>30000)||now-(m.mkT||now)>960000){M.rmPx(m,null);Q.fix++;fx.push(['sm199a','ตัวแทนอสูรร่วมค้าง ลบแล้ว'])}});
   const fixB=s=>s.forEach(m=>{if(m&&M.bossK(m.k)){if(M.MAP.get(m.sbid)===m)M.MAP.delete(m.sbid);delete m.sbid;M.EG.delete(m);M.PX.delete(m);Q.fix++;fx.push(['sm199b','บอสได้รหัสอสูรร่วมผิด ล้างแล้ว'])}});fixB(M.EG);fixB(M.PX);
   if(Array.isArray(M.RMQ)&&M.RMQ.length>150){M.RMQ.splice(0,M.RMQ.length-50);Q.fix++;fx.push(['sm199c','คิวลบบันทึกอสูรร่วมค้างยาว ตัดให้เหลือ 50 แล้ว'])}
   if(!window.__GOPEN||typeof window.__GOPEN.r199!=='function'){(window.__GOPEN=window.__GOPEN||{}).r199=openG;fx.push(['go199','ใส่คู่มือละเอียดรอบ 199 คืน'])}
   if(put())fx.push(['gd199','ใส่เรื่องรอบ 199 ในคู่มือละเอียดคืน'])}catch(e){er('ตัวซ่อม',e)}});
 /* ---------- ตัวตรวจตอนเริ่ม ---------- */
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m));try{const M=SM();if(!M)return;
   /* รหัสอสูรร่วมของทุกชนิดต้องถูกรูป ยาวไม่เกิน 40 และไม่ขึ้นต้น wb (ชื่อที่ระบบอื่นใช้) */
   let nk=0,bad=0;Object.keys(MD).forEach(k=>{if(!M.kindOK(k))return;nk++;const id=M.newId(k);if(!M.RX.test(id)||id.length>40||/^wb/.test(id))bad++});
   if(bad)is.push('อสูรร่วม: รหัสอสูร '+bad+' ชนิดผิดรูป');if(!nk)is.push('อสูรร่วม: ไม่มีอสูรชนิดใดใช้ร่วมกันได้');
   const nos={};MS.forEach(m=>{if(m&&MD[m.k]&&!M.bossK(m.k)&&!m.pw&&!m.tmp&&!M.kindOK(m.k))nos[m.k]=1});const nn=Object.keys(nos);if(nn.length)is.push('อสูรร่วม: อสูร '+nn.length+' ชนิดใช้ร่วมกันไม่ได้เพราะชื่อชนิดผิดรูป '+nn.slice(0,5).join(' '));
   /* อาณาเขตของตัวแทน 53 x 53 รอบจุดยืน (ไล่ได้ 24 ก้าวแล้วถอยกลับก่อนออกนอกเขต ไม่ถูกรีเซ็ตเลือดเต็ม) */
   try{const R=HOOK.aiTerr({k:'wolf',z:'x',tmp:1,prx:1,home:[100,100],x:100,y:100});if(!(Array.isArray(R)&&R[0]&&R[0][0]===74&&R[0][2]===126))is.push('อสูรร่วม: อาณาเขตของตัวแทนผิด')}catch(e){is.push('อสูรร่วม: ตรวจอาณาเขตตัวแทนไม่ได้')}
   /* จุดที่แก้ใน bsStep ต้องยังอยู่ (kill และ hitMon ถูกห่อโดยระบบอื่นอยู่แล้ว ตรวจด้วยชุดทดสอบหลายผู้เล่นแทน) */
   const src=f=>{try{return String(f)}catch(e){return ''}};
   if(!/SM199\.seen/.test(src(bsStep))||!/m\.sbid\?0\.1:0\.02/.test(src(bsStep)))is.push('อสูรร่วม: bsStep ไม่มีกติกาอสูรร่วม');
   /* ชุดแก้รอบ 199: ข้อความร่วมสังหารต้องเข้าหมวดเดียวกับข้อความสังหาร (เก็บประวัติ หมวดการต่อสู้ ลำดับการพูดแบบผลของเรา) */
   try{const T1='สังหาร ก ร่วมกับผู้ฝึกตนคนอื่น ได้แต้ม 1';if(!histKeep(T1)||histCats(T1)[0]!==8||!window.__SR||window.__SR.kind(T1)!=='mine')is.push('อสูรร่วม: ข้อความร่วมสังหารไม่เข้าหมวดสังหาร')}catch(e){is.push('อสูรร่วม: ตรวจข้อความร่วมสังหารไม่ได้')}
   L().forEach(x=>{if(typeof x!=='string'||!x||BAD.test(x))is.push('รอบ 199: ข้อความคู่มือเสีย')});
  }catch(e){is.push('รอบ 199 ตัวตรวจตอนเริ่มพัง '+e.message)}});
 window.__R199C={chk,L,TT,pubBad};
})()}catch(e){console.error('R199',e);try{bugLog('รอบ 199','ระบบอสูรร่วมไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002440]

//#region [game 002450] ชุดแก้รอบ 199 ครั้งที่สอง (5 ธ.ค. 2569 ผู้บงการสั่ง) 1 สงครามสำนักกลับเป็นแบบเดิม ต่…
/* ===== ชุดแก้รอบ 199 ครั้งที่สอง (5 ธ.ค. 2569 ผู้บงการสั่ง) =====
   1 สงครามสำนักกลับเป็นแบบเดิม ต่างคนต่างมีอสูรของตัวเอง (แก้ที่ SM199.privZ ต้นฉบับ เขต sw1 ถึง sw4 ไม่ใช้อสูรร่วม)
   2 ล้างข้อความประจำวัน F4 ใส่เรื่องบั๊กที่แก้รอบนี้ (DAILY_ANN กับ DAILY_REQ ที่เดียว) ถอดตัวตรวจข่าวเก่าในประกาศ 16 จุดที่ต้นทาง
   3 ตัวตรวจลูปบรรยากาศ (รอบที่ 5) ฟ้องผิดตอนเพิ่งข้ามเขตเปิดตั้งแต่รอบ 189 แก้ที่ตัวตรวจและตัวตั้งลูปต้นฉบับ (BED.zok)
   บล็อกนี้มีเฉพาะ ข่าว F5 คู่มือ U คำแนะนำ ตัวตรวจ CHK ตัวซ่อม __R5FXH ตัวตรวจตอนเริ่ม __R5DGH
   ไม่มีช่องใหม่ในฐานข้อมูล ไม่มีค่าใหม่ในเซฟ ไม่มีปุ่มใหม่ ไม่มีเสียงใหม่ ===== */
try{(()=>{
 const Q=window.__R199F={err:0,last:'',fix:0};
 const er=(w,e)=>{Q.err++;Q.last=w+': '+String(e&&(e.message||e)).slice(0,90);try{bugLog('ชุดแก้รอบ 199',Q.last)}catch(x){}};
 const SM=()=>window.__SM199||null;
 const TT='ชุดแก้บั๊กหลังรอบ 199: สงครามสำนักกลับเป็นแบบเดิม และแก้อีกสามเรื่อง';
 const BAD=/undefined|NaN|\[object|ผู้พัฒนา|ผู้ดูแลเกม|กฎฐานข้อมูล/;
 const swZ=z=>/^sw[1-4]$/.test(String(z||''));
 /* อสูรทุกตัวที่ระบบอสูรร่วมถืออยู่ (ตัวที่เราสู้ ตัวแทน และตัวในทะเบียน) */
 const held=M=>{const a=new Set();try{M.MAP.forEach(m=>{if(m)a.add(m)});M.EG.forEach(m=>{if(m)a.add(m)});M.PX.forEach(m=>{if(m)a.add(m)})}catch(e){}return a};
 const inSw=M=>{let n=0;held(M).forEach(m=>{if(!m.gone&&swZ(m.z)&&(m.sbid||m.prx))n++});return n};
 /* ---------- ข่าว คู่มือ ---------- */
 const L=()=>['รอบนี้เป็นชุดแก้บั๊กหลังรอบ 199 มีสี่เรื่อง ไม่มีระบบใหม่ ไม่มีปุ่มใหม่',
  'เรื่องที่หนึ่ง สงครามสำนักกลับเป็นแบบเดิม ต่างคนต่างมีอสูรของตัวเอง ท่านไม่เห็นและตีอสูรของคนอื่นไม่ได้ คนอื่นก็ไม่เห็นและตีอสูรของท่านไม่ได้ ล้มอสูรของตัวเองได้แต้มสงครามสำนักตามชั้น แต้มนับให้ท่านและทีมของท่านเหมือนก่อนรอบ 199',
  'สาเหตุ หลังรอบ 199 อสูรที่กำลังสู้กับใคร คนรอบตัวเข้าไปช่วยตีได้ ในสงครามสำนักแต้มสงครามจึงไปตกที่คนตีปิดคนเดียว เจ้าของอสูรไม่ได้แต้มสงคราม และถ้าคนตีปิดตีไม่ถึงสิบเปอร์เซ็นต์ของเลือดอสูร ไม่มีใครได้แต้มสงครามจากอสูรตัวนั้นเลย',
  'นอกสงครามสำนัก ยังเห็นและช่วยกันตีอสูรได้เหมือนรอบ 199 ทุกที่ รวมทั้งสัตว์อสูรคลั่งและดินแดนลับ ใครตีถึงสิบเปอร์เซ็นต์ของเลือดอสูรได้แต้มฝึกฝนและของตกเต็มทุกคน',
  'เรื่องที่สอง ตอนช่วยกันล้มอสูร ข้อความเป็น สังหาร ตามด้วยชื่ออสูร ร่วมกับผู้ฝึกตนคนอื่น ได้แต้ม เดิมขึ้นต้นว่า ร่วมล้ม เกมจึงไม่นับเป็นการสังหาร ไม่เก็บในประวัติข้อความ ไม่รวมในสรุปตอนสู้อัตโนมัติ และไม่อยู่ในหมวดเดียวกับข้อความสังหารตอนเลือกปิดเสียงข้อความ ตอนนี้นับครบทุกที่',
  'เรื่องที่สาม อสูรที่เกิดใหม่เร็ว เช่น กระต่าย เดิมทิ้งบันทึกการล้มค้างไว้จนกว่าท่านจะออกจากเกม ยิ่งเล่นนานยิ่งค้างมาก ตอนนี้เกมเก็บกวาดให้เองในไม่กี่วินาที',
  'เรื่องที่สี่ ปิดช่องที่เคยทำให้เปิดสงครามสำนักและดินแดนลับนอกเวลาได้ ตอนนี้ทั้งสองอย่างเปิดตามเวลาจริงและตามกิจกรรมพิเศษที่ประกาศเท่านั้น ทุกคนมีเวลาเก็บแต้มเท่ากัน',
  'ข้อความประจำวัน กด F4 เหลือเฉพาะข่าวของรอบนี้ ข่าวเก่าทั้งหมดยังอยู่ครบในบันทึกการอัพเดท กด F5'];
 try{GUIDE.r199f=()=>L().map(t=>({t}))}catch(e){}
 const openG=()=>{try{menu('คู่มือชุดแก้บั๊กหลังรอบ 199 สงครามสำนักกลับเป็นแบบเดิม',L().map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){er('คู่มือชุดแก้รอบ 199',e)}};
 try{(window.__GOPEN=window.__GOPEN||{}).r199f=openG}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-12-05',c:[C_FIX],gd:'r199f',h:'แก้บั๊กสี่เรื่อง สงครามสำนักกลับเป็นแบบเดิม ต่างคนต่างมีอสูรของตัวเอง ไม่มีใครแย่งแต้มสงครามได้ ชุดแก้รอบ 199',b:L()})}catch(e){er('ข่าวชุดแก้รอบ 199',e)}
 const put=()=>{try{const G=window.__GDX;if(!Array.isArray(G)||G.some(x=>x&&x[0]===TT))return 0;G.unshift([TT,L()]);return 1}catch(e){return 0}};put();setTimeout(put,4000);
 try{TIPS.push('ในสงครามสำนัก ต่างคนต่างมีอสูรของตัวเอง ล้มอสูรของตัวเองได้แต้มสงครามสำนักทุกตัว ไม่มีใครตีปิดแย่งแต้มได้ ส่วนนอกสงครามสำนักช่วยกันตีอสูรได้')}catch(e){}
 /* ---------- ตัวตรวจเบื้องหลัง (ทุก 4 วินาที) ---------- */
 const chk=()=>{const o=[];try{
   const M=SM();if(!M){o.push('ชุดแก้รอบ 199: ระบบอสูรร่วมไม่พร้อม');return o}
   for(let f=1;f<=4;f++)if(!M.privZ('sw'+f))o.push('สงครามสำนัก: ชั้น '+f+' ยังใช้อสูรร่วม ต้องต่างคนต่างมีอสูรของตัวเอง');
   if(M.privZ('sw')||M.privZ('sw5')||M.privZ('sw10')||M.privZ('xsw1')||M.privZ('')||M.privZ('re'))o.push('อสูรร่วม: ตัวกันเขตสงครามสำนักกันเกินเขต');
   const nb=inSw(M);if(nb)o.push('สงครามสำนัก: มีอสูรร่วมหรือตัวแทนอสูรในเขตสงคราม '+nb+' ตัว');
   if(!Array.isArray(DAILY_REQ)||!DAILY_REQ.length)o.push('ประกาศประจำวัน: ไม่มีรายการข้อความที่ต้องมี');else DAILY_REQ.forEach(p=>{if(typeof p!=='string'||!p||DAILY_ANN.indexOf(p)<0)o.push('ประกาศประจำวัน: ไม่มีข้อความ '+String(p).slice(0,30))});
   if(/undefined|NaN|\[object/.test(DAILY_ANN))o.push('ประกาศประจำวัน: ข้อความเสีย');
   const n2=NEWS.find(x=>x&&x.gd==='r199f'),p2=NEWS.find(x=>x&&x.gd==='r199');if(!n2)o.push('ชุดแก้รอบ 199: ไม่มีข่าว');else if(p2&&n2.id<=p2.id)o.push('ชุดแก้รอบ 199: ข่าวไม่ได้อยู่หลังข่าวรอบ 199');
   if(!window.__GOPEN||typeof window.__GOPEN.r199f!=='function')o.push('ชุดแก้รอบ 199: ไม่มีคู่มือละเอียด');
   if(Array.isArray(window.__GDX)&&!window.__GDX.some(x=>x&&x[0]===TT))o.push('ชุดแก้รอบ 199: ไม่มีหัวข้อในคู่มือ U');
   if(Q.err>5)o.push('ชุดแก้รอบ 199: ผิดพลาด '+Q.err+' ครั้ง '+Q.last);
  }catch(e){o.push('ชุดแก้รอบ 199 ตัวตรวจพัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['ชุดแก้รอบ 199 ตัวตรวจพัง '+e.message]}});
 /* ---------- ตัวซ่อม (watchdog ทุก 3 วินาที) ---------- */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const M=SM();
   if(M)held(M).forEach(m=>{if(m.gone||!swZ(m.z)||!(m.sbid||m.prx))return;
     if(m.prx)M.rmPx(m,null);else{M.clr(m);if(m.sbid){if(M.MAP.get(m.sbid)===m)M.MAP.delete(m.sbid);M.EG.delete(m);m.sbid=undefined}}
     Q.fix++;fx.push(['sw199f','อสูรในสงครามสำนักติดรหัสอสูรร่วม ล้างแล้ว'])});
   if(!window.__GOPEN||typeof window.__GOPEN.r199f!=='function'){(window.__GOPEN=window.__GOPEN||{}).r199f=openG;fx.push(['go199f','ใส่คู่มือละเอียดชุดแก้รอบ 199 คืน'])}
   if(put())fx.push(['gd199f','ใส่เรื่องชุดแก้รอบ 199 ในคู่มือละเอียดคืน'])}catch(e){er('ตัวซ่อม',e)}});
 /* ---------- ตัวตรวจตอนเริ่ม ---------- */
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m));try{const M=SM();if(!M)return;
   /* อสูรชนิดเดียวกัน: ในเขตสงครามสำนักใช้ร่วมไม่ได้และสร้างตัวแทนไม่ได้ นอกเขตยังใช้ร่วมได้ */
   const k0=Object.keys(MD).find(k=>M.kindOK(k));
   if(!k0)is.push('ชุดแก้รอบ 199: ไม่พบอสูรชนิดที่ใช้ร่วมกันได้');
   else{for(let f=1;f<=4;f++){if(M.ok({k:k0,z:'sw'+f}))is.push('สงครามสำนัก: อสูรชั้น '+f+' ยังใช้ร่วมกันได้');if(M.kOK('sw'+f,k0))is.push('สงครามสำนัก: ยังสร้างตัวแทนอสูรในชั้น '+f+' ได้')}
    if(!M.ok({k:k0,z:'re'}))is.push('อสูรร่วม: อสูรนอกสงครามสำนักใช้ร่วมกันไม่ได้')}
   const R=window.__R199C;if(R&&typeof R.L==='function'&&R.L().some(t=>/แต้มสงครามสำนักนับให้คนที่ตีปิด/.test(String(t))))is.push('คู่มือรอบ 199: ยังบอกว่าแต้มสงครามสำนักเป็นของคนตีปิด');
   /* ตัวตรวจลูปบรรยากาศต้องดูเวลาที่ตัวตั้งลูปเห็นว่าตรงล่าสุด (ไม่ฟ้องผิดตอนเพิ่งข้ามเขตเปิด) */
   try{const f=CHK.find(q=>/ลูปบรรยากาศไม่ตรงกับแผนที่ปัจจุบัน/.test(String(q)));if(!f||!/BED\.zok/.test(String(f)))is.push('เสียง: ตัวตรวจลูปบรรยากาศไม่มีตัวกันฟ้องผิดตอนข้ามเขต');const AU=window.__AUDIO;if(AU&&AU.BED&&!(AU.BED.zok>0))is.push('เสียง: ไม่มีเวลาที่ลูปบรรยากาศตรงกับเขตล่าสุด')}catch(e){is.push('เสียง: ตรวจตัวตรวจลูปบรรยากาศไม่ได้ '+e.message)}
   if(BAD.test(TT))is.push('ชุดแก้รอบ 199: หัวข้อคู่มือเสีย');
   L().forEach(x=>{if(typeof x!=='string'||!x||BAD.test(x))is.push('ชุดแก้รอบ 199: ข้อความคู่มือเสีย')});
  }catch(e){is.push('ชุดแก้รอบ 199 ตัวตรวจตอนเริ่มพัง '+e.message)}});
 window.__R199FC={chk,L,TT,inSw};
})()}catch(e){console.error('R199F',e);try{bugLog('ชุดแก้รอบ 199','ชุดแก้ครั้งที่สองไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002450]

//#region [game 002460] รอบ 205 (5 ธ.ค. 2569 ผู้บงการสั่ง "เสียงร้านเอาทุกอย่าง" และ "ต้องเสียงจริง เสียงของ…
/* ===== รอบ 205 (5 ธ.ค. 2569 ผู้บงการสั่ง "เสียงร้านเอาทุกอย่าง" และ "ต้องเสียงจริง เสียงของนั้นๆ") แก้ที่บล็อกดาวเหรินเจียนเดิม ไม่ห่อทับ
   เสียงร้านทุกเสียงเป็นเสียงบันทึกจริงของสิ่งนั้นเอง ไฟล์ใหม่ 58 ไฟล์ (ชุด r_s5 ฝังในชุดเสียงหลัก ที่มาอยู่ใน KNBY) ตาราง SND ใหม่ ตัวเล่น fxs ใหม่ (ซ้ายขวาตามที่นั่งของลูกค้า ขั้นชงชาใหม่ตัดหางเสียงขั้นเก่า)
   ที่นั่งของลูกค้า (c.seat) เสียงน้ำเดือดวนต่อเนื่อง (BL blSync) ลูกค้าเคาะถ้วยเมื่อรอนาน (c.tap) ลูกค้าเดินออกมีเสียง ทำนองดนตรีของโรงน้ำชาและเมือง (rjtea rjcity ใน MSTY และ musWant)
   ตัวตรวจ CHK ตัวซ่อม __R5FXH ตัวตรวจตอนเริ่ม __R5DGH ข่าว F5 คู่มือ U อยู่ก่อน Q.T ท้ายบล็อก ไม่มีช่องใหม่ในเซฟ ไม่มีปุ่มใหม่ ไม่มีช่องใหม่ในฐานข้อมูล ไม่มีไฟล์ .bin ใหม่ ===== */
/* ===== รอบ 202 (5 ธ.ค. 2569 ผู้บงการสั่ง "ทำโลกใหม่ต่อ") แก้ที่บล็อกดาวเหรินเจียนเดิม ไม่ห่อทับ
   ชาวเมืองมีชีวิต 8 คน (กฎเหล็กหมวด 5): มีกระเป๋าเงิน ของ ฝีมือ ความหิว ทำงานตามความขยัน ขายของ ซื้อของกิน ลงทุนฝึกฝีมือ ฐานะจึงต่างกันจริง ผู้เล่นทักทาย ให้ของขวัญ สะสมมิตรภาพ ฟังเรื่องราว
   ชาวเมืองแวะซื้อของที่กิจการของผู้เล่นเมื่อเจ้าของอยู่ในเกม (เจ้าของเขียนยอดซื้อในช่องของตัวเองตามขั้นตอนของผู้ซื้อทั่วไป ไม่มีช่องใหม่ในฐานข้อมูล ไม่ต้องวางกฎใหม่)
   สำนักจัดหางาน: ฝากตัวเป็นลูกมือ ได้ค่าแรงช่วงที่ไม่อยู่ในเกม สูงสุด 12 ชั่วโมงต่อครั้ง (ใช้เวลาเซิร์ฟเวอร์)
   โรงน้ำชา: ขยายแผง 3 ระดับ (ที่นั่ง 4 ถึง 7) ลูกค้าประจำ และเหตุการณ์ในร้าน 3 แบบ (บอกด้วยเสียง ไม่มีหน้าต่างเด้ง)
   ช่องใหม่ในเซฟ S.rj200: up wage pv hire seenT tf tfT (เซฟรอบ 201 ได้ค่าเริ่มต้นจาก mig เกมรุ่นรอบ 201 ที่ค้างในแคชไม่แตะช่องเหล่านี้) ===== */
/* ===== รอบ 201 (5 ธ.ค. 2569 ผู้บงการสั่ง "เปิดให้ผู้เล่นเข้าได้ ให้เหมือนชีวิตจริง มีการก่อตั้งธุรกิจ ผู้เล่นคนอื่นเข้าไปซื้อของหรือใช้บริการของร้านเขาได้ สร้างตัวป้องกันบั๊กและตัวแก้ไขจำนวนมากที่ใช้ได้จริง บั๊กที่เคยเกิดห้ามเกิดซ้ำ")
   แก้ที่ต้นฉบับของบล็อกรอบ 200 (บล็อกเดียวกัน ไม่ห่อทับ): เปิดดาวเหรินเจียนให้ทุกคน (OPEN=true เมนูเลือกโลกของผู้เล่นใหม่ทำงาน) อาชีพเพิ่ม 7 อย่าง (ปลูกดอกโบตั๋น เลี้ยงไหม เก็บสมุนไพร จัดดอกไม้ ทอผ้าตัดเย็บ ปรุงยา ค้าขาย) ของใหม่ 8 อย่าง
   ของกินเพิ่มแรงกาย (มีความอิ่มกันกินวน) ชุดผ้าไหมและช่อดอกไม้เพิ่มทิปแผงชา สมุดสะสม กิจการของผู้เล่น (จดทะเบียน วางของ ตั้งราคา ผู้เล่นอื่นซื้อได้แม้เจ้าของออฟไลน์ บริการอาบน้ำสมุนไพร)
   กิจการใช้ช่องฐานข้อมูลเดิม mapchat/rjbiz และ bossdmg/rj... ตามกฎรอบ 175 ไม่ต้องวางกฎใหม่ (รายละเอียดอยู่ที่หัวข้อกิจการของผู้เล่นในบล็อก)
   ทะเบียนตัวกันรอบ 201: กฎย่อยทีละข้อพร้อมตัวซ่อม ตัวกวาดข้อมูลทั้งเกม และข้อทดสอบตัวเองตอนเริ่มเกม (ท้ายบล็อก) ===== */
/* ===== รอบ 200 (5 ธ.ค. 2569 ผู้บงการสั่ง "โลกใหม่เอาแบบนี้ (เกมร้านกาแฟแนวเสียง) ต้องเดินไปไหนมาไหนได้ ต้องมีอะไรทำเยอะๆ ต้องมีหลายอาชีพ ผู้เล่นใหม่เลือกโลกได้ เริ่มทำได้เลยแล้วเอาลงเลย แต่อย่าเพิ่งเปิด ผู้พัฒนาเข้าได้คนเดียวก่อน")
   ดาวเหรินเจียน โลกของคนธรรมดา ชุดแรก เปิดเฉพาะบัญชีผู้พัฒนา (window.__RJ200.OPEN=false) ผู้เล่นทั่วไปเห็นแค่แท่นค่ายกลโบราณที่ยังหลับใหลในหมู่บ้านลำธารใส
   เขตใหม่ 2 เขต: rj1 เมืองหลินเจียง (601 x 601 ช่อง พิกัด 8000,40000) และ zrj_tea ภายในโรงน้ำชาสมาคม (ห้องจริง) ทั้งดาวเป็นเขตปลอดภัย เหาะไม่ได้ ใช้วิชาไม่ได้ (แก้ที่ต้นฉบับ canFly A.fly useSlot safeAt9)
   เสียง: ลูปบรรยากาศและเสียงชนผนังของเขตใหม่อยู่ในรายการ sfx189 (ชุดเสียงที่ 4 ไฟล์ sfx200a.bin) เสียงการกระทำใช้หมวดเสียงจริงเดิมที่ชื่อตรงหน้าที่ คนรอบตัวได้ยินด้วยรหัส rj...
   เงินของดาวนี้คืออีแปะ เก็บใน S.rj200 แยกจากเหรียญทองและหินวิญญาณ ยังแลกข้ามโลกไม่ได้ เซฟเก่าไม่มี S.rj200 = ยังไม่เคยมา (สร้างเมื่อเข้าดาวครั้งแรกเท่านั้น)
   ระบบ: ค่ายกลข้ามโลก ศาลาทะเบียนราษฎร์ ร้านชำ แผงรับซื้อ โรงน้ำชา (ซื้อของ เปิดแผง รับคำสั่ง ชงทีละขั้น เสิร์ฟ) เก็บใบชา ตัดไผ่ ตักน้ำ ตกปลา กุลีท่าเรือ คนส่งของ สมุดอาชีพ (ปุ่มขีดกลาง) เมนูเลือกโลกของผู้เล่นใหม่ (ยังปิด มีตัวอย่างให้ผู้พัฒนาดู)
   ไม่มีช่องใหม่ในฐานข้อมูล ไม่ต้องวางกฎใหม่ ตัวตรวจ CHK ตัวซ่อม __R5FXH ตัวตรวจตอนเริ่ม __R5DGH ข่าว F5 คู่มือ U อยู่ท้ายบล็อก ===== */
try{(()=>{
 const Q=window.__RJ200={v:202,OPEN:true,err:0,fix:0,kick:0,last:'',at:()=>false,ok:()=>false};
 const er=(w,e)=>{Q.err++;Q.last=w+' '+((e&&e.message)||e);try{bugLog('รอบ 200',Q.last)}catch(x){}};
 const X0=8000,Y0=40000,CW=600,TX0=8000,TY0=41500,TW=40,TH2=24,ZC='rj1',ZT='zrj_tea',CN='เมืองหลินเจียง',PN='ดาวเหรินเจียน',CUR='อีแปะ';
 const VG=[306,305];/* แท่นค่ายกลในหมู่บ้านลำธารใส */
 const ARR=[X0+300,Y0+301];/* จุดมาถึงในเมือง */
 if(!Z.some(z=>z.id===ZC))Z.push({id:ZC,n:CN+' '+PN,r:[X0,Y0,X0+CW,Y0+CW],b:0,safe:1,min:0,rj:1});
 if(!Z.some(z=>z.id===ZT))Z.push({id:ZT,n:'ภายในโรงน้ำชาสมาคม'+CN,r:[TX0,TY0,TX0+TW,TY0+TH2],b:0,safe:1,min:0,inn:1,rj:1});
 try{const F=window.__FZ77=window.__FZ77||{};F[ZC]='ถนนหินปูพื้น';F[ZT]='พื้นไม้โรงเตี๊ยม'}catch(e){er('พื้น',e)}
 try{if(typeof window.__ADDWATER==='function')window.__ADDWATER({id:'rj_river',n:'แม่น้ำหลินเจียง',t:'stream',w:5,mud:2,pts:[[X0+2,Y0+566],[X0+200,Y0+560],[X0+400,Y0+564],[X0+598,Y0+556]],loop:'r_lp_river_1',R:90,g:.5})}catch(e){er('แม่น้ำ',e)}
 const zNow=()=>{try{return zoneAt(S.x,S.y)||null}catch(e){return null}};
 const at=()=>{const z=zNow();return !!(z&&z.rj)};
 const ok=()=>{try{return !!(Q.OPEN||devAcct())}catch(e){return false}};
 Q.at=at;Q.ok=ok;
 const NF=n=>String(Math.floor(+n||0));
 const rnd=(a,b)=>a+Math.random()*(b-a),pickR=L=>L[Math.floor(Math.random()*L.length)];

 /* ---------- ข้อมูลในเซฟ ---------- */
 const XK=['tea','leaf','wood','fish','water','clay','peach','cook','pot','weave','port','mail','bloom','cocoon','herb','florist','tailor','med','trade'],GK=['leaf','wood','fish','water','clay','peach','grill','candy','cup','basket','bloom','cocoon','herb','bouquet','fbasket','cloth','robe','balm'],STK=['lj','jh','zao','ol','honey','mo','snack','coal','water'];
 const XN={tea:'ปรุงชา',leaf:'เก็บใบชา',wood:'ตัดไผ่',fish:'ตกปลา',water:'ตักน้ำ',clay:'ขุดดินเหนียว',peach:'เก็บลูกท้อ',cook:'ทำอาหาร',pot:'ปั้นถ้วยชา',weave:'สานไผ่',port:'กุลีท่าเรือ',mail:'คนส่งของ',bloom:'ปลูกดอกโบตั๋น',cocoon:'เลี้ยงไหม',herb:'เก็บสมุนไพร',florist:'จัดดอกไม้',tailor:'ทอผ้าตัดเย็บ',med:'ปรุงยา',trade:'ค้าขาย'};
 const GN={leaf:['ใบชาสด','ใบ',2],wood:['ไผ่ฟืน','ท่อน',2],fish:['ปลาแม่น้ำ','ตัว',9],water:['น้ำพุหวาน','ถัง',1],clay:['ดินเหนียว','ก้อน',2],peach:['ลูกท้อ','ลูก',3],grill:['ปลาย่างไม้ไผ่','ไม้',16],candy:['ท้อเชื่อม','ถ้วย',11],cup:['ถ้วยชาดินเผา','ใบ',15],basket:['ตะกร้าไผ่สาน','ใบ',12],bloom:['ดอกโบตั๋น','ดอก',3],cocoon:['รังไหม','รัง',4],herb:['สมุนไพรสด','กำ',3],bouquet:['ช่อดอกโบตั๋น','ช่อ',18],fbasket:['กระเช้าดอกไม้','กระเช้า',42],cloth:['ผ้าไหม','พับ',30],robe:['ชุดผ้าไหมปักลาย','ชุด',95],balm:['ยาหอมบำรุงกำลัง','ขวด',22]};/* ชื่อ ลักษณนาม ราคารับซื้อ */
 const MK={grill:{x:'cook',use:{fish:1,wood:1},sn:'flame',st:2},candy:{x:'cook',use:{peach:2,water:1},sn:'simmer',st:2},cup:{x:'pot',use:{clay:3,wood:2},sn:'clay',st:3},basket:{x:'weave',use:{wood:4},sn:'weave',st:2},bouquet:{x:'florist',use:{bloom:4},sn:'flower',st:2},fbasket:{x:'florist',use:{bloom:5,basket:1},sn:'flower',st:3},cloth:{x:'tailor',use:{cocoon:5},sn:'cloth',st:3},robe:{x:'tailor',use:{cloth:2,bloom:3},sn:'snip',st:4},balm:{x:'med',use:{herb:3,water:2},sn:'grind',st:2}};/* รอบ 205: เสียงตรงกับงาน (เดิมย่างปลาใช้เสียงต้มน้ำ ปั้นถ้วยใช้เสียงหินบด สาน ทอ จัดดอกไม้ใช้เสียงธงสะบัด) *//* ของที่ทำจากวัตถุดิบ: อาชีพ วัตถุดิบ เสียง แรงกาย */
 const SN={lj:'ใบชาหลงจิ่ง',jh:'ดอกเก๊กฮวยแห้ง',zao:'พุทราจีนแห้ง',ol:'ใบชาอูหลง',honey:'น้ำผึ้งป่า',mo:'ชาผงบดละเอียด',snack:'ขนมถั่วกวน',coal:'ถ่านไม้',water:'น้ำพุหวาน'};
 const PACK={lj:[10,30],jh:[10,34],zao:[10,38],ol:[10,60],honey:[10,30],mo:[5,50],snack:[10,40],coal:[10,12],water:[10,8]};/* จำนวนต่อห่อ ราคาต่อห่อ */
 const RKT=[0,30,100,250,600,1500,4000],RKN=['ฝึกหัด','มือใหม่','ชำนาญ','เชี่ยวชาญ','ช่างฝีมือ','ปรมาจารย์','ปรมาจารย์เลื่องชื่อ'];
 const rank=x=>{let r=1;for(let i=1;i<RKT.length;i++)if(x>=RKT[i])r=i+1;return r};
 /* ---------- รอบ 202: ข้อมูลของชาวเมือง สำนักจัดหางาน และโรงน้ำชาชุดขยาย ---------- */
 const PVK=['p0','p1','p2','p3','p4','p5','p6','p7','p8','p9'],HK=XK.filter(k=>k!=='trade'),HMAX=432e5,HMIN=6e5,REGN=5,UPG=[[400,20],[1200,45],[3000,70]];/* PVK ลูกค้าแผงชา 10 แบบ HK อาชีพที่ฝากตัวได้ HMAX ค่าแรงนับสูงสุด 12 ชั่วโมง HMIN ต้องไม่อยู่เกิน 10 นาที REGN ครั้งที่พอใจก่อนเป็นลูกค้าประจำ UPG ค่าขยายแผงและชื่อเสียงที่ต้องมี */
 const TFMAX=99999,TFTICK=30000,TFCATCH=1440,WLN=['ยากจน','พอมีพอกิน','มีอันจะกิน','ร่ำรวย'],WLT=[40,200,800],FLV=[0,60,180,400,700],FLN=['คนแปลกหน้า','คนรู้จัก','คนคุ้นเคย','มิตรสหาย','สหายสนิท'],FRW=[0,6,10,15,25];
 /* ชาวเมือง: id ชื่อ งาน ที่อยู่ จุดยืน (จากมุมเมือง) ของที่ทำ ชื่อของ ค่าของต่อหน่วยงาน ความขยัน 0 ถึง 1 เงินตั้งต้น ความอิ่มตั้งต้น รอบก่อนอยากซื้อของครั้งแรก รอบพักระหว่างอยากซื้อ ของขวัญที่ชอบ ของที่อยากซื้อจากแผงผู้เล่น คำทักสามระดับ คำพูดตอนอดอยาก คำรับของถูกใจ เรื่องราวสี่ตอน */
 const TFL=[
  {id:'lin',n:'ป้าหลิน แม่ค้าดอกไม้',role:'ตัดดอกโบตั๋นไปขายที่ตลาดทุกเช้า',at:'สวนโบตั๋นข้างวัดเมฆขาว',x:538,y:392,job:'bloom',v:3,dil:.85,c0:60,h0:70,w0:20,wcd:100,like:['candy','cup'],want:['basket','cup'],
   hi:['คนหน้าใหม่หรือ มาดูดอกโบตั๋นสิ ปีนี้บานงามนัก','อ้าว มาอีกแล้ว วันนี้ดอกไม้สดเชียว ลองดมดูสิ','มาก็ดีแล้วลูกเอ๊ย ป้าเก็บดอกงามที่สุดไว้ให้เจ้าดูก่อนใคร'],poor:'วันนี้ป้ายังไม่ได้กินอะไรเลย ดอกไม้ขายไม่ออกสักช่อ',ty:'ยิ้มกว้าง พูดว่า ของโปรดของป้าเลย เจ้าช่างใจดีจริง',
   story:['ป้าปลูกโบตั๋นมาสามสิบปี ตั้งแต่สามียังอยู่ เขาเป็นคนขุดแปลงแรกให้ป้า','ลูกสาวป้าแต่งงานไปอยู่เมืองเหนือ ส่งจดหมายมาปีละฉบับ ป้าอ่านไม่ออก ต้องให้บัณฑิตหลิวซืออ่านให้ฟังทุกครั้ง','โบตั๋นพุ่มสีม่วงหลังวัด ป้าปลูกไว้วันที่สามีจากไป ทุกปีมันบานตรงวันนั้นพอดี','ป้าไม่มีอะไรจะให้เจ้านอกจากคำนี้ ดอกไม้ไม่เคยรีบบาน แต่ก็ไม่เคยบานช้าเกินไป คนเราก็เหมือนกัน']},
  {id:'gao',n:'ลุงเกา คนตัดฟืน',role:'ตัดไผ่ที่ป่าไผ่ชายเมืองเหนือไปขายเป็นฟืน',at:'ป่าไผ่ชายเมืองเหนือ',x:128,y:152,job:'wood',v:4,dil:.6,c0:45,h0:55,w0:35,wcd:120,like:['grill','balm'],want:['balm','grill'],
   hi:['คนหน้าใหม่รึ เดินระวังเสี้ยนไผ่ตำเท้านะ','มาอีกแล้วรึ วันนี้ไผ่แห้งดี ฟันง่าย','สหายเอ๋ย นั่งพักตรงตอไม้นี่ก่อน ลุงมีเรื่องจะเล่า'],poor:'ขวานลุงบิ่น ฟันไผ่ไม่เข้า วันนี้เลยยังไม่มีข้าวตกถึงท้อง',ty:'หัวเราะเสียงดัง พูดว่า ถูกใจลุงนัก เจ้านี่รู้ใจคนแก่',
   story:['ลุงตัดไผ่มาตั้งแต่หนุ่ม มือด้านจนจับถ่านร้อนได้','สมัยก่อนลุงเป็นกุลีท่าเรือ แบกลังจนหลังเสีย เลยมาตัดไผ่แทน ไผ่ไม่เคยบ่นว่าลุงช้า','ลุงมีน้องชายคนหนึ่ง ออกเรือสินค้าไปเมื่อยี่สิบปีก่อน ไม่กลับมาอีกเลย ลุงยังไปยืนดูเรือเทียบท่าทุกวันปีใหม่','ขวานเล่มนี้พ่อของลุงให้ไว้ ถ้าวันหนึ่งลุงยกไม่ไหวแล้ว ลุงอยากให้คนที่รู้ค่าของมันรับไป']},
  {id:'yu',n:'อาอวี๋ ชาวประมงหนุ่ม',role:'ตกปลาที่ท่าน้ำริมแม่น้ำหลินเจียงไปขายตลาดเช้า',at:'ท่าน้ำตกปลาริมแม่น้ำหลินเจียง',x:312,y:546,job:'fish',v:5,dil:.8,c0:50,h0:80,w0:50,wcd:110,like:['candy','basket'],want:['basket','candy'],
   hi:['เบาเสียงหน่อย เดี๋ยวปลาตกใจหมด','อ้าว เจ้าเอง วันนี้น้ำนิ่ง ปลากินเบ็ดดี','สหายมาแล้ว นั่งสิ ข้าแบ่งเหยื่อให้ครึ่งหนึ่ง'],poor:'สามวันแล้วที่ปลาไม่กินเบ็ดเลย ท้องข้าร้องดังกว่าเสียงน้ำ',ty:'ตาเป็นประกาย พูดว่า ของชอบของข้าเลย เจ้ารู้ได้อย่างไร',
   story:['พ่อข้าเป็นชาวประมง ปู่ข้าก็เป็น ข้าว่ายน้ำเป็นก่อนเดินได้เสียอีก','ข้าเก็บเงินอยู่ อยากมีเรือของตัวเองสักลำ จะได้ออกไปกลางแม่น้ำที่ปลาตัวใหญ่อยู่','ข้าแอบชอบหลานเอ๋อร์ที่เรือนเลี้ยงไหม แต่ไม่กล้าบอก ทุกเช้าข้าเอาปลาตัวงามที่สุดไปวางไว้หน้าเรือนนาง','ถ้าวันหนึ่งข้ามีเรือ ข้าจะตั้งชื่อเรือตามคนที่เชื่อในตัวข้าตั้งแต่ข้ายังไม่มีอะไร เจ้าคือหนึ่งในนั้น']},
  {id:'chun',n:'เสี่ยวชุน สาวเก็บใบชา',role:'เก็บใบชาที่ไร่ชาเนินตะวันออกตั้งแต่ฟ้าสาง',at:'ไร่ชาเนินตะวันออก',x:470,y:172,job:'leaf',v:4,dil:.95,c0:30,h0:90,w0:65,wcd:100,like:['bouquet','cloth'],want:['bouquet','cloth'],
   hi:['สวัสดีเจ้าค่ะ ท่านมาเก็บใบชาเหมือนกันหรือ','ท่านมาอีกแล้ว วันนี้ยอดชาอ่อนเต็มเนินเลยเจ้าค่ะ','ท่านมาแล้ว ข้ารออยู่เลย มีเรื่องอยากเล่าให้ฟังเยอะ'],poor:'เมื่อคืนฝนตกหนัก ใบชาช้ำหมด ข้ายังไม่ได้กินอะไรเลยเจ้าค่ะ',ty:'ยิ้มจนตาหยี พูดว่า สวยเหลือเกิน ข้าชอบที่สุดเลยเจ้าค่ะ',
   story:['ข้าเก็บใบชาส่งโรงน้ำชาสมาคมทุกวัน มือข้าเลยหอมกลิ่นชาตลอด','แม่ข้าป่วย ข้าเก็บเงินค่ายาอยู่ หมอเฉินอี้ใจดี ยอมให้ผ่อน','ข้าฝันอยากมีแผงชาของตัวเองเหมือนท่าน แอบจำสูตรจากเถ้าแก่เนี้ยหวังได้สองสูตรแล้ว','ท่านเป็นคนแรกที่ถามว่าข้าฝันอะไร คนอื่นถามแค่ว่าวันนี้เก็บได้กี่ตะกร้า']},
  {id:'qian',n:'คุณชายเฉียน ลูกเศรษฐีตกอับ',role:'ลูกชายตระกูลพ่อค้าผ้าที่ล้มละลาย เก็บสมุนไพรขายบ้างเมื่อจำเป็น',at:'ตลาดเช้ากลางเมือง',x:276,y:338,job:'herb',v:3,dil:.2,c0:150,h0:60,w0:10,wcd:140,like:['robe','candy'],want:['robe','candy'],
   hi:['เจ้าเป็นใคร สมัยตระกูลข้ารุ่งเรือง คนแปลกหน้าต้องเข้าทางประตูหลัง','เจ้าอีกแล้ว เอาเถอะ อย่างน้อยเจ้าก็ยังทักข้า','มาแล้วรึสหาย นั่งสิ วันนี้ข้าจะไม่บ่นเรื่องเก่าแล้ว'],poor:'อย่ามองข้าอย่างนั้น ข้าแค่ลืมกินข้าว ไม่ใช่ไม่มีเงิน',ty:'ชะงักไปครู่หนึ่ง แล้วพูดเบาๆ ว่า นานแล้วที่ไม่มีใครให้ของดีอย่างนี้กับข้า',
   story:['ตระกูลเฉียนเคยมีร้านผ้าสิบสองสาขา ข้าไม่เคยต้องยกของหนักกว่าถ้วยชา','พ่อข้าเสียพนันจนหมดตัวในคืนเดียว เช้าวันรุ่ง คนที่เคยเรียกข้าว่าคุณชายเดินผ่านข้าเหมือนมองไม่เห็น','ข้าเก็บสมุนไพรไม่เก่ง มือพองทุกวัน แต่แม่ม่ายซูสอนข้าว่า มือพองดีกว่ามือแบ','ข้าเริ่มเข้าใจแล้วว่าเงินที่หาเองแม้น้อยก็หนักกว่าเงินที่พ่อให้ ขอบใจที่เจ้าไม่เคยหัวเราะเยาะข้า']},
  {id:'su',n:'แม่ม่ายซู คนขุดดินเหนียว',role:'ขุดดินเหนียวริมแม่น้ำส่งโรงเผาถ้วยชา เลี้ยงลูกสองคนลำพัง',at:'บ่อดินเหนียวริมแม่น้ำ',x:190,y:534,job:'clay',v:4,dil:.75,c0:55,h0:65,w0:80,wcd:120,like:['balm','grill'],want:['balm','wood'],
   hi:['มีธุระอะไรหรือ ข้ามือเปื้อนดิน ขออภัยที่ไม่ได้ไหว้','เจ้ามาอีกแล้ว ลูกข้าถามถึงเจ้าด้วย','มาเถอะ วันนี้ข้าต้มน้ำขิงไว้ แบ่งกันดื่ม'],poor:'ข้าให้ลูกกินก่อน ส่วนข้ายังไม่หิวหรอก จริงๆ นะ',ty:'รับไว้ด้วยสองมือ พูดว่า ของดีอย่างนี้ ข้าจะแบ่งให้ลูกด้วย ขอบใจจริงๆ',
   story:['สามีข้าเป็นช่างเผาถ้วย เตาระเบิดเมื่อสี่ปีก่อน ข้าเลยต้องหัดขุดดินเอง','ลูกชายคนโตอยากเป็นบัณฑิต ข้าขุดดินวันละร้อยก้อนเพื่อค่ากระดาษกับหมึก','คนในตลาดว่าข้าแข็งกระด้าง แต่ถ้าข้าอ่อน แล้วใครจะเลี้ยงลูกข้า','ถ้วยใบแรกที่ลูกสาวข้าปั้น เบี้ยวจนตั้งไม่ได้ ข้าเก็บไว้ข้างหมอน มันคือของมีค่าที่สุดในบ้าน']},
  {id:'bo',n:'เฒ่าโป๋ นักเล่านิทานตกงาน',role:'นักเล่านิทานที่เสียงแหบจนไม่มีใครจ้าง เก็บลูกท้อขายประทังชีวิต',at:'หน้าโรงน้ำชาสมาคม',x:350,y:348,job:'peach',v:3,dil:.3,c0:12,h0:35,w0:95,wcd:140,like:['grill','cup'],want:['cup','grill'],
   hi:['อยากฟังนิทานไหม อ้อ ไม่มีเหรียญก็ไม่เป็นไร ข้าเล่าไม่ไหวอยู่แล้ว','เจ้าอีกแล้ว คนฟังคนเดียวของข้า','สหายเอ๋ย มานั่งใกล้ๆ เสียงข้าเบา แต่เรื่องวันนี้ดีนัก'],poor:'ข้าเล่าเรื่องงานเลี้ยงของฮ่องเต้ได้ทั้งคืน แต่ท้องข้าว่างมาสองวันแล้ว',ty:'มือสั่น พูดว่า เจ้าจำได้ว่าข้าชอบสิ่งนี้ ไม่มีใครจำอะไรเกี่ยวกับข้ามานานแล้ว',
   story:['สมัยหนุ่ม ข้าเล่านิทานที่โรงน้ำชาสมาคม คนแน่นจนต้องยืนฟังนอกประตู','ข้าป่วยหนักอยู่ปีหนึ่ง หายแล้วเสียงไม่กลับมา เถ้าแก่เนี้ยหวังยังให้ข้านั่งมุมห้องดื่มชาโดยไม่คิดเงินจนทุกวันนี้','ข้าจำนิทานได้สามร้อยเรื่อง แต่ไม่มีลูกศิษย์สักคน เรื่องพวกนี้จะตายไปพร้อมข้า','เรื่องสุดท้ายที่ข้าอยากเล่า คือเรื่องของคนแปลกหน้าที่มานั่งฟังชายแก่เสียงแหบทุกวัน เรื่องนั้นจบดี']},
  {id:'lan',n:'หลานเอ๋อร์ สาวเลี้ยงไหม',role:'เลี้ยงหนอนไหมที่สวนหม่อน เก็บรังไหมส่งโรงทอผ้า',at:'เรือนเลี้ยงไหมสวนหม่อน',x:70,y:370,job:'cocoon',v:4,dil:.9,c0:40,h0:85,w0:110,wcd:110,like:['fbasket','candy'],want:['fbasket','bouquet'],
   hi:['ชู่ว เบาๆ นะเจ้าคะ หนอนไหมกำลังชักใย','ท่านมาอีกแล้ว หนอนไหมรุ่นนี้ตัวอ้วนดีเจ้าค่ะ','ท่านมาแล้ว ข้าเก็บใบหม่อนอ่อนไว้ให้ท่านลองป้อนหนอนดู'],poor:'หนอนไหมรุ่นนี้ตายไปครึ่งกระด้ง ข้ายังไม่มีเงินซื้อข้าวเลยเจ้าค่ะ',ty:'หน้าแดง พูดว่า งามเหลือเกิน ข้าไม่เคยมีของแบบนี้เลยเจ้าค่ะ',
   story:['ข้าเลี้ยงไหมตั้งแต่เจ็ดขวบ ยายสอนว่าหนอนไหมรู้ว่าคนเลี้ยงใจร้อนหรือใจเย็น','มีคนเอาปลาตัวงามมาวางหน้าเรือนข้าทุกเช้า ข้ารู้ว่าเป็นใคร แต่แกล้งทำเป็นไม่รู้','ข้าอยากทอผ้าผืนหนึ่งด้วยไหมที่เลี้ยงเองทั้งผืน ไว้ใส่ในวันสำคัญที่สุดของชีวิต','ท่านอย่าบอกใครนะ ผ้าผืนนั้นข้าทอเสร็จแล้ว ข้ารอแค่ให้ชาวประมงขี้อายคนหนึ่งกล้าพูดเสียที']}];
 const TFF=[['c',TFMAX],['sk',7],['hg',100],['fr',1000],['td',1e6],['gd',1e6],['st',99],['fd',9],['rw',4],['wt',9999]];/* ช่องของชาวเมืองหนึ่งคน และค่าสูงสุด */
 const wealth=c=>c<WLT[0]?0:c<WLT[1]?1:c<WLT[2]?2:3;
 const flv=f=>{let r=0;for(let i=1;i<FLV.length;i++)if(f>=FLV[i])r=i;return r};
 const dayN=()=>Math.floor((sNow()+25200000)/86400000);/* เลขวันตามเวลาประเทศไทย ใช้เวลาเซิร์ฟเวอร์เมื่อออนไลน์ (เลื่อนนาฬิกาเครื่องแล้วทักทายหรือให้ของขวัญซ้ำในวันเดียวไม่ได้) */
 const tfNew=d=>({c:d.c0,sk:1,hg:d.h0,fr:0,td:0,gd:0,st:0,fd:0,rw:0,wt:d.w0});
 const tfDef=()=>Object.fromEntries(TFL.map(d=>[d.id,tfNew(d)]));
 const tfOk=t=>!!t&&typeof t==='object'&&!Array.isArray(t)&&TFF.every(([k,mx])=>numOk(t[k],mx))&&t.sk>=1;
 const tfFix=(t,d)=>{const n=tfNew(d);if(!t||typeof t!=='object'||Array.isArray(t))return n;TFF.forEach(([k,mx])=>{n[k]=numFix(t[k],n[k],mx)});if(n.sk<1)n.sk=1;return n};
 const STEP={1:{n:'ต้มน้ำ',sn:'fire'},2:{n:'ลวกกาและถ้วย',sn:'rinse',ok:'ลวกกาและถ้วยด้วยน้ำร้อนแล้ว'},3:{n:'ตักใบชาใส่กา',sn:'leaf',ok:'ตักใบชาใส่กาแล้ว'},4:{n:'รินน้ำร้อนลงกา',sn:'pour',ok:'รินน้ำร้อนลงกาแล้ว'},5:{n:'ปิดฝาบ่มชา',sn:'lid',ok:'ปิดฝากาบ่มชาแล้ว'},6:{n:'รินชาใส่ถ้วย',sn:'fill',ok:'รินชาใส่ถ้วยแล้ว'},7:{n:'เติมของแต่งรส',sn:'drop',ok:'เติมของแต่งรสแล้ว'},8:{n:'จัดของว่างใส่จาน',sn:'plate',ok:'จัดของว่างใส่จานแล้ว'},9:{n:'บดชาและตีฟอง',sn:'grind',ok:'บดชาและตีฟองจนขึ้นฟองละเอียดแล้ว'}};
 const REC={lj:{n:'ชาเขียวหลงจิ่ง',p:9,s:[1,2,3,4,5,6],use:{lj:1},rk:1,c:0},
  jh:{n:'ชาเก๊กฮวยน้ำผึ้ง',p:12,s:[1,3,4,5,6,7],use:{jh:1,honey:1},rk:1,c:0},
  zao:{n:'ชาพุทราจีน',p:13,s:[1,3,4,5,6,7],use:{lj:1,zao:1},rk:2,c:60},
  ol:{n:'ชาอูหลงเถี่ยกวนอิม',p:15,s:[1,2,3,4,5,6],use:{ol:1},rk:2,c:120},
  set:{n:'ชาหลงจิ่งกับขนมถั่วกวน',p:17,s:[1,2,3,4,5,6,8],use:{lj:1,snack:1},rk:3,c:200},
  mo:{n:'ชาผงตีฟอง',p:21,s:[1,2,3,4,9],use:{mo:1},rk:4,c:400},
  moset:{n:'ชาผงตีฟองกับขนมถั่วกวน',p:28,s:[1,2,3,4,9,8],use:{mo:1,snack:1},rk:5,c:600}};
 const DEF=()=>({v:1,cash:0,reg:0,st:100,stT:Date.now(),rep:0,days:0,served:0,w:0,xp:Object.fromEntries(XK.map(k=>[k,0])),g:Object.fromEntries(GK.map(k=>[k,0])),stock:Object.fromEntries(STK.map(k=>[k,0])),rec:['lj','jh'],job:null,full:0,fullT:Date.now(),robe:0,deco:0,col:0,bathT:0,spent:0,seen:{},lotn:{},biz:null,pend:null,up:0,wage:0,pv:Object.fromEntries(PVK.map(k=>[k,0])),hire:'',seenT:Date.now(),tf:tfDef(),tfT:Date.now()});
 const jobOk=j=>!!j&&typeof j==='object'&&((j.k==='port'&&Number.isFinite(j.pay)&&j.pay>=0&&j.pay<=200)||(j.k==='mail'&&Number.isInteger(j.to)&&j.to>=0&&j.to<4&&Number.isFinite(j.pay)&&j.pay>=0&&j.pay<=200));
 /* ตรวจและซ่อมค่าในเซฟ fixIt=false แค่นับ ไม่แก้ (รอบ 201: ตารางค่าชุดเดียวใช้ทั้งตัวตรวจรวมและกฎย่อยรายค่าในทะเบียนตัวกัน) */
 const FNUM=[['cash',0,1e9],['reg',0,1],['st',100,100],['rep',0,100],['days',0,1e7],['served',0,1e9],['w',0,2],['full',0,100],['robe',0,1],['deco',0,99],['col',0,3],['spent',0,1e9],['up',0,3],['wage',0,1e6]];/* ชื่อ ค่าเริ่มต้น ค่าสูงสุด */
 const FSUB=[['xp',XK,1e7],['g',GK,999],['stock',STK,9999],['pv',PVK,9999]],PARTS=['rec','job','seen','lotn','biz','pend','hire','tf'],TIMEK=['stT','fullT','tfT'];
 const seenOk=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=Date.now()+864e5;/* เวลาเซิร์ฟเวอร์ที่อยู่ในเกมล่าสุด ยอมให้ต่างจากนาฬิกาเครื่องได้หนึ่งวัน */
 const numOk=(v,mx)=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=mx&&v===Math.floor(v);
 const numFix=(v,d,mx)=>typeof v!=='number'||!Number.isFinite(v)||v<0?d:v>mx?mx:Math.floor(v);
 const lotOk=(ty,L)=>!!L&&typeof L==='object'&&!Array.isArray(L)&&!!BT[ty]&&BT[ty].L.includes(L.k)&&Number.isInteger(L.lot)&&L.lot>=1&&L.lot<=LOTMAX&&numOk(L.put,9999)&&Number.isInteger(L.p)&&L.p>=pMin(L.k)&&L.p<=pMax(L.k)&&numOk(L.seen,L.put)&&numOk(L.sold,L.put);
 const lotFix=(ty,L)=>{if(!L||typeof L!=='object'||Array.isArray(L)||!BT[ty]||!BT[ty].L.includes(L.k)||!Number.isInteger(L.lot)||L.lot<1||L.lot>LOTMAX)return null;const put=numFix(L.put,0,9999);return{k:L.k,lot:L.lot,put,p:Math.max(pMin(L.k),Math.min(pMax(L.k),numFix(L.p,pDef(L.k),9999))),seen:Math.min(put,numFix(L.seen,0,9999)),sold:Math.min(put,numFix(L.sold,0,9999))}};
 const partOk=(o,k)=>{const v=o[k],ob=!!v&&typeof v==='object'&&!Array.isArray(v);
  if(k==='rec')return Array.isArray(v)&&v.every((q,i)=>typeof q==='string'&&!!REC[q]&&v.indexOf(q)===i)&&v.includes('lj')&&v.includes('jh');
  if(k==='job')return v==null||jobOk(v);
  if(k==='seen')return ob&&Object.keys(v).every(q=>COLK.includes(q)&&v[q]===1);
  if(k==='lotn')return ob&&Object.keys(v).every(q=>!!KC[q]&&Number.isInteger(v[q])&&v[q]>=0&&v[q]<=LOTMAX);
  if(k==='biz')return v===null||(ob&&!!BT[v.ty]&&typeof v.n==='string'&&cleanN(v.n)===v.n&&v.n.length>=2&&numOk(v.inc,1e9)&&numOk(v.cnt,1e9)&&Array.isArray(v.lots)&&v.lots.length<=MAXL&&v.lots.every((L,i)=>lotOk(v.ty,L)&&v.lots.findIndex(x=>!!x&&x.k===L.k)===i));
  if(k==='pend')return v===null||(ob&&typeof v.key==='string'&&/^rj[A-Za-z0-9_-]{3,38}$/.test(v.key)&&uOk(v.su)&&!!KC[v.k]&&Number.isInteger(v.p)&&v.p>=1&&v.p<=9999&&Number.isInteger(v.d)&&v.d>=1&&v.d<=1e6&&typeof v.t==='number'&&Number.isFinite(v.t));
  if(k==='hire')return v===''||(typeof v==='string'&&HK.includes(v));
  if(k==='tf')return ob&&TFL.every(d=>tfOk(v[d.id]));
  return true};
 const partFix=(o,k)=>{const v=o[k],ob=!!v&&typeof v==='object'&&!Array.isArray(v);
  if(k==='rec'){const r=Array.isArray(v)?v.filter((q,i)=>typeof q==='string'&&REC[q]&&v.indexOf(q)===i):[];['lj','jh'].forEach(q=>{if(!r.includes(q))r.push(q)});o.rec=r}
  else if(k==='seen'){const t={};if(ob)COLK.forEach(q=>{if(v[q])t[q]=1});o.seen=t}
  else if(k==='lotn'){const t={};if(ob)Object.keys(KC).forEach(q=>{if(typeof v[q]==='number'&&Number.isFinite(v[q])&&v[q]>0)t[q]=Math.min(LOTMAX,Math.floor(v[q]))});o.lotn=t}
  else if(k==='biz'){if(!ob||!BT[v.ty]||!Array.isArray(v.lots)){o.biz=null;return}const nm=cleanN(v.n),lots=[];v.lots.forEach(L=>{const g=lotFix(v.ty,L);if(g&&lots.length<MAXL&&!lots.some(x=>x.k===g.k))lots.push(g)});o.biz={n:nm.length>=2?nm:'กิจการไร้ชื่อ',ty:v.ty,lots,inc:numFix(v.inc,0,1e9),cnt:numFix(v.cnt,0,1e9)}}
  else if(k==='hire')o.hire='';
  else if(k==='tf'){const t={};TFL.forEach(d=>{t[d.id]=tfFix(ob?v[d.id]:null,d)});o.tf=t}
  else o[k]=null};
 const auditO=(o,fixIt)=>{let f=0;
  FNUM.forEach(([k,d,mx])=>{if(!numOk(o[k],mx)){f++;if(fixIt)o[k]=numFix(o[k],d,mx)}});
  TIMEK.forEach(k=>{if(typeof o[k]!=='number'||!Number.isFinite(o[k])||o[k]>Date.now()+60000){f++;if(fixIt)o[k]=Date.now()}});
  if(!seenOk(o.seenT)){f++;if(fixIt)o.seenT=Date.now()}
  if(typeof o.bathT!=='number'||!Number.isFinite(o.bathT)||o.bathT<0||o.bathT>Date.now()+60000){f++;if(fixIt)o.bathT=0}
  FSUB.forEach(([k,L,mx])=>{const t=o[k];if(!t||typeof t!=='object'||Array.isArray(t)){f++;if(fixIt){o[k]={};L.forEach(q=>{o[k][q]=0})}return}L.forEach(q=>{if(!numOk(t[q],mx)){f++;if(fixIt)t[q]=numFix(t[q],0,mx)}})});
  PARTS.forEach(k=>{if(!partOk(o,k)){f++;if(fixIt)partFix(o,k)}});
  return f};
 /* เซฟจากรอบ 200 ยังไม่มีช่องของรอบ 201 และเซฟจากรอบ 201 ยังไม่มีช่องของรอบ 202: เติมค่าเริ่มต้นให้ช่องที่ยังไม่มี (ไม่นับเป็นค่าเสีย) */
 const mig=o=>{let f=0;const put=(t,k,v)=>{if(t[k]===undefined){t[k]=v;f++}};
  put(o,'full',0);put(o,'fullT',Date.now());put(o,'robe',0);put(o,'deco',0);put(o,'col',0);put(o,'bathT',0);put(o,'spent',0);put(o,'seen',{});put(o,'lotn',{});put(o,'biz',null);put(o,'pend',null);
  put(o,'up',0);put(o,'wage',0);put(o,'pv',{});put(o,'hire','');put(o,'seenT',Date.now());put(o,'tf',tfDef());put(o,'tfT',Date.now());if(o.tf&&typeof o.tf==='object'&&!Array.isArray(o.tf))TFL.forEach(d=>put(o.tf,d.id,tfNew(d)));/* รอบ 202 */
  FSUB.forEach(([k,L])=>{const t=o[k];if(t&&typeof t==='object'&&!Array.isArray(t))L.forEach(q=>put(t,q,0))});return f};
 const audit=fixIt=>{const o=S.rj200;if(o===undefined)return 0;if(!o||typeof o!=='object'||Array.isArray(o)){if(fixIt)S.rj200=DEF();return 1}mig(o);return auditO(o,fixIt)};
 const D=()=>{let o=S.rj200;if(!o||typeof o!=='object'||Array.isArray(o))o=S.rj200=DEF();else audit(true);return o};
 const stUp=o=>{const now=Date.now(),n=Math.floor((now-o.stT)/6000);if(n>0){o.st=Math.min(100,o.st+n);o.stT+=n*6000}if(o.stT>now)o.stT=now;return o.st};
 const earn=(o,n)=>{o.cash=Math.min(1e9,o.cash+Math.max(0,Math.floor(n)))};
 /* รอบ 207: กระเป๋าและแรงกายของร่างคนธรรมดาบนดาวนี้ ระบบร่างคนธรรมดาอ่านไปบอกตอนกด I และ H (อ่านอย่างเดียว ไม่แก้ของ) */
 Q.bag=()=>{const o=S.rj200;if(!o||typeof o!=='object'||Array.isArray(o))return [];const L=['เงิน '+NF(o.cash)+' '+CUR];GK.forEach(k=>{const n=o.g&&o.g[k];if(n>0&&GN[k])L.push(GN[k][0]+' '+NF(n)+' '+GN[k][1])});STK.forEach(k=>{const n=o.stock&&o.stock[k];if(n>0&&SN[k])L.push(SN[k]+' เหลือ '+NF(n))});if(o.robe)L.push('สวมชุดผ้าไหมปักลายอยู่');return L};
 /* รอบ 225: ข้อมูลกระเป๋าแบบมีรหัสและหมวด ให้กระเป๋ากลางใช้แบบเดียวกับทุกโลก (Q.bag แบบข้อความยังอยู่ ระบบอื่นอ่าน) */
 Q.bagL=()=>{const o=S.rj200;if(!o||typeof o!=='object'||Array.isArray(o))return null;const RAW=['leaf','wood','fish','water','clay','peach','bloom','cocoon','herb'],L=[];GK.forEach(k=>{const n=o.g&&o.g[k];if(n>0&&GN[k])L.push({id:'g'+k,n:GN[k][0],t:GN[k][0]+' '+NF(n)+' '+GN[k][1],c:RAW.indexOf(k)>=0?'raw':'made'})});STK.forEach(k=>{const n=o.stock&&o.stock[k];if(n>0&&SN[k])L.push({id:'s'+k,n:SN[k],t:SN[k]+' เหลือ '+NF(n),c:'shop'})});if(o.robe)L.push({id:'robe',n:'ชุดผ้าไหมปักลาย',t:'สวมชุดผ้าไหมปักลายอยู่',c:'wear'});return {cash:'เงิน '+NF(o.cash)+' '+CUR,L}};
 Q.body=()=>{const o=S.rj200;if(!o||typeof o!=='object'||Array.isArray(o))return '';return 'แรงกาย '+NF(stUp(o))+' จาก 100'};
 const xpAdd=(o,k,n)=>{const r0=rank(o.xp[k]);o.xp[k]=Math.min(1e7,o.xp[k]+n);const r1=rank(o.xp[k]);if(r1>r0){fxs('bellnote0');say('ฝีมือ'+XN[k]+'ของเจ้าเลื่อนเป็นขั้น '+r1+' '+RKN[r1-1])}};

 /* ---------- เสียง: เล่นเองด้วยเสียงบันทึกจริงของสิ่งนั้นเอง และส่งรหัสให้คนรอบตัว ----------
    รอบ 205 (ผู้บงการสั่ง "เสียงร้านเอาทุกอย่าง ต้องเสียงจริง เสียงของนั้นๆ"): ทุกเสียงของร้านชี้ไฟล์ที่ชื่อไฟล์ต้นฉบับตรงกับสิ่งที่เกิดจริง (ชุด r_s5 ฝังในชุดเสียงหลัก 58 ไฟล์ ที่มาอยู่ใน KNBY)
     เดิมรอบ 200 ถึง 204: น้ำเดือดใช้เสียงเป่าฟองในน้ำ ตักใบชาและงานเก็บเกี่ยวใช้เสียงธงสะบัด ปิดฝากาและวางถ้วยใช้เสียงแก้วและถ้วยโลหะ กระดิ่งลูกค้าใช้เสียงระฆังโรงเรียน แบกลังและขุดดินใช้เสียงร่างล้ม
    รูปแบบของหนึ่งเสียง: [ชื่อชุด หรือชื่อไฟล์ หรือรายชื่อไฟล์, ความดัง, เริ่มช้ากี่วินาที, ตำแหน่ง 0 = ประตูทางซ้าย ถึง 1 = ที่นั่งของลูกค้า (ไม่ใส่ = ตรงกลางที่เคาน์เตอร์), เล่นยาวกี่วินาที (ไม่ใส่ = ทั้งไฟล์)]
    STEPW = เสียงเท้าบนพื้นไม้ชุดเดียวกับที่เจ้าเดินในโรงน้ำชา SIPX = เสียงจิบน้ำจริง TEAL = เสียงของไอเทมใบชา (มือกำใบไม้แห้ง) */
 const STEPW=['r_st_wood_1','r_st_wood_2','r_st_wood_3','r_st_wood_4','r_st_wood_5','r_st_wood_6'],SIPX=['r_sipw_3','r_sipw_5','r_sipw_7'],TEAL=['r_leaves_41'];
 const SND={
  /* ชงชา */
  fire:[['s5kettle',.5,0],['crackle',.5,.3]],lift:[['s5kettle',.5,0]],boil:[['r_s5boil_1',.42,0]],rinse:[['s5rinse',.55,0]],leaf:[[TEAL,.7,0]],pour:[['s5pour',.6,0]],lid:[['s5lid',.55,0]],fill:[['s5fill',.6,0]],drop:[['s5drop',.5,0]],plate:[['s5plate',.5,0]],grind:[['grind',.55,0]],pot:[['s5pot',.55,0]],dump:[['s5dump',.5,0]],
  /* ลูกค้า */
  enter:[['s5bell',.5,0,0],[STEPW,.26,.45,.15],[STEPW,.26,.8,.5],[STEPW,.26,1.15,.85],['s5sit',.42,1.55,1]],leave:[['s5scrape',.4,0,1],[STEPW,.26,.5,.8],[STEPW,.24,.85,.45],[STEPW,.2,1.2,.1]],tap:[['s5tap',.5,0,1],['s5tap',.45,.2,1]],write:[['quill',.5,0]],
  serve:[['s5serve',.55,0,1],['coins',.45,.3,1]],tip:[['s5tip',.5,.55,1]],tip2:[['s5tip',.5,.55,1],['s5tip',.45,.8,1]],sip:[[SIPX,.5,1.5,1]],
  /* แผงและร้าน */
  clap:[['s5clap',.6,0],['s5clap',.55,.28]],open:[['s5open',.5,0],['coins',.45,1.1]],close:[['s5close',.5,0]],deliver:[['s5crate',.5,0],['coins',.45,.9]],timber:[['s5wood',.5,0],['s5wood',.45,.22]],flower:[['leaves',.5,0]],build:[['s5wood',.55,0],['s5wood',.5,.3],['s5wood',.55,.6],['coins',.45,1.1]],
  bell:[['s5bell',.5,0]],bath:[['s5bath',.55,0],['s5bathw',.45,2.6]],cloth:[['eq_cloth',.5,0]],
  /* งานในเมืองและโรงทำของ */
  bush:[['leaves',.5,0]],clay:[['s5clay',.5,0]],weave:[['s5weave',.5,0]],crate:[['s5crate',.5,0]],flame:[['crackle',.55,0]],simmer:[['r_s5boil_1',.5,0,null,2.4]],
  chop:[['hit_hack',.55,0]],splash:[['splash',.55,0]],cast:[['swish',.45,0]],bite:[['plop',.65,0]],flop:[['fishflop',.6,0]],paper:[['pageturn',.5,0]],coin:[['coins',.5,0]],bellnote0:[['bellnote',.5,0]],eat:[['eat',.55,0]],drink:[['drink',.55,0]],snip:[['scissors',.5,0]],horse:[['horse',.5,0]],thunder:[['thunder',.4,0]],
  /* รหัสของเกมรุ่นก่อนรอบ 205 (เครื่องที่เกมรุ่นเก่ายังค้างอยู่ยังส่งมาได้) เกมรุ่นนี้ไม่เรียกเองแล้ว เก็บไว้ให้ฝั่งรับมีเสียง */
  cup:[['s5pot',.55,0]],carry:[['s5crate',.5,0]],chat:[['talk',.45,0]]};
 const CODE={};Object.keys(SND).forEach(k=>{CODE[k]=k==='coin'?'coin':('rj'+k).slice(0,10)});
 try{const AU=window.__AUDIO||{},REG=AU.ACTREG,PA=AU.PLA;if(Array.isArray(REG)&&PA)Object.keys(SND).forEach(k=>{const c=CODE[k];if(c==='coin')return;if(!REG.includes(c))REG.push(c);PA[c]=SND[k].map(e=>[e[0],e[1],e[2]])})}catch(e){er('ทะเบียนเสียง',e)}
 /* ตัวเล่นเสียงร้าน: S5 = ตัวนับไว้ให้ตัวตรวจและชุดทดสอบดู (play เล่นได้ late ยังถอดรหัสไม่เสร็จ รอแล้วเล่นตาม miss รอแล้วยังไม่มีเสียง cut ตัดหางเสียงเก่า bl เปิดเสียงน้ำเดือด mt pt เวลาที่ไม่ดังและที่ดัง 40 ครั้งล่าสุด)
    เสียงที่ยังถอดรหัสไม่เสร็จ รอเสียงของตัวเอง 0.45 วินาทีแล้วเล่นตามหนึ่งครั้ง ไม่ยืมเสียงอื่นมาแทน (กฎหมวด 30 ข้อ 2)
    VO.brew = เสียงขั้นชงชาที่ดังอยู่ ขั้นใหม่ตัดหางขั้นเก่า เสียงจึงไม่ทับกัน (keep = เข้าช่องโดยไม่ตัดเสียงเดิม ใช้กับเสียงวางกาที่ตามหลังเสียงรินชา) */
 const DOORP=-.9,VO={brew:[]},LASTP={},S5={v:205,play:0,late:0,miss:0,cut:0,bl:0,blerr:0,pre:0,tx:0,log:[],mt:[],pt:[]};
 /* ส่งรหัสเสียงให้คนรอบตัว (tx = จำนวนที่ส่ง) รอบ 205 แก้บั๊กตั้งแต่รอบ 200: บล็อกนี้เคยเรียก mpAct ซึ่งมีอยู่เฉพาะในระบบเสียง มองไม่เห็นจากที่นี่ คำสั่งพังเงียบในตัวดักข้อผิดพลาด
    คนที่ยืนใกล้จึงไม่เคยได้ยินเสียงแผงชา งานในเมือง กิจการ และค่ายกลข้ามโลกของผู้เล่นคนอื่นเลย ตอนนี้ส่งผ่าน HOOK.mpAct ช่องเดียวกับที่ระบบเสียงใช้ ตัวตรวจเฝ้าว่าเสียงร้านที่ดังต้องส่งออกจริง */
 const mpAct=c=>{try{if(typeof HOOK.mpAct!=='function')return 0;HOOK.mpAct(c);S5.tx++;return 1}catch(e){return 0}};
 const s5T=a=>{a.push(Date.now());if(a.length>40)a.splice(0,a.length-40)};
 const sFiles=nm=>{try{const AU=window.__AUDIO;if(!AU||!AU.KN)return[];return Array.isArray(nm)?nm.filter(n=>AU.KN.url[n]):(typeof nm==='string'?(AU.KN.url[nm]?[nm]:AU.rs(nm)):[])}catch(e){return[]}};
 const sWant=nm=>{try{const AU=window.__AUDIO;if(!AU||typeof AU.knWant!=='function')return;sFiles(nm).forEach(n=>{try{AU.knWant(n,1)}catch(e){}})}catch(e){}};
 const s1=(nm,o,tr)=>{try{const E2=HOOK.eng2;if(!E2||!E2.c()||!HOOK.envK)return null;const F=sFiles(nm),R=F.filter(n=>E2.buf(n));
   if(!R.length){sWant(nm);if(!tr&&F.length){S5.late++;setTimeout(()=>{try{s1(nm,Object.assign({},o,{at:0}),1)}catch(e){}},450)}else{S5.miss++;s5T(S5.mt)}return null}
   let n=R[Math.floor(Math.random()*R.length)];const key=F[0];if(R.length>1&&LASTP[key]===n)n=R[(R.indexOf(n)+1)%R.length];LASTP[key]=n;
   const r=HOOK.envK(n,o);if(r){S5.play++;s5T(S5.pt)}else{S5.miss++;s5T(S5.mt)}return r}catch(e){S5.miss++;return null}};
 const cutCh=ch=>{try{const L=VO[ch];if(!L||!L.length)return;const E2=HOOK.eng2,c=E2&&E2.c();if(c){const T=c.currentTime;L.forEach(r=>{try{if(r&&r.end>T){r.g.gain.cancelScheduledValues(T);r.g.gain.setTargetAtTime(0,T,.02);r.s.stop(T+.12);S5.cut++}}catch(e){}})}L.length=0}catch(e){}};
 /* เวลาที่เสียงขั้นชงชาล่าสุดยังดังเหลืออยู่ (วินาที ไม่เกิน 2.5) ใช้เลื่อนเสียงวางกาให้ดังหลังเสียงรินชาจบ */
 const brewTail=()=>{try{const E2=HOOK.eng2,c=E2&&E2.c();if(!c)return 0;let t=0;VO.brew.forEach(r=>{if(r&&r.end>c.currentTime)t=Math.max(t,r.end-c.currentTime)});return Math.min(2.5,t)}catch(e){return 0}};
 const fxs=(k,sp,ch,dl,keep)=>{try{const L=SND[k];if(!L)return;if(ch&&!keep)cutCh(ch);
   L.forEach(e=>{try{const o={g:e[1],at:(e[2]||0)+(dl>0?dl:0),att:.005,rel:.06,bus:'skill',pan:(sp==null||e[3]==null)?0:DOORP+(sp-DOORP)*e[3]};if(e[4]>0){o.dur=e[4];o.rel=.35}
     const r=s1(e[0],o);if(ch&&r&&VO[ch])VO[ch].push(r);if(S5.log.push([Date.now(),k,Array.isArray(e[0])?e[0][0]:e[0],r?1:0,Math.round(o.pan*100)/100])>80)S5.log.splice(0,30)}catch(x){}});
   try{mpAct(CODE[k])}catch(x){}}catch(e){er('เสียง',e)}};
 /* ที่นั่งของลูกค้า: ประตูอยู่ทางซ้าย ที่นั่งเรียงจากซ้ายไปขวา คนมาใหม่นั่งโต๊ะซ้ายสุดที่ว่าง เสียงของลูกค้าแต่ละคนดังจากที่นั่งของเขา */
 const seatFree=()=>{const cap=sesCap(),used={};if(SES)SES.cust.forEach(c=>{if(Number.isInteger(c.seat))used[c.seat]=1});for(let i=0;i<cap;i++)if(!used[i])return i;return 0};
 const seatPan=c=>{const cap=sesCap(),i=c&&Number.isInteger(c.seat)&&c.seat>=0&&c.seat<cap?c.seat:0;return cap>1?Math.round((-.7+1.4*i/(cap-1))*100)/100:0};
 let tapT=0;
 /* เสียงน้ำเดือด: ดังต่อเนื่องตั้งแต่น้ำเดือดจนยกกาลง (เดิมเป็นเสียงสั้นทุก 2.6 วินาที) เดือดเกิน 4 วินาทีเสียงดังขึ้น เตือนว่าใกล้เดือดนานเกิน (เกิน 6 วินาทีน้ำแก่) มีได้เสียงเดียวแม้ตั้งกาหลายใบ
    ดังเฉพาะตอนเมนูของแผงเปิดอยู่ (ตอนถอยออกจากเคาน์เตอร์ แผงพัก เวลาไม่เดิน) ตัวเดินเวลาทุกครึ่งวินาทีเรียก blSync ตัวตรวจและตัวซ่อมเฝ้าไม่ให้ค้าง
    คนรอบตัวได้ยินผ่านรหัส rjboil ทุก 4.7 วินาที (ยาวเท่าไฟล์ เสียงจึงต่อกันพอดี ไม่ทับกัน) */
 let BL=null,blTx=0;const BLG=.5,BLN='r_s5boil_1';
 const blWant=()=>{if(!SES)return 0;const now=Date.now();let w=0;SES.cust.forEach(c=>{if(c.st==='brew'&&c.boil&&!c.boil.off&&now>=c.boil.ready)w=Math.max(w,now>=c.boil.ready+4000?2:1)});return w};
 const blStart=()=>{try{if(BL)return;const E2=HOOK.eng2,c=E2&&E2.c();if(!c)return;const b=E2.buf(BLN);if(!b){E2.want(BLN);return}
   const s=c.createBufferSource(),g=c.createGain(),lp=E2.lp(BLN);s.buffer=b;s.loop=true;if(lp&&lp[1]>lp[0]&&lp[1]<=b.duration){s.loopStart=lp[0];s.loopEnd=lp[1]}
   g.gain.value=0;s.connect(g);g.connect(E2.bus(c,'skill'));s.onended=()=>{try{s.disconnect();g.disconnect()}catch(e){}};s.start(c.currentTime,lp?lp[0]:0);
   g.gain.setTargetAtTime(BLG,c.currentTime,.15);BL={s,g,c,t:Date.now(),lv:1};S5.bl++}catch(e){S5.blerr++;er('เสียงน้ำเดือด',e)}};
 const blStop=()=>{const v=BL;BL=null;blTx=0;if(!v)return;try{const T=v.c.currentTime;v.g.gain.cancelScheduledValues(T);v.g.gain.setTargetAtTime(0,T,.07);v.s.stop(T+.5)}catch(e){}};
 const blOn=()=>(mine('th')||mine('yn'))?blWant():0;
 const blSync=()=>{try{const w=blOn();if(!w)return blStop();blStart();if(BL&&BL.lv!==w){BL.lv=w;BL.g.gain.setTargetAtTime(w>1?.8:BLG,BL.c.currentTime,.5)}const now=Date.now();if(now-blTx>=4700){blTx=now;try{mpAct(CODE.boil)}catch(e){}}}catch(e){}};
 /* เตรียมเสียงไว้ล่วงหน้า (ทุก 5 วินาที ทั้งสั่งถอดรหัสและบอกว่ายังใช้อยู่ เสียงจึงไม่ถูกคืนหน่วยความจำกลางรอบ) ในโรงน้ำชาเตรียมเสียงแผงชาและเสียงเหตุการณ์ในร้าน (ม้า ฟ้าร้อง) ในเมืองเตรียมเสียงงานเก็บเกี่ยวทุกงานและเสียงโรงทำของที่ใช้บ่อย
    เสียงที่นานๆ ใช้ครั้ง (ประดับดอกไม้ เรียนสูตร ทอผ้า) ไม่เตรียมไว้ เพื่อไม่กินหน่วยความจำโทรศัพท์ ครั้งแรกดังช้ากว่าคำบอกไม่เกินครึ่งวินาที ออกจากดาวแล้วเกมคืนหน่วยความจำเองตามปกติ */
 const TEAK=['s5kettle','s5rinse','s5pour','s5fill','s5lid','s5pot','s5serve','s5tap','s5plate','s5drop','s5bell','s5sit','s5tip','s5clap','s5dump','s5scrape','s5open','s5close','s5crate','s5wood',BLN,'crackle','quill','coins','grind','horse','thunder'].concat(STEPW,SIPX,TEAL);
 const CITYK=['s5clay','s5weave','s5crate','s5bath','s5bathw','s5wood',BLN,'crackle','scissors','coins','leaves','hit_hack','splash','grind'].concat(TEAL);
 let preT=0;
 const preTick=now=>{try{if(now-preT<5000)return;const z=zNow();if(!z||!z.rj)return;preT=now;const AU=window.__AUDIO;if(!AU||typeof AU.knWant!=='function')return;(z.id===ZT?TEAK:CITYK).forEach(k=>sFiles(k).forEach(n=>{try{AU.knWant(n)}catch(e){}}));S5.pre++}catch(e){}};

 /* ---------- เมนูช่วย ---------- */
 const mine=p=>mode==='menu'&&!!mn&&typeof mn.rj==='string'&&(!p||mn.rj.indexOf(p)===0);
 const shut=()=>{mode='play';mn=null};
 const sesMenu=()=>mine('thfront')||mine('thord')||mine('thbrew');/* เมนูที่ต้องมีแผงเปิดอยู่ */
 const open=(t,items,o,idx)=>{menu(t,items,o);if(idx>0&&mode==='menu'&&mn&&mn.items===items&&idx<items.length){mn.i=idx;say(items[idx].t,1)}};
 const yn=(t,yes,no)=>open(t,[{t:'ไม่',v:0},{t:'ใช่',v:1}],{rj:'yn',ent:x=>{if(x&&x.v)yes();else no()},back:no,backT:'↩ ไม่'});

 /* ---------- ค่ายกลข้ามโลก ---------- */
 const cross=(x,y,msg)=>{try{if(TB.on)return say('กำลังรับทัณฑ์สายฟ้า เคลื่อนย้ายไม่ได้');if(S.boat)return say('ลงจากเรือเหาะก่อน ค่ายกลรับเฉพาะผู้ที่ยืนบนแท่น');
   if(S.fl){S.fl=false;try{flyFx(false)}catch(e){}}sesEnd('เจ้าออกจากแผง');FI=null;tele(x,y,msg);try{mpAct('tp')}catch(e){}try{save()}catch(e){}}catch(e){er('ข้ามโลก',e)}};
 const LORE='ดาวเหรินเจียนคือดาวของปุถุชน ผู้คนที่นั่นอยู่ด้วยฝีมือและการค้า ใครก้าวผ่านค่ายกลไป วิญญาณจะเข้าไปอยู่ในร่างคนธรรมดาของดาวนั้น ไม่มีวิชา ไม่มีลมปราณ เหาะไม่ได้ นั่งสมาธิไม่ได้ ของ เงิน และสัตว์อสูรของโลกผู้ฝึกตนติดตัวไปไม่ได้ ต้องหาเงิน'+CUR+'ด้วยอาชีพ กลับมาแล้วทุกอย่างของเจ้าคืนครบเหมือนเดิม';/* รอบ 207 */
 const gateV=()=>{try{if(!ok())return say('แท่นค่ายกลโบราณ ลวดลายบนแท่นหินจางมาก ค่ายกลยังหลับใหล ยังใช้เดินทางไม่ได้ ผู้เฒ่าในหมู่บ้านเล่าว่าอีกฟากของมันคือดาวของปุถุชน');
   open('ค่ายกลข้ามโลก ไป'+CN+' '+PN,[{t:'ก้าวเข้าค่ายกล ไป'+CN,a:'go'},{t:'ฟังเรื่องของ'+PN,a:'info'},{t:'ยังไม่ไป ปิดเมนู',a:'x'}],{rj:'gate',ent:x=>{if(!x)return;if(x.a==='info')return say(LORE,1);shut();if(x.a==='go'){D();cross(ARR[0],ARR[1],'แสงค่ายกลกลืนร่างเจ้า เมื่อลืมตาอีกครั้ง เจ้ายืนอยู่กลางลานค่ายกลของ'+CN+' '+PN+' วิญญาณของเจ้าอยู่ในร่างคนธรรมดาของดาวนี้ ไม่มีวิชา ของของโลกผู้ฝึกตนรออยู่ครบ กด I ดูกระเป๋าของร่างนี้ กดขีดกลางเปิดสมุดอาชีพ')}else say('ปิดเมนู')}})}catch(e){er('ค่ายกลหมู่บ้าน',e)}};
 const gateC=()=>{try{open('ค่ายกลข้ามโลก กลับหมู่บ้านลำธารใส',[{t:'ก้าวเข้าค่ายกล กลับหมู่บ้านลำธารใส',a:'go'},{t:'ยังไม่กลับ ปิดเมนู',a:'x'}],{rj:'gate',ent:x=>{if(!x)return;shut();if(x.a==='go')cross(VG[0],VG[1]+1,'แสงค่ายกลกลืนร่างเจ้า เจ้ากลับมายืนข้างแท่นค่ายกลในหมู่บ้านลำธารใส วิญญาณกลับเข้าร่างผู้ฝึกตน ปราณ วิชา และของทุกอย่างกลับมาครบเหมือนเดิม');else say('ปิดเมนู')}})}catch(e){er('ค่ายกลเมือง',e)}};

 /* ---------- ศาลาทะเบียนราษฎร์ ร้านชำ แผงรับซื้อ ---------- */
 const WHAT='ที่'+CN+'เจ้าหากินได้หลายทาง เช่าแผงชงชาขายในโรงน้ำชาสมาคม เก็บใบชาที่ไร่ชาเนินตะวันออก ตัดไผ่ที่ป่าไผ่ทางเหนือ ตักน้ำที่บ่อน้ำพุหวาน ตกปลาที่ท่าน้ำริมแม่น้ำ ขุดดินเหนียวที่บ่อดินริมแม่น้ำ เก็บลูกท้อที่สวนท้อทางตะวันตก เอาวัตถุดิบไปย่างปลาหรือเชื่อมท้อที่ครัวริมท่า ปั้นถ้วยชาที่โรงเผาถ้วย สานตะกร้าที่โรงสานไผ่ รับจ้างแบกลังที่ท่าเรือสินค้า หรือรับห่อของไปส่งจากโรงส่งสาร ตัดดอกโบตั๋นที่สวนข้างวัดเมฆขาวแล้วจัดช่อที่เรือนจัดดอกไม้ เก็บรังไหมที่เรือนเลี้ยงไหมแล้วทอผ้าตัดชุดที่โรงทอผ้า เก็บสมุนไพรที่เนินชายเมืองตะวันตกแล้วปรุงยาหอมที่เตาปรุงยาหลังร้านยา ของที่หาได้และของที่ทำขึ้นขายที่แผงรับซื้อในตลาด เอาไปใช้ที่แผงชาของเจ้า หรือเปิดกิจการของตัวเองที่สมาคมการค้า วางของขายให้ผู้เล่นคนอื่น และซื้อของจากกิจการของคนอื่นได้ที่ลานกิจการชาวเมือง ทักทายชาวเมืองที่อยู่ตามที่ทำกิน ให้ของขวัญที่เขาชอบแล้วจะสนิทกัน และฝากตัวเป็นลูกมือที่สำนักจัดหางานเพื่อรับค่าแรงช่วงที่ไม่อยู่ในเกม กด Mเลือกสถานที่แล้วเดินไปได้เลย';
 const reg=n=>{try{const o=D();const it=[];if(!o.reg)it.push({t:'ขึ้นทะเบียนราษฎร์ รับทุนตั้งตัว 300 '+CUR,a:'reg'});else it.push({t:'เจ้าขึ้นทะเบียนราษฎร์แล้ว มีเงิน '+NF(o.cash)+' '+CUR,a:'cash'});
   it.push({t:'ถามว่าเมืองนี้ทำอะไรได้บ้าง',a:'what'},{t:'ถามเรื่องเงิน'+CUR,a:'money'},{t:'ถามเรื่องขั้นฝีมืออาชีพ',a:'rank'});
   open(n.n,it,{rj:'reg',ent:x=>{if(!x)return;if(x.a==='reg'){const p=D();if(p.reg){shut();return say('เจ้าขึ้นทะเบียนไปแล้ว')}p.reg=1;earn(p,300);fxs('paper');fxs('coin');shut();try{save()}catch(e){}return say('ขุนนางทะเบียนจดชื่อเจ้าลงสมุดราษฎร์ แล้วนับเงินทุนตั้งตัวให้ 300 '+CUR+' ตอนนี้เจ้ามี '+NF(p.cash)+' '+CUR+' ลองไปเช่าแผงที่โรงน้ำชาสมาคม หรือหางานในเมืองดู')}
     if(x.a==='what')return say(WHAT,1);if(x.a==='money')return say('ที่นี่ใช้เงิน'+CUR+'ทองแดง หินวิญญาณและเหรียญทองของโลกผู้ฝึกตนใช้ซื้อของที่นี่ไม่ได้ และเงิน'+CUR+'ก็เอากลับไปใช้ที่โลกผู้ฝึกตนไม่ได้',1);
     if(x.a==='rank')return say('ทุกอาชีพมีขั้นฝีมือ 7 ขั้น จาก'+RKN[0]+'ถึง'+RKN[6]+' ยิ่งทำยิ่งชำนาญ ขั้นสูงขึ้นได้ของมากขึ้นและเรียนสูตรชาใหม่ได้ คนเดียวเรียนได้ทุกอาชีพ',1);say(x.t,1)}})}catch(e){er('ทะเบียน',e)}};
 const upd=(i,t)=>{if(mode==='menu'&&mn&&mn.items&&mn.items[i]){mn.items[i].t=t;mn=Object.assign({},mn)}};/* แก้ข้อความรายการในเมนูที่เปิดอยู่ (เมนูโทรศัพท์วาดใหม่เมื่อ mn เป็นก้อนใหม่) */
 const shopT=(o,k)=>SN[k]+' '+PACK[k][0]+' ที่ ราคา '+PACK[k][1]+' '+CUR+' ตอนนี้มี '+NF(o.stock[k]);
 const shop=n=>{try{const o=D();const it=STK.map(k=>({t:shopT(o,k),k}));it.push({t:'เงินที่มี '+NF(o.cash)+' '+CUR,k:''});
   open(n.n+' ซื้อของเข้าแผงชา',it,{rj:'shop',ent:x=>{if(!x||!x.k)return say(x?x.t:'',1);const p=D(),pk=PACK[x.k];if(p.cash<pk[1])return say('เงินไม่พอ ต้องใช้ '+pk[1]+' '+CUR+' เจ้ามี '+NF(p.cash),1);if(p.stock[x.k]+pk[0]>9999)return say('ของชนิดนี้เต็มแผงแล้ว',1);p.cash-=pk[1];p.stock[x.k]+=pk[0];fxs('coin');
     upd(STK.indexOf(x.k),shopT(p,x.k));upd(STK.length,'เงินที่มี '+NF(p.cash)+' '+CUR);say('ซื้อ'+SN[x.k]+' '+pk[0]+' ที่ ตอนนี้มี '+NF(p.stock[x.k])+' เงินเหลือ '+NF(p.cash)+' '+CUR,1)}})}catch(e){er('ร้านชำ',e)}};
 const buyer=n=>{try{const o=D();const tot=GK.reduce((a,k)=>a+o.g[k]*GN[k][2],0);const it=GK.map(k=>({t:'ขาย'+GN[k][0]+' '+NF(o.g[k])+' '+GN[k][1]+' '+GN[k][1]+'ละ '+GN[k][2]+' '+CUR,k}));it.push({t:'ขายทุกอย่างในตะกร้า ได้ '+NF(tot)+' '+CUR,k:'all'});
   open(n.n,it,{rj:'buy',ent:x=>{if(!x)return;const p=D(),L=x.k==='all'?GK:[x.k];let g=0,c=0;L.forEach(k=>{g+=p.g[k]*GN[k][2];c+=p.g[k];p.g[k]=0});if(!c)return say('ไม่มีของให้ขาย',1);earn(p,g);fxs('coin');shut();try{save()}catch(e){}say('ขายของได้ '+NF(g)+' '+CUR+' ตอนนี้มี '+NF(p.cash)+' '+CUR)}})}catch(e){er('รับซื้อ',e)}};

 /* ---------- งานเก็บเกี่ยว: เก็บใบชา ตัดไผ่ ตักน้ำ ---------- */
 const WK={leaf:{st:2,cd:1300,sn:'leaf',ok:'เด็ดใบชาสดได้',sp:'เจอยอดชาอ่อนทั้งกิ่ง'},wood:{st:3,cd:1500,sn:'chop',ok:'ฟันไผ่ได้',sp:'เจอกอไผ่แก่ลำตรง'},water:{st:2,cd:1500,sn:'splash',ok:'สาวถังขึ้นจากบ่อ ได้น้ำพุหวาน',sp:'น้ำใสเย็นเป็นพิเศษ ตักได้เต็มทุกถัง'},clay:{st:3,cd:1500,sn:'clay',ok:'ขุดดินเหนียวได้',sp:'เจอชั้นดินเหนียวเนื้อละเอียด'},peach:{st:2,cd:1300,sn:'bush',ok:'เก็บลูกท้อได้',sp:'เจอกิ่งที่ลูกท้อสุกทั้งกิ่ง'},bloom:{st:2,cd:1300,sn:'snip',ok:'ตัดดอกโบตั๋นได้',sp:'เจอพุ่มโบตั๋นบานสะพรั่งทั้งพุ่ม'},cocoon:{st:2,cd:1400,sn:'leaf',ok:'เก็บรังไหมจากกระด้งได้',sp:'เจอกระด้งที่หนอนไหมชักใยครบทุกตัว'},herb:{st:2,cd:1300,sn:'bush',ok:'เก็บสมุนไพรสดได้',sp:'เจอดงสมุนไพรงามทั้งดง'}};
 const WT={};
 const work=k=>{try{const o=D(),w=WK[k],now=Date.now();if(now<(WT[k]||0))return;stUp(o);if(o.st<w.st)return say('แรงกายไม่พอ เหลือ '+o.st+' จาก 100 พักสักครู่ แรงกายฟื้นเองทีละน้อย',1);if(o.g[k]>=999)return say('ตะกร้าใส่'+GN[k][0]+'เต็มแล้ว เอาไปขายหรือใช้ที่แผงก่อน',1);
   o.st-=w.st;WT[k]=now+w.cd;const rk=rank(o.xp[k]);let n=1+(Math.random()<.1*rk?1:0);const sp=Math.random()<.06;if(sp)n+=3;o.g[k]=Math.min(999,o.g[k]+n);fxs(w.sn);say((sp?w.sp+' ':'')+w.ok+' '+n+' '+GN[k][1]+' รวม '+o.g[k]+' '+GN[k][1]+' แรงกาย '+o.st,1);xpAdd(o,k,1)}catch(e){er('งานเก็บเกี่ยว',e)}};
 /* ---------- โรงทำของ: เอาวัตถุดิบมาทำของขาย (ทำอาหาร ปั้นถ้วยชา สานไผ่) ---------- */
 let MKT=0;
 const mkT=(o,k)=>'ทำ'+GN[k][0]+' ใช้ '+Object.keys(MK[k].use).map(q=>GN[q][0]+' '+MK[k].use[q]+' '+GN[q][1]).join(' ')+' แรงกาย '+MK[k].st+' ขายได้'+GN[k][1]+'ละ '+GN[k][2]+' '+CUR+' ตอนนี้มี '+o.g[k]+' '+GN[k][1];
 const bagT=o=>'ของในตะกร้า '+GK.filter(k=>o.g[k]>0).map(k=>GN[k][0]+' '+o.g[k]+' '+GN[k][1]).join(' ')+(GK.some(k=>o.g[k]>0)?'':'ว่างเปล่า')+' แรงกาย '+o.st+' จาก 100';
 const craft=(n,L)=>{try{const o=D();stUp(o);const it=L.map(k=>({t:mkT(o,k),k}));it.push({t:bagT(o),k:''});
   open(n.n,it,{rj:'craft',ent:x=>{if(!x)return;const p=D();stUp(p);if(!x.k)return say(bagT(p),1);const now=Date.now();if(now<MKT)return;const m=MK[x.k];
     const miss=Object.keys(m.use).filter(q=>p.g[q]<m.use[q]);if(miss.length)return say('วัตถุดิบไม่พอ ขาด '+miss.map(q=>GN[q][0]+' อีก '+(m.use[q]-p.g[q])+' '+GN[q][1]).join(' '),1);
     if(p.st<m.st)return say('แรงกายไม่พอ เหลือ '+p.st+' ต้องมี '+m.st,1);if(p.g[x.k]>=999)return say('ตะกร้าใส่'+GN[x.k][0]+'เต็มแล้ว เอาไปขายก่อน',1);
     MKT=now+1200;p.st-=m.st;Object.keys(m.use).forEach(q=>{p.g[q]-=m.use[q]});const nn=1+(Math.random()<.06*rank(p.xp[m.x])?1:0);p.g[x.k]=Math.min(999,p.g[x.k]+nn);fxs(m.sn);
     L.forEach((k,i)=>upd(i,mkT(p,k)));upd(L.length,bagT(p));say('ทำ'+GN[x.k][0]+'ได้ '+nn+' '+GN[x.k][1]+' รวม '+p.g[x.k]+' '+GN[x.k][1]+' แรงกาย '+p.st,1);xpAdd(p,m.x,2)}})}catch(e){er('โรงทำของ',e)}};
 /* ---------- ตกปลา: ฟังเสียงปลาฮุบแล้วกด Enter ---------- */
 let FI=null;
 const fish=n=>{try{const o=D(),now=Date.now();if(!FI){stUp(o);if(o.st<3)return say('แรงกายไม่พอ เหลือ '+o.st+' จาก 100',1);if(o.g.fish>=999)return say('ตะกร้าปลาเต็มแล้ว',1);o.st-=3;FI={x:n.x,y:n.y,bite:now+rnd(3500,9500),cue:0};fxs('cast');return say('เหวี่ยงเบ็ดลงแม่น้ำ รอฟังเสียงปลาฮุบเหยื่อ แล้วกด Enter ทันที',1)}
   if(!FI.cue){FI=null;fxs('splash');return say('ดึงเบ็ดเร็วไป ปลายังไม่กินเหยื่อ',1)}
   FI=null;const rk=rank(o.xp.fish),big=Math.random()<.08+.03*rk,nn=big?3:1;o.g.fish=Math.min(999,o.g.fish+nn);fxs('flop');say((big?'ปลาตัวใหญ่ดิ้นแรง นับเป็นปลา 3 ตัว ':'ตวัดเบ็ดได้ปลาแม่น้ำ 1 ตัว ')+'รวม '+o.g.fish+' ตัว แรงกาย '+o.st,1);xpAdd(o,'fish',2)}catch(e){er('ตกปลา',e)}};
 /* ---------- กุลีท่าเรือ และคนส่งของ ---------- */
 const RCP=[['บัณฑิตหลิวซือ ที่เรือนตำราทางเหนือ','ข้ากำลังคัดตำราให้ที่ว่าการ ถ้าเจ้าชงชาเป็น คนอ่านหนังสือชอบชาหลงจิ่ง'],['หมอเฉินอี้ ที่ร้านยาทางตะวันตก','คนเมืองนี้ชอบชาเก๊กฮวย ดื่มแล้วชุ่มคอ ของดีต้องใช้น้ำจากบ่อน้ำพุหวาน'],['หลวงจีนจิ้งคง ที่วัดเมฆขาวทางตะวันออก','ชาที่ดีเริ่มจากน้ำที่เดือดพอดี ฟังเสียงกาให้เป็น'],['ช่างตีเหล็กจางต้าหนิว ที่โรงตีเหล็กทางใต้','ตีเหล็กทั้งวันคอแห้ง ถ้ามีแผงชาส่งถึงเตาได้คงดี']];
 const RPOS=[[500,110],[90,300],[520,420],[200,470]],POST=[330,300],DOCK=[440,552],WARE=[130,430];
 const dock=n=>{try{const o=D(),j=o.job;const it=[];if(!j)it.push({t:'รับงานแบกลังสินค้าไปโกดังเหนือ ค่าแรง 24 '+CUR+' ใช้แรงกาย 10',a:'take'});else if(j.k==='port')it.push({t:'เจ้าแบกลังอยู่ เอาไปส่งผู้ดูแลโกดังเหนือ',a:'has'},{t:'วางลังคืน ยกเลิกงาน',a:'drop'});else it.push({t:'เจ้ามีห่อของต้องส่งอยู่ ส่งให้เสร็จก่อน',a:'has'});it.push({t:'ถามเรื่องงานท่าเรือ',a:'info'});
   open(n.n,it,{rj:'dock',ent:x=>{if(!x)return;const p=D();if(x.a==='take'){if(p.job){shut();return say('เจ้ามีงานค้างอยู่')}stUp(p);if(p.st<10)return say('แรงกายไม่พอ เหลือ '+p.st+' ต้องมี 10',1);p.st-=10;p.job={k:'port',pay:24};fxs('crate');shut();return say('หัวหน้ากุลียกลังไม้ขึ้นบ่าเจ้า เอาไปส่งผู้ดูแลโกดังเหนือ กด Mเลือกโกดังสินค้าเหนือแล้วเดินไปได้')}
     if(x.a==='drop'){p.job=null;fxs('crate');shut();return say('วางลังคืนแล้ว ไม่ได้ค่าแรง')}
     if(x.a==='info')return say('เรือสินค้าเทียบท่าทั้งวัน ลังต้องไปถึงโกดังเหนือ แบกหนึ่งเที่ยวได้ 24 '+CUR+' ยิ่งแบกบ่อยฝีมือกุลียิ่งสูง ค่าแรงเพิ่มตามขั้น',1);say(x.t,1)}})}catch(e){er('ท่าเรือ',e)}};
 const ware=n=>{try{const o=D(),j=o.job;if(j&&j.k==='port'){const rk=rank(o.xp.port),pay=Math.floor(j.pay*(1+.1*(rk-1)));o.job=null;earn(o,pay);fxs('crate');fxs('coin');say('วางลังลงที่โกดัง ผู้ดูแลโกดังจ่ายค่าแรง '+pay+' '+CUR+' ตอนนี้มี '+NF(o.cash)+' '+CUR);xpAdd(o,'port',3);try{save()}catch(e){}return}
   say('ผู้ดูแลโกดังเหนือ รับลังสินค้าจากท่าเรือ ถ้าอยากได้ค่าแรง ไปรับงานจากหัวหน้ากุลีที่ท่าเรือสินค้าริมแม่น้ำ')}catch(e){er('โกดัง',e)}};
 const mailPay=i=>8+Math.floor(Math.hypot(RPOS[i][0]-POST[0],RPOS[i][1]-POST[1])/14);
 const post=n=>{try{const o=D(),j=o.job;const it=[];if(!j){const a=Math.floor(Date.now()/90000)%4,b=(a+1+Math.floor(Date.now()/270000)%3)%4;[a,b].forEach(i=>it.push({t:'รับห่อของไปส่ง'+RCP[i][0]+' ค่าส่ง '+mailPay(i)+' '+CUR+' ใช้แรงกาย 4',a:'take',i}))}else if(j.k==='mail')it.push({t:'เจ้าถือห่อของถึง'+RCP[j.to][0]+' อยู่',a:'has'},{t:'คืนห่อของ ยกเลิกงาน',a:'drop'});else it.push({t:'เจ้าแบกลังสินค้าอยู่ ส่งให้เสร็จก่อน',a:'has'});it.push({t:'ถามเรื่องงานส่งของ',a:'info'});
   open(n.n,it,{rj:'post',ent:x=>{if(!x)return;const p=D();if(x.a==='take'){if(p.job){shut();return say('เจ้ามีงานค้างอยู่')}stUp(p);if(p.st<4)return say('แรงกายไม่พอ เหลือ '+p.st+' ต้องมี 4',1);p.st-=4;p.job={k:'mail',to:x.i,pay:mailPay(x.i)};fxs('paper');shut();return say('รับห่อของแล้ว ผู้รับคือ'+RCP[x.i][0]+' กด Mเลือกชื่อผู้รับแล้วเดินไปส่ง')}
     if(x.a==='drop'){p.job=null;fxs('paper');shut();return say('คืนห่อของแล้ว ไม่ได้ค่าส่ง')}
     if(x.a==='info')return say('โรงส่งสารรับฝากห่อของถึงคนทั่วเมือง ยิ่งไกลค่าส่งยิ่งมาก ส่งถึงมือผู้รับแล้วได้เงินทันที',1);say(x.t,1)}})}catch(e){er('โรงส่งสาร',e)}};
 const rcp=i=>n=>{try{const o=D(),j=o.job;if(j&&j.k==='mail'&&j.to===i){const rk=rank(o.xp.mail),pay=Math.floor(j.pay*(1+.1*(rk-1)));o.job=null;earn(o,pay);fxs('paper');fxs('coin');say(RCP[i][0].split(' ')[0]+'รับห่อของแล้วจ่ายค่าส่ง '+pay+' '+CUR+' ตอนนี้มี '+NF(o.cash)+' '+CUR);xpAdd(o,'mail',3);try{save()}catch(e){}return}
   say(RCP[i][0].split(' ')[0]+'พูดว่า '+RCP[i][1])}catch(e){er('ผู้รับของ',e)}};

 /* ---------- โรงน้ำชา ---------- */
 const PER=['หาบเร่ขายผัก','บัณฑิตหนุ่มถือพัด','พ่อค้าผ้าไหม','จอมยุทธ์พเนจร','หลวงจีนชรา','แม่เฒ่าขายดอกไม้','เสมียนที่ว่าการ','กุลีท่าเรือ','นักเล่านิทาน','หมอยาเดินทาง'];
 const LINE=[t=>'ขอ'+t+'ถ้วยหนึ่ง',t=>'วันนี้อยากดื่ม'+t,t=>t+'หนึ่งที่ ขอร้อนๆ',t=>'ได้ยินว่า'+t+'ที่แผงนี้ดี ขอลองหน่อย',t=>'เดินมาเหนื่อย ขอ'+t];
 const DUR=300000,MAXC=4;let SES=null,CID=1;Q.ses=()=>SES;
 /* รอบ 202: ขยายแผง (ที่นั่งเพิ่ม ลูกค้าเข้าถี่ขึ้น ค่าเช่าเพิ่ม) ลูกค้าประจำ (ได้ชา 4 ดาวขึ้นไปครบ REGN ครั้ง) และเหตุการณ์ในร้านรอบละหนึ่งครั้ง (บอกด้วยเสียง ไม่เปิดเมนู ไม่ขัดจังหวะการชง) */
 const upOf=o=>{const u=o?o.up:0;return Number.isInteger(u)&&u>=0?Math.min(UPG.length,u):0},capOf=o=>MAXC+upOf(o);
 const sesCap=()=>SES&&Number.isInteger(SES.cap)&&SES.cap>=MAXC&&SES.cap<=MAXC+UPG.length?SES.cap:MAXC;
 const FAV=['lj','ol','set','jh','lj','jh','zao','lj','mo','jh'];/* ชาที่ลูกค้าแต่ละแบบชอบ เรียงตาม PER */
 const isReg=(o,i)=>!!o&&!!o.pv&&o.pv['p'+i]>=REGN,regN=o=>PVK.filter(k=>o.pv[k]>=REGN).length;
 const EV={caravan:{say:'ขบวนพ่อค้าต่างเมืองแวะพักม้าหน้าโรงน้ำชา ช่วงนี้ลูกค้าจะเข้าถี่ขึ้น',end:'ขบวนพ่อค้าออกเดินทางต่อแล้ว ลูกค้าเข้าตามปกติ',dur:70000,sn:'horse'},story:{say:'นักเล่านิทานขึ้นนั่งเล่าเรื่องกลางโรงน้ำชา คนฟังเพลินใจดี ช่วงนี้ทิปเพิ่ม 3 ใน 10',end:'นักเล่านิทานเล่าจบแล้ว ทิปกลับเป็นปกติ',dur:90000,sn:'clap'},rain:{say:'ฟ้าร้อง ฝนตั้งเค้า ลูกค้าหลบฝนอยู่ในโรงน้ำชา ช่วงนี้ลูกค้ารอได้นานขึ้น',end:'ฝนซาแล้ว ลูกค้ากลับมาใจร้อนตามปกติ',dur:80000,sn:'thunder'}},EVK=Object.keys(EV);
 const evNew=()=>({k:'',at:Math.floor(rnd(60000,190000)),until:0,end:0});
 const evOk=E=>!!E&&typeof E==='object'&&!Array.isArray(E)&&(E.k===''||!!EV[E.k])&&Number.isFinite(E.at)&&E.at>=0&&Number.isFinite(E.until)&&E.until>=0&&(E.end===0||E.end===1);
 const evOn=k=>!!SES&&evOk(SES.ev)&&SES.ev.k===k&&SES.act<SES.ev.until;
 const rentOf=o=>20+2*Math.floor(o.rep/10)+8*upOf(o);
 const cnt=s=>SES?SES.cust.filter(c=>c.st===s).length:0;
 const lack=(o,k)=>{const u=Object.assign({water:1,coal:1},REC[k].use),L=[];Object.keys(u).forEach(q=>{if(o.stock[q]<u[q])L.push(SN[q])});return L};
 const needList=o=>{const want={water:12,coal:12};o.rec.forEach(k=>{Object.keys(REC[k].use).forEach(q=>{want[q]=Math.max(want[q]||0,6)})});const L=[];let cost=0;Object.keys(want).forEach(q=>{const miss=want[q]-o.stock[q];if(miss>0){const n=Math.ceil(miss/PACK[q][0]);L.push([q,n]);cost+=Math.ceil(n*PACK[q][1]*1.2)}});return{L,cost}};
 const buyNeed=after=>{const o=D(),nd=needList(o);if(!nd.L.length){say('ของในแผงพอขายแล้ว ไม่ต้องสั่งเพิ่ม',1);return after()}
  yn('สั่งของให้เด็กส่งของวิ่งมาส่ง '+nd.L.map(e=>SN[e[0]]+' '+e[1]+' ห่อ').join(' ')+' รวม '+nd.cost+' '+CUR+' แพงกว่าตลาด 2 ใน 10 ตกลงไหม',()=>{const p=D(),n2=needList(p);if(p.cash<n2.cost){say('เงินไม่พอ ต้องใช้ '+n2.cost+' '+CUR+' เจ้ามี '+NF(p.cash),1);return after()}p.cash-=n2.cost;n2.L.forEach(e=>{p.stock[e[0]]=Math.min(9999,p.stock[e[0]]+e[1]*PACK[e[0]][0])});if(SES)SES.extra+=n2.cost;fxs('deliver');say('ของมาส่งครบแล้ว จ่ายไป '+n2.cost+' '+CUR+' เหลือ '+NF(p.cash),1);after()},after)};
 const stockTxt=o=>'ของในแผง '+STK.map(k=>SN[k]+' '+NF(o.stock[k])).join(' ');
 const HOW=['เจ้าเช่าแผงชงชาในโรงน้ำชาสมาคม เป้าหมายคือขายชาให้ได้กำไรและมีชื่อเสียง','ก่อนเปิดแผง ซื้อใบชา ถ่าน และน้ำให้พอ สั่งที่เคาน์เตอร์ได้ หรือเดินไปซื้อที่ร้านชำในตลาดจะถูกกว่า','เปิดแผงหนึ่งรอบนานห้านาที จ่ายค่าเช่าแผงตอนเปิด ลูกค้าจะทยอยเข้ามา มีเสียงกระดิ่งบอก','ที่หน้าแผง กดเลขได้เลย 1 รับคำสั่ง 2 ชงชา 3 ยกไปเสิร์ฟ 4 ฟังสถานะสั้นๆ 5 ของในแผงและสั่งของด่วน 6 สมุดสูตร 7 สถานะละเอียด 8 วิธีเล่น 9 ปิดแผง','รับคำสั่ง รายการแรกคือคำที่ลูกค้าพูด ถัดไปมี 4 ตัวเลือก กดเลข 1 ถึง 4 เลือกให้ตรงกับที่ได้ยิน จดผิดลูกค้าเดินออก','ชงชา ทำตามสูตรทีละขั้น เลขของแต่ละขั้นเหมือนเดิมเสมอ 1 ต้มน้ำ 2 ลวกกาและถ้วย 3 ตักใบชา 4 รินน้ำร้อน 5 ปิดฝาบ่มชา 6 รินชาใส่ถ้วย 7 เติมของแต่งรส 8 จัดของว่าง 9 บดชาและตีฟอง','ต้มน้ำต้องฟังเสียง กด 1 ตั้งกาบนเตา พอได้ยินเสียงน้ำเดือดกด 1 อีกครั้งเพื่อยกลง เร็วไปชาจืด ช้าไปชาฝาด เสียงน้ำเดือดดังขึ้นแปลว่าเดือดมานานแล้ว ให้รีบยกลง','ฟังเสียงลูกค้า ประตูอยู่ทางซ้าย กระดิ่งแล้วเสียงเท้าเดินเข้ามาคือลูกค้าใหม่ นั่งโต๊ะซ้ายสุดที่ว่าง เสียงเคาะถ้วยคือลูกค้าที่นั่งตรงนั้นเริ่มรอนาน เสิร์ฟหลังจากนี้เสียดาวหนึ่งดวง เสียงดันม้านั่งแล้วเดินไปทางซ้ายคือลูกค้าเดินออก','ผิดลำดับหนึ่งครั้งดาวลดหนึ่งดวง ผิดสามครั้งชากานั้นเสีย ต้องชงใหม่ กด Escape พักกานั้นไว้ก่อนแล้วไปรับคำสั่งคนอื่นได้','เสิร์ฟได้ 5 ดาวติดกัน ทิปเพิ่มขึ้นทีละขั้น ลูกค้ารอนานเกินจะเดินออกและชื่อเสียงลด','ถอยออกจากเคาน์เตอร์ด้วย Escape แผงจะพักรับลูกค้า เวลาไม่เดิน กด Enter ที่เคาน์เตอร์เพื่อกลับมา ทิ้งแผงเกินสองนาทีหรือเดินออกจากโรงน้ำชา แผงจะปิดเอง','ของที่เก็บมาเอง ใบชาสด ไผ่ฟืน น้ำพุหวาน เอามาใช้ที่แผงได้ ไม่ต้องซื้อ','ลูกค้าแบบไหนได้ชา 4 ดาวขึ้นไปครบ '+REGN+' ครั้ง จะกลายเป็นลูกค้าประจำ รอได้นานขึ้น ให้ทิปเพิ่ม 2 ใน 10 และมักสั่งชาที่ตัวเองชอบ ดูรายชื่อได้ที่เคาน์เตอร์ตอนยังไม่เปิดแผง','เมื่อชื่อเสียงแผงสูงพอ ขยายแผงได้ที่เคาน์เตอร์ตอนยังไม่เปิดแผง รับลูกค้าพร้อมกันได้เพิ่มทีละหนึ่งคน สูงสุด '+(MAXC+UPG.length)+' คน ลูกค้าเข้าถี่ขึ้น ค่าเช่าเพิ่มรอบละ 8 '+CUR,'ระหว่างเปิดแผงอาจมีเหตุการณ์หนึ่งครั้ง ขบวนพ่อค้าแวะพักทำให้ลูกค้าเข้าถี่ขึ้น นักเล่านิทานมาเล่าเรื่องทำให้ทิปเพิ่ม หรือฝนตั้งเค้าทำให้ลูกค้ารอได้นานขึ้น เกมบอกด้วยเสียงเมื่อเริ่มและเมื่อจบ'];
 const info=(t,L,back)=>open(t,L.map(x=>({t:x})).concat([{t:'กลับ',b:1}]),{rj:'thinfo',ent:x=>{if(x&&x.b)return back();say(x?x.t:'',1)},back,backT:'↩ กลับ'});
 const recLines=o=>o.rec.map(k=>REC[k].n+' ราคา '+REC[k].p+' '+CUR+' ขั้นตอน '+REC[k].s.map(s=>s+' '+STEP[s].n).join(' แล้ว ')+' ใช้ '+Object.keys(REC[k].use).map(q=>SN[q]).join(' ')+' น้ำ และถ่าน');
 const upT=o=>{const u=upOf(o);return u>=UPG.length?'แผงของเจ้าขยายเต็มที่แล้ว รับลูกค้าได้ '+capOf(o)+' คนพร้อมกัน':'ขยายแผง ให้รับลูกค้าได้ '+(capOf(o)+1)+' คนพร้อมกัน ตอนนี้ '+capOf(o)+' คน ค่าขยาย '+UPG[u][0]+' '+CUR+' ต้องมีชื่อเสียงแผง '+UPG[u][1]+' ค่าเช่าเพิ่มรอบละ 8 '+CUR};
 const upDo=()=>{const o=D(),u=upOf(o);if(u>=UPG.length)return say(upT(o),1);if(o.rep<UPG[u][1])return say('ชื่อเสียงแผงยังไม่ถึง '+UPG[u][1]+' ตอนนี้ '+o.rep+' เถ้าแก่เนี้ยหวังยังไม่ให้ขยาย เสิร์ฟให้ได้ 5 ดาวบ่อยๆ ชื่อเสียงจะขึ้น',1);if(o.cash<UPG[u][0])return say('เงินไม่พอค่าขยายแผง ต้องใช้ '+UPG[u][0]+' '+CUR+' เจ้ามี '+NF(o.cash),1);
  yn('จ่าย '+UPG[u][0]+' '+CUR+' ขยายแผงให้รับลูกค้าได้ '+(capOf(o)+1)+' คนพร้อมกัน ค่าเช่าเพิ่มรอบละ 8 '+CUR+' ตกลงไหม',()=>{const p=D(),u2=upOf(p);if(SES||u2!==u||u2>=UPG.length||p.rep<UPG[u2][1]||p.cash<UPG[u2][0]){say('ขยายแผงไม่สำเร็จ เงินไม่ถูกหัก',1);return SES?front(0):prep(8)}
    p.cash-=UPG[u2][0];p.up=u2+1;fxs('build');try{save()}catch(e){}say('ช่างไม้มาต่อโต๊ะและม้านั่งให้แผงของเจ้าแล้ว ตอนนี้รับลูกค้าได้ '+capOf(p)+' คนพร้อมกัน เงินเหลือ '+NF(p.cash)+' '+CUR,1);prep(8)},()=>prep(8))};
 const regLines=o=>PER.map((n,i)=>{const c=numOk(o.pv['p'+i],9999)?o.pv['p'+i]:0;return n+(c>=REGN?' เป็นลูกค้าประจำแล้ว ชอบสั่ง'+REC[FAV[i]].n:' พอใจฝีมือเจ้าแล้ว '+c+' ครั้ง อีก '+(REGN-c)+' ครั้งจะเป็นลูกค้าประจำ')});
 /* เคาน์เตอร์ตอนยังไม่เปิดแผง */
 const prep=idx=>{try{const o=D();const it=[{t:'เปิดแผง ค่าเช่ารอบนี้ '+rentOf(o)+' '+CUR+' เงินที่มี '+NF(o.cash),a:'open'},{t:'สั่งของตามที่แนะนำให้พอขายรอบนี้',a:'need'},{t:'เอาของในตะกร้ามาใช้ที่แผง ใบชาสด '+o.g.leaf+' ใบ ไผ่ฟืน '+o.g.wood+' ท่อน น้ำพุหวาน '+o.g.water+' ถัง',a:'conv'},{t:stockTxt(o),a:'say'},{t:'สมุดสูตรชา '+o.rec.length+' สูตร',a:'rec'},{t:'เรียนสูตรชาใหม่',a:'learn'},{t:'ชื่อเสียงแผง '+o.rep+' จาก 100 เปิดแผงมาแล้ว '+NF(o.days)+' รอบ เสิร์ฟแล้ว '+NF(o.served)+' ถ้วย ฝีมือปรุงชาขั้น '+rank(o.xp.tea)+' '+RKN[rank(o.xp.tea)-1],a:'say'},{t:'วิธีเล่น',a:'how'},{t:upT(o),a:'up'},{t:'ลูกค้าประจำของแผง '+regN(o)+' จาก '+PER.length+' แบบ',a:'regs'}];
   open('เคาน์เตอร์แผงชาของเจ้า',it,{rj:'thprep',ent:x=>{if(!x)return;const p=D();
     if(x.a==='open'){if(!p.reg){shut();return say('เจ้ายังไม่ได้ขึ้นทะเบียนราษฎร์ ไปที่ศาลาทะเบียนราษฎร์กลางเมืองก่อน')}const r=rentOf(p);if(p.cash<r)return say('เงินไม่พอค่าเช่าแผง ต้องใช้ '+r+' '+CUR+' เจ้ามี '+NF(p.cash)+' ลองหางานในเมืองก่อน',1);if(p.rec.every(k=>lack(p,k).length))return say('ของในแผงไม่พอชงชาสักสูตร สั่งของก่อน',1);
      p.cash-=r;p.days=Math.min(1e7,p.days+1);SES={id:Date.now(),last:Date.now(),act:0,away:0,cust:[],next:2500,served:0,inc:0,tip:0,rent:r,extra:0,streak:0,walk:0,five:0,endSaid:0,deco:p.deco>0?1:0,cap:capOf(p),ev:evNew()};if(p.deco>0)p.deco--;fxs('open');try{save()}catch(e){}say('เปิดแผงแล้ว รอบนี้นานห้านาที จ่ายค่าเช่า '+r+' '+CUR);return front(0)}
     if(x.a==='need')return buyNeed(()=>prep(1));
     if(x.a==='conv')return conv();
     if(x.a==='rec')return info('สมุดสูตรชา',recLines(p),()=>prep(4));
     if(x.a==='how')return info('วิธีเล่นแผงชา',HOW,()=>prep(7));
     if(x.a==='learn')return learn();
     if(x.a==='up')return upDo();if(x.a==='regs')return info('ลูกค้าประจำของแผง',regLines(p),()=>prep(9));
     say(x.t,1)}},idx|0)}catch(e){er('เคาน์เตอร์',e)}};
 const decoT=o=>'ประดับแผงด้วยช่อดอกโบตั๋น มี '+o.g.bouquet+' ช่อ หนึ่งช่อประดับได้ 3 รอบ ตอนนี้ประดับได้อีก '+o.deco+' รอบ ลูกค้าให้ทิปเพิ่ม 1 ใน 10';
 const conv=()=>{const o=D();open('เอาของในตะกร้ามาใช้ที่แผง',[{t:'คั่วใบชาสด '+o.g.leaf+' ใบ เป็นใบชาหลงจิ่ง ใบชาสด 2 ใบได้ 1 ที่',a:'leaf'},{t:'เทน้ำพุหวาน '+o.g.water+' ถัง ใส่โอ่งของแผง',a:'water'},{t:'เอาไผ่ฟืน '+o.g.wood+' ท่อน มาเป็นเชื้อไฟของแผง',a:'wood'},{t:decoT(o),a:'deco'},{t:'กลับ',a:'b'}],{rj:'thinfo',back:()=>prep(2),backT:'↩ กลับ',ent:x=>{if(!x||x.a==='b')return prep(2);const p=D();
   if(x.a==='deco'){if(p.g.bouquet<1)return say('ไม่มีช่อดอกโบตั๋นในตะกร้า จัดเองที่เรือนจัดดอกไม้ หรือซื้อจากกิจการของชาวเมือง',1);if(p.deco>96)return say('ดอกไม้ประดับแผงมีพอแล้ว',1);p.g.bouquet--;p.deco+=3;fxs('flower');upd(3,decoT(p));return say('ปักช่อดอกโบตั๋นประดับแผงแล้ว ประดับได้อีก '+p.deco+' รอบ ลูกค้าให้ทิปเพิ่ม 1 ใน 10',1)}
   if(x.a==='leaf'){const a=Math.min(Math.floor(p.g.leaf/2),9999-p.stock.lj);if(a<=0)return say(p.g.leaf<2?'ใบชาสดไม่พอ ต้องมีอย่างน้อย 2 ใบ':'ใบชาหลงจิ่งเต็มแผงแล้ว',1);p.g.leaf-=a*2;p.stock.lj+=a;fxs('leaf');upd(0,'คั่วใบชาสด '+p.g.leaf+' ใบ เป็นใบชาหลงจิ่ง ใบชาสด 2 ใบได้ 1 ที่');return say('คั่วใบชาสดได้ใบชาหลงจิ่ง '+a+' ที่ ตอนนี้มี '+NF(p.stock.lj)+' ที่',1)}
   if(x.a==='water'){const a=Math.min(p.g.water,9999-p.stock.water);if(a<=0)return say(p.g.water<1?'ไม่มีน้ำพุหวานในตะกร้า':'น้ำเต็มโอ่งแล้ว',1);p.g.water-=a;p.stock.water+=a;fxs('pour');upd(1,'เทน้ำพุหวาน '+p.g.water+' ถัง ใส่โอ่งของแผง');return say('เติมน้ำพุหวาน '+a+' ที่ ตอนนี้มี '+NF(p.stock.water)+' ที่',1)}
   if(x.a==='wood'){const a=Math.min(p.g.wood,9999-p.stock.coal);if(a<=0)return say(p.g.wood<1?'ไม่มีไผ่ฟืนในตะกร้า':'เชื้อไฟเต็มแผงแล้ว',1);p.g.wood-=a;p.stock.coal+=a;fxs('timber');upd(2,'เอาไผ่ฟืน '+p.g.wood+' ท่อน มาเป็นเชื้อไฟของแผง');return say('เติมเชื้อไฟ '+a+' ที่ ตอนนี้มี '+NF(p.stock.coal)+' ที่',1)}}})};
 const learn=()=>{const o=D(),L=Object.keys(REC).filter(k=>!o.rec.includes(k));if(!L.length){say('เจ้าเรียนสูตรชาครบทุกสูตรแล้ว',1);return prep(5)}
  open('เรียนสูตรชาใหม่ เงินที่มี '+NF(o.cash)+' '+CUR,L.map(k=>({t:REC[k].n+' ขายถ้วยละ '+REC[k].p+' ค่าเรียน '+REC[k].c+' '+CUR+' ต้องมีฝีมือปรุงชาขั้น '+REC[k].rk,k})).concat([{t:'กลับ',k:''}]),{rj:'thinfo',back:()=>prep(5),backT:'↩ กลับ',ent:x=>{if(!x||!x.k)return prep(5);const p=D(),r=REC[x.k];if(p.rec.includes(x.k))return prep(5);if(rank(p.xp.tea)<r.rk)return say('ฝีมือปรุงชายังไม่ถึงขั้น '+r.rk+' ตอนนี้ขั้น '+rank(p.xp.tea),1);if(p.cash<r.c)return say('เงินไม่พอ ต้องใช้ '+r.c+' '+CUR,1);p.cash-=r.c;p.rec.push(x.k);fxs('paper');try{save()}catch(e){}say('เรียนสูตร'+r.n+'แล้ว ขั้นตอน '+r.s.map(s=>STEP[s].n).join(' แล้ว '),1);prep(4)}})};
 /* หน้าแผง: ปุ่มเลข 1 ถึง 9 ความหมายตายตัว */
 const FT=()=>{const left=SES?Math.max(0,Math.ceil((DUR-SES.act)/1000)):0;return['1 รับคำสั่ง รอสั่ง '+cnt('wait')+' คน','2 ชงชา รอชง '+(cnt('ord')+cnt('brew'))+' กา','3 ยกไปเสิร์ฟ พร้อมเสิร์ฟ '+cnt('ready')+' ถ้วย','4 ฟังสถานะสั้นๆ','5 ของในแผง และสั่งของด่วน','6 สมุดสูตรชา','7 สถานะละเอียด','8 วิธีเล่น','9 ปิดแผงเก็บร้าน เหลือเวลา '+left+' วินาที']};
 const front=idx=>{if(!SES)return prep(0);const T=FT();open('หน้าแผงชา',T.map((t,i)=>({t,k:i+1})),{rj:'thfront',dig:d=>frontDo(+d),ent:x=>{if(x)frontDo(x.k)},back:()=>{shut();say('เจ้าถอยออกจากเคาน์เตอร์ แผงพักรับลูกค้า กด Enter ที่เคาน์เตอร์เพื่อกลับมา')},backT:'↩ ถอยออกจากเคาน์เตอร์ แผงพัก'},idx|0)};
 const frontSync=()=>{if(!(mine('thfront')&&SES))return;const T=FT();let ch=0;mn.items.forEach((x,i)=>{if(T[i]&&x.t!==T[i]){x.t=T[i];ch=1}});if(ch)mn=Object.assign({},mn)};
 const oldest=s=>{let b=null;SES.cust.forEach(c=>{if(c.st===s&&(!b||c.w>b.w))b=c});return b};
 const frontDo=k=>{try{if(!SES)return prep(0);const o=D();
   if(k===1){const c=oldest('wait');if(!c)return say('ไม่มีลูกค้ารอสั่ง',1);return order(c)}
   if(k===2){const c=oldest('brew')||oldest('ord');if(!c)return say('ไม่มีคำสั่งรอชง',1);if(!c.used){const L=lack(o,c.rec);if(L.length)return say('ของไม่พอชง'+REC[c.rec].n+' ขาด '+L.join(' ')+' กด 5 สั่งของด่วน',1);const u=Object.assign({water:1,coal:1},REC[c.rec].use);Object.keys(u).forEach(q=>{o.stock[q]-=u[q]});c.used=1;c.rem=REC[c.rec].s.slice();c.boil=null;c.mist=0}c.st='brew';return brew(c)}
   if(k===3){const c=oldest('ready');if(!c)return say('ยังไม่มีชาพร้อมเสิร์ฟ',1);return serve(c)}
   if(k===4)return say('รอสั่ง '+cnt('wait')+' คน รอชง '+(cnt('ord')+cnt('brew'))+' กา พร้อมเสิร์ฟ '+cnt('ready')+' ถ้วย เหลือเวลา '+Math.max(0,Math.ceil((DUR-SES.act)/1000))+' วินาที',1);
   if(k===5)return open('ของในแผง',[{t:stockTxt(o),a:'say'},{t:'สั่งของด่วนตามที่ขาด',a:'need'},{t:'กลับหน้าแผง',a:'b'}],{rj:'thinfo',back:()=>front(4),backT:'↩ กลับหน้าแผง',ent:x=>{if(!x)return;if(x.a==='need')return buyNeed(()=>front(4));if(x.a==='b')return front(4);say(x.t,1)}});
   if(k===6)return info('สมุดสูตรชา',recLines(o),()=>front(5));
   if(k===7)return say('รอบนี้เสิร์ฟแล้ว '+SES.served+' ถ้วย รายรับ '+SES.inc+' ทิป '+SES.tip+' ค่าเช่า '+SES.rent+' ค่าของด่วน '+SES.extra+' ลูกค้าเดินออก '+SES.walk+' คน เสิร์ฟ 5 ดาวติดกัน '+SES.streak+' ถ้วย ชื่อเสียง '+o.rep+' เงิน '+NF(o.cash)+' '+CUR+' แผงรับลูกค้าได้ '+sesCap()+' คนพร้อมกัน ลูกค้าประจำ '+regN(o)+' แบบ',1);
   if(k===8)return info('วิธีเล่นแผงชา',HOW,()=>front(7));
   if(k===9)return yn('ปิดแผงเก็บร้านตอนนี้ใช่ไหม ลูกค้าที่เหลือจะกลับไป',()=>sesEnd('เจ้าปิดแผงเก็บร้าน'),()=>front(8))}catch(e){er('หน้าแผง',e)}};
 const order=c=>{const it=[{t:PER[c.per]+' พูดว่า: '+c.line,k:''}].concat(c.opt.map((k,i)=>({t:(i+1)+' '+REC[k].n,k})));
  const pickO=k=>{if(!SES||!SES.cust.includes(c)||c.st!=='wait')return front(0);if(k===c.rec){c.st='ord';fxs('write');say('จดคำสั่ง '+REC[k].n+' ให้'+PER[c.per]+'แล้ว',1);return front(1)}
   SES.cust.splice(SES.cust.indexOf(c),1);SES.walk++;SES.streak=0;const o=D();o.rep=Math.max(0,o.rep-1);fxs('leave',seatPan(c));say('จดผิด '+PER[c.per]+'บอกว่าไม่ได้สั่งอย่างนั้น แล้วเดินออกไป ชื่อเสียงลด',1);front(0)};
  open('รับคำสั่ง',it,{rj:'thord',dig:d=>{const i=+d-1;if(i>=0&&i<c.opt.length)pickO(c.opt[i]);else say('กดเลข 1 ถึง '+c.opt.length,1)},ent:x=>{if(!x)return;if(!x.k)return say(x.t,1);pickO(x.k)},back:()=>front(0),backT:'↩ กลับหน้าแผง'})};
 const brewItems=c=>{const it=c.rem.map(s=>({t:s+' '+(s===1&&c.boil&&!c.boil.off?'ยกกาลงจากเตา ฟังเสียงน้ำเดือดก่อน':STEP[s].n),s}));it.push({t:'ดูสูตร'+REC[c.rec].n,a:'rec'},{t:'เททิ้งแล้วเริ่มชงใหม่ ใช้ของชุดใหม่',a:'redo'});return it};
 const brew=c=>open('ชง'+REC[c.rec].n+'ให้'+PER[c.per]+' กดเลขเลือกขั้นตอน กด Escape พักกานี้ไว้ก่อน',brewItems(c),{rj:'thbrew',cid:c.id,dig:d=>brewDo(c,+d),ent:x=>{if(!x)return;if(x.s)return brewDo(c,x.s);if(x.a==='rec')return say(REC[c.rec].n+' ขั้นตอน '+REC[c.rec].s.map(s=>s+' '+STEP[s].n).join(' แล้ว '),1);if(x.a==='redo'){c.used=0;c.rem=REC[c.rec].s.slice();c.boil=null;c.mist=0;c.st='ord';fxs('dump',null,'brew');blSync();say('เทชากานี้ทิ้งแล้ว กด 2 เพื่อเริ่มชงใหม่',1);return front(1)}},back:()=>{say('พักกานี้ไว้ก่อน',1);front(0)},backT:'↩ พักกานี้ไว้ กลับหน้าแผง'});
 const brewDo=(c,d)=>{try{if(!SES||!SES.cust.includes(c)||c.st!=='brew')return front(0);const all=REC[c.rec].s,need=c.rem[0],now=Date.now();
   if(d===1&&c.boil&&!c.boil.off&&need===1){const b=c.boil;b.off=1;if(now<b.ready){c.mist++;say('ยกกาลงเร็วไป น้ำยังไม่เดือด ชาจะจืด เสียดาวหนึ่งดวง',1)}else if(now>b.ready+6000){c.mist++;say('น้ำเดือดนานเกินไป น้ำแก่ ชาจะฝาด เสียดาวหนึ่งดวง',1)}else say('ยกกาลงตอนน้ำเดือดพอดี',1);fxs('lift',null,'brew');c.rem.shift();blSync();return brewNext(c)}
   if(!(d>=1&&d<=9))return;if(!c.rem.includes(d))return say(all.includes(d)?'ขั้น'+STEP[d].n+'ทำไปแล้ว':'สูตรนี้ไม่มีขั้น'+STEP[d].n,1);
   if(d!==need){c.mist++;if(c.mist>=3){c.pen++;c.used=0;c.rem=all.slice();c.boil=null;c.mist=0;c.st='ord';fxs('dump',null,'brew');blSync();say('พลาดครบสามครั้ง ชากานี้เสีย ต้องเริ่มชงใหม่ด้วยของชุดใหม่',1);return front(1)}return say('ผิดลำดับ ต้อง'+STEP[need].n+'ก่อน พลาดแล้ว '+c.mist+' ครั้ง',1)}
   if(d===1){c.boil={ready:now+rnd(3000,7000),off:0,cueT:0};fxs('fire',null,'brew');say('ตั้งกาบนเตาถ่านแล้ว ฟังเสียงน้ำเดือด แล้วกด 1 อีกครั้งเพื่อยกลง',1);if(mine('thbrew')&&mn.items[0]&&mn.items[0].s===1){mn.items[0].t='1 ยกกาลงจากเตา ฟังเสียงน้ำเดือดก่อน';mn=Object.assign({},mn)}return}
   fxs(STEP[d].sn,null,'brew');c.rem.shift();say(STEP[d].ok,1);brewNext(c)}catch(e){er('ชงชา',e)}};
 const brewNext=c=>{if(!c.rem.length){c.st='ready';fxs('pot',null,'brew',brewTail(),1);say('ชง'+REC[c.rec].n+'เสร็จ พร้อมเสิร์ฟ',1);return front(2)}brew(c)};
 const serve=c=>{try{const o=D(),r=REC[c.rec];let stars=5-c.pen-c.mist-(c.w>c.pat*.6?1:0);stars=Math.max(1,Math.min(5,stars));const pay=stars>=3?r.p:Math.ceil(r.p/2);let tip=stars===5?Math.ceil(r.p*.3):stars===4?Math.ceil(r.p*.15):0;
   if(stars===5){SES.streak++;SES.five++;tip+=Math.min(5,SES.streak-1)*Math.ceil(r.p*.1);o.rep=Math.min(100,o.rep+1)}else{SES.streak=0;if(stars<=2)o.rep=Math.max(0,o.rep-1)}
   if(tip>0)tip=Math.ceil(tip*(1+(o.robe?.2:0)+(SES.deco?.1:0)+(c.reg?.2:0)+(evOn('story')?.3:0)));/* รอบ 201: ชุดผ้าไหมและช่อดอกไม้ประดับแผงเพิ่มทิป รอบ 202: ลูกค้าประจำและช่วงนักเล่านิทานเพิ่มทิป */
   let newReg=0;if(stars>=4&&o.pv&&c.per>=0&&c.per<PER.length){const pk='p'+c.per,b0=numOk(o.pv[pk],9999)?o.pv[pk]:0;o.pv[pk]=Math.min(9999,b0+1);if(b0+1===REGN)newReg=1}
   SES.cust.splice(SES.cust.indexOf(c),1);earn(o,pay+tip);SES.served++;SES.inc+=pay;SES.tip+=tip;o.served=Math.min(1e9,o.served+1);{const sp=seatPan(c);fxs('serve',sp,'brew');if(tip>0)fxs(stars===5&&SES.streak>=2?'tip2':'tip',sp);fxs('sip',sp)}
   say('เสิร์ฟ'+r.n+'ให้'+PER[c.per]+' ได้ '+stars+' ดาว รับ '+pay+' '+CUR+(tip?' ทิป '+tip:'')+(SES.streak>=2?' 5 ดาวติดกัน '+SES.streak+' ถ้วย':''),1);xpAdd(o,'tea',stars===5?3:2);if(newReg)say(PER[c.per]+'ติดใจฝีมือชงชาของเจ้า กลายเป็นลูกค้าประจำของแผงแล้ว ต่อไปจะรอได้นานขึ้นและให้ทิปเพิ่ม 2 ใน 10');front(cnt('wait')?0:cnt('ord')+cnt('brew')?1:cnt('ready')?2:0)}catch(e){er('เสิร์ฟ',e)}};
 const sesEnd=why=>{try{if(!SES)return;const s=SES;SES=null;blStop();{const z=zNow();if(z&&z.id===ZT)fxs('close')}if(mine('th')||mine('yn'))shut();const o=D(),profit=s.inc+s.tip-s.rent-s.extra;try{save()}catch(e){}
   say(why+' สรุปรอบนี้ เสิร์ฟ '+s.served+' ถ้วย ได้ 5 ดาว '+s.five+' ถ้วย รายรับ '+s.inc+' ทิป '+s.tip+' ค่าเช่า '+s.rent+' ค่าของด่วน '+s.extra+(profit>=0?' กำไร '+profit:' ขาดทุน '+(-profit))+' '+CUR+' ลูกค้าเดินออก '+s.walk+' คน ชื่อเสียงแผง '+o.rep+' เงินที่มี '+NF(o.cash)+' '+CUR)}catch(e){er('ปิดแผง',e);SES=null}};
 const counter=()=>{try{if(SES)return front(cnt('wait')?0:cnt('brew')+cnt('ord')?1:cnt('ready')?2:0);prep(0)}catch(e){er('เคาน์เตอร์',e)}};
 const keeper=n=>say('เถ้าแก่เนี้ยหวังผู้ดูแลโรงน้ำชาพูดว่า แผงว่างมีให้เช่าเป็นรอบ ไปที่เคาน์เตอร์แผงชาของเจ้าแล้วกด Enter ค่าเช่าขึ้นตามชื่อเสียงของแผง ชงให้ถูกสูตร ลูกค้าจะกลับมาอีก');
 /* ตัวเดินเวลาของแผงชาและการตกปลา ทุกครึ่งวินาที */
 setInterval(()=>{try{const now=Date.now();preTick(now);
   if(S.fl&&at()){S.fl=false;try{flyFx(false)}catch(e){}}/* บนดาวนี้ไม่มีใครอยู่บนฟ้าได้ (กรณีถูกย้ายตัวมาทั้งที่ยังเหาะ) */
   if(FI){const z=zNow();if(!z||z.id!==ZC||Math.hypot(S.x-FI.x,S.y-FI.y)>4)FI=null;else if(!FI.cue&&now>=FI.bite){FI.cue=now;fxs('bite');say('ปลาฮุบเหยื่อ',1)}else if(FI.cue&&now-FI.cue>2400){FI=null;say('ปลากินเหยื่อแล้วหนีไป เหวี่ยงเบ็ดใหม่ได้',1)}}
   if(!SES){if(BL)blStop();return}const dt=Math.max(0,Math.min(1500,now-SES.last));SES.last=now;const z=zNow();if(!z||z.id!==ZT)return sesEnd('เจ้าเดินออกจากโรงน้ำชา แผงปิดเอง');
   if(!(mine('th')||mine('yn'))){blSync();SES.away+=dt;if(SES.away>120000)sesEnd('เจ้าทิ้งแผงไว้นานเกินสองนาที แผงปิดเอง');return}
   SES.away=0;SES.act+=dt;const o=D(),over=SES.act>=DUR;
   {const E=SES.ev;if(evOk(E)){if(!over&&!E.k&&SES.act>=E.at){E.k=pickR(EVK);E.until=SES.act+EV[E.k].dur;fxs(EV[E.k].sn);say(EV[E.k].say)}else if(E.k&&!E.end&&SES.act>=E.until){E.end=1;say(EV[E.k].end)}}}
   if(!over){SES.next-=dt;if(SES.next<=0){SES.next=rnd(.7,1.3)*Math.max(9000,22000-o.rep*150)*(1-.07*upOf(o))*(evOn('caravan')?.5:1);if(SES.cust.length<sesCap()){const per=Math.floor(Math.random()*PER.length),rg=isReg(o,per),rec=rg&&o.rec.includes(FAV[per])?FAV[per]:pickR(o.rec),pool=Object.keys(REC).filter(k=>k!==rec);for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}const opt=[rec].concat(pool.slice(0,3));for(let i=opt.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[opt[i],opt[j]]=[opt[j],opt[i]]}
      const c={id:CID++,per,rec,line:rg?'มาอีกแล้ว ขอ'+REC[rec].n+'เหมือนเคย':pickR(LINE)(REC[rec].n),st:'wait',w:0,pat:(rnd(75000,105000)+5000*rank(o.xp.tea))*(rg?1.2:1),opt,rem:[],mist:0,pen:0,used:0,boil:null,reg:rg?1:0,seat:seatFree(),tap:0};SES.cust.push(c);fxs('enter',seatPan(c));say(PER[c.per]+(rg?' ลูกค้าประจำ ':'')+'เดินเข้ามาที่แผง')}}}
   else if(!SES.endSaid){SES.endSaid=1;say('หมดเวลารอบนี้แล้ว ไม่รับลูกค้าเพิ่ม เสิร์ฟคนที่เหลือให้ครบ')}
   SES.cust.slice().forEach(c=>{c.w+=evOn('rain')?dt*.5:dt;if(!c.tap&&c.w>c.pat*.6&&now-tapT>1500){c.tap=1;tapT=now;fxs('tap',seatPan(c))}/* รอบ 205: เสียงน้ำเดือดย้ายไปเป็นเสียงวนต่อเนื่อง (blSync) ลูกค้าที่รอเกิน 6 ใน 10 ของความอดทน (เสิร์ฟหลังจากนี้เสียดาวหนึ่งดวง) เคาะถ้วยกับโต๊ะหนึ่งครั้ง */
    const lim=c.pat*(c.st==='brew'||c.st==='ready'?1.3:1);if(c.w>lim){SES.cust.splice(SES.cust.indexOf(c),1);SES.walk++;SES.streak=0;o.rep=Math.max(0,o.rep-1);fxs('leave',seatPan(c));say(PER[c.per]+'รอนานเกินไป เดินออกจากแผง ชื่อเสียงลด');if(mine('thord')||(mine('thbrew')&&mn.cid===c.id))front(0)}});
   if(over&&(!SES.cust.length||SES.act>DUR+90000))return sesEnd('หมดเวลาเปิดแผง');
   blSync();frontSync()}catch(e){er('ตัวเดินเวลา',e)}},500);

 /* ---------- รอบ 201: ของกิน ของใช้ และสมุดสะสม ---------- */
 const EAT={grill:{st:22,f:35,sn:'eat',v:'กิน'},candy:{st:14,f:25,sn:'eat',v:'กิน'},balm:{st:30,f:30,sn:'drink',v:'ดื่ม'}},EK=Object.keys(EAT);
 const fullUp=o=>{const now=Date.now(),n=Math.floor((now-o.fullT)/6000);if(n>0){o.full=Math.max(0,o.full-n);o.fullT+=n*6000}if(o.fullT>now)o.fullT=now;return o.full};
 const eatT=(o,k)=>EAT[k].v+GN[k][0]+' มี '+o.g[k]+' '+GN[k][1]+' แรงกายเพิ่ม '+EAT[k].st+' ความอิ่มเพิ่ม '+EAT[k].f;
 const bodyT=o=>'แรงกาย '+o.st+' จาก 100 ความอิ่ม '+o.full+' จาก 100';
 const robeT=o=>o.robe?'เจ้าสวมชุดผ้าไหมปักลายอยู่ ลูกค้าแผงชาให้ทิปเพิ่ม 2 ใน 10':'สวมชุดผ้าไหมปักลาย มี '+o.g.robe+' ชุด สวมแล้วลูกค้าแผงชาให้ทิปเพิ่ม 2 ใน 10';
 const eat=k=>{const o=D(),e=EAT[k];stUp(o);fullUp(o);if(o.g[k]<1){say('ไม่มี'+GN[k][0]+'ในตะกร้า ทำเองที่'+(k==='balm'?'เตาปรุงยาหลังร้านยา':'ครัวริมท่า')+' หรือซื้อจากกิจการของชาวเมือง',1);return 0}
   if(o.st>=100){say('แรงกายเต็ม 100 อยู่แล้ว เก็บไว้'+e.v+'ตอนเหนื่อยดีกว่า',1);return 0}
   if(o.full+e.f>100){say('ยังอิ่มอยู่ ความอิ่ม '+o.full+' จาก 100 '+e.v+'เพิ่มไม่ไหว ความอิ่มลดเองหกวินาทีต่อหนึ่งแต้ม',1);return 0}
   o.g[k]--;o.full+=e.f;o.st=Math.min(100,o.st+e.st);fxs(e.sn);say(e.v+GN[k][0]+'แล้ว '+bodyT(o)+' เหลือ '+o.g[k]+' '+GN[k][1],1);return 1};
 const useMenu=()=>{try{const o=D();stUp(o);fullUp(o);const it=EK.map(k=>({t:eatT(o,k),k}));it.push({t:robeT(o),k:'robe'},{t:bodyT(o),k:''},{t:'กลับสมุดอาชีพ',k:'b'});
   open('กินและใช้ของในตะกร้า',it,{rj:'use',back:()=>book(),backT:'↩ กลับสมุดอาชีพ',ent:x=>{if(!x)return;if(x.k==='b')return book();const p=D();stUp(p);fullUp(p);if(!x.k)return say(bodyT(p),1);
     if(x.k==='robe'){if(p.robe)return say(robeT(p),1);if(p.g.robe<1)return say('ไม่มีชุดผ้าไหมปักลายในตะกร้า ตัดเย็บเองที่โรงทอผ้าและตัดเย็บ หรือซื้อจากกิจการของชาวเมือง',1);p.g.robe--;p.robe=1;fxs('snip');upd(EK.length,robeT(p));try{save()}catch(e){}return say('เจ้าสวมชุดผ้าไหมปักลายแล้ว ต่อไปลูกค้าแผงชาให้ทิปเพิ่ม 2 ใน 10',1)}
     if(eat(x.k)){EK.forEach((k,i)=>upd(i,eatT(p,k)));upd(EK.length+1,bodyT(p))}}})}catch(e){er('ใช้ของ',e)}};
 const COLK=GK.concat(['bath']),COLM=[[6,40],[12,120],[COLK.length,300]];
 const colN=o=>COLK.filter(k=>o.seen[k]===1).length;
 const colChk=o=>{const n=colN(o);while(o.col<COLM.length&&n>=COLM[o.col][0]){const m=COLM[o.col];o.col++;earn(o,m[1]);fxs('bellnote0');say('สมุดสะสมของเจ้ามีของครบ '+m[0]+' ชนิด สมาคมการค้ามอบรางวัล '+m[1]+' '+CUR)}};
 const colTick=o=>{let ch=0;GK.forEach(k=>{if(o.g[k]>0&&o.seen[k]!==1){o.seen[k]=1;ch=1}});if(ch)colChk(o);return ch};
 const colT=o=>{const miss=COLK.filter(k=>o.seen[k]!==1);return 'สมุดสะสม เคยมีของแล้ว '+colN(o)+' จาก '+COLK.length+' ชนิด'+(miss.length?' ยังขาด '+miss.map(k=>itN(k)).join(' '):' ครบทุกชนิดแล้ว')};

 /* ---------- รอบ 201: กิจการของผู้เล่น ----------
    ผู้เล่นจดทะเบียนกิจการที่สมาคมการค้า วางของที่หาได้หรือทำขึ้นบนแผง ตั้งราคาเอง ผู้เล่นคนอื่นมาซื้อได้ที่ลานกิจการชาวเมือง แม้เจ้าของไม่ได้ออนไลน์
    ไม่มีช่องใหม่ในฐานข้อมูล ใช้ช่องเดิมสองช่องที่กฎฐานข้อมูลรอบ 175 อนุญาตอยู่แล้ว
      ป้ายร้าน   mapchat/rjbiz/{uid เจ้าของ} = {n ชื่อเจ้าของ, tt ชื่อกิจการ, m รายการแผง, t เวลาเซิร์ฟเวอร์}   (rjbiz ไม่ใช่รหัสเขต ตัวฟังแชทแผนที่ฟังเฉพาะรหัสเขตจริง จึงไม่มีใครได้ยินเป็นแชท)
      ยอดซื้อ   bossdmg/rj{uid เจ้าของ}{รหัสของ 1 ตัว}{เลขแผงฐาน 36}/{uid ผู้ซื้อ} = {d จำนวนที่ผู้ซื้อคนนี้ซื้อสะสมจากแผงนี้, t เวลาเซิร์ฟเวอร์}   (ตัวฟังเลือดบอสฟังเฉพาะรหัสบอสจริง รหัสขึ้นต้น rj ไม่ชนรหัสบอสโลกที่ขึ้นต้น wb)
    ทุกคนเขียนได้เฉพาะช่องของตัวเอง จึงไม่มีใครแก้ของคนอื่น ของเหลือบนแผง = จำนวนที่วาง ลบ ผลรวมยอดซื้อของทุกคน
    ผู้ซื้อ: จดรายการค้างลงเซฟ เขียนยอดซื้อ แล้วอ่านป้ายร้านกับยอดรวมซ้ำ ถ้าแผงถูกถอด ราคาเปลี่ยน หรือยอดเกินของที่วาง ให้ถอยยอดคืน เงินถูกหักเมื่อได้ของเท่านั้น
    เจ้าของ: จะลดของบนแผงหรือเปลี่ยนราคา ต้องถอดแผงออกจากป้ายก่อน แล้วค่อยนับยอดขายสุดท้าย เลขแผงไม่ใช้ซ้ำ รายได้คิดจากยอดสูงสุดที่เคยนับได้ หักค่าธรรมเนียมตลาด 5 ใน 100 */
 const KC={leaf:'a',wood:'b',fish:'c',water:'d',clay:'e',peach:'f',grill:'g',candy:'h',cup:'i',basket:'j',bloom:'k',cocoon:'l',herb:'m',bouquet:'n',fbasket:'o',cloth:'p',robe:'q',balm:'r',bath:'s'},KCI={};Object.keys(KC).forEach(k=>{KCI[KC[k]]=k});
 const SVC={bath:{n:'รอบอาบน้ำสมุนไพร',u:'รอบ',base:25,use:{water:3,wood:2,herb:1},st:3,gain:50,cd:600000}};
 const BT={f:{n:'ร้านอาหารและของกิน',L:['grill','candy','fish','peach']},c:{n:'ร้านของฝีมือ',L:['cup','basket','bouquet','fbasket','cloth','robe']},r:{n:'แผงของสดและของป่า',L:['leaf','wood','water','clay','bloom','cocoon','herb']},m:{n:'ร้านยาและโรงอาบน้ำสมุนไพร',L:['balm','herb','bath']}},BTK=Object.keys(BT);
 const FEE=150,MAXL=8,DAY30=2592e6,LOTMAX=1295;
 const itN=k=>k==='bath'?SVC.bath.n:GN[k][0],itU=k=>k==='bath'?SVC.bath.u:GN[k][1],itB=k=>k==='bath'?SVC.bath.base:GN[k][2];
 const pMin=k=>k==='bath'?10:itB(k),pMax=k=>itB(k)*10,pDef=k=>Math.ceil(itB(k)*1.5);
 const useT=u=>Object.keys(u).map(q=>GN[q][0]+' '+u[q]+' '+GN[q][1]).join(' ');
 const cleanN=(s,mx)=>String(s==null?'':s).replace(/[^฀-๿a-zA-Z0-9 ]/g,'').replace(/\s+/g,' ').trim().slice(0,mx||16).trim();
 const nameBad=s=>typeof s!=='string'||s.length<2||s.length>16||BAD.test(s);
 const hintT=k=>EAT[k]?' '+EAT[k].v+'แล้วแรงกายเพิ่ม '+EAT[k].st:k==='bath'?' อาบแล้วแรงกายเพิ่ม '+SVC.bath.gain:k==='robe'?' สวมแล้วลูกค้าแผงชาให้ทิปเพิ่ม':k==='bouquet'?' ใช้ประดับแผงชาได้':'';
 const BZ={busy:0,busyT:0,seq:0,pollT:0,pubT:0,pubNeed:0,pubFail:0,tok:0,mk:null,mkT:0,fail:0,ok:0,perm:0,permT:0,lastErr:'',boot:0,recT:0,orph:0,verT:Date.now()};Q.BZ=BZ;
 const MPx=()=>{try{if(window.__MP_OFF||window.__HALTED)return null;const vc=HOOK.vc&&HOOK.vc(),M=vc&&vc.MP;return M&&M.ready&&M.rt&&M.rdb&&M.auth&&M.auth.currentUser?M:null}catch(e){return null}};
 const myU=()=>{const M=MPx();return M?String(M.auth.currentUser.uid||''):''};
 const uOk=u=>typeof u==='string'&&/^[A-Za-z0-9_-]{1,34}$/.test(u);
 const sNow=()=>{try{const v=HOOK.vc&&HOOK.vc(),n=v&&typeof v.srvNow==='function'?+v.srvNow():Date.now();return Number.isFinite(n)&&n>0?n:Date.now()}catch(e){return Date.now()}};
 const slp=ms=>new Promise(r=>setTimeout(r,ms));
 const TOx=(p,ms)=>new Promise((res,rej)=>{let d=0;const t=setTimeout(()=>{if(!d){d=1;rej(new Error('หมดเวลารอเซิร์ฟเวอร์'))}},ms);Promise.resolve(p).then(v=>{if(!d){d=1;clearTimeout(t);res(v)}},e=>{if(!d){d=1;clearTimeout(t);rej(e)}})});
 const dbGet=async p=>{const M=MPx();if(!M)throw new Error('ออฟไลน์');const s=await TOx(M.rt.get(M.rt.ref(M.rdb,p)),8000);return s&&typeof s.val==='function'?s.val():null};
 const dbSet=async(p,v)=>{const M=MPx();if(!M)throw new Error('ออฟไลน์');if(v===null)return TOx(M.rt.remove(M.rt.ref(M.rdb,p)),8000);return TOx(M.rt.set(M.rt.ref(M.rdb,p),v),8000)};
 const TSV=()=>{const M=MPx();if(!M)throw new Error('ออฟไลน์');return M.rt.serverTimestamp()};
 const lotKey=(u,k,lot)=>'rj'+u+KC[k]+lot.toString(36);
 const sumOf=(node,me)=>{let sum=0,mine=0;if(node&&typeof node==='object'&&!Array.isArray(node))Object.keys(node).forEach(u=>{const v=node[u],d=v&&typeof v==='object'&&typeof v.d==='number'&&Number.isFinite(v.d)&&v.d>0&&v.d<=1e6?Math.floor(v.d):0;sum+=d;if(u===me)mine=d});return{sum,mine}};
 /* ซื้อชนกันพร้อมกันจนยอดเกินของที่วาง: คนที่เขียนยอดทีหลังสุดตามเวลาเซิร์ฟเวอร์ (เกินมากี่ชิ้นก็ถอยเท่านั้นคน) ต้องถอย ทุกเครื่องคิดได้ผลตรงกัน จึงมีผู้ได้ของพอดีจำนวน */
 const winOf=(node,me,put)=>{const L=[];let sum=0;if(node&&typeof node==='object'&&!Array.isArray(node))Object.keys(node).forEach(u=>{const v=node[u],d=v&&typeof v==='object'&&typeof v.d==='number'&&Number.isFinite(v.d)&&v.d>0&&v.d<=1e6?Math.floor(v.d):0;if(d<1)return;sum+=d;L.push([typeof v.t==='number'&&Number.isFinite(v.t)?v.t:0,u])});
   if(sum<=put)return true;L.sort((x,y)=>y[0]-x[0]||(x[1]<y[1]?1:x[1]>y[1]?-1:0));return !L.slice(0,sum-put).some(e=>e[1]===me)};
 const enc=b=>'1;'+b.ty+';'+b.lots.map(L=>KC[L.k]+'.'+L.lot.toString(36)+'.'+L.put+'.'+L.p).join(',');
 const dec=(u,v)=>{try{if(!v||typeof v!=='object'||typeof v.m!=='string'||v.m.length>130)return null;const a=v.m.split(';');if(a.length!==3||a[0]!=='1'||!BT[a[1]])return null;const nm=cleanN(v.tt);if(nameBad(nm))return null;const lots=[];
   (a[2]?a[2].split(','):[]).slice(0,MAXL).forEach(s=>{const q=s.split('.');if(q.length!==4||!/^[0-9a-z]{1,2}$/.test(q[1])||!/^[0-9]{1,4}$/.test(q[2])||!/^[0-9]{1,4}$/.test(q[3]))return;const k=KCI[q[0]],lot=parseInt(q[1],36),put=+q[2],p=+q[3];
    if(!k||!BT[a[1]].L.includes(k)||!(lot>=1&&lot<=LOTMAX)||!(p>=pMin(k)&&p<=pMax(k))||lots.some(x=>x.k===k))return;lots.push({k,lot,put,p,rem:0})});
   return{u,o:(typeof v.n==='string'&&cleanN(v.n,24))||'ชาวเมือง',n:nm,ty:a[1],lots,t:typeof v.t==='number'&&Number.isFinite(v.t)?v.t:0}}catch(e){return null}};
 const nerr=(w,e)=>{BZ.fail++;const m=String((e&&e.message)||e);BZ.lastErr=w+' '+m;if(/permission/i.test(m)){BZ.perm++;BZ.permT=Date.now()}};
 /* ทำรายการกับเซิร์ฟเวอร์ทีละรายการ quiet = งานเบื้องหลัง ไม่พูดเมื่อไม่ว่างหรือผิดพลาด คืน 1 เมื่อสำเร็จ */
 const run=async(w,fn,quiet)=>{if(BZ.busy){if(!quiet)say('กำลังทำรายการก่อนหน้าอยู่ รอสักครู่แล้วกดใหม่',1);return 0}if(!MPx()||!uOk(myU())){if(!quiet)say('ตอนนี้ติดต่อสมาคมการค้าไม่ได้ ต้องต่ออินเทอร์เน็ตก่อน',1);return 0}
   const tk=BZ.seq=(BZ.seq|0)%1e9+1;BZ.busy=tk;BZ.busyT=Date.now();try{await fn();BZ.ok++;return 1}catch(e){nerr(w,e);if(!quiet)say('ทำรายการไม่สำเร็จ ติดต่อสมาคมการค้าไม่ได้ เงินและของของเจ้าไม่เปลี่ยน ลองใหม่อีกครั้ง',1);return 0}finally{if(BZ.busy===tk)BZ.busy=0/* ปลดเฉพาะล็อกของรายการนี้ ถ้าตัวซ่อมปลดไปแล้วและมีรายการใหม่ถือล็อกอยู่ ห้ามปลดของรายการใหม่ */}};
 const pubNow=async()=>{const o=D(),b=o.biz,u=myU();const w=1150-(Date.now()-BZ.pubT);if(w>0)await slp(w);BZ.pubT=Date.now();
   if(!b)await dbSet('mapchat/rjbiz/'+u,null);else await dbSet('mapchat/rjbiz/'+u,{n:cleanN(S.pname,24)||'ชาวเมือง',tt:b.n,m:enc(b),t:TSV()});BZ.pubT=Date.now();BZ.pubNeed=0;BZ.pubFail=0;BZ.mk=null};
 /* รับเงินจากยอดขาย: นับจากยอดสูงสุดที่เคยเห็น (seen) ผู้ซื้อที่ถอยยอดคืนทีหลังไม่ทำให้เจ้าของเสียเงิน และไม่ได้เงินซ้ำ */
 const credit=(o,L,sum)=>{const s=Math.min(L.put,Math.max(0,Math.floor(+sum||0)));L.sold=s;const d=s-L.seen;if(d<=0)return null;L.seen=s;const inc=d*L.p,net=inc-Math.floor(inc*5/100),b=o.biz;earn(o,net);if(b){b.inc=Math.min(1e9,b.inc+net);b.cnt=Math.min(1e9,b.cnt+d)}xpAdd(o,'trade',d);return{d,net}};
 const soldSay=(o,b,L)=>{if(!L.length)return;let net=0;L.forEach(e=>{net+=e[1].net});fxs('bell');fxs('coin');say('กิจการ '+b.n+' ของเจ้าขาย'+L.map(e=>itN(e[0])+' '+e[1].d+' '+itU(e[0])).join(' ')+' รับเงิน '+net+' '+CUR+' หลังหักค่าธรรมเนียมตลาด 5 ใน 100 ตอนนี้มี '+NF(o.cash)+' '+CUR)};
 const pollAll=async()=>{const o=D(),b=o.biz,u=myU();if(!b)return;const got=[];for(const L of b.lots.slice()){const node=await dbGet('bossdmg/'+lotKey(u,L.k,L.lot));if(S.rj200!==o||o.biz!==b||!b.lots.includes(L))continue;const c=credit(o,L,sumOf(node,'').sum);if(c)got.push([L.k,c])}BZ.pollT=Date.now();if(got.length){soldSay(o,b,got);try{save()}catch(e){}}};
 const newLot=async(o,k,p)=>{const u=myU();let n=Math.max(0,Math.floor(+o.lotn[k]||0));for(let i=0;i<8;i++){n++;if(n>LOTMAX)throw new Error('เลขแผงเต็ม');o.lotn[k]=n;const node=await dbGet('bossdmg/'+lotKey(u,k,n));if(sumOf(node,'').sum===0)return{k,lot:n,put:0,p,seen:0,sold:0}}throw new Error('หาเลขแผงว่างไม่ได้')};
 const canPut=(o,k)=>k==='bath'?Math.min(...Object.keys(SVC.bath.use).map(q=>Math.floor(o.g[q]/SVC.bath.use[q])),Math.floor(o.st/SVC.bath.st)):o.g[k];
 const takeFor=(o,k,n)=>{const m=Math.min(n,canPut(o,k));if(m<1)return 0;if(k==='bath'){Object.keys(SVC.bath.use).forEach(q=>{o.g[q]-=SVC.bath.use[q]*m});o.st-=SVC.bath.st*m}else o.g[k]-=m;return m};
 const opAdd=(k,n,after)=>run('วางของ',async()=>{const o=D(),b=o.biz;if(!b||!BT[b.ty].L.includes(k))return;stUp(o);let L=b.lots.find(x=>x.k===k);
   if(canPut(o,k)<1){say(k==='bath'?'ของไม่พอเตรียม'+itN(k)+' ต้องมี '+useT(SVC.bath.use)+' และแรงกาย '+SVC.bath.st:'ไม่มี'+itN(k)+'ในตะกร้า',1);return}
   if(!L){if(b.lots.length>=MAXL){say('แผงวางของได้ไม่เกิน '+MAXL+' อย่าง เก็บของอย่างอื่นกลับก่อน',1);return}if((o.lotn[k]||0)>=LOTMAX){say('ป้ายแผงของ'+itN(k)+'ถูกเปลี่ยนครบจำนวนครั้งที่สมาคมการค้าออกให้แล้ว วางขายของชนิดนี้ไม่ได้อีก',1);return}L=await newLot(o,k,pDef(k));if(S.rj200!==o||o.biz!==b||b.lots.some(x=>x.k===k))return;b.lots.push(L)}
   const m=takeFor(o,k,Math.min(n,9999-L.put));if(m<1){say('แผงนี้วาง'+itN(k)+'สะสมเต็มแล้ว เก็บกลับแล้ววางใหม่',1);return}
   L.put+=m;fxs(k==='bath'?'splash':'carry');try{save()}catch(e){}BZ.pubNeed=1;
   say((k==='bath'?'เตรียม':'วาง')+itN(k)+' '+m+' '+itU(k)+(k==='bath'?'ไว้ให้บริการ':'ขึ้นแผง')+' ราคา'+itU(k)+'ละ '+L.p+' '+CUR+' บนแผงเหลือ '+(L.put-L.sold)+' '+itU(k),1)}).then(r=>{if(after)after(r)});
 /* ถอนแผงของหนึ่งชนิด: ถอดจากป้ายร้านก่อน รอครู่หนึ่ง แล้วนับยอดขายสุดท้าย คืนจำนวนที่เหลือ ถ้าพลาดกลางทาง แผงกลับไปอยู่บนป้ายตามเดิม */
 const pull=async(o,b,L)=>{const u=myU(),keep=b.lots;b.lots=keep.filter(x=>x!==L);try{await pubNow();await slp(700);const node=await dbGet('bossdmg/'+lotKey(u,L.k,L.lot));const c=credit(o,L,sumOf(node,'').sum);if(c)soldSay(o,b,[[L.k,c]]);return L.put-L.sold}catch(e){if(o.biz===b){b.lots=keep;BZ.pubNeed=1}throw e}};
 const opTake=(k,after)=>run('เก็บของกลับ',async()=>{const o=D(),b=o.biz,L=b&&b.lots.find(x=>x.k===k);if(!L){say('ไม่มี'+itN(k)+'บนแผง',1);return}
   if(k!=='bath'&&o.g[k]+(L.put-L.sold)>999){say('ตะกร้าใส่'+itN(k)+'ไม่พอ เอาของในตะกร้าไปขายหรือใช้ก่อน',1);return}
   say('กำลังเก็บของลงจากแผง รอสักครู่');const rem=await pull(o,b,L);if(k!=='bath')o.g[k]=Math.min(999,o.g[k]+rem);try{save()}catch(e){}fxs('crate');
   say(k==='bath'?'เลิกให้บริการอาบน้ำแล้ว น้ำร้อนที่เตรียมไว้ '+rem+' รอบเททิ้ง':'เก็บ'+itN(k)+' '+rem+' '+itU(k)+'กลับเข้าตะกร้าแล้ว',1)}).then(r=>{if(after)after(r)});
 const opPrice=(k,p,after)=>run('ตั้งราคา',async()=>{const o=D(),b=o.biz,L=b&&b.lots.find(x=>x.k===k);if(!L)return;if(p===L.p){say('ราคาเท่าเดิม ไม่ได้เปลี่ยน',1);return}if((o.lotn[k]||0)>=LOTMAX){say('ป้ายแผงของ'+itN(k)+'ถูกเปลี่ยนครบจำนวนครั้งที่สมาคมการค้าออกให้แล้ว เปลี่ยนราคาไม่ได้อีก',1);return}
   say('กำลังเปลี่ยนป้ายราคา รอสักครู่');const rem=await pull(o,b,L);let N=null;
   /* เปิดแผงเลขใหม่ไม่ได้ (เน็ตสะดุดหรือเลขแผงเต็ม): วางแผงเดิมกลับที่เดิม ราคาเดิม จำนวนเดิม ของและรอบอาบน้ำที่เตรียมไว้ต้องไม่หาย แผงเดิมราคาและจำนวนไม่เปลี่ยน ผู้ซื้อจึงซื้อต่อได้ตามปกติ */
   try{N=await newLot(o,k,p)}catch(e){if(S.rj200===o&&o.biz===b&&!b.lots.some(x=>x.k===k))b.lots.push(L);try{save()}catch(x){}BZ.pubNeed=1;nerr('ตั้งราคา',e);say('เปลี่ยนป้ายราคาไม่สำเร็จ '+itN(k)+'ยังอยู่บนแผงในราคาเดิม ลองใหม่อีกครั้ง',1);return}
   N.put=rem;if(S.rj200===o&&o.biz===b&&!b.lots.some(x=>x.k===k))b.lots.push(N);try{save()}catch(e){}BZ.pubNeed=1;fxs('paper');
   say('ตั้งราคา'+itN(k)+'ใหม่เป็น'+itU(k)+'ละ '+p+' '+CUR+' บนแผงมี '+rem+' '+itU(k),1)}).then(r=>{if(after)after(r)});
 const opClose=()=>run('ปิดกิจการ',async()=>{const o=D(),b=o.biz;if(!b)return;const over=b.lots.find(L=>L.k!=='bath'&&o.g[L.k]+(L.put-L.sold)>999);
   if(over){say('ตะกร้าใส่'+itN(over.k)+'ไม่พอ ปิดกิจการไม่ได้ เอาของในตะกร้าไปขายก่อน',1);return}
   say('กำลังเก็บร้าน รอสักครู่');const u=myU(),lots=b.lots.slice(),w=1150-(Date.now()-BZ.pubT);if(w>0)await slp(w);BZ.pubT=Date.now();
   try{await dbSet('mapchat/rjbiz/'+u,null);BZ.pubT=Date.now();BZ.mk=null;await slp(700);const nodes=[];for(const L of lots)nodes.push(await dbGet('bossdmg/'+lotKey(u,L.k,L.lot)));
     const got=[];lots.forEach((L,i)=>{const c=credit(o,L,sumOf(nodes[i],'').sum);if(c)got.push([L.k,c]);if(L.k!=='bath')o.g[L.k]=Math.min(999,o.g[L.k]+(L.put-L.sold))});soldSay(o,b,got)}catch(e){BZ.pubNeed=1;throw e}
   o.biz=null;try{save()}catch(e){}fxs('paper');say('ปิดกิจการ '+b.n+' แล้ว ของที่เหลือบนแผงกลับเข้าตะกร้า รายได้รวมตลอดมา '+NF(b.inc)+' '+CUR)});
 /* ---- ฝั่งผู้ซื้อ ---- */
 const deliver=(o,k)=>{if(k==='bath'){stUp(o);o.st=Math.min(100,o.st+SVC.bath.gain);o.bathT=Date.now();if(o.seen.bath!==1){o.seen.bath=1;colChk(o)}}else{o.g[k]=Math.min(999,o.g[k]+1);colTick(o)}};
 const finalize=o=>{const q=o.pend;if(!q)return 0;const pay=Math.min(o.cash,q.p);o.cash-=pay;o.spent=Math.min(1e9,o.spent+pay);deliver(o,q.k);o.pend=null;try{save()}catch(e){}return pay};
 const cantBuy=(o,k,p)=>{if(o.cash<p)return 'เงินไม่พอ ต้องใช้ '+p+' '+CUR+' เจ้ามี '+NF(o.cash);if(k==='bath'){const left=o.bathT+SVC.bath.cd-Date.now();if(left>0)return 'เจ้าเพิ่งอาบน้ำสมุนไพรไป ผิวยังอุ่นอยู่ รออีก '+Math.ceil(left/60000)+' นาทีจึงอาบได้อีก';if(o.st>=100)return 'แรงกายเต็ม 100 อยู่แล้ว ยังไม่ต้องอาบ'}else if(o.g[k]>=999)return 'ตะกร้าใส่'+itN(k)+'เต็มแล้ว';return ''};
 const buy=(shop,L,after)=>run('ซื้อของ',async()=>{const o=D(),me=myU();if(o.pend){say('มีรายการซื้อก่อนหน้าที่ยังตรวจสอบไม่เสร็จ รอสักครู่',1);return}
   stUp(o);const why=cantBuy(o,L.k,L.p);if(why){say(why,1);return}
   const path='bossdmg/'+lotKey(shop.u,L.k,L.lot),a=sumOf(await dbGet(path),me);if(L.put-a.sum<1){L.rem=0;say(itN(L.k)+'ของกิจการนี้หมดแล้ว',1);return}
   o.pend={key:lotKey(shop.u,L.k,L.lot),su:shop.u,k:L.k,p:L.p,d:a.mine+1,t:Date.now()};try{save()}catch(e){}
   try{await dbSet(path+'/'+me,{d:a.mine+1,t:TSV()});
     const rr=await Promise.all([dbGet('mapchat/rjbiz/'+shop.u),dbGet(path)]),s2=dec(shop.u,rr[0]),L2=s2&&s2.lots.find(x=>x.k===L.k&&x.lot===L.lot),b2=sumOf(rr[1],me);
     if(!L2||L2.p!==L.p||!winOf(rr[1],me,L2.put)){await dbSet(path+'/'+me,a.mine>0?{d:a.mine,t:TSV()}:null);o.pend=null;try{save()}catch(e){}L.rem=L2&&L2.p===L.p?Math.max(0,L2.put-(b2.sum-1)):0;
       say(!L2?'กิจการนี้เพิ่งเก็บ'+itN(L.k)+'ลงจากแผง ซื้อไม่ทัน เงินไม่ถูกหัก':L2.p!==L.p?'กิจการนี้เพิ่งเปลี่ยนราคา'+itN(L.k)+' ซื้อไม่ทัน เงินไม่ถูกหัก เปิดดูกิจการนี้ใหม่เพื่อฟังราคาล่าสุด':'มีคนซื้อ'+itN(L.k)+'ชิ้นสุดท้ายตัดหน้าไป เงินไม่ถูกหัก',1);return}
     L.rem=Math.max(0,L2.put-b2.sum)}
   catch(e){nerr('ซื้อของ',e);say('การเชื่อมต่อสะดุดระหว่างซื้อ เกมจะตรวจกับสมาคมการค้าให้เองว่าซื้อสำเร็จหรือไม่ เงินจะถูกหักเมื่อได้ของเท่านั้น',1);return}
   const pay=finalize(o);fxs('coin');if(L.k==='bath')fxs('bath')
   say(L.k==='bath'?'จ่าย '+pay+' '+CUR+' ให้กิจการ '+shop.n+' แล้วลงแช่น้ำสมุนไพรอุ่น หายเมื่อยทั้งตัว แรงกายตอนนี้ '+o.st+' จาก 100 เงินเหลือ '+NF(o.cash)+' '+CUR:'ซื้อ'+itN(L.k)+' 1 '+itU(L.k)+' จากกิจการ '+shop.n+' จ่าย '+pay+' '+CUR+' ในตะกร้ามี '+o.g[L.k]+' '+itU(L.k)+' เงินเหลือ '+NF(o.cash)+' '+CUR,1)}).then(r=>{if(after)after(r)});
 /* รายการซื้อที่ค้าง (เน็ตสะดุดหรือปิดเกมกลางทาง): ถามยอดของตัวเองบนเซิร์ฟเวอร์ ถ้ายอดขึ้นแล้วถือว่าซื้อสำเร็จ จึงส่งของและหักเงิน ถ้าไม่ขึ้นถือว่าไม่ได้ซื้อ */
 const recover=()=>run('ตรวจรายการค้าง',async()=>{const o=D(),q=o.pend,me=myU();if(!q)return;const v=await dbGet('bossdmg/'+q.key+'/'+me),d=v&&typeof v==='object'&&typeof v.d==='number'&&Number.isFinite(v.d)?Math.floor(v.d):0;if(S.rj200!==o||o.pend!==q)return;
   if(d>=q.d){const pay=finalize(o);fxs('coin');say('รายการซื้อ'+itN(q.k)+'ที่ค้างอยู่สำเร็จแล้ว จ่าย '+pay+' '+CUR+(q.k==='bath'?' แรงกายตอนนี้ '+o.st+' จาก 100':' ของเข้าตะกร้าแล้ว'))}else{/* เขียนยอดเดิมทับอีกครั้ง กันคำสั่งเขียนที่ค้างในคิวตอนเน็ตหลุดไปถึงเซิร์ฟเวอร์ทีหลัง */await dbSet('bossdmg/'+q.key+'/'+me,q.d-1>0?{d:q.d-1,t:TSV()}:null);if(S.rj200!==o||o.pend!==q)return;o.pend=null;try{save()}catch(e){}say('รายการซื้อ'+itN(q.k)+'ที่ค้างอยู่ไม่สำเร็จ เงินไม่ถูกหัก')}},1);
 /* ร้านของชาวเมือง (ไม่ใช่ผู้เล่น): มีขายตลอด ราคาสูงกว่าที่ผู้เล่นควรตั้ง จึงเป็นเพดานราคาของตลาด และทำให้ผู้มาใหม่หาของกินกับที่อาบน้ำได้ตั้งแต่วันแรก ซื้อได้โดยไม่ผ่านเซิร์ฟเวอร์ เงินที่จ่ายออกจากระบบ */
 const NPCS=[{u:'@inn',npc:1,o:'เถ้าแก่โจว ชาวเมือง',n:'โรงเตี๊ยมริมท่า',ty:'f',t:0,lots:[{k:'grill',lot:1,put:0,p:40,rem:1,inf:1},{k:'candy',lot:1,put:0,p:28,rem:1,inf:1}]},{u:'@med',npc:1,o:'หมอเฉินอี้ ชาวเมือง',n:'ร้านยาหมอเฉิน',ty:'m',t:0,lots:[{k:'balm',lot:1,put:0,p:55,rem:1,inf:1},{k:'bath',lot:1,put:0,p:60,rem:1,inf:1}]}];
 const buyNpc=(s,L)=>{const o=D();stUp(o);const why=cantBuy(o,L.k,L.p);if(why){say(why,1);return 0}o.cash-=L.p;o.spent=Math.min(1e9,o.spent+L.p);deliver(o,L.k);try{save()}catch(e){}fxs('coin');if(L.k==='bath')fxs('bath')
   say(L.k==='bath'?'จ่าย '+L.p+' '+CUR+' ให้'+s.n+' แล้วลงแช่น้ำสมุนไพรอุ่น หายเมื่อยทั้งตัว แรงกายตอนนี้ '+o.st+' จาก 100 เงินเหลือ '+NF(o.cash)+' '+CUR:'ซื้อ'+itN(L.k)+' 1 '+itU(L.k)+' จาก'+s.n+' จ่าย '+L.p+' '+CUR+' ในตะกร้ามี '+o.g[L.k]+' '+itU(L.k)+' เงินเหลือ '+NF(o.cash)+' '+CUR,1);return 1};
 const HOWB=['กิจการคือแผงของเจ้าเองในลานกิจการชาวเมือง ผู้เล่นคนอื่นมาซื้อของหรือใช้บริการได้ทุกเวลา แม้เจ้าไม่ได้อยู่ในเกม','จดทะเบียนที่สมาคมการค้า ค่าธรรมเนียม '+FEE+' '+CUR+' เลือกประเภทกิจการแล้วตั้งชื่อ คนหนึ่งมีได้หนึ่งกิจการ','ประเภทกิจการมี '+BTK.map(t=>BT[t].n).join(' ')+' แต่ละประเภทวางของได้ตามชนิดของร้าน','กด Enter ที่สมาคมการค้าเพื่อจัดการกิจการ เลือกของ แล้ววางขึ้นแผงจากตะกร้า ตั้งราคาเองได้ตั้งแต่ราคาที่แผงรับซื้อให้ จนถึงสิบเท่า','เมื่อมีคนซื้อ เงินเข้ากระเป๋าเจ้าเองหลังหักค่าธรรมเนียมตลาด 5 ใน 100 ถ้าเจ้าอยู่ในเกมจะได้ยินเสียงกระดิ่งและคำบอกยอดขาย ถ้าไม่อยู่ เงินจะเข้าตอนเข้าเกมครั้งถัดไป','ร้านยาและโรงอาบน้ำสมุนไพรเตรียมรอบอาบน้ำได้ ใช้ '+useT(SVC.bath.use)+' ต่อรอบ ลูกค้าที่มาอาบได้แรงกายคืน '+SVC.bath.gain+' อาบได้สิบนาทีต่อครั้ง','ของกินอย่างปลาย่าง ท้อเชื่อม และยาหอม กินแล้วแรงกายเพิ่ม คนที่ทำงานหนักจึงต้องการ ตั้งราคาให้คนซื้อไหว ของจะขายออก','ซื้อของจากกิจการของคนอื่นได้ที่ลานกิจการชาวเมือง หรือเลือกเดินดูกิจการของชาวเมืองจากเมนูสมาคมการค้า','เปลี่ยนราคาหรือเก็บของกลับได้ทุกเมื่อ ปิดกิจการแล้วของกลับเข้าตะกร้า ค่าธรรมเนียมไม่ได้คืน'];
 const infoB=back=>open('วิธีทำกิจการ',HOWB.map(t=>({t})).concat([{t:'กลับ',b:1}]),{rj:'bzi',back,backT:'↩ กลับ',ent:x=>{if(x&&x.b)return back();say(x?x.t:'',1)}});
 const meT=o=>'เงินของเจ้า '+NF(o.cash)+' '+CUR+' แรงกาย '+stUp(o)+' จาก 100';
 const lotT=L=>itN(L.k)+' ราคา'+itU(L.k)+'ละ '+L.p+' '+CUR+(L.inf?' มีขายตลอด':L.rem>0?' เหลือ '+L.rem+' '+itU(L.k):' หมดแล้ว')+hintT(L.k);
 const shopLine=s=>'กิจการ '+s.n+' ของ '+s.o+' '+BT[s.ty].n+(s.lots.length?' มีของ '+s.lots.length+' อย่าง':' ยังไม่มีของบนแผง')+(s.u===myU()?' กิจการของเจ้าเอง':'');
 const mkShow=L=>{L=L.concat(NPCS);
   open('ลานกิจการชาวเมือง '+L.length+' กิจการ',L.map(s=>({t:shopLine(s),s})).concat([{t:'ถามวิธีซื้อของ',a:'how'}]),{rj:'bzk',ent:x=>{if(!x)return;if(x.s)return shopView(x.s);say('เลือกกิจการแล้วกด Enter เพื่อฟังของบนแผง กด Enter ที่ของชิ้นไหนคือซื้อหนึ่งชิ้น เงินถูกหักเมื่อได้ของเท่านั้น ของกินเปิดกินได้จากสมุดอาชีพ ปุ่มขีดกลาง',1)}})};
 const market=()=>{try{const o=D();if(!o.reg)return say('ผู้ดูแลลานบอกว่า ขึ้นทะเบียนราษฎร์ที่ศาลาทะเบียนราษฎร์ก่อน จึงจะซื้อขายในลานกิจการได้');if(BZ.mk&&Date.now()-BZ.mkT<15000)return mkShow(BZ.mk);if(!MPx()||!uOk(myU())){say('ตอนนี้ติดต่อป้ายกิจการของผู้เล่นไม่ได้ เห็นเฉพาะร้านของชาวเมือง');return mkShow([])}
   const tok=++BZ.tok;run('ดูกิจการ',async()=>{say('กำลังเดินดูป้ายกิจการของชาวเมือง รอสักครู่');const raw=await dbGet('mapchat/rjbiz'),now=sNow(),L=[];
     if(raw&&typeof raw==='object'&&!Array.isArray(raw))Object.keys(raw).slice(0,400).forEach(u=>{if(!uOk(u))return;const s=dec(u,raw[u]);if(s&&now-s.t<DAY30)L.push(s)});
     L.sort((a,b)=>(b.lots.length?1:0)-(a.lots.length?1:0)||b.t-a.t);BZ.mk=L.slice(0,60);BZ.mkT=Date.now();if(tok===BZ.tok&&mode==='play')mkShow(BZ.mk)})}catch(e){er('ลานกิจการ',e)}};
 const shopMenu=(s,idx)=>{const o=D(),own=s.u===myU(),it=s.lots.map(L=>({t:lotT(L),L}));it.push({t:meT(o),a:'me'},{t:'กลับไปรายชื่อกิจการ',a:'b'});
   open((own?'กิจการของเจ้าเอง ':'กิจการ ')+s.n+' ของ '+s.o,it,{rj:'bzv',back:()=>{shut();market()},backT:'↩ กลับไปรายชื่อกิจการ',ent:x=>{if(!x)return;if(x.a==='b'){shut();return market()}if(x.a==='me')return say(meT(D()),1);
     if(own)return say('นี่คือกิจการของเจ้าเอง ซื้อของตัวเองไม่ได้ จัดการแผงได้ที่สมาคมการค้า',1);if(s.npc){if(buyNpc(s,x.L))upd(s.lots.length,meT(D()));return}if(x.L.rem<1)return say(itN(x.L.k)+'หมดแล้ว',1);
     const i=s.lots.indexOf(x.L),m0=mn;buy(s,x.L,()=>{if(mine('bzv')&&mn.items===m0.items){upd(i,lotT(x.L));upd(s.lots.length,meT(D()))}})}},idx|0)};
 const shopView=s=>{if(s.npc)return shopMenu(s,0);if(!s.lots.length)return say('กิจการ '+s.n+' ยังไม่มีของบนแผง',1);const tok=++BZ.tok,me=myU();
   run('ดูร้าน',async()=>{const nodes=await Promise.all(s.lots.map(L=>dbGet('bossdmg/'+lotKey(s.u,L.k,L.lot))));s.lots.forEach((L,i)=>{L.rem=Math.max(0,L.put-sumOf(nodes[i],me).sum)});if(tok===BZ.tok&&(mode==='play'||mine('bzk')))shopMenu(s,0)})};
 /* ---- ฝั่งเจ้าของ ---- */
 const shelfT=(o,b,k)=>{const L=b.lots.find(x=>x.k===k);return itN(k)+(L?' บนแผงเหลือ '+(L.put-L.sold)+' '+itU(k)+' ราคา'+itU(k)+'ละ '+L.p+' '+CUR+' ขายไปแล้ว '+L.seen+' '+itU(k):' ยังไม่ได้วางขึ้นแผง')+(k==='bath'?'':' ในตะกร้ามี '+o.g[k]+' '+itU(k))};
 const boxT=b=>'กล่องเงินของกิจการ '+b.n+' ขายไปแล้ว '+NF(b.cnt)+' ชิ้น รายได้รวม '+NF(b.inc)+' '+CUR+' กด Enter เพื่อนับยอดขายล่าสุด';
 const manage=idx=>{const o=D(),b=o.biz;if(!b)return guild();const KL=BT[b.ty].L;
   const it=[{t:boxT(b),a:'box'}].concat(KL.map(k=>({t:shelfT(o,b,k),k})),[{t:'เปลี่ยนชื่อกิจการ',a:'name'},{t:'ปิดกิจการ เก็บของกลับเข้าตะกร้า',a:'close'},{t:'เดินดูกิจการของชาวเมือง',a:'mk'},{t:'ถามวิธีทำกิจการ',a:'how'}]);
   open('กิจการ '+b.n+' '+BT[b.ty].n,it,{rj:'bzo',ent:x=>{if(!x)return;if(x.k)return shelf(x.k,0);
     if(x.a==='box'){const m0=mn;return run('นับยอด',async()=>{await pollAll();const p=D();if(p.biz&&mine('bzo')&&mn.items===m0.items){upd(0,boxT(p.biz));BT[p.biz.ty].L.forEach((k,i)=>upd(i+1,shelfT(p,p.biz,k)));say(boxT(p.biz),1)}})}
     if(x.a==='mk'){shut();return market()}if(x.a==='how')return infoB(()=>manage(KL.length+4));
     if(x.a==='name')return ask('ตั้งชื่อกิจการใหม่ 2 ถึง 16 ตัวอักษร ใช้ภาษาไทย อังกฤษ ตัวเลข และเว้นวรรค พิมพ์แล้วกด Enter',v=>{shut();const nm=cleanN(v),p=D();if(nameBad(nm)||!p.biz)return say('ชื่อใช้ไม่ได้ ต้องยาว 2 ถึง 16 ตัวอักษร ชื่อกิจการยังเป็นชื่อเดิม');p.biz.n=nm;try{save()}catch(e){}BZ.pubNeed=1;fxs('paper');say('เปลี่ยนชื่อกิจการเป็น '+nm+' แล้ว')});
     if(x.a==='close')return yn('ปิดกิจการ '+b.n+' ใช่ไหม ของบนแผงจะกลับเข้าตะกร้า ค่าธรรมเนียมจดทะเบียนไม่ได้คืน',()=>{shut();opClose()},()=>manage(KL.length+2))}},idx|0)};
 const shelf=(k,idx)=>{const o=D(),b=o.biz;if(!b||!BT[b.ty].L.includes(k))return guild();const L=b.lots.find(x=>x.k===k),svc=k==='bath',back=()=>manage(1+BT[b.ty].L.indexOf(k));
   const it=[{t:(svc?'เตรียม'+itN(k)+' 1 รอบ ใช้ '+useT(SVC.bath.use)+' แรงกาย '+SVC.bath.st:'วาง'+itN(k)+'ขึ้นแผง 1 '+itU(k))+(L?'':' ราคาเริ่มต้น'+itU(k)+'ละ '+pDef(k)+' '+CUR),a:'one'},{t:svc?'ของที่ใช้เตรียม '+Object.keys(SVC.bath.use).map(q=>GN[q][0]+' มี '+o.g[q]).join(' ')+' แรงกาย '+stUp(o):'วาง'+itN(k)+'ทั้งหมดในตะกร้า '+o.g[k]+' '+itU(k),a:svc?'st':'all'},
     {t:L?'ตั้งราคาใหม่ ตอนนี้'+itU(k)+'ละ '+L.p+' '+CUR+' ตั้งได้ตั้งแต่ '+pMin(k)+' ถึง '+pMax(k):'ตั้งราคาได้หลังวางของขึ้นแผงแล้ว',a:'p'},{t:svc?'เลิกให้บริการ น้ำร้อนที่เตรียมไว้เททิ้ง':'เก็บ'+itN(k)+'บนแผงกลับเข้าตะกร้า',a:'take'},{t:shelfT(o,b,k),a:'st'},{t:'กลับหน้ากิจการ',a:'b'}];
   const re=i=>()=>{if(mine('bzs')&&mn.items===it&&D().biz)shelf(k,i)};
   open(itN(k)+' ในกิจการ '+b.n,it,{rj:'bzs',back,backT:'↩ กลับหน้ากิจการ',ent:x=>{if(!x)return;if(x.a==='b')return back();if(x.a==='st')return say(x.t,1);
     if(x.a==='one')return opAdd(k,1,re(0));if(x.a==='all')return opAdd(k,9999,re(1));
     if(x.a==='take'){if(!L)return say('ไม่มี'+itN(k)+'บนแผง',1);if(svc)return yn('เลิกให้บริการอาบน้ำใช่ไหม น้ำร้อนที่เตรียมไว้ '+(L.put-L.sold)+' รอบจะเททิ้ง ไม่ได้ของคืน',()=>{shut();opTake(k)},()=>shelf(k,3));return opTake(k,re(3))}
     if(x.a==='p'){if(!L)return say('วางของขึ้นแผงก่อน จึงตั้งราคาได้',1);return ask('ตั้งราคา'+itN(k)+'ต่อ'+itU(k)+' พิมพ์ตัวเลขตั้งแต่ '+pMin(k)+' ถึง '+pMax(k)+' แล้วกด Enter',v=>{const p=parseInt(String(v==null?'':v).replace(/[^0-9]/g,'').slice(0,6),10);if(!Number.isInteger(p)||p<pMin(k)||p>pMax(k))return say('ราคาต้องเป็นตัวเลขตั้งแต่ '+pMin(k)+' ถึง '+pMax(k)+' ราคายังเป็นราคาเดิม',1);opPrice(k,p,re(2))},{num:1})}}},idx|0)};
 const regType=()=>{const o=D();if(o.cash<FEE)return say('เงินไม่พอค่าธรรมเนียม ต้องใช้ '+FEE+' '+CUR+' เจ้ามี '+NF(o.cash)+' ลองหางานในเมืองก่อน',1);
   open('เลือกประเภทกิจการ',BTK.map(t=>({t:BT[t].n+' วางขายได้ '+BT[t].L.map(itN).join(' '),ty:t})).concat([{t:'ยังไม่เปิด กลับ',ty:''}]),{rj:'bzg',back:()=>guild(),backT:'↩ กลับ',ent:x=>{if(!x)return;if(!x.ty)return guild();const ty=x.ty;
     ask('ตั้งชื่อกิจการของเจ้า 2 ถึง 16 ตัวอักษร ใช้ภาษาไทย อังกฤษ ตัวเลข และเว้นวรรค พิมพ์แล้วกด Enter',v=>{shut();const nm=cleanN(v);if(nameBad(nm))return say('ชื่อกิจการใช้ไม่ได้ ต้องยาว 2 ถึง 16 ตัวอักษร ยังไม่ได้เปิดกิจการ เงินไม่ถูกหัก');
       run('จดทะเบียน',async()=>{const p=D();if(p.biz)return say('เจ้ามีกิจการอยู่แล้ว');if(p.cash<FEE)return say('เงินไม่พอค่าธรรมเนียม');p.cash-=FEE;p.biz={n:nm,ty,lots:[],inc:0,cnt:0};try{save()}catch(e){}BZ.pubNeed=1;fxs('paper');fxs('coin');
         say('นายทะเบียนกิจการประทับตราให้ กิจการ '+nm+' '+BT[ty].n+' เปิดแล้ว จ่ายค่าธรรมเนียม '+FEE+' '+CUR+' เหลือ '+NF(p.cash)+' กด Enter ที่สมาคมการค้าอีกครั้งเพื่อวางของขึ้นแผง')})})}})};
 const guild=n=>{try{const o=D();if(!o.reg)return say('นายทะเบียนกิจการบอกว่า ขึ้นทะเบียนราษฎร์ที่ศาลาทะเบียนราษฎร์ก่อน จึงจะเปิดกิจการได้');if(o.biz)return manage(0);
   open('สมาคมการค้า'+CN,[{t:'จดทะเบียนเปิดกิจการของเจ้า ค่าธรรมเนียม '+FEE+' '+CUR+' เงินที่มี '+NF(o.cash),a:'reg'},{t:'เดินดูกิจการของชาวเมือง',a:'mk'},{t:'ถามวิธีทำกิจการ',a:'how'}],{rj:'bzg',ent:x=>{if(!x)return;if(x.a==='mk'){shut();return market()}if(x.a==='how')return infoB(()=>guild());if(x.a==='reg')return regType()}})}catch(e){er('สมาคมการค้า',e)}};
 /* ---------- รอบ 202: ชาวเมืองมีชีวิต (กฎเหล็กหมวด 5: กระเป๋าเงินและของส่วนตัว วงจรหากิน ฐานะต่างกันตามความขยัน) ----------
    ชาวเมืองแต่ละคนเก็บใน S.rj200.tf[id] = {c เงินอีแปะ, sk ฝีมือ 1 ถึง 7, hg ความอิ่ม, fr มิตรภาพกับผู้เล่น, td วันที่ทักล่าสุด, gd วันที่ให้ของขวัญล่าสุด, st ของที่ทำได้รอขาย, fd ของกินที่เก็บไว้, rw ของตอบแทนมิตรภาพที่ให้แล้ว, wt รอบที่เหลือก่อนอยากซื้อของอีก}
    หนึ่งรอบชีวิต = 30 วินาที เดินเวลาแม้ผู้เล่นอยู่อีกโลก และไล่ตามช่วงที่ผู้เล่นไม่อยู่ได้สูงสุด 12 ชั่วโมง (ช่วงไล่ตามไม่มีการซื้อจากแผงผู้เล่น)
    ชาวเมืองซื้อของจากแผงกิจการของผู้เล่นเฉพาะตอนเจ้าของอยู่ในเกม: เครื่องของเจ้าของเขียนยอดซื้อในช่องของตัวเอง (bossdmg/rj{uid เจ้าของ}{ของ}{แผง}/{uid เจ้าของ}) ตามขั้นตอนเดียวกับผู้ซื้อทั่วไป (เขียน อ่านซ้ำ แพ้ชิ้นสุดท้ายต้องถอย) ของบนแผงจึงตรงกันทุกเครื่อง เงินเข้าเจ้าของทางตัวรับเงินยอดขายเดิม (credit) ไม่มีช่องใหม่ในฐานข้อมูล
    ชาวเมืองยอมจ่ายตามฐานะ ไม่เกิน 1.2 ถึง 2.2 เท่าของราคารับซื้อ (ต่ำกว่าร้านของชาวเมืองที่ขาย 2.5 เท่า) และซื้อได้ไม่เกินเงินที่ตัวเองหาได้ เงินที่เข้าระบบจากทางนี้จึงมีเพดาน */
 const maxP=(k,w)=>Math.floor(itB(k)*[1.2,1.5,1.8,2.2][Math.max(0,Math.min(3,w|0))]);
 const tfName=d=>d.n.split(' ')[0];
 const FOODK=['grill','candy'];
 /* หนึ่งรอบชีวิตของชาวเมืองหนึ่งคน: ทำงานตามความขยัน ครบหกหน่วยเอาไปขาย หิวก็กินของที่เก็บไว้ มีเงินเหลือก็ลงทุนฝึกฝีมือ คืนคำว่า food เมื่อต้องหาของกิน want เมื่ออยากซื้อของ */
 const tfStep=(t,d,rn)=>{let w='';if(rn()<d.dil)t.st=Math.min(99,t.st+1+Math.floor((t.sk-1)/2));
   if(t.st>=6){t.c=Math.min(TFMAX,t.c+t.st*d.v);t.st=0}
   t.hg=Math.max(0,t.hg-1);if(t.hg<30){if(t.fd>0){t.fd--;t.hg=Math.min(100,t.hg+35)}else w='food'}
   const cost=180*t.sk;if(t.sk<7&&t.c>=cost+80){t.c-=cost;t.sk++}
   if(t.wt>0)t.wt--;else if(!w&&wealth(t.c)>=1)w='want';return w};
 /* ไม่ได้ของจากแผงผู้เล่น: ซื้อจากร้านของชาวเมือง (เงินออกจากระบบ) ไม่มีเงินก็ไปขอข้าวต้มที่วัดเมฆขาว ได้แค่พอประทัง */
 const tfEatTown=t=>{if(t.c>=40){t.c-=40;t.hg=Math.min(100,t.hg+35)}else if(t.c>=28){t.c-=28;t.hg=Math.min(100,t.hg+25)}else t.hg=Math.min(100,t.hg+12)};
 /* แผงของผู้เล่นมีของที่ชาวเมืองคนนี้อยากได้ ในราคาที่ยอมจ่ายและจ่ายไหวหรือไม่ คืนแผงที่ถูกที่สุด */
 const stallHas=(o,d,t,KL)=>{const b=o&&o.biz;if(!b||!Array.isArray(b.lots)||!t)return null;const w=wealth(t.c);let best=null;b.lots.forEach(L=>{if(!L||!KL.includes(L.k)||L.k==='bath'||L.put-L.sold<1||L.p>maxP(L.k,w)||t.c<L.p)return;if(!best||L.p<best.p)best=L});return best};
 const TFS={q:null,lastBuy:0,n:0,buys:0,shop:1};Q.TFS=TFS;/* q = ชาวเมืองที่กำลังเดินมาซื้อของที่แผงผู้เล่น (ทีละคน) shop = 0 ปิดการซื้อจากแผงผู้เล่น (ใช้ตอนทดสอบระบบกิจการ) */
 const tfTick=(o,now)=>{try{if(TFS.q&&now-TFS.q.t>90000){const q=TFS.q;TFS.q=null;if(q.food&&o.tf[q.id])tfEatTown(o.tf[q.id])}
   let n=Math.floor((now-o.tfT)/TFTICK);if(n<=0){if(o.tfT>now)o.tfT=now;return 0}const live=n===1;if(n>TFCATCH)n=TFCATCH;o.tfT=live?o.tfT+TFTICK:now;
   for(let i=0;i<n;i++)TFL.forEach(d=>{const t=o.tf[d.id];if(!t)return;if(TFS.q&&TFS.q.id===d.id){t.hg=Math.max(0,t.hg-1);return}const w=tfStep(t,d,Math.random);
     if(w==='food'){if(live&&TFS.shop&&!TFS.q&&stallHas(o,d,t,FOODK))TFS.q={id:d.id,KL:FOODK,t:now,food:1};else tfEatTown(t)}
     else if(w==='want'){t.wt=d.wcd;const L=live&&TFS.shop&&!TFS.q?stallHas(o,d,t,d.want):null;if(L&&t.c>=L.p+40)TFS.q={id:d.id,KL:d.want,t:now,food:0}}});
   TFS.n+=n;return n}catch(e){er('ชีวิตชาวเมือง',e);return 0}};
 const tfBuy=()=>{const q=TFS.q;TFS.q=null;if(!q)return;const o0=D(),d=TFL.find(x=>x.id===q.id),t=d&&o0.tf[d.id];if(!t)return;let done=0;
   const fail=()=>{if(done)return;done=1;if(q.food)tfEatTown(t)};TFS.lastBuy=Date.now();
   run('ชาวเมืองซื้อของ',async()=>{const o=D(),b=o.biz,u=myU(),L=o===o0&&TFS.shop?stallHas(o,d,t,q.KL):null;if(!L)return fail();
     const path='bossdmg/'+lotKey(u,L.k,L.lot),ok9=()=>S.rj200===o&&o.biz===b&&b.lots.includes(L)&&o.tf[d.id]===t,a=sumOf(await dbGet(path),u);
     if(!ok9())return fail();const c0=credit(o,L,a.sum);if(c0)soldSay(o,b,[[L.k,c0]]);
     if(L.put-a.sum<1||L.p>maxP(L.k,wealth(t.c))||t.c<L.p)return fail();
     const back=()=>dbSet(path+'/'+u,a.mine>0?{d:a.mine,t:TSV()}:null);let node=null;
     try{await dbSet(path+'/'+u,{d:a.mine+1,t:TSV()});node=await dbGet(path)}catch(e){try{await back()}catch(x){}fail();throw e}/* ไม่รู้ว่ายอดถึงเซิร์ฟเวอร์หรือไม่: เขียนยอดเดิมทับคืน ชาวเมืองไม่เสียเงิน */
     if(!ok9()||!winOf(node,u,L.put)){await back();return fail()}/* ผู้เล่นจริงซื้อชิ้นสุดท้ายตัดหน้า: ชาวเมืองถอย */
     done=1;t.c=Math.max(0,t.c-L.p);if(EAT[L.k])t.hg=Math.min(100,t.hg+EAT[L.k].f);TFS.buys++;const c=credit(o,L,sumOf(node,'').sum);fxs('bell');fxs('coin');try{save()}catch(e){}
     say(tfName(d)+'แวะมาที่กิจการ '+b.n+' ของเจ้า ซื้อ'+itN(L.k)+' 1 '+itU(L.k)+' ราคา '+L.p+' '+CUR+(c?' เจ้ารับเงิน '+c.net+' '+CUR+' หลังหักค่าธรรมเนียมตลาด 5 ใน 100 ตอนนี้มี '+NF(o.cash)+' '+CUR:' เงินของรายการนี้สมาคมการค้าจ่ายให้เจ้าไปก่อนหน้านี้แล้ว'))},1).then(()=>fail(),()=>fail())};
 /* มิตรภาพ: ทักทายวันละครั้ง ให้ของขวัญวันละครั้ง ถึงระดับใหม่ชาวเมืองมอบของที่ตัวเองทำให้ และเล่าเรื่องตอนใหม่ */
 const frT=t=>{const lv=flv(t.fr);return 'มิตรภาพ ระดับ '+lv+' '+FLN[lv]+' มี '+t.fr+' แต้ม'+(lv<4?' อีก '+(FLV[lv+1]-t.fr)+' แต้มถึงระดับ'+FLN[lv+1]:' สนิทกันที่สุดแล้ว')};
 /* ส่วนคิดแต้มและของตอบแทน (ไม่พูด ไม่มีเสียง ใช้ในข้อทดสอบตัวเองได้) คืนรายการ [ระดับ จำนวนของ] ที่เพิ่งได้ */
 const frGain=(o,d,t,n)=>{t.fr=Math.min(1000,t.fr+Math.max(0,Math.floor(+n||0)));const R9=[];while(t.rw<4&&t.rw<flv(t.fr)){const g=FRW[t.rw+1];if(o.g[d.job]+g>999)break;/* ตะกร้าเต็ม: เก็บของตอบแทนไว้ให้ครั้งหน้า */t.rw++;o.g[d.job]+=g;R9.push([t.rw,g])}return R9};
 const frAdd=(o,d,t,n)=>{const R9=frGain(o,d,t,n);R9.forEach(e=>{fxs('bellnote0');say('มิตรภาพกับ'+tfName(d)+'เลื่อนเป็นระดับ '+e[0]+' '+FLN[e[0]]+' '+tfName(d)+'มอบ'+GN[d.job][0]+' '+e[1]+' '+GN[d.job][1]+'ให้เจ้าเป็นน้ำใจ และมีเรื่องราวตอนใหม่จะเล่าให้ฟัง')});return R9.length};
 const tfHello=(d,t)=>{if(t.hg<30&&wealth(t.c)===0)return d.poor;const lv=flv(t.fr);return d.hi[lv>=3?2:lv>=1?1:0]};
 const tfStat=(d,t)=>{const w=wealth(t.c);return tfName(d)+' '+d.role+' ฐานะ'+WLN[w]+' มีเงิน '+NF(t.c)+' '+CUR+' ฝีมือขั้น '+t.sk+' '+RKN[t.sk-1]+(t.st?' มี'+GN[d.job][0]+'รอขาย '+t.st+' หน่วย':'')+(t.hg<30?' ตอนนี้กำลังหิว':' อิ่มท้องดี')+' ของที่อยากซื้อจากกิจการของเจ้าคือ '+d.want.map(k=>itN(k)+' ราคาไม่เกิน '+maxP(k,w)+' '+CUR).join(' และ ')+' ของขวัญที่ชอบคือ '+d.like.map(k=>GN[k][0]).join(' และ ')};
 const tfTalk=d=>n=>{try{const o=D(),t=o.tf[d.id],nm=tfName(d);if(!t)return say(nm+'ไม่อยู่ตรงนี้ตอนนี้');
   open(d.n,[{t:'ทักทาย'+nm,a:'hi'},{t:'ถามความเป็นอยู่ของ'+nm,a:'st'},{t:'ให้ของขวัญจากตะกร้า',a:'gift'},{t:'ฟังเรื่องราวของ'+nm,a:'story'},{t:frT(t),a:'fr'}],{rj:'tf',ent:x=>{if(!x)return;const p=D(),q=p.tf[d.id];if(!q){shut();return}
     if(x.a==='hi'){const today=dayN();let add=0;if(q.td!==today){q.td=today;add=12}say(nm+'พูดว่า '+tfHello(d,q)+(add?' มิตรภาพเพิ่ม '+add+' แต้ม':' วันนี้เจ้าทักทายไปแล้ว มิตรภาพจากการทักทายเพิ่มได้วันละครั้ง'),1);if(add){frAdd(p,d,q,add);try{save()}catch(e){}}upd(4,frT(q));return}
     if(x.a==='st')return say(tfStat(d,q),1);if(x.a==='fr')return say(frT(q)+' ทักทายวันละครั้งได้ 12 แต้ม ให้ของขวัญวันละครั้ง ของที่ชอบได้ 45 แต้ม ของอื่นได้ 18 แต้ม',1);
     if(x.a==='story')return tfStory(d);if(x.a==='gift')return tfGift(d)}})}catch(e){er('ชาวเมือง',e)}};
 const tfGift=d=>{const o=D(),t=o.tf[d.id],nm=tfName(d),L=GK.filter(k=>o.g[k]>0);if(t.gd===dayN())return say('วันนี้เจ้าให้ของขวัญ'+nm+'ไปแล้ว พรุ่งนี้ค่อยให้ใหม่',1);if(!L.length)return say('ตะกร้าของเจ้าว่างเปล่า ไม่มีของจะให้',1);
   open('เลือกของขวัญให้'+nm,L.map(k=>({t:GN[k][0]+' มี '+o.g[k]+' '+GN[k][1],k})).concat([{t:'ยังไม่ให้ กลับ',k:''}]),{rj:'tfg',back:()=>tfTalk(d)(),backT:'↩ กลับ',ent:x=>{if(!x)return;if(!x.k)return tfTalk(d)();const p=D(),q=p.tf[d.id];
     if(!q||q.gd===dayN()||!GN[x.k]||p.g[x.k]<1){shut();return say('ให้ของขวัญไม่ได้ ของในตะกร้าไม่เปลี่ยน')}
     p.g[x.k]--;q.gd=dayN();const like=d.like.includes(x.k),food=!!EAT[x.k],poor=wealth(q.c)===0&&q.hg<50;let add=like?45:18;
     if(food){if(q.hg<=65)q.hg=Math.min(100,q.hg+EAT[x.k].f);else q.fd=Math.min(9,q.fd+1);if(poor)add+=10}else q.c=Math.min(TFMAX,q.c+GN[x.k][2]);
     fxs('bellnote0');shut();say(nm+'รับ'+GN[x.k][0]+'ไว้ '+(like?d.ty:food&&poor?'น้ำตาคลอ พูดว่า ขอบใจเจ้ามาก ข้าไม่ได้กินอิ่มมาหลายวันแล้ว':'พูดว่า ขอบใจเจ้านะ')+' มิตรภาพเพิ่ม '+add+' แต้ม');frAdd(p,d,q,add);try{save()}catch(e){}}})};
 const tfStory=d=>{const o=D(),t=o.tf[d.id],nm=tfName(d),lv=flv(t.fr),L=d.story.slice(0,lv);if(!L.length)return say(nm+'ยังไม่สนิทกับเจ้าพอจะเล่าเรื่องส่วนตัว ทักทายทุกวันหรือให้ของขวัญที่ชอบ มิตรภาพจะเพิ่ม',1);
   open('เรื่องราวของ'+nm,L.map(x=>({t:nm+'เล่าว่า '+x})).concat(lv<4?[{t:'ยังมีเรื่องที่'+nm+'ไม่ได้เล่า ต้องสนิทกันมากกว่านี้'}]:[],[{t:'กลับ',b:1}]),{rj:'tfs',back:()=>tfTalk(d)(),backT:'↩ กลับ',ent:x=>{if(x&&x.b)return tfTalk(d)();say(x?x.t:'',1)}})};
 const tfList=()=>{try{const o=D(),L=TFL.map(d=>({d,t:o.tf[d.id]})).filter(e=>!!e.t).sort((a,b)=>b.t.c-a.t.c);
   open('ชาวเมือง'+CN+' เรียงตามฐานะ',L.map((e,i)=>({t:'อันดับ '+(i+1)+' '+e.d.n+' ฐานะ'+WLN[wealth(e.t.c)]+' มีเงิน '+NF(e.t.c)+' '+CUR+' มิตรภาพระดับ '+flv(e.t.fr)+' '+FLN[flv(e.t.fr)],d:e.d})).concat([{t:'เงินของเจ้าเอง '+NF(o.cash)+' '+CUR+' เทียบได้กับฐานะ'+WLN[wealth(o.cash)]},{t:'กลับสมุดอาชีพ',b:1}]),{rj:'tfl',back:()=>book(),backT:'↩ กลับสมุดอาชีพ',ent:x=>{if(!x)return;if(x.b)return book();if(!x.d)return say(x.t,1);const q=D().tf[x.d.id];say((q?tfStat(x.d,q):x.t)+' พบได้ที่'+x.d.at+' กด Mเลือกชื่อแล้วเดินไปได้',1)}})}catch(e){er('ทำเนียบชาวเมือง',e)}};
 /* ---------- รอบ 202: สำนักจัดหางาน ฝากตัวเป็นลูกมือ ได้ค่าแรงช่วงที่ไม่อยู่ในเกม ----------
    เวลาใช้เวลาเซิร์ฟเวอร์ (ตั้งนาฬิกาเครื่องไปข้างหน้าไม่ได้ค่าแรงเพิ่ม) นับเมื่อไม่อยู่เกิน 10 นาที สูงสุด 12 ชั่วโมงต่อครั้ง ค่าแรงรอรับที่สำนักจัดหางาน ไม่หาย */
 const hRate=r=>10+6*(r-1);
 const hirePay=(gap,r)=>Number.isFinite(gap)&&r>=2&&r<=7&&gap>=HMIN?Math.floor(Math.min(gap,HMAX)/36e5*hRate(r)):0;
 const durT=m=>(m>=60?Math.floor(m/60)+' ชั่วโมง ':'')+(m%60)+' นาที';
 let HN=null;
 const hireCalc=(o,now)=>o.hire&&HK.includes(o.hire)&&o.xp?hirePay(now-o.seenT,rank(o.xp[o.hire])):0;
 const hireTick=(o,now)=>{try{const gap=now-o.seenT,pay=hireCalc(o,now);if(pay>0){o.wage=Math.min(1e6,o.wage+pay);HN={pay:(HN?HN.pay:0)+pay,k:o.hire,m:Math.floor(Math.min(gap,HMAX)/60000)};o.seenT=now;try{save()}catch(e){}}
   o.seenT=now;if(HN&&mode==='play'&&at()&&!window.__HALTED){const h=HN;HN=null;say('ระหว่างที่เจ้าไม่อยู่ '+durT(h.m)+' เจ้าทำงานเป็นลูกมือ'+XN[h.k]+'ตามที่ฝากตัวไว้ ได้ค่าแรง '+h.pay+' '+CUR+' นายหน้าถังเก็บไว้ให้ที่สำนักจัดหางาน ตอนนี้มีค่าแรงรอรับ '+NF(o.wage)+' '+CUR)}}catch(e){er('งานฝากตัว',e)}};
 const hireT=o=>(o.hire?'เจ้าฝากตัวเป็นลูกมือ'+XN[o.hire]+'ไว้ที่สำนักจัดหางาน ได้ค่าแรงช่วงที่ไม่อยู่ในเกม':'เจ้ายังไม่ได้ฝากตัวทำงานที่สำนักจัดหางาน')+(o.wage>0?' มีค่าแรงรอรับ '+NF(o.wage)+' '+CUR:'');
 const LABI='สำนักจัดหางานรับฝากตัวคนที่มีฝีมือขั้น 2 ขึ้นไปเป็นลูกมือตามโรงงานและไร่สวน ช่วงที่เจ้าไม่อยู่ในเกมเกินสิบนาที เจ้าจะได้ค่าแรงตามขั้นฝีมือ นับให้สูงสุดสิบสองชั่วโมงต่อครั้ง ฝากได้ทีละหนึ่งอาชีพ กลับมาแล้วมารับค่าแรงที่นี่ ค่าแรงที่ยังไม่รับไม่หาย';
 const labor=n=>{try{const o=D();if(!o.reg)return say('นายหน้าถังบอกว่า ขึ้นทะเบียนราษฎร์ที่ศาลาทะเบียนราษฎร์ก่อน จึงจะฝากตัวทำงานได้');
   const it=[];if(o.wage>0)it.push({t:'รับค่าแรงที่นายหน้าเก็บไว้ให้ '+NF(o.wage)+' '+CUR,a:'pay'});
   it.push({t:o.hire?'ตอนนี้เจ้าฝากตัวเป็นลูกมือ'+XN[o.hire]+' ค่าแรงชั่วโมงละ '+hRate(rank(o.xp[o.hire]))+' '+CUR+' กด Enter เพื่อเลิกฝากตัว':'ตอนนี้เจ้ายังไม่ได้ฝากตัวทำงานที่ไหน',a:'cur'});
   HK.forEach(k=>{const r=rank(o.xp[k]);it.push({t:r>=2?'ฝากตัวเป็นลูกมือ'+XN[k]+' ฝีมือขั้น '+r+' ค่าแรงชั่วโมงละ '+hRate(r)+' '+CUR:'ลูกมือ'+XN[k]+' ยังฝากตัวไม่ได้ ต้องมีฝีมือขั้น 2 ตอนนี้ขั้น '+r,k})});
   it.push({t:'ถามเรื่องงานฝากตัว',a:'info'});
   open((n&&n.n)||'สำนักจัดหางาน'+CN,it,{rj:'labor',ent:x=>{if(!x)return;const p=D();
     if(x.a==='info')return say(LABI,1);
     if(x.a==='pay'){const w=p.wage;if(!(w>0)){shut();return say('ไม่มีค่าแรงรอรับ')}p.wage=0;earn(p,w);fxs('coin');shut();try{save()}catch(e){}return say('นายหน้าถังนับค่าแรงให้เจ้า '+NF(w)+' '+CUR+' ตอนนี้มี '+NF(p.cash)+' '+CUR)}
     if(x.a==='cur'){if(!p.hire)return say(x.t,1);const k0=p.hire;/* ข้อนี้อยู่บนสุดหลังรับค่าแรง คนกด Enter รัวจึงต้องถามยืนยันก่อน ตัวเลือกแรกคือไม่ */return yn('เลิกฝากตัวเป็นลูกมือ'+XN[k0]+'ใช่ไหม ค่าแรงที่ยังไม่รับยังอยู่ที่สำนักจัดหางาน',()=>{const p2=D();p2.hire='';fxs('paper');shut();try{save()}catch(e){}say('เลิกฝากตัวเป็นลูกมือ'+XN[k0]+'แล้ว ค่าแรงที่ยังไม่รับยังอยู่ที่สำนักจัดหางาน')},()=>labor(n))}
     if(x.k){const r=rank(p.xp[x.k]);if(!HK.includes(x.k)||r<2)return say(x.t,1);p.hire=x.k;p.seenT=sNow();fxs('paper');shut();try{save()}catch(e){}return say('นายหน้าถังจดชื่อเจ้าเป็นลูกมือ'+XN[x.k]+' ช่วงที่เจ้าไม่อยู่ในเกมเกินสิบนาที เจ้าจะได้ค่าแรงชั่วโมงละ '+hRate(r)+' '+CUR+' นับให้สูงสุดสิบสองชั่วโมงต่อครั้ง กลับมาแล้วมารับค่าแรงที่นี่')}
     say(x.t,1)}})}catch(e){er('สำนักจัดหางาน',e)}};
 /* ตัวเดินงานเบื้องหลังของกิจการ ทุก 2 วินาที: สมุดสะสม รายการซื้อค้าง ป้ายร้าน ยอดขาย และร้านกำพร้า (มีป้ายบนเซิร์ฟเวอร์แต่เซฟไม่มีกิจการ) */
 const bzTick=()=>{try{const o=S.rj200;if(!o||typeof o!=='object'||Array.isArray(o)||window.__HALTED)return;mig(o);if(audit(false))return;colTick(o);const now=Date.now();tfTick(o,now);if(MPx())hireTick(o,sNow());/* รอบ 202: ชีวิตชาวเมืองเดินทุก 30 วินาที และค่าแรงงานฝากตัว (ต้องรู้เวลาเซิร์ฟเวอร์ก่อน) */if(BZ.busy||!MPx()||!uOk(myU()))return;
   if(o.pend){if(now-BZ.recT>4000){BZ.recT=now;recover()}return}
   if(!BZ.boot){BZ.boot=1;if(o.biz)BZ.pubNeed=1}
   if(o.biz){if(BZ.pubNeed&&now-BZ.pubT>Math.min(60000,1600*Math.pow(2,Math.min(6,BZ.pubFail)))){run('ประกาศร้าน',pubNow,1).then(r=>{if(!r){BZ.pubFail++;BZ.pubT=Date.now()}});return}
     if(TFS.q&&now-TFS.lastBuy>20000){tfBuy();return}/* รอบ 202: ชาวเมืองเดินมาถึงแผงของเจ้า ซื้อทีละคน ห่างกันอย่างน้อย 20 วินาที */
     if(o.biz.lots.length&&now-BZ.pollT>30000){BZ.pollT=now;run('นับยอด',pollAll,1);return}
     if(now-BZ.verT>600000){BZ.verT=now;run('ตรวจป้ายร้าน',async()=>{const b=o.biz,v=await dbGet('mapchat/rjbiz/'+myU());if(S.rj200===o&&o.biz===b&&(!v||typeof v!=='object'||v.m!==enc(b)||v.tt!==b.n))BZ.pubNeed=1},1)}}
   else if(!BZ.orph){BZ.orph=1;run('ตรวจร้านกำพร้า',async()=>{const u=myU(),v=await dbGet('mapchat/rjbiz/'+u);if(v&&S.rj200&&!S.rj200.biz){const w=1150-(Date.now()-BZ.pubT);if(w>0)await slp(w);await dbSet('mapchat/rjbiz/'+u,null);BZ.pubT=Date.now();BZ.orph=2}},1)}
  }catch(e){er('ตัวเดินกิจการ',e)}};
 setInterval(bzTick,2000);

 /* ---------- จุดในโลก ---------- */
 const PT=[],PTF={},PTD={};
 const pt=(z,n,x,y,ty,fn,doT,ex)=>{try{NPC7[ty]=fn;NPCDO[ty]=doT;PTF[ty]=fn;PTD[ty]=doT;VD['npc_'+ty]=.4;const w=Object.assign({z,n,x,y,npc:ty,rj200:1},ex||{});W.push(w);PT.push(w);return w}catch(e){er('จุด '+ty,e);return null}};
 pt('v','แท่นค่ายกลข้ามโลกโบราณ',VG[0],VG[1],'rjgv',gateV,'ค่ายกลโบราณ ยังหลับใหล');
 pt(ZC,'ค่ายกลข้ามโลก กลับหมู่บ้านลำธารใส',X0+300,Y0+298,'rjgc',gateC,'เดินทางกลับโลกผู้ฝึกตน');
 pt(ZC,'ป้ายบอกทาง'+CN,X0+304,Y0+300,'zb_rj1',n=>say(CN+' เมืองการค้าริมแม่น้ำบน'+PN+' ไม่มีอสูร ทั้งดาวเป็นเขตปลอดภัย '+WHAT),'อ่านว่าเมืองนี้มีอะไร',{zb7:1});
 pt(ZC,'ศาลาทะเบียนราษฎร์ ขุนนางทะเบียนซ่งเหวิน',X0+312,Y0+292,'rjreg',reg,'ขึ้นทะเบียนราษฎร์ รับทุนตั้งตัว');
 pt(ZC,'บ่อน้ำพุหวานกลางเมือง (กด Enter ตักน้ำ)',X0+288,Y0+292,'rjwell',()=>work('water'),'ตักน้ำพุหวานไว้ชงชาหรือขาย');
 pt(ZC,'ร้านชำเถ้าแก่ลู่ ใบชา ถ่าน และของแห้ง (ตลาดเช้า)',X0+270,Y0+322,'rjshop',shop,'ซื้อของเข้าแผงชา ถูกกว่าสั่งที่เคาน์เตอร์');
 pt(ZC,'แผงรับซื้อป้าเหมย ของป่า ของสด และของฝีมือ (ตลาดเช้า)',X0+260,Y0+330,'rjbuy',buyer,'ขายของที่หาได้และของที่ทำขึ้น');
 pt(ZC,'โรงส่งสารนายไปรษณีย์หลี่ รับงานส่งห่อของ',X0+POST[0],Y0+POST[1],'rjpost',post,'รับห่อของไปส่งคนในเมือง ได้ค่าส่ง');
 pt(ZC,'ไร่ชาเนินตะวันออก (กด Enter เก็บใบชา)',X0+480,Y0+160,'rjleaf',()=>work('leaf'),'เก็บใบชาสด');
 pt(ZC,'ป่าไผ่ชายเมืองเหนือ (กด Enter ตัดไผ่)',X0+120,Y0+140,'rjwood',()=>work('wood'),'ตัดไผ่ทำฟืน');
 pt(ZC,'ท่าน้ำตกปลาริมแม่น้ำหลินเจียง (กด Enter เหวี่ยงเบ็ด)',X0+300,Y0+552,'rjfish',fish,'ตกปลาแม่น้ำ ฟังเสียงปลาฮุบแล้วกด Enter');
 pt(ZC,'บ่อดินเหนียวริมแม่น้ำ (กด Enter ขุดดิน)',X0+180,Y0+548,'rjclay',()=>work('clay'),'ขุดดินเหนียวไว้ปั้นถ้วยชา');
 pt(ZC,'สวนท้อชายเมืองตะวันตก (กด Enter เก็บลูกท้อ)',X0+70,Y0+200,'rjpeach',()=>work('peach'),'เก็บลูกท้อไว้ขายหรือเชื่อม');
 pt(ZC,'ครัวริมท่า แม่ครัวซุน ย่างปลาและเชื่อมท้อ',X0+330,Y0+540,'rjcook',n=>craft(n,['grill','candy']),'เอาปลาและลูกท้อมาทำอาหารขาย');
 pt(ZC,'โรงเผาถ้วยชา ช่างเหยา',X0+200,Y0+520,'rjpot',n=>craft(n,['cup']),'เอาดินเหนียวและไผ่ฟืนมาปั้นถ้วยชา');
 pt(ZC,'โรงสานไผ่ ป้าจู',X0+150,Y0+170,'rjweave',n=>craft(n,['basket']),'เอาไผ่มาสานตะกร้าขาย');
 pt(ZC,'ท่าเรือสินค้า หัวหน้ากุลีเหล่าเฉิน',X0+DOCK[0],Y0+DOCK[1],'rjdock',dock,'รับงานแบกลังไปโกดังเหนือ');
 pt(ZC,'โกดังสินค้าเหนือ ผู้ดูแลโกดังหม่า',X0+WARE[0],Y0+WARE[1],'rjware',ware,'ส่งลังสินค้า รับค่าแรง');
 RCP.forEach((r,i)=>pt(ZC,r[0],X0+RPOS[i][0],Y0+RPOS[i][1],'rjr'+i,rcp(i),'รับห่อของจากโรงส่งสาร'));
 /* รอบ 201: ที่ทำกินและกิจการเพิ่ม */
 pt(ZC,'สมาคมการค้า'+CN+' นายทะเบียนกิจการเหวินจู (กด Enter เปิดหรือจัดการกิจการ)',X0+250,Y0+318,'rjguild',guild,'จดทะเบียนกิจการ วางของขึ้นแผง ตั้งราคา');
 pt(ZC,'ลานกิจการชาวเมือง ป้ายรวมกิจการของผู้เล่น (กด Enter เดินดูและซื้อของ)',X0+252,Y0+342,'rjmkt',()=>market(),'ซื้อของและใช้บริการจากกิจการของผู้เล่นคนอื่น');
 pt(ZC,'สวนโบตั๋นข้างวัดเมฆขาว (กด Enter ตัดดอกโบตั๋น)',X0+545,Y0+400,'rjbloom',()=>work('bloom'),'ตัดดอกโบตั๋นไว้จัดช่อหรือขาย');
 pt(ZC,'เรือนเลี้ยงไหมสวนหม่อน (กด Enter เก็บรังไหม)',X0+60,Y0+360,'rjcocoon',()=>work('cocoon'),'เก็บรังไหมไว้ทอผ้า');
 pt(ZC,'เนินสมุนไพรชายเมืองตะวันตก (กด Enter เก็บสมุนไพร)',X0+40,Y0+262,'rjherb',()=>work('herb'),'เก็บสมุนไพรสดไว้ปรุงยาหรือขาย');
 pt(ZC,'เรือนจัดดอกไม้ แม่นางฮวา',X0+530,Y0+382,'rjflor',n=>craft(n,['bouquet','fbasket']),'เอาดอกโบตั๋นมาจัดช่อและกระเช้า');
 pt(ZC,'โรงทอผ้าและตัดเย็บ ช่างซิ่ว',X0+82,Y0+380,'rjtail',n=>craft(n,['cloth','robe']),'เอารังไหมมาทอผ้าและตัดชุด');
 pt(ZC,'เตาปรุงยาหลังร้านยา ลูกมือหมอเฉิน',X0+104,Y0+288,'rjmed',n=>craft(n,['balm']),'เอาสมุนไพรมาปรุงยาหอมบำรุงกำลัง');
 /* รอบ 202: ชาวเมืองแปดคนตามที่ทำกิน และสำนักจัดหางาน */
 TFL.forEach(d=>pt(ZC,d.n+' (กด Enter ทักทาย ให้ของขวัญ ฟังเรื่องราว)',X0+d.x,Y0+d.y,'rjt'+d.id,tfTalk(d),'ทักทาย ถามความเป็นอยู่ ให้ของขวัญ'));
 pt(ZC,'สำนักจัดหางาน'+CN+' นายหน้าถัง (กด Enter ฝากตัวทำงานช่วงที่ไม่อยู่ และรับค่าแรง)',X0+310,Y0+320,'rjlabor',labor,'ฝากตัวเป็นลูกมือ รับค่าแรงช่วงที่ไม่อยู่ในเกม');
 /* โรงน้ำชาสมาคม: อาคารทึบในเมือง ประตูทางเข้า ห้องข้างใน ประตูทางออก */
 const DR=[X0+340,Y0+340],CX=TX0+(TW>>1);
 try{const dw={z:ZC,n:'ประตูทางเข้าโรงน้ำชาสมาคม'+CN+' (ถึงแล้วกด Enter เพื่อเข้า)',x:DR[0],y:DR[1],go:{x:CX,y:TY0+TH2-1},rj200:1};W.push(dw);PT.push(dw);SOLID.push(mkSolid('โรงน้ำชาสมาคม'+CN,dw,TW,TH2,'S',ZT));
  const ew={z:ZT,n:'ประตูทางออกโรงน้ำชาสมาคม'+CN+' (ถึงแล้วกด Enter เพื่อออก)',x:CX,y:TY0+TH2,go:{x:DR[0],y:DR[1]+1},rj200:1};W.push(ew);PT.push(ew)}catch(e){er('อาคาร',e)}
 pt(ZT,'เคาน์เตอร์แผงชาของเจ้า (กด Enter)',CX,TY0+10,'rjtea',counter,'เตรียมของ เปิดแผง ชงชาขาย');
 pt(ZT,'เถ้าแก่เนี้ยหวัง ผู้ดูแลโรงน้ำชาสมาคม',CX-9,TY0+14,'rjkeep',keeper,'ถามเรื่องเช่าแผง');
 /* รอบ 207: เอาโต๊ะแลกเงินตราโลกผู้ฝึกตนออก (ผู้บงการสั่ง 6 ธ.ค. 2569 โลกมนุษย์ไม่มีของที่เกี่ยวกับเทพเซียน ไม่มีตู้หรือโต๊ะแลกเงินไม่ว่าอยู่โลกไหน) */
 /* เสียงของเมือง: ลูปสำรอง (ลูปจริงประจำเมืองอยู่ในรายการ sfx189) เสียงชีวิตในเมือง และเสียงประจำจุดที่ยืมจากหน้าที่เสียงจริงเดิม */
 const RAL={rjgv:'warp',rjgc:'warp',rjfish:'fisher',rjwell:'tank',rjreg:'guide',rjpost:'guide',rjr0:'guide',rjshop:'exch',rjbuy:'exch',rjwood:'herb',rjr1:'healer',rjr3:'smith',rjcook:'herb',rjguild:'guide',rjmkt:'exch',rjbloom:'herb',rjcocoon:'herb',rjherb:'herb',rjflor:'herb',rjtail:'guide',rjmed:'healer',rjlabor:'guide',rjtlin:'herb',rjtgao:'herb',rjtyu:'fisher',rjtchun:'herb',rjtqian:'guide',rjtsu:'herb',rjtbo:'guide',rjtlan:'herb'};
 const sndPut=()=>{let f=0;try{const AU=window.__AUDIO;if(!AU)return 0;
   if(AU.ZBED&&!AU.ZBED[ZC]){AU.ZBED[ZC]=['r_lp_market_1',.1,1800];f++}
   if(AU.SCN&&!AU.SCN[ZC]){AU.SCN[ZC]=[['talk',.4],['coins',.2],['horse',.15],['door',.1],['whistle',.08],['dogbark',.08],['splash',.1],['creak',.1],['bell',.08]];f++}
   if(AU.ROLE&&AU.KNB)Object.keys(RAL).forEach(k=>{const t='n_'+RAL[k],a='n_'+k;if(AU.ROLE[t]&&AU.KNB[t]&&(AU.ROLE[a]!==AU.ROLE[t]||AU.KNB[a]!==AU.KNB[t])){AU.ROLE[a]=AU.ROLE[t];AU.KNB[a]=AU.KNB[t];f++}})}catch(e){er('เสียงของเมือง',e)}return f};
 sndPut();
 Q.PT=PT;

 /* ---------- ด่าน: ยังไม่เปิด เข้าได้เฉพาะบัญชีที่ได้รับอนุญาต และแรงกายฟื้น ---------- */
 let gBad=0;/* ตรวจพบสองครั้งติดกันจึงส่งกลับ กันบัญชีที่ได้รับอนุญาตถูกส่งกลับตอนสัญญาณสะดุดชั่วครู่ */
 const gateTick=()=>{try{if(!at()){gBad=0;return 0}if(ok()){gBad=0;if(S.fl){S.fl=false;try{flyFx(false)}catch(e){}return 2}return 0}if(++gBad<2)return 0;gBad=0;Q.kick++;sesEnd('แผงปิด');FI=null;if(S.fl){S.fl=false;try{flyFx(false)}catch(e){}}tele(SP0[0],SP0[1],PN+'ยังไม่เปิดรับผู้มาเยือน ค่ายกลส่งเจ้ากลับหมู่บ้านลำธารใส');return 1}catch(e){er('ด่าน',e);return 0}};
 setInterval(gateTick,2000);Q.gateTick=gateTick;

 /* ---------- สมุดอาชีพ (ปุ่มขีดกลาง) ---------- */
 const bizT=o=>o.biz?'กิจการของเจ้า '+o.biz.n+' '+BT[o.biz.ty].n+' มีของบนแผง '+o.biz.lots.length+' อย่าง ขายไปแล้ว '+NF(o.biz.cnt)+' ชิ้น รายได้รวม '+NF(o.biz.inc)+' '+CUR+' จัดการได้ที่สมาคมการค้าในตลาด':'เจ้ายังไม่มีกิจการ เปิดได้ที่สมาคมการค้าในตลาด ค่าธรรมเนียม '+FEE+' '+CUR;
 const book=()=>{try{if(!ok())return say('สมุดอาชีพยังว่างเปล่า อาชีพของปุถุชนอยู่บน'+PN+' ซึ่งค่ายกลข้ามโลกในหมู่บ้านลำธารใสยังหลับใหล');
   if(S.rj200===undefined)return say('สมุดอาชีพยังว่างเปล่า เจ้ายังไม่เคยไป'+PN+' ไปที่แท่นค่ายกลข้ามโลกโบราณในหมู่บ้านลำธารใสแล้วกด Enter เพื่อเดินทาง');
   const o=D();stUp(o);const j=o.job;const it=[{t:'เงิน '+NF(o.cash)+' '+CUR+' แรงกาย '+o.st+' จาก 100'},{t:j?(j.k==='port'?'งานที่รับอยู่ แบกลังสินค้าไปโกดังเหนือ':'งานที่รับอยู่ ส่งห่อของถึง'+RCP[j.to][0]):'ตอนนี้ไม่มีงานที่รับอยู่'},{t:'แผงชา ชื่อเสียง '+o.rep+' จาก 100 เปิดแผงแล้ว '+NF(o.days)+' รอบ เสิร์ฟแล้ว '+NF(o.served)+' ถ้วย รู้สูตรชา '+o.rec.length+' สูตร'}];
   XK.forEach(k=>{const r=rank(o.xp[k]);it.push({t:'ฝีมือ'+XN[k]+' ขั้น '+r+' '+RKN[r-1]+(r<7?' อีก '+(RKT[r]-o.xp[k])+' แต้มถึงขั้นถัดไป':' ขั้นสูงสุด')})});
   fullUp(o);it.push({t:bagT(o)},{t:stockTxt(o)},{t:'กินและใช้ของในตะกร้า '+bodyT(o),a:'use'},{t:bizT(o),a:'biz'},{t:colT(o),a:'col'},{t:'ชาวเมือง'+CN+' '+TFL.length+' คน ฐานะและมิตรภาพกับเจ้า',a:'tf'},{t:hireT(o),a:'hire'},{t:'อาชีพและที่ทำกินใน'+CN,a:'what'},{t:'คู่มือ'+PN,a:'guide'});
   open('สมุดอาชีพและกิจการ '+PN,it,{rj:'book',ent:x=>{if(!x)return;if(x.a==='what')return say(WHAT,1);if(x.a==='guide')return gOpen();if(x.a==='use')return useMenu();if(x.a==='tf')return tfList();say(x.t,1)}})}catch(e){er('สมุดอาชีพ',e)}};
 A.rj200=book;
 const bind=()=>{let f=0;if(KEYS['Minus']!=='rj200'){if(KEYS['Minus'])try{bugLog('รอบ 200','ปุ่มขีดกลางชนกับ '+KEYS['Minus'])}catch(e){}KEYS['Minus']='rj200';f++}
  if(!MAIN.some(m=>m[1]==='Minus')){MAIN.push(['สมุดอาชีพและกิจการ ดาวเหรินเจียน (ขีดกลาง)','Minus']);f++}
  try{const g=MOBG.find(x=>x[0]==='me');if(g&&Array.isArray(g[2])&&!g[2].includes('Minus')){g[2].push('Minus');f++}}catch(e){}
  try{const P=$('pad');if(P&&!P.querySelector('[data-code="Minus"]')){const b=document.createElement('button');b.tabIndex=-1;b.dataset.code='Minus';b.onmousedown=e=>e.preventDefault();b.textContent='อาชีพ';b.setAttribute('aria-label','ปุ่ม สมุดอาชีพและกิจการ ดาวเหรินเจียน ขีดกลาง');b.onclick=()=>{if(mode==='input')return;handle({code:'Minus',shiftKey:false});render()};P.appendChild(b);f++}}catch(e){}
  return f};
 bind();try{renderMob()}catch(e){}

 /* ---------- เมนูเลือกโลกของผู้เล่นใหม่ (รอบ 201 เปิดแล้ว ถามครั้งเดียวในครั้งแรกที่บัญชีใหม่เข้าเกม กด Esc ปิดได้ แล้วไปอีกโลกทีหลังทางค่ายกลข้ามโลก) ---------- */
 const WM='โลกคนธรรมดา '+PN+' เริ่มที่'+CN+' ไม่ต้องต่อสู้ หากินด้วยอาชีพ เช่าแผงชงชาขาย เก็บใบชา ตกปลา ปลูกดอกไม้ ทอผ้า ปรุงยา รับจ้างส่งของ เปิดกิจการของตัวเองให้ผู้เล่นคนอื่นมาซื้อ เก็บเงิน'+CUR+' ไปโลกผู้ฝึกตนทีหลังได้ทางค่ายกลข้ามโลก';
 const WC='โลกผู้ฝึกตน เริ่มที่หมู่บ้านลำธารใส นั่งสมาธิสะสมปราณ ล่าอสูร ทะลวงขั้นพลัง เข้าสำนัก ไป'+PN+'ทีหลังได้ทางค่ายกลข้ามโลก';
 const pickWorld=demo=>{try{open(demo?'ตัวอย่างเมนูเลือกโลกของผู้เล่นใหม่':'เลือกโลกที่จะเริ่มต้น เลือกแล้วไปอีกโลกได้ทีหลังทางค่ายกลข้ามโลก',[{t:'ฟังคำอธิบายโลกคนธรรมดา',a:'im'},{t:'ฟังคำอธิบายโลกผู้ฝึกตน',a:'ic'},{t:'เริ่มที่โลกคนธรรมดา '+PN,a:'m'},{t:'เริ่มที่โลกผู้ฝึกตน หมู่บ้านลำธารใส',a:'c'}],{rj:'world',ent:x=>{if(!x)return;if(x.a==='im')return say(WM,1);if(x.a==='ic')return say(WC,1);shut();
    if(demo)return say(x.a==='m'?'ตัวอย่าง ผู้เล่นใหม่ที่เลือกข้อนี้จะเริ่มที่ลานค่ายกลของ'+CN+' และถูกพาไปขึ้นทะเบียนราษฎร์':'ตัวอย่าง ผู้เล่นใหม่ที่เลือกข้อนี้จะเริ่มที่หมู่บ้านลำธารใสเหมือนเดิม');
    const o=D();if(o.w)return say('เจ้าเลือกโลกเริ่มต้นไปแล้ว');o.w=x.a==='m'?1:2;try{save()}catch(e){}
    if(x.a==='m')cross(ARR[0],ARR[1],'เจ้าเริ่มต้นชีวิตที่'+CN+' '+PN+' ไปที่ศาลาทะเบียนราษฎร์ทางเหนือของลานนี้เพื่อขึ้นทะเบียนและรับทุนตั้งตัว กด Mเลือกสถานที่แล้วเดินไปได้');else say('เจ้าเริ่มต้นที่หมู่บ้านลำธารใส โลกผู้ฝึกตน')}})}catch(e){er('เลือกโลก',e)}};
 Q.pickWorld=pickWorld;
 {const T0=Date.now();let asked=0;const iv=setInterval(()=>{try{if(asked||!window.__NEWACC||!Q.OPEN||S.rj200!==undefined||Date.now()-T0>600000){clearInterval(iv);return}if(Date.now()-T0<16000||mode!=='play'||at()||walk||auto||window.__HALTED)return;if(window.speechSynthesis&&speechSynthesis.speaking)return;asked=1;clearInterval(iv);pickWorld(0)}catch(e){clearInterval(iv);er('ถามเลือกโลก',e)}},2000)}

 /* ---------- คู่มือ ข่าว ---------- */
 const TT='ดาวเหรินเจียน โลกของคนธรรมดา รอบ 200 ถึง 202';
 const LT=['ทางตะวันออกเฉียงใต้ของลานเกิดในหมู่บ้านลำธารใส มีแท่นค่ายกลข้ามโลกโบราณปรากฏขึ้น เดินไปกด Enter ฟังเรื่องราวได้ กด Mแล้วเลือกแท่นค่ายกลข้ามโลกโบราณเพื่อเดินไป','ค่ายกลยังหลับใหล ยังใช้เดินทางไม่ได้ ผู้เฒ่าเล่าว่าอีกฟากของมันคือดาวเหรินเจียน ดาวของปุถุชนที่อยู่ด้วยฝีมือและการค้า','ปุ่มขีดกลาง เปิดสมุดอาชีพ ตอนนี้ยังว่างจนกว่าค่ายกลจะตื่น'];
 const LF=['ดาวเหรินเจียนคือโลกของคนธรรมดา ไปได้ทางแท่นค่ายกลข้ามโลกในหมู่บ้านลำธารใส และกลับทางลานค่ายกลกลาง'+CN,'บนดาวนี้เจ้าอยู่ในร่างคนธรรมดา ไม่มีวิชา เหาะไม่ได้ นั่งสมาธิไม่ได้ ของ สัตว์อสูร และผู้ติดตามของโลกผู้ฝึกตนรออยู่ครบ กด I ดูกระเป๋าของร่างนี้ ไม่มีอสูร ทั้งดาวเป็นเขตปลอดภัย ใช้เงิน'+CUR+' ซึ่งแยกจากเหรียญทองและหินวิญญาณ ยังแลกข้ามโลกไม่ได้','เริ่มที่ศาลาทะเบียนราษฎร์ทางเหนือของลานค่ายกล ขึ้นทะเบียนรับทุนตั้งตัว 300 '+CUR+' ครั้งเดียว','กด Mเลือกสถานที่ในเมืองแล้วเดินไปได้ ปุ่มขีดกลางเปิดสมุดอาชีพ ดูเงิน แรงกาย ขั้นฝีมือ ของในตะกร้า และงานที่รับอยู่','แรงกายเต็ม 100 ใช้ตอนทำงาน ฟื้นเองหกวินาทีต่อหนึ่งแต้ม','เก็บใบชาที่ไร่ชาเนินตะวันออก ตัดไผ่ที่ป่าไผ่ชายเมืองเหนือ ตักน้ำที่บ่อน้ำพุหวาน กด Enter หนึ่งครั้งลงมือหนึ่งครั้ง','ตกปลาที่ท่าน้ำริมแม่น้ำ กด Enter เหวี่ยงเบ็ด รอฟังเสียงปลาฮุบเหยื่อ แล้วกด Enter ทันที เร็วไปหรือช้าไปปลาหนี','รับงานแบกลังที่ท่าเรือสินค้าแล้วเดินไปส่งโกดังเหนือ หรือรับห่อของที่โรงส่งสารแล้วเดินไปส่งผู้รับ ได้ค่าแรงตามขั้นฝีมือ','ขุดดินเหนียวที่บ่อดินริมแม่น้ำ เก็บลูกท้อที่สวนท้อชายเมืองตะวันตก วิธีเดียวกัน กด Enter หนึ่งครั้งลงมือหนึ่งครั้ง','เอาวัตถุดิบไปทำของขายได้ราคาดีกว่า ครัวริมท่าย่างปลาและเชื่อมท้อ โรงเผาถ้วยชาปั้นถ้วยจากดินเหนียวและไผ่ฟืน โรงสานไผ่สานตะกร้า กด Enter ที่โรงแล้วเลือกของที่จะทำ','ของที่หาได้และของที่ทำขึ้นขายที่แผงรับซื้อป้าเหมยในตลาดเช้า ใบชาสด น้ำพุหวาน และไผ่ฟืน เอาไปใช้ที่แผงชาของเจ้าได้','บนดาวนี้ไม่มีที่แลกเงินตราของโลกผู้ฝึกตน เงิน'+CUR+'ใช้ได้บนดาวนี้เท่านั้น เหรียญทองและหินวิญญาณของเจ้ารออยู่ในโลกผู้ฝึกตน','งานเก็บเกี่ยวเพิ่มในรอบ 201 ตัดดอกโบตั๋นที่สวนข้างวัดเมฆขาว เก็บรังไหมที่เรือนเลี้ยงไหมสวนหม่อน เก็บสมุนไพรที่เนินสมุนไพรชายเมืองตะวันตก','งานฝีมือเพิ่ม จัดช่อดอกโบตั๋นและกระเช้าดอกไม้ที่เรือนจัดดอกไม้ ทอผ้าไหมและตัดชุดผ้าไหมปักลายที่โรงทอผ้าและตัดเย็บ ปรุงยาหอมบำรุงกำลังที่เตาปรุงยาหลังร้านยา','ของกิน ปลาย่าง ท้อเชื่อม และยาหอม กินแล้วแรงกายเพิ่มทันที เปิดสมุดอาชีพด้วยปุ่มขีดกลาง เลือกกินและใช้ของในตะกร้า กินแล้วความอิ่มเพิ่ม อิ่มเต็มร้อยกินต่อไม่ได้ ความอิ่มลดเองหกวินาทีต่อหนึ่งแต้ม','ชุดผ้าไหมปักลาย สวมจากเมนูกินและใช้ของ สวมแล้วลูกค้าแผงชาให้ทิปเพิ่ม 2 ใน 10 ตลอดไป ช่อดอกโบตั๋นใช้ประดับแผงชาที่เคาน์เตอร์ ในเมนูเอาของในตะกร้ามาใช้ที่แผง หนึ่งช่อประดับได้ 3 รอบ ทิปเพิ่ม 1 ใน 10','กิจการของผู้เล่น จดทะเบียนที่สมาคมการค้าในตลาด ค่าธรรมเนียม '+FEE+' '+CUR+' เลือกประเภทกิจการ ตั้งชื่อ แล้ววางของจากตะกร้าขึ้นแผง ตั้งราคาเอง ผู้เล่นคนอื่นซื้อได้ทุกเวลาแม้เจ้าไม่อยู่ในเกม เงินเข้าหลังหักค่าธรรมเนียมตลาด 5 ใน 100','ซื้อของและใช้บริการจากกิจการของผู้เล่นคนอื่นที่ลานกิจการชาวเมืองในตลาด กด Enter เลือกกิจการ แล้วกด Enter ที่ของเพื่อซื้อทีละชิ้น ร้านยาและโรงอาบน้ำสมุนไพรมีรอบอาบน้ำ อาบแล้วแรงกายคืน '+SVC.bath.gain+' อาบได้สิบนาทีต่อครั้ง','ในลานกิจการมีร้านของชาวเมืองด้วย โรงเตี๊ยมริมท่าขายปลาย่างและท้อเชื่อม ร้านยาหมอเฉินขายยาหอมและมีรอบอาบน้ำ มีขายตลอดแต่ราคาสูง กิจการของผู้เล่นที่ตั้งราคาต่ำกว่าจึงขายได้','สมุดสะสม อยู่ในสมุดอาชีพ นับของทุกชนิดที่เจ้าเคยมี ครบ 6 ชนิด 12 ชนิด และครบทุกชนิด สมาคมการค้ามอบรางวัลเป็นเงิน'+CUR,'ฝีมือค้าขายขึ้นทุกครั้งที่กิจการของเจ้าขายของได้ ดูขั้นฝีมือทุกอาชีพได้ในสมุดอาชีพ','ชาวเมือง'+CN+'แปดคนอยู่ตามที่ทำกินของตัวเอง ป้าหลินที่สวนโบตั๋น ลุงเกาที่ป่าไผ่ อาอวี๋ที่ท่าน้ำตกปลา เสี่ยวชุนที่ไร่ชา คุณชายเฉียนที่ตลาดเช้า แม่ม่ายซูที่บ่อดินเหนียว เฒ่าโป๋หน้าโรงน้ำชา และหลานเอ๋อร์ที่เรือนเลี้ยงไหม กด Mเลือกชื่อแล้วเดินไปหา กด Enter เพื่อคุย','ชาวเมืองแต่ละคนมีเงิน มีของ และมีฝีมือของตัวเอง ทำงานตามความขยัน ขายของ ซื้อของกิน และลงทุนฝึกฝีมือ คนขยันจึงมีฐานะดีขึ้นเรื่อยๆ คนขี้เกียจอดมื้อกินมื้อ ดูฐานะของทุกคนได้ในสมุดอาชีพ หัวข้อชาวเมือง','ทักทายชาวเมืองได้มิตรภาพ 12 แต้ม วันละครั้งต่อคน ให้ของขวัญจากตะกร้าได้วันละครั้งต่อคน ของที่เขาชอบได้ 45 แต้ม ของอื่นได้ 18 แต้ม ให้ของกินกับคนที่กำลังอดอยากได้เพิ่มอีก 10 แต้ม ถามความเป็นอยู่เพื่อฟังว่าเขาชอบอะไร','มิตรภาพมี 4 ระดับ '+FLN.slice(1).join(' ')+' ถึงระดับใหม่ชาวเมืองมอบของที่ตัวเองทำให้เจ้า และเล่าเรื่องราวของตัวเองให้ฟังเพิ่มอีกหนึ่งตอน','ถ้าเจ้ามีกิจการ ชาวเมืองจะแวะมาซื้อของที่แผงของเจ้าเองระหว่างที่เจ้าอยู่ในเกม คนที่หิวซื้อปลาย่างหรือท้อเชื่อม แต่ละคนมีของที่อยากได้ต่างกัน เขายอมจ่ายตามฐานะ คนยากจนจ่ายได้แค่ใกล้ราคารับซื้อ คนร่ำรวยจ่ายได้ราวสองเท่า ตั้งราคาแพงเกินเขาจะไม่ซื้อ ผู้เล่นคนอื่นยังซื้อได้ทุกเวลาเหมือนเดิม','สำนักจัดหางานอยู่ทางใต้ของลานค่ายกล ฝากตัวเป็นลูกมือในอาชีพที่ฝีมือถึงขั้น 2 ช่วงที่เจ้าไม่อยู่ในเกมเกินสิบนาทีจะได้ค่าแรงตามขั้นฝีมือ นับให้สูงสุดสิบสองชั่วโมงต่อครั้ง กลับมาแล้วไปรับค่าแรงที่สำนักจัดหางาน'].concat(HOW);
 const GL=()=>(ok()?LF:LT).map(t=>({t}));
 const gOpen=()=>{try{open('คู่มือ '+TT,GL().concat([{t:'กลับคู่มือเกม',back:1}]),{rj:'guide',ent:x=>{if(x&&x.back)return A.guide();say(x?x.t:'',1)}})}catch(e){er('คู่มือ',e)}};
 const gPut=()=>{let f=0;try{if(GUIDE.r200!==GL){GUIDE.r200=GL;f++}}catch(e){}try{const G=window.__GOPEN=window.__GOPEN||{};if(G.r200!==gOpen){G.r200=gOpen;f++}if(G.r201!==gOpen){G.r201=gOpen;f++}if(G.r202!==gOpen){G.r202=gOpen;f++}}catch(e){}try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===TT)){G.unshift([TT,(ok()?LF:LT).slice()]);f++}}catch(e){}return f};
 gPut();setTimeout(gPut,4000);
 const NB=['หมู่บ้านลำธารใสมีแท่นค่ายกลข้ามโลกโบราณปรากฏขึ้น อยู่ทางตะวันออกเฉียงใต้ของลานเกิด กด Mแล้วเลือกแท่นค่ายกลข้ามโลกโบราณเพื่อเดินไป','ค่ายกลยังหลับใหล ยังใช้เดินทางไม่ได้ กด Enter ที่แท่นฟังเรื่องราวได้','ปุ่มใหม่ ขีดกลาง เปิดสมุดอาชีพ ตอนนี้ยังว่างจนกว่าค่ายกลจะตื่น ในเมนูโทรศัพท์อยู่หมวดตัวละคร กระเป๋า และฝึกตน','ระบบเดิมทั้งหมดเหมือนเดิม'];
 try{if(!NEWS.some(n=>n&&n.gd==='r200'))NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-12-05',c:[C_MAP,C_SYS],gd:'r200',h:'แท่นค่ายกลข้ามโลกโบราณปรากฏที่หมู่บ้านลำธารใส รอบ 200',b:NB.slice()})}catch(e){er('ข่าว',e)}
 const NB2=['ค่ายกลข้ามโลกโบราณในหมู่บ้านลำธารใสตื่นแล้ว ทุกคนเดินทางไป'+CN+' '+PN+' โลกของคนธรรมดาได้ กด Mเลือกแท่นค่ายกลข้ามโลกโบราณ เดินไปแล้วกด Enter','ผู้เล่นใหม่เลือกได้ตอนเริ่มว่าจะเริ่มที่โลกคนธรรมดาหรือโลกผู้ฝึกตน เลือกแล้วไปอีกโลกได้ทุกเมื่อทางค่ายกล','บนดาวนี้ไม่มีการต่อสู้ ทั้งดาวปลอดภัย เหาะไม่ได้ ใช้วิชาไม่ได้ หากินด้วยอาชีพ ใช้เงิน'+CUR+' ซึ่งแยกจากเงินของโลกผู้ฝึกตน เริ่มที่ศาลาทะเบียนราษฎร์ รับทุนตั้งตัว 300 '+CUR,'อาชีพ 19 อย่าง ชงชาขายในโรงน้ำชา เก็บใบชา ตัดไผ่ ตักน้ำ ตกปลา ขุดดินเหนียว เก็บลูกท้อ ทำอาหาร ปั้นถ้วยชา สานไผ่ กุลีท่าเรือ คนส่งของ ปลูกดอกโบตั๋น เลี้ยงไหม เก็บสมุนไพร จัดดอกไม้ ทอผ้าตัดเย็บ ปรุงยา และค้าขาย','เปิดกิจการของตัวเองได้ที่สมาคมการค้าในตลาด วางของที่หาได้หรือทำขึ้น ตั้งราคาเอง ผู้เล่นคนอื่นมาซื้อได้ที่ลานกิจการชาวเมือง แม้เจ้าไม่ได้อยู่ในเกม','ของกินเพิ่มแรงกาย ร้านยามีบริการอาบน้ำสมุนไพร ชุดผ้าไหมและช่อดอกไม้ช่วยให้แผงชาได้ทิปมากขึ้น และมีสมุดสะสมของทุกชนิด','ปุ่มขีดกลาง เปิดสมุดอาชีพ ดูเงิน แรงกาย ขั้นฝีมือ กิจการ สมุดสะสม และกินของในตะกร้า ในเมนูโทรศัพท์อยู่หมวดตัวละคร กระเป๋า และฝึกตน คู่มือละเอียดอยู่ในปุ่ม U','เกมมีตัวตรวจและตัวซ่อมเบื้องหลังเพิ่มอีกชุดใหญ่ คอยตรวจข้อมูลทั้งเกมตลอดเวลา ระบบเดิมของโลกผู้ฝึกตนเหมือนเดิมทุกอย่าง'];
 try{if(!NEWS.some(n=>n&&n.gd==='r201'))NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-12-05',c:[C_MAP,C_SYS],gd:'r201',h:'ดาวเหรินเจียนเปิดแล้ว โลกของคนธรรมดา อาชีพ 19 อย่าง และกิจการของผู้เล่น รอบ 201',b:NB2.slice()})}catch(e){er('ข่าว 201',e)}
 const NB3=[CN+'มีชีวิตชีวาขึ้น ชาวเมืองแปดคนมีเงิน มีงาน และมีฐานะของตัวเอง คนขยันรวยขึ้น คนขี้เกียจอดมื้อกินมื้อ กด Mเลือกชื่อแล้วเดินไปคุยได้','ทักทายและให้ของขวัญชาวเมืองเพื่อสะสมมิตรภาพ ถึงระดับใหม่จะได้ของตอบแทนและได้ฟังเรื่องราวของแต่ละคน','ใครมีกิจการ ชาวเมืองจะแวะมาซื้อของที่แผงระหว่างที่เจ้าอยู่ในเกม ตั้งราคาให้เขาจ่ายไหว ของจะขายออก','เปิดสำนักจัดหางานทางใต้ของลานค่ายกล ฝากตัวเป็นลูกมือ ได้ค่าแรงช่วงที่ไม่อยู่ในเกม สูงสุดสิบสองชั่วโมงต่อครั้ง','โรงน้ำชา ขยายแผงรับลูกค้าได้ถึง 7 คน มีลูกค้าประจำที่ให้ทิปเพิ่ม และมีเหตุการณ์ในร้านระหว่างเปิดแผง','สมุดอาชีพ ปุ่มขีดกลาง เพิ่มหัวข้อชาวเมืองและงานฝากตัว คู่มือละเอียดอยู่ในปุ่ม U ระบบเดิมของโลกผู้ฝึกตนเหมือนเดิม'];
 try{if(!NEWS.some(n=>n&&n.gd==='r202'))NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-12-05',c:[C_MAP,C_SYS],gd:'r202',h:CN+'มีชีวิต ชาวเมือง มิตรภาพ สำนักจัดหางาน และโรงน้ำชาชุดขยาย รอบ 202',b:NB3.slice()})}catch(e){er('ข่าว 202',e)}

 /* ---------- ตัวตรวจ ตัวซ่อม ตัวตรวจตอนเริ่ม ---------- */
 const BAD=/undefined|NaN|\[object|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|กฎฐานข้อมูล/;
 let outT=0,tfLate=0;
 const chk=()=>{const o=[];try{
   const zc=Z.find(z=>z.id===ZC),zt=Z.find(z=>z.id===ZT);if(!zc||!zt)o.push('ดาวเหรินเจียน: เขตหาย');else{if(zc.r[2]-zc.r[0]<400||zc.r[3]-zc.r[1]<400||zc.r[0]<0||zc.r[1]<0)o.push('ดาวเหรินเจียน: ขนาดหรือพิกัดเมืองผิด');if(!zc.rj||!zt.rj||!zc.safe||!zt.safe)o.push('ดาวเหรินเจียน: ป้ายเขตปลอดภัยหาย')}
   const miss=PT.filter(w=>!W.includes(w)).length;if(miss)o.push('ดาวเหรินเจียน: จุดในโลกหาย '+miss+' จุด');
   PT.forEach(w=>{const z=zoneAt(w.x,w.y);if(!z||z.id!==w.z)o.push('ดาวเหรินเจียน: จุดอยู่นอกเขต '+w.n);if(w.npc&&w.npc!=='exch'&&typeof NPC7[w.npc]!=='function')o.push('ดาวเหรินเจียน: จุดไม่มีบทพูด '+w.n)});
   try{const AU=window.__AUDIO;if(AU&&AU.ZBED&&AU.SCN&&(!AU.ZBED[ZC]||!AU.SCN[ZC]))o.push('ดาวเหรินเจียน: เมืองไม่มีลูปสำรองหรือเสียงชีวิต')}catch(e){}
   if(KEYS['Minus']!=='rj200')o.push('ดาวเหรินเจียน: ปุ่มขีดกลางหลุด');if(!MAIN.some(m=>m[1]==='Minus'))o.push('ดาวเหรินเจียน: เมนูโทรศัพท์ไม่มีสมุดอาชีพ');try{const P=$('pad');if(P&&!P.querySelector('[data-code="Minus"]'))o.push('ดาวเหรินเจียน: แผงปุ่มสัมผัสไม่มีปุ่มสมุดอาชีพ')}catch(e){}
   if(typeof A.rj200!=='function')o.push('ดาวเหรินเจียน: ไม่มีคำสั่งสมุดอาชีพ');
   const bad=audit(false);if(bad)o.push('ดาวเหรินเจียน: ค่าในเซฟผิด '+bad+' ค่า');
   {const o9=S.rj200;if(!bad&&o9&&typeof o9==='object'&&!Array.isArray(o9)&&!window.__HALTED&&Date.now()-o9.tfT>TFTICK*6){if(!tfLate)tfLate=Date.now();else if(Date.now()-tfLate>8000)o.push('ชาวเมือง: ตัวเดินเวลาชีวิตค้าง')}else tfLate=0}/* รอบ 202: รอให้เห็นสองรอบติดกันก่อนฟ้อง (แท็บที่เพิ่งกลับมาจากพักจอ ตัวเดินเวลาตามทันเองในสองวินาที) */
   const here=at();if(here&&S.fl)o.push('ดาวเหรินเจียน: อยู่บนฟ้าทั้งที่ดาวนี้เหาะไม่ได้');
   if(here&&!ok()){if(!outT)outT=Date.now();else if(Date.now()-outT>12000)o.push('ดาวเหรินเจียน: ผู้ที่ยังไม่ได้รับอนุญาตค้างอยู่บนดาว')}else outT=0;
   if(SES){if(SES.cust.length>sesCap())o.push('แผงชา: ลูกค้าเกินที่นั่ง');SES.cust.forEach(c=>{if(!REC[c.rec]||!['wait','ord','brew','ready'].includes(c.st)||!Number.isFinite(c.w))o.push('แผงชา: ข้อมูลลูกค้าเสีย')});if(!Number.isFinite(SES.act)||!Number.isFinite(SES.inc))o.push('แผงชา: ตัวเลขรอบเสีย');const z=zNow();if(!z||z.id!==ZT){if(!SES.outT)SES.outT=Date.now();else if(Date.now()-SES.outT>4000)o.push('แผงชา: แผงยังเปิดทั้งที่เจ้าของไม่อยู่ในโรงน้ำชา')}else SES.outT=0}
   else if(sesMenu())o.push('แผงชา: เมนูหน้าแผงค้างทั้งที่แผงปิดแล้ว');
   if(FI&&(!Number.isFinite(FI.bite)||Date.now()-FI.bite>60000))o.push('ตกปลา: เบ็ดค้าง');
   try{const AU=window.__AUDIO;if(AU&&Array.isArray(AU.ACTREG)&&AU.PLA)Object.keys(SND).forEach(k=>{const c=CODE[k];if(!AU.ACTREG.includes(c)||!AU.PLA[c])o.push('ดาวเหรินเจียน: รหัสเสียงให้คนรอบตัวหาย '+c)})}catch(e){}
   if(typeof window.__GOPEN!=='object'||window.__GOPEN.r200!==gOpen)o.push('ดาวเหรินเจียน: ไม่มีคู่มือละเอียด');if(!NEWS.some(n=>n&&n.gd==='r200'))o.push('ดาวเหรินเจียน: ไม่มีข่าวในบันทึกการอัพเดท');
   if(Q.err>20)o.push('ดาวเหรินเจียน: ผิดพลาดสะสม '+Q.err+' ครั้ง ล่าสุด '+Q.last)}catch(e){o.push('รอบ 200 ตัวตรวจพัง '+e.message)}return o};
 CHK.push(chk);Q.chk=chk;
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{
   if(bind()){Q.fix++;fx.push(['r200a','ผูกปุ่มสมุดอาชีพคืน']);try{renderMob()}catch(e){}}
   if(audit(false)){audit(true);Q.fix++;fx.push(['r200b','ซ่อมค่าของดาวเหรินเจียนในเซฟ'])}
   const g=gateTick();if(g===1){Q.fix++;fx.push(['r200c','ส่งผู้ที่ยังไม่ได้รับอนุญาตกลับหมู่บ้าน'])}else if(g===2){Q.fix++;fx.push(['r200d','พาลงพื้นบนดาวเหรินเจียน'])}
   if(SES){/* รอบ 201: เดินออกจากโรงน้ำชาเป็นเรื่องปกติ ตัวเดินเวลาของแผง (ทุกครึ่งวินาที) ปิดแผงและบอกเหตุผลให้ผู้เล่นเอง ตัวซ่อมปิดแทนเฉพาะเมื่อตัวเดินเวลาเงียบไปเกิน 2.5 วินาที เดิมตัวซ่อมปิดทันที ถ้าจังหวะมาก่อนตัวเดินเวลา ผู้เล่นได้ยินคำบอกสั้นกว่าปกติและถูกนับเป็นการซ่อมทั้งที่ไม่มีอะไรเสีย */const z=zNow(),out=(!z||z.id!==ZT)&&!(Date.now()-SES.last<2500);let bad=out||SES.cust.length>sesCap()||!Number.isFinite(SES.act)||SES.cust.some(c=>!REC[c.rec]||!Number.isFinite(c.w));if(bad){SES.cust=SES.cust.filter(c=>REC[c.rec]&&Number.isFinite(c.w)).slice(0,sesCap());if(!Number.isFinite(SES.act))SES.act=DUR;if(out)sesEnd('แผงปิดเอง');Q.fix++;fx.push(['r200e','เก็บกวาดแผงชาที่ค้าง'])}}
   else if(sesMenu()){shut();Q.fix++;fx.push(['r200f','ปิดเมนูหน้าแผงที่ค้าง'])}
   if(FI&&(!Number.isFinite(FI.bite)||Date.now()-FI.bite>60000)){FI=null;Q.fix++;fx.push(['r200g','เก็บเบ็ดที่ค้าง'])}
   if(gPut()){Q.fix++;fx.push(['r200h','ใส่คู่มือดาวเหรินเจียนคืน'])}
   if(sndPut()){Q.fix++;fx.push(['r200i','ใส่เสียงของเมืองหลินเจียงคืน'])}
   {const o9=S.rj200;if(tfLate&&Date.now()-tfLate>8000&&o9&&typeof o9==='object'&&!Array.isArray(o9)&&!audit(false)){tfTick(o9,Date.now());tfLate=0;Q.fix++;fx.push(['r202a','เดินเวลาชีวิตชาวเมืองที่ค้าง'])}}
   try{const AU=window.__AUDIO;if(AU&&Array.isArray(AU.ACTREG)&&AU.PLA)Object.keys(SND).forEach(k=>{const c=CODE[k];if(c==='coin')return;if(!AU.ACTREG.includes(c)){AU.ACTREG.push(c);Q.fix++}if(!AU.PLA[c]){AU.PLA[c]=SND[k].map(e=>[e[0],e[1],e[2]]);Q.fix++}})}catch(e){}
  }catch(e){er('ตัวซ่อม',e)}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{
   Object.keys(REC).forEach(k=>{const r=REC[k];if(!Array.isArray(r.s)||r.s[0]!==1||new Set(r.s).size!==r.s.length||r.s.some(s=>!STEP[s]))is.push('แผงชา: ขั้นตอนของสูตร '+k+' ผิด');const cost=Object.keys(Object.assign({water:1,coal:1},r.use)).reduce((a,q)=>a+(PACK[q]?PACK[q][1]/PACK[q][0]*(r.use[q]||1):1e9),0);if(!(r.p>cost*1.2))is.push('แผงชา: ราคาขายของสูตร '+k+' ไม่คุ้มทุน');Object.keys(r.use).forEach(q=>{if(!SN[q]||!PACK[q])is.push('แผงชา: สูตร '+k+' ใช้ของที่ไม่มี '+q)});if(BAD.test(r.n))is.push('แผงชา: ชื่อสูตรเสีย '+k)});
   ['lj','jh'].forEach(k=>{if(!REC[k]||REC[k].c!==0||REC[k].rk!==1)is.push('แผงชา: สูตรเริ่มต้นผิด '+k)});
   STK.forEach(k=>{if(!SN[k]||!PACK[k]||!(PACK[k][0]>0)||!(PACK[k][1]>0))is.push('แผงชา: ของ '+k+' ไม่มีชื่อหรือราคา')});
   try{const AU=window.__AUDIO;if(AU&&typeof AU.rs==='function')Object.keys(SND).forEach(k=>SND[k].forEach(e=>{if(!sFiles(e[0]).length)is.push('ดาวเหรินเจียน: หมวดเสียง '+e[0]+' ไม่มีไฟล์')}))}catch(e){}
   Object.keys(CODE).forEach(k=>{if(!/^[a-z0-9]{1,10}$/.test(CODE[k]))is.push('ดาวเหรินเจียน: รหัสเสียง '+CODE[k]+' รูปแบบผิด')});if(new Set(Object.values(CODE)).size!==Object.keys(CODE).length)is.push('ดาวเหรินเจียน: รหัสเสียงซ้ำกัน');
   [VG,[VG[0],VG[1]+1],ARR,[DR[0],DR[1]+1],[CX,TY0+TH2-1]].forEach(p=>{const z=zoneAt(p[0],p[1]);if(!z)is.push('ดาวเหรินเจียน: จุดยืนอยู่นอกแผนที่ '+p.join(','));else if(typeof solidAt==='function'&&solidAt(p[0],p[1]))is.push('ดาวเหรินเจียน: จุดยืนอยู่ในตัวอาคาร '+p.join(','))});
   PT.forEach(w=>{if(w.z===ZC&&typeof solidAt==='function'&&solidAt(w.x,w.y)&&!w.go)is.push('ดาวเหรินเจียน: จุดอยู่ในตัวอาคาร '+w.n);if(typeof w.n!=='string'||!w.n||BAD.test(w.n))is.push('ดาวเหรินเจียน: ชื่อจุดเสีย');PT.forEach(v=>{if(v!==w&&v.z===w.z&&v.npc&&w.npc&&Math.hypot(v.x-w.x,v.y-w.y)<3.2)is.push('ดาวเหรินเจียน: จุดชิดกันเกินไป '+w.n)})});
   {const w=PT[0];if(w)W.forEach(v=>{if(v!==w&&v.z==='v'&&v.npc&&Math.hypot(v.x-w.x,v.y-w.y)<3.2)is.push('ดาวเหรินเจียน: แท่นค่ายกลชิดจุดอื่นในหมู่บ้าน '+v.n)})}
   [TT].concat(LT,LF,NB,NB2,NB3,HOW,HOWB,PER,[WHAT,LORE,WM,WC,LABI]).forEach(x=>{if(typeof x!=='string'||!x||BAD.test(x))is.push('ดาวเหรินเจียน: ข้อความเสีย '+String(x).slice(0,40))});
   PER.forEach((p,i)=>LINE.forEach(f=>{const t=f(REC.lj.n);if(typeof t!=='string'||BAD.test(t))is.push('แผงชา: คำพูดลูกค้าเสีย')}));
   try{const M=window.__SFXX189&&window.__SFXX189.man;if(M&&M.beds&&(!M.beds[ZC]||!M.beds[ZT]))is.push('ดาวเหรินเจียน: รายการเสียงไม่มีลูปบรรยากาศของเขตใหม่');if(M&&Array.isArray(M.packs)&&!M.packs.some(p=>p&&p.f==='sfx200a.bin'))is.push('ดาวเหรินเจียน: รายการเสียงไม่มีชุด sfx200a.bin')}catch(e){}
   if(Q.OPEN!==true)is.push('ดาวเหรินเจียน: ด่านปิดอยู่ (รอบ 201 ผู้บงการสั่งเปิดให้ทุกคน)');
   if(!canFly.toString().includes('__RJ200')||!safeAt9.toString().includes('.rj'))is.push('ดาวเหรินเจียน: ตัวกันเหาะ หรือเขตปลอดภัยทั้งดาว ไม่ได้อยู่ในฟังก์ชันต้นฉบับ');
   try{const DRS=window.__DR186;if(DRS&&DRS.PL&&(!DRS.PL[ZT]||DRS.PL[ZT].bad))is.push('ดาวเหรินเจียน: โรงน้ำชาไม่มีเสียงประตูประจำสถานที่ (เขตต้องประกาศก่อนตัวจัดเสียงประตู)')}catch(e){}
   Object.keys(MK).forEach(k=>{const m=MK[k];if(!GN[k]||!XN[m.x]||!SND[m.sn]||!(m.st>0))is.push('โรงทำของ: ข้อมูลของ '+k+' ผิด');const raw=Object.keys(m.use).reduce((a,q)=>a+(GN[q]?GN[q][2]*m.use[q]:1e9),0);if(!(GN[k]&&GN[k][2]>raw))is.push('โรงทำของ: ราคาขายของ '+k+' ไม่คุ้มวัตถุดิบ')});
   XK.forEach(k=>{if(!XN[k])is.push('ดาวเหรินเจียน: อาชีพ '+k+' ไม่มีชื่อ')});GK.forEach(k=>{if(!GN[k]||!(GN[k][2]>0))is.push('ดาวเหรินเจียน: ของ '+k+' ไม่มีชื่อหรือราคา')});Object.keys(WK).forEach(k=>{if(!GN[k]||!XN[k]||!SND[WK[k].sn])is.push('ดาวเหรินเจียน: งาน '+k+' ข้อมูลผิด')});
  }catch(e){is.push('รอบ 200 ตัวตรวจตอนเริ่มพัง '+e.message)}});
 /* ---------- รอบ 201: ทะเบียนตัวกัน ----------
    กฎย่อยทีละข้อ (GR) แต่ละข้อมีรหัส คำอธิบาย ตัวตรวจ และตัวซ่อม (เฉพาะข้อที่ซ่อมได้โดยไม่เสี่ยง) ตัวตรวจเบื้องหลังเรียกทุก 4 วินาที ตัวซ่อมเรียกทุก 3 วินาที กฎข้อมูลคงที่ (s) ตรวจตอนเริ่มและทุกราว 1 นาที
    ตัวกวาดข้อมูลทั้งเกม (SW) เดินตรวจตารางหลักของเกมทีละส่วน เทียบกับสภาพตอนเริ่มเกม รายงานเมื่อข้อมูลเสียระหว่างเล่น ไม่แก้ข้อมูลของระบบเดิมเอง
    ข้อทดสอบตัวเอง (selfT) ป้อนค่าเสียให้ฟังก์ชันหลักของดาวเหรินเจียนตอนเริ่มเกมและตอนกด Shift F8 ถ้าผลไม่ตรงจะฟ้อง */
 const GR=[];const rule=(id,w,ok,fix,s)=>{GR.push({id,w,ok,fix:fix||null,s:s?1:0})};
 const hasO=()=>{const o=S.rj200;return !!o&&typeof o==='object'&&!Array.isArray(o)};
 const strOk=t=>typeof t==='string'&&t.trim().length>0&&!BAD.test(t);
 /* เซฟ: หนึ่งค่า หนึ่งกฎ หนึ่งตัวซ่อม */
 FNUM.forEach(([k,d,mx])=>rule('sv_'+k,'ค่า '+k+' ในเซฟของดาวเหรินเจียน',()=>!hasO()||numOk(S.rj200[k],mx),()=>{S.rj200[k]=numFix(S.rj200[k],d,mx)}));
 FSUB.forEach(([k,L,mx])=>L.forEach(q=>rule('sv_'+k+'_'+q,'ค่า '+k+' '+q+' ในเซฟของดาวเหรินเจียน',()=>{if(!hasO())return true;const t=S.rj200[k];return !t||typeof t!=='object'||Array.isArray(t)||numOk(t[q],mx)},()=>{const t=S.rj200[k];if(t&&typeof t==='object')t[q]=numFix(t[q],0,mx)})));
 TIMEK.forEach(k=>rule('sv_'+k,'เวลา '+k+' ในเซฟของดาวเหรินเจียน',()=>!hasO()||(typeof S.rj200[k]==='number'&&Number.isFinite(S.rj200[k])&&S.rj200[k]<=Date.now()+60000),()=>{S.rj200[k]=Date.now()}));
 rule('sv_bathT','เวลาอาบน้ำในเซฟของดาวเหรินเจียน',()=>!hasO()||(typeof S.rj200.bathT==='number'&&Number.isFinite(S.rj200.bathT)&&S.rj200.bathT>=0&&S.rj200.bathT<=Date.now()+60000),()=>{S.rj200.bathT=0});
 PARTS.forEach(k=>rule('sv_'+k,'โครงสร้าง '+k+' ในเซฟของดาวเหรินเจียน',()=>!hasO()||partOk(S.rj200,k),()=>{audit(true)}));
 for(let i=0;i<MAXL;i++)rule('sv_lot'+i,'แผงของกิจการช่องที่ '+(i+1),()=>{if(!hasO())return true;const b=S.rj200.biz;return !b||typeof b!=='object'||!Array.isArray(b.lots)||!b.lots[i]||!BT[b.ty]||lotOk(b.ty,b.lots[i])},()=>{audit(true)});
 /* สถานะระหว่างเล่น */
 rule('rt_fly','อยู่บนฟ้าบนดาวที่เหาะไม่ได้',()=>!(at()&&S.fl),()=>{S.fl=false;try{flyFx(false)}catch(e){}});
 /* รายการที่ช้าที่สุดโดยไม่ผิดปกติ (เปลี่ยนราคาตอนเน็ตช้ามาก อ่านเซิร์ฟเวอร์ได้ครั้งละเกือบ 8 วินาที) ใช้ราว 82 วินาที จึงถือว่าค้างเมื่อเกิน 2 นาที ไม่ปลดล็อกรายการที่ยังทำงานอยู่ */
 rule('rt_busy','รายการกิจการค้างเกินสองนาที',()=>!(BZ.busy&&Date.now()-BZ.busyT>120000),()=>{BZ.busy=0});
 rule('rt_fish','เบ็ดตกปลาค้าง',()=>!(FI&&(!Number.isFinite(FI.bite)||Date.now()-FI.bite>60000)),()=>{FI=null});
 rule('rt_ses','เมนูหน้าแผงชาค้างทั้งที่แผงปิด',()=>!!SES||!sesMenu(),()=>{shut()});
 rule('rt_bzmenu','เมนูจัดการกิจการค้างทั้งที่ไม่มีกิจการ',()=>!((mine('bzo')||mine('bzs'))&&hasO()&&!S.rj200.biz),()=>{shut()});
 rule('rt_key','ปุ่มขีดกลางผูกกับสมุดอาชีพ',()=>KEYS['Minus']==='rj200',()=>{bind()});
 rule('rt_main','เมนูโทรศัพท์มีสมุดอาชีพ',()=>MAIN.some(m=>m[1]==='Minus'),()=>{bind();try{renderMob()}catch(e){}});
 rule('rt_pad','แผงปุ่มสัมผัสมีปุ่มสมุดอาชีพ',()=>{const P=$('pad');return !P||!!P.querySelector('[data-code="Minus"]')},()=>{bind()});
 rule('rt_cmd','คำสั่งสมุดอาชีพ',()=>A.rj200===book,()=>{A.rj200=book});
 rule('rt_guide','คู่มือละเอียดของดาวเหรินเจียน',()=>!!window.__GOPEN&&window.__GOPEN.r200===gOpen&&window.__GOPEN.r201===gOpen&&window.__GOPEN.r202===gOpen&&GUIDE.r200===GL,()=>{gPut()});
 rule('rt_open','ดาวเหรินเจียนเปิดให้ทุกคน',()=>Q.OPEN===true&&ok()===true,()=>{Q.OPEN=true});
 rule('rt_perm','เซิร์ฟเวอร์ไม่รับการเขียนของกิจการ (กฎฐานข้อมูลบนเซิร์ฟเวอร์ไม่ตรงกับที่เกมใช้)',()=>!(BZ.permT>0&&Date.now()-BZ.permT<60000),null);
 rule('rt_pub','ป้ายกิจการขึ้นเซิร์ฟเวอร์ไม่สำเร็จหลายครั้งติดกัน',()=>BZ.pubFail<5,null);
 [ZC,ZT].forEach(id=>rule('rt_zone_'+id,'เขต '+id+' ของดาวเหรินเจียน',()=>{const z=Z.find(q=>q.id===id);return !!z&&z.rj===1&&z.safe===1&&z.b===0&&z.min===0&&Array.isArray(z.r)&&z.r.length===4&&z.r.every(v=>Number.isFinite(v)&&v>=0)},()=>{const z=Z.find(q=>q.id===id);if(z){z.rj=1;z.safe=1;z.b=0;z.min=0}}));
 PT.forEach((w,i)=>{rule('pt_w'+i,'จุด '+w.n+' อยู่ในโลก',()=>W.includes(w),()=>{W.push(w)});
  rule('pt_z'+i,'จุด '+w.n+' อยู่ในเขตของตัวเอง',()=>{const z=zoneAt(w.x,w.y);return !!z&&z.id===w.z},null);
  if(w.npc&&PTF[w.npc])rule('pt_f'+i,'บทพูดของจุด '+w.n,()=>NPC7[w.npc]===PTF[w.npc]&&typeof NPCDO[w.npc]==='string',()=>{NPC7[w.npc]=PTF[w.npc];if(typeof NPCDO[w.npc]!=='string')NPCDO[w.npc]=PTD[w.npc]});
  rule('pt_n'+i,'ชื่อจุด '+i,()=>strOk(w.n),null,1)});
 Object.keys(SND).forEach(k=>{const c=CODE[k];if(c==='coin')return;rule('snd_'+k,'รหัสเสียงให้คนรอบตัว '+c,()=>{const AU=window.__AUDIO;return !AU||!Array.isArray(AU.ACTREG)||!AU.PLA||(AU.ACTREG.includes(c)&&!!AU.PLA[c])},()=>{const AU=window.__AUDIO;if(!AU.ACTREG.includes(c))AU.ACTREG.push(c);if(!AU.PLA[c])AU.PLA[c]=SND[k].map(e=>[e[0],e[1],e[2]])});
  rule('snd_c_'+k,'รูปแบบรหัสเสียง '+k,()=>/^[a-z0-9]{1,10}$/.test(c)&&Object.keys(CODE).filter(q=>CODE[q]===c).length===1,null,1)});
 /* ข้อมูลคงที่ของดาวเหรินเจียน (ตรวจอย่างเดียว) */
 const FROZEN='leaf:a,wood:b,fish:c,water:d,clay:e,peach:f,grill:g,candy:h,cup:i,basket:j,bloom:k,cocoon:l,herb:m,bouquet:n,fbasket:o,cloth:p,robe:q,balm:r,bath:s';
 rule('d_kc','รหัสของบนป้ายกิจการห้ามเปลี่ยน (ผู้เล่นที่ใช้เกมรุ่นเก่าและยอดซื้อบนเซิร์ฟเวอร์อ้างรหัสนี้)',()=>Object.keys(KC).map(k=>k+':'+KC[k]).join(',')===FROZEN&&Object.keys(KCI).length===Object.keys(KC).length,null,1);
 GK.forEach(k=>{rule('d_g_'+k,'ของ '+k+' มีชื่อ ลักษณนาม และราคา',()=>Array.isArray(GN[k])&&strOk(GN[k][0])&&strOk(GN[k][1])&&Number.isInteger(GN[k][2])&&GN[k][2]>0,null,1);
  rule('d_gk_'+k,'ของ '+k+' มีรหัสบนป้ายกิจการ',()=>typeof KC[k]==='string'&&KC[k].length===1&&KCI[KC[k]]===k,null,1);
  rule('d_gs_'+k,'ของ '+k+' มีที่มา (งานเก็บเกี่ยว ตกปลา หรือโรงทำของ)',()=>!!WK[k]||!!MK[k]||k==='fish',null,1)});
 Object.keys(KC).forEach(k=>rule('d_p_'+k,'ช่วงราคาของ '+k,()=>pMin(k)>=1&&pMin(k)<=pDef(k)&&pDef(k)<=pMax(k)&&pMax(k)<=9999&&BTK.some(t=>BT[t].L.includes(k)),null,1));
 XK.forEach(k=>rule('d_x_'+k,'อาชีพ '+k+' มีชื่อ',()=>strOk(XN[k]),null,1));
 Object.keys(WK).forEach(k=>rule('d_w_'+k,'งานเก็บเกี่ยว '+k,()=>GK.includes(k)&&XK.includes(k)&&!!SND[WK[k].sn]&&WK[k].st>=1&&WK[k].st<=20&&WK[k].cd>=1000&&strOk(WK[k].ok)&&strOk(WK[k].sp)&&PT.some(w=>w.npc==='rj'+k||(k==='water'&&w.npc==='rjwell')),null,1));
 Object.keys(MK).forEach(k=>{const m=MK[k];rule('d_m_'+k,'ของทำมือ '+k,()=>GK.includes(k)&&XK.includes(m.x)&&!!SND[m.sn]&&m.st>=1&&m.st<=20&&Object.keys(m.use).length>=1&&Object.keys(m.use).every(q=>GK.includes(q)&&q!==k&&Number.isInteger(m.use[q])&&m.use[q]>=1),null,1);
  rule('d_mp_'+k,'ของทำมือ '+k+' ขายได้แพงกว่าวัตถุดิบ',()=>GN[k][2]>Object.keys(m.use).reduce((a,q)=>a+GN[q][2]*m.use[q],0),null,1)});
 STK.forEach(k=>rule('d_s_'+k,'ของในแผงชา '+k,()=>strOk(SN[k])&&Array.isArray(PACK[k])&&PACK[k][0]>0&&PACK[k][1]>0,null,1));
 Object.keys(REC).forEach(k=>{const r=REC[k];rule('d_r_'+k,'สูตรชา '+k,()=>strOk(r.n)&&Array.isArray(r.s)&&r.s[0]===1&&new Set(r.s).size===r.s.length&&r.s.every(s=>!!STEP[s])&&Object.keys(r.use).every(q=>!!SN[q]&&!!PACK[q])&&r.rk>=1&&r.rk<=7&&r.c>=0,null,1);
  rule('d_rp_'+k,'สูตรชา '+k+' ขายคุ้มทุน',()=>r.p>1.2*Object.keys(Object.assign({water:1,coal:1},r.use)).reduce((a,q)=>a+PACK[q][1]/PACK[q][0]*(r.use[q]||1),0),null,1)});
 Object.keys(STEP).forEach(s=>rule('d_st_'+s,'ขั้นตอนชงชา '+s,()=>strOk(STEP[s].n)&&!!SND[STEP[s].sn]&&(+s===1||strOk(STEP[s].ok)),null,1));
 EK.forEach(k=>rule('d_e_'+k,'ของกิน '+k+' (แรงกายที่ได้ต้องไม่เกินความอิ่ม กันกินวนจนแรงกายไม่มีวันหมด)',()=>GK.includes(k)&&!!SND[EAT[k].sn]&&EAT[k].st>=1&&EAT[k].st<=EAT[k].f&&EAT[k].f<=100&&strOk(EAT[k].v),null,1));
 BTK.forEach(t=>rule('d_b_'+t,'ประเภทกิจการ '+t,()=>/^[a-z]$/.test(t)&&strOk(BT[t].n)&&BT[t].L.length>=1&&BT[t].L.every(k=>!!KC[k])&&new Set(BT[t].L).size===BT[t].L.length,null,1));
 rule('d_svc','บริการอาบน้ำสมุนไพร',()=>{const s=SVC.bath;return strOk(s.n)&&strOk(s.u)&&s.base>=1&&s.gain>=1&&s.gain<=100&&s.cd>=60000&&s.st>=1&&Object.keys(s.use).every(q=>GK.includes(q)&&s.use[q]>=1)},null,1);
 NPCS.forEach((s9,i)=>rule('d_npc'+i,'ร้านของชาวเมืองร้านที่ '+(i+1),()=>s9.npc===1&&/^@[a-z]+$/.test(s9.u)&&!uOk(s9.u)&&strOk(s9.n)&&strOk(s9.o)&&!!BT[s9.ty]&&s9.lots.length>=1&&s9.lots.every(L=>BT[s9.ty].L.includes(L.k)&&L.inf===1&&L.rem===1&&Number.isInteger(L.p)&&L.p>itB(L.k)*2&&L.p<=pMax(L.k)),null,1));
 rule('d_len','ป้ายกิจการเต็ม 8 แผงยาวไม่เกิน 130 ตัวอักษร',()=>BTK.every(t=>enc({ty:t,lots:BT[t].L.slice(0,MAXL).map(k=>({k,lot:LOTMAX,put:9999,p:pMax(k)}))}).length<=130)&&('1;f;'+Array(MAXL).fill('s.zz.9999.9999').join(',')).length<=130,null,1);
 rule('d_src','ตัวกันเหาะและเขตปลอดภัยทั้งดาว อยู่ในฟังก์ชันต้นฉบับ',()=>canFly.toString().includes('__RJ200')&&safeAt9.toString().includes('.rj'),null,1);
 rule('d_news','ข่าวรอบ 200 และรอบ 201 อยู่ในบันทึกการอัพเดท',()=>NEWS.some(n=>n&&n.gd==='r200')&&NEWS.some(n=>n&&n.gd==='r201'),null,1);
 rule('d_door','ชื่อประตูเข้าและประตูออกโรงน้ำชาเป็นคู่กัน',()=>{const a=PT.find(w=>w.go&&w.z===ZC),b=PT.find(w=>w.go&&w.z===ZT);return !!a&&!!b&&a.n.includes('โรงน้ำชาสมาคม'+CN)&&b.n.includes('โรงน้ำชาสมาคม'+CN)},null,1);
 rule('d_sesm','เมนูที่นับเป็นเมนูหน้าแผงชามีแค่สามเมนู (ตัวซ่อมห้ามปิดเมนูเตรียมของและเมนูอื่น)',()=>['thprep','thinfo','yn','use','bzg','bzo','bzs','bzk','bzv','bzi','book','reg','shop','buy','craft','dock','post','gate','world','guide','tf','tfg','tfs','tfl','labor'].every(r=>{const m0=mode,n0=mn;try{mode='menu';mn={rj:r,items:[{t:'x'}],i:0};return !sesMenu()}finally{mode=m0;mn=n0}}),null,1);
 [TT,WHAT,LORE,WM,WC].concat(LT,LF,NB,NB2,HOW,HOWB,PER,NPCS.map(x=>x.n),NPCS.map(x=>x.o)).forEach((x,i)=>rule('d_t'+i,'ข้อความที่ผู้เล่นได้ยิน ข้อที่ '+(i+1),()=>strOk(x),null,1));
 /* รอบ 202: กฎของชาวเมือง สำนักจัดหางาน และโรงน้ำชาชุดขยาย */
 rule('sv_seenT','เวลาที่อยู่ในเกมล่าสุดในเซฟของดาวเหรินเจียน',()=>!hasO()||seenOk(S.rj200.seenT),()=>{S.rj200.seenT=Date.now()});
 TFL.forEach(d=>TFF.forEach(([k,mx])=>rule('tf_'+d.id+'_'+k,'ค่า '+k+' ของชาวเมือง '+tfName(d),()=>{if(!hasO())return true;const T9=S.rj200.tf,t=T9&&typeof T9==='object'&&!Array.isArray(T9)?T9[d.id]:null;return !t||typeof t!=='object'||Array.isArray(t)||(numOk(t[k],mx)&&(k!=='sk'||t[k]>=1))},()=>{const t=S.rj200.tf[d.id];t[k]=numFix(t[k],tfNew(d)[k],mx);if(k==='sk'&&t[k]<1)t[k]=1})));
 rule('rt_cap','จำนวนที่นั่งของแผงชาที่เปิดอยู่',()=>!SES||(Number.isInteger(SES.cap)&&SES.cap>=MAXC&&SES.cap<=MAXC+UPG.length),()=>{SES.cap=capOf(hasO()?S.rj200:null)});
 rule('rt_ev','เหตุการณ์ในร้านของแผงชาที่เปิดอยู่',()=>!SES||evOk(SES.ev),()=>{SES.ev={k:'',at:1e12,until:0,end:1}});
 rule('rt_tfq','ชาวเมืองที่กำลังเดินมาซื้อของค้างเกินสามนาที',()=>!TFS.q||(typeof TFS.q==='object'&&Number.isFinite(TFS.q.t)&&Date.now()-TFS.q.t<180000),()=>{TFS.q=null});
 rule('rt_tfmenu','เมนูคุยกับชาวเมืองหรือสำนักจัดหางานค้างทั้งที่ไม่ได้อยู่บนดาว',()=>!(mode==='menu'&&!!mn&&['tf','tfg','tfs','labor'].includes(mn.rj)&&!at()),()=>{shut()});
 rule('rt_tfshop','ชาวเมืองซื้อของจากกิจการของผู้เล่นได้',()=>TFS.shop===1||TFS.shop===0,()=>{TFS.shop=1});
 rule('d_tfu','รหัสและชื่อของชาวเมืองไม่ซ้ำกัน',()=>TFL.length>=1&&TFL.length<=30&&new Set(TFL.map(d=>d.id)).size===TFL.length&&new Set(TFL.map(tfName)).size===TFL.length,null,1);
 TFL.forEach(d=>{const i=d.id;
  rule('d_tf_'+i+'_n','ชื่อและงานของชาวเมือง '+i,()=>/^[a-z]{2,6}$/.test(i)&&strOk(d.n)&&d.n.split(' ').length>=2&&strOk(d.role)&&strOk(d.at),null,1);
  rule('d_tf_'+i+'_pos','จุดยืนของชาวเมือง '+i,()=>Number.isInteger(d.x)&&Number.isInteger(d.y)&&d.x>=2&&d.x<=CW-2&&d.y>=2&&d.y<=CW-2&&PT.some(w=>w.npc==='rjt'+i&&w.x===X0+d.x&&w.y===Y0+d.y&&w.z===ZC),null,1);
  rule('d_tf_'+i+'_job','งานของชาวเมือง '+i,()=>GK.includes(d.job)&&(!!WK[d.job]||d.job==='fish')&&Number.isInteger(d.v)&&d.v>=1&&d.v<=9&&d.dil>0&&d.dil<=1,null,1);
  rule('d_tf_'+i+'_like','ของขวัญที่ชอบและของที่อยากซื้อของชาวเมือง '+i,()=>Array.isArray(d.like)&&d.like.length>=1&&d.like.every(k=>GK.includes(k))&&Array.isArray(d.want)&&d.want.length>=1&&d.want.every(k=>GK.includes(k)&&BTK.some(t=>BT[t].L.includes(k))),null,1);
  rule('d_tf_'+i+'_txt','คำพูดและเรื่องราวของชาวเมือง '+i,()=>Array.isArray(d.hi)&&d.hi.length===3&&d.hi.every(strOk)&&strOk(d.poor)&&strOk(d.ty)&&Array.isArray(d.story)&&d.story.length===4&&d.story.every(strOk),null,1);
  rule('d_tf_'+i+'_num','ค่าตั้งต้นของชาวเมือง '+i,()=>tfOk(tfNew(d))&&Number.isInteger(d.wcd)&&d.wcd>=20&&d.wcd<=9999,null,1)});
 rule('d_wl','ระดับฐานะของชาวเมือง',()=>WLN.length===4&&WLN.every(strOk)&&WLT.length===3&&WLT[0]>0&&WLT[0]<WLT[1]&&WLT[1]<WLT[2]&&[0,WLT[0]-1,WLT[0],WLT[1],WLT[2],1e9].map(wealth).join()==='0,0,1,2,3,3',null,1);
 rule('d_fl','ระดับมิตรภาพกับชาวเมือง',()=>FLV.length===5&&FLV[0]===0&&FLV.every((v,j)=>j===0||v>FLV[j-1])&&FLV[4]<=1000&&FLN.length===5&&FLN.every(strOk)&&FRW.length===5&&FRW.slice(1).every(v=>Number.isInteger(v)&&v>=1&&v<=99),null,1);
 Object.keys(KC).filter(k=>k!=='bath').forEach(k=>rule('d_mx_'+k,'ราคาที่ชาวเมืองยอมจ่ายสำหรับ '+k+' (ไม่ต่ำกว่าราคารับซื้อ ไม่เกินเพดาน และต่ำกว่าร้านของชาวเมือง)',()=>{const a=[0,1,2,3].map(w=>maxP(k,w));return a[0]>=pMin(k)&&a[0]<=a[1]&&a[1]<=a[2]&&a[2]<=a[3]&&a[3]<=pMax(k)&&NPCS.every(s9=>s9.lots.every(L=>L.k!==k||a[3]<L.p))},null,1));
 rule('d_food','ของกินที่ชาวเมืองซื้อจากกิจการของผู้เล่น',()=>FOODK.length>=1&&FOODK.every(k=>!!EAT[k]&&BT.f.L.includes(k)),null,1);
 rule('d_tfc','ค่าคงที่ของรอบชีวิตชาวเมือง',()=>TFTICK===30000&&TFCATCH===HMAX/TFTICK&&TFMAX>=WLT[2]&&TFF.length===10&&new Set(TFF.map(e=>e[0])).size===TFF.length,null,1);
 rule('d_upg','ตารางขยายแผงชา',()=>MAXC===4&&UPG.length===3&&UPG.every((u,j)=>Number.isInteger(u[0])&&u[0]>0&&Number.isInteger(u[1])&&u[1]>=1&&u[1]<=100&&(j===0||(u[0]>UPG[j-1][0]&&u[1]>UPG[j-1][1]))),null,1);
 EVK.forEach(k=>rule('d_ev_'+k,'เหตุการณ์ในร้าน '+k,()=>strOk(EV[k].say)&&strOk(EV[k].end)&&EV[k].dur>=30000&&EV[k].dur<=120000&&!!SND[EV[k].sn],null,1));
 rule('d_fav','ลูกค้าประจำและชาที่ชอบ',()=>FAV.length===PER.length&&PVK.length===PER.length&&FAV.every(k=>!!REC[k])&&PVK.every((k,j)=>k==='p'+j)&&REGN>=2&&REGN<=50,null,1);
 rule('d_hk','งานฝากตัวที่สำนักจัดหางาน',()=>HK.length>=1&&HK.every(k=>XK.includes(k))&&!HK.includes('trade')&&HMAX===432e5&&HMIN>=3e5&&HMIN<HMAX&&hRate(2)>0&&hRate(7)>hRate(2)&&hirePay(HMAX*9,7)===12*hRate(7)&&hirePay(HMAX*9,7)<=1000&&hirePay(HMAX,1)===0&&strOk(LABI),null,1);
 rule('d_news2','ข่าวรอบ 202 อยู่ในบันทึกการอัพเดท',()=>NEWS.some(n=>n&&n.gd==='r202'),null,1);
 NB3.forEach((x,j)=>rule('d_u'+j,'ข้อความข่าวรอบ 202 ข้อที่ '+(j+1),()=>strOk(x),null,1));
 const grRun=(fixIt,all)=>{try{if(hasO())mig(S.rj200)}catch(e){}/* รอบ 202: เซฟรุ่นก่อนที่ยังไม่มีช่องใหม่ ต้องได้ค่าเริ่มต้นก่อนถูกตรวจรายค่า (ไม่นับเป็นค่าเสีย) */const bad=[];for(const r of GR){if(r.s&&!all)continue;let good=false;try{good=!!r.ok()}catch(e){good=false}if(good)continue;if(fixIt){if(!r.fix)continue;try{r.fix();Q.fix++;bad.push(r)}catch(e){er('ตัวซ่อม '+r.id,e)}}else bad.push(r)}return bad};
 /* ตัวกวาดข้อมูลทั้งเกม: จำสภาพตอนเริ่ม แล้วเดินตรวจทีละ 500 รายการต่อรอบ */
 const nameOk2=n=>typeof n==='string'&&n.trim().length>0&&!/undefined|NaN|\[object/.test(n);
 const numsOk=o=>{for(const k in o){const v=o[k];if(typeof v==='number'&&!Number.isFinite(v))return false}return true};
 const SW={cats:[],ci:0,i:0,base:{},bad:{},n:0,pass:0,per:0,ready:0};
 const swInit=()=>{try{const Z0=Z.slice(),ZI={};Z0.forEach(z=>{ZI[z.id]=z});const IK=Object.keys(I),SKK=Object.keys(SK),MDK=Object.keys(MD),KK=Object.keys(KEYS),N0=NEWS.slice(),M0=MAIN.slice(),R0=R.slice();
   const DYN=/^(sh|shplan|shr|shdoor|shst|rmd|ai|hm|pw)/;const W0=W.filter(w=>w&&!Object.keys(w).some(k=>DYN.test(k)));
   SW.cats=[
    {n:'เขต',c:3,len:Z0.length,id:i=>Z0[i].id,ok:i=>{const z=Z0[i];return typeof z.id==='string'&&z.id.length>0&&z.id.length<=40&&nameOk2(z.n)&&Array.isArray(z.r)&&z.r.length===4&&z.r.every(v=>Number.isFinite(v)&&v>=0)&&z.r[2]>z.r[0]&&z.r[3]>z.r[1]&&Z.includes(z)}},
    {n:'ไอเทม',c:2,len:IK.length,id:i=>IK[i],ok:i=>{const x=I[IK[i]];return !!x&&nameOk2(x.n)&&numsOk(x)}},
    {n:'วิชา',c:2,len:SKK.length,id:i=>SKK[i],ok:i=>{const x=SK[SKK[i]];return !!x&&nameOk2(x.n)&&numsOk(x)}},
    {n:'อสูร',c:2,len:MDK.length,id:i=>MDK[i],ok:i=>{const x=MD[MDK[i]];return !!x&&nameOk2(x.n)&&numsOk(x)}},
    {n:'จุดในโลก',c:3,len:W0.length,id:i=>String(W0[i].n).slice(0,30),ok:i=>{const w=W0[i],z=ZI[w.z];return Number.isFinite(w.x)&&Number.isFinite(w.y)&&w.x>=0&&w.y>=0&&nameOk2(w.n)&&!!z&&w.x>=z.r[0]&&w.x<=z.r[2]&&w.y>=z.r[1]&&w.y<=z.r[3]}},
    {n:'ปุ่มลัด',c:1,len:KK.length,id:i=>KK[i],ok:i=>typeof A[KEYS[KK[i]]]==='function'},
    {n:'ตารางขั้นพลัง',c:1,len:R0.length,id:i=>'ขั้น '+i,ok:i=>R[i]===R0[i]&&Array.isArray(R0[i])&&R0[i].length>=4&&R0[i].every(v=>Number.isFinite(v)&&v>=0)},
    {n:'ข่าว',c:2,len:N0.length,id:i=>'ข่าว '+N0[i].id,ok:i=>{const x=N0[i];return !!x&&Number.isFinite(x.id)&&typeof x.h==='string'&&x.h.length>0&&NEWS.includes(x)}},
    {n:'เมนูโทรศัพท์',c:1,len:M0.length,id:i=>String(M0[i]&&M0[i][1]),ok:i=>{const m=M0[i];return Array.isArray(m)&&typeof m[0]==='string'&&m[0].length>0&&typeof m[1]==='string'&&m[1].length>0}}];
   SW.n=0;SW.per=0;SW.cats.forEach(c=>{SW.n+=c.len*c.c;SW.per+=c.len;c.b=new Set();for(let i=0;i<c.len;i++){let g=false;try{g=!!c.ok(i)}catch(e){}if(!g)c.b.add(i)}SW.base[c.n]=c.b.size});
   SW.ready=1}catch(e){er('ตัวกวาดข้อมูล',e)}};
 const swStep=n=>{if(!SW.ready)return;for(let k=0;k<n;k++){const c=SW.cats[SW.ci];if(!c){SW.ci=0;SW.i=0;return}if(SW.i>=c.len){SW.ci++;SW.i=0;if(SW.ci>=SW.cats.length){SW.ci=0;SW.pass++}continue}const i=SW.i++;if(c.b.has(i))continue;let g=false;try{g=!!c.ok(i)}catch(e){}
   if(!g){let id='';try{id=String(c.id(i))}catch(e){}const key=c.n+' '+id;if(!SW.bad[key]){SW.bad[key]=Date.now();try{bugLog('รอบ 201','ข้อมูลเกมเสียระหว่างเล่น: '+key)}catch(e){}}}}};
 /* ข้อทดสอบตัวเอง: ไม่แตะเซฟจริง ใช้ก้อนข้อมูลจำลอง */
 const selfT=()=>{const F=[];let n=0;const T=(c,w)=>{n++;if(!c)F.push(w)};try{
   const BADV=[NaN,-1,1.5,1e99,'x',null,undefined,[],{},true,Infinity,-Infinity];
   const clean=()=>{const c=DEF();return auditO(c,false)===0?c:null};T(!!clean(),'ค่าเริ่มต้นของเซฟไม่ผ่านตัวตรวจ');
   FNUM.forEach(([k,d,mx])=>BADV.forEach((v,j)=>{const c=DEF();c[k]=v;const f=auditO(c,false);auditO(c,true);T(f>=1&&numOk(c[k],mx)&&auditO(c,false)===0,'ตัวซ่อมค่า '+k+' กับค่าเสียแบบที่ '+j)}));
   FSUB.forEach(([k,L,mx])=>{L.forEach(q=>BADV.forEach((v,j)=>{const c=DEF();c[k][q]=v;const f=auditO(c,false);auditO(c,true);T(f>=1&&numOk(c[k][q],mx)&&auditO(c,false)===0,'ตัวซ่อมค่า '+k+' '+q+' กับค่าเสียแบบที่ '+j)}));
    [null,5,'x',[1,2],undefined].forEach((v,j)=>{const c=DEF();c[k]=v;auditO(c,true);T(auditO(c,false)===0&&L.every(q=>c[k][q]===0),'ตัวซ่อมก้อน '+k+' แบบที่ '+j)})});
   [['stT',[NaN,'x',null,Date.now()+9e9]],['fullT',[NaN,'x',null,Date.now()+9e9]],['bathT',[NaN,'x',null,-5,Date.now()+9e9]]].forEach(([k,L])=>L.forEach((v,j)=>{const c=DEF();c[k]=v;const f=auditO(c,false);auditO(c,true);T(f>=1&&auditO(c,false)===0,'ตัวซ่อมเวลา '+k+' แบบที่ '+j)}));
   const lot=(k,x)=>Object.assign({k,lot:1,put:5,p:pDef(k),seen:0,sold:0},x||{}),biz=(ty,lots)=>({n:'ร้านทดสอบ',ty,lots,inc:0,cnt:0});
   const ST=[['rec','bad'],['rec',[1,2]],['rec',['zz']],['rec',['lj','lj','jh']],['rec',null],['job',{k:'zz'}],['job',5],['job',{k:'mail',to:9,pay:1e9}],['job',{k:'port',pay:-1}],['seen',[]],['seen',{zz:1}],['seen',{leaf:2}],['seen',5],['seen',null],['lotn',{leaf:-1}],['lotn',{zz:3}],['lotn',5],['lotn',{grill:1.5}],['lotn',null],
    ['biz',5],['biz','x'],['biz',[]],['biz',{n:'x',ty:'f',lots:[],inc:0,cnt:0}],['biz',biz('zz',[])],['biz',{n:'ร้านทดสอบ',ty:'f',lots:5,inc:0,cnt:0}],['biz',biz('f',[lot('cup')])],['biz',biz('f',[lot('grill',{seen:9})])],['biz',biz('f',[lot('grill'),lot('grill',{lot:2})])],['biz',biz('f',[lot('grill',{p:1})])],['biz',biz('f',[lot('grill',{p:99999})])],['biz',biz('f',[lot('grill',{lot:0})])],['biz',biz('f',[lot('grill',{put:-1})])],['biz',biz('f',[lot('grill',{sold:NaN})])],['biz',biz('f',[null,5,'x'])],
    ['biz',biz('r',BT.r.L.concat(BT.r.L).map((k,i)=>lot(k,{lot:i+1})))],['biz',Object.assign(biz('f',[]),{inc:-5})],['biz',Object.assign(biz('f',[]),{cnt:'x'})],['biz',{n:'ร้าน<b>ทดสอบ',ty:'f',lots:[],inc:0,cnt:0}],
    ['pend',5],['pend','x'],['pend',{key:'bad'}],['pend',{key:'rjabcg1',su:'abc',k:'zz',p:5,d:1,t:1}],['pend',{key:'rjabcg1',su:'abc',k:'grill',p:0,d:1,t:1}],['pend',{key:'rjabcg1',su:'abc',k:'grill',p:5,d:0,t:1}],['pend',{key:'rjabcg1',su:5,k:'grill',p:5,d:1,t:1}],['pend',{key:'rjabcg1',su:'abc',k:'grill',p:5,d:1,t:NaN}]];
   ST.forEach(([k,v],j)=>{const c=DEF();c[k]=v;const f=auditO(c,false);auditO(c,true);T(f>=1&&auditO(c,false)===0&&partOk(c,k),'ตัวซ่อมโครงสร้าง '+k+' แบบที่ '+j)});
   {const c=DEF();c.biz=biz('f',[lot('grill',{put:5,seen:3,sold:2}),lot('candy',{lot:7})]);c.pend={key:'rjabcg1',su:'abc',k:'grill',p:16,d:1,t:5};c.seen={leaf:1,bath:1};c.lotn={grill:3};T(auditO(c,false)===0,'ข้อมูลกิจการที่ถูกต้องถูกฟ้องผิด')}
   {const c=DEF();['full','fullT','robe','deco','col','bathT','spent','seen','lotn','biz','pend'].forEach(k=>{delete c[k]});delete c.g.bloom;delete c.xp.trade;const m=mig(c);T(m>0&&auditO(c,false)===0&&mig(c)===0,'เซฟรอบ 200 ที่ยังไม่มีช่องของรอบ 201 ย้ายมาไม่ครบ')}
   /* ป้ายกิจการ */
   BTK.forEach(t=>{const b=biz(t,BT[t].L.slice(0,MAXL).map((k,i)=>lot(k,{lot:i+1,put:10+i}))),m=enc(b),d=dec('uTest',{n:'เจ้าของทดสอบ',tt:b.n,m,t:5});T(m.length<=130&&!!d&&d.ty===t&&d.n===b.n&&d.o==='เจ้าของทดสอบ'&&d.t===5&&d.lots.length===b.lots.length&&d.lots.every((L,i)=>L.k===b.lots[i].k&&L.lot===b.lots[i].lot&&L.put===b.lots[i].put&&L.p===b.lots[i].p),'ป้ายกิจการประเภท '+t+' เข้ารหัสแล้วอ่านกลับไม่ตรง')});
   const dl=m=>{const d=dec('u',{n:'ก',tt:'ร้านทดสอบ',m,t:1});return d?d.lots.length:-1};
   [[null,-1],[5,-1],['',-1],['2;f;',-1],['1;z;',-1],['1;f',-1],['1;f;;',-1],['1;f;',0],['1;f;g.1.5.16',1],['1;f;g.1.5',0],['1;f;g.1.5.x',0],['1;f;zz.1.5.16',0],['1;f;g.0.5.16',0],['1;f;g.1.5.99999',0],['1;f;i.1.5.20',0],['1;f;g.1.5.1',0],['1;f;g.1.5.16,g.2.5.16',1],['1;f;g.1.5.16,h.1.3.11',2],['1;f;g.-1.5.16',0],['1;f;g.1.-5.16',0],['1;f;g.1.5.16.7',0],['1;f;g.1.1e3.16',0],['1;f;g.zzz.5.16',0],['1;m;s.1.4.25',1],['1;m;s.1.4.5',0]].forEach(([m,want],j)=>T(dl(m)===want,'ป้ายกิจการเสียแบบที่ '+j+' อ่านได้ผลผิด'));
   T(dec('u',{n:'ก',tt:'x',m:'1;f;',t:1})===null&&dec('u',{n:'ก',tt:'<b>',m:'1;f;',t:1})===null&&dec('u',null)===null&&dec('u',{m:'1;f;'})===null&&dec('u',{n:'ก',tt:'ร้านทดสอบ',m:'1;f;'+Array(40).join('g.1.5.16,'),t:1})===null,'ป้ายกิจการชื่อเสียหรือยาวเกินต้องอ่านไม่ได้');
   {const d=dec('u',{n:5,tt:'ร้าน  ชา (b)',m:'1;f;',t:'x'});T(!!d&&d.o==='ชาวเมือง'&&d.n==='ร้าน ชา b'&&d.t===0,'ป้ายกิจการไม่กรองชื่อ')}
   /* ยอดซื้อ */
   [[null,0,0],[5,0,0],[[1,2],0,0],[{},0,0],[{a:{d:2},b:{d:3}},5,3],[{a:{d:NaN},b:{d:-1},c:{d:'4'},e:{d:1e9},f:null,g:{d:2.9}},2,0],[{b:{d:1,t:5}},1,1]].forEach(([v,s,m],j)=>{const r=sumOf(v,'b');T(r.sum===s&&r.mine===m,'นับยอดซื้อแบบที่ '+j+' ผิด')});
   [[null,1,true],[{a:{d:1,t:5}},1,true],[{a:{d:1,t:5},b:{d:1,t:9}},1,false],[{a:{d:1,t:9},b:{d:1,t:5}},1,true],[{a:{d:1,t:5},b:{d:1,t:5}},1,false],[{a:{d:1,t:5},b:{d:1,t:5},c:{d:1,t:5}},2,true],[{a:{d:3,t:1},b:{d:2,t:9}},5,true],[{a:{d:3,t:1},b:{d:2,t:9},c:{d:1,t:4}},5,false],[{a:{d:1,t:9},b:{d:1,t:'x'}},1,true]].forEach(([v,put,w],j)=>T(winOf(v,'b',put)===w,'ตัดสินผู้ได้ของตอนซื้อชนกัน แบบที่ '+j));
   {const o=DEF();o.biz=biz('f',[]);const L=lot('grill',{put:10,p:20});const c1=credit(o,L,3);T(!!c1&&c1.d===3&&c1.net===57&&o.cash===57&&L.seen===3&&L.sold===3&&o.biz.inc===57&&o.biz.cnt===3,'รับเงินยอดขายครั้งแรกผิด');
    T(credit(o,L,2)===null&&L.sold===2&&L.seen===3&&o.cash===57,'ผู้ซื้อถอยยอดคืนแล้วเจ้าของต้องไม่เสียเงิน');T(credit(o,L,3)===null&&o.cash===57,'ยอดกลับมาเท่าเดิมต้องไม่ได้เงินซ้ำ');
    const c2=credit(o,L,50);T(!!c2&&c2.d===7&&c2.net===133&&o.cash===190&&L.seen===10&&L.sold===10,'ยอดซื้อเกินของที่วางต้องจ่ายแค่ของที่วาง');T(credit(o,L,NaN)===null&&credit(o,L,-5)===null&&o.cash===190&&L.seen===10,'ยอดซื้อเสียต้องไม่เปลี่ยนเงิน')}
   {const o=DEF();o.g.water=7;o.g.wood=5;o.g.herb=2;T(canPut(o,'bath')===2&&takeFor(o,'bath',5)===2&&o.g.water===1&&o.g.wood===1&&o.g.herb===0&&o.st===94&&takeFor(o,'bath',1)===0,'เตรียมรอบอาบน้ำหักของผิด');o.g.grill=3;T(takeFor(o,'grill',9)===3&&o.g.grill===0&&takeFor(o,'grill',1)===0,'วางของขึ้นแผงหักของผิด')}
   {const o=DEF();o.cash=10;T(cantBuy(o,'grill',11)!==''&&cantBuy(o,'grill',10)===''&&cantBuy(o,'bath',10)!=='','ตัวตรวจก่อนซื้อผิด (เงินหรือแรงกายเต็ม)');o.st=10;T(cantBuy(o,'bath',10)==='','ตัวตรวจก่อนอาบน้ำผิด');o.bathT=Date.now();T(cantBuy(o,'bath',10)!=='','อาบน้ำซ้ำก่อนครบเวลาต้องไม่ได้');o.g.grill=999;T(cantBuy(o,'grill',1)!=='','ตะกร้าเต็มต้องซื้อไม่ได้')}
   {const o=DEF();o.full=50;o.fullT=Date.now()-60500;T(fullUp(o)===40,'ความอิ่มลดตามเวลาผิด');o.fullT=Date.now()+99999;fullUp(o);T(o.fullT<=Date.now(),'เวลาความอิ่มในอนาคตต้องถูกดึงกลับ');o.st=50;o.stT=Date.now()-60500;T(stUp(o)===60,'แรงกายฟื้นตามเวลาผิด')}
   T(cleanN('  ร้าน   ชา<>ดี!! ')==='ร้าน ชาดี'&&cleanN(null)===''&&cleanN('abcdefghijklmnopqrstuvwxyz').length===16&&cleanN('ก'.repeat(40),24).length===24,'ตัวกรองชื่อผิด');
   T(nameBad('ก')&&nameBad('')&&nameBad(5)&&!nameBad('ร้านชา')&&nameBad('ร้านนิยาย'),'ตัวตรวจชื่อกิจการผิด');
   {const u='S8JVZuZeDTMN9pjXIbksw93gT5h1',k=lotKey(u,'bath',LOTMAX);T(k.length<=40&&/^rj[A-Za-z0-9_-]+[a-s][0-9a-z]{1,2}$/.test(k)&&!/^wb/.test(k)&&uOk(u)&&!uOk('')&&!uOk('a/b')&&!uOk('x'.repeat(35)),'รูปแบบรหัสแผงบนเซิร์ฟเวอร์ผิด')}
   T([0,29,30,99,100,249,250,599,600,1499,1500,3999,4000,1e7].map(rank).join()==='1,1,2,2,3,3,4,4,5,5,6,6,7,7','ขั้นฝีมืออาชีพคำนวณผิด');
   T(COLK.length===GK.length+1&&new Set(COLK).size===COLK.length&&COLM.every((m,i)=>m[0]<=COLK.length&&m[1]>0&&(i===0||m[0]>COLM[i-1][0])),'ตารางสมุดสะสมผิด');
   {const o=DEF();o.seen={leaf:1,wood:1,bath:1};T(colN(o)===3&&strOk(colT(o)),'สมุดสะสมนับผิด')}
   /* ----- รอบ 202: ชาวเมือง มิตรภาพ งานฝากตัว และโรงน้ำชาชุดขยาย ----- */
   [['seenT',[NaN,'x',null,-5,Date.now()+9e9]],['tfT',[NaN,'x',null,Date.now()+9e9]]].forEach(([k,L])=>L.forEach((v,j)=>{const c=DEF();c[k]=v;const f=auditO(c,false);auditO(c,true);T(f>=1&&auditO(c,false)===0,'ตัวซ่อมเวลา '+k+' แบบที่ '+j)}));
   [['hire',5],['hire','zz'],['hire','trade'],['hire',null],['hire',[]],['tf',5],['tf',null],['tf','x'],['tf',[]],['tf',{}],['tf',{lin:5}],['tf',Object.assign(tfDef(),{gao:null})],['tf',Object.assign(tfDef(),{yu:{c:-1}})],['tf',Object.assign(tfDef(),{bo:Object.assign(tfNew(TFL[0]),{sk:0})})],['tf',Object.assign(tfDef(),{lan:Object.assign(tfNew(TFL[0]),{hg:NaN})})]].forEach(([k,v],j)=>{const c=DEF();c[k]=v;const f=auditO(c,false);auditO(c,true);T(f>=1&&auditO(c,false)===0&&partOk(c,k),'ตัวซ่อมโครงสร้างรอบ 202 '+k+' แบบที่ '+j)});
   TFL.forEach(d=>TFF.forEach(([k,mx])=>BADV.forEach((v,j)=>{const c=DEF();c.tf[d.id][k]=v;const f=auditO(c,false);auditO(c,true);T(f>=1&&numOk(c.tf[d.id][k],mx)&&auditO(c,false)===0,'ตัวซ่อมค่า '+k+' ของชาวเมือง '+d.id+' กับค่าเสียแบบที่ '+j)})));
   {const c=DEF();c.hire='leaf';c.wage=77;c.up=3;c.pv.p3=9;c.tf.lin.c=500;c.tf.lin.sk=7;c.tf.bo.fr=1000;c.tf.bo.rw=4;T(auditO(c,false)===0,'ข้อมูลรอบ 202 ที่ถูกต้องถูกฟ้องผิด')}
   {const c=DEF();['up','wage','pv','hire','seenT','tf','tfT'].forEach(k=>{delete c[k]});const m=mig(c);T(m>0&&auditO(c,false)===0&&mig(c)===0&&c.hire===''&&c.up===0&&c.wage===0&&PVK.every(k=>c.pv[k]===0)&&TFL.every(d=>tfOk(c.tf[d.id])),'เซฟรอบ 201 ที่ยังไม่มีช่องของรอบ 202 ย้ายมาไม่ครบ')}
   {const c=DEF();delete c.tf.lan;mig(c);T(tfOk(c.tf.lan)&&auditO(c,false)===0,'ชาวเมืองที่เพิ่มทีหลังต้องได้ค่าเริ่มต้น')}
   /* ชีวิตชาวเมือง: เดินเวลา 2,880 รอบ (หนึ่งวัน) ด้วยเลขสุ่มที่กำหนดไว้ ทุกค่าต้องอยู่ในขอบเขตทุกรอบ คนขยันต้องรวยกว่าคนขี้เกียจ */
   {let sd=12345;const rn=()=>{sd=(sd*1103515245+12345)%2147483648;return sd/2147483648},tf=tfDef();let ok=true,foods=0;for(let i=0;i<2880&&ok;i++)TFL.forEach(d=>{const t=tf[d.id],w=tfStep(t,d,rn);if(w==='food'){foods++;tfEatTown(t)}else if(w==='want')t.wt=d.wcd;if(!tfOk(t))ok=false});
    const dl=TFL.slice().sort((a,b)=>b.dil-a.dil),hi=tf[dl[0].id],lo=tf[dl[dl.length-1].id];T(ok,'ชีวิตชาวเมือง: มีค่าหลุดขอบเขตระหว่างเดินเวลา');T(foods>0,'ชีวิตชาวเมือง: ไม่มีใครหิวเลยตลอดหนึ่งวัน');T(hi.c>lo.c&&hi.sk>lo.sk,'ชีวิตชาวเมือง: คนขยันที่สุดต้องรวยและฝีมือสูงกว่าคนขี้เกียจที่สุด');T(wealth(hi.c)===3,'ชีวิตชาวเมือง: คนขยันที่สุดทำงานหนึ่งวันแล้วยังไม่ร่ำรวย');T(wealth(lo.c)<=1,'ชีวิตชาวเมือง: คนขี้เกียจที่สุดต้องไม่มีอันจะกิน')}
   {const t={c:0,sk:1,hg:10,fr:0,td:0,gd:0,st:0,fd:0,rw:0,wt:0};tfEatTown(t);T(t.hg===22&&t.c===0,'ชาวเมืองไม่มีเงิน: ได้ข้าวต้มวัดพอประทัง');t.c=30;t.hg=10;tfEatTown(t);T(t.hg===35&&t.c===2,'ชาวเมืองเงินน้อย: ซื้อท้อเชื่อม');t.c=100;t.hg=10;tfEatTown(t);T(t.hg===45&&t.c===60,'ชาวเมืองมีเงิน: ซื้อปลาย่าง');t.hg=90;tfEatTown(t);T(t.hg===100,'ความอิ่มของชาวเมืองต้องไม่เกิน 100')}
   {const d=TFL[0],t=tfNew(d);t.hg=31;t.fd=1;t.wt=5;const w=tfStep(t,d,()=>.99);T(w===''&&t.hg===30&&t.fd===1&&t.wt===4,'รอบชีวิต: ยังไม่หิวต้องไม่กิน');const w2=tfStep(t,d,()=>.99);T(w2===''&&t.fd===0&&t.hg===64,'รอบชีวิต: หิวแล้วกินของที่เก็บไว้');t.hg=20;T(tfStep(t,d,()=>.99)==='food','รอบชีวิต: หิวและไม่มีของกินต้องออกหาของกิน');
    const t2=tfNew(d);t2.st=5;t2.c=0;t2.hg=100;t2.wt=9;tfStep(t2,d,()=>0);T(t2.st===0&&t2.c===6*d.v,'รอบชีวิต: ทำงานครบหกหน่วยแล้วขายได้เงิน');const t3=tfNew(d);t3.c=260;t3.hg=100;t3.wt=9;tfStep(t3,d,()=>.99);T(t3.sk===2&&t3.c===80,'รอบชีวิต: มีเงินเหลือแล้วลงทุนฝึกฝีมือ');const t4=tfNew(d);t4.sk=7;t4.c=TFMAX;t4.st=99;t4.hg=100;tfStep(t4,d,()=>0);T(t4.sk===7&&t4.c===TFMAX&&tfOk(t4),'รอบชีวิต: ค่าเต็มแล้วต้องไม่ล้น');
    const t5=tfNew(d);t5.c=WLT[0];t5.hg=100;t5.wt=0;T(tfStep(t5,d,()=>.99)==='want','รอบชีวิต: ครบรอบพักและพอมีเงินต้องอยากซื้อของ');const t6=tfNew(d);t6.c=0;t6.hg=100;t6.wt=0;T(tfStep(t6,d,()=>.99)==='','รอบชีวิต: ยากจนต้องไม่ออกซื้อของฟุ่มเฟือย')}
   T([0,1,2,3].map(w=>maxP('grill',w)).join()==='19,24,28,35'&&maxP('grill',9)===35&&maxP('grill',-3)===19&&maxP('grill',NaN)===19,'ราคาที่ชาวเมืองยอมจ่ายคำนวณผิด');
   {const d=TFL[0],o=DEF(),t=tfNew(d);t.c=100;T(stallHas(o,d,t,FOODK)===null&&stallHas(null,d,t,FOODK)===null,'ไม่มีกิจการ ชาวเมืองต้องไม่มาซื้อ');o.biz=biz('f',[lot('grill',{put:5,p:24}),lot('candy',{lot:2,put:5,p:13})]);
    T(stallHas(o,d,t,FOODK)===o.biz.lots[1],'ชาวเมืองต้องเลือกของกินที่ถูกที่สุด');o.biz.lots[1].sold=5;T(stallHas(o,d,t,FOODK)===o.biz.lots[0],'ของหมดแล้วต้องเลือกแผงอื่น');o.biz.lots[0].p=25;T(stallHas(o,d,t,FOODK)===null,'ราคาเกินที่ยอมจ่ายตามฐานะ ชาวเมืองต้องไม่ซื้อ');t.c=5000;T(stallHas(o,d,t,FOODK)===o.biz.lots[0],'ชาวเมืองฐานะดีต้องจ่ายแพงขึ้นได้');t.c=20;o.biz.lots[0].p=19;T(stallHas(o,d,t,FOODK)===o.biz.lots[0],'ชาวเมืองยากจนต้องซื้อได้ที่ราคาใกล้ราคารับซื้อ');t.c=18;T(stallHas(o,d,t,FOODK)===null,'เงินไม่พอ ชาวเมืองต้องไม่ซื้อ');T(stallHas(o,d,t,['cup'])===null&&stallHas(o,d,null,FOODK)===null,'แผงไม่มีของที่อยากได้ ชาวเมืองต้องไม่ซื้อ')}
   T([0,59,60,179,180,399,400,699,700,1000].map(flv).join()==='0,0,1,1,2,2,3,3,4,4','ระดับมิตรภาพคำนวณผิด');
   {const d=TFL[0],o=DEF(),t=o.tf[d.id];let r=frGain(o,d,t,59);T(r.length===0&&t.fr===59&&t.rw===0,'มิตรภาพยังไม่ถึงระดับต้องไม่ได้ของ');r=frGain(o,d,t,1);T(r.length===1&&t.rw===1&&o.g[d.job]===FRW[1],'มิตรภาพถึงระดับ 1 ต้องได้ของตอบแทนครั้งเดียว');r=frGain(o,d,t,0);T(r.length===0&&o.g[d.job]===FRW[1],'ของตอบแทนมิตรภาพต้องไม่ได้ซ้ำ');r=frGain(o,d,t,5000);T(t.fr===1000&&t.rw===4&&r.length===3&&o.g[d.job]===FRW[1]+FRW[2]+FRW[3]+FRW[4],'มิตรภาพเต็มต้องได้ของครบทุกระดับและไม่เกิน 1000');
    const o2=DEF(),t2=o2.tf[d.id];o2.g[d.job]=999;r=frGain(o2,d,t2,100);T(r.length===0&&t2.rw===0&&o2.g[d.job]===999,'ตะกร้าเต็มต้องเก็บของตอบแทนไว้ให้ครั้งหน้า');o2.g[d.job]=0;r=frGain(o2,d,t2,0);T(r.length===1&&t2.rw===1,'ตะกร้าว่างแล้วต้องได้ของตอบแทนที่ค้าง');r=frGain(o2,d,t2,NaN);T(t2.fr===100&&r.length===0,'แต้มมิตรภาพเสียต้องไม่เปลี่ยนค่า')}
   T(hirePay(HMIN-1,7)===0&&hirePay(36e5,1)===0&&hirePay(36e5,2)===16&&hirePay(36e5*3,4)===84&&hirePay(HMAX*5,7)===552&&hirePay(NaN,5)===0&&hirePay(-5,5)===0&&hirePay(36e5,8)===0&&hirePay(HMIN,2)===2,'ค่าแรงงานฝากตัวคำนวณผิด');
   T([0,1,2,3,9,-1,NaN,1.5,'2',null].map(u=>upOf({up:u})).join()==='0,1,2,3,3,0,0,0,0,0'&&upOf(null)===0&&capOf({up:3})===7&&capOf({up:0})===4&&rentOf({rep:50,up:2})===46,'ระดับแผงชาคำนวณผิด');
   T(evOk({k:'',at:5,until:0,end:0})&&evOk({k:'rain',at:5,until:9,end:1})&&!evOk(null)&&!evOk({k:'zz',at:5,until:0,end:0})&&!evOk({k:'',at:NaN,until:0,end:0})&&!evOk({k:'',at:5,until:0,end:2})&&!evOk([])&&evOk(evNew()),'ตัวตรวจเหตุการณ์ในร้านผิด');
   {const o=DEF();T(regN(o)===0&&!isReg(o,0),'ลูกค้าประจำตั้งต้นต้องไม่มี');o.pv.p0=REGN;o.pv.p9=REGN+3;o.pv.p4=REGN-1;T(regN(o)===2&&isReg(o,0)&&isReg(o,9)&&!isReg(o,4)&&!isReg(null,0)&&regLines(o).length===PER.length&&regLines(o).every(strOk)&&strOk(upT(o)),'ลูกค้าประจำนับผิด');o.up=3;T(strOk(upT(o)),'ข้อความขยายแผงเต็มที่เสีย')}
   T(strOk(durT(0))&&durT(59)==='59 นาที'&&durT(60)==='1 ชั่วโมง 0 นาที'&&durT(725)==='12 ชั่วโมง 5 นาที','ข้อความระยะเวลาผิด');
   {const o=DEF();T(TFL.every(d=>strOk(tfStat(d,o.tf[d.id]))&&strOk(tfHello(d,o.tf[d.id]))&&strOk(frT(o.tf[d.id])))&&strOk(hireT(o)),'ข้อความของชาวเมืองเสีย');o.hire='leaf';o.wage=5;o.tf.bo.c=0;o.tf.bo.hg=5;o.tf.lin.fr=1000;T(strOk(hireT(o))&&tfHello(TFL.find(d=>d.id==='bo'),o.tf.bo)===TFL.find(d=>d.id==='bo').poor&&tfHello(TFL[0],o.tf.lin)===TFL[0].hi[2]&&strOk(frT(o.tf.lin)),'ข้อความงานฝากตัวหรือคำทักตามฐานะเสีย')}
   {const o=DEF(),q0=TFS.q,n0=TFS.n,now=Date.now();TFS.q=null;try{o.tfT=now-TFTICK*5000;const n=tfTick(o,now);T(n===TFCATCH&&o.tfT===now&&TFL.every(d=>tfOk(o.tf[d.id]))&&TFS.q===null,'ไล่ตามเวลาชาวเมืองต้องไม่เกิน 12 ชั่วโมงและไม่ซื้อจากแผงผู้เล่นย้อนหลัง');o.tfT=now+99999;T(tfTick(o,now)===0&&o.tfT===now,'เวลาชีวิตชาวเมืองในอนาคตต้องถูกดึงกลับ');T(tfTick(o,now+TFTICK-1)===0,'ยังไม่ครบรอบต้องไม่เดินเวลา')}finally{TFS.q=q0;TFS.n=n0}}
   {const o=DEF(),now=1e12;o.seenT=now-36e5;o.hire='';T(hireCalc(o,now)===0&&o.wage===0,'ไม่ได้ฝากตัวต้องไม่ได้ค่าแรง');o.hire='leaf';o.xp.leaf=0;T(hireCalc(o,now)===0,'ฝีมือขั้น 1 ต้องไม่ได้ค่าแรง');o.xp.leaf=30;T(hireCalc(o,now)===16,'ฝากตัวหนึ่งชั่วโมงที่ฝีมือขั้น 2 ต้องได้ 16');o.seenT=now+5000;T(hireCalc(o,now)===0,'นาฬิกาถอยหลังต้องไม่ได้ค่าแรง');o.seenT=now-HMIN+1;T(hireCalc(o,now)===0,'ไม่อยู่ไม่ถึงสิบนาทีต้องไม่ได้ค่าแรง');o.hire='trade';o.seenT=now-36e5;T(hireCalc(o,now)===0,'อาชีพที่ฝากตัวไม่ได้ต้องไม่ได้ค่าแรง')}
  }catch(e){F.push('ข้อทดสอบตัวเองพัง '+e.message)}Q.selfN=n;Q.selfF=F.length;return F};
 let chkN=0;
 CHK.push(()=>{const o=[];try{chkN++;const b=grRun(false,chkN%15===1);if(b.length)o.push('ตัวกันรอบ 201: ผิด '+b.length+' ข้อ เช่น '+b.slice(0,3).map(r=>r.w).join(' / '));swStep(500);const sb=Object.keys(SW.bad);if(sb.length)o.push('ข้อมูลเกมเสียระหว่างเล่น '+sb.length+' รายการ เช่น '+sb.slice(0,3).join(' / '))}catch(e){o.push('รอบ 201 ตัวตรวจพัง '+e.message)}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const b=grRun(true,false);if(b.length)fx.push(['r201a','ตัวกันรอบ 201 ซ่อม '+b.length+' ข้อ: '+b.slice(0,3).map(r=>r.w).join(' / ')])}catch(e){er('ตัวซ่อมรอบ 201',e)}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{grRun(false,true).forEach(r=>is.push('ตัวกันรอบ 201: '+r.w));selfT().forEach(t=>is.push('ข้อทดสอบตัวเองรอบ 201: '+t));if(!SW.ready)swInit();Object.keys(SW.base).forEach(k=>{if(SW.base[k])is.push('ข้อมูลเกมผิดตั้งแต่เริ่ม: '+k+' '+SW.base[k]+' รายการ')});Object.keys(SW.bad).forEach(k=>is.push('ข้อมูลเกมเสียระหว่างเล่น: '+k));
   const ids=GR.map(r=>r.id);if(new Set(ids).size!==ids.length)is.push('ตัวกันรอบ 201: รหัสกฎซ้ำกัน')}catch(e){is.push('รอบ 201 ตัวตรวจตอนเริ่มพัง '+e.message)}});
 setTimeout(()=>{try{if(!SW.ready)swInit()}catch(e){}},9000);
 Q.G={GR,grRun,SW,swInit,swStep,selfT,n:()=>({rules:GR.length,fix:GR.filter(r=>r.fix).length,stat:GR.filter(r=>r.s).length,sweep:SW.n,self:Q.selfN||0})};
 /* ---------- รอบ 205: เสียงร้านชุดเสียงจริง (ตัวตรวจ ตัวซ่อม ตัวตรวจตอนเริ่ม ข่าว คู่มือ) ----------
    S5N = จำนวนไฟล์ของแต่ละชุดในชุดเสียงหลัก (รวม 58 ไฟล์ ชื่อ r_s5 ตามด้วยชื่อชุด) S5TH = หน้าที่ของแต่ละชุด ใช้บอกในคลังเสียงของผู้พัฒนาว่าไฟล์ใช้กับอะไร */
 const S5N={kettle:2,rinse:2,pour:2,fill:2,lid:4,pot:3,serve:4,tap:3,plate:4,drop:4,bell:1,sit:4,tip:2,clap:2,wood:3,dump:2,open:2,close:2,bath:1,bathw:1,crate:2,clay:2,weave:2,scrape:1,boil:1};
 const S5TH={kettle:'กาน้ำโลหะวางบนเตาและยกลงจากเตา',rinse:'รินน้ำร้อนลวกกาและถ้วย',pour:'รินน้ำร้อนลงกา และเทน้ำใส่โอ่ง',fill:'รินชาใส่ถ้วย',lid:'ปิดฝากาชาดินเผา',pot:'วางกาชาที่ชงเสร็จลงบนถาด',serve:'วางถ้วยชาลงบนโต๊ะลูกค้า',tap:'ลูกค้าเคาะถ้วยกับโต๊ะเร่ง',plate:'จัดของว่างใส่จานกระเบื้อง',drop:'หย่อนของแต่งรสลงในชา',bell:'กระดิ่งหน้าร้าน มีลูกค้าเข้ามา',sit:'ลูกค้านั่งลงที่โต๊ะ',tip:'ลูกค้าวางเหรียญทิป',clap:'นักเล่านิทานตบไม้ลงบนโต๊ะ',wood:'ท่อนไม้กระทบกัน เติมฟืนและช่างไม้ต่อโต๊ะ',dump:'เทชาที่เสียทิ้ง',open:'เลื่อนบานไม้เปิดแผง',close:'เลื่อนบานไม้ปิดแผง',bath:'ก้าวลงอ่างอาบน้ำสมุนไพร',bathw:'น้ำในอ่างอาบน้ำกระเพื่อม',crate:'ยกและวางลังไม้',clay:'ขุดและนวดดินเหนียวเปียก',weave:'เหลาตอกไผ่สานตะกร้า',scrape:'ลูกค้าดันม้านั่งลุกออกไป',boil:'น้ำเดือดในกาบนเตาถ่าน'};
 const s5Names=()=>{const L=[];Object.keys(S5N).forEach(k=>{for(let i=1;i<=S5N[k];i++)L.push('r_s5'+k+'_'+i)});return L};
 try{const U=window.__KNUSE=window.__KNUSE||[];s5Names().forEach(n=>{const m=/^r_s5([a-z]+)_\d+$/.exec(n);U.push([n,'ดาวเหรินเจียน: '+(S5TH[m[1]]||m[1])])});SIPX.forEach(n=>U.push([n,'ดาวเหรินเจียน: ลูกค้าแผงชาจิบชา']));TEAL.forEach(n=>U.push([n,'ดาวเหรินเจียน: ตักใบชาใส่กา เก็บใบชา และเก็บรังไหม']))}catch(e){er('ป้ายเสียงร้าน',e)}
 /* ตัววัดเสียงที่ถอดรหัสแล้วจริง: ความยาวต้องตรงกับที่จดไว้ และความดัง (ค่าสูงสุดของช่วง 50 มิลลิวินาที) ต้องอยู่ในช่วง ลบ 30 ถึง ลบ 15 เดซิเบล วัดครั้งเดียวต่อไฟล์ รอบละไม่เกิน 4 ไฟล์ หลังชุดเสียงหลักถอดรหัสเสร็จ ไม่จองหน่วยความจำเพิ่ม */
 const LV5={};
 const lv5One=b=>{const d=b.getChannelData(0),n=d.length,w=Math.max(1,Math.floor(b.sampleRate*.05));let s=0,best=0;if(n<=w){for(let i=0;i<n;i++)s+=d[i]*d[i];best=s/Math.max(1,n)}else{for(let i=0;i<w;i++)s+=d[i]*d[i];best=s;for(let i=w;i<n;i++){s+=d[i]*d[i]-d[i-w]*d[i-w];if(s>best)best=s}best/=w}return 10*Math.log10(Math.max(best,1e-12))};
 const lv5Scan=max=>{let c=0;try{const AU=window.__AUDIO;if(!AU||!AU.KN||!AU.KN.done)return 0;const N=s5Names();for(let i=0;i<N.length&&c<max;i++){const n=N[i],b=AU.KN.buf[n];if(b&&LV5[n]===undefined){LV5[n]=[Math.round(lv5One(b)*10)/10,Math.round(b.duration*1000)/1000];c++}}}catch(e){er('วัดเสียงร้าน',e)}return c};
 const lv5Bad=()=>{const o=[];try{const AU=window.__AUDIO;if(!AU||!AU.KN)return o;let nl=0,nd=0;Object.keys(LV5).forEach(n=>{const v=LV5[n],d=+AU.KN.dur[n];if(!(v[0]>=-30&&v[0]<=-15))nl++;if(!(d>0)||Math.abs(v[1]-d)>Math.max(.08,d*.12))nd++});
   if(nl)o.push('เสียงร้าน: ไฟล์เสียงร้าน '+nl+' ไฟล์ดังหรือเบาผิดปกติหลังถอดรหัส');if(nd)o.push('เสียงร้าน: ไฟล์เสียงร้าน '+nd+' ไฟล์ถอดรหัสแล้วยาวไม่ตรงกับที่จดไว้')}catch(e){o.push('เสียงร้าน: ตัววัดเสียงพัง '+e.message)}return o};
 const teaMiss=()=>{const o=[];try{const AU=window.__AUDIO,KN=AU.KN;TEAK.forEach(k=>{sFiles(k).forEach(n=>{if((KN.bytes[n]||SIPX.includes(n)||TEAL.includes(n))&&!KN.buf[n]&&!((AU.KQ.fail[n]||0)>=3)&&!o.includes(n))o.push(n)})})}catch(e){}return o};
 /* ข่าว F5 และคู่มือ U */
 const NB5=['เสียงในโรงน้ำชาเปลี่ยนเป็นเสียงบันทึกจริงของสิ่งนั้นเองทุกขั้น น้ำเดือดเป็นเสียงน้ำเดือดจริง ดังต่อเนื่องจนยกกาลง รินน้ำ รินชา ปิดฝากา วางกา วางถ้วย และจัดจาน เป็นเสียงของกาชาดินเผา ถ้วย และจานกระเบื้องจริง',
  'ลูกค้าเข้าร้านมีเสียงกระดิ่งหน้าร้าน เสียงเท้าเดินจากประตูทางซ้าย และเสียงนั่งลงที่โต๊ะ ที่นั่งเรียงจากซ้ายไปขวา เสียงของลูกค้าแต่ละคนดังจากที่นั่งของเขา',
  'ลูกค้าที่เริ่มรอนานจะเคาะถ้วยกับโต๊ะสองครั้ง ลูกค้าที่เดินออกมีเสียงดันม้านั่งและเสียงเท้าเดินกลับไปทางประตู',
  'เสิร์ฟแล้วได้ยินเสียงวางถ้วย เสียงเหรียญ เสียงเหรียญทิป และเสียงลูกค้าจิบชา เสิร์ฟ 5 ดาวติดกัน เหรียญทิปดังสองครั้ง',
  'เปิดและปิดแผงมีเสียงเลื่อนบานไม้ นักเล่านิทานตบไม้ลงบนโต๊ะก่อนเริ่มเล่า จดคำสั่งเป็นเสียงพู่กันเขียนบนกระดาษ ของมาส่งเป็นเสียงวางลังไม้',
  'โรงน้ำชาและ'+CN+'มีทำนองดนตรีของตัวเองแล้ว เดิมใช้ทำนองเดียวกับหมู่บ้าน',
  'งานในเมืองได้เสียงที่ตรงกับงาน เก็บใบชา ลูกท้อ สมุนไพร และรังไหม เป็นเสียงใบไม้ ขุดดินเหนียวและปั้นถ้วยเป็นเสียงดินเปียก สานตะกร้าเป็นเสียงเหลาไม้ กุลีท่าเรือเป็นเสียงลังไม้ อาบน้ำสมุนไพรเป็นเสียงลงอ่างน้ำจริง',
  'แก้บั๊ก: ตั้งแต่เปิดดาวเหรินเจียน เสียงจากแผงชา งานในเมือง กิจการ และค่ายกลข้ามโลก ไม่เคยส่งไปถึงผู้เล่นที่ยืนอยู่ใกล้เลย ตอนนี้คนที่อยู่ใกล้ได้ยินเสียงร้านของเจ้าแล้ว และเจ้าก็ได้ยินเสียงร้านของเขา',
  'ขั้นบดชาและตีฟอง และการบดยาหอมบำรุงกำลัง ยังใช้เสียงหินบดเดิมไปก่อน เพราะยังไม่มีเสียงบันทึกจริงของโม่บดชา แปรงตีฟอง และครกบดยา'];
 /* ข่าว F5 ใส่หลังตัวเกมทำงานจบรอบแรก (setTimeout 0) บล็อกนี้ทำงานก่อนบล็อกรอบ 203 และ 204 ที่อยู่ท้ายตัวเกม ถ้าใส่ทันทีจะได้เลขข่าวน้อยกว่าข่าวสองรอบนั้น
    ข่าวจะไปอยู่กลางรายการ F5 และไม่ถูกประกาศเป็นข่าวใหม่ตอนเข้าเกม (เกมประกาศเฉพาะข่าวที่เลขมากกว่าเลขที่ผู้เล่นเคยฟัง) ตัวตรวจข้างล่างเฝ้าลำดับนี้ */
 const nPut5=()=>{try{if(!NEWS.some(n=>n&&n.gd==='r205'))NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-12-05',c:[C_FIX],gd:'r205',h:'เสียงร้านชุดใหม่ เสียงจริงของทุกขั้นในโรงน้ำชา ลูกค้า และงานในเมือง รอบ 205',b:NB5.slice()})}catch(e){er('ข่าวรอบ 205',e)}};setTimeout(nPut5,0);
 const GT5='เสียงในโรงน้ำชาและร้านค้า รอบ 205',GL5=['ทุกเสียงในแผงชาเป็นเสียงบันทึกจริง ฟังเสียงแล้วรู้ว่าเกิดอะไรขึ้นโดยไม่ต้องรอคำอ่าน',
  'กระดิ่งหน้าร้านดังหนึ่งครั้ง ตามด้วยเสียงเท้าบนพื้นไม้จากทางซ้าย แล้วเสียงนั่งลง แปลว่ามีลูกค้าใหม่เข้ามานั่ง',
  'ประตูอยู่ทางซ้าย ที่นั่งเรียงจากซ้ายไปขวา ลูกค้าใหม่นั่งโต๊ะซ้ายสุดที่ว่าง เสียงของลูกค้าแต่ละคนดังจากที่นั่งของเขา',
  'เสียงเคาะถ้วยกับโต๊ะสองครั้ง แปลว่าลูกค้าที่นั่งตรงนั้นเริ่มรอนาน ชาที่เสิร์ฟให้เขาหลังจากนี้เสียดาวหนึ่งดวง',
  'เสียงดันม้านั่งตามด้วยเสียงเท้าเดินไปทางซ้าย แปลว่าลูกค้าเดินออกจากแผง',
  'ต้มน้ำ กด 1 ได้ยินเสียงกาโลหะวางบนเตาและเสียงไฟปะทุ พอน้ำเดือดจะได้ยินเสียงน้ำเดือดต่อเนื่อง กด 1 อีกครั้งเพื่อยกลง ถ้าเสียงน้ำเดือดดังขึ้น แปลว่าเดือดมานานแล้ว รีบยกลง',
  'ขั้นชงชาแต่ละขั้นมีเสียงของตัวเอง ลวกกาเป็นเสียงรินน้ำสั้น ตักใบชาเป็นเสียงใบชา รินน้ำร้อนเป็นเสียงรินน้ำยาว ปิดฝาเป็นเสียงฝากาดินเผา รินชาเป็นเสียงรินใส่ถ้วย เติมของแต่งรสเป็นเสียงของหล่นลงน้ำ จัดของว่างเป็นเสียงจานกระเบื้อง',
  'ชงเสร็จได้ยินเสียงวางกาลงบนถาด เสิร์ฟแล้วได้ยินเสียงวางถ้วยที่โต๊ะลูกค้า เสียงเหรียญค่าชา เสียงเหรียญทิปถ้ามีทิป และเสียงลูกค้าจิบชา',
  'เสียงเทน้ำทิ้ง แปลว่าชากานั้นเสียและถูกเททิ้ง',
  'เสียงตบไม้ลงบนโต๊ะสองครั้ง แปลว่านักเล่านิทานเริ่มเล่าเรื่อง ช่วงนั้นทิปเพิ่ม เสียงม้าแปลว่าขบวนพ่อค้าแวะพัก เสียงฟ้าร้องแปลว่าฝนตั้งเค้า',
  'กิจการของเจ้าขายของได้ จะได้ยินเสียงกระดิ่งร้านและเสียงเหรียญ ไม่ว่าเจ้าอยู่ที่ไหนบนดาวนี้',
  'ผู้เล่นที่ยืนอยู่ใกล้ได้ยินเสียงร้านของเจ้า ยิ่งใกล้ยิ่งดัง และเจ้าก็ได้ยินเสียงชงชา เสียงเสิร์ฟ และเสียงงานของคนที่อยู่ใกล้เหมือนกัน'];
 const gOpen5=()=>{try{open('คู่มือ '+GT5,GL5.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{rj:'guide',ent:x=>{if(x&&x.back)return A.guide();say(x?x.t:'',1)}})}catch(e){er('คู่มือเสียงร้าน',e)}};
 const gPut5=()=>{let f=0;try{const O=window.__GOPEN=window.__GOPEN||{};if(O.r205!==gOpen5){O.r205=gOpen5;f++}}catch(e){}try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===GT5)){G.unshift([GT5,GL5.slice()]);f++}}catch(e){}return f};
 gPut5();setTimeout(gPut5,4200);
 /* ตัวตรวจ: stat = ตรวจเฉพาะตารางและข้อมูลไฟล์ (ตอนเริ่ม) ไม่ตรวจสภาพระหว่างเล่น */
 let blBadT=0,inT=0,musBadT=0;
 const s5Bad=stat=>{const o=[];try{const AU=window.__AUDIO;if(!AU||!AU.KN||!AU.KNBY||typeof AU.rs!=='function'){o.push('เสียงร้าน: ระบบเสียงไม่พร้อม');return o}const KN=AU.KN;if(!KN.pack)return o;
   const N=s5Names();let nf=0,nb=0,nc=0,nd=0;N.forEach(n=>{if(!KN.url[n]){nf++;return}if(!KN.bytes[n])nb++;if(typeof AU.KNBY[n]!=='string'||!AU.KNBY[n].trim())nc++;const d=+KN.dur[n];if(!(d>=.08&&d<=5.2))nd++});
   if(N.length!==58)o.push('เสียงร้าน: รายชื่อไฟล์เสียงร้านมี '+N.length+' ไฟล์ ควรมี 58');if(nf)o.push('เสียงร้าน: ไม่มีไฟล์เสียงร้าน '+nf+' ไฟล์');if(nb)o.push('เสียงร้าน: ไฟล์เสียงร้าน '+nb+' ไฟล์ไม่ได้ฝังในชุดเสียงหลัก');if(nc)o.push('เสียงร้าน: ไฟล์เสียงร้าน '+nc+' ไฟล์ไม่มีบันทึกที่มา');if(nd)o.push('เสียงร้าน: ไฟล์เสียงร้าน '+nd+' ไฟล์ยาวผิดปกติ');
   const lp=KN.lp[BLN];if(KN.url[BLN]&&!(Array.isArray(lp)&&lp[1]>lp[0]&&lp[1]<=KN.dur[BLN]+.2))o.push('เสียงร้าน: เสียงน้ำเดือดไม่มีจุดวน');
   /* ทุกเสียงในตารางต้องชี้ไฟล์ที่มีจริง (รายชื่อไฟล์ต้องมีครบทุกไฟล์) ความดังและเวลาเริ่มอยู่ในช่วง */
   let bf=0,bg=0;Object.keys(SND).forEach(k=>{const L=SND[k];if(!Array.isArray(L)||!L.length){bf++;return}L.forEach(e=>{const nm=e&&e[0],F=sFiles(nm);if(!F.length||(Array.isArray(nm)&&F.length!==nm.length))bf++;if(!(e[1]>0&&e[1]<=1.2)||!(e[2]>=0&&e[2]<=4))bg++})});
   if(bf)o.push('เสียงร้าน: มีเสียงในตารางที่ชี้ไฟล์ที่ไม่มี '+bf+' จุด');if(bg)o.push('เสียงร้าน: ความดังหรือเวลาเริ่มในตารางเสียงผิด '+bg+' จุด');
   Object.keys(STEP).forEach(d=>{if(!SND[STEP[d].sn])o.push('เสียงร้าน: ขั้นชงชา '+d+' ไม่มีเสียง')});Object.keys(EV).forEach(k=>{if(!SND[EV[k].sn])o.push('เสียงร้าน: เหตุการณ์ในร้าน '+k+' ไม่มีเสียง')});
   if(new Set(Object.keys(STEP).map(d=>STEP[d].sn)).size!==Object.keys(STEP).length)o.push('เสียงร้าน: ขั้นชงชาสองขั้นใช้เสียงเดียวกัน');
   if(!AU.MSTY||!AU.MSTY.rjtea||!AU.MSTY.rjcity||!(AU.MSTY.rjtea.bpm>0)||!(AU.MSTY.rjcity.bpm>0))o.push('เสียงร้าน: ไม่มีทำนองดนตรีของโรงน้ำชาหรือ'+CN);
   if(typeof HOOK.mpAct!=='function')o.push('เสียงร้าน: ไม่มีช่องส่งเสียงให้คนรอบตัว');
   {const n5=NEWS.find(n=>n&&n.gd==='r205');if(!n5)o.push('เสียงร้าน: ข่าวของรอบ 205 หาย');else if(NEWS.some(n=>n&&n!==n5&&/^r20[0-4]/.test(String(n.gd||''))&&n.id>=n5.id))o.push('เสียงร้าน: ข่าวรอบ 205 ไม่ได้อยู่หลังข่าวรอบ 200 ถึง 204')}if(Array.isArray(window.__GDX)&&!window.__GDX.some(x=>x&&x[0]===GT5))o.push('เสียงร้าน: คู่มือเสียงร้านหาย');if(!window.__GOPEN||window.__GOPEN.r205!==gOpen5)o.push('เสียงร้าน: คู่มือละเอียดของข่าวรอบ 205 หาย');
   if(stat)return o;
   /* ระหว่างเล่น: เสียงน้ำเดือดต้องตรงกับสภาพกา (ผิดต่อเนื่องเกิน 2.5 วินาทีจึงฟ้อง ตัวเดินเวลาปรับเองทุกครึ่งวินาที) */
   const now=Date.now(),w=blOn();
   if((BL&&!w)||(!BL&&w&&KN.buf[BLN]&&HOOK.eng2&&HOOK.eng2.c())){if(!blBadT)blBadT=now;else if(now-blBadT>2500)o.push(BL?'เสียงร้าน: เสียงน้ำเดือดค้างทั้งที่ไม่มีกาเดือด':'เสียงร้าน: น้ำเดือดแล้วแต่ไม่มีเสียงน้ำเดือด')}else blBadT=0;
   if(SES){const cap=sesCap(),seen={};let bs=0;SES.cust.forEach(c=>{if(!Number.isInteger(c.seat)||c.seat<0||c.seat>=cap||seen[c.seat])bs++;seen[c.seat]=1});if(bs)o.push('เสียงร้าน: ที่นั่งของลูกค้าผิดหรือซ้ำกัน '+bs+' คน')}
   /* เสียงของแผงชาต้องพร้อมหลังอยู่ในโรงน้ำชาเกิน 15 วินาที ฟ้องเฉพาะตอนคิวถอดรหัสว่างแล้ว (เครื่องช้ายังถอดอยู่ไม่ถือว่าเสีย) */
   const z=zNow();if(z&&z.id===ZT&&KN.done&&AU.KQ){if(!inT)inT=now;else if(now-inT>15000&&!AU.KQ.busy&&!AU.KQ.q.length){const ms=teaMiss();if(ms.length)o.push('เสียงร้าน: เสียงของโรงน้ำชายังไม่ได้ถอดรหัส '+ms.length+' ไฟล์')}}else inT=0;
   /* ดนตรี: ตัวเลือกทำนองทำงานทุก 0.1 วินาที เพิ่งย้ายตัวมาจากหมู่บ้านแล้วตัวตรวจมาถึงก่อนจะเห็นทำนองเดิมได้ชั่วครู่ จึงฟ้องเมื่อยังผิดอยู่ในการตรวจครั้งถัดไป (ห่างกันอย่างน้อย 1 วินาที) */
   if(z&&z.rj&&AU.MUS&&AU.MUS.want==='village'){if(!musBadT)musBadT=now;else if(now-musBadT>1000)o.push('เสียงร้าน: ดนตรีบนดาวนี้ยังเป็นทำนองหมู่บ้าน ไม่ใช่ทำนองของ'+(z.id===ZT?'โรงน้ำชา':CN))}else musBadT=0;
   lv5Scan(4);lv5Bad().forEach(x=>o.push(x));
   {const mR=S5.mt.filter(t=>now-t<60000).length,pR=S5.pt.filter(t=>now-t<60000).length;if(mR>=10&&!pR)o.push('เสียงร้าน: หนึ่งนาทีที่ผ่านมาเสียงร้านไม่ดังเลย '+mR+' ครั้ง')}
   if(S5.play>=5&&!S5.tx)o.push('เสียงร้าน: เสียงร้านดังแล้ว '+S5.play+' ครั้ง แต่ไม่ได้ส่งให้คนรอบตัวได้ยินเลย');
  }catch(e){o.push('เสียงร้าน: ตัวตรวจพัง '+e.message)}return o};
 CHK.push(()=>s5Bad(false));
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{s5Bad(true).forEach(x=>is.push(x));const T=NB5.concat(GL5,HOW,Object.keys(S5TH).map(k=>S5TH[k]));if(T.some(t=>typeof t!=='string'||!t.trim()||/undefined|NaN/.test(t)))is.push('เสียงร้าน: ข้อความข่าว คู่มือ หรือวิธีเล่นเสีย');if(/นิยาย/.test(T.join(' ')))is.push('เสียงร้าน: มีคำต้องห้ามในข่าว คู่มือ หรือวิธีเล่น');
   Object.keys(S5N).forEach(k=>{if(!S5TH[k])is.push('เสียงร้าน: ชุด '+k+' ไม่มีคำบอกหน้าที่')})}catch(e){is.push('เสียงร้าน: ตัวตรวจตอนเริ่มพัง '+e.message)}});
 /* ตัวซ่อม: เสียงน้ำเดือดค้างหรือหาย ปรับให้ตรง ที่นั่งผิดจัดใหม่ เสียงของโรงน้ำชาที่ค้างไม่ถอดรหัสสั่งถอดใหม่ คู่มือหายใส่คืน */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const F2=(c,t)=>{Q.fix++;fx.push([c,t])},now=Date.now();
   if(blBadT&&now-blBadT>2500){const had=!!BL;blSync();blBadT=0;F2('s5bl',had?'ปิดเสียงน้ำเดือดที่ค้าง':'เปิดเสียงน้ำเดือดที่หาย')}
   if(SES){const cap=sesCap(),seen={};let bad=0;SES.cust.forEach(c=>{if(!Number.isInteger(c.seat)||c.seat<0||c.seat>=cap||seen[c.seat])bad=1;seen[c.seat]=1});if(bad){SES.cust.forEach((c,i)=>{c.seat=i<cap?i:0});F2('s5seat','จัดที่นั่งของลูกค้าแผงชาใหม่')}}
   const AU=window.__AUDIO,z=zNow();if(AU&&AU.KN&&AU.KN.done&&AU.KQ&&!AU.KQ.busy&&!AU.KQ.q.length&&z&&z.id===ZT&&inT&&now-inT>15000){const ms=teaMiss();if(ms.length){ms.forEach(n=>{try{AU.knWant(n,1)}catch(e){}});F2('s5dec','สั่งถอดรหัสเสียงของโรงน้ำชาที่ค้าง '+ms.length+' ไฟล์')}}
   if(gPut5())F2('s5u','คืนคู่มือเสียงร้าน');
  }catch(e){er('ตัวซ่อมเสียงร้าน',e)}});
 Q.S5={S5,S5N,S5TH,names:s5Names,bad:s5Bad,seatFree,seatPan,blOn,blWant,blSync,blStop,bl:()=>BL?{lv:BL.lv,t:BL.t}:null,TEAK,CITYK,teaMiss,LV5,lv5Scan,lv5Bad,fxs,VO,brewTail,GT5,GL5,NB5,STEPW,SIPX,TEAL,BLN};
 Q.T={D,audit,REC,STEP,rank,work,fish,counter,front,frontDo,brewDo,sesEnd,SND,CODE,cross,book,gateV,gateC,needList,VG,ARR,DR,ZC,ZT,st:()=>({SES,FI}),auditO,mig,DEF,GK,XK,GN,MK,WK,EAT,BT,KC,SVC,PT,enc,dec,sumOf,winOf,lotKey,credit,pollAll,pubNow,recover,market,guild,manage,shelf,buy,buyNpc,NPCS,eat,useMenu,opAdd,opTake,opPrice,opClose,bzTick,colTick,itN,pMin,pMax,pDef,FEE,TFL,TFS,TFF,tfTick,tfStep,tfBuy,tfTalk,tfList,tfEatTown,stallHas,maxP,wealth,flv,frGain,dayN,labor,hireTick,hireCalc,hirePay,hRate,HK,upOf,capOf,UPG,EV,EVK,evOn,isReg,regN,FAV,REGN,PER,WLT,FLV};
})()}catch(e){console.error('R202',e);try{bugLog('รอบ 202','ตั้งดาวเหรินเจียนไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002460]

//#region [game 002480] รอบ 204 (5 ธ.ค. 2569 ผู้บงการสั่ง "ไปค้นเสียงในเว็บฟรี แล้วก็เสียงพื้นใหม่ด้วย เสียง…
/* ===== รอบ 204 (5 ธ.ค. 2569 ผู้บงการสั่ง "ไปค้นเสียงในเว็บฟรี แล้วก็เสียงพื้นใหม่ด้วย เสียงมันแปลกๆ") เสียงเท้าก้าวเต็มทั้งก้าว
   สาเหตุที่พบ: ตั้งแต่รอบ 188 ถึง 189 เสียงเท้าบนใบไม้แห้ง ใบไม้แห้งกรอบ พื้นป่า และในน้ำ เป็นเศษที่ตัดจากไฟล์ยาว เหลือ 0.04 ถึง 0.19 วินาที (ไฟล์ต้นฉบับยาว 0.35 ถึง 0.85 วินาที) พื้นป่าเบากว่าพื้นอื่นราว 9 เดซิเบล
   เสียงในน้ำตัดจากไฟล์ water rocks ซึ่งไม่ใช่เสียงเท้า เสียงเท้าดินและหญ้าไม่ได้ถอดรหัสไว้ล่วงหน้า ก้าวแรกจึงเงียบได้ และรอบ 203 กดค้างเดินบนโทรศัพท์ 0.17 วินาทีต่อก้าว ตรงกับเส้นแบ่งเดินเร็วพอดี ความดังจึงสลับไปมา
   พื้นไม้ในนครของดินแดนใจกลางและโรงน้ำชาดาวเหรินเจียน 5 แบบ ใช้เสียงเท้า Kenney ยาว 0.07 ถึง 0.2 วินาที ดังกว่าพื้นอื่น 6 ถึง 10 เดซิเบล เปลี่ยนเป็นชุดรองเท้าบนพื้นไม้จริงชุดเดียวกับพื้นในอาคาร พื้นปูนและพรมลดความดังให้เท่าพื้นอื่น (ตารางพื้นของรอบ 77)
   ตัวโค้ดเสียงเท้าแก้ที่ต้นฉบับ ไม่ห่อทับ (หัวข้อ FOOT: FT204 ftN FT ตัวเลือกชุดของกฎหมวด 30 stepPlay knEagerList KNBY KN_TOTAL) ไฟล์เสียงใหม่ 45 ไฟล์ฝังในชุดเสียงหลัก (sfxpack)
   บล็อกนี้มีเฉพาะ ตัวตรวจ CHK ตัวซ่อม __R5FXH ตัวตรวจตอนเริ่ม __R5DGH ข่าว F5 และคู่มือ U
   ไม่มีช่องใหม่ในเซฟ ไม่มีปุ่มใหม่ ไม่มีคำสั่งใหม่ใน MAIN ไม่มีช่องใหม่ในฐานข้อมูล ไม่มีไฟล์ .bin ใหม่ ===== */
try{(()=>{
 const Q=window.__FT204={v:204,err:0,fix:0,last:''};
 const er=(w,e)=>{Q.err++;Q.last=w+' '+((e&&e.message)||e);try{bugLog('รอบ 204',Q.last)}catch(x){}};
 const WANT={dirt:8,grass:8,leaves:8,dryleaf:8,woods:8,water:5,wade:5,splash:6};
 const TH={dirt:'ดิน',grass:'หญ้า',leaves:'ใบไม้แห้ง',dryleaf:'ใบไม้แห้งกรอบ',woods:'พื้นป่า',water:'น้ำตื้น',wade:'น้ำกระเซ็นตอนลุยน้ำ',splash:'น้ำกระเซ็นตอนก้าวลงน้ำ'};
 const NEWN=/^r_st_(dirt|grass|leaves|dryleaf|woods|water)_2\d\d$/;
 const AU=()=>window.__AUDIO;
 /* พื้นในนคร: [ชุดเสียงเท้า, ความดัง] สำเนาของตารางพื้นรอบ 77 ที่แก้ในรอบนี้ ให้ตัวตรวจและตัวซ่อมเทียบ */
 const CITY={'พื้นไม้เรือนแพ':['wood',.56],'พื้นไม้โรงเตี๊ยม':['wood',.56],'พื้นไม้สำนักยันต์':['wood',.54],'พื้นไม้หอโอสถ':['wood',.54],'พื้นไม้หอการค้า':['wood',.54],'พื้นปูนโรงหลอม':['street77',.36],'พื้นปูนโรงกลั่น':['street77',.36],'พรมห้องประมูล':['carpet77',.3]};
 /* ตัววัดเสียงที่เล่นจริง: วัดความดัง (ค่าสูงสุดของช่วง 50 มิลลิวินาที หน่วยเดซิเบล) และความยาวของไฟล์เสียงเท้าที่ถอดรหัสแล้ว ครั้งเดียวต่อไฟล์ รอบละไม่เกิน 8 ไฟล์ เริ่มวัดหลังชุดเสียงหลักถอดรหัสเสร็จ
    แล้วคิดความดังที่ได้ยินจริงของแต่ละพื้น (ค่ากลางของชุด บวกความดังของพื้น) พื้นไหนต่างจากค่ากลางของทุกพื้นเกิน 6 เดซิเบล หรือมีไฟล์สั้นกว่า 0.2 วินาที ตัวตรวจฟ้อง */
 const LV={},HARD={street77:1,carpet77:1,m5con1:1,m5con2:1,m5con4:1,m5con5:1,m5con6:1,m5con10:1,m5cem:1,m5sgr:1,m5grv:1,m5til1:1,m5til2:1,m5til3:1,m5hwd:1,m5met:1,m5crp:1,m5wod:1,m5dek:1,m5mat:1,};/* รอบ 226: ชุดเสียงเท้าของโลกปัจจุบัน 18 ชุด = ก้าวเดี่ยวที่บันทึกมาเป็นก้าวละไฟล์ (ชุดเสียงที่ผู้บงการส่งมา) ตัดเฉพาะช่วงเงียบหัวท้าย ยาวสั้นตามธรรมชาติ ไม่ใช่เศษที่ตัดจากไฟล์ยาว *//* HARD = พื้นแข็งและพรม เสียงกระทบสั้นตามธรรมชาติของไฟล์ ไม่ใช่เศษที่ตัดจากไฟล์ยาว */
 const lvOne=b=>{const d=b.getChannelData(0),n=d.length,w=Math.max(1,Math.floor(b.sampleRate*.05));let s=0,best=0;/* ผลรวมกำลังสองแบบหน้าต่างเลื่อน ไม่จองหน่วยความจำเพิ่ม */
  if(n<=w){for(let i=0;i<n;i++)s+=d[i]*d[i];best=s/Math.max(1,n)}else{for(let i=0;i<w;i++)s+=d[i]*d[i];best=s;for(let i=w;i<n;i++){s+=d[i]*d[i]-d[i-w]*d[i-w];if(s>best)best=s}best/=w}
  return 10*Math.log10(Math.max(best,1e-12))};
 const lvScan=max=>{let c=0;try{const U=AU();if(!U||!U.KN||!U.KN.pack||!U.FSURF||!U.FT)return 0;const seen={};Object.keys(U.FSURF).forEach(k=>{const P=U.FSURF[k];(U.FT[P&&P.set]||[]).forEach(n=>{if(c>=max||seen[n])return;seen[n]=1;const b=U.KN.buf[n];if(b&&LV[n]===undefined){LV[n]=[Math.round(lvOne(b)*10)/10,b.duration];c++}})})}catch(e){er('วัดความดัง',e)}return c};
 const lvEff=()=>{const eff={},U=AU(),md=a=>{a=a.slice().sort((x,y)=>x-y);return a[Math.floor(a.length/2)]};if(!U||!U.FSURF||!U.FT)return eff;Object.keys(U.FSURF).forEach(k=>{const P=U.FSURF[k],L=U.FT[P&&P.set]||[];if(!P||!L.length||!(P.g>0))return;const M=L.map(n=>LV[n]).filter(Boolean);if(M.length>=Math.min(3,L.length))eff[k]=Math.round((md(M.map(x=>x[0]))+20*Math.log10(P.g))*10)/10});return eff};
 const lvBad=()=>{const o=[];try{const U=AU();if(!U||!U.KN||!U.KN.pack||!U.FSURF||!U.FT)return o;const sd={};
   Object.keys(U.FSURF).forEach(k=>{const P=U.FSURF[k],L=U.FT[P&&P.set]||[];if(!P||HARD[P.set]||sd[P.set])return;const sh=L.filter(n=>LV[n]&&LV[n][1]<.2);if(sh.length){sd[P.set]=1;o.push('รอบ 204: เสียงเท้าชุด '+P.set+' (พื้น '+k+') มีไฟล์สั้นกว่า 0.2 วินาที '+sh.length+' ไฟล์ เป็นเศษเสียง ไม่ใช่ก้าวเต็ม')}});
   const eff=lvEff(),ks=Object.keys(eff);if(ks.length>=8){const a=ks.map(k=>eff[k]).sort((x,y)=>x-y),c=a[Math.floor(a.length/2)];ks.forEach(k=>{const dl=eff[k]-c;if(Math.abs(dl)>6)o.push('รอบ 204: เสียงเท้าของพื้น '+k+(dl>0?' ดังกว่า':' เบากว่า')+'พื้นอื่น '+Math.round(Math.abs(dl))+' เดซิเบล')})}
  }catch(e){o.push('รอบ 204 ตัววัดความดังพัง '+e.message)}return o};
 Q.lv=LV;Q.lvScan=lvScan;Q.lvEff=lvEff;Q.lvBad=lvBad;Q.city=CITY;
 /* ข่าว F5 */
 const NB=['เสียงเดินบนพื้นดิน หญ้า ใบไม้แห้ง ใบไม้แห้งกรอบ และพื้นป่า เปลี่ยนเป็นเสียงก้าวเต็มทั้งก้าว เดิมบางพื้นได้ยินแค่เศษเสียงสั้นๆ และเบากว่าพื้นอื่น',
  'เสียงเดินในน้ำตื้นกลับมาเป็นเสียงเท้าย่ำน้ำจริง ก้าวแรกที่ลงน้ำมีเสียงน้ำกระเซ็นเต็มเสียง',
  'ทุกพื้นดังเท่ากันแล้ว เดินจากดินเข้าป่าหรือลงน้ำ เสียงเท้าไม่วูบเบา',
  'เสียงเท้าพร้อมตั้งแต่ก้าวแรก ไม่มีก้าวเงียบตอนเพิ่งเข้าเกมหรือเพิ่งเปลี่ยนที่',
  'บนโทรศัพท์ กดค้างปุ่มเดินแล้วเสียงเท้าดังสม่ำเสมอ ไม่ดังสลับเบาทีละก้าว',
  'พื้นไม้ในโรงน้ำชา โรงเตี๊ยม หอโอสถ หอการค้า สำนักยันต์ และเรือนแพ เปลี่ยนเป็นเสียงรองเท้าบนพื้นไม้จริง เดิมเป็นเสียงกระแทกสั้นและดังกว่าพื้นอื่นมาก พื้นปูนโรงหลอม โรงกลั่น และพรมห้องประมูล ดังเท่าพื้นอื่นแล้ว',
  'พื้นหิน กรวด โคลน ทราย หิมะ พงหญ้าสูง และพื้นไม้ในอาคารทั่วไป ใช้เสียงเดิม'];
 try{if(!NEWS.some(n=>n&&n.gd==='r204'))NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-12-05',c:[C_FIX],gd:'r204',h:'เสียงเดินชุดใหม่ ก้าวเต็มทั้งก้าว ดังเท่ากันทุกพื้น รอบ 204',b:NB.slice()})}catch(e){er('ข่าว',e)}
 /* คู่มือ U */
 const GT='เสียงเดินตามพื้น รอบ 204',GLN=['เสียงเท้าเปลี่ยนตามพื้นที่เหยียบจริง ดินอัดแน่น หญ้า ใบไม้แห้ง พื้นป่า กรวด หิน ไม้ โคลน ทราย หิมะ และน้ำตื้น',
  'เดินหนึ่งก้าว มีเสียงเท้าหนึ่งครั้ง กดเดินทีละก้าวจะได้ยินเสียงก้าวเต็มทั้งก้าว',
  'กดค้างเดินเร็ว ก้าวใหม่ตัดหางเสียงของก้าวเก่า เสียงเท้าจึงไม่ทับกัน',
  'ฟังเสียงเท้าเพื่อรู้ว่ายืนอยู่บนพื้นแบบไหน เสียงใบไม้กรอบแปลว่าเข้าชายป่าแล้ว เสียงน้ำกระเซ็นแปลว่าลงลำธารแล้ว',
  'ริมน้ำเป็นพื้นโคลนก่อน ก้าวแรกที่ลงน้ำมีเสียงน้ำกระเซ็นแรงหนึ่งครั้ง เดินในน้ำเป็นเสียงเท้าย่ำน้ำ บางก้าวมีน้ำกระเซ็นซ้อน',
  'ขี่กระบี่เหาะอยู่ ไม่มีเสียงเท้า ได้ยินเสียงลมแทน'];
 const gOpen=()=>{try{menu('คู่มือ '+GT,GLN.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x&&x.back)return A.guide();say(x?x.t:'',1)}})}catch(e){er('เปิดคู่มือ',e)}};
 const gPut=()=>{let f=0;try{const O=window.__GOPEN=window.__GOPEN||{};if(O.r204!==gOpen){O.r204=gOpen;f++}}catch(e){er('คู่มือละเอียด',e)}try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===GT)){G.unshift([GT,GLN.slice()]);f++}}catch(e){er('คู่มือ',e)}return f};
 gPut();
 /* ตัวตรวจ: stat = ตรวจเฉพาะตารางและข้อมูลไฟล์ (ตอนเริ่ม) ไม่ตรวจเสียงที่ถอดรหัสแล้ว */
 const bad=stat=>{const o=[];try{
   const U=AU();if(!U||!U.FT||!U.FT204||!U.KN||!U.KNBY){o.push('รอบ 204: ระบบเสียงเท้าไม่พร้อม');return o}
   const F=U.FT204,KN=U.KN,seen={};
   if(Object.keys(F).length!==Object.keys(WANT).length)o.push('รอบ 204: ตารางชุดเสียงเท้าก้าวเต็มมีจำนวนชุดผิด');
   Object.keys(WANT).forEach(k=>{const L=F[k];
    if(!Array.isArray(L)||L.length!==WANT[k]||L.some(n=>typeof n!=='string'||!n)){o.push('รอบ 204: ชุดเสียงเท้า '+TH[k]+' จำนวนไฟล์ผิด');return}
    L.forEach(n=>{if(seen[n])o.push('รอบ 204: ไฟล์เสียงเท้า '+n+' อยู่สองชุด');seen[n]=1});
    if(!KN.pack)return;
    L.forEach(n=>{if(!KN.url[n]){o.push('รอบ 204: ไม่มีไฟล์เสียงเท้า '+n);return}
     if(!KN.bytes[n])o.push('รอบ 204: เสียงเท้า '+n+' ไม่ได้ฝังในชุดเสียงหลัก ก้าวแรกอาจเงียบ');
     if(typeof U.KNBY[n]!=='string'||!U.KNBY[n].trim())o.push('รอบ 204: เสียงเท้า '+n+' ไม่มีบันทึกที่มา');
     const d=+KN.dur[n];if(!(d>=.2&&d<=.9))o.push('รอบ 204: เสียงเท้า '+n+' ยาวผิดปกติ ('+d+' วินาที ก้าวเต็มต้องยาว 0.2 ถึง 0.9)');
     if(!stat&&KN.buf[n]){const bd=KN.buf[n].duration;if(!(bd>=.2&&bd<=.95))o.push('รอบ 204: เสียงเท้า '+n+' ถอดรหัสแล้วยาวผิดปกติ ('+(Math.round(bd*1000)/1000)+' วินาที)')}});
    if(k!=='wade'&&k!=='splash'&&L.some(n=>!NEWN.test(n)))o.push('รอบ 204: ชุดเสียงเท้า '+TH[k]+' มีไฟล์ที่ไม่ใช่ก้าวเต็มของรอบ 204');
    const A=U.FT[k];if(!Array.isArray(A)||A.length!==L.length||A.some((n,i)=>n!==L[i]))o.push('รอบ 204: ชุดเสียงเท้า '+TH[k]+' ที่ใช้จริงไม่ตรงกับชุดก้าวเต็ม');});
   if(!stat&&KN.pack&&KN.done&&U.KQ){const ms=[];Object.keys(WANT).forEach(k=>(F[k]||[]).forEach(n=>{if(KN.url[n]&&!KN.buf[n]&&!((U.KQ.fail[n]||0)>=3))ms.push(n)}));if(ms.length)o.push('รอบ 204: เสียงเท้าก้าวเต็มยังไม่ได้ถอดรหัส '+ms.length+' ไฟล์ ทั้งที่ชุดหลักถอดเสร็จแล้ว')}
   Object.keys(CITY).forEach(k=>{const P=U.FSURF&&U.FSURF[k];if(!P||P.set!==CITY[k][0]||P.g!==CITY[k][1])o.push('รอบ 204: พื้น '+k+' ไม่ได้ใช้ชุดเสียงเท้าหรือความดังตามตารางรอบ 204');else if(!Array.isArray(U.FT[P.set])||!U.FT[P.set].length)o.push('รอบ 204: พื้น '+k+' ชี้ไปชุดเสียงเท้าที่ว่าง')});
   if(U.FSURF)Object.keys(U.FSURF).forEach(k=>{const P=U.FSURF[k];if(P&&(P.set==='pier77'||P.set==='hall77'))o.push('รอบ 204: พื้น '+k+' ยังใช้เสียงเท้าสั้นและดังเกินของชุดเดิม')});
   if(!stat){if(KN.done)lvScan(8);/* วัดหลังชุดหลักถอดรหัสเสร็จ ไม่แย่งเวลาช่วงเปิดเกม */lvBad().forEach(x=>o.push(x))}
   if(!NEWS.some(n=>n&&n.gd==='r204'))o.push('รอบ 204: ข่าวของรอบหาย');
   if(Array.isArray(window.__GDX)&&!window.__GDX.some(x=>x&&x[0]===GT))o.push('รอบ 204: คู่มือเสียงเดินหาย');
   if(!window.__GOPEN||window.__GOPEN.r204!==gOpen)o.push('รอบ 204: คู่มือละเอียดของข่าวรอบ 204 หาย');
   if(Q.err>5)o.push('รอบ 204: ระบบเสียงเท้าผิดพลาด '+Q.err+' ครั้ง ล่าสุด '+Q.last);
  }catch(e){o.push('รอบ 204 ตัวตรวจพัง '+e.message)}
  return o};
 Q.bad=bad;
 CHK.push(()=>bad(false));
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{bad(true).forEach(x=>is.push(x));if(NB.concat(GLN).some(t=>typeof t!=='string'||!t.trim()||/undefined|NaN/.test(t)))is.push('รอบ 204: ข้อความข่าวหรือคู่มือเสีย');if(/นิยาย/.test(NB.concat(GLN).join(' ')))is.push('รอบ 204: มีคำต้องห้ามในข่าวหรือคู่มือ')}catch(e){is.push('รอบ 204 ตัวตรวจตอนเริ่มพัง '+e.message)}});
 /* ตัวซ่อม: ชุดที่ใช้จริงผิดไปจากชุดก้าวเต็ม คืนชุดให้ (เฉพาะเมื่อไฟล์ของชุดอยู่ครบ) เสียงที่ค้างไม่ถอดรหัส สั่งถอดใหม่ คู่มือหาย ใส่คืน */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{
   const U=AU();if(!U||!U.FT||!U.FT204||!U.KN||!U.KN.pack)return;const F=U.FT204,KN=U.KN,F2=(c,t)=>{Q.fix++;fx.push([c,t])};
   Object.keys(WANT).forEach(k=>{const L=F[k];if(!Array.isArray(L)||L.length!==WANT[k]||!L.every(n=>KN.url[n]))return;
    const A=U.FT[k];if(!Array.isArray(A)){U.FT[k]=L.slice();F2('f204'+k,'คืนชุดเสียงเท้า '+TH[k]);return}
    if(A.length!==L.length||A.some((n,i)=>n!==L[i])){A.length=0;L.forEach(n=>A.push(n));F2('f204'+k,'คืนชุดเสียงเท้า '+TH[k]+' เป็นชุดก้าวเต็ม')}});
   if(U.FSURF)Object.keys(CITY).forEach(k=>{const P=U.FSURF[k];if(!P){U.FSURF[k]={set:CITY[k][0],r:1,g:CITY[k][1]};F2('f204c','คืนพื้น '+k);return}if(P.set!==CITY[k][0]||P.g!==CITY[k][1]){P.set=CITY[k][0];P.g=CITY[k][1];F2('f204c','คืนชุดเสียงเท้าและความดังของพื้น '+k)}});
   if(KN.done&&U.KQ&&typeof U.knWant==='function'){const ms=[];Object.keys(WANT).forEach(k=>(F[k]||[]).forEach(n=>{if(KN.url[n]&&!KN.buf[n]&&!((U.KQ.fail[n]||0)>=3))ms.push(n)}));if(ms.length){U.knWant(ms,1);F2('f204d','สั่งถอดรหัสเสียงเท้าก้าวเต็มที่ค้าง '+ms.length+' ไฟล์')}}
   if(gPut())F2('f204u','คืนคู่มือเสียงเดิน');
  }catch(e){er('ตัวซ่อม',e)}});
})()}catch(e){console.error('R204',e);try{bugLog('รอบ 204','ตั้งระบบไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002480]

//#region [game 002750] รอบ 222 ส่วนที่ 1 (12 ธ.ค. 2569) เสียงแชทและเสียงผู้เล่นเข้าออกชุดใหม่ 9 เสียง ผู้บง…
/* ===== รอบ 222 ส่วนที่ 1 (12 ธ.ค. 2569) เสียงแชทและเสียงผู้เล่นเข้าออกชุดใหม่ 9 เสียง ผู้บงการฟังแล้วเลือกเองทุกเสียงจากหน้าฟังเลือก
   ไฟล์ฝังในชุดเสียงหลัก (r_lnon_1 r_lnoff_1 r_lnsw_1 r_lnrw_1 r_lnsm_1 r_lnrm_1 r_lnsp_1 r_lnrp_1 r_lnst_1) ผูกหน้าที่ผ่านข้อมูล knb ของรายการ sfx189 (ตัวผูกเดิมของรอบ 189 อ่านเอง)
   หน้าที่ใหม่ chatt = ส่งข้อความติดต่อทีมงาน (เดิมใช้ chatp ร่วมกับส่งข้อความส่วนตัว) / plon ploff = ผู้เล่นคนอื่นเข้าและออกจากเกม (เดิมใช้ online ร่วมกับอินเทอร์เน็ตกลับมา และ logout ร่วมกับออกจากเกม F10 ของเราเอง)
   online offline logout คงเสียงเดิม หน้าที่ใหม่อยู่ในตาราง ROLE KNB NCAT ACT_EXEMPT และป้ายคลังเสียงแล้ว
   ทุกหน้าที่ใช้เสียงไม่ซ้ำกัน (กฎเสียงแชท 15 พ.ย. 2569) บล็อกนี้มีแค่ ข่าว F5 คู่มือ U ตัวตรวจ CHK ตัวซ่อม __R5FXH และตัวตรวจตอนเริ่ม __R5DGH ===== */
try{(()=>{const AU=()=>window.__AUDIO||{};const EXP={"plon": "r_lnon_1", "ploff": "r_lnoff_1", "chat": "r_lnsw_1", "chatin": "r_lnrw_1", "chatm": "r_lncm_1", "chatinm": "r_lnrm_1", "chatp": "r_chs_p_1", "chatinp": "r_lnrp_1", "chatt": "r_lnst_1"};
 const L=['เสียงแจ้งเตือนชุดใหม่ 9 เสียง: ผู้เล่นคนอื่นเข้าเกม ผู้เล่นคนอื่นออกจากเกม ส่งและได้รับข้อความแชทโลก ส่งและได้รับข้อความแชทแผนที่ ส่งและได้รับข้อความส่วนตัว และส่งข้อความติดต่อทีมงาน',
  'ทุกช่องใช้เสียงไม่ซ้ำกัน ฟังแล้วรู้ทันทีว่าข้อความมาจากช่องไหน',
  'การส่งข้อความติดต่อทีมงานมีเสียงของตัวเองแล้ว เดิมใช้เสียงเดียวกับการส่งข้อความส่วนตัว ทีมงานตอบกลับเป็นข้อความส่วนตัวเหมือนเดิม',
  'ปิดเสียงแจ้งเตือนรายอย่างได้ที่ F6 แล้วเลือกตั้งค่าเสียงแจ้งเตือน'];
 const TT='เสียงแชทและเสียงผู้เล่นเข้าออก รอบ 222',H22='เสียงแชทและเสียงผู้เล่นเข้าออกชุดใหม่ รอบ 222';
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r222=GL}catch(e){}
 const gOpen=()=>{try{menu('คู่มือรอบ 222 เสียงแชทและเสียงผู้เล่นเข้าออก',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}};
 const gPut=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r222!==gOpen){G0.r222=gOpen;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===TT)){G.unshift([TT,L.slice()]);f++}}catch(e){}return f};
 /* ข่าว F5 อยู่บนสุด: ข่าวของโลกปัจจุบันลงทีหลังได้ จึงเลื่อนข่าวรอบ 222 ขึ้นเองเงียบๆ ทุก 3 วินาที ไม่นับเป็นการซ่อม (ข่าวรอบใหม่กว่าที่ขึ้นต้น r222 อยู่เหนือได้) */
 const NEWER=g=>/^r222[a-z]$/.test(String(g||''))||/^r2(2[3-9]|[3-9]\d)/.test(String(g||''));/* รอบ 223: ข่าวรอบที่ใหม่กว่าอยู่เหนือได้ */
 const nOk=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const o=NEWS.find(n=>n&&n.gd==='r222');return !!o&&!NEWS.some(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)&&n.id>=o.id)};
 const nPut=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return 0;const o=NEWS.find(n=>n&&n.gd==='r222'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)?n.id:0));
   if(!o){NEWS.push({id:mx+1,d:'2026-12-12',c:[C_SYS],gd:'r222',h:H22,b:L.slice()});return 'add'}if(!(o.id>mx)){o.id=mx+1;return 'up'}return 0}catch(e){return 0}};
 gPut();nPut();setTimeout(()=>{try{gPut()}catch(e){}},4000);const NT=setInterval(()=>{try{nPut()}catch(e){}},3000);
 const got=r=>{const R=(AU().ROLE||{})[r];return R&&Array.isArray(R.kn)?R.kn.map(e=>e&&e.kn):null};
 const badR=()=>{const K=AU().KN;if(!K||!K.pack)return [];return Object.keys(EXP).filter(r=>{const g=got(r);return !g||g.length!==1||g[0]!==EXP[r]||!K.url[EXP[r]]})};
 let wBad=0;
 const chk=()=>{const o=[];try{const K=AU().KN;if(!K||!K.pack)return o;
   const b=badR();if(b.length)o.push('รอบ 222: เสียงแชทหรือเสียงผู้เล่นเข้าออกผูกผิด '+b.length+' หน้าที่ เช่น '+b.slice(0,3).join(' '));
   const fs=Object.values(EXP);if(new Set(fs).size!==fs.length)o.push('รอบ 222: เสียงแชทซ้ำกันเอง');
   const gok=!!window.__GOPEN&&window.__GOPEN.r222===gOpen&&(!Array.isArray(window.__GDX)||window.__GDX.some(y=>y&&y[0]===TT));
   const nok=typeof NEWS==='undefined'||!Array.isArray(NEWS)||nOk();
   if(gok&&nok)wBad=0;else{if(!wBad)wBad=Date.now();if(Date.now()-wBad>10000){if(!nok)o.push('รอบ 222: ข่าว F5 ของรอบ 222 ไม่อยู่บนสุด');if(!gok)o.push('รอบ 222: ไม่มีคู่มือละเอียดเสียงแชท')}}
  }catch(e){o.push('รอบ 222 ตัวตรวจเสียงแชทพัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 222 ตัวตรวจเสียงแชทพัง '+e.message]}});
 /* ตัวซ่อม: หน้าที่ที่ผูกเสียงผิดไปจากที่ผู้บงการเลือก ผูกคืน (แบบเดียวกับตัวซ่อมรอบ 95) ใส่ข่าวและคู่มือคืนเมื่อหาย */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const U=AU(),K=U.KN,RO=U.ROLE;if(!K||!K.pack||!RO)return;const b=badR();let n=0;
   b.forEach(r=>{const f=EXP[r],R=RO[r];if(!R||!K.url[f])return;R.kn=[{u:K.url[f],d:K.dur[f],kn:f,kg:1}];R.urls=[];R.vars=[];n++});
   if(n)fx.push(['r222c','ผูกเสียงแชทและเสียงผู้เล่นเข้าออกคืน '+n+' หน้าที่']);if(nPut()==='add')fx.push(['r222n','ใส่ข่าว F5 รอบ 222 คืน']);if(gPut())fx.push(['r222g','ใส่คู่มือรอบ 222 คืน'])}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m))});
 window.__R222C={chk,badR,nPut,nOk,gPut,gOpen,EXP,NT};
})()}catch(e){console.error('R222C',e);try{bugLog('รอบ 222','เสียงแชทชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}
/* ===== รอบ 222 ส่วนที่ 2 (12 ธ.ค. 2569) เสียงร้องของอสูร ชุดที่ 1 จากชุดเสียงที่ผู้บงการส่งมา: อสูร 55 ชนิดได้เสียงของตัวเองเพิ่ม 105 เสียง
   ไฟล์เสียงอยู่ท้ายชุดเสียงประจำ sfx222a.bin (= sfx189a.bin ทุกไบต์ ต่อท้ายด้วยเสียงใหม่ โหลดก่อนเข้าเกมเหมือนเดิม)
   ข้อมูลอยู่ในรายการ sfx189: mv (อสูร หน้าที่ รหัส) al (ชื่อแฝง เสียงจริง) vok (หน้าที่ ต้นฉบับ) by (ที่มา) v222 (รายการที่รอบนี้ใส่ [อสูร, หน้าที่, รหัส, เสียงจริง])
   หน้าที่ตามชื่อไฟล์ต้นฉบับ: voice noise rosnando = ร้องประจำตัว / attack bater bash = จู่โจม / pain hurt apanhando = ร้องเจ็บ / death morreu = ร้องตอนตาย ชนิดสัตว์ตรงกับชื่ออสูร
   ไม่แตะหน้าที่ที่มีเสียงประจำอยู่แล้ว ไม่แก้ฟังก์ชันเดิม (mvPlay mvWant badMv fixMv ของรอบ 189 ถึง 191 ใช้ข้อมูลชุดใหม่ได้เอง)
   บล็อกนี้มีแค่ ข่าว F5 คู่มือ U ตัวตรวจ CHK ตัวซ่อม __R5FXH และตัวตรวจตอนเริ่ม __R5DGH ===== */
try{(()=>{const AU=()=>window.__AUDIO||{},X=()=>window.__SFXX189||{};
 const L=['อสูร 55 ชนิดได้เสียงร้องของตัวเองเพิ่ม 105 เสียง ทุกเสียงเป็นเสียงสัตว์จริงที่ตรงกับชนิดของอสูร เช่น สิงโตร้องเป็นเสียงสิงโต เสือดาวร้องเป็นเสียงเสือดาว หมีน้ำแข็งร้องเป็นเสียงหมีขั้วโลก',
  'อสูรที่ได้เสียงใหม่ ได้แก่ หมาป่า ราชาหมาป่ากลายพันธุ์ หมาป่าโลหิต หมี หมีน้ำแข็ง ราชสีห์ สิงโต เสือดาว งู หมูป่า วานร มังกร หุ่นศิลา ทหารและขุนพลวิญญาณ กระต่ายเขาเดียว และวิหคเพลิง แต่ละตัวได้เสียงร้อง เสียงจู่โจม เสียงร้องเจ็บ หรือเสียงร้องตอนตาย ฟังแล้วแยกได้ว่าตัวไหนอยู่ใกล้',
  'อสูรที่มีเสียงประจำของตัวเองอยู่แล้วยังใช้เสียงเดิม การกระทำที่ยังไม่มีเสียงของตัวเองใช้เสียงเดิมของตระกูลอสูรนั้น',
  'เสียงชุดนี้อยู่ในชุดเสียงที่โหลดก่อนเข้าเกม ครั้งแรกหลังอัปเดตเกมจะโหลดนานขึ้นเล็กน้อย ครั้งต่อไปเครื่องจำไว้แล้ว'];
 const TT='เสียงร้องของอสูร รอบ 222',H22='อสูร 55 ชนิดได้เสียงร้องของตัวเองเพิ่ม รอบ 222';
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r222b=GL}catch(e){}
 const gOpen=()=>{try{menu('คู่มือรอบ 222 เสียงร้องของอสูร',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}};
 const gPut=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r222b!==gOpen){G0.r222b=gOpen;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===TT)){G.unshift([TT,L.slice()]);f++}}catch(e){}return f};
 /* ข่าว F5 อยู่บนสุดเสมอ: ข่าวของโลกปัจจุบันลงทีหลังได้ (รอบ 200 ถึง 221 คิดเลขข่าวของตัวเองเมื่อเริ่มโลกปัจจุบัน) จึงเลื่อนข่าวรอบ 222 ขึ้นเองเงียบๆ ทุก 3 วินาที ไม่นับเป็นการซ่อม */
 const NEWER=g=>/^r222[c-z]$/.test(String(g||''))||/^r2(2[3-9]|[3-9]\d)/.test(String(g||''));/* รอบ 223: ข่าวรอบที่ใหม่กว่าอยู่เหนือได้ *//* ข่าวส่วนถัดไปของรอบ 222 อยู่เหนือได้ */
 const nOk=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const o=NEWS.find(n=>n&&n.gd==='r222b');return !!o&&!NEWS.some(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)&&n.id>=o.id)};
 const nPut=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return 0;const o=NEWS.find(n=>n&&n.gd==='r222b'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)?n.id:0));
   if(!o){NEWS.push({id:mx+1,d:'2026-12-12',c:[C_SYS],gd:'r222b',h:H22,b:L.slice()});return 'add'}if(!(o.id>mx)){o.id=mx+1;return 'up'}return 0}catch(e){return 0}};
 gPut();nPut();setTimeout(()=>{try{gPut()}catch(e){}},4000);const NT=setInterval(()=>{try{nPut()}catch(e){}},3000);
 let wBad=0;
 const chk=()=>{const o=[];try{const x=X(),M=x.man;if(!M)return o;const K=AU().KN||{},Q=window.__Q9MV||{},al=M.al||{},V=M.vok||{},E=(M.v222&&M.v222.a)||[],MX=window.__MVOX||{};
   if(!E.length){o.push('รอบ 222: ไม่มีรายการเสียงร้องอสูรชุดใหม่ในรายการเสียง');return o}
   if(!M.packs||!M.packs[0]||M.packs[0].f!=='sfx222a.bin')o.push('รอบ 222: ชุดเสียงประจำไม่ใช่ไฟล์ sfx222a.bin');
   const bad=[],lost=[],miss=[];
   E.forEach(r=>{const k=r[0],t=r[1],c=r[2],f=r[3];if(!MX[k]||al['r_'+c+'_1']!==f||!V[f]||V[f][0]!==t)bad.push(k+'.'+t);else if(!Q[k]||Q[k][t]!==c)lost.push(k+'.'+t);
    if(x.ok&&K.url&&(!K.url[f]||!K.url['r_'+c+'_1']))miss.push(k+'.'+t)});
   if(bad.length)o.push('รอบ 222: ข้อมูลเสียงร้องอสูรผิด '+bad.length+' เสียง เช่น '+bad.slice(0,3).join(' '));
   if(lost.length)o.push('รอบ 222: เสียงร้องอสูรชุดใหม่หายจากตาราง '+lost.length+' เสียง เช่น '+lost.slice(0,3).join(' '));
   if(miss.length)o.push('รอบ 222: ไฟล์เสียงร้องอสูรชุดใหม่ไม่อยู่ในคลังเสียง '+miss.length+' เสียง เช่น '+miss.slice(0,3).join(' '));
   const gok=!!window.__GOPEN&&window.__GOPEN.r222b===gOpen&&(!Array.isArray(window.__GDX)||window.__GDX.some(y=>y&&y[0]===TT));
   const nok=typeof NEWS==='undefined'||!Array.isArray(NEWS)||nOk();
   if(gok&&nok)wBad=0;else{if(!wBad)wBad=Date.now();if(Date.now()-wBad>10000){if(!nok)o.push('รอบ 222: ข่าว F5 เสียงร้องอสูรรอบ 222 ไม่อยู่บนสุด');if(!gok)o.push('รอบ 222: ไม่มีคู่มือละเอียดเสียงร้องอสูร')}}
  }catch(e){o.push('รอบ 222 ตัวตรวจพัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 222 ตัวตรวจพัง '+e.message]}});
 /* ตัวซ่อม: ใส่เสียงที่หายจากตารางคืน (เฉพาะเมื่อชื่อแฝงและหน้าที่ยังถูก) ใส่ข่าวและคู่มือคืนเมื่อหาย การเลื่อนข่าวขึ้นบนสุดตามปกติไม่นับเป็นการซ่อม */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const M=X().man;if(!M)return;const Q=window.__Q9MV,al=M.al||{},V=M.vok||{},E=(M.v222&&M.v222.a)||[];let n=0;
   if(Q&&typeof Q==='object')E.forEach(r=>{const k=r[0],t=r[1],c=r[2],f=r[3];if(al['r_'+c+'_1']===f&&V[f]&&V[f][0]===t&&(!Q[k]||Q[k][t]!==c)){(Q[k]=Q[k]||{})[t]=c;n++}});
   if(n)fx.push(['r222bmv','ใส่เสียงร้องอสูรชุดรอบ 222 คืน '+n+' เสียง']);if(nPut()==='add')fx.push(['r222bn','ใส่ข่าว F5 เสียงร้องอสูรรอบ 222 คืน']);if(gPut())fx.push(['r222bg','ใส่คู่มือเสียงร้องอสูรรอบ 222 คืน'])}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m))});
 window.__R222={chk,nPut,nOk,gPut,gOpen,NT};
})()}catch(e){console.error('R222',e);try{bugLog('รอบ 222','เสียงร้องอสูรชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}
/* ===== รอบ 222 ส่วนที่ 3 (12 ธ.ค. 2569) เสียงเปิดและปิดกระเป๋าที่ผู้บงการฟังแล้วเลือกเองจากหน้าฟังเลือก
   ไฟล์ฝังในชุดเสียงหลัก r_lnbo_1 (เปิด) r_lnbc_1 (ปิด) แก้ที่ต้นฉบับ: ลำดับเสียง SEQ.bagopen SEQ.bagclose และหน้าที่สำรอง bagopen bagclose (ข้อมูล knb ของรายการ sfx189) ชี้ไฟล์เดียวกัน
   เสียงเดิม r_bagop_2 r_bagcl_1 r_packopen_1 r_packclose_1 ยังอยู่ในคลังเสียง ไม่ได้ลบ บล็อกนี้มีแค่ ข่าว F5 คู่มือ U ตัวตรวจ CHK ตัวซ่อม __R5FXH และตัวตรวจตอนเริ่ม __R5DGH ===== */
try{(()=>{const AU=()=>window.__AUDIO||{};const BO='r_lnbo_1',BC='r_lnbc_1';
 const L=['เสียงเปิดกระเป๋าและเสียงปิดกระเป๋าชุดใหม่ เปิดกระเป๋าด้วยปุ่ม I ได้ยินเสียงเปิดกระเป๋า ปิดกระเป๋าได้ยินเสียงปิดกระเป๋า',
  'เสียงกระเป๋าเป็นเสียงส่วนตัว คนรอบข้างไม่ได้ยินเหมือนเดิม'];
 const TT='เสียงเปิดปิดกระเป๋า รอบ 222',H22='เสียงเปิดและปิดกระเป๋าชุดใหม่ รอบ 222';
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r222c=GL}catch(e){}
 const gOpen=()=>{try{menu('คู่มือรอบ 222 เสียงเปิดปิดกระเป๋า',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}};
 const gPut=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r222c!==gOpen){G0.r222c=gOpen;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===TT)){G.unshift([TT,L.slice()]);f++}}catch(e){}return f};
 const NEWER=g=>/^r222[d-z]$/.test(String(g||''))||/^r2(2[3-9]|[3-9]\d)/.test(String(g||''));/* รอบ 223: ข่าวรอบที่ใหม่กว่าอยู่เหนือได้ */
 const nOk=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const o=NEWS.find(n=>n&&n.gd==='r222c');return !!o&&!NEWS.some(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)&&n.id>=o.id)};
 const nPut=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return 0;const o=NEWS.find(n=>n&&n.gd==='r222c'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)?n.id:0));
   if(!o){NEWS.push({id:mx+1,d:'2026-12-12',c:[C_SYS],gd:'r222c',h:H22,b:L.slice()});return 'add'}if(!(o.id>mx)){o.id=mx+1;return 'up'}return 0}catch(e){return 0}};
 gPut();nPut();setTimeout(()=>{try{gPut()}catch(e){}},4000);const NT=setInterval(()=>{try{nPut()}catch(e){}},3000);
 const role=r=>{const R=(AU().ROLE||{})[r];return R&&Array.isArray(R.kn)?R.kn.map(e=>e&&e.kn).join(','):''};
 const seq=k=>{const Q=AU().SEQ;return Q&&Array.isArray(Q[k])&&Q[k][0]?Q[k][0][0]:''};
 const bad=()=>{const K=AU().KN;if(!K||!K.pack)return [];const o=[];if(seq('bagopen')!==BO)o.push('SEQ.bagopen');if(seq('bagclose')!==BC)o.push('SEQ.bagclose');
   if(role('bagopen')!==BO)o.push('bagopen');if(role('bagclose')!==BC)o.push('bagclose');if(!K.url[BO]||!K.url[BC])o.push('ไฟล์');return o};
 let wBad=0;
 const chk=()=>{const o=[];try{const b=bad();if(b.length)o.push('รอบ 222: เสียงเปิดปิดกระเป๋าผูกผิด '+b.join(' '));
   const gok=!!window.__GOPEN&&window.__GOPEN.r222c===gOpen&&(!Array.isArray(window.__GDX)||window.__GDX.some(y=>y&&y[0]===TT));
   const nok=typeof NEWS==='undefined'||!Array.isArray(NEWS)||nOk();
   if(gok&&nok)wBad=0;else{if(!wBad)wBad=Date.now();if(Date.now()-wBad>10000){if(!nok)o.push('รอบ 222: ข่าว F5 เสียงกระเป๋าไม่อยู่บนสุด');if(!gok)o.push('รอบ 222: ไม่มีคู่มือละเอียดเสียงกระเป๋า')}}
  }catch(e){o.push('รอบ 222 ตัวตรวจเสียงกระเป๋าพัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 222 ตัวตรวจเสียงกระเป๋าพัง '+e.message]}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const U=AU(),K=U.KN,RO=U.ROLE,Q=U.SEQ;if(!K||!K.pack||!RO||!Q||!K.url[BO]||!K.url[BC])return;let n=0;
   if(seq('bagopen')!==BO){Q.bagopen=[[BO,.85,0]];n++}if(seq('bagclose')!==BC){Q.bagclose=[[BC,.85,0]];n++}
   [['bagopen',BO],['bagclose',BC]].forEach(([r,f])=>{if(role(r)!==f&&RO[r]){RO[r].kn=[{u:K.url[f],d:K.dur[f],kn:f,kg:.75}];RO[r].urls=[];RO[r].vars=[];n++}});
   if(n)fx.push(['r222d','ผูกเสียงเปิดปิดกระเป๋าคืน '+n+' จุด']);if(nPut()==='add')fx.push(['r222dn','ใส่ข่าว F5 เสียงกระเป๋าคืน']);if(gPut())fx.push(['r222dg','ใส่คู่มือเสียงกระเป๋าคืน'])}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m))});
 window.__R222D={chk,bad,nPut,nOk,gPut,gOpen,NT};
})()}catch(e){console.error('R222D',e);try{bugLog('รอบ 222','เสียงกระเป๋าชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}
/* ===== รอบ 222 ส่วนที่ 4 (12 ธ.ค. 2569) เสียงเมนู กระเป๋า เงิน แจ้งเตือน และออกจากเกม 11 เสียงที่ผู้บงการฟังแล้วเลือกเองจากหน้าฟังเลือกชุดที่ 2 (เสียงเข้าเกมอยู่ส่วนที่ 6)
   ไฟล์ฝังในชุดเสียงหลัก r_lnmb_1 r_lnmo_1 r_lnmc_1 r_lntg_1 r_lnbm_1 r_lnpk_1 r_lndp_1 r_lnby_1 r_lnsl_1 r_lnnt_1 r_lnlo_1
   ผูกที่ต้นฉบับผ่านข้อมูล knb ของรายการ sfx189 (ตัวผูกเสียงตอนเริ่มเกมอ่านเอง ตัวตรวจรอบ 95 อ่านตารางเดียวกัน) เสียงเดิมทุกไฟล์ยังอยู่ในคลังเสียง ไม่ได้ลบ
   บล็อกนี้มีแค่ ข่าว F5 คู่มือ U ตัวตรวจ CHK ตัวซ่อม __R5FXH และตัวตรวจตอนเริ่ม __R5DGH ===== */
try{(()=>{const AU=()=>window.__AUDIO||{};
 const P={button:'r_lnmb_1',open:'r_lnmo_1',close:'r_lnmc_1',toggle:'r_lntt_1',bagmove:'r_lnbm_1',pick:'r_lnpk_1',drop:'r_lndd_1',buy:'r_lnby_1',sell:'r_lnsl_1',notify:'r_lnnt_1',logout:'r_lnlo_1'};
 const L=['เสียงเลื่อนในเมนูและกดเลือก เสียงเปิดเมนูและหน้าต่าง และเสียงปิดเมนู เปลี่ยนเป็นชุดใหม่',
  'เสียงเปิดปิดตัวเลือก เสียงเลื่อนดูของในกระเป๋า เสียงเก็บของเข้ากระเป๋า และเสียงทิ้งของ เปลี่ยนเป็นชุดใหม่',
  'เสียงจ่ายเงินซื้อของและแลกเงิน กับเสียงขายของได้เงิน เปลี่ยนเป็นชุดใหม่',
  'เสียงแจ้งเตือนทั่วไป และเสียงออกจากเกมด้วยปุ่ม F10 เปลี่ยนเป็นชุดใหม่'];
 const TT='เสียงเมนู กระเป๋า เงิน และแจ้งเตือน รอบ 222',H22='เสียงเมนู กระเป๋า เงิน แจ้งเตือน และออกจากเกมชุดใหม่ รอบ 222';
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r222d=GL}catch(e){}
 const gOpen=()=>{try{menu('คู่มือรอบ 222 เสียงเมนู กระเป๋า เงิน และแจ้งเตือน',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}};
 const gPut=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r222d!==gOpen){G0.r222d=gOpen;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===TT)){G.unshift([TT,L.slice()]);f++}}catch(e){}return f};
 const NEWER=g=>/^r222[e-z]$/.test(String(g||''))||/^r2(2[3-9]|[3-9]\d)/.test(String(g||''));/* รอบ 223: ข่าวรอบที่ใหม่กว่าอยู่เหนือได้ */
 const nOk=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const o=NEWS.find(n=>n&&n.gd==='r222d');return !!o&&!NEWS.some(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)&&n.id>=o.id)};
 const nPut=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return 0;const o=NEWS.find(n=>n&&n.gd==='r222d'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)?n.id:0));
   if(!o){NEWS.push({id:mx+1,d:'2026-12-12',c:[C_SYS],gd:'r222d',h:H22,b:L.slice()});return 'add'}if(!(o.id>mx)){o.id=mx+1;return 'up'}return 0}catch(e){return 0}};
 gPut();nPut();setTimeout(()=>{try{gPut()}catch(e){}},4000);const NT=setInterval(()=>{try{nPut()}catch(e){}},3000);
 const role=r=>{const R=(AU().ROLE||{})[r];return R&&Array.isArray(R.kn)?R.kn.map(e=>e&&e.kn).join(','):''};
 const bad=()=>{const U=AU(),K=U.KN;if(!K||!K.pack)return [];const o=[];Object.keys(P).forEach(r=>{if(!K.url[P[r]])o.push('ไฟล์ '+P[r]);else if(role(r)!==P[r])o.push(r)});return o};
 let wBad=0;
 const chk=()=>{const o=[];try{const b=bad();if(b.length)o.push('รอบ 222: เสียงเมนู กระเป๋า เงิน แจ้งเตือน ผูกผิด '+b.join(' '));
   const gok=!!window.__GOPEN&&window.__GOPEN.r222d===gOpen&&(!Array.isArray(window.__GDX)||window.__GDX.some(y=>y&&y[0]===TT));
   const nok=typeof NEWS==='undefined'||!Array.isArray(NEWS)||nOk();
   if(gok&&nok)wBad=0;else{if(!wBad)wBad=Date.now();if(Date.now()-wBad>10000){if(!nok)o.push('รอบ 222: ข่าว F5 เสียงเมนูชุดใหม่ไม่อยู่บนสุด');if(!gok)o.push('รอบ 222: ไม่มีคู่มือละเอียดเสียงเมนูชุดใหม่')}}
  }catch(e){o.push('รอบ 222 ตัวตรวจเสียงเมนูชุดใหม่พัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 222 ตัวตรวจเสียงเมนูชุดใหม่พัง '+e.message]}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const U=AU(),K=U.KN,RO=U.ROLE;if(!K||!K.pack||!RO)return;let n=0;
   Object.keys(P).forEach(r=>{const f=P[r];if(K.url[f]&&RO[r]&&role(r)!==f){RO[r].kn=[{u:K.url[f],d:K.dur[f],kn:f,kg:.75}];RO[r].urls=[];RO[r].vars=[];n++}});
   if(n)fx.push(['r222e','ผูกเสียงเมนู กระเป๋า เงิน แจ้งเตือนคืน '+n+' จุด']);if(nPut()==='add')fx.push(['r222en','ใส่ข่าว F5 เสียงเมนูชุดใหม่คืน']);if(gPut())fx.push(['r222eg','ใส่คู่มือเสียงเมนูชุดใหม่คืน'])}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m))});
 window.__R222E={chk,bad,nPut,nOk,gPut,gOpen,NT,P};
})()}catch(e){console.error('R222E',e);try{bugLog('รอบ 222','เสียงเมนูและกระเป๋าชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}
/* ===== รอบ 222 ส่วนที่ 5 (12 ธ.ค. 2569) เสียงอัปเดตเกม คู่มือ และระบบ 10 เสียงที่ผู้บงการฟังแล้วเลือกเองจากหน้าฟังเลือกชุดที่ 3
   ตัวรีเซ็ตอัตโนมัติ (รอบ 45) แก้ที่ต้นฉบับ: ประกาศ 60 วินาที r_lnu6_1 นับ 45 30 20 10 r_lnuc_1 นับ 5 ถึง 1 r_lnu5_1 กำลังบันทึกและรีเซ็ต r_lnus_1 (เดิมไม่มีเสียง)
   หน้าที่เสียง page pageflip bookclose slotset purge register ผูกที่ต้นฉบับผ่านข้อมูล knb ของรายการ sfx189 สร้างบัญชีใหม่เอาออกจาก KN_LOCAL จึงไม่เล่นไฟล์ sounds/sounds/start ก่อนแล้ว (ไฟล์ยังอยู่ ไม่ได้ลบ)
   เสียงเดิมทุกไฟล์ยังอยู่ในคลังเสียง บล็อกนี้มีแค่ ข่าว F5 คู่มือ U ตัวตรวจ CHK ตัวซ่อม __R5FXH และตัวตรวจตอนเริ่ม __R5DGH ===== */
try{(()=>{const AU=()=>window.__AUDIO||{};
 const P={page:'r_lnpg_1',pageflip:'r_lnpp_1',bookclose:'r_lnbb_1',slotset:'r_lnsx_1',purge:'r_lnpu_1',register:'r_lnrg_1'};
 const UF=['r_lnu6_1','r_lnuc_1','r_lncl_1','r_lnus_1'];
 const L=['เสียงประกาศอัปเดตเกม เสียงนับถอยหลังก่อนรีเซ็ต และเสียงตอนกำลังบันทึกและรีเซ็ตเกม เปลี่ยนเป็นชุดใหม่ นับถอยหลัง 5 ถึง 1 วินาทีมีเสียงสั้นของตัวเอง',
  'เสียงเปิดคู่มือและบันทึกการอัพเดท เสียงเปิดหมวดและรายละเอียด และเสียงปิดคู่มือ เปลี่ยนเป็นชุดใหม่',
  'เสียงติดตั้งวิชาลงปุ่มตัวเลข เสียงระบบแก้ไขอัตโนมัติ และเสียงสร้างบัญชีใหม่ เปลี่ยนเป็นชุดใหม่'];
 const TT='เสียงอัปเดตเกม คู่มือ และระบบ รอบ 222',H22='เสียงอัปเดตเกม คู่มือ และระบบชุดใหม่ รอบ 222';
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r222e=GL}catch(e){}
 const gOpen=()=>{try{menu('คู่มือรอบ 222 เสียงอัปเดตเกม คู่มือ และระบบ',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}};
 const gPut=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r222e!==gOpen){G0.r222e=gOpen;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===TT)){G.unshift([TT,L.slice()]);f++}}catch(e){}return f};
 const NEWER=g=>/^r222[f-z]$/.test(String(g||''))||/^r2(2[3-9]|[3-9]\d)/.test(String(g||''));/* รอบ 223: ข่าวรอบที่ใหม่กว่าอยู่เหนือได้ */
 const nOk=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const o=NEWS.find(n=>n&&n.gd==='r222e');return !!o&&!NEWS.some(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)&&n.id>=o.id)};
 const nPut=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return 0;const o=NEWS.find(n=>n&&n.gd==='r222e'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)?n.id:0));
   if(!o){NEWS.push({id:mx+1,d:'2026-12-12',c:[C_SYS],gd:'r222e',h:H22,b:L.slice()});return 'add'}if(!(o.id>mx)){o.id=mx+1;return 'up'}return 0}catch(e){return 0}};
 gPut();nPut();setTimeout(()=>{try{gPut()}catch(e){}},4000);const NT=setInterval(()=>{try{nPut()}catch(e){}},3000);
 const role=r=>{const R=(AU().ROLE||{})[r];return R&&Array.isArray(R.kn)?R.kn.map(e=>e&&e.kn).join(','):''};
 const bad=()=>{const U=AU(),K=U.KN;if(!K||!K.pack)return [];const o=[];Object.keys(P).forEach(r=>{if(!K.url[P[r]])o.push('ไฟล์ '+P[r]);else if(role(r)!==P[r])o.push(r)});UF.forEach(f=>{if(!K.url[f])o.push('ไฟล์ '+f)});return o};
 let wBad=0;
 const chk=()=>{const o=[];try{const b=bad();if(b.length)o.push('รอบ 222: เสียงอัปเดตเกม คู่มือ และระบบ ผูกผิด '+b.join(' '));
   const gok=!!window.__GOPEN&&window.__GOPEN.r222e===gOpen&&(!Array.isArray(window.__GDX)||window.__GDX.some(y=>y&&y[0]===TT));
   const nok=typeof NEWS==='undefined'||!Array.isArray(NEWS)||nOk();
   if(gok&&nok)wBad=0;else{if(!wBad)wBad=Date.now();if(Date.now()-wBad>10000){if(!nok)o.push('รอบ 222: ข่าว F5 เสียงอัปเดตเกมชุดใหม่ไม่อยู่บนสุด');if(!gok)o.push('รอบ 222: ไม่มีคู่มือละเอียดเสียงอัปเดตเกมชุดใหม่')}}
  }catch(e){o.push('รอบ 222 ตัวตรวจเสียงอัปเดตเกมชุดใหม่พัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 222 ตัวตรวจเสียงอัปเดตเกมชุดใหม่พัง '+e.message]}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const U=AU(),K=U.KN,RO=U.ROLE;if(!K||!K.pack||!RO)return;let n=0;
   Object.keys(P).forEach(r=>{const f=P[r];if(K.url[f]&&RO[r]&&role(r)!==f){RO[r].kn=[{u:K.url[f],d:K.dur[f],kn:f,kg:.75}];RO[r].urls=[];RO[r].vars=[];delete RO[r].knf;n++}});
   if(n)fx.push(['r222f','ผูกเสียงอัปเดตเกม คู่มือ และระบบคืน '+n+' จุด']);if(nPut()==='add')fx.push(['r222fn','ใส่ข่าว F5 เสียงอัปเดตเกมชุดใหม่คืน']);if(gPut())fx.push(['r222fg','ใส่คู่มือเสียงอัปเดตเกมชุดใหม่คืน'])}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m))});
 window.__R222F={chk,bad,nPut,nOk,gPut,gOpen,NT,P,UF};
})()}catch(e){console.error('R222F',e);try{bugLog('รอบ 222','เสียงอัปเดตเกมและระบบชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}
/* ===== รอบ 222 ส่วนที่ 6 (12 ธ.ค. 2569) เสียงอาวุธ เครื่องแต่งกาย โอสถ ขั้นพลัง เข้าเกม และอินเทอร์เน็ต 13 เสียงที่ผู้บงการฟังแล้วเลือกเองจากหน้าฟังเลือกชุดที่ 4
   ผูกที่ต้นฉบับผ่านข้อมูล knb ของรายการ sfx189 (ตัวผูกเสียงตอนเริ่มเกมและตัวตรวจรอบ 95 อ่านตารางเดียวกัน)
   เลื่อนขั้นเอาออกจาก INSBIND ที่ต้นฉบับ จึงเล่นเสียงที่เลือกแทนทำนองเครื่องดนตรีจีน ลำดับเสียง SEQ.potion แก้ที่ต้นฉบับเป็นเสียงกินโอสถที่เลือก เสียงเดิมทุกไฟล์ยังอยู่ในคลังเสียง
   บล็อกนี้มีแค่ ข่าว F5 คู่มือ U ตัวตรวจ CHK ตัวซ่อม __R5FXH และตัวตรวจตอนเริ่ม __R5DGH ===== */
try{(()=>{const AU=()=>window.__AUDIO||{};
 const P={equip:'r_lneq_1',unequip:'r_lngs_1',wear:'r_lnwc_1',wearh:'r_lnvh_1',potion:'r_lnpl_1',absorb:'r_lnab_1',levelup:'r_lnlv_1',brkfail:'r_fizzle_1',situp:'r_lnsu_1',shielddown:'r_lnsd_1',login:'r_lnlg_1',online:'r_lnio_1',offline:'r_lnif_1'};
 const L=['เสียงสวมใส่อาวุธ เสียงถอดอาวุธหรือของ เสียงสวมชุดผ้า และเสียงสวมเกราะ เปลี่ยนเป็นชุดใหม่',
  'เสียงกินโอสถ เสียงดูดซับปราณ เสียงทะลวงขั้นล้มเหลว เสียงลุกจากการนั่งสมาธิ และเสียงเกราะปราณสลาย เปลี่ยนเป็นชุดใหม่',
  'เสียงเลื่อนขั้นเปลี่ยนเป็นเสียงใหม่ แทนทำนองเครื่องดนตรีจีนเดิม',
  'เสียงเข้าเกม เสียงอินเทอร์เน็ตกลับมาเชื่อมต่อ และเสียงอินเทอร์เน็ตหลุด เปลี่ยนเป็นชุดใหม่'];
 const TT='เสียงอาวุธ เครื่องแต่งกาย โอสถ และเข้าเกม รอบ 222',H22='เสียงอาวุธ เครื่องแต่งกาย โอสถ ขั้นพลัง และเข้าเกมชุดใหม่ รอบ 222';
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r222f=GL}catch(e){}
 const gOpen=()=>{try{menu('คู่มือรอบ 222 เสียงอาวุธ เครื่องแต่งกาย โอสถ และเข้าเกม',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}};
 const gPut=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r222f!==gOpen){G0.r222f=gOpen;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===TT)){G.unshift([TT,L.slice()]);f++}}catch(e){}return f};
 const NEWER=g=>/^r222[g-z]$/.test(String(g||''))||/^r2(2[3-9]|[3-9]\d)/.test(String(g||''));/* รอบ 223: ข่าวรอบที่ใหม่กว่าอยู่เหนือได้ */
 const nOk=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const o=NEWS.find(n=>n&&n.gd==='r222f');return !!o&&!NEWS.some(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)&&n.id>=o.id)};
 const nPut=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return 0;const o=NEWS.find(n=>n&&n.gd==='r222f'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)?n.id:0));
   if(!o){NEWS.push({id:mx+1,d:'2026-12-12',c:[C_SYS],gd:'r222f',h:H22,b:L.slice()});return 'add'}if(!(o.id>mx)){o.id=mx+1;return 'up'}return 0}catch(e){return 0}};
 gPut();nPut();setTimeout(()=>{try{gPut()}catch(e){}},4000);const NT=setInterval(()=>{try{nPut()}catch(e){}},3000);
 const role=r=>{const R=(AU().ROLE||{})[r];return R&&Array.isArray(R.kn)?R.kn.map(e=>e&&e.kn).join(','):''};
 const bad=()=>{const U=AU(),K=U.KN;if(!K||!K.pack)return [];const o=[];Object.keys(P).forEach(r=>{if(!K.url[P[r]])o.push('ไฟล์ '+P[r]);else if(role(r)!==P[r])o.push(r)});
   try{const R=(U.ROLE||{}).levelup;if(R&&R.ins)o.push('levelup ยังผูกทำนองเครื่องดนตรี')}catch(e){}
   try{const Q=U.SEQ;if(!(Q&&Array.isArray(Q.potion)&&Q.potion.length===1&&Q.potion[0]&&Q.potion[0][0]===P.potion))o.push('SEQ.potion')}catch(e){}return o};
 let wBad=0;
 const chk=()=>{const o=[];try{const b=bad();if(b.length)o.push('รอบ 222: เสียงอาวุธ เครื่องแต่งกาย โอสถ ขั้นพลัง ผูกผิด '+b.join(' '));
   const gok=!!window.__GOPEN&&window.__GOPEN.r222f===gOpen&&(!Array.isArray(window.__GDX)||window.__GDX.some(y=>y&&y[0]===TT));
   const nok=typeof NEWS==='undefined'||!Array.isArray(NEWS)||nOk();
   if(gok&&nok)wBad=0;else{if(!wBad)wBad=Date.now();if(Date.now()-wBad>10000){if(!nok)o.push('รอบ 222: ข่าว F5 เสียงอาวุธและโอสถชุดใหม่ไม่อยู่บนสุด');if(!gok)o.push('รอบ 222: ไม่มีคู่มือละเอียดเสียงอาวุธและโอสถชุดใหม่')}}
  }catch(e){o.push('รอบ 222 ตัวตรวจเสียงอาวุธและโอสถชุดใหม่พัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 222 ตัวตรวจเสียงอาวุธและโอสถชุดใหม่พัง '+e.message]}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const U=AU(),K=U.KN,RO=U.ROLE;if(!K||!K.pack||!RO)return;let n=0;
   Object.keys(P).forEach(r=>{const f=P[r];if(K.url[f]&&RO[r]&&role(r)!==f){RO[r].kn=[{u:K.url[f],d:K.dur[f],kn:f,kg:.75}];RO[r].urls=[];RO[r].vars=[];n++}});
   if(RO.levelup&&RO.levelup.ins){delete RO.levelup.ins;n++}
   try{const Q=U.SEQ;if(Q&&K.url[P.potion]&&!(Array.isArray(Q.potion)&&Q.potion.length===1&&Q.potion[0]&&Q.potion[0][0]===P.potion)){Q.potion=[[P.potion,.85,0]];n++}}catch(e){}
   if(n)fx.push(['r222g','ผูกเสียงอาวุธ เครื่องแต่งกาย โอสถ ขั้นพลังคืน '+n+' จุด']);if(nPut()==='add')fx.push(['r222gn','ใส่ข่าว F5 เสียงอาวุธและโอสถชุดใหม่คืน']);if(gPut())fx.push(['r222gg','ใส่คู่มือเสียงอาวุธและโอสถชุดใหม่คืน'])}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m))});
 window.__R222G={chk,bad,nPut,nOk,gPut,gOpen,NT,P};
})()}catch(e){console.error('R222G',e);try{bugLog('รอบ 222','เสียงอาวุธและโอสถชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}
/* ===== รอบ 222 ส่วนที่ 7 (12 ธ.ค. 2569) เสียงล้างขยะทั้งเซิร์ฟเวอร์ ผู้พัฒนาเรียกตัว เคลื่อนย้าย สร้างของ เก็บเกี่ยว ขายปลา ประมูล ได้ปลา ยันต์ 9 เสียงที่ผู้บงการเลือกเองจากหน้าฟังเลือกชุดที่ 5
   แก้ที่ต้นฉบับ: svSound เล่น r_lntr_1 svSummon เล่น r_lngm_1 (คนรอบตัวยังได้ยินเสียงปรากฏตัว) SEQ.teleport เป็น r_lntp_1 SEQ.craft เป็น r_lncf_1 SEQ.fishget เป็น r_lnfg_1
   หน้าที่ teleport craft harvest coinpour gavel fishget sigh ผูกผ่านข้อมูล knb ของรายการ sfx189 เสียงเดิมทุกไฟล์ยังอยู่ในคลังเสียง
   บล็อกนี้มีแค่ ข่าว F5 คู่มือ U ตัวตรวจ CHK ตัวซ่อม __R5FXH และตัวตรวจตอนเริ่ม __R5DGH ===== */
try{(()=>{const AU=()=>window.__AUDIO||{};
 const P={teleport:'r_lntp_1',craft:'r_lncf_1',harvest:'r_lnhv_1',coinpour:'r_lncp_1',gavel:'r_lngv_1',fishget:'r_lnfg_1',sigh:'r_lnsg_1'};
 const SQ={teleport:'r_lntp_1',craft:'r_lncf_1',fishget:'r_lnfg_1'},SVF=['r_lntr_1','r_lngm_1'];
 const L=['เสียงตอนผู้พัฒนาเก็บกวาดของตกพื้นทั้งเซิร์ฟเวอร์ และเสียงตอนผู้พัฒนาเรียกตัว เปลี่ยนเป็นชุดใหม่',
  'เสียงเคลื่อนย้ายด้วยยันต์หรือค่ายกล และเสียงสร้างของสำเร็จ เปลี่ยนเป็นเสียงใหม่เสียงเดียว',
  'เสียงเก็บเกี่ยวสวนสมุนไพร เสียงขายปลาและรับค่าชมตู้ปลา เสียงประมูลสำเร็จ เสียงได้ปลา และเสียงยันต์ทำงานหรือรักษาเรียบร้อย เปลี่ยนเป็นชุดใหม่'];
 const TT='เสียงล้างขยะ เรียกตัว เคลื่อนย้าย และตกปลา รอบ 222',H22='เสียงล้างขยะ เรียกตัว เคลื่อนย้าย สร้างของ และตกปลาชุดใหม่ รอบ 222';
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r222g=GL}catch(e){}
 const gOpen=()=>{try{menu('คู่มือรอบ 222 เสียงล้างขยะ เรียกตัว เคลื่อนย้าย และตกปลา',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}};
 const gPut=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r222g!==gOpen){G0.r222g=gOpen;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===TT)){G.unshift([TT,L.slice()]);f++}}catch(e){}return f};
 const NEWER=g=>/^r222[h-z]$/.test(String(g||''))||/^r2(2[3-9]|[3-9]\d)/.test(String(g||''));/* รอบ 223: ข่าวรอบที่ใหม่กว่าอยู่เหนือได้ */
 const nOk=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const o=NEWS.find(n=>n&&n.gd==='r222g');return !!o&&!NEWS.some(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)&&n.id>=o.id)};
 const nPut=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return 0;const o=NEWS.find(n=>n&&n.gd==='r222g'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)?n.id:0));
   if(!o){NEWS.push({id:mx+1,d:'2026-12-12',c:[C_SYS],gd:'r222g',h:H22,b:L.slice()});return 'add'}if(!(o.id>mx)){o.id=mx+1;return 'up'}return 0}catch(e){return 0}};
 gPut();nPut();setTimeout(()=>{try{gPut()}catch(e){}},4000);const NT=setInterval(()=>{try{nPut()}catch(e){}},3000);
 const role=r=>{const R=(AU().ROLE||{})[r];return R&&Array.isArray(R.kn)?R.kn.map(e=>e&&e.kn).join(','):''};
 const sqOk=k=>{const Q=AU().SEQ;return !!Q&&Array.isArray(Q[k])&&Q[k].length===1&&!!Q[k][0]&&Q[k][0][0]===SQ[k]};
 const bad=()=>{const U=AU(),K=U.KN;if(!K||!K.pack)return [];const o=[];Object.keys(P).forEach(r=>{if(!K.url[P[r]])o.push('ไฟล์ '+P[r]);else if(role(r)!==P[r])o.push(r)});
   Object.keys(SQ).forEach(k=>{if(!sqOk(k))o.push('SEQ.'+k)});SVF.forEach(f=>{if(!K.url[f])o.push('ไฟล์ '+f)});return o};
 let wBad=0;
 const chk=()=>{const o=[];try{const b=bad();if(b.length)o.push('รอบ 222: เสียงล้างขยะ เรียกตัว เคลื่อนย้าย และตกปลา ผูกผิด '+b.join(' '));
   const gok=!!window.__GOPEN&&window.__GOPEN.r222g===gOpen&&(!Array.isArray(window.__GDX)||window.__GDX.some(y=>y&&y[0]===TT));
   const nok=typeof NEWS==='undefined'||!Array.isArray(NEWS)||nOk();
   if(gok&&nok)wBad=0;else{if(!wBad)wBad=Date.now();if(Date.now()-wBad>10000){if(!nok)o.push('รอบ 222: ข่าว F5 เสียงล้างขยะชุดใหม่ไม่อยู่บนสุด');if(!gok)o.push('รอบ 222: ไม่มีคู่มือละเอียดเสียงล้างขยะชุดใหม่')}}
  }catch(e){o.push('รอบ 222 ตัวตรวจเสียงล้างขยะชุดใหม่พัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 222 ตัวตรวจเสียงล้างขยะชุดใหม่พัง '+e.message]}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const U=AU(),K=U.KN,RO=U.ROLE,Q=U.SEQ;if(!K||!K.pack||!RO)return;let n=0;
   Object.keys(P).forEach(r=>{const f=P[r];if(K.url[f]&&RO[r]&&role(r)!==f){RO[r].kn=[{u:K.url[f],d:K.dur[f],kn:f,kg:.75}];RO[r].urls=[];RO[r].vars=[];n++}});
   if(Q)Object.keys(SQ).forEach(k=>{if(K.url[SQ[k]]&&!sqOk(k)){Q[k]=[[SQ[k],.8,0]];n++}});
   if(n)fx.push(['r222h','ผูกเสียงล้างขยะ เรียกตัว เคลื่อนย้าย และตกปลาคืน '+n+' จุด']);if(nPut()==='add')fx.push(['r222hn','ใส่ข่าว F5 เสียงล้างขยะชุดใหม่คืน']);if(gPut())fx.push(['r222hg','ใส่คู่มือเสียงล้างขยะชุดใหม่คืน'])}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m))});
 window.__R222H={chk,bad,nPut,nOk,gPut,gOpen,NT,P,SQ,SVF};
})()}catch(e){console.error('R222H',e);try{bugLog('รอบ 222','เสียงล้างขยะและตกปลาชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}
/* ===== รอบ 222 ส่วนที่ 8 (12 ธ.ค. 2569) เสียง 14 หัวข้อที่ผู้บงการเลือกเองจากหน้าฟังเลือกชุดที่ 6 และ 7
   เรียนวิชาสำเร็จ กินของ ดื่ม ปรุงโอสถสำเร็จ ทิ้งเบ็ด ใส่ปลาลงตู้ หันซ้ายขวา ได้ของหายาก เข้าเขตสำนัก ปีนถึงยอดเขา เรียนรู้วิชาจากคัมภีร์ ปีนขึ้น ปีนลง ฟื้นที่ลานเกิด (ตามเพศ)
   ฟื้นที่ลานเกิดส่งรหัส rsp (ชาย) frsp (หญิง) ให้คนรอบตัว รหัส rev เดิม (นอนพักตื่น ทารกวิญญาณหนี) ตรึงเสียงเดิม ผ่านประตูที่ไม่มีเสียงประจำสถานที่ใช้เสียงเปิดประตูจริงแทนเสียงเปิดเมนู
   แก้ที่ต้นฉบับ: SEQ.eat SEQ.sip SEQ.brew SEQ.rod SEQ.tankput เหลือเสียงที่เลือกเสียงเดียว INSBIND ไม่มี learn sectenter summit rare แล้ว (เล่นไฟล์ที่เลือกแทนทำนอง)
   หน้าที่ learn eat sip brew rod tankput whoosh (เสียงหันตัว) rare sectenter summit ผูกผ่านข้อมูล knb ของรายการ sfx189 เสียงเดิมทุกไฟล์ยังอยู่ในคลังเสียง
   หน้าฟังเลือกชุดที่ 8 (เสียงที่ลงเว็บแล้วแต่ผิดประเภท): ถอดอาวุธ (getsword) แยกจากถอดเกราะ เสื้อผ้า เครื่องประดับ (SEQ.unwear ตัวแยกคือ window.__UQW222 ดูจากชื่อของที่ถอด)
   สวมเกราะหนัก กินโอสถ (SEQ.potion) หน้าหนังสือ ปิดคู่มือ ติดตั้งวิชา (ฝังวิญญาณแยกไป SEQ.soulset เสียงกลอนโลหะเดิม) เปิดปิดตัวเลือก ทิ้งของ ส่งแชทแผนที่ นับ 5 ถึง 1
   ทะลวงล้มเหลวและส่งข้อความส่วนตัวคืนเสียงก่อนรอบ 222 ตามที่ผู้บงการเลือก ตารางของบล็อกส่วนที่ 1 4 5 6 แก้ที่ต้นฉบับให้ตรงกัน
   บล็อกนี้มีแค่ ข่าว F5 คู่มือ U ตัวตรวจ CHK ตัวซ่อม __R5FXH ตัวตรวจตอนเริ่ม __R5DGH และตัวแยกถอดอาวุธ ===== */
try{(()=>{const AU=()=>window.__AUDIO||{};
 const P={learn:'r_lnle_1',eat:'r_lnea_1',sip:'r_lndw_1',brew:'r_lnbw_1',rod:'r_lnrc_1',tankput:'r_lnft_1',whoosh:'r_lntn_1',rare:'r_lnra_1',sectenter:'r_lnse_1',summit:'r_lnmt_1',scroll:'r_lnsc_1',climbup:'r_lncu_1',climbdn:'r_lncd_1',revive:'r_lnrv_1',
  unequip:'r_lngs_1',wearh:'r_lnvh_1',potion:'r_lnpl_1',pageflip:'r_lnpp_1',bookclose:'r_lnbb_1',slotset:'r_lnsx_1',toggle:'r_lntt_1',drop:'r_lndd_1',chatm:'r_lncm_1',brkfail:'r_fizzle_1',chatp:'r_chs_p_1'};
 const SQ={eat:['r_lnea_1',.85],sip:['r_lndw_1',.85],brew:['r_lnbw_1',.8],rod:['r_lnrc_1',.8],tankput:['r_lnft_1',.8],revive:['r_lnrv_1',.85],revivef:['r_lnrf_1',.85],potion:['r_lnpl_1',.85],unwear:['r_lnrj_1',.85],soulset:['MetalLatch',.85]},NOINS=['learn','sectenter','summit','rare','revive'];
 /* คนรอบตัวได้ยินเสียงเดียวกับเจ้าของการกระทำ (กฎรอบ 21 ผู้บงการย้ำ 17:44) รหัสใหม่ของการกระทำที่เปลี่ยนเสียงในส่วนนี้ rev (นอนพักตื่น ทารกวิญญาณหนี) ตรึงเสียงเดิม */
 const PLX={rsp:'r_lnrv_1',frsp:'r_lnrf_1',rev:'r_q9n44x_1',eat:'r_lnea_1',sip:'r_lndw_1',pill:'r_lnpl_1',brew:'r_lnbw_1',cft:'r_lncf_1',rod:'r_lnrc_1',tank:'r_lnft_1',fish:'r_lnfg_1',climb:'r_lncu_1',climbd:'r_lncd_1',summit:'r_lnmt_1'},NEWC=['rsp','frsp','climbd','eat','sip','pill','brew','cft','rod','tank'];
 /* ถอดอาวุธหรือถอดของอื่น: ดูจากชื่อของที่ถอดในข้อความ ของที่เป็นอาวุธคือ I[id].u==='eq' (ชื่อเต็มและชื่อสั้น) หรือคำนำหน้าชนิดอาวุธ */
 const WK=/^(อาวุธ|กระบี่|ดาบ|ทวน|หอก|ง้าว|พัด|แส้|ขวาน|ค้อน|กระบอง|ธนู|มีด)/;let WC=null,WN=-1;
 const wpnNames=()=>{try{const ks=Object.keys(I);if(WC&&WN===ks.length)return WC;const L=[];ks.forEach(k=>{const d=I[k];if(d&&d.u==='eq'){const a=String(d.n||'');if(a){L.push(a);const b=a.replace(/ \(.*\)$/,'');if(b!==a)L.push(b)}}});L.sort((x,y)=>y.length-x.length);WC=L;WN=ks.length;return L}catch(e){return []}};
 const isWpn=t=>{t=String(t||'');if(t.indexOf('ถอด')!==0)return false;const r=t.slice(3).replace(/^\s+/,'');return WK.test(r)||wpnNames().some(n=>r.indexOf(n)===0)};
 window.__UQW222=isWpn;
 const L=['เสียงเรียนวิชาสำเร็จ เสียงได้ของหายาก เสียงเข้าเขตสำนัก หุบเขาโอสถ หรืออาราม และเสียงปีนถึงยอดเขา เปลี่ยนเป็นเสียงใหม่',
  'เสียงกินผลไม้ สมุนไพร และของกิน เสียงดื่มน้ำค้างวิญญาณและเครื่องดื่มอื่น เสียงปรุงโอสถสำเร็จ เสียงทิ้งเบ็ดลงน้ำ และเสียงใส่ปลาลงตู้ปลา เปลี่ยนเป็นเสียงใหม่เสียงเดียว',
  'เสียงหันซ้ายขวา เปลี่ยนเป็นเสียงใหม่',
  'เสียงเรียนรู้วิชาจากคัมภีร์และรับส่งภารกิจ เสียงปีนขึ้นเขาและปีนลงเขา เปลี่ยนเป็นเสียงใหม่',
  'ฟื้นที่ลานเกิด มีเสียงหายใจเฮือกตามเพศของตัวละคร ผู้เล่นที่อยู่ใกล้ได้ยินเสียงเดียวกัน',
  'ผ่านประตูที่ไม่มีเสียงประตูเฉพาะของสถานที่ ได้ยินเสียงเปิดประตูจริง แทนเสียงเปิดเมนู',
  'เสียงถอดอาวุธแยกจากเสียงถอดเกราะ เสื้อผ้า และเครื่องประดับ เสียงสวมเกราะเหล็ก หยก เกล็ด หรือศิลา และเสียงกินโอสถ เปลี่ยนเป็นเสียงใหม่ที่ตรงกับสิ่งของ',
  'เสียงเปิดหมวดในบันทึกการอัพเดท ปิดคู่มือ ติดตั้งวิชาลงปุ่ม เปิดปิดตัวเลือก ทิ้งของ ส่งแชทแผนที่ และนับถอยหลังก่อนรีเซ็ต เปลี่ยนเป็นเสียงใหม่',
  'เสียงทะลวงขั้นล้มเหลวและเสียงส่งข้อความส่วนตัว กลับเป็นเสียงเดิม ฝังวิญญาณใช้เสียงกลอนโลหะลงช่องของตัวเอง',
  'ผู้เล่นที่อยู่ใกล้ได้ยินเสียงเดียวกับที่เจ้าตัวได้ยิน เวลามีคนกิน ดื่ม กินโอสถ ปรุงโอสถ สร้างของ ทิ้งเบ็ด ใส่ปลาลงตู้ ได้ปลา ปีนขึ้นและปีนลงเขา ถึงยอดเขา และฟื้นที่ลานเกิด'];
 const TT='เสียงวิชา ของกิน ตกปลา ปีนเขา อุปกรณ์ และเมนู รอบ 222',H22='เสียงวิชา ของกิน ตกปลา ปีนเขา ฟื้นที่ลานเกิด อุปกรณ์ และเมนูชุดใหม่ รอบ 222';
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r222h=GL}catch(e){}
 const gOpen=()=>{try{menu('คู่มือรอบ 222 เสียงวิชา ของกิน ตกปลา ปีนเขา อุปกรณ์ และเมนู',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}};
 const gPut=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r222h!==gOpen){G0.r222h=gOpen;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===TT)){G.unshift([TT,L.slice()]);f++}}catch(e){}return f};
 const NEWER=g=>/^r222[i-z]$/.test(String(g||''))||/^r2(2[3-9]|[3-9]\d)/.test(String(g||''));/* รอบ 223: ข่าวรอบที่ใหม่กว่าอยู่เหนือได้ */
 const nOk=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const o=NEWS.find(n=>n&&n.gd==='r222h');return !!o&&!NEWS.some(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)&&n.id>=o.id)};
 const nPut=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return 0;const o=NEWS.find(n=>n&&n.gd==='r222h'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)?n.id:0));
   if(!o){NEWS.push({id:mx+1,d:'2026-12-12',c:[C_SYS],gd:'r222h',h:H22,b:L.slice()});return 'add'}if(!(o.id>mx)){o.id=mx+1;return 'up'}return 0}catch(e){return 0}};
 gPut();nPut();setTimeout(()=>{try{gPut()}catch(e){}},4000);const NT=setInterval(()=>{try{nPut()}catch(e){}},3000);
 const role=r=>{const R=(AU().ROLE||{})[r];return R&&Array.isArray(R.kn)?R.kn.map(e=>e&&e.kn).join(','):''};
 const sqOk=k=>{const Q=AU().SEQ;return !!Q&&Array.isArray(Q[k])&&Q[k].length===1&&!!Q[k][0]&&Q[k][0][0]===SQ[k][0]};
 const insOk=r=>{const R=(AU().ROLE||{})[r];return !!R&&!R.ins};
 const plOk=c=>{const L=(AU().PLA||{})[c];try{return JSON.stringify(L||null).indexOf('"'+PLX[c]+'"')>=0}catch(e){return false}};
 const arOk=()=>{const R=AU().ACTREG;return !Array.isArray(R)||(R.includes('rev')&&NEWC.every(c=>R.includes(c)))};
 const bad=()=>{const U=AU(),K=U.KN;if(!K||!K.pack)return [];const o=[];Object.keys(P).forEach(r=>{if(!K.url[P[r]])o.push('ไฟล์ '+P[r]);else if(role(r)!==P[r])o.push(r)});
   Object.keys(SQ).forEach(k=>{if(!sqOk(k))o.push('SEQ.'+k)});NOINS.forEach(r=>{if(!insOk(r))o.push('ทำนอง '+r)});Object.keys(PLX).forEach(c=>{if(K.url[PLX[c]]&&!plOk(c))o.push('เสียงคนรอบตัว '+c)});if(!arOk())o.push('รหัสการกระทำใหม่');if(window.__UQW222!==isWpn)o.push('ตัวแยกถอดอาวุธ');return o};
 let wBad=0;
 const chk=()=>{const o=[];try{const b=bad();if(b.length)o.push('รอบ 222: เสียงชุดที่ 6 ที่ผู้บงการเลือก ผูกผิด '+b.join(' '));
   const gok=!!window.__GOPEN&&window.__GOPEN.r222h===gOpen&&(!Array.isArray(window.__GDX)||window.__GDX.some(y=>y&&y[0]===TT));
   const nok=typeof NEWS==='undefined'||!Array.isArray(NEWS)||nOk();
   if(gok&&nok)wBad=0;else{if(!wBad)wBad=Date.now();if(Date.now()-wBad>10000){if(!nok)o.push('รอบ 222: ข่าว F5 เสียงวิชา ของกิน และตกปลาชุดใหม่ไม่อยู่บนสุด');if(!gok)o.push('รอบ 222: ไม่มีคู่มือละเอียดเสียงวิชา ของกิน และตกปลาชุดใหม่')}}
  }catch(e){o.push('รอบ 222 ตัวตรวจเสียงชุดที่ 6 พัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 222 ตัวตรวจเสียงชุดที่ 6 พัง '+e.message]}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const U=AU(),K=U.KN,RO=U.ROLE,Q=U.SEQ;if(!K||!K.pack||!RO)return;let n=0;
   Object.keys(P).forEach(r=>{const f=P[r];if(K.url[f]&&RO[r]&&role(r)!==f){RO[r].kn=[{u:K.url[f],d:K.dur[f],kn:f,kg:.75}];RO[r].urls=[];RO[r].vars=[];n++}});
   if(Q)Object.keys(SQ).forEach(k=>{if(K.url[SQ[k][0]]&&!sqOk(k)){Q[k]=[[SQ[k][0],SQ[k][1],0]];n++}});
   NOINS.forEach(r=>{if(RO[r]&&RO[r].ins){delete RO[r].ins;n++}});
   const PL=U.PLA;if(PL)Object.keys(PLX).forEach(c=>{if(K.url[PLX[c]]&&!plOk(c)){PL[c]=[[PLX[c],c==='rev'?.55:.85,0]];n++}});
   const AR=U.ACTREG;if(Array.isArray(AR))NEWC.forEach(c=>{if(!AR.includes(c)){AR.push(c);n++}});
   if(window.__UQW222!==isWpn){window.__UQW222=isWpn;n++}
   if(n)fx.push(['r222i','ผูกเสียงวิชา ของกิน ตกปลา หันตัว และเหตุการณ์สำคัญคืน '+n+' จุด']);if(nPut()==='add')fx.push(['r222in','ใส่ข่าว F5 เสียงวิชาและตกปลาชุดใหม่คืน']);if(gPut())fx.push(['r222ig','ใส่คู่มือเสียงวิชาและตกปลาชุดใหม่คืน'])}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m))});
 window.__R222I={chk,bad,nPut,nOk,gPut,gOpen,NT,P,SQ,NOINS,PLX,NEWC,isWpn,wpnNames};
})()}catch(e){console.error('R222I',e);try{bugLog('รอบ 222','เสียงวิชา ของกิน และตกปลาชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}
/* ===== รอบ 222 ส่วนที่ 9 (12 ธ.ค. 2569) คนรอบตัวได้ยินการกระทำทุกอย่าง (ผู้บงการสั่ง 18:27 แทนรายการได้ยินคนเดียวของรอบ 213)
   ได้ยินคนเดียวเฉพาะสิ่งที่ไม่ใช่การกระทำ: ของ เงิน แต้มที่เข้ากระเป๋าเองตอนเจ้า สัตว์อสูร ศิษย์ ผู้อาวุโสตีอสูร (HOOK.lq และ sfx ชื่อ pickq buyq cpourq)
   เสียงแจ้งได้ของหายาก (rare) เสียงหายใจ (pb) และเสียงร้องเล่นของสัตว์อสูร เสียงสำเร็จทั่วไปในเมนู (levelup ส่งรหัส lvl เฉพาะตอนทะลวงขั้นสำเร็จ)
   แก้ที่ต้นฉบับ: window.__ACTPRIV เหลือ rare และ pb / SAYM แยกรหัสที่เดิมใช้ร่วมกัน (eq coin scroll pick lvl door) คนรอบตัวได้ยินเสียงเดียวกับเจ้าของ (กฎ 222.14)
   รหัสเก็บของ (pick) และซื้อ (buy) ของ sfx รอ 0.12 วินาที ถ้าข้อความเหตุการณ์ที่มีเสียงของตัวเองตามมา (ขาย เก็บเกี่ยว ได้ปลา สร้างของ) ส่งรหัสของเหตุการณ์นั้นแทน
   รหัสใหม่: หันตัว (turn) ฝังวิญญาณ (soulset) ฝากเบิกของในคลังและถอดวิญญาณ (stow) ปิดประตู (doorc) เสียงมีข้อความแชทโลกเข้าเบาลง (ROLE.chatin.vol 0.7)
   บล็อกนี้มีแค่ ข่าว F5 คู่มือ U ตัวตรวจ CHK ตัวซ่อม __R5FXH และตัวตรวจตอนเริ่ม __R5DGH ===== */
try{(()=>{const AU=()=>window.__AUDIO||{};
 const PUB=['pick','bag','bagc','buy','sell','cpour','gavel','equip','wear','wearh','uneq','unwear','scroll','learn','lvl','absorb','door','doorc','tp','tpo','tpin','join',
  'capdone','capinn','captea','caplib','capshop','cappoi','caparena','capwin','caplose','mwtp','mwtpin','psum','pret','pcap','pcapf','pmount','harv','drop','soulset','stow','turn'],PRIV=['rare','pbwolf','sect','swpt'];/* รอบ 222 ส่วนที่ 10: เข้าเขตสำนัก และแต้มสงครามสำนักเข้ากระเป๋า ได้ยินคนเดียว */
 const NEWC=['buy','sell','cpour','gavel','learn','absorb','equip','wear','wearh','uneq','unwear','harv','drop','doorc','soulset','stow','turn'];
 const SAYJ={equip:'equip',wear:'wear',wearh:'wearh',unequip:'uneq',unwear:'unwear',learn:'learn',scroll:'scroll',sell:'sell',coinpour:'cpour',gavel:'gavel',harvest:'harv',drop:'drop',absorb:'absorb',door:'door',doorclose:'doorc',bagclose:'bagc'};
 /* รหัส -> หน้าที่เสียงของเจ้าของ (เสียงที่คนรอบตัวได้ยินต้องเป็นไฟล์เดียวกัน) เข้าสังกัด (join) ใช้ทำนองเครื่องดนตรีจีน ไม่อยู่ในรายการนี้ */
 const MAPJ={bag:'bagopen',bagc:'bagclose',pick:'pick',buy:'buy',sell:'sell',cpour:'coinpour',gavel:'gavel',equip:'equip',wear:'wear',wearh:'wearh',uneq:'unequip',unwear:'unwear',
  scroll:'scroll',learn:'learn',lvl:'levelup',absorb:'absorb',door:'door',doorc:'doorclose',sect:'sectenter',harv:'harvest',drop:'drop',soulset:'soulset',stow:'bagmove',turn:'whoosh',tp:'teleport'};
 const CHATV=.7,AP0=window.__ACTPRIV;
 const APF=c=>typeof c==='string'&&(c==='rare'||c==='sect'||c==='swpt'||/^pb/.test(c));
 const nm=a=>Array.isArray(a)?a.map(String):[String(a)];
 const setOf=L=>Array.from(new Set(L)).sort().join(',');
 const files=r=>{const U=AU(),Q=U.SEQ||{},R=(U.ROLE||{})[r];if(Array.isArray(Q[r])&&Q[r].length)return setOf([].concat(...Q[r].map(a=>nm(a[0]))));if(R&&Array.isArray(R.kn)&&R.kn.length)return setOf(R.kn.map(e=>e&&e.kn).filter(Boolean));return ''};
 const plaFiles=c=>{const L=(AU().PLA||{})[c];if(!Array.isArray(L)||!L.length)return '';try{return setOf([].concat(...L.map(a=>nm(a[0]))))}catch(e){return ''}};
 const apOk=()=>{const f=window.__ACTPRIV;if(typeof f!=='function')return false;try{const PA=AU().PLA||{},ks=Object.keys(PA);return PUB.every(c=>!f(c))&&PRIV.every(c=>f(c))&&ks.filter(k=>/^(dz|pc)/.test(k)).every(k=>!f(k))&&ks.filter(k=>/^pb/.test(k)).every(k=>f(k))}catch(e){return false}};
 let lqT=0,wBad=0;
 const L=['ผู้เล่นที่อยู่ใกล้ได้ยินการกระทำของเจ้าทุกอย่างแล้ว เปิดและปิดกระเป๋า สวมและถอดอาวุธ เกราะ เสื้อผ้า และเครื่องประดับ อ่านคัมภีร์ เรียนวิชา ทะลวงขั้นสำเร็จ และดูดซับหินวิญญาณ',
  'ซื้อ ขาย ประมูล รับเงิน เก็บของจากพื้น เก็บสมุนไพร เก็บเกี่ยว ทิ้งของ ฝากและเบิกของในคลัง ฝังและถอดวิญญาณ คนรอบตัวได้ยินด้วย',
  'เปิดและปิดประตู ประตูประจำสถานที่ ประตูสำนัก แดนลับ ประตูมิติ เคลื่อนย้าย เข้าสังกัด และกิจกรรมในเมืองหลวง คนรอบตัวได้ยิน ส่วนเสียงเข้าเขตสำนัก หุบเขาโอสถ และอาราม ได้ยินคนเดียว',
  'เรียกสัตว์อสูรออกจากแหวน เก็บเข้าแหวน ขึ้นขี่ และจับสัตว์อสูร คนรอบตัวได้ยิน ส่วนเสียงหายใจและเสียงร้องเล่นของสัตว์อสูรได้ยินคนเดียว',
  'หันซ้ายขวาด้วยปุ่ม Q และ E คนรอบตัวได้ยินเสียงหันตัวเบาๆ',
  'คนรอบตัวได้ยินเสียงเดียวกับที่เจ้าได้ยิน เช่น ขายของได้ยินเสียงขาย ไม่ใช่เสียงซื้อ เก็บเกี่ยวได้ยินเสียงเก็บเกี่ยว',
  'ของ เงิน และแต้มที่เข้ากระเป๋าเองตอนเจ้า สัตว์อสูร ศิษย์ หรือผู้อาวุโสตีอสูร ได้ยินคนเดียว ไม่รบกวนคนรอบตัว',
  'เสียงได้ของหายาก และเสียงสำเร็จทั่วไปในเมนู ได้ยินคนเดียว',
  'เสียงมีข้อความแชทโลกเข้า ตอนผู้เล่นคนอื่นพิมพ์ในแชทโลก เบาลงนิดหนึ่ง'];
 const TT='เสียงการกระทำที่คนรอบตัวได้ยิน รอบ 222',H22='คนรอบตัวได้ยินการกระทำของเจ้าทุกอย่าง และเสียงแชทโลกเบาลง รอบ 222';
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r222i=GL}catch(e){}
 const gOpen=()=>{try{menu('คู่มือรอบ 222 เสียงการกระทำที่คนรอบตัวได้ยิน',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}};
 const gPut=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r222i!==gOpen){G0.r222i=gOpen;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===TT)){G.unshift([TT,L.slice()]);f++}}catch(e){}return f};
 const NEWER=g=>/^r222[j-z]$/.test(String(g||''))||/^r2(2[3-9]|[3-9]\d)/.test(String(g||''));/* รอบ 223: ข่าวรอบที่ใหม่กว่าอยู่เหนือได้ */
 const nOk=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const o=NEWS.find(n=>n&&n.gd==='r222i');return !!o&&!NEWS.some(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)&&n.id>=o.id)};
 const nPut=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return 0;const o=NEWS.find(n=>n&&n.gd==='r222i'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)?n.id:0));
   if(!o){NEWS.push({id:mx+1,d:'2026-12-12',c:[C_SYS],gd:'r222i',h:H22,b:L.slice()});return 'add'}if(!(o.id>mx)){o.id=mx+1;return 'up'}return 0}catch(e){return 0}};
 gPut();nPut();setTimeout(()=>{try{gPut()}catch(e){}},4000);const NT=setInterval(()=>{try{nPut()}catch(e){}},3000);
 const bad=()=>{const U=AU(),K=U.KN,o=[];if(!U.ROLE)return o;
  if(!apOk())o.push('รายการเสียงได้ยินคนเดียว');
  const R=U.ACTREG;if(Array.isArray(R)){const m=NEWC.filter(c=>!R.includes(c));if(m.length)o.push('ทะเบียนรหัส '+m.join(' '))}
  const S9=U.SAYM||{};Object.keys(SAYJ).forEach(r=>{if(S9[r]!==SAYJ[r])o.push('รหัสของ '+r)});
  if(K&&K.pack)Object.keys(MAPJ).forEach(c=>{const f=files(MAPJ[c]);if(f&&plaFiles(c)!==f)o.push('เสียงคนรอบตัว '+c)});
  const C=U.ROLE.chatin;if(C&&C.vol!==CHATV)o.push('ความดังแชทโลกเข้า');return o};
 const chk=()=>{const o=[];try{const b=bad();if(b.length)o.push('รอบ 222: เสียงการกระทำที่คนรอบตัวได้ยิน ผิด '+b.join(' / '));
   const q=(typeof HOOK!=='undefined'&&HOOK)?HOOK.lq|0:0;if(q>0){if(!lqT)lqT=Date.now();else if(Date.now()-lqT>5000)o.push('รอบ 222: ตัวกันเสียงเก็บของตอนตีอสูรค้าง '+q)}else lqT=0;
   const gok=!!window.__GOPEN&&window.__GOPEN.r222i===gOpen&&(!Array.isArray(window.__GDX)||window.__GDX.some(y=>y&&y[0]===TT));
   const nok=typeof NEWS==='undefined'||!Array.isArray(NEWS)||nOk();
   if(gok&&nok)wBad=0;else{if(!wBad)wBad=Date.now();if(Date.now()-wBad>10000){if(!nok)o.push('รอบ 222: ข่าว F5 เสียงการกระทำที่คนรอบตัวได้ยินไม่อยู่บนสุด');if(!gok)o.push('รอบ 222: ไม่มีคู่มือเสียงการกระทำที่คนรอบตัวได้ยิน')}}
  }catch(e){o.push('รอบ 222 ตัวตรวจเสียงการกระทำพัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 222 ตัวตรวจเสียงการกระทำพัง '+e.message]}});
 const fix=fx=>{try{const U=AU(),K=U.KN;if(!U.ROLE)return;let n=0;
   if(!apOk()){window.__ACTPRIV=(typeof AP0==='function'&&(()=>{try{return PUB.every(c=>!AP0(c))&&PRIV.every(c=>AP0(c))}catch(e){return false}})())?AP0:APF;n++}
   const R=U.ACTREG;if(Array.isArray(R))NEWC.forEach(c=>{if(!R.includes(c)){R.push(c);n++}});
   const S9=U.SAYM;if(S9)Object.keys(SAYJ).forEach(r=>{if(S9[r]!==SAYJ[r]){S9[r]=SAYJ[r];n++}});
   const PL=U.PLA,Q=U.SEQ||{};if(PL&&K&&K.pack)Object.keys(MAPJ).forEach(c=>{const r=MAPJ[c],f=files(r);if(!f||plaFiles(c)===f)return;
    if(Array.isArray(Q[r])&&Q[r].length)PL[c]=Q[r].map(a=>[a[0],a[1],a[2]]);else{const v=(PL[c]&&PL[c][0]&&PL[c][0][1])||.6;PL[c]=[[U.ROLE[r].kn.map(e=>e.kn),v,0]]}n++});
   const C=U.ROLE.chatin;if(C&&C.vol!==CHATV){C.vol=CHATV;n++}
   if(typeof HOOK!=='undefined'&&HOOK&&(HOOK.lq|0)>0&&lqT&&Date.now()-lqT>5000){HOOK.lq=0;lqT=0;n++}
   if(n)fx.push(['r222j','ผูกเสียงการกระทำที่คนรอบตัวได้ยินคืน '+n+' จุด']);if(nPut()==='add')fx.push(['r222jn','ใส่ข่าว F5 เสียงการกระทำที่คนรอบตัวได้ยินคืน']);if(gPut())fx.push(['r222jg','ใส่คู่มือเสียงการกระทำที่คนรอบตัวได้ยินคืน'])}catch(e){}};
 (window.__R5FXH=window.__R5FXH||[]).push(fix);
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m))});
 window.__R222J={chk,fix,bad,nPut,nOk,gPut,gOpen,NT,PUB,PRIV,NEWC,SAYJ,MAPJ,files,plaFiles,apOk,CHATV};
})()}catch(e){console.error('R222J',e);try{bugLog('รอบ 222','เสียงการกระทำที่คนรอบตัวได้ยินไม่สำเร็จ: '+e)}catch(x){}}
/* ===== รอบ 222 ส่วนที่ 10 (12 ธ.ค. 2569) เสียงของศิษย์ ผู้อาวุโส และสัตว์อสูร ไม่ดังออกจากตัวเจ้าของ / เสียงเข้าเขตสำนักได้ยินคนเดียว / เสียงประกาศใหม่
   ผู้บงการแจ้ง 20:24 ถึง 20:26: ผู้เล่นยืนเฉยๆ นอกสงครามสำนัก แต่คนรอบตัวได้ยินเสียงดังตึ้มๆ และปึ๊บๆ จากตัวเขา เพราะศิษย์และสัตว์อสูรของเขาไปสู้ในสงครามสำนักหรือที่อื่น
   ต้นเหตุ (แก้ที่ต้นฉบับแล้ว): วิชาของศิษย์ตอนสู้ผู้เล่น (foPv) ส่งรหัสวิชาเป็นการกระทำของเจ้าของ วิชาหมัดยังเข้าช่องเสียงดังไกล 250 ก้าว / ศิษย์ตาย (__FOLHIT) ส่งเสียงตายของเจ้าของ
   สัตว์อสูรตี บาดเจ็บ ตาย (pfx) ส่งรหัสเป็นการกระทำของเจ้าของ / อสูรที่ศิษย์ ผู้อาวุโส หรือสัตว์อสูรฆ่าในระยะ 30 ก้าว ส่งเสียงร่างอสูรล้ม (mkill) จากตัวเจ้าของ
   ตอนนี้ฆ่าผ่าน ukill (uqRun ตั้ง HOOK.uq ระหว่างนั้นไม่ส่งรหัสใดเลย รวมรหัสที่หน่วงเวลาตามมา) เสียงเตือนศิษย์ตาย (sfx die) ได้ยินคนเดียว เจ้าของยังได้ยินเสียงของศิษย์และสัตว์อสูรที่ตำแหน่งจริงเหมือนเดิม ของและแต้มเข้ากระเป๋าเหมือนเดิม
   แต้มสงครามสำนักเข้ากระเป๋า (รหัส swpt เสียงเหรียญลงถุง ทุก 1 วินาทีตอนมีการฆ่า) ได้ยินคนเดียว ตามคำสั่ง 18:27 ว่าของและแต้มที่เข้ากระเป๋าเองตอนตีอสูรไม่ต้องให้คนรอบตัวได้ยิน
   เสียงเข้าเขตสำนัก หุบเขาโอสถ และอาราม (รหัส sect) กลับมาได้ยินคนเดียวเหมือนเดิม (ACT_PRIV และรายการของบล็อกส่วนที่ 9 แก้ที่ต้นฉบับ)
   ประกาศจากผู้พัฒนาและประกาศจากผู้ดูแลเกม ใช้เสียงที่ผู้บงการเลือก (หน้าฟังเลือกชุดที่ 10 ตัวเลือก 7) แทนเสียงฆ้อง
   กิจกรรมเติมหยกเซียนเปิด (ตอนเริ่ม หรือตอนเข้าเกมมาระหว่างกิจกรรม) ใช้เสียงที่ผู้บงการบอกว่าเหมาะกับการเปิดกิจกรรม (หน้าฟังเลือกชุดที่ 9 ตัวเลือก 22) ประกาศอื่นของกิจกรรมยังเป็นฆ้อง
   บล็อกนี้มีแค่ ข่าว F5 คู่มือ U ป้ายหน้าที่เสียง ตัวตรวจ CHK ตัวซ่อม __R5FXH และตัวตรวจตอนเริ่ม __R5DGH ===== */
try{(()=>{const AU=()=>window.__AUDIO||{};
 const FN={an:'r_lnnm_1',ev:'r_lnev_1'};
 try{const U=window.__KNUSE=window.__KNUSE||[];U.push([FN.an,'ประกาศจากผู้พัฒนาและประกาศจากผู้ดูแลเกม'],[FN.ev,'กิจกรรมเติมหยกเซียนเปิด (ตอนเริ่ม หรือตอนเข้าเกมมาระหว่างกิจกรรม)'])}catch(e){}
 const L=['ผู้เล่นที่ยืนอยู่เฉยๆ ไม่มีเสียงดังตึ้มๆ และปึ๊บๆ ออกจากตัวแล้ว ตอนศิษย์ ผู้อาวุโส หรือสัตว์อสูรของเขาไปสู้ในสงครามสำนักหรือที่อื่น',
  'วิชาของศิษย์และผู้อาวุโส การตี การบาดเจ็บ และการตายของสัตว์อสูร ศิษย์ตาย และอสูรที่ศิษย์หรือสัตว์อสูรฆ่า ไม่ถูกส่งเป็นการกระทำของเจ้าของอีกต่อไป',
  'เจ้าของยังได้ยินเสียงศิษย์ ผู้อาวุโส และสัตว์อสูรของตัวเองสู้ ตามตำแหน่งจริงของเขาเหมือนเดิม ของและแต้มเข้ากระเป๋าเหมือนเดิม',
  'อสูรที่เจ้าฆ่าเอง คนรอบตัวยังได้ยินเสียงร่างอสูรล้มเหมือนเดิม',
  'เรียกสัตว์อสูรออก เก็บเข้าแหวน ขึ้นขี่ และจับสัตว์อสูร เป็นการกระทำของเจ้า คนรอบตัวยังได้ยิน',
  'เสียงเข้าเขตสำนัก หุบเขาโอสถ และอาราม กลับมาได้ยินคนเดียวเหมือนเดิม',
  'แต้มสงครามสำนักที่เข้ากระเป๋าตอนเจ้า ศิษย์ หรือสัตว์อสูรฆ่าอสูร ได้ยินเสียงเหรียญคนเดียว ไม่ดังออกจากตัวให้คนรอบตัวได้ยิน',
  'ประกาศจากผู้พัฒนาและประกาศจากผู้ดูแลเกม มีเสียงประกาศใหม่แทนเสียงฆ้อง',
  'กิจกรรมเติมหยกเซียนเปิด มีเสียงเปิดกิจกรรมของตัวเอง ตอนกิจกรรมเริ่ม หรือตอนเข้าเกมมาระหว่างกิจกรรม ประกาศอื่นของกิจกรรมยังเป็นเสียงฆ้องเหมือนเดิม'];
 const TT='เสียงของศิษย์และสัตว์อสูร และเสียงประกาศ รอบ 222',H22='ไม่มีเสียงตึ้มๆ จากตัวผู้เล่นที่ยืนเฉยๆ ตอนศิษย์และสัตว์อสูรของเขาสู้ และเสียงประกาศใหม่ รอบ 222';
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r222j=GL}catch(e){}
 const gOpen=()=>{try{menu('คู่มือรอบ 222 เสียงของศิษย์และสัตว์อสูร และเสียงประกาศ',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}};
 const gPut=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r222j!==gOpen){G0.r222j=gOpen;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===TT)){G.unshift([TT,L.slice()]);f++}}catch(e){}return f};
 const NEWER=g=>/^r222[k-z]$/.test(String(g||''))||/^r2(2[3-9]|[3-9]\d)/.test(String(g||''));/* รอบ 223: ข่าวรอบที่ใหม่กว่าอยู่เหนือได้ */
 const nOk=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const o=NEWS.find(n=>n&&n.gd==='r222j');return !!o&&!NEWS.some(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)&&n.id>=o.id)};
 const nPut=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return 0;const o=NEWS.find(n=>n&&n.gd==='r222j'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)?n.id:0));
   if(!o){NEWS.push({id:mx+1,d:'2026-12-12',c:[C_SYS],gd:'r222j',h:H22,b:L.slice()});return 'add'}if(!(o.id>mx)){o.id=mx+1;return 'up'}return 0}catch(e){return 0}};
 gPut();nPut();setTimeout(()=>{try{gPut()}catch(e){}},4000);const NT=setInterval(()=>{try{nPut()}catch(e){}},3000);
 let uqT=0,wBad=0;
 const apOk=()=>{const f=window.__ACTPRIV;if(typeof f!=='function')return false;try{return f('sect')&&f('swpt')&&f('rare')&&!f('pick')&&!f('psum')&&!f('pcwolf')&&!f('mkill')}catch(e){return false}};
 const bad=()=>{const U=AU(),K=U.KN,o=[];if(!U.ROLE)return o;
  if(!apOk())o.push('รายการได้ยินคนเดียว (เข้าเขตสำนัก)');
  if(typeof ukill!=='function'||typeof uqRun!=='function')o.push('ตัวฆ่าอสูรของศิษย์และสัตว์อสูร');
  if(typeof annSnd!=='function')o.push('ตัวเล่นเสียงประกาศ');
  if(K&&K.pack)Object.keys(FN).forEach(k=>{const f=FN[k];if(!K.url[f]||!K.bytes[f])o.push('ไม่มีไฟล์เสียง '+f);else if(typeof U.KNBY[f]!=='string'||!U.KNBY[f].trim())o.push('ไม่มีบันทึกที่มา '+f)});
  try{const KU=window.__KNUSE;if(Array.isArray(KU)&&Object.keys(FN).some(k=>!KU.some(a=>a&&a[0]===FN[k])))o.push('ป้ายหน้าที่เสียงประกาศ')}catch(e){}
  return o};
 const chk=()=>{const o=[];try{const b=bad();if(b.length)o.push('รอบ 222: เสียงศิษย์ สัตว์อสูร และเสียงประกาศ ผิด '+b.join(' / '));
   const q=(typeof HOOK!=='undefined'&&HOOK)?HOOK.uq|0:0;if(q>0){if(!uqT)uqT=Date.now();else if(Date.now()-uqT>5000)o.push('รอบ 222: ตัวกันเสียงตอนศิษย์และสัตว์อสูรฆ่าอสูรค้าง '+q)}else uqT=0;
   const gok=!!window.__GOPEN&&window.__GOPEN.r222j===gOpen&&(!Array.isArray(window.__GDX)||window.__GDX.some(y=>y&&y[0]===TT));
   const nok=typeof NEWS==='undefined'||!Array.isArray(NEWS)||nOk();
   if(gok&&nok)wBad=0;else{if(!wBad)wBad=Date.now();if(Date.now()-wBad>10000){if(!nok)o.push('รอบ 222: ข่าว F5 เสียงศิษย์ สัตว์อสูร และเสียงประกาศไม่อยู่บนสุด');if(!gok)o.push('รอบ 222: ไม่มีคู่มือเสียงศิษย์ สัตว์อสูร และเสียงประกาศ')}}
  }catch(e){o.push('รอบ 222 ตัวตรวจเสียงศิษย์และสัตว์อสูรพัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 222 ตัวตรวจเสียงศิษย์และสัตว์อสูรพัง '+e.message]}});
 const fix=fx=>{try{let n=0;
   if(typeof HOOK!=='undefined'&&HOOK&&(HOOK.uq|0)>0&&uqT&&Date.now()-uqT>5000){HOOK.uq=0;uqT=0;n++}
   try{const KU=window.__KNUSE=window.__KNUSE||[];Object.keys(FN).forEach(k=>{if(!KU.some(a=>a&&a[0]===FN[k])){KU.push([FN[k],k==='an'?'ประกาศจากผู้พัฒนาและประกาศจากผู้ดูแลเกม':'กิจกรรมเติมหยกเซียนเปิด (ตอนเริ่ม หรือตอนเข้าเกมมาระหว่างกิจกรรม)']);n++}})}catch(e){}
   if(n)fx.push(['r222k','คืนตัวกันเสียงศิษย์และสัตว์อสูร และป้ายเสียงประกาศ '+n+' จุด']);if(nPut()==='add')fx.push(['r222kn','ใส่ข่าว F5 เสียงศิษย์ สัตว์อสูร และเสียงประกาศคืน']);if(gPut())fx.push(['r222kg','ใส่คู่มือเสียงศิษย์ สัตว์อสูร และเสียงประกาศคืน'])}catch(e){}};
 (window.__R5FXH=window.__R5FXH||[]).push(fix);
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m))});
 window.__R222K={chk,fix,bad,nPut,nOk,gPut,gOpen,NT,FN,L,apOk};
})()}catch(e){console.error('R222K',e);try{bugLog('รอบ 222','เสียงศิษย์ สัตว์อสูร และเสียงประกาศไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002750]

//#region [loader 000030] รอบ 188: ชุดเสียงเสริม (เสียงบันทึกจริง FilmCow ชุด Recorded) ในไฟล์ sfx188*.bin ข้า…
/* ===== รอบ 188: ชุดเสียงเสริม (เสียงบันทึกจริง FilmCow ชุด Recorded) ในไฟล์ sfx188*.bin ข้างไฟล์เกม
   เริ่มอ่านทันทีที่เปิดหน้า เก็บใน Cache Storage ครั้งต่อไปไม่ต้องโหลดใหม่ ตรวจขนาดและค่า h ทุกไฟล์ โหลดไม่ได้ลองใหม่ 3 ครั้ง (ไม่พบไฟล์ไม่ลองซ้ำ)
   เกมรอได้ไม่เกิน 5 วินาทีหลังกดเข้าสู่ระบบ ถ้ายังไม่เสร็จเกมเริ่มด้วยเสียงเดิม ไฟล์ที่โหลดต่อจนเสร็จเก็บไว้ใช้ครั้งหน้า ===== */
{const X=window.__SFXX={man:null,buf:[],ok:0,miss:'',t0:Date.now(),t1:0,from:'',late:0};
 (async()=>{try{const el=E('sfxext'),man=el?JSON.parse(el.textContent||'null'):null;try{if(el)el.textContent=''}catch(e){}
  if(!man||!Array.isArray(man.packs)||!Array.isArray(man.e)){X.miss='ไม่มีรายการเสียงเสริม';X.t1=Date.now();return}X.man=man;
  const fnv=u8=>{let h=0x811c9dc5;for(let i=0;i<u8.length;i+=7){h^=u8[i];h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0')};
  const good=(b,p)=>!!b&&b.byteLength===p.n&&fnv(new Uint8Array(b))===p.h;
  let C=null;try{if(window.caches)C=await caches.open('sfx188')}catch(e){C=null}
  const one=async p=>{const url=p.f+'?v='+p.h;
   if(C){try{const r=await C.match(url);if(r){const b=await r.arrayBuffer();if(good(b,p)){X.from+='c';return b}try{await C.delete(url)}catch(e){}}}catch(e){}}
   for(let k=0;k<3;k++){try{const r=await fetch(url);if(!r.ok)throw new Error('HTTP '+r.status);const b=await r.arrayBuffer();if(b.byteLength!==p.n)throw new Error('ขนาดไม่ตรง '+b.byteLength);if(!good(b,p))throw new Error('ข้อมูลไม่ตรง');
     if(C){try{await C.put(url,new Response(b.slice(0),{headers:{'Content-Type':'application/octet-stream'}}))}catch(e){}}X.from+='n';return b}
    catch(e){X.miss=p.f+' '+((e&&e.message)||e);if(/^HTTP 404/.test(String(e&&e.message)))break;await new Promise(r=>setTimeout(r,700*(k+1)))}}
   return null};
  const B=await Promise.all(man.packs.map(one));X.ok=B.every(b=>!!b)?1:0;if(X.ok)X.miss='';X.buf=X.late?null:B;
  if(C){try{const want=new Set(man.packs.map(p=>new URL(p.f+'?v='+p.h,location.href).href));for(const q of await C.keys()){if(!want.has(q.url))await C.delete(q)}}catch(e){}}
 }catch(e){X.miss=String((e&&e.message)||e)}X.t1=Date.now()})()}
/* ===== รอบ 189 (กฎหมวด 30): ชุดเสียงประจำ sfx189a.bin (เสียงไอเทม อสูร การกระทำ) รอโหลดก่อนเข้าเกม / ลูปบรรยากาศประจำสถานที่ sfx189b.bin sfx189c.bin โหลดต่อเบื้องหลัง
   เก็บใน Cache Storage ครั้งต่อไปไม่ต้องโหลดใหม่ ตรวจขนาดและค่า h ทุกไฟล์ ลองใหม่ 3 ครั้ง ===== */
{const X=window.__SFXX189={man:null,blob:[],ok:0,miss:'',t0:Date.now(),t1:0,pc:0,from:'',bedok:0,onPack:null};
 (async()=>{try{const el=document.getElementById('sfx189'),man=el?JSON.parse(el.textContent||'null'):null;try{if(el)el.textContent=''}catch(e){}
  if(!man||!Array.isArray(man.packs)){X.miss='ไม่มีรายการชุดเสียงประจำ';X.t1=Date.now();return}X.man=man;
  const fnv=u8=>{let h=0x811c9dc5;for(let i=0;i<u8.length;i+=7){h^=u8[i];h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0')};
  const good=(b,p)=>!!b&&b.byteLength===p.n&&fnv(new Uint8Array(b))===p.h;
  let C=null;try{if(window.caches)C=await caches.open('sfx189')}catch(e){C=null}
  const one=async(p,pi)=>{const url=p.f+'?v='+p.h;
   if(C){try{const r=await C.match(url);if(r){const b=await r.arrayBuffer();if(good(b,p)){X.from+='c';return b}try{await C.delete(url)}catch(e){}}}catch(e){}}
   for(let k=0;k<3;k++){try{const r=await fetch(url);if(!r.ok)throw new Error('HTTP '+r.status);
     let b;if(pi===0&&r.body&&r.body.getReader){const rd=r.body.getReader(),parts=[];let got=0;for(;;){const q=await rd.read();if(q.done)break;parts.push(q.value);got+=q.value.length;X.pc=Math.min(99,Math.floor(got*100/p.n))}const u=new Uint8Array(got);let o=0;parts.forEach(a=>{u.set(a,o);o+=a.length});b=u.buffer}else b=await r.arrayBuffer();
     if(b.byteLength!==p.n)throw new Error('ขนาดไม่ตรง '+b.byteLength);if(!good(b,p))throw new Error('ข้อมูลไม่ตรง');
     if(C){try{await C.put(url,new Response(b.slice(0),{headers:{'Content-Type':'application/octet-stream'}}))}catch(e){}}X.from+='n';return b}
    catch(e){X.miss=p.f+' '+((e&&e.message)||e);if(/^HTTP 404/.test(String(e&&e.message)))break;await new Promise(r=>setTimeout(r,700*(k+1)))}}
   return null};
  const b0=await one(man.packs[0],0);if(b0){X.blob[0]=new Blob([b0]);X.ok=1;X.pc=100;X.miss=''}X.t1=Date.now();
  if(C){try{const want=new Set(man.packs.map(p=>new URL(p.f+'?v='+p.h,location.href).href));for(const q of await C.keys()){if(!want.has(q.url))await C.delete(q)}}catch(e){}}
  for(let pi=1;pi<man.packs.length;pi++){const b=await one(man.packs[pi],pi);if(b){X.blob[pi]=new Blob([b]);X.bedok++;try{if(X.onPack)X.onPack(pi)}catch(e){}}}
 }catch(e){X.miss=String((e&&e.message)||e);X.t1=X.t1||Date.now()}})()}

//#endregion [loader 000030]
