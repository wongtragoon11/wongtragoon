// รอบ 226: เสียงเดินแยก 30 พื้นที่ และเสียงชนแยก 44 สิ่งในย่านรื่นรมย์ ตามที่ผู้บงการเลือก (ทดสอบเท่านั้น)
// ใช้: node r226/t_snd226.js ไฟล์เกม truth226.json (คำตอบจริงจาก build226/cand/truth226.py)
// ก ไฟล์เกม  ข พื้นทุกช่องตรงตัวพิสูจน์  ค สิ่งที่ชนทุกคู่ตรงตัวพิสูจน์  ง เดินจริงทุกพื้นที่ได้เสียงชุดที่เลือก ชื่อพื้นตรง  จ เดินชนจริงทุกสิ่ง ได้รหัสเสียงชนของสิ่งนั้น
// ฉ รถจอดและรถวิ่ง  ช ก้าวในฉากคอนโด  ซ ป้ายในคลังเสียง  ฌ ตัวตรวจทั้งหมดผ่าน ไม่มีข้อผิดพลาด
const fs = require('fs');
const { T, done } = require('../r201/lib');
const { boot, key, wait, tp, face, rules, chk, badSay, hear, sleep, J } = require('../r218/lib218');
(async () => {
  const file = process.argv[2], tf = process.argv[3]; if (!file || !tf) { console.error('ใช้: node r226/t_snd226.js ไฟล์เกม truth226.json'); process.exit(2) }
  const src = fs.readFileSync(file, 'utf8'), TR = JSON.parse(fs.readFileSync(tf, 'utf8'));
  T('ก1 ไม่มีไฟล์เสียงเท้าและเสียงชนชุดเดิมเหลือในไฟล์เกม', !/r_mw(conc|stone|tile|grass|gravel|wall|fence)_\d/.test(src));
  T('ก2 ไฟล์เสียงใหม่ 113 ไฟล์มีที่มา ชุดเสียงที่ผู้บงการส่งมา ป้ายรอบ 226', (src.match(/"r_m5[a-z0-9]+_\d":"ชุดเสียงที่ผู้บงการส่งมา ไฟล์ [^"]* รอบ 226"/g) || []).length === 113);
  T('ก3 ไม่มีชื่อเกมอื่นในไฟล์เกม', !new RegExp(['li', 'fe\\s*in\\s*na', 'ture|aud', 'io\\s*wan', 'der|ca', 'fe\\s*ty', 'coon'].join(''), 'i').test(src));
  const { H, X } = await boot(file, [['ผู้ทดสอบรอบ226', 'r226@test.x']]); const A = X[0];
  const W = 'window.__MW.sys.world', AS = 'window.__MW.sys.audio';
  // ---------- ข พื้นทุกช่อง ----------
  const wt = await A.ev(`(()=>{const W0=${W},a=W0.wti(),b=Uint8Array.from(atob(${J(TR.wti)}),c=>c.charCodeAt(0));if(!a||a.length!==b.length)return {len:a&&a.length};let bad=0,ex=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i]){bad++;if(ex.length<5)ex.push([i%W0.N,Math.floor(i/W0.N),a[i],b[i]])}return {bad,ex,same:JSON.stringify(W0.WTOP)===${J(J(TR.WT))},W26:{n:W0.W26.n,miss:W0.W26.miss,bmiss:W0.W26.bmiss,ms:W0.W26.ms}}})()`);
  T('ข1 พื้นตามพื้นที่ของทุกช่องที่เดินได้ (205,576 ช่อง) ตรงกับตัวพิสูจน์ความครบทุกช่อง', wt && wt.bad === 0 && wt.same && wt.W26.n === 205576 && wt.W26.miss === 0, wt);
  // ---------- ค สิ่งที่ชนทุกคู่ ----------
  let cb = 0, cex = []; const P = TR.pairs;
  for (let i = 0; i < P.length; i += 4000) { const r = await A.ev(`(()=>{const W0=${W},L=${J(P.slice(i, i + 4000))};let bad=0,ex=[];L.forEach(p=>{const b=W0.bTop(p[2],p[3],p[0],p[1]);if(b!==p[4]){bad++;if(ex.length<3)ex.push(p.concat([b]))}});return {bad,ex}})()`); cb += r.bad; cex = cex.concat(r.ex) }
  T('ค1 สิ่งที่ชนของทุกคู่ (ช่องเดินได้ สิ่งกีดขวางรอบตัว 8 ทิศ ' + P.length + ' คู่) ตรงกับตัวพิสูจน์ความครบ', cb === 0, cex.slice(0, 5));
  const bc = await A.ev(`(()=>{const W0=${W};return {bn:W0.W26.bn,bmiss:W0.W26.bmiss,BT:W0.BTOP.length,zero:W0.BTOP.filter(t=>!(W0.W26.bc[t]>0)&&t!=='car_parked'&&t!=='car_moving')}})()`);
  T('ค2 ตัวนับในเกมเห็นคู่ชนครบเท่าตัวพิสูจน์ ไม่มีคู่ที่ไม่รู้สิ่งที่ชน ทุกสิ่ง 42 แบบในกริดมีจุดชนจริง', bc.bn === P.length && bc.bmiss === 0 && bc.BT === 44 && bc.zero.length === 0, bc);
  // ---------- ง เดินจริงทุกพื้นที่ ----------
  await A.ev(`(()=>{const U=window.__AUDIO,A9=${AS};U.knWant(A9.FILES26,1);return 1})()`);
  const rdy = await wait(A, `(()=>{try{const U=window.__AUDIO;return ${AS}.FILES26.every(n=>!!U.KN.buf[n])===true}catch(e){return false}})()===true`, 30000);
  T('ง1 เสียงใหม่ 113 ไฟล์ถอดรหัสได้ครบในเบราว์เซอร์จริง', rdy);
  const spot = {}; { const b = Buffer.from(TR.wti, 'base64'); for (let i = 0; i < b.length; i++) { const j = b[i]; if (j && !spot[j]) spot[j] = [i % 601, Math.floor(i / 601)] } }
  const fw = [];
  for (let j = 1; j <= TR.WT.length; j++) {
    const [l, t] = spot[j], top = TR.WT[j - 1];
    const r = await A.ev(`(()=>{const U=window.__AUDIO,A9=${AS},F=U.FOOT,o=[S.x,S.y,S.alt,S.fl];S.x=12000+${l};S.y=40000+${t};S.alt=0;S.fl=false;const out=[];let sf='',nm='';try{sf=window.__SURF.at(S.x,S.y);nm=window.__SURF.now();for(let i=0;i<6;i++){F.t=0;U.stepPlay();out.push(F.lastN)}}finally{S.x=o[0];S.y=o[1];S.alt=o[2];S.fl=o[3]}const set=A9.FS[sf],L=U.FT[set]||[];return {sf,set,nm,want:A9.SURFT[sf],ok:out.every(n=>L.includes(n)),out:out.slice(0,3),g:(U.FSURF[sf]||{}).g}})()`);
    if (!(r.sf === 'm5' + top && r.ok && r.nm === r.want && r.g === .58)) fw.push([top, r]);
  }
  T('ง2 เดินจริงบนทุกพื้นที่ทั้ง 30 แบบ เสียงเท้ามาจากชุดที่ผู้บงการเลือก ชื่อพื้นที่เกมบอกตรงกับวัสดุ ความดัง 0.58', fw.length === 0, fw.slice(0, 3));
  // ---------- จ เดินชนจริงทุกสิ่ง ----------
  const pick = {}; for (const p of P) { const o = p[0] === p[2] || p[1] === p[3]; if (!pick[p[4]] || (o && !pick[p[4]].o)) pick[p[4]] = { p, o } }
  const fb = []; const says = [];
  for (const top of Object.keys(pick)) {
    const [l, t, x, y] = pick[top].p, condo = l >= 420 && l <= 560 && t >= 46 && t <= 88;
    /* ในคอนโด: ระบบคอนโดย้ายคนที่วาร์ปเข้าไปเองออกมาหน้าประตูในไม่กี่ร้อยมิลลิวินาที จึงวาร์ป หันหน้า และก้าวในคำสั่งเดียว (ฟังก์ชัน move ตัวเดียวกับปุ่มลูกศรขึ้น) ข้างนอกกดปุ่มจริง */
    let n0, y2;
    if (condo) { n0 = await A.ev('window.__WB192.ST.n'); y2 = await hear(A, () => A.ev(`(walk=false,posAllow(),S.x=12000+${l},S.y=40000+${t},posNote(),mode='play',mn=null,S.f=DX.findIndex((v,i)=>v===${x - l}&&DY[i]===${y - t}),move(S.f),1)`), 380) }
    else { await tp(A, l, t); await face(A, x - l, y - t); n0 = await A.ev('window.__WB192.ST.n'); y2 = await hear(A, () => key(A, 'ArrowUp', 380)) }
    y2.forEach(s => says.push(s));
    const r = await A.ev(`({id:window.__WB192.ST.lastId,n:window.__WB192.ST.n,pos:[S.x-12000,S.y-40000],L:(window.__WB192.PL[window.__WB192.ST.lastId]||[]).map(e=>e[0])})`);
    if (!(r.id === 'mw1_' + top && r.n === n0 + 1 && (condo || (r.pos[0] === l && r.pos[1] === t)))) fb.push([top, pick[top].p, r]);
  }
  T('จ1 เดินชนจริงทุกสิ่ง ' + Object.keys(pick).length + ' แบบในกริด ได้เสียงชนของสิ่งนั้น (รหัส mw1_สิ่งที่ชน) ตัวละครไม่ทะลุ', Object.keys(pick).length === 42 && fb.length === 0, fb.slice(0, 3));
  T('จ2 ข้อความตอนชนอ่านได้ ไม่มีคำผิดรูป', badSay(says).length === 0 && says.length > 0, badSay(says).slice(0, 3));
  const wb = await A.ev(`(()=>{const D=window.__SFXX189.man.wb192,U=window.__AUDIO,A9=${AS};return {bad:${W}.BTOP.filter(t=>{const L=D.p['mw1_'+t];return !L||L.length!==1||L[0][0]!=='r_'+A9.BKF[t]+'_1'||!U.KN.url[L[0][0]]||!D.n['mw1_'+t]}),mw1:D.p.mw1}})()`);
  T('จ3 ข้อมูลเสียงชนครบ 44 สิ่ง ไฟล์ตามที่ผู้บงการเลือก มีชื่อสิ่งที่ชน เสียงชนของเขตเป็นไฟล์ใหม่', wb.bad.length === 0 && wb.mw1 && wb.mw1[0][0] === 'r_m5kcon_1', wb);
  // ---------- ฉ รถจอดและรถวิ่ง ----------
  const car = await A.ev(`(()=>{const T9=window.__MW.sys.traffic,o=T9.occ,W0=${W},out={};try{const c=[12000+150,40000+293];T9.occ=()=>({v:1.2,P:{th:'รถเก๋ง'},ln:0});S.x=c[0];S.y=c[1]-1;const a=window.__MW.blk(c[0],c[1],S.x,S.y);out.mv=[a,window.__MW.bumpK(c[0],c[1])];T9.occ=()=>({v:0,P:{th:'รถเก๋ง'},ln:0});const b=window.__MW.blk(c[0],c[1],S.x,S.y);out.pk=[b,window.__MW.bumpK(c[0],c[1])]}finally{T9.occ=o}return out})()`);
  T('ฉ1 ก้าวลงหน้ารถที่กำลังวิ่งผ่าน = เสียงแตรรถ (mw1_car_moving) / ชนรถที่จอด = mw1_car_parked', car.mv && car.mv[1] === 'mw1_car_moving' && car.pk && car.pk[1] === 'mw1_car_parked' && /อันตราย/.test(car.mv[0]) && /จอด/.test(car.pk[0]), car);
  // ---------- ช ก้าวในฉากคอนโด ----------
  const st = await A.ev(`(()=>{const A9=${AS},U=window.__AUDIO,W0=${W},o=[S.x,S.y],got=[];const e0=HOOK.envK;HOOK.envK=(n,q)=>{got.push(n);return e0(n,q)};try{let c=null;for(let t=0;t<W0.N&&!c;t++)for(let l=0;l<W0.N;l++){if(W0.walkK(12000+l,40000+t)==='lobby'){c=[l,t];break}}S.x=12000+c[0];S.y=40000+c[1];const ok=A9.stepNow(.55);return {ok,got,want:U.FT[A9.FS.m5lobby]}}finally{HOOK.envK=e0;S.x=o[0];S.y=o[1]}})()`);
  T('ช1 ก้าวในฉากคอนโดและชีวิตประจำวันใช้ชุดเสียงเท้าของพื้นที่ยืนอยู่ (ล็อบบี้ = กระเบื้อง แบบ 3)', st.ok === true && st.got.length === 1 && st.want.includes(st.got[0]), st);
  // ---------- ซ ป้ายในคลังเสียง ----------
  const lb = await A.ev(`(()=>{const U=window.__KNUSE||[],A9=${AS};const lab={};U.forEach(e=>{(lab[e[0]]=lab[e[0]]||[]).push(e[1])});return {miss:A9.FILES26.filter(n=>!lab[n]),bad:A9.FILES26.filter(n=>(lab[n]||[]).some(t=>/mw1_|undefined|NaN|null/.test(t)))}})()`);
  T('ซ1 ไฟล์ใหม่ทุกไฟล์มีป้ายในคลังเสียง อ่านได้ ไม่มีรหัสภายใน', lb.miss.length === 0 && lb.bad.length === 0, lb);
  // ---------- ฌ ตัวตรวจ ----------
  await sleep(4500);
  const nw = await A.ev(`(()=>{const n=NEWS.find(x=>x&&x.gd==='r226'),A9=${AS},BAD=/undefined|NaN|\\[object|\\bnull\\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม/;return {has:!!n,top:!!n&&!NEWS.some(x=>x&&x!==n&&x.id>=n.id&&!/^r2(2[6-9]|[3-9]\\d)/.test(String(x.gd||''))),lines:n?n.b.length:0,bad:[A9.H226,A9.TT226].concat(A9.NB226).filter(t=>typeof t!=='string'||!t.trim()||BAD.test(t)),gd:!!(window.__GOPEN&&window.__GOPEN.r226)&&(window.__GDX||[]).some(x=>x&&x[0]===A9.TT226)}})()`);
  T('ฌ0 ข่าว F5 ของรอบ 226 อยู่บนสุด 6 บรรทัด ข้อความอ่านได้ และคู่มือรอบ 226 อยู่ในคู่มือเกม', nw.has && nw.top && nw.lines === 6 && nw.bad.length === 0 && nw.gd, nw);
  const ru = await rules(A); const ck = await chk(A);
  T('ฌ1 ตัวตรวจของโลกปัจจุบันผ่านทุกข้อ (รวม w_wtop w_btop w_bk au_files26 au_used26 au_bump26 au_fs26 au_fsurf au_ft au_surfn hm_surf)', ru.bad.length === 0 && ru.err === 0, ru);
  T('ฌ2 ตัวตรวจ CHK ของเกมไม่พบปัญหา', ck.length === 0, ck.slice(0, 5));
  const ce = await A.ev('(window.__CONSOLE_ERR||[]).slice(0,5)').catch(() => []);
  T('ฌ3 ไม่มีข้อผิดพลาดในคอนโซล', !ce || ce.length === 0, ce);
  await H.close(); done('r226 เสียงเดินและเสียงชน');
})().catch(e => { console.error('พัง', e); process.exit(1) });
