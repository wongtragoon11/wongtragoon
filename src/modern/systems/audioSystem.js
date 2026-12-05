/* ===== รอบ 206 โลกปัจจุบัน ไฟล์ src/modern/systems/audioSystem.js เสียง (กฎหมวด 31 ข้อ 31.6 และกฎเหล็กหมวด 2)
   เสียงของโลกปัจจุบันเป็นไฟล์ใหม่ทั้งหมด 42 ไฟล์ (ชุด r_mw ฝังในชุดเสียงหลัก) และลูปประจำเขต r_q9bmw1_1 (ชุดเสียง sfx206a.bin) ไม่ยืมเสียงของโลกบำเพ็ญเพียรหรือดาวเหรินเจียน
   ใช้ระบบเสียงเดิมของเกมที่มีครบแล้ว (เล่นพร้อมกันไม่เกิน 48 เสียง ซ้ายขวาตามตำแหน่ง ปลดล็อกเสียงเมื่อกดครั้งแรก) ตารางเสียงอยู่ในต้นฉบับ:
     FT (ชุดเสียงเท้า mwconc mwgrass mwgravel) FSURF และ SURFN (พื้น 7 แบบ) SCNX และ SCN.mw1 (เสียงชีวิตในย่าน) ZBED.mw1 (ลูปสำรอง) ROLE และ KNB n_mwgv (เสียงประตูมิติในหมู่บ้าน)
     MSTY.mwres (ทำนองของย่าน เครื่องดนตรีจีนโบราณตามกฎหมวด 7 ข้อ 10) รายการ sfx189 (ลูปประจำเขต และเสียงชนผนัง wb192.p.mw1)
   ไฟล์นี้: เสียงข้ามประตูมิติ (ของเจ้า และคนรอบตัวด้วยรหัส mwtp mwtpin) เสียงประตูมิติดังเป็นระยะให้เดินหาเจอ เตรียมถอดรหัสก่อนถึง (ก้าวแรกไม่เงียบ)
     น้ำหนักเสียงชีวิตตามเวลาและที่ยืน (ช่วงเร่งด่วนรถถี่ขึ้น กลางคืนเงียบลง ไกลถนนไม่มีเสียงรถ ในสวนและที่ดินว่างไม่มีเสียงประตูบ้าน) ป้ายหน้าที่ในคลังเสียง
     ตัวตรวจและตัวซ่อมของตารางทั้งหมด (ตัวซ่อมคืนค่าตามที่ต้นฉบับประกาศตอนเริ่มเกม) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const AU=()=>window.__AUDIO,ZID='mw1',BEDN='r_q9bmw1_1',PACK='sfx206a.bin';
 const GRP={mwconc:[8,'เสียงเท้าบนพื้นคอนกรีต ถนน ทางเท้า ทางม้าลาย และลาน'],mwgrass:[8,'เสียงเท้าบนสนามหญ้าในสวนสาธารณะ'],mwgravel:[8,'เสียงเท้าบนกรวดในที่ดินว่าง'],
  mwwall:[1,'ชนกำแพง รั้ว อาคาร ต้นไม้ และเกาะกลางถนนในย่าน (ชั้นทึบ)'],mwfence:[1,'ชนกำแพง รั้ว อาคาร ต้นไม้ และเกาะกลางถนนในย่าน (ชั้นรั้วเหล็กสั่น)'],
  mwgate:[2,'ประตูมิติ ก้าวเข้าประตู ร่างปรากฏ และเสียงประตูมิติดังเป็นระยะ'],mwcar:[3,'รถยนต์แล่นผ่าน'],mwmoto:[1,'มอเตอร์ไซค์เร่งเครื่องออกตัว'],mwcdoor:[3,'เพื่อนบ้านปิดประตูรถ'],
  mwlock:[2,'เพื่อนบ้านกดล็อกรถ'],mwscro:[2,'เพื่อนบ้านเปิดประตูมุ้งลวด'],mwscrc:[2,'เพื่อนบ้านปิดประตูมุ้งลวด'],mwamb:[1,'ลูปสำรองบรรยากาศชานเมือง เล่นระหว่างรอลูปประจำเขตโหลด']};
 const FILES=[];Object.keys(GRP).forEach(k=>{for(let i=1;i<=GRP[k][0];i++)FILES.push('r_'+k+'_'+i)});
 const LAB={};FILES.forEach(n=>{const k=/^r_(.+)_\d+$/.exec(n)[1];LAB[n]='โลกปัจจุบัน: '+GRP[k][1]});LAB[BEDN]='โลกปัจจุบัน: บรรยากาศย่านที่อยู่อาศัยชานเมือง ลูปประจำหมู่บ้านรื่นรมย์';
 const FOOT=FILES.filter(n=>/^r_mw(conc|grass|gravel)_/.test(n));
 const FS={mwr:'mwconc',mws:'mwconc',mwx:'mwconc',mwp:'mwconc',mwq:'mwconc',mwg:'mwgrass',mwv:'mwgravel'};/* พื้น -> ชุดเสียงเท้า (ตรงกับ FSURF ในต้นฉบับ) */
 const SURFT={mwr:'ถนนคอนกรีต',mws:'ทางเท้าปูนซีเมนต์',mwx:'ทางม้าลาย',mwp:'ทางเดินปูนในสวน',mwq:'ลานคอนกรีต',mwg:'สนามหญ้า',mwv:'ลานกรวด'};/* ตรงกับ SURFN ในต้นฉบับ */
 const SCX={mwcar:['mwcar',.3,60],mwmoto:['mwmoto',.26,90],mwcdoor:['mwcdoor',.3,35],mwlock:['mwlock',.26,35],mwscro:['mwscro',.25,30],mwscrc:['mwscrc',.25,30]};/* ตรงกับ SCNX ในต้นฉบับ */
 const SCB={mwcar:.35,mwmoto:.12,mwcdoor:.15,mwlock:.1,mwscro:.14,mwscrc:.14};/* น้ำหนักตั้งต้นของ SCN.mw1 */
 const ZB=['r_mwamb_1',.1,0];
 const PLAX={mwtp:[[['r_mwgate_1'],.7,0]],mwtpin:[[['r_mwgate_2'],.7,0]]};/* คนรอบตัวได้ยิน: ออกจากที่เดิม และมาถึงที่ใหม่ */
 const AS={xing:0,beacon:0,miss:0,late:0,reg:0,want:0,scn:'',scnN:0,lab:0,fsg:null,ft:null};
 const near=()=>{try{const z=zoneAt(S.x,S.y);if(z&&z.mw)return true;const V=MW.sys.act&&MW.sys.act.VP;return !!(z&&z.id==='v'&&V&&Math.hypot(S.x-V[0],S.y-V[1])<=25)}catch(e){return false}};
 const want=urg=>{try{const U=AU();if(!U||!U.knWant||!U.KN)return 0;const L=FOOT.concat(['r_mwgate_1','r_mwgate_2','r_mwwall_1','r_mwfence_1','r_mwamb_1']).filter(n=>U.KN.url[n]&&!U.KN.buf[n]);if(L.length){U.knWant(L,urg?1:0);AS.want++}return L.length}catch(e){MW.er('audio','เตรียมเสียง',e);return 0}};
 /* เล่นเสียงของเจ้าเอง ยังถอดรหัสไม่เสร็จลองใหม่ทุก 0.25 วินาที ไม่เกิน 3 ครั้ง */
 const play=(n,o,tr)=>{try{const r=HOOK.envK(n,o);if(r){AS.xing++;return true}if((tr|0)<3){AS.late++;setTimeout(()=>play(n,o,(tr|0)+1),250)}else AS.miss++;return false}catch(e){MW.er('audio','เล่นเสียง '+n,e);return false}};
 const xing=ph=>{if(ph===0){want(1);play('r_mwgate_1',{g:.8,bus:'sfx',att:.005,rel:.08})}else play('r_mwgate_2',{g:.75,bus:'sfx',att:.005,rel:.06,at:.9})};
 /* เสียงประตูมิติกลับหมู่บ้านดังเป็นระยะ จากตำแหน่งของประตู ได้ยินในระยะ 45 ก้าว */
 let bT=0;
 const beacon=now=>{try{if(!MW.inMw||!ambOn||document.hidden||now<bT)return;const W0=MW.sys.world;if(!W0)return;const px=W0.X0+W0.PORTAL[0],py=W0.Y0+W0.PORTAL[1],d=Math.hypot(S.x-px,S.y-py);
   if(d>45){bT=now+3000;return}bT=now+7000+Math.random()*4000;const p=HOOK.spAt(px,py,45);if(!p||!(p.g>0))return;if(HOOK.envK('r_mwgate_2',{g:Math.min(1,.45*p.g),pan:p.pan,bus:'amb',att:.01,rel:.08}))AS.beacon++;else want(0)}catch(e){MW.er('audio','เสียงประตูมิติเป็นระยะ',e)}};
 /* น้ำหนักเสียงชีวิตในย่าน ตามเวลาและตำแหน่ง */
 const scnW=()=>{const T0=MW.sys.time,W0=MW.sys.world;if(!T0||!W0)return null;const p=T0.parts(),h=p.h,r=T0.rushOf(p),night=h>=22||h<5,morn=h>=6&&h<9,eve=h>=17&&h<20;
  const lt=S.y-W0.Y0,road=(lt>=W0.RD.sn0&&lt<=W0.RD.ss1)?0:Math.min(Math.abs(lt-W0.RD.sn0),Math.abs(lt-W0.RD.ss1)),rf=road<=20?1:road<=80?.55:road<=160?.25:.08,south=lt>W0.RD.ss1;
  const w={};Object.keys(SCB).forEach(k=>{let v=SCB[k];if(k==='mwcar'||k==='mwmoto'){v*=rf;if(r)v*=2.2;if(night)v*=.4}else{if(south)v*=.15;if(night)v*=.25;if(morn&&(k==='mwcdoor'||k==='mwlock'))v*=1.5;if(eve)v*=1.4}w[k]=Math.max(.01,Math.round(v*1000)/1000)});return w};
 const scnSet=()=>{try{const U=AU();if(!U||!U.SCN)return 0;const w=scnW();if(!w)return 0;const L=Object.keys(SCB).map(k=>[k,w[k]]),key=JSON.stringify(L);if(key===AS.scn&&Array.isArray(U.SCN[ZID])&&JSON.stringify(U.SCN[ZID])===key)return 0;U.SCN[ZID]=L;AS.scn=key;AS.scnN++;return 1}catch(e){MW.er('audio','น้ำหนักเสียงชีวิต',e);return 0}};
 /* รหัสเสียงให้คนรอบตัว */
 const reg=()=>{let f=0;try{const U=AU();if(!U||!Array.isArray(U.ACTREG)||!U.PLA)return 0;if(!U.ACTREG.includes('mwtp')){U.ACTREG.push('mwtp');f++}
   Object.keys(PLAX).forEach(c=>{const s=JSON.stringify(PLAX[c]);if(JSON.stringify(U.PLA[c])!==s){U.PLA[c]=JSON.parse(s);f++}if(U.PLR&&U.PLR[c]!==40){U.PLR[c]=40;f++}if(U.PLW&&U.PLW[c]!==.6){U.PLW[c]=.6;f++}})}catch(e){MW.er('audio','ลงทะเบียนรหัสเสียงคนรอบตัว',e)}AS.reg+=f;return f};
 const labels=()=>{let f=0;try{const U=window.__KNUSE=window.__KNUSE||[];Object.keys(LAB).forEach(n=>{if(!U.some(a=>a&&a[0]===n&&a[1]===LAB[n])){U.push([n,LAB[n]]);f++}})}catch(e){}AS.lab+=f;return f};
 /* สำเนาตารางพื้นตอนเริ่มเกม (ค่าที่ต้นฉบับประกาศ) ให้ตัวซ่อมคืนค่า */
 const snap=()=>{try{const U=AU();if(!U||!U.FSURF||!U.FT)return;if(!AS.fsg){const o={};Object.keys(FS).forEach(k=>{const P=U.FSURF[k];if(P)o[k]={set:P.set,r:P.r,g:P.g}});AS.fsg=o}if(!AS.ft){const o={};['mwconc','mwgrass','mwgravel'].forEach(k=>{if(Array.isArray(U.FT[k]))o[k]=U.FT[k].slice()});AS.ft=o}}catch(e){}};
 const ftWant=k=>{const n=GRP[k][0],L=[];for(let i=1;i<=n;i++)L.push('r_'+k+'_'+i);return L};
 const man=()=>{try{const X=window.__SFXX189;return X&&X.man?X.man:null}catch(e){return null}};
 const packI=()=>{const M=man();return M&&Array.isArray(M.packs)?M.packs.findIndex(p=>p&&p.f===PACK):-1};
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 /* ไฟล์ใหม่มีเจ้าของเดียว และตารางของโลกปัจจุบันใช้แต่ไฟล์ใหม่ */
 const own=()=>{const o=[];try{const U=AU(),M=man(),mine=new Set(FILES.concat([BEDN]));
   Object.keys(U.KNB||{}).forEach(r=>{(U.KNB[r]||[]).forEach(x=>{if(mine.has(x)&&r!=='n_mwgv')o.push('หน้าที่เสียง '+r+' ใช้ไฟล์ '+x)})});
   Object.keys(U.FT||{}).forEach(k=>{if(/^mw/.test(k))return;(U.FT[k]||[]).forEach(x=>{if(mine.has(x))o.push('ชุดเสียงเท้า '+k+' ใช้ไฟล์ '+x)})});
   Object.keys(U.SEQ||{}).forEach(k=>(U.SEQ[k]||[]).forEach(a=>{if(a&&mine.has(a[0]))o.push('เสียงต่อกัน '+k)}));
   Object.keys(U.PLA||{}).forEach(c=>{if(PLAX[c]||/^wb/.test(c))return;(U.PLA[c]||[]).forEach(a=>{(Array.isArray(a[0])?a[0]:[a[0]]).forEach(x=>{if(mine.has(x))o.push('รหัสคนรอบตัว '+c)})})});
   if(M&&M.al)Object.keys(M.al).forEach(a=>{if(mine.has(M.al[a]))o.push('ชื่อแฝง '+a)});
   const rs=U.rs;['mwconc','mwgrass','mwgravel'].forEach(k=>{if(!same((U.FT[k]||[]).slice().sort(),ftWant(k).sort()))o.push('ชุดเสียงเท้า '+k+' มีไฟล์อื่นปน')});
   Object.keys(SCX).forEach(k=>{const L=rs?rs(SCX[k][0]):[];if(!L.length||L.some(x=>!mine.has(x)))o.push('เสียงชีวิต '+k+' ไม่ได้ใช้ไฟล์ใหม่')});
   if(U.ZBED&&U.ZBED[ZID]&&!mine.has(U.ZBED[ZID][0]))o.push('ลูปสำรองของเขตไม่ใช่ไฟล์ใหม่');
   if(M&&M.wb192&&M.wb192.p&&M.wb192.p[ZID]&&M.wb192.p[ZID].some(e=>!mine.has(e[0])))o.push('เสียงชนผนังของเขตไม่ใช่ไฟล์ใหม่');
   if(M&&M.beds&&M.beds[ZID]&&M.beds[ZID][0]!==BEDN)o.push('ลูปประจำเขตไม่ใช่ไฟล์ใหม่');
   if(U.KNB&&U.KNB.n_mwgv&&!same(U.KNB.n_mwgv,['r_mwgate_2']))o.push('เสียงประตูมิติในหมู่บ้านไม่ใช่ไฟล์ใหม่')}catch(e){o.push('ตัวตรวจเจ้าของไฟล์พัง '+e.message)}return o};
 /* ทุกไฟล์มีที่ใช้ในเกม (ค่ากำหนดของผู้บงการ) */
 const used=()=>{const U=AU(),M=man(),u=new Set();try{['mwconc','mwgrass','mwgravel'].forEach(k=>(U.FT[k]||[]).forEach(x=>u.add(x)));Object.keys(SCX).forEach(k=>(U.rs(SCX[k][0])||[]).forEach(x=>u.add(x)));
   if(U.ZBED&&U.ZBED[ZID])u.add(U.ZBED[ZID][0]);Object.keys(PLAX).forEach(c=>PLAX[c].forEach(a=>a[0].forEach(x=>u.add(x))));(U.KNB&&U.KNB.n_mwgv||[]).forEach(x=>u.add(x));
   if(M&&M.wb192&&M.wb192.p&&M.wb192.p[ZID])M.wb192.p[ZID].forEach(e=>u.add(e[0]))}catch(e){}return FILES.filter(n=>!u.has(n))};
 const fsurfOk=()=>{const U=AU();return !!U&&!!U.FSURF&&!!AS.fsg&&Object.keys(FS).every(k=>{const P=U.FSURF[k],q=AS.fsg[k];return !!P&&!!q&&P.set===FS[k]&&P.set===q.set&&P.r===q.r&&P.g===q.g&&P.r===1&&P.g>0&&P.g<=1})};
 MW.reg('audio',{FILES,LAB,FOOT,FS,SURFT,SCX,SCB,ZB,PLAX,AS,BEDN,PACK,want,play,xing,beacon,scnW,scnSet,reg,labels,snap,own,used,fsurfOk,packI,
  init:()=>{snap();reg();labels()},
  start:()=>{snap();reg();labels();setTimeout(()=>{reg();labels()},3000)},
  enter:()=>{bT=0;want(1);scnSet()},
  leave:()=>{bT=0;AS.scn=''},
  tick:now=>{beacon(now);if(now-(AS.wT||0)>2000){AS.wT=now;if(near())want(0);if(MW.inMw)scnSet()}},
  dgh:is=>{try{own().forEach(w=>is.push('โลกปัจจุบัน เสียง: '+w));const nu=used();if(nu.length)is.push('โลกปัจจุบัน เสียง: ไฟล์ที่ไม่มีที่ใช้ '+nu.join(' '))}catch(e){is.push('โลกปัจจุบัน เสียง: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'audio'},o||{}));
 R('au_files','ไฟล์เสียงใหม่ของโลกปัจจุบัน 42 ไฟล์ ฝังในชุดเสียงหลัก มีที่มาและป้ายรอบ 206 ครบ',()=>{const U=AU();return !!U&&FILES.every(n=>U.KN.url[n]&&U.KN.bytes[n]&&/รอบ 206$/.test(String(U.KNBY[n]||'')))},null,{s:1});
 R('au_ft','ชุดเสียงเท้าของโลกปัจจุบันครบชุดละ 8 ไฟล์',()=>{const U=AU();return !!U&&!!U.FT&&['mwconc','mwgrass','mwgravel'].every(k=>same(U.FT[k],AS.ft&&AS.ft[k])&&U.FT[k].length===8)},()=>{const U=AU();snap();['mwconc','mwgrass','mwgravel'].forEach(k=>{if(AS.ft&&AS.ft[k])U.FT[k]=AS.ft[k].slice()})});
 R('au_fsurf','พื้น 7 แบบของโลกปัจจุบันชี้ไปชุดเสียงเท้าที่ถูกต้อง ความดังตามที่ประกาศ',fsurfOk,()=>{const U=AU();snap();Object.keys(FS).forEach(k=>{const q=AS.fsg&&AS.fsg[k];if(q)U.FSURF[k]={set:q.set,r:q.r,g:q.g}})});
 R('au_surfn','ชื่อพื้นที่เกมบอกตอนเปลี่ยนพื้นในโลกปัจจุบัน',()=>{const N=window.__SURF&&window.__SURF.SURFN;return !!N&&Object.keys(SURFT).every(k=>N[k]===SURFT[k])},()=>{const N=window.__SURF&&window.__SURF.SURFN;if(N)Object.keys(SURFT).forEach(k=>{N[k]=SURFT[k]})});
 R('au_scnx','เสียงชีวิตในย่านทั้ง 6 แบบอยู่ในตาราง',()=>{const U=AU();return !!U&&!!U.SCNX&&Object.keys(SCX).every(k=>same(U.SCNX[k],SCX[k]))},()=>{const U=AU();if(U&&U.SCNX)Object.keys(SCX).forEach(k=>{U.SCNX[k]=SCX[k].slice()})});
 R('au_scn','เขตหมู่บ้านรื่นรมย์มีรายการเสียงชีวิตครบ 6 แบบ',()=>{const U=AU();const L=U&&U.SCN&&U.SCN[ZID];return Array.isArray(L)&&L.length===6&&L.every(e=>Array.isArray(e)&&!!SCB[e[0]]&&e[1]>0)},()=>{const U=AU();AS.scn='';if(!scnSet()&&U&&U.SCN)U.SCN[ZID]=Object.keys(SCB).map(k=>[k,SCB[k]])});
 R('au_zbed','ลูปสำรองบรรยากาศของหมู่บ้านรื่นรมย์',()=>{const U=AU();return !!U&&!!U.ZBED&&same(U.ZBED[ZID],ZB)},()=>{const U=AU();if(U&&U.ZBED)U.ZBED[ZID]=ZB.slice()});
 R('au_pla','รหัสเสียงข้ามประตูมิติให้คนรอบตัวลงทะเบียนครบ',()=>{const U=AU();return !!U&&U.ACTREG.includes('mwtp')&&U.ACTRX.includes('mwtpin')&&Object.keys(PLAX).every(c=>same(U.PLA[c],PLAX[c]))},()=>{reg()});
 R('au_lab','ป้ายหน้าที่ของไฟล์เสียงใหม่ในคลังเสียง',()=>{const U=window.__KNUSE;return Array.isArray(U)&&Object.keys(LAB).every(n=>U.some(a=>a&&a[0]===n&&a[1]===LAB[n]))},()=>{labels()});
 R('au_role','เสียงประตูมิติในหมู่บ้านลำธารใสเป็นไฟล์ใหม่',()=>{const U=AU();return !!U&&!!U.ROLE.n_mwgv&&same(U.KNB.n_mwgv,['r_mwgate_2'])&&Array.isArray(U.ROLE.n_mwgv.kn)&&U.ROLE.n_mwgv.kn.length===1&&U.ROLE.n_mwgv.kn[0].kn==='r_mwgate_2'},null,{s:1});
 R('au_mus','ทำนองดนตรีของหมู่บ้านรื่นรมย์ (เครื่องดนตรีจีนโบราณ ทำนองของตัวเอง)',()=>{const U=AU();const m=U&&U.MSTY&&U.MSTY.mwres;return !!m&&m.bpm>0&&!['village','city','rjcity','rjtea'].some(k=>same(U.MSTY[k],m))},null,{s:1});
 R('au_man','รายการชุดเสียงมีลูปประจำเขตและเสียงชนผนังของหมู่บ้านรื่นรมย์ ในชุด '+PACK,()=>{const M=man();if(!M)return true;const i=packI(),b=M.beds&&M.beds[ZID];return i>=0&&!!b&&b[0]===BEDN&&b[1]===i&&!!(M.wb192&&M.wb192.p&&Array.isArray(M.wb192.p[ZID]))&&!!(M.by&&M.by[BEDN])},null,{s:1});
 R('au_bed','ลูปประจำเขตพร้อมใช้หลังชุดเสียง '+PACK+' โหลดเสร็จ',()=>{const X=window.__SFXX189,i=packI(),U=AU();return i<0||!X||!X.blob||!X.blob[i]||!!(U&&U.KN.url[BEDN])},null,{g:5000});
 R('au_own','ไฟล์เสียงใหม่มีเจ้าของเดียว และตารางของโลกปัจจุบันใช้แต่ไฟล์ใหม่',()=>own().length===0,null,{s:1});
 R('au_used','ไฟล์เสียงใหม่ทุกไฟล์มีที่ใช้ในเกม',()=>used().length===0,null,{s:1});
})()}catch(e){console.error('R206 audio',e);try{bugLog('รอบ 206','เสียงโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('audio','ตั้งไฟล์',e)}catch(x){}}
