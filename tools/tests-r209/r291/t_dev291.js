// รอบ 291 เรื่องที่เครื่องของผู้เล่นจริงฟ้องเข้ามาเอง (ช่อง watch ของเซิร์ฟเวอร์ 24 ธ.ค. 2569 18:42 และ 19:08) ทำซ้ำแบบผู้เล่นจริงทุกเรื่อง (B291-01 ถึง B291-12)
// ใช้: node --no-warnings tools/tests-r209/r291/t_dev291.js index.html   คอมพิวเตอร์ 1 โทรศัพท์ 1 เซิร์ฟเวอร์ตัวจริง ราว 5 นาที
// รันกับเกมรุ่นก่อนแก้ (ed24c3e) ต้องตกหลายข้อ นั่นคือหลักฐานว่าชุดนี้จับอาการได้จริง
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const crypto = require('crypto'), { mk, wrap, sleep, T, done } = require('../r201/lib');
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36', SHIP = 's18_3';
const until = async (f, ms) => { const t = Date.now(); for (;;) { const v = await f(); if (v || Date.now() - t > ms) return v; await sleep(250) } };
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r291/t_dev291.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, {}), A = wrap(await H.client('เครื่องผู้เล่นคอมสองเก้าหนึ่ง', 'd291a@test.x', {})), P = wrap(await H.client('เครื่องผู้เล่นมือถือสองเก้าหนึ่ง', 'd291p@test.x', { ctx: await H.mkCtx({ userAgent: UA, viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true }) }));
  const both = [A, P], ALL = "CHK.map(f=>{try{return f()||[]}catch(e){return ['ERR '+e.message]}}).flat()", bug = (C, re, t0) => C.ev(`BUGL.filter(b=>b&&${re}.test(b.s+' '+b.m)&&b.t>=${t0 || 0}).map(b=>b.s+': '+b.m+' x'+(b.n||1))`);
  await sleep(6000); for (const C of both) { await C.play(); await C.focus(); await C.ev('(window.__t291={},1)') } // ไม่ตั้งขั้นพลังเอง กฎจริงของเซิร์ฟเวอร์จะไม่รับข้อมูลเต็ม แล้วคนอื่นไม่เห็นเรือ (เช็คลิสต์ข้อ 45)
  const key = async (C, k, gap) => { await C.page.keyboard.press(k); await sleep(gap == null ? 350 : gap) };
  const job = async (C, code, ms) => { await C.ev(`(window.__t291.j=null,(async()=>{${code}})().then(r=>{window.__t291.j={r}}).catch(e=>{window.__t291.j={r:{err:String(e&&e.message||e)}}}),1)`); const v = await until(() => C.ev('window.__t291.j'), ms || 20000); return v ? v.r : null };
  const pick = async (C, re) => { const m = await C.st(); if (m.mode !== 'menu' || !m.items) return { err: 'ไม่มีเมนู', m }; const i = m.items.findIndex(t => re.test(t || '')); if (i < 0) return { err: 'ไม่พบรายการ', items: m.items, t: m.t }; await C.ev(`(mn.i=${i},1)`); await key(C, 'Enter', 450); return { i } };

  /* ก เปิดเกมปกติ งานประจำตอนเริ่มต้องไม่ถูกจดว่าเป็นการซ่อม */
  await sleep(22000); const n1 = (await Promise.all(both.map(C => bug(C, '/ซ่อมอัตโนมัติ.*(ติดป้ายระดับอุปกรณ์ใหม่|รายการเสียงชีวิตของบ้าน)/')))).flat();
  T('ก1 เปิดเกมปกติ การติดป้ายระดับอุปกรณ์และรายการเสียงของหมู่บ้าน ไม่ถูกจดว่าเป็นการซ่อม (เดิมทุกเครื่องทุกครั้ง)', !n1.length, n1);
  const lab = await A.ev("(()=>{const id=Object.keys(I).find(k=>/ ระดับ/.test(I[k].n)&&!I[k].prm&&window.__GRANK(k)),n=I[id].n;I[id].n=n.replace(/ ระดับ[^ (]+/,'');window.__t291.g=[id,n];return I[id].n!==n})()"); await sleep(4500); const lb = await A.ev("(()=>{const g=window.__t291.g;return I[g[0]].n===g[1]})()"), lg = await bug(A, '/ติดป้ายระดับอุปกรณ์ใหม่ 1 ชิ้น/');
  T('ก2 ป้ายระดับที่ผิดจริงยังถูกซ่อมและจดไว้', lab && lb && lg.length === 1, { lab, lb, lg });

  /* ง สำนักส่วนตัว: สังกัดสำนักอื่นด้วยไม่ใช่ข้อมูลเสีย และตัวซ่อมต้องไม่วนไม่จบ */
  const at = await A.ev("(()=>{const z=Z.find(q=>!q.inn&&!q.safe&&q.r[2]-q.r[0]>300&&q.r[3]-q.r[1]>300&&!/^(ps_|bd_|mw|sg)/.test(q.id)&&zoneAt(Math.round((q.r[0]+q.r[2])/2),Math.round((q.r[1]+q.r[3])/2))===q);const x=Math.round((z.r[0]+z.r[2])/2),y=Math.round((z.r[1]+z.r[3])/2);S.ps={v:1,x,y,z:z.id,lv:1,name:'สำนักสองเก้า',npcs:[{r:'e',n:'อาวุโสหนึ่ง',f:1},{r:'d',n:'ศิษย์หนึ่ง',f:0}],t:Date.now()};S.sect=Object.keys(SECT)[0];HOOK.sectJoin(S.sect);return [z.id,x,y]})()");
  await sleep(6000); const c0 = await A.ev("BUGL.filter(b=>/สร้างสำนักส่วนตัว/.test(b.m)).reduce((n,b)=>n+(b.n||1),0)"); await sleep(12000);
  const c1 = await A.ev("BUGL.filter(b=>/สร้างสำนักส่วนตัว/.test(b.m)).reduce((n,b)=>n+(b.n||1),0)"), cq = (await A.ev(ALL)).filter(t => /สำนักส่วนตัว|อาคารตัน/.test(t));
  T('ง1 มีสำนักของตัวเองและสังกัดสำนักอื่นด้วย ตัวซ่อมไม่สร้างสำนักใหม่ซ้ำ (เดิมทุก 3 วินาทีไม่จบ) และไม่ฟ้อง', c1 === c0 && !cq.length, { at, c0, c1, cq });
  const br = await A.ev("(()=>{const i=SOLID.findIndex(s=>s.ps&&!s.pso);if(i<0)return 'ไม่มีอาคารสำนัก';SOLID.splice(i,1);return 1})()"); await sleep(5000); const ok2 = await A.ev("!!SOLID.find(s=>s.ps&&!s.pso)");
  T('ง2 อาคารสำนักหายจริง ตัวซ่อมสร้างคืนครั้งเดียวจบ', br === 1 && ok2 && (await A.ev("BUGL.filter(b=>/สร้างสำนักส่วนตัว/.test(b.m)).reduce((n,b)=>n+(b.n||1),0)")) === c1 + 1, { br, ok2 });
  await A.ev("(S.ps.fc.sto.push({id:'zz_none291',q:1}),1)"); await sleep(17000); const pf = await A.ev("(()=>{const q=window.__PF291||{};return {until:(q.until||0)>Date.now(),tot:q.tot,item:S.ps.fc.sto.some(s=>s.id==='zz_none291')}})()"), nf = await A.ev("BUGL.filter(b=>/สร้างสำนักส่วนตัว/.test(b.m)).reduce((n,b)=>n+(b.n||1),0)"), pc = (await A.ev(ALL)).filter(t => /ซ่อมไม่หาย 3 ครั้ง/.test(t));
  T('ง3 เรื่องที่ซ่อมไม่หาย ลอง 3 ครั้งแล้วหยุดและแจ้ง ของในคลังไม่ถูกลบ', pf.until && nf - (c1 + 1) === 3 && pf.item && pc.length === 1, { pf, n: nf - c1 - 1, pc });
  await A.ev("(S.ps.fc.sto=S.ps.fc.sto.filter(s=>s.id!=='zz_none291'),window.__PF291&&(window.__PF291.until=0),1)");

  /* ฉ มีผู้ติดตามอยู่ข้างตัวแล้วปีนเขาได้ */
  await A.tp(240, 236); await A.focus(); await until(() => A.ev("W.some(w=>w.fo&&w.z===zoneAt(S.x,S.y).id)"), 12000);
  const hx = await A.ev("(()=>{const p=PEAKS.find(q=>/หินคราม/.test(q.n));posAllow();S.x=p.x;S.y=p.y;S.alt=0;posNote();const w=W.find(q=>q.fo);if(!w)return 'ไม่มีผู้ติดตาม';window.__t291.iv=setInterval(()=>{w.x=S.x+1;w.y=S.y+1},100);return [p.n,p.h]})()"); await sleep(400);
  for (let i = 0; i < 4; i++) await key(A, 'PageUp', 500); const a1 = await A.ev('S.alt'); await sleep(6500); const a2 = await A.ev('S.alt'), hc = (await A.ev(ALL)).filter(t => /ปีนเขา/.test(t));
  T('ฉ1 ผู้ติดตามยืนข้างตัว กด Page Up ปีนถึงยอดได้และไม่ตกลงมาเอง (เดิมภูเขากลายเป็นพื้นราบ)', Array.isArray(hx) && a1 === hx[1] && a2 === hx[1] && !hc.length, { hx, a1, a2, hc });
  await A.ev("(clearInterval(window.__t291.iv),1)"); for (let i = 0; i < 4; i++) await key(A, 'PageDown', 350);
  const fw = await A.ev("(()=>{const p=PEAKS.find(q=>/หินคราม/.test(q.n));posAllow();S.x=p.x;S.y=p.y;S.alt=0;posNote();return 1})()"); const near1 = await until(() => A.ev("(()=>{const w=W.find(q=>q.fo);return !!w&&Math.hypot(w.x-S.x,w.y-S.y)<=9})()"), 12000);
  T('ฉ2 เดินข้ามเนินที่พื้นราบ ผู้ติดตามยังตามมาถึงข้างตัว', fw === 1 && near1, near1);
  const wt = await A.ev("(()=>{const w=W.find(q=>q.fo),AU=window.__AUDIO,D=window.__T11.DEST.find(d=>d.id==='v'),z=Z.find(q=>q.id==='v');if(!w||!D)return {err:'ไม่มีผู้ติดตามหรือวงเวทย์'};let c=null;for(let y=z.r[1];y<=z.r[3]&&!c;y++)for(let x=z.r[0];x<=z.r[2];x++)if(AU.waterSurf(x,y)==='water'&&zoneAt(x,y)===z){c=[x,y];break}if(!c)return {err:'ไม่มีน้ำ'};const f=()=>CHK.map(q=>{try{return q()||[]}catch(e){return []}}).flat().filter(t=>/แหล่งน้ำ: |วงเวทย์ปลายทาง|ผู้คน ซ้อนกัน/.test(t)),s=[w.x,w.y,w.z,w.fo],r={c};const n0=f().length;w.z='v';w.x=c[0];w.y=c[1];r.water=f().length-n0;w.x=D.x;w.y=D.y;r.door=f().length-n0;delete w.fo;r.npcDoor=f().length-n0;w.x=c[0];w.y=c[1];r.npcWater=f().length-n0;w.x=s[0];w.y=s[1];w.z=s[2];w.fo=s[3];return r})()");
  T('ฉ3 ผู้ติดตามลุยน้ำตื้นหรือเดินผ่านจุดวงเวทย์ ตัวตรวจไม่ฟ้องเท็จ แต่ผู้คนประจำที่ยืนผิดที่ยังฟ้อง', wt.water === 0 && wt.door === 0 && wt.npcDoor >= 1 && wt.npcWater >= 1, wt);
  await A.ev("(S.ps=null,1)"); await sleep(3500);

  /* จ อาคารหรือเรือมาตั้งทับที่ที่อสูรยืนอยู่ */
  const crowdJs = (zid, X, Y) => `(()=>{const L=MS.filter(m=>m.z==='${zid}'&&!m.dead&&!m.prx&&!m.tmp&&!HOOK.MAI.isBoss(m.k)).sort((a,b)=>Math.hypot(a.x-${X},a.y-${Y})-Math.hypot(b.x-${X},b.y-${Y})).slice(0,8);L.forEach((m,i)=>HOOK.aiMove(m,${X}-3+i%7,${Y}-1-Math.floor(i/7)));window.__t291.L=L;return L.length})()`, crowd = (C, zid, X, Y) => C.ev(crowdJs(zid, X, Y));
  const lookJs = sel => `(()=>{const s=SOLID.find(${sel}),L=window.__t291.L;if(!s||!L)return {err:'ไม่มีอาคาร'};const d=s.door||[],C=new Set(),M=HOOK.MAI;const r={n:L.length,inB:0,dup:0,terr:0,door:0,occ:0,at:L.map(m=>[m.x,m.y])};L.forEach(m=>{const k=m.x+','+m.y;if(m.x>=s.x0-1&&m.x<=s.x1+1&&m.y>=s.y0-1&&m.y<=s.y1+1)r.inB++;if(C.has(k))r.dup++;C.add(k);if(!HOOK.aiTerr(m).some(q=>m.x>=q[0]-2&&m.x<=q[2]+2&&m.y>=q[1]-2&&m.y<=q[3]+2))r.terr++;if(Math.max(Math.abs(m.x-d[0]),Math.abs(m.y-d[1]))<=2)r.door++;if(M.occ.get(k)!==m)r.occ++});return r})()`, look = (C, sel) => C.ev(lookJs(sel));
  const good = r => r && r.n === 8 && !r.inB && !r.dup && !r.terr && !r.door && !r.occ;
  const spot = await A.ev(`(()=>{const F=window.__SHIP.fit,t=window.__SHIP.tOf('${SHIP}'),z=Z.find(q=>q.id==='re');for(let y=z.r[1]+30;y<z.r[3]-20;y+=5)for(let x=z.r[0]+25;x<z.r[2]-25;x+=5)if(F(t,x,y-4)==='')return [x,y];return null})()`);
  await A.tp(spot[0], spot[1]); await P.tp(spot[0] + 14, spot[1] + 9); await A.focus(); await P.focus(); await sleep(2500); await A.ev(`(S.f=0,add('${SHIP}',1),1)`);
  await key(A, 'i', 500); await pick(A, /เรือเหาะ/); await pick(A, /^ใช้/); const cr = await crowd(A, 're', spot[0], spot[1] - 5); const pk = await pick(A, /วางเรือเหาะลงบนพื้น/);
  const s1 = await look(A, 's=>s.shd&&!s.shf'); T('จ1 วางเรือเหาะด้วยปุ่มจริงตรงที่มีอสูร 8 ตัว ทุกตัวถูกดันออกนอกเรือ คนละช่อง ไม่ขวางประตู (เดิมกองช่องเดียว)', good(s1), { spot, cr, pk, s1 });
  const seen = await until(() => P.ev('!!SOLID.find(s=>s.shf)'), 50000), s2 = seen ? await P.ev(`(()=>{const F=window.__SHF,L=F.list();F.set([]);${crowdJs('re', spot[0], spot[1] - 5)};F.set(L);return ${lookJs('s=>s.shf')}})()`) : null; /* ข้อมูลเรือมาจากเซิร์ฟเวอร์จริง (เกมถามทุก 20 วินาที) แล้วให้เรือลำเดิมมาจอดซ้ำตอนมีอสูรยืนอยู่ ดูผลในคำสั่งเดียวก่อนอสูรเดินต่อ */ T('จ2 เครื่องของคนอื่นที่เห็นเรือลำนี้มาจอด อสูรในเครื่องเขาถูกดันออกครบเหมือนกัน', seen && good(s2), { seen, s2 });
  const wa = await P.ev("(()=>{const s=SOLID.find(q=>q.shf);if(!s)return 0;const y=Math.round((s.y0+s.y1)/2);posAllow();S.x=s.x0-1;S.y=y;S.f=2;posNote();mode='play';mn=null;const B=window.__WB192;window.__t291.u=B.ST.unk;window.__t291.n=B.ST.n;return [S.x,S.y]})()"); await sleep(300); await key(P, 'ArrowUp', 500);
  const wb = await P.ev("(()=>{const B=window.__WB192;return {at:[S.x,S.y],unk:B.ST.unk-window.__t291.u,n:B.ST.n-window.__t291.n,last:B.ST.lastId}})()"); T('จ4 โทรศัพท์เดินชนลำเรือของคนอื่นด้วยปุ่มจริง ได้เสียงลำเรือระดับนั้น (เดิมเสียงชนกลางๆ และทุกเครื่องฟ้อง)', wa && wb.at[0] === wa[0] && wb.unk === 0 && wb.n >= 1 && wb.last === 'bd_sh3', { wa, wb });
  const g6 = await A.ev("(()=>{const z=Z.find(q=>q.id==='g6'),X=z.boss[1]-6,Y=z.boss[2]+130;const L=MS.filter(m=>m.z==='g6'&&!m.dead&&!HOOK.MAI.isBoss(m.k)).slice(0,8);L.forEach((m,i)=>HOOK.aiMove(m,X-3+i%7,Y-1-Math.floor(i/7)));window.__t291.L=L;window.__PSX.setForeign({zzdev291abc:{n:'ทดสอบทับ',o:'เจ้าสำนักอื่น',x:X,y:Y,z:'g6',l:2,t:Date.now()-1000}},'me');return window.__PSX.list().length})()"), s3 = await look(A, 's=>s.pso');
  T('จ3 สำนักของผู้เล่นอื่นมาตั้งในแถบถิ่นบอส วิหคเพลิงถูกพากลับเข้าอาณาเขตของมันเอง ไม่ทับกัน (เดิมพ้นอาณาเขตแล้วถูกดึงกลับจุดเกิดกลางการสู้)', g6 === 1 && good(s3), { g6, s3 }); await A.ev("(window.__PSX.setForeign({},'me'),1)");

  /* ช เสียงเท้าคนอื่น */
  const spa = C => C.ev('window.__SPAS.steps'), walk = async (C, k, ms) => { await C.page.keyboard.down(k); await sleep(ms); await C.page.keyboard.up(k) };
  await A.ev(`(posAllow(),S.x=${spot[0]},S.y=${spot[1] + 12},posNote(),1)`); await P.ev(`(posAllow(),S.x=${spot[0] + 5},S.y=${spot[1] + 14},S.f=2,posNote(),1)`); await sleep(1500);
  const p0 = await spa(A); await walk(P, 'ArrowRight', 2500); await walk(P, 'ArrowLeft', 2500); await sleep(700); const p1 = await spa(A), MUTE = /^เสียงเท้าผู้เล่นอื่น: /, m1 = (await A.ev(ALL)).filter(t => MUTE.test(t));
  T('ช1 โทรศัพท์เดินด้วยปุ่มจริง 5 วินาที คอมพิวเตอร์ได้ยินเสียงเท้าต่อเนื่อง ตัวตรวจเงียบ', p1 - p0 >= 15 && !m1.length, { d: p1 - p0, m1 });
  const bst = await job(A, `const me='x';for(let b=0;b<4;b++){for(let i=0;i<14;i++)spOthers([{id:'zzburst',x:S.x+3+i+(b%2?14-2*i:0),y:S.y+2,t:HOOK.srvNow()+i*100,a:'G:0',q:0}],me);await new Promise(r=>setTimeout(r,900))}return ${ALL}.filter(t=>${MUTE}.test(t))`);
  T('ช2 เน็ตของเขาสะดุดแล้วก้าวมาถึงเป็นชุด ทิ้งก้าวเก่าตามที่ตั้งใจ ตัวตรวจไม่ฟ้องเท็จ', Array.isArray(bst) && !bst.length, bst);
  await A.ev("(Object.defineProperty(window.__SPAS,'q',{get:()=>[],set:()=>{},configurable:true}),1)"); const w2 = walk(P, 'ArrowRight', 5200), t2 = Date.now(); const mt = await until(async () => { const r = (await A.ev(ALL)).filter(t => /ไม่มีก้าวไหนดัง/.test(t)); return r.length && r }, 5000); await w2;
  await A.ev("(Object.defineProperty(window.__SPAS,'q',{value:[],writable:true,configurable:true,enumerable:true}),1)"); const p2 = await spa(A); await walk(P, 'ArrowLeft', 2500); await sleep(500); const p3 = await spa(A);
  T('ช3 ทำให้คิวเสียงเท้าพังจริงแบบบั๊กรอบ 263 ตัวตรวจจับได้ใน 5 วินาที เลิกพังแล้วได้ยินต่อเอง', !!mt && p3 - p2 >= 7, { mt, ms: Date.now() - t2, d: p3 - p2 });

  /* ค บ้านในโลกใบเล็ก และป้ายที่เก็บในหีบ */
  const uid = await A.ev('HOOK.vc().MP.auth.currentUser.uid'), h = crypto.createHash('sha256').update('pw|' + uid).digest('hex').slice(0, 10), pw = await A.ev("Z.find(q=>q.id==='bd_hmwf').r"), cx = Math.round((pw[0] + pw[2]) / 2), cy = Math.round((pw[1] + pw[3]) / 2);
  await A.ev(`(S.hm={box:[{id:'pwp_${h}_0',q:1}],cd:{}},1)`); H.th.engine.write(null, [{ p: 'pwpass/' + h, v: { u: uid, n: 'เครื่องผู้เล่นคอมสองเก้าหนึ่ง', r: 2, t: 1, s: 30, hx: cx + 40, hy: cy + 30, ht: 6, hc: 1 } }], { admin: true });
  const hs = await until(() => A.ev('!!SOLID.find(s=>s.pwh)'), 15000); await sleep(1500);
  const wl = await A.ev("(()=>{const B=window.__WB192,s=SOLID.find(q=>q.pwh);if(!s)return {err:'ไม่มีบ้าน'};const u=B.ST.unk,r=B.hit(s.id,'t');return {id:s.id,r,unk:B.ST.unk-u,last:B.ST.lastId}})()"), ck = (await A.ev(ALL)).filter(t => /อาคารตัน|ไม่มีเสียงผนัง|ไม่รู้จัก/.test(t));
  T('ค1 คฤหาสน์ในโลกใบเล็ก เดินชนผนังได้เสียงผนังของบ้านหลังนั้น ตัวตรวจไม่ฟ้องว่าไม่พบประตูหรือไม่มีเสียง', hs && wl.r === true && wl.unk === 0 && wl.last === 'bd_hm6' && !ck.length, { wl, ck });
  await A.ev("(S.hm.box.push({id:'zz_future291',q:2}),add('hm_1',1),1)"); await A.play(); await A.ev('(window.__HM54T.goHome(),1)'); await sleep(4500); // ผ่านรอบของตัวซ่อม 3 วินาทีไปแล้วหนึ่งรอบ
  const bx = await A.ev("(()=>{const z=zoneAt(S.x,S.y),w=W.find(q=>q.hm&&q.z===z.id&&/หีบเก็บของ/.test(q.n));if(!w)return {err:z&&z.id};posAllow();S.x=w.x;S.y=w.y+1;S.f=0;posNote();mode='play';mn=null;return {z:z.id,n:w.n}})()"); await sleep(300); await key(A, 'Enter', 900); await until(() => A.ev("/^bd_hr1/.test((zoneAt(S.x,S.y)||{}).id)"), 4000);
  bx.in = await A.ev("(()=>{const z=zoneAt(S.x,S.y),L=W.filter(q=>q.z===z.id),w=L.find(q=>/หีบ/.test(q.n)&&!/ประตู/.test(q.n));if(!w)return {err:z.id,L:L.map(q=>q.n)};posAllow();S.x=w.x;S.y=w.y+1;S.f=0;posNote();mode='play';mn=null;return w.n})()"); await sleep(300); await key(A, 'Enter', 700); const pb = await pick(A, /^ถอน .*โลกใบเล็ก/); if (await until(() => A.page.isVisible('#in'), 3000)) { await A.page.fill('#in', '1'); await key(A, 'Enter', 600) }
  const ba = await A.ev(`({bag:S.inv.filter(a=>a&&a.id==='pwp_${h}_0').reduce((n,a)=>n+a.q,0),box:S.hm.box.map(b=>b.id+' '+b.q)})`); T('ค2 ป้ายผ่านรุ่นเก่าในหีบบ้านไม่ถูกลบ ถอนออกมาเข้ากระเป๋าด้วยปุ่มจริงได้ และของที่เกมยังไม่รู้จักยังอยู่ในหีบ (เดิมตัวซ่อมลบทั้งสองอย่างใน 3 วินาที)', ba.bag === 1 && ba.box.join() === 'zz_future291 2', { bx, pb, ba }); await A.play(); await A.ev("(S.hm.box=[],remN('hm_1',1),1)"); await A.tp(spot[0], spot[1] + 12);

  /* ฌ ตารางหาแผนที่ คำตอบต้องเหมือนไล่ทีละแผนที่ทุกประการ */
  const zx = await job(A, "const X=window.__ZIX291;if(!X)return {err:'ไม่มีตาราง'};const t=Date.now();while(!X.ok&&Date.now()-t<6000){zoneAt(1,1);await new Promise(r=>setTimeout(r,200))}const r={ok:X.ok,bad:X.test(40000)};const z={id:'zz291',n:'ทดสอบ',r:[900000,900000,900100,900100]};Z.push(z);r.add=zoneAt(900050,900050)===z;Z.pop();r.del=zoneAt(900050,900050)===undefined;const w=Z.find(q=>q.id==='bd_hmwf'),o=w.r;const e=[o[2]+30,Math.round((o[1]+o[3])/2)];r.out=zoneAt(e[0],e[1])!==w;w.r=[o[0]-60,o[1]-60,o[2]+60,o[3]+60];X.ok=0;r.grow=zoneAt(e[0],e[1])===w;w.r=o;X.ok=0;r.back=zoneAt(e[0],e[1])!==w;r.nan=zoneAt(NaN,5)===undefined&&zoneAt(-5,-5)===undefined;return r") || {};
  T('ฌ1 หาแผนที่จากตารางใหม่ 40,000 จุดตรงกับวิธีเดิมทุกจุด เพิ่ม ลด หรือขยายแผนที่แล้วคำตอบถูกทันที', zx.ok === 1 && zx.bad === 0 && zx.add && zx.del && zx.out && zx.grow && zx.back && zx.nan, zx);

  /* ซ อสูรแผนที่อื่นยังเดินเตร่เท่าเดิม และตื่นทันทีเมื่อผู้เล่นไปถึง */
  await A.ev("(()=>{const z=Z.find(q=>q.id==='nl00');tele(Math.round((z.r[0]+z.r[2])/2),Math.round((z.r[1]+z.r[3])/2),'ทดสอบย้ายตำแหน่ง');mode='play';mn=null;return 1})()"); await sleep(4000);
  await A.ev("(()=>{const g=HOOK.aiGrp(zoneAt(S.x,S.y).id);const L=MS.filter(m=>!m.dead&&m.ai&&!m.tmp&&!m.pw&&!HOOK.MAI.isBoss(m.k)&&HOOK.aiGrp(m.z)!==g&&!/^nl/.test(m.z));window.__t291.F=L.filter((m,i)=>i%Math.ceil(L.length/500)===0).map(m=>[m,m.x,m.y]);return 1})()"); await sleep(45000);
  const fr = await A.ev("(()=>{const F=window.__t291.F.filter(q=>MS.includes(q[0])&&!q[0].dead);const d=F.map(q=>Math.max(Math.abs(q[0].x-q[1]),Math.abs(q[0].y-q[2])));const S1=new Set();let dup=0,terr=0;MS.forEach(m=>{if(m.dead||m.pwoff)return;const k=m.x+','+m.y;if(S1.has(k))dup++;S1.add(k);if(!HOOK.aiTerr(m).some(q=>m.x>=q[0]-2&&m.x<=q[2]+2&&m.y>=q[1]-2&&m.y<=q[3]+2))terr++});return {n:F.length,mv:d.filter(v=>v>0).length,avg:Math.round(d.reduce((a,b)=>a+b,0)/d.length*10)/10,dup,terr}})()");
  T('ซ1 ผู้เล่นไปอยู่เกาะไกล อสูรในแผนที่ที่ไม่มีใครอยู่ยังเดินเตร่ใน 45 วินาที ไม่ทับกัน ไม่ออกนอกอาณาเขต', fr.n > 300 && fr.mv >= fr.n * .85 && fr.avg >= 8 && fr.dup === 0 && fr.terr === 0, fr);
  const go = await A.ev("(()=>{const z=Z.find(q=>q.id==='fb');const x=Math.round((z.r[0]+z.r[2])/2)+40,y=Math.round((z.r[1]+z.r[3])/2)+60;tele(x,y,'ทดสอบย้ายตำแหน่ง');mode='play';mn=null;window.__t291.F=MS.filter(m=>m.z===z.id&&!m.dead&&!HOOK.MAI.isBoss(m.k)&&Math.max(Math.abs(m.x-S.x),Math.abs(m.y-S.y))>75).map(m=>[m,m.x,m.y]);return [z.id,window.__t291.F.length]})()"); await sleep(12000);
  const mv = await A.ev("(()=>{const F=window.__t291.F;return [F.length,F.filter(q=>q[0].x!==q[1]||q[0].y!==q[2]).length]})()"); T('ซ2 พอกลับมาถึงป่าหมูป่า อสูรที่อยู่ไกลในแผนที่นั้นเริ่มเดินใน 12 วินาที', mv[0] > 40 && mv[1] >= mv[0] * .75, { go, mv });

  /* ข หน้าเกมหยุดทั้งหน้า (พับจอ เครื่องค้าง) แล้วตื่น */
  const STOP = /หยุดทำงาน|หยุดค้าง|ตกค้าง|ถึงเวลาเกิด|ไม่ทำงาน|พักค้าง/, t0 = await P.ev('Date.now()'); await P.ev('(()=>{const t=Date.now();while(Date.now()-t<34000);return 1})()'); await sleep(17000);
  const iss = (await P.ev(`Object.values(window.__BG.issues).filter(q=>q.t>=${t0}).map(q=>q.x)`)).filter(t => STOP.test(t)), bg = (await bug(P, '/./', t0)).filter(t => /หยุดทำงานเกิน|หยุดทำงาน เริ่ม|เริ่มลูปเกม|ตกค้าง/.test(t));
  T('ข1 โทรศัพท์หยุดทั้งหน้า 34 วินาทีแล้วตื่น ไม่มีคำเตือนเท็จว่าระบบหยุดทำงาน และไม่จดบั๊กเท็จ', !iss.length && !bg.length, { iss, bg });
  await P.ev('(clearInterval(window.__MW.iv),1)'); const rv = await until(async () => (await bug(P, '/เริ่มลูปเกมของโลกปัจจุบันใหม่/', t0)).length > 0, 14000), tk = await P.ev('Date.now()-window.__MW.tickT'); T('ข2 ระบบหยุดจริงระบบเดียว ตัวซ่อมยังจับได้และเริ่มให้ใหม่', rv && tk < 1500, { rv, tk });
  await A.ev("(window.__t291.on=1,window.__t291.sw=-1,CHK.push(()=>window.__t291.on?['TEST291 real']:[],()=>{const s=window.__BGT.sweeps,q=window.__t291;if(q.sw<0)q.sw=s;return q.sw===s?['TEST291 blink']:[]}),1)");
  const live = () => A.ev("window.__BG.live?window.__BG.live():null"), l1 = await until(async () => { const L = await live(); return L && L.some(t => /TEST291 real/.test(t)) && L }, 30000), bl = await A.ev("Object.values(window.__BG.issues).some(q=>/TEST291 blink/.test(q.x))"); await A.ev('(window.__t291.on=0,1)'); const l2 = await until(async () => { const L = await live(); return L && !L.some(t => /TEST291/.test(t)) }, 30000);
  T('ข3 รายงานที่ส่งเซิร์ฟเวอร์มีเฉพาะเรื่องที่ยังเป็นอยู่จริง เรื่องชั่วพริบตาไม่ส่ง แก้แล้วหายจากรายงาน', !!l1 && !l1.some(t => /TEST291 blink/.test(t)) && bl && l2, { l1, bl, l2 });

  /* ฎ จบ */
  const MEANT = /^console: BG (หีบเก็บของ: มีของที่เกมไม่รู้จัก|สำนักส่วนตัว|ผู้ติดตาม|TEST291 |เสียงเท้าผู้เล่นอื่น|โลกปัจจุบัน: ลูปเกมหยุดทำงาน)/; // ระบบที่ชุดนี้ตั้งใจทำพัง (ข้อ ง ค2 ช3 ข2 ข3) ยอมเฉพาะข้อความในคอนโซลของระบบนั้น ผลสุดท้ายของตัวตรวจต้องเงียบทุกตัว
  await sleep(3000); const fin = []; for (const C of both) { fin.push(...await C.chk(), ...await C.dgh(), ...C.errs().filter(t => !MEANT.test(t))) } T('ฎ1 ตัวตรวจทุกตัวเงียบ คอนโซลไม่มีข้อผิดพลาด ทั้งคอมพิวเตอร์และโทรศัพท์', !fin.length, fin.slice(0, 8));
  await H.close(); process.exit(done('รอบ 291 เรื่องที่เครื่องผู้เล่นฟ้อง') ? 1 : 0);
})().catch(e => { console.error('CRASH', e && e.stack || e); process.exit(2) });
