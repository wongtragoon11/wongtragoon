#!/usr/bin/env node
/* บอทสำรวจทุกแผนที่ (รอบ 371 ผู้บงการสั่ง 1 ม.ค. 2570 01:41 ถึง 01:59 "ส่งเข้าไปหลายๆคน ... ข้อมูลต้อง real time ... ตรวจสอบทุกแผนที่ ... ติดตั้งตัวฟังเสียงเข้าไปด้วย ถ้ามันฟังเสียงไม่ได้มันก็ไม่รู้ว่าอะไรผิด")
   เปิดเกมในเครื่องทดสอบ (ไม่แตะเซิร์ฟเวอร์จริง ไม่กวนผู้เล่น) ส่งบอทหลายคนที่มีชื่อ แบ่งกันเข้าทุกแผนที่ของทุกโลก บอททุกคนมีหู คือตัวฟังลำโพงของเกม r297/rec297.js ซึ่งจดชื่อไฟล์เสียงทุกครั้งที่เกมสั่งเล่นจริง
   ใช้: node --no-warnings tools/scout.js                  ทุกแผนที่ บอท 3 คน (เครื่องหน่วยความจำ 8 GB รับได้ราว 4 คน)
        node --no-warnings tools/scout.js --bots 6         จำนวนบอท (1 ถึง 8)
        node --no-warnings tools/scout.js --only mw1,rj1   เฉพาะแผนที่ที่บอก (ขึ้นต้นด้วยคำนี้ก็นับ)
        node --no-warnings tools/scout.js --town           วางเมืองใหม่จาก tools/towns/rimbueng.js ก่อน แล้วตรวจรวมไปด้วย
        node --no-warnings tools/scout.js --out ไฟล์.jsonl  ที่เก็บผลทีละบรรทัด (ตั้งต้น /tmp/scout.jsonl)
        node --no-warnings tools/scout.js --capital        เมืองหลวงสิบย่านกับทางหลวงห้าผืน (รอบ 379) เพิ่มข้อตรวจอาคาร จุดกด คนในเมือง คิว และจำนวนที่ให้ทำกิจกรรม
   ผลออกทันทีทีละเรื่อง หนึ่งบรรทัดต่อหนึ่งเรื่อง: เวลา ชื่อบอท แผนที่ ชนิด รายละเอียด  ชนิดดูที่ KIND ข้างล่าง  จบแล้วสรุปจำนวนต่อชนิดและต่อแผนที่
   ในแต่ละแผนที่บอททำสองอย่าง
   หนึ่ง เล่นจริงด้วยการกดปุ่ม: เดินสี่ทิศ กด R L A Tab M แล้วฟังว่าเกมพูดอะไรและลำโพงเล่นเสียงอะไร
   สอง ไล่ทั้งแผนที่แบบเร็ว: ทุกจุดที่มีชื่อเดินถึงไหม เดินอัตโนมัติไปถึงไหม (กติกาเดียวกับวงเดินของเกม) ชื่อเสียหรือซ้ำที่เดิมไหม จุดจมอยู่ในของแข็งไหม พื้นมีชื่อไหม
   เพิ่มข้อตรวจใหม่: เพิ่มชนิดใน KIND แล้วเรียก hit(บอท, แผนที่, ชนิด, รายละเอียด) ห้ามลดข้อตรวจ */
'use strict';
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1'; process.env.IPO_DIR = require('path').join(__dirname, '..');
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const { mk, wrap, sleep } = require(path.join(ROOT, 'tools/tests-r209/r201/lib')), RC = require(path.join(ROOT, 'tools/tests-r209/r297/rec297'));
const KIND = { cap: 'เมืองหลวงไม่ครบ', pop: 'คนในเมืองผิด', err: 'ข้อผิดพลาดของโปรแกรม', chk: 'ตัวตรวจในเกมฟ้อง', say: 'ข้อความเสีย', mute: 'เดินแล้วไม่มีเสียง', quiet: 'กดแล้วเกมไม่พูด', lost: 'จุดที่เดินไม่ถึง', walk: 'เดินอัตโนมัติไปไม่ถึง', name: 'ชื่อจุดเสีย', same: 'สองจุดทับที่เดียวกัน', solid: 'จุดจมอยู่ในของแข็ง', surf: 'พื้นไม่มีชื่อ', stuck: 'ขยับไม่ได้เลย', start: 'เข้าแผนที่ไม่ได้', info: 'จดไว้' };
const NAMES = ['ธนากร', 'สุภาวดี', 'กิตติพงษ์', 'พิมพ์ชนก', 'อนุชา', 'ศิริพร', 'วีรยุทธ', 'กมลวรรณ'];
const arg = k => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1] || '' }, has = k => process.argv.includes(k);
const NB = Math.max(1, Math.min(8, +(arg('--bots') || 3) || 3)), ONLY = (arg('--only') || '').split(',').filter(Boolean), OUT = arg('--out') || '/tmp/scout.jsonl';
const BADSAY = /undefined|NaN|\[object|null\b|Infinity/, until = async (f, ms) => { const t = Date.now(); for (; ;) { let v = false; try { v = await f() } catch (e) { } if (v) return v; if (Date.now() - t > (ms || 10000)) return false; await sleep(80) } };
const T0 = Date.now(), cnt = {}, byZ = {}; fs.writeFileSync(OUT, '');
function hit(bot, z, k, d) { cnt[k] = (cnt[k] || 0) + 1; if (k !== 'info') byZ[z] = (byZ[z] || 0) + 1; const o = { t: +((Date.now() - T0) / 1000).toFixed(1), bot, z, k, d: String(d).slice(0, 400) }; fs.appendFileSync(OUT, JSON.stringify(o) + '\n'); console.log(`[${o.t}] ${bot} | ${z} | ${KIND[k] || k} | ${o.d}`) }
// ---------- โค้ดที่รันในหน้าเกม ----------
const ZLIST = `(()=>Z.filter(z=>z&&z.id).map(z=>{const P=W.filter(w=>w&&w.z===z.id&&w.n&&Number.isFinite(w.x)&&Number.isFinite(w.y));return {id:z.id,n:String(z.n||''),mw:z.mw?1:0,min:z.min||0,p:P.length}}))()`;
const FREE = `const MWX=window.__MW,blkM=(x,y,fx,fy)=>{try{const b=MWX&&MWX.blk(x,y,fx,fy);if(!b)return false;let k='';try{k=String(MWX.bumpK(x,y)||'')}catch(e){}return !/car_(moving|parked)/.test(k)}catch(e){return false}}/* รถที่วิ่งผ่านหรือจอดชั่วคราวไม่นับเป็นทางตัน เกมรอรถผ่านเอง */,free=(x,y,fx,fy)=>{const q=zoneAt(x,y);return !!q&&q.id===ZID&&!npcBlk(x,y,q)&&(!!solidAt(fx,fy)||!solidAt(x,y))&&!blkM(x,y,fx,fy)};`;
// จุดเริ่มของแผนที่: จุดที่มีชื่อจุดแรกที่ยืนได้ หรือช่องข้างจุดนั้น
const START = id => `(()=>{const ZID=${JSON.stringify(id)};${FREE}{const q0=zoneAt(S.x,S.y);if(q0&&q0.id===ZID&&!solidAt(S.x,S.y))return [S.x,S.y]}/* บอทยืนอยู่ในแผนที่นี้แล้ว (จุดเกิดของผู้เล่น) ใช้ที่ยืนจริง */const P=W.filter(w=>w&&w.z===ZID&&Number.isFinite(w.x)&&Number.isFinite(w.y));for(const w of P)for(const d of [[0,0],[0,1],[1,0],[0,-1],[-1,0],[1,1],[-1,-1],[1,-1],[-1,1],[0,2],[2,0],[0,-2],[-2,0]]){const x=w.x+d[0],y=w.y+d[1],q=zoneAt(x,y);if(q&&q.id===ZID&&!solidAt(x,y)&&!npcBlk(x,y,q)&&!blkM(x,y,x,y))return [x,y]}return null})()`;
// ไล่ช่องที่เดินถึงจากจุดเริ่มทั้งกรอบแผนที่ (z.r) แล้วตรวจทุกจุดที่มีชื่อ
const SCAN = (id, s) => `(()=>{const ZID=${JSON.stringify(id)};${FREE}const zz=Z.find(z=>z.id===ZID),R=zz&&zz.r,P=W.filter(w=>w&&w.z===ZID&&Number.isFinite(w.x)&&Number.isFinite(w.y)),o={n:0,full:0,lost:[],name:[],same:[],solid:[],surf:[],pts:[]},SU=window.__SURF;
 if(!R||!(R[2]>R[0])||!(R[3]>R[1]))return {__err:'ไม่มีกรอบแผนที่'};const X0=R[0],Y0=R[1],NW=R[2]-R[0]+1,NH=R[3]-R[1]+1;
 if(NW*NH<=16000000){const seen=new Uint8Array(NW*NH),st=new Uint8Array(NW*NH),np=new Set();for(const w of W)if(w&&w.npc&&!w.fo&&!w.fk&&w.z===ZID)np.add((w.y-Y0)*NW+(w.x-X0));
  const sol=i=>{let v=st[i];if(!v){const x=X0+i%NW,y=Y0+Math.floor(i/NW),q=zoneAt(x,y);v=st[i]=(!q||q.id!==ZID||np.has(i))?3:solidAt(x,y)?2:1}return v};
  const q=new Int32Array(NW*NH);let h=0,t=0;const si=(${s[1]}-Y0)*NW+(${s[0]}-X0);q[t++]=si;seen[si]=1;
  while(h<t){const c=q[h++],cx=c%NW,cy=(c-cx)/NW,cs=sol(c);for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){if(!dx&&!dy)continue;const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=NW||ny>=NH)continue;const ni=ny*NW+nx;if(seen[ni])continue;const v=sol(ni);if(v===3||(v===2&&cs!==2)||blkM(X0+nx,Y0+ny,X0+cx,Y0+cy))continue;seen[ni]=1;q[t++]=ni}}
  o.n=t;const ok=(x,y)=>{x-=X0;y-=Y0;return x>=0&&y>=0&&x<NW&&y<NH&&seen[y*NW+x]},near=(x,y)=>{for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)if(ok(x+dx,y+dy))return 1;return 0};
  for(const w of P)if(!w.fo&&!w.crv&&!near(w.x,w.y))o.lost.push([w.x,w.y,String(w.n||'').slice(0,50)]);
  for(let i=0;i<t;i+=Math.max(1,Math.floor(t/400))){const c=q[i],x=X0+c%NW,y=Y0+Math.floor(c/NW);let sf='';try{sf=String(SU.at(x,y)||'')}catch(e){sf='!'+e.message}if(!sf||sf==='undefined'||sf[0]==='!'){o.surf.push([x,y,sf]);if(o.surf.length>5)break}}}
 else o.full=1;
 const at=new Map();for(const w of P){const nm=String(w.n===undefined?'':w.n);if(!nm||/undefined|NaN|\\[object|null/.test(nm))o.name.push([w.x,w.y,nm.slice(0,50)]);
  const k=w.x*131072+w.y;if(at.has(k)&&at.get(k)!==nm&&!w.fo&&!w.crv&&!w.lm)o.same.push(at.get(k).slice(0,30)+' = '+nm.slice(0,30)+' @'+w.x+','+w.y);else at.set(k,nm);
  if(w.npc&&!w.fk&&!w.fo&&solidAt(w.x,w.y))o.solid.push([w.x,w.y,nm.slice(0,50)]);if(nm&&!w.lm&&!w.fo&&!w.crv)o.pts.push([w.x,w.y,w.npc?1:0])}
 return o})()`;
// จำลองวงเดินอัตโนมัติของเกม (game-core.js ส่วน 000490) ไปยังจุดที่ให้ ทีละชุด
const WALK = (id, s, L) => `(()=>{const ZID=${JSON.stringify(id)};${FREE}const L=${JSON.stringify(L)},bad=[],x0=S.x,y0=S.y;posAllow();const here=()=>{try{return !!(MWX&&MWX.here())}catch(e){return false}};
 for(const p of L){S.x=${s[0]};S.y=${s[1]};const g={n:'จุด',x:p[0],y:p[1],z:ZID,npc:p[2]?'x':undefined},H=[];let res='';
  for(let i=0;i<5000;i++){const dx=g.x-S.x,dy=g.y-S.y,dd=Math.hypot(dx,dy);if(dd<1||(dd<=2&&(p[2]||solidAt(g.x,g.y)||blkM(g.x,g.y,S.x,S.y)))){res='ok';break}
   const sx=Math.sign(dx),sy=Math.sign(dy),f=(a,b)=>free(S.x+a,S.y+b,S.x,S.y);let ch=null;try{if(here())ch=MWX.next(g);else if(SOLID.length)ch=swNext(g)}catch(e){res='ตัวหาเส้นทางพัง '+e.message;break}const bk=H[H.length-1];
   for(const q of [0,1])for(const a of [[sx,sy],[sx,0],[0,sy]]){if(!ch&&(a[0]||a[1])&&(q||(S.x+a[0])+','+(S.y+a[1])!==bk)&&f(a[0],a[1]))ch=a}
   if(!ch){const sd=sx&&!sy?[[0,1],[0,-1]]:sy&&!sx?[[1,0],[-1,0]]:[];for(const a of sd){if(f(a[0],a[1])){ch=a;break}}}
   const key=S.x+','+S.y;if(H.filter(k=>k===key).length>=3){res='เดินวนที่เดิม';break}H.push(key);if(H.length>12)H.shift();
   if(!ch){res='ไม่มีทางไปต่อ';break}if(!f(ch[0],ch[1])){res='ก้าวต่อไปไม่ได้';break}S.x+=ch[0];S.y+=ch[1]}
  if(res!=='ok')bad.push([p[0],p[1],res||'เกิน 5000 ก้าว',S.x,S.y])}
 S.x=x0;S.y=y0;posNote();return bad})()`;
// ---------- เมืองหลวง (รอบ 379): อาคาร จุดกด ที่ให้ทำกิจกรรม คนในเมือง และคิว ----------
const CAPZ = ['mww1', 'mww2', 'mww3', 'mww4', 'mww5', 'mwc1', 'mwc2', 'mwc3', 'mwc4', 'mwc5', 'mwc6', 'mwc7', 'mwc8', 'mwc9', 'mwc10'], CAPN = {};
const CAPQ = id => `(()=>{const z=${JSON.stringify(id)},MW=window.__MW,C=MW.sys.cpeople,o={kid:0,act:{},dead:[],noact:0,plan:[],np:[],ppl:0,voice:0,q:{},use:0};const K=new Map();for(const w of W)if(w&&w.z===z&&w.kid&&!w.pp){if(!K.has(w.kid))K.set(w.kid,[]);K.get(w.kid).push(w);if(w.npc&&typeof NPC7[w.npc]!=='function')o.dead.push(String(w.n).slice(0,40)+' '+w.npc)}o.kid=K.size;
 const A=C.places(z);A.forEach(p=>{o.act[p.act]=(o.act[p.act]||0)+1});o.noact=K.size-A.length;const U=new Set();const NO=new Set(['mwbench']);for(const w of W)if(w&&w.z===z&&w.npc&&!w.pp&&!NO.has(w.npc)){const p=w.kid&&A.find(q=>q.id===w.kid);if(w.kid?!(p&&p.act==='home'):!w.fk)U.add(w.kid||w.npc+'@'+Math.round(w.x/12)+','+Math.round(w.y/12))}/* บ้านไม่นับเป็นที่ทำกิจกรรม */o.use=U.size;
 if(!C.dOf(z)||!A.length)return o;const b=Math.floor(MW.sys.time.sNow()/C.SB),P=MW.sys.people,TL=new Map();A.forEach(p=>{const t=C.tOf(p.x,p.y);if(p.act!=='home')TL.set(t.join(),t)});o.tile=TL.size;o.thin=0;const seen=new Set();
 for(const t of TL.values()){for(let k=b;k<b+3;k++)o.plan=o.plan.concat(C.planBad(z,t[0],t[1],k));const s=C.sim(z,t[0],t[1],b);if(Object.keys(s.P).length<5)o.thin++;
  for(const i in s.P){const c=P.CIT[C.FIRST+ +i];o.ppl++;seen.add(c[0]);if(C.has(c[0]))o.voice++;const G=s.P[i];for(const g of G.filter(g=>g.k==='walk').slice(0,3)){const m=(g.t0+g.t1)/2;let a=C.at(z,G,m);for(let n=0;n<60&&a&&a.wait;n++){C.rstep(4000);a=C.at(z,G,m)}o.leg=(o.leg||0)+1;if(g.lt>0){o.late=(o.late||0)+1;o.mlt=Math.max(o.mlt||0,Math.round(g.lt/1000))}if(!a||a.np)o.np.push(P.nameOf(c)+' ไป '+g.act+' '+g.pl)}}}
 o.uniq=seen.size;A.filter(p=>C.QA.has(p.act)).forEach(p=>{let mx=0;for(let k=b;k<b+3;k++){const s=C.simK(z,p.id,k);mx=Math.max(mx,(s&&s.Q[p.id]||[]).length)}o.q[p.id]=mx});return o})()`;
async function capJob(B, z) {
  const A = B.A, nm = B.name, id = z.id, r = await A.ev(CAPQ(id)); if (!r || r.__err) return hit(nm, id, 'err', 'ตรวจเมืองหลวงพัง ' + (r && r.__err));
  CAPN[id] = r.use; r.dead.slice(0, 10).forEach(x => hit(nm, id, 'cap', 'จุดกดไม่มีคนตอบ ' + x)); if (r.dead.length > 10) hit(nm, id, 'cap', `และอีก ${r.dead.length - 10} จุดที่ไม่มีคนตอบ`);
  if (/^mwc/.test(id)) { if (r.use < 8) hit(nm, id, 'cap', `ที่ให้ทำกิจกรรมมี ${r.use} แห่ง เป้า 8 แห่งขึ้นไป`); if (!Object.keys(r.act).length) hit(nm, id, 'pop', 'ไม่มีอาคารที่คนในเมืองมาใช้ได้ (ช่อง act ในชุดอาคาร)'); else if (!r.ppl) hit(nm, id, 'pop', 'ไม่มีคนในแผนของย่าน'); else if (!r.voice) hit(nm, id, 'pop', 'คนของย่านยังไม่มีชุดเสียงสักคน') }
  r.plan.slice(0, 5).forEach(x => hit(nm, id, 'pop', 'แผนผิด ' + x)); r.np.slice(0, 8).forEach(x => hit(nm, id, 'pop', 'เดินไปไม่ถึง ' + x));
  hit(nm, id, 'info', `เมืองหลวง อาคาร ${r.kid} หลัง ใช้ทำกิจกรรมได้ ${r.use} แห่ง ช่วงตึก ${r.tile} คนในแผน ${r.ppl} คนละคน ${r.uniq} มีเสียง ${r.voice} เดินไม่ถึง ${r.np.length} จาก ${r.leg || 0} ไปช้ากว่าแผน ${r.late || 0} ช้าสุด ${r.mlt || 0} วินาที คิว ${JSON.stringify(r.q)} ที่ ${JSON.stringify(r.act)}`);
}
// ---------- งานของบอทหนึ่งคนในหนึ่งแผนที่ ----------
async function zoneJob(B, z) {
  const A = B.A, nm = B.name, id = z.id;
  const s = await A.ev(START(id)); if (!s || s.__err) return hit(nm, id, z.p ? 'start' : 'info', z.p ? 'หาช่องยืนไม่ได้ ' + (s && s.__err || '') : 'แผนที่นี้ไม่มีจุดที่มีชื่อ ข้าม');
  await A.play(); await A.ev(`(posAllow(3000),S.x=${s[0]},S.y=${s[1]},S.alt=0,S.med=false,walk=false,mode='play',mn=null,posNote(),1)`); await sleep(700);
  const zn = await A.ev('(zoneAt(S.x,S.y)||{}).id'); if (zn !== id) return hit(nm, id, 'info', 'ยังตรวจไม่ได้ แผนที่นี้ใช้พิกัดร่วมกับ ' + zn + ' ต้องเข้าทางประตูของมันเอง (ดินแดนลับ โลกใบเล็ก ห้องในอาคาร)');
  // หนึ่ง เล่นจริงพร้อมหู
  await A.focus(); let moved = 0, heard = 0;
  for (const k of ['up', 'right', 'down', 'left']) {
    for (let i = 0; i < 3; i++) {
      const t = await RC.now(A), m = await A.mark(), p0 = await A.ev('[S.x,S.y]'); await A.press(k, 330); const p1 = await A.ev('[S.x,S.y,String(window.__SURF.at(S.x,S.y))]'), snd = await RC.names(A, t), sy = await A.says(m);
      const mv = p0[0] !== p1[0] || p0[1] !== p1[1]; if (mv) moved++; if (Array.isArray(snd) && snd.length) heard++;
      if (mv && Array.isArray(snd) && !snd.length) hit(nm, id, 'mute', `ก้าวไป ${p1[0]},${p1[1]} บนพื้น ${p1[2]} ลำโพงไม่เล่นเสียงใด`);
      for (const x of sy) if (BADSAY.test(String(x))) hit(nm, id, 'say', String(x));
      if (await A.ev("mode!=='play'")) { await A.press('Escape', 150); await A.play() }
    }
  }
  if (!moved) hit(nm, id, 'stuck', `กดเดินสี่ทิศ 12 ครั้งจาก ${s[0]},${s[1]} ไม่ขยับเลย`);
  for (const k of ['r', 'a', 'Tab', 'm']) { // Tab ตอนไม่มีเป้าเงียบโดยตั้งใจ (รอบ 173) จึงไม่นับว่าเงียบ
    const m = await A.mark(); await A.press(k, 450); const sy = await A.says(m), st = await A.st();
    if (k !== 'Tab' && !sy.length && !(st.items && st.items.length)) hit(nm, id, 'quiet', 'ปุ่ม ' + k); for (const x of sy.concat(st.items || [], [st.t || ''])) if (BADSAY.test(String(x))) hit(nm, id, 'say', 'ปุ่ม ' + k + ': ' + x);
    await A.press('Escape', 150); await A.play();
  }
  for (const c of await A.chk()) hit(nm, id, 'chk', c); // ถามตัวตรวจของเกมก่อนงานไล่แผนที่ เพราะงานไล่ทำให้หน้าเกมหยุดหลายวินาที ตัวจับเวลาของเกมจะฟ้องเท็จ (เช็คลิสต์ข้อ 42)
  // สอง ไล่ทั้งแผนที่
  const r = await A.ev(SCAN(id, s)); if (!r || r.__err) return hit(nm, id, 'err', 'ไล่แผนที่พัง ' + (r && r.__err));
  if (r.full) hit(nm, id, 'info', 'แผนที่ใหญ่เกิน 16 ล้านช่อง ไม่ได้ไล่ช่องที่เดินถึง ตรวจด้วยเดินอัตโนมัติอย่างเดียว'); r.lost.slice(0, 10).forEach(p => hit(nm, id, 'lost', p.join(' '))); if (r.lost.length > 10) hit(nm, id, 'lost', `และอีก ${r.lost.length - 10} จุด รวม ${r.lost.length} (ห้องที่เข้าทางประตูกด Enter หรือลิฟต์จะขึ้นที่นี่ด้วย)`); for (const p of r.name) hit(nm, id, 'name', p.join(' ')); for (const p of r.same) hit(nm, id, 'same', p); for (const p of r.solid) hit(nm, id, 'solid', p.join(' ')); for (const p of r.surf) hit(nm, id, 'surf', p.join(' '));
  const lost = new Set(r.lost.map(p => p[0] + ',' + p[1])), L = r.pts.filter(p => !lost.has(p[0] + ',' + p[1])).slice(0, 600); let wb = 0;
  for (let i = 0; i < L.length; i += 25) { const b = await A.ev(WALK(id, s, L.slice(i, i + 25))); if (!b || b.__err) { hit(nm, id, 'err', 'จำลองเดินพัง ' + (b && b.__err)); break } for (const p of b) { wb++; if (wb <= 12) hit(nm, id, 'walk', `ไป ${p[0]},${p[1]} ${p[2]} ค้างที่ ${p[3]},${p[4]}`) } await sleep(30) }
  if (wb > 12) hit(nm, id, 'walk', `และอีก ${wb - 12} จุด รวม ${wb} จาก ${L.length}`);
  for (const e of A.errs(/./).splice(0)) hit(nm, id, 'err', JSON.stringify(e));
  hit(nm, id, 'info', `ตรวจจบ ${z.n.slice(0, 40)} จุด ${z.p} เดินถึง ${r.n} ช่อง ก้าวจริง ${moved} จาก 12 ได้ยินเสียง ${heard} ครั้ง เดินอัตโนมัติไม่ถึง ${wb} จาก ${L.length}`);
}
(async () => {
  const H = await mk(path.join(ROOT, 'index.html'), {}), bots = [];
  for (let i = 0; i < NB; i++) { const ctx = await H.mkCtx(); await ctx.addInitScript(RC.INIT); const A = wrap(await H.client(NAMES[i], 't371s' + i + '@test.x', { ctx })); await A.play(); bots.push({ A, name: NAMES[i] }); console.log('บอทเข้าเกมแล้ว', NAMES[i]) }
  if (has('--town')) { // วางเมืองใหม่ด้วยบัญชีของบอทคนแรกแบบเดียวกับ tools/towns/try.js
    const C = require(path.join(ROOT, 'tools/towns/rimbueng.js')), K = H.th.maker, A = bots[0].A, G = 'window.__MK350'; K.o.owner = await A.ev('HOOK.vc().MP.auth.currentUser.uid'); await until(() => A.ev(G + '.ok===1'), 20000); await A.ev(`(${G}.pull(),1)`); await until(() => A.ev(G + '.me===1'));
    const run = L => { const o = []; for (let i = 0; i < L.length; i += 20)o.push(...K.help(L.slice(i, i + 20))); return o }, m = run(C.maps()), m1 = i => { const r = K.D.get(m[i].id).r; return { id: m[i].id, X: r[0], Y: r[1] } }, T = m1(0), W = m1(1), R = run(C.roads(T, W)).map(x => x.id); run(C.joins(T, W, R)); run(C.things(T, W));
    const PO = 'imzhrlcbpsgn'; for (const d of [...K.D.values()].sort((a, b) => PO.indexOf(a.k) - PO.indexOf(b.k))) { const r = K.on({ id: d.id, on: 1 }); if (r.w) hit('ระบบ', d.z || '', 'info', 'เผยแพร่ไม่ได้ ' + d.n + ' ' + r.w) }
    for (const b of bots) { await b.A.ev(`(${G}.pull(),1)`); await until(() => b.A.ev(`${G}.D.size>=${K.D.size}`), 60000) } await sleep(2500); console.log('วางเมืองใหม่แล้ว', K.D.size, 'ชิ้น');
  }
  if (has('--capital')) for (const b of bots) { const e = await b.A.ev(`(()=>{const C=window.__MW.sys.capital,o=[];for(const z of ${JSON.stringify(CAPZ)})try{if(C&&C.load)C.load(z)}catch(e){o.push(z+' '+e.message)}return o})()`); (Array.isArray(e) ? e : []).forEach(x => hit(b.name, '', 'err', 'โหลดผืนพัง ' + x)); await sleep(2500) }
  let ZL = await bots[0].A.ev(ZLIST); if (!Array.isArray(ZL)) throw new Error('อ่านรายชื่อแผนที่ไม่ได้ ' + JSON.stringify(ZL)); if (ONLY.length) ZL = ZL.filter(z => ONLY.some(o => z.id === o || z.id.startsWith(o)));
  if (has('--capital')) { ZL = ZL.filter(z => CAPZ.includes(z.id)); CAPZ.filter(z => !ZL.some(q => q.id === z)).forEach(z => hit('ระบบ', z, 'cap', 'ไม่มีผืนนี้ในเกม')) }
  console.log('แผนที่ทั้งหมด', ZL.length, 'จุดที่มีชื่อรวม', ZL.reduce((a, z) => a + z.p, 0), 'บอท', NB);
  // โลกเดิมก่อน แล้วพาบอททุกคนเข้าโลกปัจจุบัน งานใหญ่ก่อน บอทว่างหยิบแผนที่ถัดไปเอง
  for (const mw of [0, 1]) {
    const Q = ZL.filter(z => z.mw === mw).sort((a, b) => b.p - a.p); if (!Q.length) continue;
    if (mw) for (const b of bots) { await b.A.play(); await b.A.ev('(window.__MW.sys.act.go(),1)'); await until(async () => /^m[wk]/.test((await b.A.st()).z || ''), 9000); await sleep(800) }
    await Promise.all(bots.map(async b => { for (; ;) { const z = Q.shift(); if (!z) return; try { await zoneJob(b, z); if (CAPZ.includes(z.id)) await capJob(b, z) } catch (e) { hit(b.name, z.id, 'err', 'บอทพัง ' + String(e && e.message || e).slice(0, 200)); try { await b.A.play() } catch (x) { } } } }));
  }
  if (has('--capital')) { const n = Object.keys(CAPN).filter(z => /^mwc/.test(z)).reduce((a, z) => a + CAPN[z], 0); if (n <= 80) hit('ระบบ', 'เมืองหลวง', 'cap', `ที่ให้ทำกิจกรรมรวม ${n} แห่ง เป้าเกิน 80 แห่ง`); else hit('ระบบ', 'เมืองหลวง', 'info', `ที่ให้ทำกิจกรรมรวม ${n} แห่ง`) }
  const bad = Object.keys(cnt).filter(k => k !== 'info'); console.log('\n=== สรุป ใช้เวลา', ((Date.now() - T0) / 60000).toFixed(1), 'นาที แผนที่', ZL.length, '===');
  for (const k of bad.sort((a, b) => cnt[b] - cnt[a])) console.log(' ', KIND[k] || k, cnt[k]); if (!bad.length) console.log('  ไม่พบเรื่องผิด');
  console.log('แผนที่ที่มีเรื่องมากสุด', Object.entries(byZ).sort((a, b) => b[1] - a[1]).slice(0, 15).map(e => e[0] + ' ' + e[1]).join(' / ')); console.log('ผลทีละบรรทัดอยู่ที่', OUT); process.exit(0);
})().catch(e => { console.error('พัง', String(e && e.stack || e).slice(0, 1500)); process.exit(1) });
