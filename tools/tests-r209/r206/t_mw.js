// รอบ 206: โลกปัจจุบัน เฟส 1 (ทดสอบเท่านั้น) ใช้: node r206/t_mw.js ไฟล์เกม
// รอบ 207 ปรับตามคำสั่งผู้บงการ 6 ธ.ค. 2569: ระบบที่ 11 (ร่างคนธรรมดา) ข่าวรอบ 207 เป็นข่าวล่าสุด ไฟล์เสียง 58 ไฟล์ ชุดเสียงเท้า 5 ชุด เอาโต๊ะแลกเงินออก (ที่หมาย 16 จุด) ข้อความปุ่มที่ถูกปิดแบบใหม่ เสียงชีวิตเหลือเสียงบ้าน 4 แบบ
// ทดสอบแบบผู้เล่นจริง (กฎแม่บทหมวด 32): กดปุ่มจริง ฟังข้อความที่ตัวอ่านหน้าจอได้ยิน เดินจริงด้วยลูกศร กด M เลือกที่หมายแล้วเดินอัตโนมัติจริง ชนจริง ข้ามประตูมิติจริง
// บัญชีที่ได้รับอนุญาต (G และ G2) บัญชีผู้เล่นทั่วไป (N) โหลดหน้าใหม่ ฉีดความผิดพลาดให้ตัวตรวจจับและตัวซ่อมซ่อม วัดเสียงที่เกมถอดรหัสจริง
const fs = require('fs'), path = require('path');
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const SRC = process.env.MW_SRC || path.join(__dirname, '..', '..', '..', 'src', 'modern');
const ORDER = ['core/engine.js', 'core/stateManager.js', 'systems/worldSystem.js', 'systems/citySystem.js', 'systems/timeWeatherSystem.js', 'systems/characterSystem.js', 'systems/housingSystem.js', 'systems/economySystem.js', 'systems/interactionSystem.js', 'systems/audioSystem.js', 'systems/databaseSystem.js', 'systems/bodySystem.js', 'systems/lifeSystem.js', 'systems/shopSystem.js', 'systems/jobSystem.js', 'systems/trafficSystem.js', 'systems/citizenSystem.js', 'systems/homeSystem.js'];/* รอบ 209: เพิ่ม 3 ระบบของชีวิตในเมือง / รอบ 210: เพิ่มผังเมืองหลังโลก จราจรและชาวเมืองท้ายสุด ตาม build210/bundle210.py */
const DEVX = ";try{if(localStorage.getItem('__t_dev')==='1'){GMV.acct=()=>true;DA.t=0}}catch(e){}";
const X0 = 12000, Y0 = 40000, ARR = [X0 + 300, Y0 + 326], VP = [311, 305], VB = [311, 306];
const J = JSON.stringify;
const TL = []; let TLG = null; const tl = s => TL.push([s, Date.now(), TLG ? TLG.errors.length : -1]);
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r206/t_mw.js ไฟล์เกม'); process.exit(2) }
  const html = fs.readFileSync(file, 'utf8');
  const H = await mk(file, { extra: DEVX });
  const devCtx = async () => { const c = await H.mkCtx(); await c.addInitScript(() => { try { localStorage.setItem('__t_dev', '1') } catch (e) {} }); return c };
  const G = wrap(await H.client('ทดสอบโลกปัจจุบัน', 'mw206g@test.x', { ctx: await devCtx() }));
  const Q = c => G.ev(c); TLG = G;
  const setup = async A => { await A.ev("(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null}}catch(e){}return 1})()"); await A.focus() };
  await setup(G); await sleep(1500);
  for (let i = 0; i < 80 && !(await Q('window.__AUDIO.KN.done')); i++)await sleep(250);
  // ตัวช่วย
  const key = async (A, k, gap) => { await A.page.keyboard.press(k); await sleep(gap == null ? 160 : gap) };
  const says = (A, t0) => A.says(t0);
  const pos = A => A.ev('[S.x,S.y,(zoneAt(S.x,S.y)||{}).id||null,S.f]');
  const st = A => A.st();
  const waitWalk = async (A, ms) => { const end = Date.now() + ms; await sleep(300); while (Date.now() < end) { if (!(await A.ev('walk'))) return true; await sleep(250) } return false };
  // กด M หาที่หมายในรายการ เลื่อนด้วยลูกศร (ทางที่สั้นกว่า) แล้วกด Enter เดินอัตโนมัติ คืนข้อความที่ได้ยินระหว่างทาง ตำแหน่งปลายทาง และจำนวนครั้งที่ชน
  const walkTo = async (A, name, ms) => {
    await A.play(); await key(A, 'm', 300); const s = await st(A); if (s.mode !== 'menu' || !Array.isArray(s.items)) return { err: 'ไม่มีเมนู M ' + J(s) };
    const i = s.items.findIndex(t => t && t.indexOf(name) >= 0); if (i < 0) return { err: 'ไม่พบ ' + name + ' ในเมนู M', items: s.items.slice(0, 40) };
    const n = s.items.length, down = i, up = (n - i) % n;
    if (down <= up) { for (let k = 0; k < down; k++)await key(A, 'ArrowDown', 60) } else { for (let k = 0; k < up; k++)await key(A, 'ArrowUp', 60) }
    const s2 = await st(A); if (s2.items[s2.i] !== s.items[i]) return { err: 'เลื่อนเมนูไม่ถึง ' + J([s2.i, i]) };
    const wb0 = await A.ev('window.__WB192.ST.n'), t0 = await A.mark(); await key(A, 'Enter', 200);
    const fin = await waitWalk(A, ms || 90000); const p = await pos(A), sy = await says(A, t0), wb1 = await A.ev('window.__WB192.ST.n');
    return { fin, p, sy, bump: wb1 - wb0 };
  };
  const tpL = (A, l, t, f) => A.ev(`(tele(${X0 + l},${Y0 + t},'ทดสอบย้ายตำแหน่ง'),S.f=${f == null ? 0 : f},mode='play',mn=null,walk=false,1)`);
  const MWS = A => A.ev("(()=>{const o=S.mw;return o===undefined?null:JSON.parse(JSON.stringify(o))})()");

  // ---------- ก. ของในไฟล์ และตัวตรวจ ----------
  tl('ก');
  {
    const srcs = ORDER.map(f => fs.readFileSync(path.join(SRC, f), 'utf8'));
    let at = 0, okSrc = true; srcs.forEach(t => { const k = html.indexOf(t, at); if (k < 0) okSrc = false; else at = k + t.length });
    T('ก1 โค้ดของโลกปัจจุบันใน index.html ตรงกับไฟล์แยกส่วน 17 ไฟล์ใน src/modern ทุกตัวอักษร ตามลำดับ (รอบ 210 เพิ่ม citySystem trafficSystem citizenSystem)', okSrc && srcs.length === ORDER.length, ORDER.filter((f, i) => html.indexOf(srcs[i]) < 0));
    const r = await Q(`(()=>{const M=window.__MW;return {sys:Object.keys(M.sys).sort(),need:M.NEED.slice().sort(),err:M.err,E:M.E,started:!!M.started,ticks:M.ticks,fail:Object.keys(M.sys).filter(k=>M.sys[k].fail),rules:M.G.length,OPEN:M.OPEN}})()`);
    T('ก2 แกนกลางมีระบบลงทะเบียนครบ 17 ระบบ (รอบ 210 เพิ่มผังเมือง จราจร ชาวเมือง) ลูปเกมทำงาน ไม่มีระบบพัง ไม่มีข้อผิดพลาด', J(r.sys) === J(r.need) && r.sys.length >= 17 && r.started && r.ticks > 4 && r.fail.length === 0 && r.err === 0, r);
    T('ก3 (รอบ 208) โลกปัจจุบันเปิดให้ผู้เล่นทุกคน และมีกฎในทะเบียนตัวกันไม่น้อยกว่า 40 ข้อ', r.OPEN === true && r.rules >= 40, [r.OPEN, r.rules]);
    const z = await Q("(()=>{const z=Z.find(q=>q.id==='mw1');return z?{r:z.r,safe:z.safe,mw:z.mw,n:z.n,cnt:Z.filter(q=>q.id==='mw1').length}:null})()");
    T('ก4 เขตหมู่บ้านรื่นรมย์ 601 x 601 ช่อง พิกัดบวก เขตปลอดภัย มีเขตเดียว', !!z && z.r[2] - z.r[0] === 600 && z.r[3] - z.r[1] === 600 && z.r.every(v => v >= 0) && z.safe === 1 && z.mw === 1 && z.cnt === 1, z);
    const rc = await Q('window.__MW.sys.world.reach()');
    T('ก5 ค้นจากจุดมาถึงไปได้ทุกช่องที่เดินได้ ทุกที่หมายไปถึงได้ ใช้เวลาไม่เกิน 150 มิลลิวินาที', rc.pocket === 0 && rc.no.length === 0 && rc.seen > 150000 && rc.ms < 150, rc);
    const hs = await Q("(()=>{const H=window.__MW.sys.house;return {h:H.H.nH,t:H.H.nT,a:H.audit(),l0:H.label(0),lt:H.label(H.H.list.findIndex(x=>x.ty==='t'))}})()");
    T('ก6 ทะเบียนบ้าน บ้านเดี่ยว 168 หลัง ทาวน์เฮาส์ 92 ห้อง เลขที่ไม่ซ้ำ ประตูรั้วทุกบานหันออกทางเท้า', hs.h === 168 && hs.t === 92 && hs.a.length === 0 && hs.l0 === 'บ้านเลขที่ 88/1' && /^ทาวน์เฮาส์เลขที่ 88\/\d+$/.test(hs.lt), hs);
    const ky = await Q(`(()=>{const P=document.getElementById('pad'),b=P&&P.querySelector('[data-code="S+Equal"]');const g=MOBG.find(x=>x[0]==='map');return {k:KEYS['S+Equal'],a:typeof A.mwclock,m:MAIN.filter(m=>m[1]==='S+Equal').map(m=>[m[0],mobLab(m[0],m[1])]),g:!!g&&g[2].includes('S+Equal'),pad:b?[b.textContent,b.getAttribute('aria-label')]:null,dup:Object.keys(KEYS).filter(k=>KEYS[k]==='mwclock')}})()`);
    T('ก7 ปุ่มนาฬิกา Shift เท่ากับ ผูกครบ คีย์บอร์ด เมนูโทรศัพท์หมวดแผนที่ (ป้ายไม่มีชื่อปุ่มคีย์บอร์ด) และแผงปุ่มสัมผัส (มีป้ายให้ตัวอ่านหน้าจอ)', ky.k === 'mwclock' && ky.a === 'function' && ky.m.length === 1 && ky.m[0][1] === 'นาฬิกา บอกเวลา วันที่ และช่วงของวัน' && ky.g && !!ky.pad && ky.pad[0] === 'นาฬิกา' && /Shift เท่ากับ/.test(ky.pad[1]) && ky.dup.length === 1, ky);
    const nw = await Q(`(()=>{const n=NEWS.find(x=>x&&x.gd==='r206');const mx=Math.max(...NEWS.map(x=>x.id));return {id:n?n.id:0,mx,h:n?n.h:'',b:n?n.b.length:0,g:!!(window.__GOPEN&&window.__GOPEN.r206),gdx:(window.__GDX||[]).findIndex(x=>x&&x[0]==='โลกปัจจุบัน ประตูมิติ และนาฬิกา รอบ 206'),bad:/undefined|NaN|นิยาย|ผู้พัฒนา/.test(JSON.stringify(n))}})()`);
    T('ก8 ข่าว F5 ของรอบ 206 ยังอยู่ (ก่อนข่าวของรอบถัดมา) 5 บรรทัด มีคู่มือ U ไม่มีคำต้องห้าม', nw.id > 0 && nw.id < nw.mx && nw.b === 5 && nw.g && nw.gdx >= 0 && !nw.bad, nw);
    const au = await Q(`(()=>{const U=window.__AUDIO,A=window.__MW.sys.audio;return {url:A.FILES.filter(n=>U.KN.url[n]&&U.KN.bytes[n]).length,cred:A.FILES.filter(n=>/รอบ 206$/.test(U.KNBY[n]||'')).length,c220:A.FILES.filter(n=>/^r_mwconc_/.test(n)&&/ใบอนุญาต CC0 .* รอบ 220$/.test(U.KNBY[n]||'')).length,prob:U.diag().problems,own:A.own(),used:A.used(),total:U.KN.n}})()`);
    T('ก9 ไฟล์เสียงของโลกปัจจุบัน 58 ไฟล์ฝังในชุดเสียงหลัก (ที่มารอบ 206 เหลือ 23 ไฟล์ เสียงเท้าคอนกรีต 8 ไฟล์แทนในรอบ 220 ที่เหลือเป็นของรอบ 207) ทุกไฟล์มีที่ใช้ ไฟล์มีเจ้าของเดียว ตัวตรวจระบบเสียงทั้งเกมไม่มีปัญหา', au.url === 21 && au.cred === 13 && au.c220 === 0/* รอบ 226: เสียงเท้า 5 ชุดและเสียงชน 2 ไฟล์ออก */ && au.prob.length === 0 && au.own.length === 0 && au.used.length === 0, au);
    let bed = null; for (let i = 0; i < 120; i++) { bed = await Q("(()=>{const X=window.__SFXX189,M=X.man,i=M.packs.findIndex(p=>p.f==='sfx206a.bin');return {i,blob:!!(X.blob&&X.blob[i]),url:!!window.__AUDIO.KN.url['r_q9bmw1_1'],lp:window.__AUDIO.KN.lp['r_q9bmw1_1'],bed:M.beds.mw1,wb:M.wb192.p.mw1}})()"); if (bed.url) break; await sleep(500) }
    T('ก10 ชุดเสียง sfx206a.bin โหลดและผ่านการตรวจขนาดและลายนิ้วมือ ลูปประจำเขตพร้อม จุดวน 0.1 ถึง 24.1 วินาที เสียงชนผนังของเขตเป็นไฟล์ใหม่', bed.i === 5 && bed.blob && bed.url && J(bed.lp) === J([0.1, 24.1]) && bed.bed[0] === 'r_q9bmw1_1' && J(bed.wb.map(e => e[0])) === J(['r_m5kcon_1'])/* รอบ 226 */, bed);
    T('ก11 ตัวตรวจเบื้องหลัง (CHK) ว่าง', (await G.chk()).length === 0, await G.chk());
    T('ก12 ตัวตรวจตอนเริ่มของทั้งเกมว่าง', (await G.dgh()).length === 0, await G.dgh());
    const fsu = await Q(`(()=>{const U=window.__AUDIO,N=window.__SURF.SURFN,A=window.__MW.sys.audio;return Object.keys(A.FS).map(k=>[k,U.FSURF[k]&&U.FSURF[k].set,N[k],(U.FT[A.FS[k]]||[]).length])})()`);
    T('ก13 พื้น 8 แบบ (รอบ 209 เพิ่มพื้นกระเบื้องในร้านสะดวกซื้อ) มีชุดเสียงเท้า (ชุดแผ่นหิน 3 ไฟล์ ชุดอื่น 8 ไฟล์) และมีชื่อที่เกมบอกตอนเปลี่ยนพื้น', fsu.length === 30 && fsu.every(x => /^m5[a-z0-9]+$/.test(x[1]) && typeof x[2] === 'string' && x[2].length > 2 && x[3] >= 3)/* รอบ 226: พื้น 30 พื้นที่ ชุดละ 3 ถึง 6 ก้าว */, fsu);
  }

  // ---------- ข. ประตูมิติในหมู่บ้าน (บัญชีที่ได้รับอนุญาต) ----------
  tl('ข');
  const SP = await Q(`(()=>{const V=[${VP}];for(let r=6;r<=12;r++){for(let dy=r;dy>=-r;dy--)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=V[0]+dx,y=V[1]+dy,z=zoneAt(x,y);if(!z||z.id!=='v')continue;if(SOLID.length&&solidAt(x,y))continue;if(W.some(w=>w.npc&&w.z==='v'&&Math.abs(w.x-x)<=1&&Math.abs(w.y-y)<=1))continue;if(heightAt(x,y)>0||window.__AUDIO.surfAt(x,y)==='water')continue;return [x,y]}}return null})()`);
  await G.tp(SP[0], SP[1]); await sleep(300);
  {
    const w = await walkTo(G, 'ประตูมิติสู่โลกปัจจุบัน', 30000);
    T('ข1 กด M เลือก ประตูมิติสู่โลกปัจจุบัน เดินอัตโนมัติไปถึง (ห่างไม่เกิน 2 ก้าว) เกมบอกว่าถึงแล้ว', !w.err && w.fin && Math.hypot(w.p[0] - VP[0], w.p[1] - VP[1]) <= 2 && w.sy.some(t => /^ถึง ประตูมิติสู่โลกปัจจุบัน \(กด Enter\) แล้ว อยู่ห่างประมาณ \d+ ก้าว$/.test(t)), [SP, w]);
    // ประโยคชน: สิ่งของ (ประตูมิติในหมู่บ้าน แท่นค่ายกลข้ามโลกโบราณ) ได้ประโยคของสิ่งของ คนยังได้ประโยคของคน (ผู้บงการสั่ง 6 ธ.ค. 2569 ให้เปลี่ยนประโยคเวลาชน)
    {
      const nb = await Q(`(()=>{const D=[[0,1,0],[0,-1,4],[1,0,6],[-1,0,2]],out=[];const free=(x,y,z)=>{const q=zoneAt(x,y);return !!q&&q.id===z&&!(SOLID.length&&solidAt(x,y))&&!W.some(o=>o.npc&&o.z===z&&o.x===x&&o.y===y)&&!(heightAt(x,y)>0)};
        const pick=w=>{for(const d of D){const x=w.x+d[0],y=w.y+d[1];if(free(x,y,w.z))return [w.npc,w.n,x,y,d[2]]}return null};
        const a=W.find(w=>w.npc==='mwgv'),b=W.find(w=>w.npc==='rjgv'&&w.z==='v'),c=W.find(w=>w.z==='v'&&w.npc&&!w.fk&&!w.fo&&/^ร้าน/.test(w.n)&&!window.__OBJPT.objPt(w)&&pick(w));return [a&&pick(a),b&&pick(b),c&&pick(c)]})()`);
      const got = [];
      for (const q of nb) { if (!q) { got.push(null); continue } await G.ev(`(tele(${q[2]},${q[3]},'ทดสอบย้ายตำแหน่ง'),S.f=${q[4]},mode='play',mn=null,walk=false,1)`); await sleep(250); const t1 = await G.mark(); await key(G, 'ArrowUp', 400); got.push((await says(G, t1)).filter(t => /^ชน /.test(t))) }
      T('ข1.2 เดินชนสิ่งของได้ประโยคของสิ่งของ (ประตูมิติในหมู่บ้าน: ชน ชื่อ ตรงนี้ / แท่นค่ายกลข้ามโลกโบราณ: กด Enter เพื่อดูหรือใช้งาน) เดินชนคนในร้านยังได้ กด Enter คุยได้', !!nb[0] && !!nb[1] && !!nb[2] && J(got[0]) === J(['ชน ประตูมิติสู่โลกปัจจุบัน (กด Enter) ตรงนี้']) && J(got[1]) === J(['ชน ' + nb[1][1] + ' ตรงนี้ กด Enter เพื่อดูหรือใช้งาน']) && J(got[2]) === J(['ชน ' + nb[2][1] + ' ตรงนี้ กด Enter คุยได้']), [nb, got]);
      await G.tp(SP[0], SP[1]); await sleep(300); await walkTo(G, 'ประตูมิติสู่โลกปัจจุบัน', 30000);
    }
    // เสียงประจำจุดของหมู่บ้าน (ตัวเดิมของเกม ทุก 1.5 วินาที สุ่ม ไม่ถี่กว่า 8 วินาที) เรียกเสียงของประตูมิติเมื่อยืนใกล้ / เล่นแบบบังคับ (ข้ามด่านกันเสียงซ้อน) ต้องได้ไฟล์ใหม่
    await Q("(()=>{if(!window.__SFX206){const o=sfx;window.__SFX206=o;window.__SFXLOG=[];sfx=function(k){try{if(k==='npc_mwgv')window.__SFXLOG.push(Date.now())}catch(e){}return o.apply(this,arguments)}}return 1})()");
    let nl = 0; for (let i = 0; i < 90 && !nl; i++) { await sleep(500); nl = await Q('window.__SFXLOG.length') }
    await Q("(()=>{if(window.__SFX206){sfx=window.__SFX206;delete window.__SFX206}return 1})()");
    const nv = await Q("(()=>{const U=window.__AUDIO,n0=[...U.LIVE].filter(e=>e.role==='n_mwgv').length;sfx('npc_mwgv',0,1.01);const n1=[...U.LIVE].filter(e=>e.role==='n_mwgv').length;return [n0,n1,JSON.stringify(U.KNB.n_mwgv),JSON.stringify((U.ROLE.n_mwgv.kn||[]).map(x=>x.kn)),typeof sfx]})()");
    T('ข1.1 ประตูมิติในหมู่บ้านมีเสียงของตัวเอง (ไฟล์ใหม่) เสียงประจำจุดของหมู่บ้านเรียกเสียงนี้เป็นระยะเมื่อยืนใกล้ ช่วยให้เดินหาเจอ', nl >= 1 && nv[1] === nv[0] + 1 && nv[2] === '["r_mwgate_2"]' && nv[3] === '["r_mwgate_2"]' && nv[4] === 'function', [nl, nv]);
    await G.ev("(()=>{window.__MPLOG=[];if(!HOOK.__spy206){const o=HOOK.mpAct;HOOK.mpAct=c=>{window.__MPLOG.push([Date.now(),c]);return o(c)};HOOK.__spy206=1}return 1})()");
    let t0 = await G.mark(); await key(G, 'Enter', 400); let s = await st(G);
    T('ข2 กด Enter ที่ประตูมิติ เปิดเมนู 3 ข้อ ไป ฟังเรื่อง ปิด', s.mode === 'menu' && s.t === 'ประตูมิติสู่โลกปัจจุบัน' && s.items.length === 3 && /^ก้าวผ่านประตูมิติ/.test(s.items[0]), s);
    await key(G, 'ArrowDown', 150); t0 = await G.mark(); await key(G, 'Enter', 300);
    T('ข3 เลือก ฟังเรื่องของโลกปัจจุบัน ได้ยินเรื่องราว เมนูยังเปิดอยู่', (await says(G, t0)).some(t => /ปราณเหือดแห้ง/.test(t) && /ย่านรื่นรมย์ กรุงเทพมหานคร/.test(t)) && (await st(G)).mode === 'menu');
    await key(G, 'ArrowUp', 150); const c0 = await Q('window.__MW.sys.audio.AS.xing'); t0 = await G.mark(); await key(G, 'Enter', 1500);
    const p = await pos(G), sy = await says(G, t0), mw = await MWS(G), mp = await Q(`window.__MPLOG.filter(x=>x[0]>=${t0}).map(x=>x[1])`), c1 = await Q('window.__MW.sys.audio.AS.xing');
    T('ข4 ก้าวผ่านประตูมิติ ไปยืนที่จุดมาถึง หันหน้าทางเหนือ ได้ยินคำบอกครั้งแรก (ทางไปประตูหมู่บ้าน ป้าย ปุ่ม M และนาฬิกา)', p[0] === ARR[0] && p[1] === ARR[1] && p[2] === 'mw1' && p[3] === 0 && sy.some(t => /^เจ้าก้าวผ่านประตูมิติ ลืมตาขึ้นที่ลานประตูมิติ/.test(t) && /Shift เท่ากับ/.test(t)), [p, sy]);
    const sk = await Q(`window.__SPK.filter(x=>x[0]>=${t0}).map(x=>x[1]+':'+x[2])`);
    T('ข4.1 ตัวอ่านหน้าจออ่านคำบอกตอนมาถึงจริง (ช่อง RA หรือ RP มีข้อความนี้)', sk.some(t => /^[AP]:.*ลืมตาขึ้นที่ลานประตูมิติ/.test(t)), sk.slice(-4));
    T('ข5 มาถึงครั้งแรกสร้างข้อมูลโลกปัจจุบันในเซฟ มาแล้ว 1 ครั้ง ค่าถูกต้องทุกช่อง', !!mw && mw.visits === 1 && mw.v === 1 && mw.steps === 0 && mw.first <= mw.last && (await Q('window.__MW.sys.state.ST.audit(false)')) === 0, mw);
    T('ข6 เสียงข้ามประตูมิติเป็นเสียงใหม่ เล่นทั้งเสียงก้าวเข้าและเสียงร่างปรากฏ และส่งรหัส mwtp ให้คนรอบตัว (ไม่ใช่รหัสเคลื่อนย้ายเดิม)', c1 - c0 >= 2 && mp.includes('mwtp') && !mp.includes('tp'), [c0, c1, mp]);
    await sleep(2500);
    const env = await Q("(()=>{const U=window.__AUDIO,L=U.BED.L.zone;return {mus:U.MUS.want,bed:L?L.name:null,zbed:HOOK.bedOfZ(zoneAt(S.x,S.y)),inMw:window.__MW.inMw,scn:U.SCN.mw1&&U.SCN.mw1.map(e=>e[0]).join(',')}})()");
    T('ข7 ในโลกปัจจุบัน ดนตรีเป็นทำนองของหมู่บ้านรื่นรมย์ ลูปบรรยากาศเป็นลูปใหม่ของเขต เสียงชีวิตเป็นเสียงบ้าน 4 แบบ (เสียงรถย้ายไปตัวจัดตารางรถ)', env.mus === 'mwres' && /^r_(q9bmw1|mwamb)_1$/.test(String(env.bed)) && /^r_(q9bmw1|mwamb)_1$/.test(String(env.zbed && env.zbed[0])) && env.inMw === true && env.scn === 'mwcdoor,mwlock,mwscro,mwscrc', env);
    t0 = await G.mark(); await key(G, 'r', 400); const sr = await says(G, t0);
    T('ข8 กด R ได้ยินพิกัดในเขต ที่อยู่ ลานประตูมิติ และพื้นที่ยืน', sr.some(t => /^พิกัด x 301 y 327 อยู่ที่ลานประตูมิติ ริมถนนเลียบเมืองฝั่งใต้ ย่านรื่นรมย์ กรุงเทพมหานคร โลกปัจจุบัน ยืนบน ลานคอนกรีตหน้าประตูมิติ/.test(t)), sr);
  }

  // ---------- ค. เดินจริงด้วยลูกศร ข้ามถนนทางม้าลาย เสียงเท้า และชื่อพื้น ----------
  tl('ค');
  {
    await G.play(); const t0 = await G.mark(), f0 = await Q('window.__AUDIO.FOOT.played'), m0 = await Q('window.__AUDIO.FOOT.miss');
    for (let i = 0; i < 44; i++)await key(G, 'ArrowUp', 175);
    // รอบ 220: รถที่วิ่งผ่านทางม้าลายตอนกดทำให้ก้าวนั้นไม่ได้ (เกมกันผู้เล่นก้าวลงถนนตอนรถผ่าน ถูกต้อง) กดเพิ่มได้เฉพาะจำนวนครั้งที่เกมบอกว่ามีรถวิ่งผ่านตรงหน้า
    { const blk = (await says(G, t0)).filter(t => /^อันตราย .*กำลังวิ่งผ่านตรงหน้า ก้าวลงไม่ได้$/.test(String(t))).length; for (let i = 0; i < blk && (await pos(G))[1] > ARR[1] - 44; i++) { await sleep(1200); await key(G, 'ArrowUp', 175) } }
    const p = await pos(G), sy = await says(G, t0), f1 = await Q("[window.__AUDIO.FOOT.played,window.__AUDIO.FOOT.surf]"), mw = await MWS(G);
    T('ค1 เดินขึ้นเหนือ 44 ก้าวด้วยลูกศร ผ่านประตูมิติ (เดินผ่านได้) ข้ามถนนตรงทางม้าลาย ถึงประตูหมู่บ้าน', p[0] === ARR[0] && p[1] === ARR[1] - 44 && p[2] === 'mw1', p);
    T('ค2 เปลี่ยนพื้นแล้วเกมบอกชื่อพื้น ทางเท้า ทางม้าลาย และถนน ตามลำดับที่เหยียบจริง', ['เหยียบทางเท้าพื้นปูนริมถนนเลียบเมือง', 'เหยียบทางม้าลายพื้นปูน', 'เหยียบถนนคอนกรีตในหมู่บ้าน'].every(w => sy.indexOf(w) >= 0) && sy.indexOf('เหยียบทางเท้าพื้นปูนริมถนนเลียบเมือง') < sy.indexOf('เหยียบทางม้าลายพื้นปูน') && sy.indexOf('เหยียบทางม้าลายพื้นปูน') < sy.lastIndexOf('เหยียบถนนคอนกรีตในหมู่บ้าน')/* รอบ 226: ข้ามทางม้าลายแล้วถึงถนนในหมู่บ้าน */, sy);
    const m1 = await Q('window.__AUDIO.FOOT.miss');
    T('ค3 ทุกก้าวมีเสียงเท้า ตั้งแต่ก้าวแรก (เล่นแล้วอย่างน้อย 40 ก้าว ไม่มีก้าวที่เงียบ) ไม่ชนอะไรระหว่างทาง', f1[0] - f0 >= 40 && m1 === m0 && !sy.some(t => /^ชน|ทางแคบ/.test(t)), [f0, f1, m0, m1, sy.filter(t => /ชน/.test(t))]);
    T('ค4 นับก้าวในโลกปัจจุบันลงเซฟ', !!mw && mw.steps >= 40 && mw.steps <= 48, mw && mw.steps);
    const ft = await Q("(()=>{const U=window.__AUDIO;U.FOOT.t=0;const k0=U.FOOT.played;U.stepPlay();return {n:U.FOOT.played-k0,surf:U.FOOT.surf,set:U.FSURF[U.FOOT.surf].set,last:U.FOOT.lastN}})()");
    T('ค5 เสียงเท้าบนถนนในหมู่บ้านเป็นชุดคอนกรีตใหม่ (r_mwconc)', ft.n === 1 && ft.surf === 'm5road_vil' && ft.set === 'm5con4' && /^r_m5con4_\d$/.test(String(ft.last))/* รอบ 226: ถนนในหมู่บ้าน = คอนกรีต แบบ 4 */, ft);
    const bc = await Q('[window.__MW.sys.audio.AS.beacon,window.__MW.sys.audio.AS.miss,window.__AUDIO.FOOT.miss]');
    T('ค5.1 ยืนใกล้ประตูมิติกลับหมู่บ้าน ได้ยินเสียงประตูมิติดังเป็นระยะ เสียงข้ามประตูมิติไม่เคยหาย', bc[0] >= 1 && bc[1] === 0, bc);
  }
  {
    // ชนเกาะกลางถนน
    await tpL(G, 250, 296, 4); await sleep(300); let wb0 = await Q('window.__WB192.ST.n'), t0 = await G.mark(); await key(G, 'ArrowUp', 400);
    let sy = await says(G, t0), p = await pos(G), wb = await Q('[window.__WB192.ST.n,window.__WB192.ST.lastId]');
    T('ค6 เดินชนเกาะกลางถนน เกมบอกให้ข้ามที่ทางม้าลาย และบอกทิศกับระยะของทางม้าลายที่ใกล้ที่สุด มีเสียงชนประจำเขต ไม่ขยับ', sy.some(t => t === 'ชนขอบเกาะกลางถนน ข้ามถนนได้ที่ทางม้าลาย ทางม้าลายที่ใกล้ที่สุดอยู่ทางทิศตะวันออก ห่างประมาณ 50 ก้าว') && p[0] === X0 + 250 && p[1] === Y0 + 296 && wb[0] > wb0 && wb[1] === 'mw1_median'/* รอบ 226: เสียงชนตามสิ่งที่ชน */, [sy, p, wb]);
    // ชนรั้วบ้าน และประตูรั้ว
    const lab = await Q("(()=>{const W0=window.__MW.sys.world,p=W0.plotAt(150,110),g=W0.plotAt(141,110);return [window.__MW.sys.house.label(p.u.k),window.__MW.sys.house.label(g.u.k)]})()");
    await tpL(G, 150, 109, 4); await sleep(250); t0 = await G.mark(); await key(G, 'ArrowUp', 400); sy = await says(G, t0);
    T('ค7 เดินชนรั้วหน้าบ้าน เกมบอกเลขที่บ้าน', sy.some(t => t === 'ชนรั้ว' + lab[0]), [sy, lab]);
    await tpL(G, 141, 109, 4); await sleep(250); t0 = await G.mark(); await key(G, 'ArrowUp', 400); sy = await says(G, t0);
    T('ค8 เดินชนประตูรั้ว เกมบอกว่าประตูรั้วบ้านเลขที่นั้นปิดล็อกอยู่', sy.some(t => t === 'ประตูรั้ว' + lab[1] + ' ปิดล็อกอยู่ ยังเข้าไม่ได้'), [sy, lab]);
    // แผงกั้นถนน กำแพงสุดเขต
    await tpL(G, 2, 293, 6); await sleep(250); t0 = await G.mark(); await key(G, 'ArrowUp', 400); sy = await says(G, t0);
    T('ค9 สุดถนนเลียบเมืองฝั่งตะวันตก เดินชนแผงกั้นถนน (รอบ 210 ข้อความใหม่ รถยังวิ่งผ่านได้)', sy.some(t => t === 'ชนแผงกั้นถนน ถนนเลียบเมืองช่วงต่อจากนี้ปิดไม่ให้คนเดิน รถยังวิ่งผ่านได้'), sy);
    await tpL(G, 598, 450, 2); await sleep(250); t0 = await G.mark(); await key(G, 'ArrowUp', 400); sy = await says(G, t0); p = await pos(G);
    T('ค10 สุดที่ดินว่างทางตะวันออก เดินชนกำแพงสุดเขต ไม่หลุดออกนอกแผนที่', sy.some(t => t === 'ชนกำแพงสุดเขตย่านรื่นรมย์ ไปต่อไม่ได้') && p[0] === X0 + 598, [sy, p]);
    // เดินเฉียงผ่านมุมรั้ว
    await tpL(G, 139, 309, 3); await sleep(250); t0 = await G.mark(); await key(G, 'ArrowUp', 400); sy = await says(G, t0); p = await pos(G);
    T('ค11 เดินเฉียงผ่านมุมรั้วสวนสาธารณะไม่ได้ เกมบอกให้เดินตรง', sy.some(t => t === 'ทางแคบ เดินเฉียงผ่านมุมรั้วไม่ได้ เดินตรงก่อน') && p[0] === X0 + 139 && p[1] === Y0 + 309, [sy, p]);
    // ชนกำแพงหมู่บ้าน ชนผนังคอนโด ชนต้นไม้
    await tpL(G, 250, 286, 0); await sleep(250); t0 = await G.mark(); await key(G, 'ArrowUp', 400); sy = await says(G, t0);
    T('ค12 เดินชนกำแพงหมู่บ้าน เกมบอกทางไปประตูหมู่บ้าน', sy.some(t => /^ชนกำแพงหมู่บ้านรื่นรมย์ ประตูหมู่บ้านอยู่ทางทิศตะวันออก ห่างประมาณ \d+ ก้าว$/.test(t)), sy);
    await tpL(G, 489, 89, 0); await sleep(250); t0 = await G.mark(); await key(G, 'ArrowUp', 400); sy = await says(G, t0);
    T('ค13 เดินชนประตูกระจกล็อบบี้คอนโด เกมบอกว่าล็อกอยู่', sy.some(t => t === 'ประตูกระจกล็อบบี้คอนโดรื่นรมย์ เรสซิเดนซ์ ล็อกอยู่ ยืนหน้าประตูแล้วกด Enter สแกนลายนิ้วมือหรือกดกริ่งเรียกนิติบุคคล'/* รอบ 211 คอนโดเปิดให้เช่า */), sy);
    // พื้นหญ้า พื้นกรวด ชื่อที่อยู่ในซอย
    await tpL(G, 100, 330, 4); await sleep(250); t0 = await G.mark(); await key(G, 'ArrowUp', 250); await key(G, 'ArrowUp', 250); sy = await says(G, t0);
    const sg = await Q("(()=>{const U=window.__AUDIO;U.FOOT.t=0;U.stepPlay();return [U.FOOT.surf,U.FSURF[U.FOOT.surf].set]})()");
    T('ค14 ในสวนสาธารณะเหยียบสนามหญ้า เสียงเท้าเป็นชุดหญ้าใหม่', J(sg) === J(['m5grass', 'm5sgr']), [sg, sy]);
    await tpL(G, 450, 400, 4); await sleep(250); await key(G, 'ArrowUp', 250); const sv = await Q("(()=>{const U=window.__AUDIO;U.FOOT.t=0;U.stepPlay();return [U.FOOT.surf,U.FSURF[U.FOOT.surf].set]})()");
    T('ค15 ในที่ดินว่างเหยียบลานกรวด เสียงเท้าเป็นชุดกรวดใหม่', J(sv) === J(['m5gravel', 'm5grv']), sv);
    await tpL(G, 150, 108, 0); await sleep(250); t0 = await G.mark(); await key(G, 'r', 400); sy = await says(G, t0);
    const fl = await Q("(()=>{const W0=window.__MW.sys.world,f=W0.frontOf(150,108);return window.__MW.sys.house.label(f.u.k)})()");
    T('ค16 กด R ในซอย ได้ยินว่าอยู่ทางเท้าซอยรื่นรมย์ 2 ฝั่งใต้ หน้าบ้านเลขที่ ยืนบนทางเท้า', sy.some(t => t.indexOf('อยู่ที่ทางเท้าซอยรื่นรมย์ 2 ฝั่งใต้ หน้า' + fl + ' ย่านรื่นรมย์ กรุงเทพมหานคร โลกปัจจุบัน ยืนบน ทางเท้าคอนกรีตในหมู่บ้าน') >= 0), [sy, fl]);
    await tpL(G, 60, 100, 0); await sleep(250); t0 = await G.mark(); await key(G, 'r', 400); sy = await says(G, t0);
    const gl = await Q("(window.__MW.sys.act.LF.find(t=>/^กด R/.test(t))||'')");
    T('ค17 ตัวอย่างในคู่มือ U ตรงกับเกมจริง ยืนหน้าบ้านเลขที่ 88/45 กด R ได้ยิน ทางเท้าซอยรื่นรมย์ 2 ฝั่งเหนือ หน้าบ้านเลขที่ 88/45', gl.indexOf('ทางเท้าซอยรื่นรมย์ 2 ฝั่งเหนือ หน้าบ้านเลขที่ 88/45') >= 0 && sy.some(t => t.indexOf('อยู่ที่ทางเท้าซอยรื่นรมย์ 2 ฝั่งเหนือ หน้าบ้านเลขที่ 88/45 ') >= 0), [gl, sy]);
    // แนวพุ่มไม้ตรงทางตันต้องบอกทางกลับ (บทเรียนรอบ 206: เดิมบอก "เดินอ้อมไป" ทุกที่ ท้ายลานประตูมิติไม่มีทางอ้อม)
    await tpL(G, 300, 326, 4); await sleep(250); t0 = await G.mark(); for (let i = 0; i < 12; i++)await key(G, 'ArrowUp', 175); await sleep(300); sy = await says(G, t0); let ph = await pos(G);
    T('ค18 จากจุดมาถึงเดินลงใต้ 12 ครั้งจนสุดลานประตูมิติ ชนแนวพุ่มไม้ เกมบอกว่าทางใต้ไปต่อไม่ได้ และบอกทิศกับระยะของถนนเลียบเมือง ไม่ขยับ', sy.some(t => t === 'ชนแนวพุ่มไม้ท้ายลานประตูมิติ ทางใต้ไปต่อไม่ได้ ถนนเลียบเมืองอยู่ทางทิศเหนือ ห่างประมาณ 27 ก้าว') && ph[0] === X0 + 300 && ph[1] === Y0 + 336, [sy, ph]);
    const hd = [];
    for (const [l, t, f] of [[10, 104, 6], [300, 30, 0], [400, 95, 6], [350, 39, 4]]) { await tpL(G, l, t, f); await sleep(250); const t1 = await G.mark(); await key(G, 'ArrowUp', 400); hd.push((await says(G, t1)).filter(s => /^(ชน|สุด)/.test(s))) }
    T('ค19 แนวพุ่มไม้ที่อื่น: สุดซอยรื่นรมย์ 2 หัวถนนรื่นรมย์ และริมลานคอนโด เกมบอกว่าทางตันและบอกทางกลับ ที่เหลือบอกว่าเดินผ่านไม่ได้ ให้เดินต่อไปตามทาง', J(hd) === J([['สุดซอยรื่นรมย์ 2 ทางตัน ถนนรื่นรมย์อยู่ทางทิศตะวันออก ห่างประมาณ 290 ก้าว'], ['สุดถนนรื่นรมย์ทางเหนือ ทางตัน ซอยรื่นรมย์ 1 แยกไปได้ทั้งทางทิศตะวันตกและทางทิศตะวันออก'], ['ชนแนวพุ่มไม้ริมลานหน้าล็อบบี้คอนโดรื่นรมย์ เรสซิเดนซ์ ทางออกไปซอยรื่นรมย์ 2 อยู่ทางทิศใต้'], ['ชนแนวพุ่มไม้ เดินผ่านไม่ได้ เดินต่อไปตามทาง']]), hd);
    // ยืนบนจุดที่เดินผ่านได้ (บั๊ก B206-08: ตัวตรวจเบื้องหลังเดิมฟ้อง "ผู้เล่นยืนทับ ผู้คน" ตอนเดินผ่านประตูมิติกลับ) ตรวจในคำสั่งเดียว ตัวตรวจเบื้องหลังแทรกไม่ได้ แล้วคืนตำแหน่งเดิม
    const ov = await Q(`(()=>{const f=CHK.find(g=>/ผู้เล่นยืนทับ/.test(String(g)));if(!f)return 'ไม่พบตัวตรวจยืนทับ';const x0=S.x,y0=S.y,out=[];
      try{W.filter(w=>w.z==='mw1'&&w.npc).forEach(w=>{S.x=w.x;S.y=w.y;out.push([w.npc,f().filter(s=>/ยืนทับ/.test(s)).length])});
        const g=W.find(w=>w.z==='v'&&w.npc==='mwgv');S.x=g.x;S.y=g.y;out.push(['mwgv',f().filter(s=>/ยืนทับ/.test(s)).length])}finally{S.x=x0;S.y=y0}return out})()`);
    T('ค20 ยืนบนจุดที่เดินผ่านได้ (ประตูมิติกลับ ป้ายแผนที่ย่าน ป้ายขายที่ดิน) ตัวตรวจเบื้องหลังไม่ฟ้องว่ายืนทับ ส่วนยืนทับประตูมิติในหมู่บ้านซึ่งขวางทางยังฟ้องเหมือนเดิม', ov.length >= 4 && ov.slice(0, 3).map(x => x[0]).join() === 'mwgc,mwsign,mwlot' && ov.slice(0, -1).every(x => x[1] === 0) && J(ov[ov.length - 1]) === J(['mwgv', 1]), ov);/* รอบ 209: จุดของร้าน งาน และการออกกำลังกายเป็นจุดที่เดินผ่านได้เหมือนกัน ทุกจุดต้องไม่ถูกฟ้อง */
    // ยืนบนทางม้าลายแล้วก้าวข้างไปชนเกาะกลางถนน (บทเรียนรอบ 206: เดิมบอกให้ไปหาทางม้าลายที่ใกล้ที่สุด ทั้งที่ยืนบนทางม้าลายอยู่แล้ว)
    await tpL(G, 297, 297, 6); await sleep(250); { const t2 = await G.mark(); await key(G, 'ArrowUp', 400); const s2 = (await says(G, t2)).filter(s => /^ชน/.test(s)); const p2 = await pos(G);
      T('ค21 ยืนบนทางม้าลายแล้วก้าวไปชนเกาะกลางถนน เกมบอกว่ายืนบนทางม้าลายอยู่แล้ว ให้เดินตรงตามทางม้าลาย ไม่ขยับ', J(s2) === J(['ชนขอบเกาะกลางถนน เจ้ายืนอยู่บนทางม้าลายแล้ว เดินตรงขึ้นเหนือหรือลงใต้ตามทางม้าลายเพื่อข้ามถนน']) && p2[0] === X0 + 297 && p2[1] === Y0 + 297, [s2, p2]) }
  }

  // ---------- ง. กด M เลือกที่หมาย เดินอัตโนมัติไปถึงจริง (ข้ามถนนตรงทางม้าลาย อ้อมรั้วและเกาะกลางถนน ไม่ชน) ----------
  tl('ง');
  {
    const DEST = [['ป้ายแผนที่ย่านรื่นรมย์', 1, 1, 'sign'], ['ทางม้าลายกลาง หน้าประตูหมู่บ้านรื่นรมย์', 0], ['ประตูหมู่บ้านรื่นรมย์และป้อมยาม', 0], ['ปากซอยรื่นรมย์ 2', 0], ['ลานหน้าล็อบบี้คอนโดรื่นรมย์ เรสซิเดนซ์', 0],
      ['ลานกลางสวนสาธารณะรื่นรมย์', 0, 1], ['ป้ายประกาศขายที่ดินว่าง', 1, 1, 'lot'], ['ที่ดินว่างรอขาย ลานกรวด', 0], ['ทางม้าลายฝั่งตะวันตก ข้ามถนนเลียบเมืองไปสวนสาธารณะ', 0], ['ประตูมิติกลับหมู่บ้านลำธารใส', 1]];
    await tpL(G, 300, 326, 0);
    for (const [nm, npc, fromArr, chk] of DEST) {
      if (fromArr) await tpL(G, 300, 326, 0);
      const w = await walkTo(G, nm, 120000);
      const d = await Q(`(()=>{const w=W.find(q=>q.z==='mw1'&&q.n.indexOf(${J(nm)})===0);return w?Math.hypot(w.x-S.x,w.y-S.y):-1})()`);
      T('ง เดินอัตโนมัติไป ' + nm + ' ถึงจริง ไม่ชนอะไร ไม่หยุดกลางทาง', !w.err && w.fin && d >= 0 && (npc ? d <= 2 : d < 1) && w.bump === 0 && !w.sy.some(t => /^หยุด|^ชน|ทางแคบ/.test(t)) && w.sy.some(t => /^ถึง/.test(t)), [nm, w.err, w.fin, d, w.bump, (w.sy || []).filter(t => /หยุด|ชน|ถึง/.test(t)).slice(0, 4)]);
      if (chk === 'sign') {
        const t0 = await G.mark(); await key(G, 'Enter', 400); const s = await st(G); await key(G, 'ArrowDown', 200); await key(G, 'ArrowDown', 200); const t1 = await G.mark(); await key(G, 'Enter', 400); const sy = await says(G, t1); await G.play();
        T('ง1 กด Enter ที่ป้ายแผนที่ย่าน เปิดรายการ 8 บรรทัด (รอบ 209 เพิ่มบรรทัดร้านสะดวกซื้อและงาน) เลือกบรรทัดที่ 3 ได้ยินจำนวนบ้าน (บ้านเดี่ยว 168 หลัง ทาวน์เฮาส์ 92 ห้อง)', s.mode === 'menu' && s.t === 'ป้ายแผนที่ย่านรื่นรมย์' && s.items.length === 8 && /ร้านสะดวกซื้อขายน้ำ/.test(s.items[4]) && sy.some(t => /บ้านเดี่ยว 168 หลัง ทาวน์เฮาส์ 92 ห้อง/.test(t)) && /^ตอนนี้เวลา/.test(s.items[7]), [s, sy]);
      } else if (chk === 'lot') {
        const t0 = await G.mark(); await key(G, 'Enter', 400); const sy = await says(G, t0); await G.play();
        T('ง3 กด Enter ที่ป้ายประกาศขายที่ดิน ได้ยินเนื้อที่ 47 ไร่ 1 งาน 64 ตารางวา (รอบ 209: ร้านสะดวกซื้อใช้ที่ดินไปส่วนหนึ่ง รอบ 221: ร้านกาแฟรื่นรมย์ใช้อีก 330 ตารางวา รอบ 223: ร้านเช่ารถรื่นรมย์และปั๊มใช้อีก 722 ตารางวา)', sy.some(t => /^ป้ายประกาศขายที่ดินว่าง เนื้อที่ประมาณ 47 ไร่ 1 งาน 64 ตารางวา ติดถนนเลียบเมือง/.test(t)), sy);
      }
    }
    const vw = await Q(`(()=>{const W0=window.__MW.sys.world,out=[],T9=window.__MW.sys.traffic,o9=T9&&T9.occ;if(o9)T9.occ=()=>null;try{W0.PT.forEach(w=>{const g=W0.loc(w.x,w.y),P=W0.path(W0.ARR[0],W0.ARR[1],g[0],g[1]);if(!P){out.push(w.n+' ไม่มีทาง');return}let x=W0.X0+W0.ARR[0],y=W0.Y0+W0.ARR[1];for(const d of P){const b=W0.blk(x+DX[d],y+DY[d],x,y);if(b){out.push(w.n+' ชน '+b);return}x+=DX[d];y+=DY[d]}if(x!==w.x||y!==w.y)out.push(w.n+' ไม่ถึง')})}finally{if(o9)T9.occ=o9}return {n:W0.PT.length,out}})()`);/* รอบ 220: ตรวจแผนที่คงที่ ปิดการถามตำแหน่งรถชั่วคราวในการประเมินครั้งเดียว (รถที่วิ่งผ่านทางม้าลายหรือประตูหมู่บ้านตอนตรวจทำให้ผลขึ้นกับจังหวะเวลา การรอรถผ่านตอนเดินจริงตรวจในข้อ ง เดินอัตโนมัติแล้ว) */
    T('ง4 ทุกที่หมาย (' + vw.n + ' จุด) มีเส้นทางจากจุดมาถึง เดินตามเส้นทางทีละก้าวผ่านตัวตรวจการชนได้ทุกก้าว ถึงปลายทางพอดี', vw.n === 75/* รอบ 233: ตลาดนัดรื่นรมย์ 15 จุด (ทางเข้า 1 แผง 14) จาก 60 เป็น 75 */ /* รอบ 221: ร้านกาแฟรื่นรมย์ 4 จุด รอบ 223: ร้านเช่ารถรื่นรมย์ 4 จุด (เคาน์เตอร์ ตู้จ่ายน้ำมัน 2 ตู้ ทางเข้า) */ && vw.out.length === 0, vw);/* รอบ 209: ที่หมาย 32 จุด (เพิ่มร้านสะดวกซื้อ งาน และการออกกำลังกาย 16 จุด) รอบ 218: 52 จุด (จุดขายในร้าน 13 ประตูเข้าออก 2 แทนลานหน้าร้าน 1 บอร์ดงานหมู่บ้าน ไม้กั้น รถรับซื้อของเก่า แผงขายในสวน แมวจร และจุดอื่นที่เพิ่มตั้งแต่รอบ 211) */
    // เส้นทางเดินอัตโนมัติไม่เหยียบช่องทางรถของถนนเลียบเมือง (บทเรียนรอบ 206: เดิมตัดมุมลงช่องทางรถข้างทางม้าลาย ผู้เล่นได้ยิน เหยียบถนนคอนกรีต กลางทางข้าม)
    const lv = await Q(`(()=>{const W0=window.__MW.sys.world,N=W0.N,out=[];let n=0;const ST=[[W0.ARR[0],W0.ARR[1],'จุดมาถึง'],[300,282,'ประตูหมู่บ้าน'],[150,455,'กลางสวน'],[455,420,'ที่ดินว่าง'],[60,104,'ซอย 2']];
      ST.forEach(([l,t,nm])=>W0.PT.forEach(w=>{const g=W0.loc(w.x,w.y),P=W0.path(l,t,g[0],g[1]);n++;if(!P){out.push(nm+' ไป '+w.n+' ไม่มีทาง');return}let x=l,y=t,k=0;for(const d of P){x+=DX[d];y+=DY[d];if(W0.lane(y*N+x))k++}if(k)out.push(nm+' ไป '+w.n+' เหยียบช่องทางรถ '+k+' ก้าว')}));return {n,out}})()`);
    T('ง5 เส้นทางเดินอัตโนมัติจากจุดมาถึง ประตูหมู่บ้าน กลางสวน ที่ดินว่าง และในซอย ไปทุกที่หมาย ไม่เหยียบช่องทางรถของถนนเลียบเมือง ข้ามถนนบนทางม้าลายเท่านั้น', lv.n >= 160 && lv.n % 5 === 0 && lv.out.length === 0, lv);/* รอบ 209: 5 จุดเริ่ม คูณ 32 ที่หมาย / รอบ 211: 33 ที่หมาย (เพิ่มประตูล็อบบี้คอนโด) */
  }

  // ---------- จ. นาฬิกา ----------
  tl('จ');
  {
    await G.play(); let t0 = await G.mark(); await key(G, 'Shift+Equal', 400); let sy = await says(G, t0);
    const sk = await Q(`window.__SPK.filter(x=>x[0]>=${t0}).map(x=>x[1]+':'+x[2])`);
    T('จ1.1 ตัวอ่านหน้าจออ่านเวลาจริง (ช่อง RA ตอบปุ่มทันที)', sk.some(t => /^A:ตอนนี้เวลา/.test(t)), sk);
    T('จ1 กด Shift เท่ากับ ในโลกปัจจุบัน ได้ยินเวลา วันที่ ปีพุทธศักราช ช่วงของวัน และไฟถนน', sy.some(t => /^ตอนนี้เวลา \d{1,2} นาฬิกา(ตรง| \d{1,2} นาที) วัน(อาทิตย์|จันทร์|อังคาร|พุธ|พฤหัสบดี|ศุกร์|เสาร์)ที่ \d{1,2} \S+ พ\.ศ\. 25\d\d ช่วง(ดึก|รุ่งเช้า|กลางวัน|เย็น|ค่ำ) ตามนาฬิกาของโลกปัจจุบัน ไฟถนน(เปิด|ปิด)อยู่/.test(t)), sy);
    /* รอบ 218: ตั้งแต่รอบ 213 โลกปัจจุบันใช้วันของเกม (1 ชั่วโมงจริง = 1 วันในเกม) ข้อนี้จึงตั้งเวลาจริงที่ทำให้นาฬิกาของเกมเป็นเวลาที่ต้องการ (คำนวณกลับจาก gOf ของเกมเอง) เดิมตั้งเวลาจริงตรงๆ ข้อ จ2 จ3 จึงตกมาตั้งแต่รอบ 213 */
    const fx = await Q(`(()=>{const o=HOOK.vc,TW9=window.__MW.sys.time,g0=TW9.gOf(0),k9=(TW9.gOf(86400000)-g0)/86400000,T0=(Date.UTC(2026,11,7,18,0)-25200000-g0)/k9;HOOK.vc=()=>({srvNow:()=>T0});let a='';try{A.mwclock();a=window.__SAYS[window.__SAYS.length-1][1]}finally{HOOK.vc=o}return a})()`);
    T('จ2 นาฬิกาของเกมตายตัว วันจันทร์ 7 ธันวาคม 2569 หกโมงเย็น นาฬิกาบอกช่วงเย็น ไฟถนนเปิด ช่วงเวลาเร่งด่วนตอนเย็น', fx === 'ตอนนี้เวลา 18 นาฬิกาตรง วันจันทร์ที่ 7 ธันวาคม พ.ศ. 2569 ช่วงเย็น ตามนาฬิกาของโลกปัจจุบัน ไฟถนนเปิดอยู่ ช่วงเวลาเร่งด่วนตอนเย็น รถบนถนนเลียบเมืองหนาแน่น', fx);
    const tr = await Q(`(()=>{const o=HOOK.vc,TS=window.__MW.sys.time.TS,TW9=window.__MW.sys.time,g0=TW9.gOf(0),k9=(TW9.gOf(86400000)-g0)/86400000,T1=(Date.UTC(2026,11,5,17,59,30)-25200000-g0)/k9,T2=T1+60000/k9;const n0=window.__SAYS.length;try{TS.lt=null;TS.rush=null;TS.lastT=0;HOOK.vc=()=>({srvNow:()=>T1});window.__MW.sys.time.tick(Date.now());TS.lastT=0;HOOK.vc=()=>({srvNow:()=>T2});window.__MW.sys.time.tick(Date.now())}finally{HOOK.vc=o;TS.lastT=0;TS.lt=null;TS.rush=null}return window.__SAYS.slice(n0).map(x=>x[1])})()`);
    T('จ3 อยู่ในโลกปัจจุบันตอนหกโมงเย็น เกมบอกว่าไฟถนนสว่างขึ้น (วันเสาร์ไม่มีช่วงเวลาเร่งด่วน)', J(tr) === J(['ฟ้าเริ่มมืด ไฟถนนในย่านรื่นรมย์สว่างขึ้นแล้ว']), tr);
    t0 = await G.mark(); await G.ev("(()=>{document.querySelector('#pad [data-code=\"S+Equal\"]').click();return 1})()"); await sleep(300); sy = await says(G, t0);
    T('จ4 แตะปุ่มนาฬิกาบนแผงปุ่มสัมผัส ได้ยินเวลาเหมือนกดคีย์บอร์ด', sy.some(t => /^ตอนนี้เวลา .* ไฟถนน(เปิด|ปิด)อยู่/.test(t)), sy);
  }

  // ---------- ฉ. บนโลกปัจจุบันเหาะไม่ได้ ใช้วิชาไม่ได้ นั่งสมาธิไม่ได้ สัตว์อสูรออกไม่ได้ เขตปลอดภัย ----------
  tl('ฉ');
  {
    await tpL(G, 300, 326, 0); await G.ev("(()=>{S.slots[0]=S.slots[0]||S.known.find(k=>SK[k]&&!SK[k].passive)||null;return 1})()");
    let t0 = await G.mark(); await key(G, 'x', 400); let sy = await says(G, t0), fl = await Q('!!S.fl');
    T('ฉ1 กด X ขี่กระบี่ ร่างคนธรรมดาไม่มี ยังอยู่บนพื้น (รอบ 209 ผู้บงการสั่ง: ปุ่มที่ปิดกดแล้วเงียบ ไม่มีเสียงพูด)', sy.length === 0 && fl === false, [sy, fl]);
    { const d = await Q("(()=>{const n0=window.__SAYS.length;A.fly();return [window.__SAYS.slice(n0).map(x=>x[1]),!!S.fl]})()"); T('ฉ1.1 เรียกคำสั่งเหาะตรงๆ (ไม่ผ่านปุ่ม) ฟังก์ชันต้นฉบับก็กั้น', d[0].some(t => t === 'ร่างคนธรรมดาในโลกปัจจุบันเหาะไม่ได้ ขี่กระบี่ไม่ได้ ต้องเดินเท้า') && d[1] === false, d) }
    t0 = await G.mark(); await key(G, 'z', 400); sy = await says(G, t0);
    T('ฉ2 กด Z นั่งสมาธิ ไม่ได้นั่ง (รอบ 209: กดแล้วเงียบ)', sy.length === 0 && (await Q('S.med')) === false, sy);
    t0 = await G.mark(); await key(G, '1', 400); sy = await says(G, t0);
    T('ฉ3 กดเลข 1 ใช้วิชา ไม่มีอะไรเกิดขึ้น (รอบ 209: กดแล้วเงียบ)', sy.length === 0 && (await Q("mode")) === 'play', sy);
    { const d = await Q("(()=>{const n0=window.__SAYS.length;const r=useSlot(0);return [window.__SAYS.slice(n0).map(x=>x[1]),r]})()"); T('ฉ3.1 เรียกใช้วิชาตรงๆ (ไม่ผ่านปุ่ม) ฟังก์ชันต้นฉบับก็กั้น', d[0].some(t => t === 'ร่างคนธรรมดาในโลกปัจจุบันไม่มีวิชา') && !d[1], d) }
    const sf = await Q('[safeAt9(S.x,S.y),canFly(),window.__MW.sys.char.C.st]');
    T('ฉ4 ทั้งโลกเป็นเขตปลอดภัย ตัวคิดเหาะบอกว่าเหาะไม่ได้', sf[0] === true && sf[1] === false, sf);
    const pt = await Q("(()=>{try{const n0=window.__SAYS.length;PETAPI9.sum({id:'x',n:'ทดสอบ',dt:0});return window.__SAYS.slice(n0).map(x=>x[1])}catch(e){return 'ERR '+e.message}})()");
    T('ฉ5 เรียกสัตว์อสูรออกจากแหวนในโลกปัจจุบันไม่ได้', Array.isArray(pt) && pt.some(t => t === 'ร่างคนธรรมดาในโลกปัจจุบันเรียกสัตว์อสูรไม่ได้ สัตว์อสูรรออยู่ในโลกผู้ฝึกตน'), pt);
  }

  // ---------- ช. กลับหมู่บ้าน และมาใหม่ครั้งที่สอง ----------
  tl('ช');
  {
    await tpL(G, 300, 325, 0); await G.play(); let t0 = await G.mark(); await key(G, 'Enter', 400); let s = await st(G);
    T('ช1 กด Enter ที่ประตูมิติกลับ เปิดเมนู 2 ข้อ', s.mode === 'menu' && s.t === 'ประตูมิติกลับหมู่บ้านลำธารใส' && s.items.length === 2, s);
    t0 = await G.mark(); await key(G, 'Enter', 1500); let p = await pos(G), sy = await says(G, t0);
    T('ช2 กลับมายืนใต้ประตูมิติในหมู่บ้านลำธารใส ได้ยินคำบอก', p[0] === VB[0] && p[1] === VB[1] && p[2] === 'v' && sy.some(t => /^เจ้าก้าวผ่านประตูมิติ กลับมายืนข้างประตูมิติในหมู่บ้านลำธารใส/.test(t)), [p, sy]);
    await sleep(2500);
    const env = await Q("[window.__AUDIO.MUS.want,window.__MW.inMw,(window.__AUDIO.BED.L.zone||{}).name||null,window.__MW.sys.char.C.st]");
    T('ช3 กลับหมู่บ้านแล้ว ดนตรีและลูปบรรยากาศกลับเป็นของหมู่บ้าน ท่าทางกลับเป็นยืน', env[0] !== 'mwres' && env[1] === false && !/^r_(q9bmw1|mwamb)/.test(String(env[2])) && env[3] === 'stand', env);
    t0 = await G.mark(); await key(G, 'Shift+Equal', 400); sy = await says(G, t0);
    T('ช4 กด Shift เท่ากับ ในหมู่บ้าน ได้ยินเวลาไทย ไม่มีเรื่องไฟถนน', sy.some(t => /^ตอนนี้เวลา .* เวลาประเทศไทย$/.test(t)), sy);
    await G.play(); t0 = await G.mark(); for (let i = 0; i < 4; i++)await key(G, 'Enter', 80); await sleep(1500); p = await pos(G); sy = await says(G, t0); const mw = await MWS(G);
    T('ช5 กด Enter รัว 4 ครั้งที่ประตูมิติ ข้ามไปครั้งเดียว ไม่ข้ามกลับ มาครั้งที่สอง ได้ยินคำบอกสั้นพร้อมเวลา นับครั้งที่มาเป็น 2', p[2] === 'mw1' && sy.some(t => /^เจ้าก้าวผ่านประตูมิติ มายืนที่ลานประตูมิติ ย่านรื่นรมย์ กรุงเทพมหานคร โลกปัจจุบัน ในร่างคนธรรมดา ตอนนี้ \d+ นาฬิกา/.test(t)) && !!mw && mw.visits === 2 && p[0] === ARR[0] && p[1] === ARR[1] && G.errs().length === 0, [p, sy, mw]);
  }

  // ---------- ซ. โหลดหน้าใหม่ในโลกปัจจุบัน ----------
  tl('ซ');
  {
    await tpL(G, 150, 108, 2); await sleep(600); await G.ev('(save(),1)'); await sleep(1500); const mw0 = await MWS(G); await G.reload(); wrap(G); await setup(G); await sleep(3000);
    const p = await pos(G), mw1 = await MWS(G), sy = await G.ev("window.__SAYS.map(x=>x[1]).filter(t=>/กลับมาที่เดิม/.test(t))");
    T('ซ1 โหลดหน้าใหม่ กลับมาที่เดิมในโลกปัจจุบัน ข้อมูลโลกปัจจุบันในเซฟอยู่ครบ (รอบ 209: ค่าของร่างกายและเวลาคิดค่าล่าสุดเปลี่ยนเองตามเวลาจริง เทียบแบบมีช่วง ช่องอื่นเท่ากันพอดี)', p[0] === X0 + 150 && p[1] === Y0 + 108 && p[2] === 'mw1' && !!mw1 && Object.keys(mw0).length === Object.keys(mw1).length && Object.keys(mw0).every(k => ['hun', 'thi', 'ene', 'nt'].includes(k) ? (Number.isFinite(mw1[k]) && (k === 'nt' ? mw1[k] >= mw0[k] && mw1[k] - mw0[k] < 600000 : Math.abs(mw1[k] - mw0[k]) <= 5)) : J(mw1[k]) === J(mw0[k])) && sy.some(t => /ย่านรื่นรมย์ กรุงเทพมหานคร โลกปัจจุบัน/.test(t)), [p, mw0, mw1, sy]);
    T('ซ2 หลังโหลดใหม่ ตัวตรวจเบื้องหลังว่าง ไม่มีข้อผิดพลาดของโลกปัจจุบัน', (await G.chk()).length === 0 && (await Q('window.__MW.err')) === 0, [await G.chk(), await Q('window.__MW.E')]);
    // รีเฟรชทันทีหลังก้าวผ่านประตูมิติ (ไม่รอเกมบันทึกรอบถัดไป): การมาถึงเป็นธุรกรรมใหญ่ บันทึกทันที
    await G.ev(`(tele(${VB[0]},${VB[1]},'t'),S.f=0,mode='play',mn=null,1)`); await sleep(400); const v0 = (await MWS(G)).visits;
    await G.play(); await key(G, 'Enter', 300); await key(G, 'Enter', 0); await G.reload(); wrap(G); await setup(G); await sleep(3000);
    const p3 = await pos(G), m3 = await MWS(G);
    T('ซ3 ก้าวผ่านประตูมิติแล้วรีเฟรชทันที กลับมาที่ลานประตูมิติ จำนวนครั้งที่มาไม่หาย', p3[0] === ARR[0] && p3[1] === ARR[1] && p3[2] === 'mw1' && !!m3 && m3.visits === v0 + 1, [v0, p3, m3]);
  }

  // ---------- ฌ. ผู้เล่นทั่วไป (ยังไม่ได้รับอนุญาต) ----------
  tl('ฌ');
  {
    const N = wrap(await H.client('ผู้เล่นทั่วไป', 'mw206n@test.x')); await setup(N); await sleep(1000);
    await N.tp(VP[0], VP[1] + 1); await sleep(300); await N.play(); let t0 = await N.mark(); await key(N, 'Enter', 400); let sy = await N.says(t0), s = await N.st();
    T('ฌ1 (รอบ 208 โลกปัจจุบันเปิดให้ทุกคน) ผู้เล่นทั่วไปกด Enter ที่ประตูมิติ เมนูประตูมิติเปิด มีรายการก้าวผ่านประตูมิติ ไม่มีคำว่าปิดสนิท', s.mode === 'menu' && s.t === 'ประตูมิติสู่โลกปัจจุบัน' && Array.isArray(s.items) && s.items.length === 3 && /^ก้าวผ่านประตูมิติ/.test(s.items[0]) && !sy.some(t => /ปิดสนิท/.test(t)), [sy, s]);
    await key(N, 'Escape', 300);
    const V = wrap(await H.client('ผู้มาเยือน', 'mw208v@test.x')); await setup(V); await sleep(1000);
    await V.tp(VP[0], VP[1] + 1); await sleep(300); await V.play(); t0 = await V.mark(); await key(V, 'Enter', 400);
    { const vs = await V.st(); if (vs.mode === 'menu' && /^ตรงนี้มีหลายอย่าง/.test(String(vs.t))) { const i = vs.items.findIndex(t => /ประตูมิติ/.test(t || '')); for (let k = 0; k < i; k++)await key(V, 'ArrowDown', 80); await key(V, 'Enter', 400) } }   // ผู้เล่นทั่วไปอีกคนยืนอยู่ช่องเดียวกัน เกมถามก่อนว่าจะคุยกับประตูมิติหรือกับผู้เล่น เลือกประตูมิติแบบผู้เล่นจริง
    await key(V, 'Enter', 1200); sy = await V.says(t0); s = await V.st();
    const vm = await V.ev("(()=>{const o=S.mw;return [window.__MW.hw(),o?o.cash:null,o?JSON.stringify(o.bag):null,o?o.visits:null,devAcct()]})()");
    T('ฌ1.1 ผู้เล่นทั่วไป (ไม่ใช่บัญชีที่ได้รับอนุญาตพิเศษ) เลือก ก้าวผ่านประตูมิติ: มาถึงลานประตูมิติของโลกปัจจุบันในร่างคนธรรมดา ได้ยินคำบอกของการมาครั้งแรก มีเงินสด 15,000 บาท (รอบ 213 ผู้บงการสั่งเงินตั้งต้น 15,000 บาท เดิม 1,000) โทรศัพท์ และกระเป๋าสตางค์', s.z === 'mw1' && s.mode === 'play' && sy.some(t => /^เจ้าก้าวผ่านประตูมิติ ลืมตาขึ้นที่ลานประตูมิติ/.test(t)) && vm[0] === 'mw' && vm[1] === 15000 && vm[2] === JSON.stringify({ phone: 1, wallet: 1 }) && vm[3] === 1 && vm[4] === false, [sy, s, vm]);
    const g = await N.ev("(()=>{const e=window.__GDX.find(x=>x&&x[0]==='โลกปัจจุบัน ประตูมิติ และนาฬิกา รอบ 206');return e?e[1]:null})()");
    T('ฌ2 คู่มือ U ของผู้เล่นทั่วไปเป็นฉบับละเอียด บอกวิธีไปและวิธีเดินในโลกปัจจุบัน ไม่บอกว่าประตูยังปิด', Array.isArray(g) && g.length > 4 && /^ไปโลกปัจจุบัน กด M/.test(g[0]) && g.some(t => /เดินอัตโนมัติไปให้/.test(t)) && !g.some(t => /ยังปิดสนิท|ยังปิดอยู่|ยังไม่เปิดรับ/.test(t)), g);
    let p = null; for (let i = 0; i < 60; i++) { await sleep(500); p = await V.ev('[S.x,S.y,(zoneAt(S.x,S.y)||{}).id,Date.now(),window.__MW.started,window.__MW.sys.act.XS.kick]'); if (p[2] !== 'mw1' || p[3] - p[4] >= 17000) break }
    sy = await V.says(t0); const mwn = await N.ev('S.mw===undefined'); const vc = (await V.chk()).filter(t => !/^อสูรเดินเตร่/.test(String(t)));
    T('ฌ3 ผู้เล่นทั่วไปอยู่ในโลกปัจจุบันต่อได้ ไม่ถูกส่งกลับ (อยู่เกิน 17 วินาทีหลังเข้าเกม ด่านที่ตรวจทุก 2 วินาทีไม่ส่งกลับ) ตัวตรวจไม่ฟ้อง ส่วนผู้เล่นที่ยังไม่เคยไปยังไม่มีข้อมูลโลกปัจจุบันในเซฟ', p[2] === 'mw1' && p[5] === 0 && p[3] - p[4] >= 17000 && !sy.some(t => /ยังไม่เปิดรับผู้มาเยือน/.test(t)) && vc.length === 0 && mwn === true, [p, sy, vc, mwn]);
    await V.page.close();
    // ผู้เล่นที่ไม่เคยมาโลกปัจจุบันเล่นต่อนานกว่า 40 วินาที (บทเรียนรอบ 206: ตัวตรวจก่อนบันทึกต้องจดเวลาทุกครั้งที่เกมบันทึก แม้ไม่มีข้อมูลโลกปัจจุบัน)
    for (let i = 0; i < 80; i++) { const a = await N.ev('Date.now()-window.__MW.started'); if (a >= 42000) break; await sleep(1000) }
    const dd = await N.ev('[Date.now()-window.__MW.sys.db.D.last,window.__MW.sys.db.D.n,S.mw===undefined]');
    T('ฌ4 ผู้เล่นทั่วไปเล่นต่อเกิน 40 วินาที ตัวตรวจก่อนบันทึกจดเวลาทุกครั้งที่เกมบันทึก ตัวตรวจเบื้องหลังว่าง ไม่มีข้อผิดพลาดในคอนโซล', dd[0] < 6000 && dd[1] >= 6 && dd[2] === true && (await N.chk()).length === 0 && N.errs().length === 0, [dd, await N.chk(), N.errs()]);
    await N.page.close();
  }

  // ---------- ญ. สองเครื่อง: คนรอบตัวได้ยินเสียงข้ามประตูมิติ ----------
  tl('ญ');
  {
    const G2 = wrap(await H.client('ทดสอบโลกปัจจุบันสอง', 'mw206h@test.x', { ctx: await devCtx() })); await setup(G2); await sleep(1500);
    await G.ev(`(tele(${VP[0] - 2},${VP[1] + 2},'t'),mode='play',mn=null,1)`); await G2.ev(`(tele(${VP[0] + 2},${VP[1] + 2},'t'),mode='play',mn=null,1)`); await sleep(3500);
    let t0 = await G2.mark(); await G.ev("(window.__MW.sys.act.go(),1)"); await sleep(3500);
    const al = await G2.ev(`window.__AUDIO.SPA.alog.filter(x=>x[0]>=${t0}).map(x=>[x[2],x[3]])`);
    /* รอบ 222 ส่วนที่ 9 (ผู้บงการสั่ง 12 ธ.ค. 2569 18:27): การกระทำทุกอย่างคนรอบตัวได้ยิน รวมก้าวเข้าและมาถึงทางประตูมิติ (แทนรายการได้ยินคนเดียวของรอบ 213 ที่ข้อ ญ1 ญ2 ของรอบ 218 ใช้) */
    const pv = await G.ev("[window.__ACTPRIV('mwtp'),window.__ACTPRIV('mwtpin'),window.__ACTPRIV('mwsdoor')]");
    T('ญ1 คนที่ยืนข้างประตูมิติในหมู่บ้านได้ยินเพื่อนก้าวเข้าประตูมิติ (รหัส mwtp มาถึง) และไม่มีเสียงเคลื่อนย้ายของโลกผู้ฝึกตนหลุดมา ประตูมิติและประตูร้านเป็นเสียงที่คนรอบตัวได้ยิน', J(pv) === J([false, false, false]) && al.some(x => x[0] === 'mwtp') && !al.some(x => /^(tp|tpin)$/.test(x[0])), [pv, al]);
    await G.ev(`(tele(${ARR[0] + 3},${ARR[1]},'t'),mode='play',mn=null,1)`); await sleep(2500); t0 = await G.mark(); await G2.ev("(window.__MW.sys.act.go(),1)"); await sleep(3500);
    const al2 = await G.ev(`window.__AUDIO.SPA.alog.filter(x=>x[0]>=${t0}).map(x=>[x[2],x[3]])`);
    const g2z = await G2.st();
    T('ญ2 คนที่ยืนบนลานประตูมิติได้ยินเพื่อนมาถึงทางประตูมิติ (รหัส mwtpin) ไม่มีเสียงเคลื่อนย้ายของโลกผู้ฝึกตน และเพื่อนมาถึงโลกปัจจุบันจริง', g2z.z === 'mw1' && al2.some(x => x[0] === 'mwtpin') && !al2.some(x => /^(tp|tpin)$/.test(x[0])), [g2z.z, al2]);
    const sp = await G.ev(`[window.__AUDIO.surfAt(${ARR[0]},${ARR[1]}),window.__AUDIO.surfAt(${X0 + 100},${Y0 + 400}),window.__AUDIO.surfAt(${X0 + 450},${Y0 + 400})]`);
    T('ญ3 เสียงเท้าของคนอื่นในโลกปัจจุบันใช้พื้นเดียวกับของเจ้า (ลาน หญ้า กรวด)', J(sp) === J(['m5plaza_portal', 'm5grass', 'm5gravel'])/* รอบ 226 */, sp);
    T('ญ4 สองเครื่องตัวตรวจเบื้องหลังว่าง ไม่มีข้อผิดพลาด', (await G2.chk()).length === 0 && G2.errs().length === 0 && (await G.chk()).length === 0, [await G2.chk(), G2.errs()]);
    await G2.page.close();
  }

  // ---------- ฎ. เสียง: วัดจากเสียงที่เกมถอดรหัสจริง ----------
  tl('ฎ');
  {
    const NAMES = await Q('window.__MW.sys.audio.FILES');
    const WANT = `(()=>{const U=window.__AUDIO,L=${J(NAMES)}.filter(n=>!U.KN.buf[n]);if(L.length)U.knWant(L,1);return L.length===0})()`;
    for (let i = 0; i < 80; i++) { if (await Q(WANT)) break; await sleep(250) }
    const MS = await Q(`(()=>{const U=window.__AUDIO,R={};${J(NAMES)}.forEach(n=>{const b=U.KN.buf[n];if(!b){R[n]=null;return}const d=b.getChannelData(0),w=Math.max(1,Math.floor(b.sampleRate*.05));let s=0,best=0;if(d.length<=w){for(let i=0;i<d.length;i++)s+=d[i]*d[i];best=s/d.length}else{for(let i=0;i<w;i++)s+=d[i]*d[i];best=s;for(let i=w;i<d.length;i++){s+=d[i]*d[i]-d[i-w]*d[i-w];if(s>best)best=s}best/=w}let pk=0;for(let i=0;i<d.length;i++){const a=Math.abs(d[i]);if(a>pk)pk=a}R[n]={db:Math.round(10*Math.log10(Math.max(best,1e-12))*10)/10,dur:Math.round(b.duration*1000)/1000,kd:U.KN.dur[n],pk:Math.round(pk*1000)/1000}});return R})()`);
    const dec = NAMES.filter(n => MS[n]);
    T('ฎ1 ถอดรหัสได้ครบ 21 ไฟล์ (รอบ 226: เสียงเท้าและเสียงชนชุดเดิม 37 ไฟล์ออก ไฟล์ใหม่ตรวจใน r226)', dec.length === 21, NAMES.filter(n => !MS[n]));
    T('ฎ2 ความยาวหลังถอดรหัสตรงกับที่จดไว้ (ต่างไม่เกิน 0.08 วินาที)', dec.every(n => Math.abs(MS[n].dur - MS[n].kd) <= .08), dec.filter(n => Math.abs(MS[n].dur - MS[n].kd) > .08).map(n => [n, MS[n]]));
    T('ฎ3 ความดังทุกไฟล์อยู่ในช่วง ลบ 27 ถึง ลบ 16 เดซิเบล ยอดคลื่นไม่ชนเพดาน', dec.every(n => MS[n].db >= -27 && MS[n].db <= -16 && MS[n].pk <= .99), dec.filter(n => !(MS[n].db >= -27 && MS[n].db <= -16 && MS[n].pk <= .99)).map(n => [n, MS[n]]));
    const sets = ['mwcar', 'mwcdoor'].map(/* รอบ 226 */k => { const L = NAMES.filter(n => n.indexOf('r_' + k + '_') === 0).map(n => MS[n].db); return [k, Math.round((Math.max(...L) - Math.min(...L)) * 10) / 10] });
    T('ฎ4 ไฟล์ในชุดเดียวกันดังใกล้กัน (ต่างไม่เกิน 3.5 เดซิเบล)', sets.every(x => x[1] <= 3.5), sets);
    T('ฎ5 เสียงเท้าเป็นก้าวเต็มหนึ่งก้าวต่อไฟล์ กระเบื้อง 0.11 ถึง 0.14 วินาที คอนกรีต (รอบ 220) 0.2 ถึง 0.3 หญ้า 0.2 ถึง 0.3 กรวดก้าวเดี่ยว 0.1 ถึง 0.26 (รอบ 206 เป็น 0.49 มีก้าวถัดไปติดท้าย) แผ่นหิน 0.15 ถึง 0.3', NAMES.filter(n => /r_mwtile/.test(n)).every(n => MS[n].kd >= .11 && MS[n].kd <= .14) && NAMES.filter(n => /r_mwstone/.test(n)).every(n => MS[n].kd >= .15 && MS[n].kd <= .3) && NAMES.filter(n => /r_mwconc/.test(n)).every(n => MS[n].kd >= .2 && MS[n].kd <= .3) /* รอบ 220: เสียงคอนกรีตจริงยาว 0.24 วินาที */ && NAMES.filter(n => /r_mwgrass/.test(n)).every(n => MS[n].kd >= .2 && MS[n].kd <= .3) && NAMES.filter(n => /r_mwgravel/.test(n)).every(n => MS[n].kd >= .1 && MS[n].kd <= .26), NAMES.filter(n => /r_mw(conc|grass|gravel|stone|tile)/.test(n)).map(n => [n, MS[n].kd, MS[n].dur]));
    console.log('  ความดัง (เดซิเบล ค่าสูงสุดช่วง 50 มิลลิวินาที):', ['mwconc', 'mwgrass', 'mwgravel', 'mwwall', 'mwfence', 'mwgate', 'mwcar', 'mwmoto', 'mwcdoor', 'mwlock', 'mwscro', 'mwscrc', 'mwamb'].map(k => k + ' ' + NAMES.filter(n => n.indexOf('r_' + k + '_') === 0).map(n => MS[n].db).join('/')).join(', '));
    const lv = await Q(`(()=>{const Q=window.__FT204;for(let i=0;i<40;i++)Q.lvScan(8);const e=Q.lvEff(),ks=Object.keys(e),a=ks.map(k=>e[k]).sort((x,y)=>x-y),c=a[Math.floor(a.length/2)];return {bad:Q.lvBad(),mw:["m5road_main", "m5road_vil", "m5cross", "m5side_main", "m5side_vil", "m5plaza_portal", "m5grass", "m5path", "m5plaza_park", "m5fit", "m5gravel", "m5plaza_store", "m5floor_store", "m5staff_store", "m5door_shop", "m5plaza_cafe", "m5floor_cafe", "m5staff_cafe", "m5yard_rental", "m5plaza_condo", "m5lobby", "m5cab", "m5hall", "m5room_wood", "m5room_tile", "m5room_bath", "m5room_balc", "m5fac_land", "m5fac_deck", "m5fac_gym"].map(k=>[k,e[k],Math.round((e[k]-c)*10)/10])/* รอบ 226: พื้น 30 พื้นที่ */,c,n:ks.length}})()`);
    T('ฎ6 ตัววัดเสียงเท้ารอบ 204 ไม่ฟ้อง ความดังที่ได้ยินจริงของพื้นโลกปัจจุบันทั้ง 30 พื้นที่ต่างจากค่ากลางของทุกพื้นไม่เกิน 3.5 เดซิเบล (มาตรฐานเดียวกับรอบ 204)', Array.isArray(lv.bad) && lv.bad.length === 0 && lv.mw.every(x => typeof x[1] === 'number' && Math.abs(x[2]) <= 3.5), lv);
  }

  // ---------- ฏ. ฉีดความผิดพลาด ตัวตรวจจับ ตัวซ่อมซ่อม (ฉีด ตรวจ ซ่อม ตรวจซ้ำ ในคำสั่งเดียว ไม่มีลูปเกมแทรก) ----------
  tl('ฏ');
  const err0 = await Q('[window.__MW.err,JSON.stringify(window.__MW.E)]');
  const mwReal = await MWS(G);
  {
    // กฎที่มีช่วงรอ (เช่น ข่าว 2 วินาที คู่มือ 5 วินาที) ตรวจครั้งแรกจำเวลาที่เริ่มผิด จึงเลื่อนเวลานั้นไปอดีตก่อนตรวจครั้งที่สอง (เท่ากับรอครบช่วงแล้ว)
    const RUN = (inj, re) => Q(`(()=>{const M=window.__MW;M.G.forEach(r=>{r.bad=0});${inj};M.chk();M.G.forEach(r=>{if(r.bad)r.bad=1});const a=M.chk().filter(x=>${re}.test(x));const fx=[];(window.__R5FXH||[]).forEach(f=>{try{f(fx)}catch(e){}});const b=M.chk().filter(x=>${re}.test(x));return {a,b,fx:fx.filter(x=>/^mw206/.test(x[0])).map(x=>x[0])}})()`);
    const cases = [
      ['พื้นของโลกปัจจุบันหาย', "delete window.__AUDIO.FSURF.m5road_main", '/พื้น 30 พื้นที่/'],/* รอบ 226 */
      ['ความดังของพื้นถูกแก้', "window.__AUDIO.FSURF.m5grass.g=1.6", '/พื้น 30 พื้นที่/'],/* รอบ 226 */
      ['พื้นในร้านสะดวกซื้อหาย (รอบ 209)', "delete window.__AUDIO.FSURF.m5floor_store", '/พื้น 30 พื้นที่/'],/* รอบ 226 */
      ['ชุดเสียงเท้าคอนกรีตถูกแทนด้วยเสียงเท้าชุดเดิมของเกม', "const U=window.__AUDIO,k=Object.keys(U.FT).find(k=>!/^m[w5]/.test(k)&&U.FT[k].length);U.FT.m5con2=U.FT[k].slice()/* รอบ 226: ชุดคอนกรีตของถนนเลียบเมือง */", '/ชุดเสียงเท้าของโลกปัจจุบัน/'],
      ['ปุ่ม Shift เท่ากับ หลุด', "delete KEYS['S+Equal']", '/ปุ่ม Shift เท่ากับ/'],
      ['ปุ่มนาฬิกาบนแผงปุ่มสัมผัสหาย', "document.querySelector('#pad [data-code=\"S+Equal\"]').remove()", '/แผงปุ่มสัมผัสมีปุ่มนาฬิกา/'],
      ['ปุ่มนาฬิกาในเมนูโทรศัพท์หาย', "const g=MOBG.find(x=>x[0]==='map');g[2].splice(g[2].indexOf('S+Equal'),1)", '/เมนูโทรศัพท์มีปุ่มนาฬิกา/'],
      ['ประตูมิติในหมู่บ้านหายจากโลก', "W.splice(W.indexOf(window.__MW.sys.act.VW),1)", '/ประตูมิติในหมู่บ้านลำธารใส/'],
      ['บทพูดของป้ายแผนที่ย่านหาย', "delete NPC7.mwsign", '/บทพูดของประตูมิติและป้าย/'],
      ['ที่หมายในโลกปัจจุบันถูกย้าย', "window.__MW.sys.world.PT[4].x+=7", '/จุดในโลกของหมู่บ้านรื่นรมย์/'],
      ['เขตหมู่บ้านรื่นรมย์เสียป้ายเขตปลอดภัย', "Z.find(z=>z.id==='mw1').safe=0", '/ป้ายเขตปลอดภัย/'],
      ['รายการเสียงชีวิตของเขตหาย', "delete window.__AUDIO.SCN.mw1", '/รายการเสียงชีวิต/'],
      ['เสียงชีวิตในตารางกลางหาย', "delete window.__AUDIO.SCNX.mwcar", '/เสียงชีวิตในย่านทั้ง 6 แบบ/'],
      ['รหัสเสียงข้ามประตูมิติหลุดทะเบียน', "delete window.__AUDIO.PLA.mwtp", '/รหัสเสียงข้ามประตูมิติ/'],
      ['ป้ายหน้าที่ของไฟล์เสียงใหม่หาย', "window.__KNUSE.splice(window.__KNUSE.findIndex(a=>a&&a[0]==='r_mwcar_1'),1)", '/ป้ายหน้าที่ของไฟล์เสียงใหม่/'],
      ['ช่องการชนถูกแทน', "window.__MW.blk=()=>''", '/ช่องการชน/'],
      ['ช่องตรวจก่อนบันทึกถูกแทน', "window.__MW.preSave=()=>0", '/ช่องตรวจก่อนบันทึก/'],
      ['ค่าในเซฟเสีย (ก้าวติดลบ)', "S.mw.steps=-5", '/จำนวนก้าวที่เดิน/'],
      ['ค่าในเซฟเสีย (จำนวนครั้งไม่ใช่ตัวเลข)', "S.mw.visits='x'", '/จำนวนครั้งที่มา/'],
      ['ค่าในเซฟเสีย (เวลามาครั้งแรกหลังเวลาล่าสุด)', "S.mw.first=S.mw.last+60000", '/เวลาที่มาครั้งแรก/'],
      ['ข้อมูลโลกปัจจุบันเสียทั้งก้อน', "window.__T206SV=S.mw;S.mw=[1,2]", '/ก้อนข้อมูลที่ถูกต้อง/'],
      ['ลูปสำรองบรรยากาศถูกแทนด้วยเสียงเดิม', "window.__AUDIO.ZBED.mw1=['r_lp_breeze_1',.1,0]", '/ลูปสำรองบรรยากาศ/'],
      ['ชื่อพื้นหาย', "delete window.__SURF.SURFN.m5grass", '/ชื่อพื้นที่เกมบอก/'],/* รอบ 226 */
      ['ข่าว F5 ของรอบ 206 หาย', "NEWS.splice(NEWS.findIndex(n=>n&&n.gd==='r206'),1)", '/ข่าว F5 ของรอบ 206/'],
      ['คู่มือ U ของโลกปัจจุบันหาย', "window.__GDX.splice(window.__GDX.findIndex(x=>x&&x[0]==='โลกปัจจุบัน ประตูมิติ และนาฬิกา รอบ 206'),1)", '/คู่มือละเอียดของโลกปัจจุบัน/'],
      ['ท่าทางเสีย', "window.__MW.sys.char.C.st='fly'", '/ท่าทางของตัวละคร/']];
    for (const [nm, inj, re] of cases) {
      const r = await RUN(inj, re);
      T('ฏ ' + nm + ': ตัวตรวจจับได้ ตัวซ่อมซ่อม แล้วตัวตรวจว่าง', r.a.length >= 1 && r.b.length === 0 && r.fx.length >= 1, [nm, r]);
    }
    const sv = await Q(`(()=>{const ok=window.__MW.sys.state.ST.audit(false)===0;delete window.__T206SV;S.mw=${J(mwReal)};return {ok,mw:S.mw,a2:window.__MW.sys.state.ST.audit(false)}})()`);
    T('ฏ หลังซ่อมข้อมูลในเซฟ ทุกช่องถูกต้อง (คืนข้อมูลจริงของบัญชีทดสอบแล้วยังถูกต้อง)', sv.ok === true && sv.a2 === 0 && J(sv.mw) === J(mwReal) && mwReal.visits >= 2, [sv, mwReal]);
    // กริดของเขตถูกแก้: ตัวตรวจคิดผลรวมทุก 30 วินาที จำลองเวลาผ่านไป 40 วินาทีในคำสั่งเดียว
    const gr = await Q(`(()=>{const M=window.__MW,W0=M.sys.world,i=300*601+150,c0=W0.G[i];M.G.forEach(r=>{r.bad=0});W0.G[i]=W0.T.FENCE;const o=Date.now;let a;try{Date.now=()=>o()+40000;a=M.chk().filter(x=>/กริดของหมู่บ้านรื่นรมย์/.test(x))}finally{Date.now=o}M.G.forEach(r=>{if(r.bad)r.bad=1});const fx=[];(window.__R5FXH||[]).forEach(f=>{try{f(fx)}catch(e){}});const b=M.chk().filter(x=>/กริดของหมู่บ้านรื่นรมย์/.test(x));return {a,b,c0,c1:W0.G[i],fx:fx.filter(x=>/^mw206/.test(x[0])).map(x=>x[0])}})()`);
    T('ฏ กริดของเขตถูกแก้ระหว่างเล่น (ทางม้าลายกลายเป็นรั้ว): ตัวตรวจจับได้ ตัวซ่อมสร้างกริดใหม่ ช่องกลับเป็นทางม้าลาย', gr.a.length === 1 && gr.b.length === 0 && gr.c0 === 3 && gr.c1 === 3 && gr.fx.includes('mw206_w_grid'), gr);
    const ps = await Q(`(()=>{const M=window.__MW;tele(${X0 + 150},${Y0 + 112},'t');mode='play';M.G.forEach(r=>{r.bad=0});const a=M.chk().filter(x=>/ช่องที่เดินได้/.test(x));const r=M.G.find(r=>r.id==='w_pos');r.bad=Date.now()-5000;const fx=[];(window.__R5FXH||[]).forEach(f=>{try{f(fx)}catch(e){}});return {a,p:[S.x-${X0},S.y-${Y0}],t:window.__MW.sys.world.tileL(S.x-${X0},S.y-${Y0}),fx:fx.filter(x=>/^mw206/.test(x[0])).map(x=>x[0]),say:window.__SAYS.slice(-3).map(x=>x[1])}})()`);
    T('ฏ ยืนติดในรั้วบ้าน (พิกัดผิด) ตัวตรวจรอ 3 วินาทีก่อนฟ้อง ตัวซ่อมพาออกมายืนบนทางเท้าที่ใกล้ที่สุด พร้อมคำบอก', ps.a.length === 0 && ps.fx.includes('mw206_w_pos') && J(ps.p) === J([150, 109]) && ps.t === 2 && ps.say.some(t => /ย้ายออกมายืนที่ทางเดินใกล้ที่สุด/.test(t)), ps);
    const lp = await Q("(()=>{const M=window.__MW;clearInterval(M.iv);M.tickT=Date.now()-6000;const a=M.chk().filter(x=>/ลูปเกม/.test(x));const fx=[];(window.__R5FXH||[]).forEach(f=>{try{f(fx)}catch(e){}});return {a,fx:fx.filter(x=>x[0]==='mw206l').length}})()"); await sleep(700);
    const lp2 = await Q("[Date.now()-window.__MW.tickT,window.__MW.chk().filter(x=>/ลูปเกม/.test(x)).length]");
    T('ฏ ลูปเกมของโลกปัจจุบันหยุด ตัวตรวจจับได้ ตัวซ่อมเริ่มใหม่ ลูปกลับมาทำงาน', lp.a.length === 1 && lp.fx === 1 && lp2[0] < 600 && lp2[1] === 0, [lp, lp2]);
    const er = await Q('[window.__MW.err,JSON.stringify(window.__MW.E)]');
    T('ฏ ระหว่างฉีดความผิดพลาด ข้อผิดพลาดที่ระบบบันทึกเพิ่มมีเฉพาะเรื่องที่ฉีด (ข้อมูลเสียทั้งก้อน 1 ครั้ง)', er[0] - err0[0] === 1 && JSON.parse(er[1]).state === (JSON.parse(err0[1]).state || 0) + 1, [err0, er]);
    await sleep(4500);
    T('ฏ หลังฉีดความผิดพลาดทั้งหมด ตัวตรวจเบื้องหลังและตัวตรวจตอนเริ่มว่าง', (await G.chk()).length === 0 && (await G.dgh()).length === 0, [await G.chk(), await G.dgh()]);
  }

  // ---------- ฐ. ข้อความทุกคำ และข้อผิดพลาดในคอนโซล ----------
  tl('ฐ');
  {
    const tx = await Q(`(()=>{const A=window.__MW.sys.act,bad=[];A.ALLT().forEach(t=>{if(typeof t!=='string'||!t.trim()||/undefined|NaN|\\[object|\\bnull\\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม/.test(t))bad.push(t);if(A.SAYRX.test(t))bad.push('SAYR '+t)});const W0=window.__MW.sys.world,ws=[];for(let i=0;i<400;i++){const l=Math.floor(Math.random()*601),t=Math.floor(Math.random()*601),k=W0.tileL(l,t);const s=W0.WK[k]?W0.where(W0.X0+l,W0.Y0+t):W0.bumpTxt(l,t,k);if(typeof s!=='string'||!s||/undefined|NaN|\\[object|\\bnull\\b/.test(s))ws.push([l,t,s])}return {bad,ws}})()`);
    T('ฐ1 ข้อความทุกคำของโลกปัจจุบันไม่มีคำเสีย คำต้องห้าม หรือรูปแบบที่ระบบเดิมจับไปเล่นเสียงประกอบ ที่อยู่และคำบอกชนของ 400 ช่องสุ่มไม่เสีย', tx.bad.length === 0 && tx.ws.length === 0, tx);
    T('ฐ2 ไม่มีข้อผิดพลาดในคอนโซลของเครื่องหลักตลอดการทดสอบ', G.errs().length === 0, G.errs());
    T('ฐ3 ก่อนฉีดความผิดพลาด ไม่มีข้อผิดพลาดของโลกปัจจุบันสะสมเลย (เล่นจริงทุกส่วน)', err0[0] === 0, err0);
  }
  try { const bi = await G.ev("Object.values((window.__BG&&window.__BG.issues)||{}).filter(x=>/โลกปัจจุบัน|รอบ 206/.test(x.x)).map(x=>[x.x,x.t,x.n,x.last])"); if ((bi && bi.length) || G.errs().length) { console.log('  ตัวตรวจเบื้องหลังเคยฟ้อง:', J(bi)); console.log('  ลำดับเวลา:', J(TL)); console.log('  ตัวตรวจก่อนบันทึก:', J(await G.ev('window.__MW.sys.db.D'))) } } catch (e) {}
  const bad = done('โลกปัจจุบัน รอบ 206'); await H.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(1) });
