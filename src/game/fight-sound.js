// ===== fight-sound.js : ตัวกันและตัวซ่อมของเสียงการต่อสู้ (รอบ 297 กฎเหล็กข้อ 35) =====
// ตัวเล่นเสียงอยู่ใน audio-engine.js (ตาราง FGB FGX FGS FGW ฟังก์ชัน fgOf fgHit และจุด mhit hit mdie ใน posCue) ไฟล์นี้มีตัวตรวจ ตัวซ่อม ตัวตรวจตอนเริ่ม ข่าว F5 และคู่มือ
// เพิ่มอสูรที่ตีไม่เหมือนตระกูล: ใส่รหัสใน FGX ของ audio-engine.js เพิ่มเสียงใหม่: ฟังด้วย tools/soundear.py ก่อนเสมอ

//#region [game 003000] รอบ 297: เสียงการต่อสู้ ตัวกัน ตัวซ่อม ข่าว และคู่มือ | window.__FS297
/* ตัวกัน 5 อย่าง: ตารางชนิดการตีหายหรือชี้ชุดที่ไม่มี / รายชื่อไฟล์ของชุดหายหรือถูกเปลี่ยน / ไฟล์หาย / ไฟล์ที่ถอดรหัสแล้วเงียบหรือสั้นแบบเสียงติ๊กเดิม / อสูรตีแล้วไม่มีเสียงพร้อมเล่น 3 ครั้งติดกัน
   ตัวซ่อม: ใส่ค่าที่จำไว้ตอนเปิดเกมคืน สร้างที่อยู่ไฟล์ใหม่จากข้อมูลในหน่วยความจำ ถอดรหัสใหม่ เรื่องเดียวกันซ่อมไม่เกิน 3 ครั้ง แล้วหยุดและฟ้อง ไม่วนซ่อม */
try{(()=>{const N='เสียงการต่อสู้',F={on:0,up:Date.now(),wake:Date.now(),last:Date.now(),fix:0,err:0,T:{},M:{},seen:new WeakMap(),tr:{},L:[]};window.__FS297=F;
 const AU=()=>window.__AUDIO||{},FS=()=>AU().FS,TB=['S','X','B','W'],EXTRA=['hit_crush','hit_punch','hit_leather','hit_block','hit_clash','hit_fall','bossclang','bossimp','sw_sword','sw_punch','sw_staff','hum_hurt','fhurt','imp_earth','boss_roar'];
 const core=()=>[...new Set(EXTRA.concat(Object.values(F.T.S||{}),Object.values(F.T.W||{})))],vox=()=>{const V=window.__MVOX||{},o=[];Object.keys(V).forEach(k=>['atk','hurt','die'].forEach(t=>{if(V[k]&&V[k][t])o.push(V[k][t])}));return o},sets=()=>[...new Set(core().concat(vox()))];
 /* จำค่าที่ถูกตอนเปิดเกม (ชุดเสียงตีและชุดเสียงร้องจู่โจม ร้องเจ็บ ร้องตอนตายของอสูรทุกชนิด) */
 const learn=()=>{const f=FS(),K=AU().KN;if(!f||!K||!K.pack)return 0;TB.forEach(t=>{F.T[t]=Object.assign({},f[t])});sets().forEach(k=>{const A=AU().rs(k);if(A.length)F.M[k]=A.slice()});F.B={};Object.keys(AU().BLK||{}).forEach(c=>{F.B[c]=AU().BLK[c].map(a=>a.slice())});/* รอบ 306: เสียงตีโดนเกราะปราณตามขนาดตัว */F.on=Date.now();return 1};
 F.late=()=>{if(F.on)sets().forEach(k=>{const A=AU().rs(k);if(A.length)F.M[k]=A.slice()})};/* รอบ 325: ชุดเสียงมาหลังเกมเริ่ม (knLate ใน audio-engine.js) จำรายชื่อไฟล์ของแต่ละชุดใหม่ ตารางชนิดการตียังเป็นของตอนเปิดเกม */
 /* ไฟล์ที่ถอดรหัสแล้วใช้ได้ไหม ดูครั้งเดียวต่อหนึ่งบัฟเฟอร์ */
 const good=(n,b)=>{let v=F.seen.get(b);if(v!==undefined)return v;v=1;try{if(!(b.duration>=.1))v=0;else{const d=b.getChannelData(0);let pk=0;for(let i=0;i<d.length;i+=7){const a=d[i]<0?-d[i]:d[i];if(a>pk)pk=a}if(!(pk>.08))v=0}}catch(e){v=0}F.seen.set(b,v);return v};
 /* รายการที่เสีย: [รหัสเรื่อง, ข้อความ, วิธีซ่อม] */
 const bad=()=>{const o=[];if(!F.on)return o;const f=FS(),A=AU(),K=A.KN;
  TB.forEach(t=>{const T=f[t]||{},G=F.T[t],m=Object.keys(G).filter(k=>T[k]!==G[k]);if(m.length)o.push(['t'+t,'ตารางชนิดการตีหาย '+m.length+' ช่อง เช่น '+m[0],()=>Object.assign(T,G)])});
  Object.keys(F.M).forEach(k=>{const G=F.M[k],L=A.rs(k);if(L.length!==G.length||G.some((n,i)=>L[i]!==n))o.push(['s'+k,'ชุด '+k+' ไฟล์ไม่ครบ',()=>{const R=f.R[k]||(f.R[k]=[]);R.length=0;G.forEach(n=>R.push(n))}]);
   G.forEach(n=>{if(!K.url[n])o.push(['u'+n,'ไม่มีไฟล์ '+n,()=>{if(K.bytes[n]){K.url[n]=URL.createObjectURL(new Blob([K.bytes[n]],{type:'audio/mpeg'}))}}]);
    else if(K.buf[n]?!good(n,K.buf[n]):(A.KQ.fail[n]||0)>=3)o.push(['b'+n,'ไฟล์ '+n+' เงียบหรือถอดรหัสไม่ได้',()=>f.again(n)])})});
  /* รอบ 306 (B306-01): เสียงตีโดนเกราะปราณตามขนาดตัวต้องอยู่ครบ ไฟล์ต้องอยู่ในชุด hit_block และรหัสของคนรอบตัวต้องเป็นไฟล์เดียวกับที่คนโดนได้ยิน */
  {const B=A.BLK,BC=A.BLKC,P=A.PLA,HB=A.rs('hit_block'),nm={s:'เล็ก',m:'กลาง',l:'ใหญ่'};if(B&&BC&&P)Object.keys(F.B||{}).forEach(c=>{const G=F.B[c],same=x=>Array.isArray(x)&&x.length===G.length&&G.every((a,i)=>x[i]&&x[i][0]===a[0]&&x[i][1]===a[1]&&x[i][2]===a[2]);
    if(!same(B[c])||!same(P[BC[c]]))o.push(['k'+c,'เสียงตีโดนเกราะปราณของตัว'+nm[c]+'หายหรือไม่ตรงกับที่คนรอบตัวได้ยิน',()=>{B[c]=G.map(a=>a.slice());P[BC[c]]=G.map(a=>a.slice())}]);else if(G.some(a=>!HB.includes(a[0])))o.push(['h'+c,'เสียงตีโดนเกราะปราณของตัว'+nm[c]+'ชี้ไฟล์ที่ไม่อยู่ในชุด',()=>{}])});
   else if(F.on)o.push(['k0','ไม่มีตารางเสียงตีโดนเกราะปราณตามขนาดตัว',()=>{}])}
  const q=f.N;if(q.bad>=3&&q.badT>F.wake)o.push(['q','อสูรตีแล้วไม่มีเสียง '+q.bad+' ครั้งติดกัน ชุด '+q.badS,()=>{const S=[...new Set([q.badS,'hit_crush','hit_punch','hit_leather'])];S.forEach(k=>A.rs(k).forEach(n=>{if(!K.buf[n])f.again(n)}));q.bad=0}]);
  return o};
 /* หน้าเกมเพิ่งตื่น (พับจอ เครื่องค้าง) ให้เวลาถอดรหัสก่อน ไม่ฟ้อง */
 const awake=()=>{const n=Date.now();if(n-F.last>15000)F.wake=n;F.last=n;return n-F.wake>10000};
 const run=fx=>{if(!F.on){if(Date.now()-F.up>4000)learn();return}if(!awake())return;bad().forEach(b=>{const t=F.tr[b[0]]|0;if(t>=3)return;F.tr[b[0]]=t+1;try{b[2]();F.fix++;if(fx)fx.push(['fs_'+b[0].slice(0,20),N+': '+b[1]+' ซ่อมแล้ว'])}catch(e){F.err++;F.L.push(String(e&&e.message||e).slice(0,80))}})};
 F.bad=bad;F.run=run;F.learn=learn;F.sets=sets;
 /* หน้าที่เสียง รหัสของคนรอบตัว และลำดับเสียง ที่ยังชี้ไฟล์เก่าของชุดที่เปลี่ยนแล้ว (B297-12) เว้นเสียงครางในลำดับตายของตัวละครหญิงที่ผู้บงการสั่งไว้รอบ 188 */
 const KEEP={r_fhurt_1:1},stale=()=>{const A=AU(),o=[],NW={};Object.keys(F.M).forEach(k=>{if(F.M[k].every(n=>/_3\d\d$/.test(n)))NW[k]=1});const old=n=>{const m=/^r_(.+)_(\d+)$/.exec(String(n));return !!m&&!!NW[m[1]]&&+m[2]<300&&!KEEP[n]},ex=x=>[].concat(x).reduce((L,y)=>L.concat(A.knExp(y)),[]);
  Object.keys(A.ROLE||{}).forEach(r=>{const R=A.ROLE[r];(R.kn||[]).concat(R.knf||[]).forEach(e=>{if(e&&old(e.kn))o.push('หน้าที่ '+r+' '+e.kn)})});Object.keys(A.PLA||{}).forEach(c=>(A.PLA[c]||[]).forEach(a=>ex(a[0]).forEach(n=>{if(old(n))o.push('รหัส '+c+' '+n)})));Object.keys(A.SEQ||{}).forEach(c=>(A.SEQ[c]||[]).forEach(a=>ex(a[0]).forEach(n=>{if(old(n))o.push('ลำดับ '+c+' '+n)})));return [...new Set(o)]};F.stale=stale;
 /* ซ่อมไม่หายเกิน 3 ครั้งยังฟ้องต่อ ระหว่างกำลังซ่อมไม่ฟ้อง (ถอดรหัสใช้เวลา) */
 const chk=()=>{const o=[];try{if(F.on&&Date.now()-F.wake>10000)bad().forEach(b=>{if((F.tr[b[0]]|0)>=3||b[0][0]!=='b')o.push(N+': '+b[1])});if(F.err>5)o.push(N+': ตัวซ่อมผิดพลาดสะสม '+F.err+' ครั้ง');if(!F.on&&AU().KN&&AU().KN.pack&&Date.now()-F.up>20000)o.push(N+': ตัวกันยังไม่ทำงาน')}catch(e){o.push(N+': ตัวตรวจพัง '+(e&&e.message))}return o.slice(0,4)};F.chk=chk;
 CHK.push(()=>chk());
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{run(fx)}catch(e){F.err++}});
 /* ตัวตรวจตอนเริ่ม: อสูรทุกชนิดมีเสียงตีของตัวเอง และทุกชุดมีให้สลับไม่ซ้ำ */
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{const f=FS();if(!f)return is.push(N+': ไม่มีตารางชนิดการตี');if(!AU().KN||!AU().KN.pack)return;const M=Object.keys(MD).filter(k=>MD[k]&&!AU().rs(f.S[f.of(k)]||'').length);if(M.length)is.push(N+': อสูรไม่มีเสียงตี '+M.length+' ชนิด เช่น '+M.slice(0,3).join(' '));
  const V=window.__MVOX||{},W=Object.keys(MD).filter(k=>MD[k]&&V[k]&&['atk','hurt','die'].some(t=>!AU().rs(V[k][t]||'').length));if(W.length)is.push(N+': อสูรไม่มีเสียงร้อง '+W.length+' ชนิด เช่น '+W.slice(0,3).join(' '));
  const S=core().filter(k=>AU().rs(k).length<3);if(F.on&&S.length)is.push(N+': ชุดเสียงน้อยเกินไป '+S.join(' '));
  if(F.on){const st=stale();if(st.length)is.push(N+': ยังเล่นไฟล์เก่าของชุดที่เปลี่ยนแล้ว '+st.length+' จุด เช่น '+st[0]);const P=AU().PLA||{};if(!P.shhit||!P.shhits||!P.shhitl||!(P.hurt||[]).some(a=>a[0]==='hit_punch')||!(P.fhurt||[]).some(a=>a[0]==='hit_punch'))is.push(N+': รหัสโดนตีของคนรอบตัวไม่ครบ ต้องมีเสียงกระทบตัว เสียงร้อง และเสียงเกราะปราณกันไว้ได้')}}catch(e){is.push(N+': ตัวตรวจตอนเริ่มพัง '+(e&&e.message))}});
 /* ---------- ข่าว F5 และคู่มือ ---------- */
 const TT='เสียงการต่อสู้ใหม่ รอบ 297',GL=['อสูรแต่ละแบบตีไม่เหมือนกันแล้ว ฟังออกว่าโดนอะไร','หมาป่ากัด เสือดาวข่วน หมีกับราชสีห์ตะปบ หมูป่าขวิด งูกับแมงมุมฉก นกใช้กรงเล็บตะครุบ','วานรกับหุ่นศิลาทุบ มังกร จระเข้ และราชาหมาป่างับ ทหารวิญญาณฟัน','ตัวใหญ่และบอสมีแรงกระแทกซ้อน ยิ่งตัวใหญ่ยิ่งหนัก','อสูรธาตุมีเสียงกระทบตัวทุกครั้ง เดิมได้ยินแต่เสียงธาตุ','อสูรธาตุน้ำ ทอง ไม้ 10 ชนิดเคยตีแล้วเงียบ ตอนนี้มีเสียงแล้ว','เจ้าตีโดน เสียงตามศาสตราที่ถือ กระบี่กับดาบฟัน ทวนแทง กระบองฟาด ค้อนทุบ กรงเล็บข่วน','เสียงอสูรร้องจู่โจม ร้องเจ็บ และร้องตอนตาย ชัดและดังเท่ากันทุกชนิด','เปิดเกราะปราณแล้วโดนตี ได้ยินเสียงโลหะกันไว้ได้ ไม่ร้องเจ็บ','ผู้เล่นตีกัน คนโดนได้ยินเสียงโดนตีที่ตัวเองแล้ว ตีโดนเกราะปราณได้ยินเสียงกันไว้ได้ทั้งคนตี คนโดน และคนรอบตัว','คนรอบตัวได้ยินชนิดการตีเดียวกับเจ้า'];
 const NL=['อสูรตีและเจ้าตีได้ยินเสียงใหม่ทั้งหมด หนักแน่นและชัดกว่าเดิม','ฟังออกว่าโดนกัด ข่วน ตะปบ ขวิด ฉก ตะครุบ งับ ทุบ หรือฟัน','อสูรธาตุน้ำ ทอง ไม้ ที่เคยตีแล้วเงียบ มีเสียงแล้ว','เสียงกระทบเปลี่ยนตามศาสตราที่เจ้าถือ','ผู้เล่นตีกันมีเสียงโดนตี และตีโดนเกราะปราณมีเสียงกันไว้ได้','รายละเอียดอยู่ในคู่มือเกม'];
 const old=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !m||+m[1]<297},rdy=()=>typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&NEWS.some(n=>n&&n.gd==='r273'),get=()=>NEWS.find(n=>n&&n.gd==='r297'),top=o=>Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&old(n)?n.id:0));
 const nPut=()=>{if(!rdy())return 0;newsFix();/* ใส่ชิ้นเดิมคืนและเรียงก่อนเสมอ (B294-08) */const o=get(),mx=top(o);if(o){if(o.id>mx)return 0;o.id=mx+10;return 1}NEWS.push({id:mx+10,d:'2026-12-25',c:[C_SYS],gd:'r297',h:'รอบ 297: เสียงการต่อสู้ใหม่ อสูรแต่ละแบบตีไม่เหมือนกัน',b:NL.slice()});return 1};
 const gOpen=()=>menu('คู่มือ '+TT,GL.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>x&&x.back?A.guide():say(x?x.t:'',1)});
 const gPut=()=>{let f=0;const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r297!==gOpen){G0.r297=gOpen;f++}const GX=window.__GDX;if(Array.isArray(GX)&&!GX.some(x=>x&&x[0]===TT)){GX.push([TT,GL.slice()]);f++}return f};
 gPut();setTimeout(()=>{try{nPut();gPut()}catch(e){F.err++}},9000);F.nPut=nPut;F.gPut=gPut;F.gOpen=gOpen;
 const nBad=()=>{if(!rdy()||Date.now()-F.up<20000)return '';newsFix();const n=get();if(!n||n.id<=top(n))return 'ข่าวหายหรือไม่อยู่บนสุดของรอบเก่า';return !window.__GOPEN||window.__GOPEN.r297!==gOpen?'คู่มือหาย':''};F.nBad=nBad;
 CHK.push(()=>{try{const m=nBad();return m?[N+': '+m]:[]}catch(e){return[N+': ตัวตรวจข่าวพัง']}});
 window.__R5FXH.push(fx=>{try{if(Date.now()-F.up<12000)return;if(nPut())fx.push(['fs_news',N+': ใส่ข่าวคืน']);if(gPut())fx.push(['fs_guide',N+': ใส่คู่มือคืน'])}catch(e){F.err++}});
})()}catch(e){console.error('FS297',e);try{bugLog('รอบ 297','ตัวกันเสียงการต่อสู้ไม่สำเร็จ '+(e&&e.message))}catch(x){}}
//#endregion [game 003000]
