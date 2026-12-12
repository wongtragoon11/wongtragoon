// รอบ 209: ชีวิตในเมืองของโลกปัจจุบัน ร้านสะดวกซื้อ การกินดื่ม ค่าของร่างกาย งาน 3 อาชีพ การออกกำลังกาย ปุ่มที่ปิดต้องเงียบ (ทดสอบเท่านั้น)
// ใช้: node r209/t_life.js ไฟล์เกม   ต้องได้ 84 ข้อ (รอบ 219: ข้อ ข5 ปุ่ม C เป็นโทรศัพท์มือถือ งานส่งของรับผ่านแอปไรเดอร์)
// รอบ 218: เมนู M แยกข้างในกับข้างนอกร้าน (ตัวช่วย walkTo เดินผ่านประตูแบบผู้เล่นจริง) ร้านมีสินค้า 366 อย่าง จุดกด Enter 29 จุด งาน 20 อาชีพ แคชเชียร์ได้เงินตามจำนวนลูกค้า คนละ 10 บาท (ข้อ ก5 ก6 ก7 ก8 ข4 ค7 ฉ1 ฉ7 ฉ8 ญ4 ปรับตาม)
// ทดสอบแบบผู้เล่นจริง (กฎแม่บทหมวด 32): กดปุ่มจริง เดินด้วยเมนู M จริง ฟังข้อความที่ตัวอ่านหน้าจอได้ยิน ข้อที่ต้องข้ามเวลา (ค่าของร่างกาย ค่าจ้างรายงวด) แก้เวลาในสถานะแล้วให้ลูปเกมทำงานเอง
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const L219 = require('../r219/lib219'); // รอบ 219: งานส่งของรับผ่านแอปไรเดอร์ในโทรศัพท์ ป้ายในร้านเป็นจุดรับถุง
const J = JSON.stringify;
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r209/t_life.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, {});
  const G = wrap(await H.client('ทดสอบชีวิตเมือง', 'life209a@test.x', {}));
  const Q = c => G.ev(c);
  const setup = async A => { await A.ev("(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null}}catch(e){}return 1})()"); await A.focus() };
  await setup(G); await sleep(1500);
  for (let i = 0; i < 80 && !(await Q('window.__AUDIO.KN.done')); i++)await sleep(250);
  const key = async (A, k, gap) => { await A.page.keyboard.press(k); await sleep(gap == null ? 170 : gap) };
  const st = A => A.st();
  const waitWalk = async (A, ms) => { const end = Date.now() + ms; await sleep(300); while (Date.now() < end) { if (!(await A.ev('walk'))) return true; await sleep(250) } return false };
  const walkM = async (A, name, ms) => {
    await A.play(); await key(A, 'm', 300); const s = await st(A); if (s.mode !== 'menu' || !Array.isArray(s.items)) return { err: 'ไม่มีเมนู M ' + J(s) };
    const i = s.items.findIndex(t => t && t.indexOf(name) >= 0); if (i < 0) return { err: 'ไม่พบ ' + name + ' ในเมนู M', items: s.items };
    const n = s.items.length, down = i, up = (n - i) % n;
    if (down <= up) { for (let k = 0; k < down; k++)await key(A, 'ArrowDown', 50) } else { for (let k = 0; k < up; k++)await key(A, 'ArrowUp', 50) }
    const t0 = await A.mark(); await key(A, 'Enter', 200); const fin = await waitWalk(A, ms || 180000); return { fin, sy: await A.says(t0), items: s.items };
  };
  // รอบ 218: เมนู M แยกข้างในกับข้างนอกร้านสะดวกซื้อ ที่หมายอีกฝั่งของประตูไม่อยู่ในเมนู ผู้เล่นจริงต้องเลือกประตู (ประตูทางเข้าเมื่ออยู่ข้างนอก ประตูทางออกเมื่ออยู่ข้างใน) เดินไปถึงแล้วก้าวผ่านประตูด้วยลูกศร 2 ก้าว จึงเปิดเมนู M ของอีกฝั่ง ตัวช่วยนี้ทำแบบเดียวกัน
  const DOORIN = 'ประตูทางเข้าร้านสะดวกซื้อ', DOOROUT = 'ประตูทางออกจากร้านสะดวกซื้อ';
  const stepF = async (A, dx, dy, n) => { for (let i = 0; i < n; i++) { await A.ev(`(S.f=DX.findIndex((v,i)=>v===${dx}&&DY[i]===${dy}),1)`); await key(A, 'ArrowUp', 260) } };
  const inSt = A => A.ev('window.__MW.inMw===true&&window.__MW.sys.shop.inStore()');
  const walkTo = async (A, name, ms) => {
    if (name === 'ลานหน้าร้านสะดวกซื้อ') name = DOORIN;   // รอบ 218: ที่หมายหน้าร้านชื่อใหม่คือประตูทางเข้า (ยืนบนลานหน้าร้านเหมือนเดิม)
    const t0 = await A.mark(); const out = name === DOORIN && await inSt(A); let r = await walkM(A, out ? DOOROUT : name, ms);
    if (out && !r.err) { await stepF(A, 0, -1, 2); await sleep(500) }
    else if (r.err && /^ไม่พบ/.test(r.err) && await A.ev('window.__MW.inMw===true')) {
      const ins = await inSt(A), d = await walkM(A, ins ? DOOROUT : DOORIN, 180000); if (d.err) return d;
      await stepF(A, 0, ins ? -1 : 1, 2); await sleep(500); r = await walkM(A, name, ms) }
    if (!r.err) r.sy = await A.says(t0); return r;
  };
  const hear = async (A, f, w) => { const t0 = await A.mark(); await f(); await sleep(w == null ? 450 : w); return A.says(t0) };
  const pick = async (A, re) => { const s = await st(A); if (s.mode !== 'menu') return -1; const i = s.items.findIndex(t => re.test(t || '')); if (i < 0) return -1; const n = s.items.length; let c = s.i | 0; while (c !== i) { await key(A, 'ArrowDown', 40); c = (c + 1) % n } return i };
  const ROAM = /^อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/; let roamN = 0;
  const flt = L => (L || []).filter(t => { if (ROAM.test(String(t))) { roamN++; return false } return true });
  const chk = async A => flt(await A.chk()), dgh = async A => flt(await A.dgh());
  const mw = (A, ks) => A.ev(`JSON.stringify(${J(ks)}.map(k=>S.mw?S.mw[k]:null))`).then(JSON.parse);
  const setMw = (A, o) => A.ev(`(()=>{const ST=window.__MW.sys.state.ST,o=${J(o)};let ok=true;Object.keys(o).forEach(k=>{if(k==='bag'){ok=ST.tx(d=>{d.bag=Object.assign({},d.bag,o.bag);Object.keys(d.bag).forEach(q=>{if(d.bag[q]===0)delete d.bag[q]})})&&ok}else ok=ST.set(k,o[k])&&ok});return ok})()`);
  const VP = [311, 305];
  const goMw = async A => { await A.tp(VP[0], VP[1] + 5); await sleep(300); const w = await walkTo(A, 'ประตูมิติสู่โลกปัจจุบัน', 30000); const t0 = await A.mark(); await key(A, 'Enter', 450); const m = await st(A); await key(A, 'Enter', 800); await sleep(600); return { w, m, sy: await A.says(t0) } };
  const tl = s => console.log('-- ' + s); let MISS0 = 0, TF0 = 0, TF1 = 0;

  // ---------- ก. โครงสร้าง ตาราง ตัวตรวจ ----------
  tl('ก');
  {
    const r = await Q(`(()=>{const M=window.__MW;return {v:M.v,sys:Object.keys(M.sys).sort(),need:M.NEED.slice().sort(),err:M.err,fail:Object.keys(M.sys).filter(k=>M.sys[k].fail),rules:M.G.length,bad:M.run('all').map(r=>r.id),nr:['life','shop','job'].map(s=>M.G.filter(r=>r.sys===s).length),tb:M.tellBad}})()`);
    T('ก1 แกนกลางรุ่น 210 มีระบบ 17 ระบบ (ชีวิตประจำวัน ร้านสะดวกซื้อ งานในเมือง ลงทะเบียนแล้ว รอบ 210 เพิ่มผังเมือง จราจร ชาวเมือง) ไม่มีระบบพัง กฎในทะเบียนตัวกันผ่านทุกข้อ ระบบใหม่มีกฎของตัวเอง', r.v >= 210 && J(r.sys) === J(r.need) && r.sys.length >= 17 &&/* รอบ 211: ระบบคอนโดต่อท้าย ไม่ผูกเลขรุ่นและจำนวนตายตัว */ r.fail.length === 0 && r.err === 0 && r.bad.length === 0 && r.rules >= 130 && r.nr.every(n => n >= 5) && r.tb === 0, r);
    T('ก2 ตัวตรวจเบื้องหลัง (CHK) ว่าง', (await chk(G)).length === 0, await chk(G));
    T('ก3 ตัวตรวจตอนเริ่มของทั้งเกมว่าง', (await dgh(G)).length === 0, await dgh(G));
    const w = await Q(`(()=>{const W0=window.__MW.sys.world,T=W0.T,S9=W0.STO,r=W0.reach();const pts=W0.PT.filter(p=>p.npc).map(p=>[p.npc,W0.TN[W0.tileAt(p.x,p.y)]]);let gap=1e9;const N=W0.PT.filter(p=>p.npc);N.forEach((a,i)=>N.forEach((b,j)=>{if(i<j)gap=Math.min(gap,Math.hypot(a.x-b.x,a.y-b.y))}));
      return {no:r.no,pocket:r.pocket,door:[W0.tileL(349,314),W0.tileL(352,314),W0.tileL(348,314),W0.tileL(353,314)],fl:W0.tileL(350,320)===T.FLOOR,cnt:W0.tileL(335,318)===T.COUNTER,sh:W0.tileL(350,322)===T.SHELF,co:W0.tileL(373,320)===T.COOLER,fc:W0.tileL(350,311)===T.PLAZA,pts,gap,npt:W0.PT.length,nt:W0.TN.length,surf:[W0.surf(W0.X0+350,W0.Y0+320),W0.surf(W0.X0+350,W0.Y0+312)],rule:['w_store','w_loop','w_surf'].map(id=>{const g=window.__MW.G.find(x=>x.id===id);return !!g&&g.ok()===true})}})()`);
    T('ก4 แผนที่: ร้านสะดวกซื้อเป็นห้องจริง ประตูอัตโนมัติกว้าง 4 ช่อง ผนังรอบด้าน มีพื้นในร้าน เคาน์เตอร์ ชั้นวาง ตู้แช่ ลานหน้าร้าน ทุกที่หมายเดินถึงได้ ไม่มีช่องถูกตัดขาด จุดที่กด Enter ได้ห่างกันไม่ต่ำกว่า 3.2 ก้าว', w.no.length === 0 && w.pocket === 0 && J(w.door) === J([18, 18, 11, 11]) && w.fl && w.cnt && w.sh && w.co && w.fc && w.gap >= 3.2 && w.npt >= 33 && w.nt === 26/* รอบ 217: ชนิดช่องของข้างในคอนโด 4 ชนิด *//* รอบ 211 เพิ่มประตูล็อบบี้คอนโด */ && J(w.surf) === J(['mwf', 'mwq']) && w.rule.every(Boolean), w);
    T('ก5 จุดของร้าน งาน และการออกกำลังกาย 29 จุด (รอบ 218 เพิ่มตู้และชั้นใหม่ 11 จุด ที่ยืนทำงาน 2 จุด บอร์ดงานหมู่บ้าน ไม้กั้น รถรับซื้อของเก่า แผงขายในสวน และแมวจร) อยู่บนพื้นที่เดินได้ถูกชนิด (จุดในร้านอยู่บนพื้นในร้าน)', J(w.pts.map(p => p[0]).filter(k => k !== 'mwcondo').slice(3)) === J(['mwcash',/* รอบ 211: จุดประตูล็อบบี้คอนโดอยู่บนลานหน้าคอนโด ตรวจในชุด r211 */ 'mwcool', 'mwmeal', 'mwshelf', 'mwhot', 'mwjob', 'mwstaff', 'mwqfr', 'mwqsn', 'mwqic', 'mwqcf', 'mwqhf', 'mwqbk', 'mwqsa', 'mwqsb', 'mwqsc', 'mwqsd', 'mwqhh', 'mwcrb', 'mwcrh', 'mwpark', 'mwlap', 'mwbench', 'mwfit', 'mwcrv', 'mwcrg', 'mwcrt', 'mwcrk', 'mwcat', 'mwcfo', 'mwcfj', 'mwrcr', 'mwrcf', 'mwrcf'/* รอบ 223: เคาน์เตอร์ร้านเช่ารถ ตู้จ่ายน้ำมัน 2 ตู้ (ทางเข้าร้านไม่มีจุดกด Enter) */ /* รอบ 221: ร้านกาแฟรื่นรมย์เพิ่ม 2 จุดท้ายรายการ (เคาน์เตอร์สั่งเครื่องดื่ม ที่ทำงานบาริสต้า) อยู่บนพื้นในร้าน */]) && w.pts.filter(p => p[0] !== 'mwcondo').slice(3, 23).every(p => p[1] === 'พื้นในร้าน') && w.pts.filter(p => p[0] !== 'mwcondo').slice(23).every(p => /^mwcf/.test(p[0]) ? p[1] === 'พื้นในร้าน' : /สนามหญ้า|ทางเดินในสวน|ลานคอนกรีต|ทางเท้า/.test(p[1])), w.pts);
    const sc = await Q(`(()=>{const ST=window.__MW.sys.state.ST;const d={};['hun','thi','ene','fit','fitD','fitG','cafD','cafN','laps','exn','jd','jc','jl','earn'].forEach(k=>{d[k]=ST.SCH[k]?ST.SCH[k].d():null});return {d,nt:!!ST.SCH.nt,self:ST.selfT(),food:Object.keys(ST.MWI).length,card:Object.keys(ST.MWI).some(k=>/card|บัตร/.test(k+ST.MWI[k].n))}})()`);
    T('ก6 สคีมาเซฟ: ช่องใหม่ของชีวิตในเมืองครบ ค่าเริ่มต้นของคนปกติ (อิ่ม 80 น้ำ 80 ความสดชื่น 90 สมรรถภาพ 35) ข้อทดสอบตัวเองของศูนย์กลางสถานะผ่าน ของของร่าง 369 ชนิด (รอบ 215 เพิ่ม 16 ชนิด รอบ 218 เพิ่ม 338 ชนิดจากตารางสินค้ากลาง) ไม่มีบัตร', J(sc.d) === J({ hun: 800, thi: 800, ene: 900, fit: 350, fitD: 0, fitG: 0, cafD: 0, cafN: 0, laps: 0, exn: 0, jd: 0, jc: 0, jl: 0, earn: 0 }) && sc.nt && sc.self.length === 0 && sc.food === 369 && !sc.card, sc);
    const sp = await Q(`(()=>{const M=window.__MW.sys,P=M.shop.PROD;return {p:Object.keys(P).map(k=>[k,P[k].p,P[k].c]),ss:M.shop.selfT(),js:M.job.selfT(),ls:M.life.selfT(),pay:[0,200,201,392,1000].map(m=>M.job.delPay(m)),w:[M.job.CPAY,M.job.PWAGE,M.job.DBASE,M.job.DKM,M.job.PCH],r:M.life.RATE,txt:[].concat(M.life.ALLT(),M.shop.ALLT(),M.job.ALLT()).filter(t=>window.__MW.txtBad(t))}})()`);
    T('ก7 ราคาสินค้าเดิม 12 อย่างและของรอบ 215 อีก 16 อย่าง ตรงกับที่จดไว้ในกฎ (น้ำดื่ม 8 นม 15 ชาเขียว 20 กาแฟ 18 น้ำส้ม 20 ชูกำลัง 15 ข้าวกะเพรา 45 ข้าวผัด 40 ขนมปัง 20 มันฝรั่ง 20 ผลไม้ 20 บะหมี่ถ้วย 14) ข้อทดสอบตัวเองของร้านผ่าน (รอบ 218: สินค้าเดิม 28 อย่างอยู่ต้นตารางเหมือนเดิม รวมกับของใหม่เป็น 366 อย่าง)', sp.p.length === 366 && J(sp.p.slice(0, 28)) === J([['water', 8, 'cool'], ['milk', 15, 'cool'], ['tea', 20, 'cool'], ['coffee', 18, 'cool'], ['ojuice', 20, 'cool'], ['energy', 15, 'cool'], ['rice', 45, 'meal'], ['friedrice', 40, 'meal'], ['bread', 20, 'shelf'], ['chips', 20, 'shelf'], ['fruit', 20, 'shelf'], ['noodle', 14, 'shelf'], ['pepsic', 15, 'cool'], ['pepsib', 17, 'cool'], ['pepsil', 30, 'cool'], ['salt', 18, 'cool'], ['cocow', 25, 'cool'], ['yogd', 10, 'cool'], ['kmk', 45, 'meal'], ['omelet', 40, 'meal'], ['spag', 45, 'meal'], ['salapao', 20, 'shelf'], ['sandw', 30, 'shelf'], ['banana', 15, 'shelf'], ['choco', 20, 'shelf'], ['cracker', 20, 'shelf'], ['nuts', 20, 'shelf'], ['egg', 20, 'shelf']]) && sp.ss.length === 0, sp);
    T('ก8 ค่าจ้างตรงกับที่จดไว้ในกฎ (รอบ 218 แคชเชียร์ได้ลูกค้าคนละ 10 บาท เก็บขยะชั่วโมงละ 50 ส่งของงานละ 15 บวกกิโลเมตรละ 5 ปัดขึ้น) ค่าจ้างรายงวดของงานเก็บขยะตรงกับรายชั่วโมง ข้อทดสอบตัวเองของงานและชีวิตประจำวันผ่าน', J(sp.w) === J([10, 50, 15, 5, [6, 5]]) && J(sp.pay) === J([15, 16, 17, 17, 20]) && sp.js.length === 0 && sp.ls.length === 0, sp);
    T('ก9 อัตราของค่าร่างกายต่อชั่วโมงจริงตรงกับที่จดไว้ (ตื่น: อิ่มลด 8 น้ำลด 6 ความสดชื่นลด 5.5 / ไม่อยู่: ความสดชื่นเพิ่ม 12.5 อิ่มลด 4 น้ำลด 3) ข้อความของ 3 ระบบใหม่ไม่มีค่าเสีย คำต้องห้าม และไม่ขึ้นต้นตรงรูปแบบที่เล่นเสียงประกอบของโลกผู้ฝึกตน', J(sp.r.awake) === J({ hun: -80, thi: -60, ene: -55 }) && J(sp.r.away) === J({ hun: -40, thi: -30, ene: 125 }) && sp.txt.length === 0, [sp.r, sp.txt]);
    await Q("(()=>{const A=window.__MW.sys.audio;window.__AUDIO.knWant(A.FILES9.filter(n=>A.FXU[n.replace(/^r_|_\\d+$/g,'')]!=='home'),1);return 1})()");
    let au = null; for (let i = 0; i < 60; i++) { au = await Q(`(()=>{const U=window.__AUDIO,A=window.__MW.sys.audio;const F9=A.F9R();/* รอบ 211 212: นับเฉพาะชุดชีวิตในเมืองของรอบ 209 (ไม่นับไฟล์คอนโดและเสียงกินชุดใหม่) */const L=F9.map(n=>{const b=U.KN.buf[n];if(!b)return [n,0,0];const d=b.getChannelData(0);let pk=0;for(let i=0;i<d.length;i+=3){const v=Math.abs(d[i]);if(v>pk)pk=v}return [n,Math.round(b.duration*100)/100,Math.round(pk*100)/100]});return {L,by:F9.filter(n=>!/FilmCow.*รอบ 209$/.test(String(U.KNBY[n]||''))),lab:F9.filter(n=>!(window.__KNUSE||[]).some(a=>a&&a[0]===n)),pla:Object.keys(A.PLA9).filter(c=>!U.ACTREG.includes(c)||!U.PLA[c]||!U.PLR[c]),own:A.own(),u9:A.used9(),tot:Object.keys(U.KN.url).length,act:typeof window.__AUDIO.diag==='function'?window.__AUDIO.diag().problems:['ไม่มี diag']}})()`); if (au.L.every(x => x[1] > 0)) break; await sleep(250) }
    T('ก10 เสียงใหม่ 40 ไฟล์ถอดรหัสได้ทุกไฟล์ ยาว 0.2 ถึง 11 วินาที ยอดเสียงต่ำกว่า 0.95 (ไม่แตก) มีที่มา FilmCow และป้ายรอบ 209 มีป้ายหน้าที่ในคลังเสียง', au.L.length === 40 && au.L.every(x => x[1] >= 0.2 && x[1] <= 11 && x[2] > 0.05 && x[2] < 0.95) && au.by.length === 0 && au.lab.length === 0, [au.L.filter(x => !(x[1] >= 0.2 && x[1] <= 11 && x[2] > 0.05 && x[2] < 0.95)), au.by, au.lab]);
    T('ก11 รหัสเสียงให้คนรอบตัว 11 รหัสลงทะเบียนครบ ไฟล์ใหม่ไม่ถูกตารางอื่นใช้ ทุกชุดมีที่ใช้ ตัวตรวจระบบเสียงของเกมไม่ฟ้อง จำนวนไฟล์เสียงรวม 1029 บวกชุดเสียงแยก', au.pla.length === 0 && au.own.length === 0 && au.u9.length === 0 && au.act.length === 0 && au.tot >= 1029, [au.pla, au.own, au.u9, au.act, au.tot]);
    const nw = await Q(`(()=>{const n=NEWS.find(x=>x&&x.gd==='r209'),o=NEWS.find(x=>x&&x.gd==='r208'),mx=Math.max(...NEWS.map(x=>x.id)),A9=window.__MW.sys.act,g=(window.__GDX||[]).find(x=>x&&x[0]===A9.TT9);return {id:n?n.id:0,mx,o:o?o.id:0,b:n?n.b.length:0,g:typeof (window.__GOPEN&&window.__GOPEN.r209),gl:g?g[1].length:0,g7:A9.G7.filter(t=>/กดแล้วเงียบ/.test(t)).length,old:A9.G7.filter(t=>/กดแล้วเกมบอกว่าใช้ในโลกนี้ไม่ได้/.test(t)).length}})()`);
    T('ก12 ข่าว F5 ของรอบ 209 ยังอยู่ (รอบ 210 มีข่าวใหม่กว่าแล้ว) อยู่หลังข่าวรอบ 208 ทันที มี 7 บรรทัด มีคู่มือ U ชีวิตในเมือง 15 บรรทัด คู่มือร่างคนธรรมดาบอกว่าปุ่มที่ปิดกดแล้วเงียบ', nw.id > 0 && nw.id < nw.mx && nw.o === nw.id - 1 && nw.b === 7 && nw.g === 'function' && nw.gl === 15 && nw.g7 === 1 && nw.old === 0, nw);
    const dk = await Q(`(()=>{const v=HOOK.vc(),M=v.MP,o0=M.off;const a=dayKey();M.off=o0+3*86400000;const b=dayKey(),y=HOOK.ydKey();M.off=o0;const c=dayKey();const d=new Date(Date.now()+o0+3*86400000),d2=new Date(Date.now()+o0+2*86400000),f=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');return {a,b,c,y,eb:f(d),ey:f(d2),src:dayKey.toString().includes('srvNow')}})()`);
    T('ก13 วันที่ของเช็กอินรายวันและวงล้อใช้เวลาของเซิร์ฟเวอร์: เวลาเซิร์ฟเวอร์ต่างจากเครื่อง 3 วัน วันที่ที่เกมใช้ตามเซิร์ฟเวอร์ (เมื่อวานของเซิร์ฟเวอร์ก็ตรง) คืนค่าแล้วกลับเป็นวันเดิม', dk.src && dk.a === dk.c && dk.b === dk.eb && dk.y === dk.ey && dk.a !== dk.b, dk);
  }

  // ---------- ข. มาถึงครั้งแรก ร่างกาย ปุ่ม ----------
  tl('ข');
  {
    const g = await goMw(G); await sleep(2200); MISS0 = await Q('window.__AUDIO.FOOT.miss');
    const z = await st(G), m0 = await mw(G, ['cash', 'hun', 'thi', 'ene', 'fit', 'jd', 'earn']);
    T('ข1 ข้ามประตูมิติครั้งแรก ข้อความต้อนรับบอกร้านสะดวกซื้อและปุ่ม G V H ร่างใหม่มีเงินสด 1,000 บาท และค่าของร่างกายเริ่มต้น', z.z === 'mw1' && g.sy.some(t => /ร้านสะดวกซื้อรื่นรมย์อยู่ถัดไปทางตะวันออก/.test(t) && /กด G ดูงาน กด V กินและดื่ม กด H ฟังร่างกาย/.test(t)) && m0[0] === 15000 && m0[1] <= 800 && m0[1] >= 798 && m0[3] >= 898 && m0[4] === 350 && m0[5] === 0 && m0[6] === 0, [z.z, g.sy, m0]);
    let y = await hear(G, () => key(G, 'h', 300));
    T('ข2 กด H ได้ยินความอิ่ม น้ำในร่างกาย ความสดชื่น และสมรรถภาพ 35 จาก 100 ระดับปานกลาง', y.length === 1 && /^ร่างคนธรรมดาในโลกปัจจุบัน ความอิ่ม 80 เปอร์เซ็นต์ น้ำในร่างกาย 80 เปอร์เซ็นต์ ความสดชื่น 90 เปอร์เซ็นต์ สมรรถภาพร่างกาย 35 จาก 100 ระดับปานกลาง ไม่มีพลังชีวิต/.test(y[0]), y);
    y = await hear(G, () => key(G, 'v', 300)); let s = await st(G);
    T('ข3 กด V ตอนกระเป๋าไม่มีของกิน เกมบอกว่าไม่มีและบอกทางไปร้านสะดวกซื้อ ไม่เปิดเมนูว่าง ไม่มีเสียงกินโอสถของโลกผู้ฝึกตน', s.mode === 'play' && y.length === 1 && /^ในกระเป๋าไม่มีของกินหรือเครื่องดื่ม ซื้อได้ที่ร้านสะดวกซื้อรื่นรมย์/.test(y[0]), [s.mode, y]);
    await key(G, 'g', 300); s = await st(G); const gI = s.items; await key(G, 'Escape', 200);
    await key(G, 's', 300); const s2 = await st(G); y = await hear(G, () => key(G, 's', 300)); const s3 = await st(G);
    T('ข4 กด G เปิดเมนู งานในเมือง บอกงาน 20 อย่าง (รอบ 218) มีรายการดูอาชีพอื่น 17 อาชีพ งานเดิม 3 อย่าง และที่มาของค่าจ้าง กด S เปิดเมนู ทักษะชีวิตและสมรรถภาพ 7 บรรทัด กด S ซ้ำปิดเมนู', s.mode === 'menu' && s.t === 'งานในเมือง' && gI.length === 6 && /งานในย่านรื่นรมย์มี 20 อย่าง/.test(gI[0]) && /^ดูอาชีพอื่นในย่านรื่นรมย์อีก 17 อาชีพ/.test(gI[1]) && /งานส่งของ/.test(gI[2]) && /งานแคชเชียร์/.test(gI[3]) && /งานเก็บขยะ/.test(gI[4]) && /ค่าแรงขั้นต่ำกรุงเทพมหานคร วันละ 400 บาท/.test(gI[5]) && s2.mode === 'menu' && s2.t === 'ทักษะชีวิตและสมรรถภาพ' && s2.items.length === 7 && s3.mode === 'play' && J(y) === J(['ปิดเมนู']), [s.t, gI, s2.t, s3.mode, y]);
    const quiet = []; for (const k of ['z', 'b', 'x', 'Digit1', 'Space', 'Shift+KeyB']) { await G.play(); const yy = await hear(G, () => key(G, k, 150), 250); const s1 = await st(G); if (yy.length || s1.mode !== 'play') quiet.push([k, yy, s1.mode]) }
    const pk219 = 'Shift+Key' + String(await Q("Object.keys(KEYS).find(k=>KEYS[k]==='prstat')||''")).slice(2).toUpperCase(); /* รอบ 219: คำสั่งที่ปิดและเป็นคำสั่งเปิดเมนูของโลกผู้ฝึกตน เหลือคำสั่งดูขบวนผู้ยิ่งใหญ่ (prstat ปุ่มถูกแจกตอนเริ่มเกม) ปุ่ม C เป็นโทรศัพท์มือถือแล้ว */ await G.play(); await key(G, 'i', 300); y = await hear(G, () => key(G, pk219, 300)); s = await st(G);
    await G.play(); await key(G, 'i', 300); const yc5 = await hear(G, () => key(G, 'c', 300)); const sc5 = await st(G); await key(G, 'Escape', 250); const sc6 = await st(G);
    T('ข5 ปุ่มของโลกผู้ฝึกตนที่ปิด 6 ปุ่ม (รอบ 210 เอาปุ่ม T ออก เพราะในโลกปัจจุบันเป็นคำสั่งฟังรถและทางข้ามแล้ว รอบ 219 เอาปุ่ม C ออก เพราะในโลกปัจจุบันเป็นโทรศัพท์มือถือแล้ว) กดแล้วเงียบ ไม่มีเสียงพูด ไม่เปิดเมนู (ผู้บงการสั่ง) เปิดกระเป๋าค้างไว้แล้วกดปุ่มดูขบวนผู้ยิ่งใหญ่ (ปุ่มที่ปิด) เมนูปิด เกมบอกแค่ว่า ปิดเมนู เปิดกระเป๋าค้างไว้แล้วกด C ได้เมนูโทรศัพท์มือถือทันที กด Escape ปิดได้', quiet.length === 0 && pk219.length === 10 && s.mode === 'play' && J(y) === J(['ปิดเมนู']) && sc5.mode === 'menu' && yc5.length === 1 && /^โทรศัพท์มือถือ 11 รายการ/.test(yc5[0]) && sc6.mode === 'play', [quiet, pk219, s.mode, y, sc5.mode, sc5.t, yc5, sc6.mode]);
    const lab = await Q(`JSON.stringify([MAIN.filter(m=>['KeyV','KeyG','KeyS'].includes(m[1])).map(m=>m[0]),['KeyV','KeyG','KeyS'].map(c=>{const b=$('pad').querySelector('[data-code="'+c+'"]');return b?b.getAttribute('aria-label'):null}),window.__MW.sys.body.labOk()])`).then(JSON.parse);
    T('ข6 ในโลกปัจจุบัน ป้ายปุ่ม V G S ในเมนูโทรศัพท์และแผงปุ่มสัมผัสเป็นชื่อคำสั่งของชีวิตในเมือง มีป้ายสำหรับตัวอ่านหน้าจอ', lab[0].length === 3 && lab[0].every(t => /^(กินและดื่ม \(V\)|งานในเมือง \(G\)|ทักษะชีวิตและสมรรถภาพ \(S\))$/.test(t)) && J(lab[1].slice().sort()) === J(['ปุ่ม กินและดื่ม', 'ปุ่ม งานในเมือง', 'ปุ่ม ทักษะชีวิต'].sort()) && lab[2] === true, lab);
    await G.play(); await key(G, 'u', 350); const su = await st(G); await key(G, 'Enter', 400); s = await st(G); const gi = (s.items || []).findIndex(t => /ชีวิตในเมือง โลกปัจจุบัน รอบ 209/.test(t || '')); await pick(G, /ชีวิตในเมือง โลกปัจจุบัน รอบ 209/); await key(G, 'Enter', 400); const sg9 = await st(G);
    T('ข7 กด U คู่มือเกม เข้าคู่มือละเอียดทีละเรื่อง เล่ม ชีวิตในเมือง โลกปัจจุบัน รอบ 209 อยู่ลำดับที่ 2 ถัดจากเล่มโลกปัจจุบันรอบ 206 (รอบ 210: เล่มรอบ 210 แทรกลำดับที่ 2 เล่มรอบ 209 จึงเป็นลำดับที่ 3) เปิดแล้วมี 15 บรรทัด', su.mode === 'menu' && /^คู่มือละเอียดทีละเรื่อง/.test(su.items[0] || '') && (gi === 1 || (gi === 2 && s.items[1] === 'กรุงเทพมหานคร โลกปัจจุบัน รอบ 210')) && /^โลกปัจจุบัน ประตูมิติ และนาฬิกา รอบ 206$/.test(s.items[0] || '') && sg9.mode === 'menu' && sg9.t === 'ชีวิตในเมือง โลกปัจจุบัน รอบ 209' && sg9.items.length === 15, [su.items && su.items.slice(0, 2), s.items && s.items.slice(0, 4), gi, sg9.t, sg9.items && sg9.items.length]);
    await G.play();
  }

  // ---------- ค. ร้านสะดวกซื้อ ----------
  tl('ค');
  let w;
  {
    w = await walkTo(G, 'ลานหน้าร้านสะดวกซื้อ', 120000); let y = await hear(G, () => key(G, 'r', 300));
    T('ค1 เมนู M มีประตูทางเข้าร้านสะดวกซื้อ (รอบ 218 แทนจุดลานหน้าร้าน) เดินอัตโนมัติจากลานประตูมิติไปถึง กด R ได้ยินว่าอยู่ที่ลานหน้าร้าน ยืนบนลานปูกระเบื้อง', w.fin === true && y.some(t => /อยู่ที่ลานหน้าร้านสะดวกซื้อรื่นรมย์ ริมถนนเลียบเมืองฝั่งใต้/.test(t) && /ยืนบน ลานปูกระเบื้อง/.test(t)), [w.err, y]);
    const f0 = await Q('window.__MW.sys.audio.F9.n');
    w = await walkTo(G, 'ตู้แช่เครื่องดื่ม', 60000); await sleep(900); y = await hear(G, () => key(G, 'r', 300));
    const a1 = await Q('JSON.stringify([window.__MW.sys.audio.F9.n,window.__MW.sys.audio.F9.amb,window.__MW.sys.shop.inStore(),window.__MW.sys.shop.SS.ent,ambOn])').then(JSON.parse);
    T('ค2 เดินเข้าร้านทางประตูอัตโนมัติ ได้ยินว่าประตูเลื่อนเปิด เสียงกระดิ่ง พนักงานทักทาย และคำแนะนำผังร้านครั้งแรก เกมบอกชื่อพื้นใหม่ เสียงประตูและกระดิ่งถูกเล่น ลูปเครื่องปรับอากาศเปิด กด R ได้ยินว่าอยู่หน้าตู้แช่ ยืนบนพื้นกระเบื้องในร้าน', w.fin === true && w.sy.filter(t => /^ประตูกระจกอัตโนมัติเลื่อนเปิด เสียงกระดิ่งดัง เจ้าเข้ามาในร้านสะดวกซื้อรื่นรมย์/.test(t) && /สวัสดีค่ะ ยินดีต้อนรับค่ะ ตู้แช่เครื่องดื่มและตู้แช่ข้าวกล่องอยู่ติดผนังด้านตะวันออก/.test(t)).length === 1 && w.sy.some(t => t === 'เหยียบพื้นกระเบื้องในร้านสะดวกซื้อ') && a1[0] >= f0 + 2 && (a1[1] === 1 || !a1[4]) && a1[2] === true && a1[3] === 1 && y.some(t => /อยู่ที่ร้านสะดวกซื้อรื่นรมย์ ด้านใน ทางเดินหน้าตู้แช่/.test(t) && /ยืนบน พื้นกระเบื้องในร้านสะดวกซื้อ/.test(t)), [w.sy, a1, y]);
    await key(G, 'Enter', 400); let s = await st(G);
    const y1 = await hear(G, () => key(G, 'Enter', 300)), y2 = await hear(G, () => key(G, 'Enter', 300)); await key(G, 'ArrowDown', 80); const y3 = await hear(G, () => key(G, 'Enter', 300)); const s2 = await st(G); const bk = await Q('JSON.stringify(window.__MW.sys.shop.B)').then(JSON.parse);
    T('ค3 กด Enter ที่ตู้แช่ เมนูบอกเครื่องดื่ม 6 อย่างพร้อมราคา หยิบน้ำดื่ม 2 ขวดและนม 1 กล่อง เกมบอกราคาและยอดในตะกร้าทุกครั้ง เมนูยังเปิดและบอกจำนวนในตะกร้า ยังไม่เสียเงิน', s.mode === 'menu' && s.t === 'ตู้แช่เครื่องดื่ม' && s.items.length >= 8 && /^น้ำดื่ม 600 มิลลิลิตร ราคา 8 บาท$/.test(s.items[0]) && /รวม 8 บาท$/.test(y1[0] || '') && /ในตะกร้ามี 2 ชิ้น รวม 16 บาท$/.test(y2[0] || '') && /^หยิบนมจืด 225 มิลลิลิตรใส่ตะกร้า ราคา 15 บาท ในตะกร้ามี 3 ชิ้น รวม 31 บาท$/.test(y3[0] || '') && s2.mode === 'menu' && /ในตะกร้า 2 ขวด$/.test(s2.items[0]) && /ในตะกร้า 1 กล่อง$/.test(s2.items[1]) && bk.sum === 31 && bk.n === 3 && (await mw(G, ['cash']))[0] === 15000, [s.items, y1, y2, y3, s2.items, bk]);
    await G.play();
    y = await hear(G, async () => { await Q("(()=>{const W0=window.__MW.sys.world;posAllow();S.x=W0.X0+355;S.y=W0.Y0+324;posNote();S.f=0;walk=false;return 1})()"); await key(G, 'ArrowUp', 350) }); const p1 = await st(G);
    T('ค4 เดินชนชั้นวางสินค้า เกมบอกว่าชนอะไรและให้เดินอ้อม ตัวไม่ทะลุชั้นวาง', y.some(t => /^ชนชั้นวางสินค้า เดินอ้อมไปตามช่องทางเดินระหว่างชั้น/.test(t)) && p1.y === 40324, [y, p1.x, p1.y]);
    w = await walkTo(G, 'ตู้แช่ข้าวกล่อง', 60000); await key(G, 'Enter', 400); const yr = await hear(G, () => key(G, 'Enter', 300)); await G.play();
    w = await walkTo(G, 'ชั้นขนมปัง', 60000); await key(G, 'Enter', 400); await pick(G, /^บะหมี่กึ่งสำเร็จรูปแบบถ้วย/); const yn = await hear(G, () => key(G, 'Enter', 300)); await G.play();
    T('ค5 เดินไปตู้แช่ข้าวกล่องและชั้นขนมด้วยเมนู M หยิบข้าวกะเพรา 45 บาท และบะหมี่ถ้วย 14 บาท ยอดในตะกร้า 90 บาท', /^หยิบข้าวกะเพราไก่ไข่ดาว กล่องแช่เย็นใส่ตะกร้า ราคา 45 บาท ในตะกร้ามี 4 ชิ้น รวม 76 บาท$/.test(yr[0] || '') && /^หยิบบะหมี่กึ่งสำเร็จรูปแบบถ้วยใส่ตะกร้า ราคา 14 บาท ในตะกร้ามี 5 ชิ้น รวม 90 บาท$/.test(yn[0] || ''), [yr, yn]);
    w = await walkTo(G, 'เคาน์เตอร์คิดเงิน', 60000);
    await setMw(G, { cash: 50 }); await key(G, 'Enter', 400); s = await st(G); y = await hear(G, () => key(G, 'Enter', 400)); const b2 = await Q('window.__MW.sys.shop.B.n');
    T('ค6 เงินสดไม่พอ (มี 50 บาท ของ 90 บาท) เกมบอกว่าขาดอีก 40 บาท ของยังอยู่ในตะกร้า เงินไม่ถูกหัก', s.t === 'เคาน์เตอร์คิดเงิน' && /^จ่ายเงิน 90 บาท ของ 5 ชิ้น เจ้ามีเงินสด 50 บาท$/.test(s.items[0]) && y.some(t => /^เงินสดไม่พอ ของในตะกร้าราคา 90 บาท เจ้ามีเงินสด 50 บาท ขาดอีก 40 บาท/.test(t)) && b2 === 5 && (await mw(G, ['cash']))[0] === 50, [s.items, y, b2]);
    await setMw(G, { cash: 1000 }); const f1 = await Q('window.__MW.sys.audio.F9.n'); await G.play(); await key(G, 'Enter', 400); y = await hear(G, () => key(G, 'Enter', 500)); await sleep(3800);
    const m1 = await mw(G, ['cash', 'bag']), f2 = await Q('window.__MW.sys.audio.F9.n'), b3 = await Q('JSON.stringify([window.__MW.sys.shop.B.n,window.__MW.sys.shop.SS.buy,window.__MW.sys.shop.SS.spent])');
    T('ค7 จ่ายเงินสดที่เคาน์เตอร์ พนักงานสแกน 5 ชิ้น อุ่นข้าวกล่องให้ เงินสดเหลือ 910 บาท ของเข้ากระเป๋าของร่างครบ ตะกร้าว่าง มีเสียงวางของ เสียงสแกน เสียงเตาอุ่น เสียงใบเสร็จ และเสียงถุง', y.some(t => /^พนักงานสแกนสินค้า 5 ชิ้น รวม 90 บาท อุ่นอาหารให้จนร้อน เจ้าจ่ายเงินสด รับของใส่ถุง พนักงานกล่าวว่า ขอบคุณค่ะ เงินสดคงเหลือ 910 บาท/.test(t)) && m1[0] === 910 && J(m1[1]) === J({ phone: 1, wallet: 1, water: 2, milk: 1, rice: 1, noodle: 1 }) && b3 === '[0,1,90]' && f2 >= f1 + 13, [y, m1, b3, f1, f2]);
    await key(G, 'i', 300); s = await st(G); await G.play();
    T('ค8 กด I กระเป๋าของร่างมีเงินสดและของที่ซื้อ ชื่อและลักษณนามถูกต้อง', s.mode === 'menu' && J(s.items) === J(['เงินสด 910 บาท', 'โทรศัพท์มือถือ 1 เครื่อง', 'กระเป๋าสตางค์ 1 ใบ', 'น้ำดื่ม 600 มิลลิลิตร 2 ขวด', 'นมจืด 225 มิลลิลิตร 1 กล่อง', 'ข้าวกะเพราไก่ไข่ดาว อุ่นแล้ว 1 กล่อง', 'บะหมี่ถ้วย ยังไม่ได้เติมน้ำร้อน 1 ถ้วย']), s.items);
    // ตะกร้าเต็ม และของที่ถือได้
    const lim = await Q(`(()=>{const SH=window.__MW.sys.shop;const r=[];for(let i=0;i<15;i++)r.push(SH.pickOne(i<8?'tea':'bread'));const full=SH.pickOne('fruit');const n=SH.B.n;SH.clear();return {r:r.every(Boolean),full,n}})()`);
    await setMw(G, { bag: { water: 19 } }); const cap = await Q(`(()=>{const SH=window.__MW.sys.shop;const a=SH.pickOne('water'),b=SH.pickOne('water');SH.clear();return [a,b]})()`); await setMw(G, { bag: { water: 2 } });
    T('ค9 ตะกร้าใส่ได้ 15 ชิ้น ชิ้นที่ 16 หยิบไม่ได้ และหยิบเกินจำนวนที่ร่างถือได้ไม่ได้ (น้ำดื่มถือได้ 20 ขวด)', lim.r && lim.full === false && lim.n === 15 && J(cap) === J([true, false]), [lim, cap]);
    w = await walkTo(G, 'มุมน้ำร้อน', 60000); await key(G, 'Enter', 400); s = await st(G); y = await hear(G, () => key(G, 'Enter', 500)); const m2 = await mw(G, ['bag']);
    await key(G, 'v', 300); await pick(G, /^บะหมี่ถ้วย เติมน้ำร้อนแล้ว/); const ye = await hear(G, () => key(G, 'Enter', 300)); await Q('(window.__MW.sys.life.L.noodT=0,1)'); const ye2 = await hear(G, () => key(G, 'Enter', 400)); const m3 = await mw(G, ['bag', 'hun', 'thi']); await G.play();
    T('ค10 มุมน้ำร้อน: เติมน้ำร้อนใส่บะหมี่ถ้วย ของในกระเป๋าเปลี่ยนเป็นบะหมี่ที่เติมน้ำร้อนแล้ว กินก่อนครบ 3 นาทีไม่ได้ เกมบอกเวลาที่เหลือ ครบเวลาแล้วกินได้ อิ่มขึ้น 25 ดับกระหาย 10 (ความอิ่มไม่เกินเพดาน 100)', /^เติมน้ำร้อนใส่บะหมี่ถ้วย เจ้ามี 1 ถ้วย/.test(s.items[0]) && y.some(t => /^เจ้าฉีกฝาบะหมี่ถ้วย เติมน้ำร้อนจนถึงขีด/.test(t)) && m2[0].noodleh === 1 && m2[0].noodle === undefined && /^เส้นยังไม่นุ่ม รออีกประมาณ 1[78]\d วินาที$/.test(ye[0] || '') && /^เจ้ากินบะหมี่ถ้วย เติมน้ำร้อนแล้ว อิ่มขึ้น 25 ดับกระหาย 10/.test(ye2[0] || '') && m3[0].noodleh === undefined && m3[1] >= 995 && m3[1] <= 1000 && m3[2] >= 890 && m3[2] <= 900, [s.items, y, m2, ye, ye2, m3]);
    // ออกจากร้านโดยไม่จ่าย
    w = await walkTo(G, 'ตู้แช่เครื่องดื่ม', 60000); await key(G, 'Enter', 400); await key(G, 'Enter', 300); await G.play(); const b4 = await Q('window.__MW.sys.shop.B.n');
    w = await walkTo(G, 'ลานหน้าร้านสะดวกซื้อ', 60000); await sleep(600); const m4 = await mw(G, ['cash', 'bag']), b5 = await Q('JSON.stringify([window.__MW.sys.shop.B.n,window.__MW.sys.shop.inStore(),window.__MW.sys.audio.F9.amb])');
    T('ค11 เดินออกจากร้านทั้งที่ยังไม่จ่าย ของในตะกร้ากลับคืนร้าน เกมบอก เงินและของในกระเป๋าไม่เปลี่ยน ลูปเครื่องปรับอากาศปิด', b4 === 1 && w.sy.some(t => /^ประตูกระจกอัตโนมัติเลื่อนเปิด เจ้าออกมาที่ลานหน้าร้าน ของในตะกร้า 1 ชิ้นที่ยังไม่ได้จ่ายเงิน เจ้าวางคืนไว้ที่เคาน์เตอร์แล้ว$/.test(t)) && m4[0] === 910 && m4[1].water === 2 && b5 === '[0,false,0]', [b4, w.sy, m4, b5]);
  }

  // ---------- ง. กินและดื่ม ----------
  tl('ง');
  {
    await setMw(G, { hun: 400, thi: 500, ene: 600 }); await sleep(1200);
    await key(G, 'v', 350); let s = await st(G); const i0 = await pick(G, /^น้ำดื่ม 600 มิลลิลิตร 2 ขวด/); const f0 = await Q('window.__MW.sys.audio.F9.n');
    let y = await hear(G, () => key(G, 'Enter', 400)); const s2 = await st(G), m1 = await mw(G, ['thi', 'bag']), f1 = await Q('window.__MW.sys.audio.F9.n');
    T('ง1 กด V เมนูของกินและเครื่องดื่ม บรรทัดแรกบอกค่าของร่างกาย เปิดน้ำขวดใหม่ ดื่ม 1 ใน 3 ครั้งของขวด (รอบ 215 ขวดดื่มได้หลายครั้ง) น้ำในร่างกายเพิ่ม 10 คะแนน ขวดใหม่ในกระเป๋าลด 1 เมนูยังเปิดและบอกจำนวนที่เหลือ มีเสียงดื่ม', s.mode === 'menu' && s.t === 'ของกินและเครื่องดื่ม' && /^ความอิ่ม 40 เปอร์เซ็นต์ น้ำในร่างกาย 50 เปอร์เซ็นต์ ความสดชื่น 60 เปอร์เซ็นต์$/.test(s.items[0]) && i0 > 0 && /^บิดเปิดฝาขวดใหม่ ดื่มไป 1 ใน 3 ครั้งของขวด ปิดฝาเก็บไว้ ดื่มได้อีก 2 ครั้ง เจ้าดื่มน้ำดื่ม 600 มิลลิลิตร ดับกระหาย 10 ตอนนี้ ความอิ่ม 40 เปอร์เซ็นต์ น้ำในร่างกาย 60 เปอร์เซ็นต์/.test(y[0] || '') && m1[0] >= 597 && m1[0] <= 600 && m1[1].water === 1 && s2.mode === 'menu' && s2.items.some(t => /^น้ำดื่ม 600 มิลลิลิตร 1 ขวด/.test(t)) && f1 >= f0 + 1,/* รอบ 212: ดื่ม 2 อึก */ [s.items, y, m1, s2.items, f0, f1]);
    await pick(G, /^ข้าวกะเพราไก่ไข่ดาว อุ่นแล้ว/); y = await hear(G, () => key(G, 'Enter', 400)); const m2 = await mw(G, ['hun', 'bag']);
    T('ง2 กินข้าวกะเพรา ความอิ่มเพิ่ม 45 คะแนน (40 เป็น 85) ของหมดจากกระเป๋า', /^เจ้ากินข้าวกะเพราไก่ไข่ดาว อุ่นแล้ว อิ่มขึ้น 45 ตอนนี้ ความอิ่ม 85 เปอร์เซ็นต์/.test(y[0] || '') && m2[0] >= 846 && m2[0] <= 850 && m2[1].rice === undefined, [y, m2]);
    await G.play(); await setMw(G, { hun: 960, thi: 990, bag: { bread: 1 } }); await key(G, 'v', 350); await pick(G, /^ขนมปังไส้สังขยา/); y = await hear(G, () => key(G, 'Enter', 350)); await pick(G, /^น้ำดื่ม/); const y2 = await hear(G, () => key(G, 'Enter', 350)); const m3 = await mw(G, ['bag']); await G.play();
    T('ง3 อิ่มมากแล้วกินไม่ลง น้ำเต็มแล้วดื่มไม่ลง ของไม่หาย', /^อิ่มมากแล้ว ตอนนี้กินไม่ลง/.test(y[0] || '') && /^ร่างกายมีน้ำเต็มที่แล้ว ตอนนี้ดื่มไม่ลง/.test(y2[0] || '') && m3[0].bread === 1 && m3[0].water === 1, [y, y2, m3]);
    await setMw(G, { hun: 500, thi: 500, ene: 300, cafD: 0, cafN: 0, bag: { energy: 3, chips: 1 } });
    const ca = await Q(`(()=>{const L=window.__MW.sys.life;const a=L.eat('energy'),b=L.eat('energy'),e1=S.mw.ene,c=L.eat('energy');const t0=S.mw.thi,d=L.eat('chips');return {a,b,c,e1,e2:S.mw.ene,caf:S.mw.cafN,left:S.mw.bag.energy,d,dt:S.mw.thi-t0,dn:L.eat('noodle')}})()`); await sleep(300); const yc = await G.says(Date.now() - 2500);
    T('ง4 เครื่องดื่มชูกำลังดื่มได้วันละ 2 ขวดตามฉลาก ขวดที่ 3 เกมไม่ให้ดื่มและของไม่หาย ความสดชื่นเพิ่มขวดละ 15 มันฝรั่งทอดทำให้คอแห้งลง 2 คะแนน', ca.a && ca.b && ca.c === false && ca.e1 >= 598 && ca.e1 <= 600 && ca.e2 === ca.e1 && ca.caf === 2 && ca.left === 1 && ca.d === true && ca.dt === -20 && ca.dn === false, ca);
    const al = await Q("JSON.stringify(window.__SAYS.slice(-8).map(x=>x[1]).filter(t=>/ฉลากข้างขวด/.test(t)))");
    T('ง5 เกมบอกเหตุผลที่ดื่มขวดที่ 3 ไม่ได้ (ฉลากเตือนห้ามดื่มเกินวันละ 2 ขวด)', /ฉลากข้างขวดเตือนว่าห้ามดื่มเกินวันละ 2 ขวด วันนี้เจ้าดื่มครบแล้ว/.test(al), al);
    await setMw(G, { hun: 500, thi: 500, op: {}, bag: { energy: 0, bread: 0, chips: 0, water: 0, milk: 1 } });/* รอบ 215: เก็บขวดน้ำที่เปิดค้างออกด้วย */ await G.play(); await key(G, 'v', 350); const sl = await st(G); await pick(G, /^นมจืด 225 มิลลิลิตร 1 กล่อง/); const yl2 = await hear(G, () => key(G, 'Enter', 400)); const sl2 = await st(G); const yl3 = await hear(G, () => key(G, 'v', 300));
    T('ง6 กินหรือดื่มของชิ้นสุดท้ายในกระเป๋า เมนูปิดเอง เกมบอกในประโยคเดียวกันว่าของหมดแล้วและปิดเมนู (คนที่ใช้ตัวอ่านหน้าจอรู้ว่าเมนูปิด) กด V อีกครั้งเกมบอกว่าไม่มีของกิน', sl.mode === 'menu' && sl.items.length === 2 && yl2.length === 1 && /^เจ้าดื่มนมจืด 225 มิลลิลิตร อิ่มขึ้น 8 ดับกระหาย 10 ตอนนี้ .+ ของกินและเครื่องดื่มในกระเป๋าหมดแล้ว ปิดเมนู$/.test(yl2[0]) && sl2.mode === 'play' && /^ในกระเป๋าไม่มีของกินหรือเครื่องดื่ม/.test(yl3[0] || ''), [sl.items, yl2, sl2.mode, yl3]);
    await G.play();
  }

  // ---------- จ. ค่าของร่างกายตามเวลา ----------
  tl('จ');
  {
    const r1 = await Q(`(()=>{const L=window.__MW.sys.life,ST=window.__MW.sys.state.ST;ST.set('hun',800);ST.set('thi',800);ST.set('ene',800);L.L.acc={hun:0,thi:0,ene:0};const ff=L.fitF();L.step(3600000,'awake');const a=[S.mw.hun,S.mw.thi,S.mw.ene];L.L.acc={hun:0,thi:0,ene:0};return {a,ff,e:[800-80,800+Math.ceil(-60*ff),800+Math.ceil(-55*ff)]}})()`);
    T('จ1 ตื่นอยู่ในโลกปัจจุบัน 1 ชั่วโมงจริง ความอิ่มลด 8 คะแนน น้ำและความสดชื่นลดตามสูตร (คูณตัวคูณของสมรรถภาพ 35 คะแนน = 1.045)', J(r1.a) === J(r1.e) && Math.abs(r1.ff - 1.045) < 0.01, r1);
    await Q(`(()=>{const L=window.__MW.sys.life,ST=window.__MW.sys.state.ST;ST.set('hun',800);ST.set('thi',800);ST.set('ene',300);S.mw.nt=window.__MW.sys.state.sNow()-10*3600000;L.L.T=0;return 1})()`); const t0 = await G.mark(); await sleep(1600);
    const m1 = await mw(G, ['hun', 'thi', 'ene']); await sleep(3200); const y = await G.says(t0);
    T('จ2 หายไป 10 ชั่วโมง (ออกจากเกมหรือไปโลกอื่น) ร่างได้พัก ความสดชื่นกลับมาเต็ม อิ่มลด 40 น้ำลด 30 กลับมาเกมบอกครั้งเดียวว่าร่างได้พักและบอกค่าของร่างกาย', m1[0] >= 398 && m1[0] <= 400 && m1[1] >= 498 && m1[1] <= 500 && m1[2] >= 998 && y.filter(t => /^ระหว่างที่เจ้าไม่อยู่ ร่างนี้ได้พักผ่อน ตอนนี้ ความอิ่ม 40 เปอร์เซ็นต์ น้ำในร่างกาย 50 เปอร์เซ็นต์ ความสดชื่น 100 เปอร์เซ็นต์/.test(t)).length === 1, [m1, y]);
    const r3 = await Q(`(()=>{const L=window.__MW.sys.life,ST=window.__MW.sys.state.ST;const one=(h,t)=>{ST.set('hun',h);ST.set('thi',t);L.L.acc={hun:0,thi:0,ene:0};L.step(40*3600000,'away');return [S.mw.hun,S.mw.thi]};const a=one(800,800),b=one(200,100);L.L.acc={hun:0,thi:0,ene:0};return [a,b]})()`);
    T('จ3 หายไปนาน 40 ชั่วโมง อิ่มและน้ำไม่ลดต่ำกว่า 30 คะแนน คนที่ต่ำกว่า 30 อยู่แล้วไม่ลดลงอีก (ไม่มีใครกลับมาเจอร่างที่ขาดอาหารเพราะไม่ได้เข้าเกม)', J(r3) === J([[300, 300], [200, 100]]), r3);
    await Q(`(()=>{const L=window.__MW.sys.life,ST=window.__MW.sys.state.ST;ST.set('hun',502);ST.set('thi',900);ST.set('ene',900);L.L.acc={hun:-2.5,thi:0,ene:0};L.L.rem={};L.L.T=0;return 1})()`); let ta = await G.mark(); await sleep(1500); const ya = await G.says(ta);
    await Q(`(()=>{const L=window.__MW.sys.life,ST=window.__MW.sys.state.ST;ST.set('hun',152);L.L.acc={hun:-2.5,thi:0,ene:0};L.L.T=0;return 1})()`); ta = await G.mark(); await sleep(1500); const yb = await G.says(ta); const cd = await Q('window.__MW.sys.life.canDo()');
    await sleep(2500); const yc = await G.says(ta);
    T('จ4 ความอิ่มลดผ่าน 50 คะแนน เกมเตือนครั้งเดียวว่าเริ่มหิว ลดผ่าน 15 คะแนน เกมเตือนว่าหิวจนมือสั่นและบอกทางแก้ ไม่เตือนซ้ำทุกวินาที', ya.filter(t => t === 'เริ่มหิวแล้ว').length === 1 && yb.filter(t => /^หิวจนมือสั่น งานและการออกกำลังกายทำไม่ไหวแล้ว หาอะไรกินก่อน กด V/.test(t)).length === 1 && yc.filter(t => /^หิวจนมือสั่น/.test(t)).length === 1 && /^หิวจนมือสั่น ทำไม่ไหว/.test(cd), [ya, yb, yc, cd]);
    const cash0 = (await mw(G, ['cash']))[0]; await setMw(G, { hun: 0, thi: 0, ene: 0 }); await sleep(1500); const p0 = await st(G); await key(G, 'ArrowUp', 300); await key(G, 'ArrowDown', 300); await key(G, 'ArrowDown', 300); const p1 = await st(G); const m9 = await mw(G, ['cash', 'hun', 'thi', 'ene']); const hy = await hear(G, () => key(G, 'h', 300));
    T('จ5 ค่าของร่างกายเป็น 0 ทุกค่า (รอบ 216 ผู้บงการสั่ง 11 ธ.ค. 2569 ความอิ่มหรือน้ำหมด = หมดสติแล้วฟื้นที่ระดับกลาง): ความอิ่มและน้ำกลับมา 50 ความสดชื่นยัง 0 ไม่เสียเงิน ยังเดินได้ ค่าไม่ติดลบ กด H ได้ยินคำเตือน', p1.z === 'mw1' && (p1.x !== p0.x || p1.y !== p0.y) && m9[0] === cash0 && m9[1] >= 495 && m9[1] <= 500 && m9[2] >= 495 && m9[2] <= 500 && m9[3] === 0 && /ความอิ่ม (49|50) เปอร์เซ็นต์ น้ำในร่างกาย (49|50) เปอร์เซ็นต์ ความสดชื่น 0 เปอร์เซ็นต์/.test(hy[0] || '') && /ง่วงและเพลียมาก/.test(hy[0] || ''), [p0.x, p0.y, p1.x, p1.y, m9, hy]);
    await setMw(G, { hun: 900, thi: 900, ene: 900 }); await Q("(window.__MW.sys.life.L.rem={},1)");
  }

  // ---------- ฉ. งาน ----------
  tl('ฉ');
  {
    // ทำงานไม่ได้ตอนหิวจัด
    w = await walkTo(G, 'ป้ายรับสมัครงาน', 120000); await setMw(G, { hun: 100 }); await key(G, 'Enter', 400); let s = await st(G); const yb = await hear(G, () => key(G, 'Enter', 400)); await key(G, 'Escape', 300); let y = await hear(G, () => Q('(window.__MW.sys.phone.online(),1)'), 300); const jk0 = await Q('window.__MW.sys.job.J.k'), on0 = await Q('window.__MW.sys.phone.O.on');
    T('ฉ1 ป้ายรับสมัครงานในร้านบอกงาน 3 อย่างและค่าจ้าง มีรายการงานอื่นในร้านของรอบ 218 หิวจนมือสั่นรับงานไม่ได้ เกมบอกเหตุผลและทางแก้', s.t === 'ป้ายรับสมัครงาน' && s.items.length === 6 && /^งานส่งของ รับผ่านแอปไรเดอร์ในโทรศัพท์/.test(s.items[0]) && /^งานส่งของรับผ่านแอปไรเดอร์ในโทรศัพท์ กด C/.test(yb[0] || '') && on0 === 0 && /^งานอื่นในร้านที่รับสมัครที่ป้ายนี้/.test(s.items[3]) && /^หิวจนมือสั่น ทำไม่ไหว หาอะไรกินก่อน กด V/.test(y[0] || '') && jk0 === '', [s.items, y, jk0]);
    await setMw(G, { hun: 900 }); const ord = await L219.acceptOrder(G); await key(G, 'Enter', 400); const sb2 = await st(G); y = await hear(G, () => key(G, 'Enter', 500));
    const d = await Q(`(()=>{const J9=window.__MW.sys.job,W0=window.__MW.sys.world,d=J9.J.del;if(!d)return null;const L=W.filter(w=>w.npc==='mwdel');return {k:J9.J.k,n:L.length,tile:W0.TN[W0.tileAt(d.w.x,d.w.y)],gate:W0.TN[W0.tileAt(d.w.x,d.w.y+(d.side==='เหนือ'?-1:1))],m:d.m,pay:d.pay,exp:J9.delPay(d.m),no:d.no,lab:d.lab,name:d.w.n,far:Math.abs(d.w.x-W0.X0-350)+Math.abs(d.w.y-W0.Y0-313),dueS:Math.round((d.due-d.t0)/1000),x:d.w.x,y:d.w.y}})()`);
    T('ฉ2 รับงานส่งของ พนักงานยื่นถุง เกมบอกบ้านเลขที่หรือทาวน์เฮาส์เลขที่ ซอย ระยะ ค่าส่ง และเวลา จุดส่งของเกิดหน้าประตูรั้วบ้านลูกค้าบนทางเท้า ค่าส่งตรงสูตร เวลาส่งตรงสูตร (90 วินาที บวก 0.6 วินาทีต่อเมตร)', !!d && !!ord && /^รับถุงของออเดอร์ที่กดรับไว้/.test(sb2.items[0]) && d.pay === ord.pay && d.k === 'del' && d.n === 1 && /^(บ้าน|ทาวน์เฮาส์)เลขที่ 88\/\d+$/.test(d.lab || '') && d.lab.endsWith(' ' + d.no) && d.tile === 'ทางเท้า' && d.gate === 'ประตูรั้ว' && d.pay === d.exp && d.m === d.far && d.m >= 60 && d.dueS === Math.round(90 + d.m * 0.6) && y.some(t => /^พนักงานยื่นถุงให้ ในถุงมี/.test(t) && t.indexOf('ส่งที่' + d.lab + ' ซอยรื่นรมย์') > 0 && t.indexOf('ค่าส่ง ' + d.pay + ' บาท') > 0), [d, y]);
    await key(G, 'g', 300); s = await st(G); await key(G, 'Escape', 200);
    const again = await Q("(()=>{const r=window.__MW.sys.job.delStart();return [r,W.filter(w=>w.npc==='mwdel').length]})()");
    T('ฉ3 กด G บอกงานที่ทำอยู่ ทิศและระยะของจุดส่งของ เวลาที่เหลือ และมีรายการยกเลิกงาน รับงานซ้อนไม่ได้', s.t === 'งานในเมือง' && s.items.length === 3 && s.items[0].indexOf('งานส่งของ ไปส่งที่' + d.lab + ' ซอยรื่นรมย์') === 0 && /จุดส่งของอยู่ทาง.+ ห่างประมาณ \d+ ก้าว เหลือเวลา \d+ นาที \d+ วินาที ค่าส่ง \d+ บาท$/.test(s.items[0]) && /^ยกเลิกงานส่งของ/.test(s.items[2]) && J(again) === J([false, 1]), [s.items, again]);
    const c0 = (await mw(G, ['cash']))[0];
    w = await walkTo(G, 'จุดส่งของ', 400000); const f0 = await Q('window.__MW.sys.audio.F9.n'); y = await hear(G, () => key(G, 'Enter', 500), 3200);
    const m1 = await mw(G, ['cash', 'jd', 'earn']), aft = await Q("JSON.stringify([window.__MW.sys.job.J.k,W.filter(w=>w.npc==='mwdel').length,goal===null,window.__MW.sys.audio.F9.n,window.__MW.sys.job.J.nextOrd-Date.now()])").then(JSON.parse);
    const tip = m1[0] - c0 - d.pay; await Q("(window.__MW.sys.phone.O.next=Date.now()+900000,1)"); // ชุดทดสอบ: ยังไม่ให้ออเดอร์ถัดไปเด้งระหว่างเดินกลับร้าน
    T('ฉ4 เมนู M มีจุดส่งของ เดินอัตโนมัติไปถึงหน้าบ้าน กด Enter เคาะประตูรั้ว ลูกค้ารับของ ได้ค่าส่งเป็นเงินสด (ทิป 0 10 หรือ 20 บาท) สถิติงานเพิ่ม จุดส่งของหายไป มีเสียงเคาะ เสียงประตู เสียงถุง และเสียงรับเงิน เกมตั้งเวลารอออเดอร์ถัดไป (15 วินาทีถึง 4 นาทีตามช่วงเวลาของวัน)', w.fin === true && aft[4] > 15000 && aft[4] <= 240000 && y.some(t => t.indexOf('เจ้าเคาะประตูรั้ว ลูกค้า' + d.lab + ' เปิดประตูออกมารับของ ได้ค่าส่ง ' + d.pay + ' บาท') === 0) && [0, 10, 20].includes(tip) && m1[1] === 1 && m1[2] === d.pay + tip && aft[0] === '' && aft[1] === 0 && aft[2] === true && aft[3] >= f0 + 3, [w.err, y, m1, tip, aft]);
    // ช่วงรอออเดอร์ ยกเลิกงาน ส่งช้า
    w = await walkTo(G, 'ป้ายรับสมัครงาน', 400000); await Q("(window.__MW.sys.job.J.nextOrd=Date.now()+50000,window.__MW.sys.phone.O.next=0,1)"); await sleep(1500); y = [await Q("window.__MW.sys.phone.rdTxt()+'|'+(window.__MW.sys.phone.O.off?1:0)")]; const k1b = await Q('window.__MW.sys.job.J.k');
    await L219.acceptOrder(G); await key(G, 'Enter', 400); await key(G, 'Enter', 500); const k2 = await Q('window.__MW.sys.job.J.k');
    await key(G, 'g', 300); await pick(G, /^ยกเลิกงานส่งของ/); const yx = await hear(G, () => key(G, 'Enter', 400)); const m2 = await mw(G, ['cash', 'jd']); const k3 = await Q("JSON.stringify([window.__MW.sys.job.J.k,W.filter(w=>w.npc==='mwdel').length])");
    T('ฉ5 ยังไม่ถึงเวลาออเดอร์ใหม่ (เหลือ 50 วินาที) รับงานไม่ได้ เกมบอกเวลาที่ต้องรอ ถึงเวลาแล้วรับงานได้ ยกเลิกงานจากเมนู G ไม่ได้ค่าส่ง จุดส่งของถูกเก็บ', y[0] === 'เปิดรับงานอยู่ รอออเดอร์|0' /* รอบ 219: ยังไม่ถึงเวลาออเดอร์ใหม่ แอปยังไม่เด้งออเดอร์ */ && k1b === '' && k2 === 'del' && /^เจ้ายกเลิกงานส่งของ เอาของกลับไปคืนร้าน ไม่ได้ค่าส่ง$/.test(yx[0] || '') && m2[0] === m1[0] && m2[1] === 1 && k3 === '["",0]', [y, k2, yx, m2, k3]);
    const late = await Q(`(()=>{const J9=window.__MW.sys.job;J9.J.nextOrd=0;if(!J9.delStart(J9.delOrder()))return null;const d=J9.J.del,c0=S.mw.cash;d.due=Date.now()-1000;posAllow();S.x=d.w.x;S.y=d.w.y;posNote();const ok=J9.delDone();return {ok,got:S.mw.cash-c0,pay:d.pay,jd:S.mw.jd}})()`); await sleep(400); const yl = await Q("JSON.stringify(window.__SAYS.slice(-3).map(x=>x[1]).filter(t=>/ลูกค้าบ่นว่ามาช้ากว่ากำหนด/.test(t)))");
    const lost = await Q(`(()=>{const J9=window.__MW.sys.job,W0=window.__MW.sys.world;posAllow();S.x=W0.X0+346;S.y=W0.Y0+317;posNote();J9.J.nextOrd=0;if(!J9.delStart(J9.delOrder()))return null;const d=J9.J.del;d.due=Date.now()-301000;return 1})()`); await sleep(900); const yt = await Q("JSON.stringify([window.__MW.sys.job.J.k,W.filter(w=>w.npc==='mwdel').length,window.__SAYS.slice(-3).map(x=>x[1]).filter(t=>/ลูกค้ารอนานเกินไปจึงยกเลิกออเดอร์/.test(t)).length])");
    T('ฉ6 ส่งช้ากว่ากำหนด ได้ค่าส่งแต่ไม่ได้ทิป ลูกค้าบ่น เลยกำหนด 5 นาทีลูกค้ายกเลิกออเดอร์ งานถูกเก็บเอง', !!late && late.ok === true && late.got === late.pay && late.jd === 2 && /ลูกค้าบ่น/.test(yl) && lost === 1 && yt === '["",0,1]', [late, yl, yt]);
    await Q("(window.__MW.sys.phone.offline(''),1)"); await sleep(400); // รอบ 219: ปิดรับงานไรเดอร์ก่อนไปทดสอบงานอื่น
    // แคชเชียร์
    await G.tp(12336, 40320); await sleep(500); const ns = await hear(G, () => Q("(window.__MW.sys.job.cashStart(),1)"));
    w = await walkTo(G, 'หลังเคาน์เตอร์', 60000); y = await hear(G, () => key(G, 'Enter', 500));
    await Q("(window.__MW.sys.job.J.cash.next=Date.now(),1)"); await sleep(900); const cu = await Q('JSON.stringify(window.__MW.sys.job.J.cash.cust)').then(JSON.parse); const ysc = await G.says(Date.now() - 1500);
    const scans = []; for (let i = 0; i < cu.n; i++)scans.push((await hear(G, () => key(G, 'Enter', 250), 250))[0] || ''); const ynone = await hear(G, () => key(G, 'Enter', 300)); const m3 = await mw(G, ['jc']);
    T('ฉ7 งานแคชเชียร์: ยืนหน้าเคาน์เตอร์เริ่มกะไม่ได้ ต้องไปยืนหลังเคาน์เตอร์ เริ่มกะแล้วลูกค้าวางของ เกมบอกจำนวนชิ้น กด Enter สแกนทีละชิ้นจนครบ เกมบอกจำนวนที่เหลือ ครบแล้วนับลูกค้า ไม่มีลูกค้าแล้วกด Enter เกมบอกว่ายังไม่มี', /^ต้องยืนหลังเคาน์เตอร์ก่อนจึงเริ่มกะได้$/.test(ns[0] || '') && /^เจ้าเริ่มกะแคชเชียร์ ได้เงินตามจำนวนลูกค้าที่คิดเงินให้ คนละ 10 บาท/.test(y[0] || '') && cu.n >= 1 && cu.n <= 4 && ysc.some(t => t === 'ลูกค้าเดินเข้าร้าน วางของ ' + cu.n + ' ชิ้นบนเคาน์เตอร์ กด Enter สแกนทีละชิ้น') && scans.slice(0, -1).every((t, i) => t === 'สแกนแล้ว เหลืออีก ' + (cu.n - 1 - i) + ' ชิ้น') && /^สแกนครบ รับเงิน ทอนเงิน ใส่ถุงให้ลูกค้า ลูกค้ากล่าวขอบคุณแล้วเดินออกไป ได้ค่าบริการ 10 บาท กะนี้คิดเงินให้ลูกค้าแล้ว 1 คน ได้เงินรวม 10 บาท$/.test(scans[scans.length - 1]) && /^ยังไม่มีลูกค้าที่เคาน์เตอร์/.test(ynone[0] || '') && m3[0] === 1, [ns, y, cu, ysc, scans, ynone, m3]);
    const c1 = (await mw(G, ['cash', 'earn'])); await Q("(()=>{const c=window.__MW.sys.job.J.cash;c.t0-=10*60000+5000;c.next=Date.now()+600000;return 1})()"); const tA = await G.mark(); await sleep(900); const yA = await G.says(tA); const c2 = await mw(G, ['cash', 'earn']);
    // รอบ 218: ลูกค้าคนที่สอง ได้อีก 10 บาททันทีที่สแกนครบ
    await Q("(window.__MW.sys.job.J.cash.next=Date.now(),1)"); await sleep(900); const cu2 = await Q('JSON.stringify(window.__MW.sys.job.J.cash.cust)').then(JSON.parse); let yS2 = []; for (let i = 0; i < (cu2 ? cu2.n : 0); i++)yS2 = await hear(G, () => key(G, 'Enter', 250), 250); const c2b = await mw(G, ['cash', 'earn', 'jc']);
    await Q("(()=>{const c=window.__MW.sys.job.J.cash;c.t0-=7*60000;c.next=Date.now()+600000;return 1})()"); await key(G, 'g', 300); s = await st(G); await pick(G, /^เลิกกะ รับค่าจ้าง$/); const yE = await hear(G, () => key(G, 'Enter', 500)); const c3 = await mw(G, ['cash', 'earn']); const k4 = await Q('window.__MW.sys.job.J.k');
    T('ฉ8 งานแคชเชียร์ได้เงินตามจำนวนลูกค้า (รอบ 218 ผู้บงการสั่ง): ทำงานครบ 10 นาทีไม่มีค่าจ้างรายชั่วโมง เงินไม่เปลี่ยน คิดเงินให้ลูกค้าคนที่สองได้อีก 10 บาททันที (บันทึกทันที ไม่หายถ้าเกมปิดกลางกะ) เลิกกะจากเมนู G เกมบอกยอดรวมของกะ 20 บาท ไม่มีเงินเพิ่มตอนเลิกกะ', !yA.some(t => /ได้ค่าจ้าง/.test(t)) && c2[0] === c1[0] && c2[1] === c1[1] && !!cu2 && cu2.n >= 1 && /ได้ค่าบริการ 10 บาท กะนี้คิดเงินให้ลูกค้าแล้ว 2 คน ได้เงินรวม 20 บาท$/.test(yS2[0] || '') && c2b[0] === c1[0] + 10 && c2b[1] === c1[1] + 10 && c2b[2] === 2 && /^กะแคชเชียร์ ทำงานมาแล้ว 17 นาที คิดเงินให้ลูกค้า 2 คน/.test(s.items[0]) && /^เลิกกะแคชเชียร์ ทำงาน 17 นาที คิดเงินให้ลูกค้า 2 คน กะนี้ได้เงินรวม 20 บาท เงินสดตอนนี้/.test(yE[0] || '') && c3[0] === c2b[0] && c3[1] === c2b[1] && k4 === '', [yA, c1, c2, cu2, yS2, c2b, s.items, yE, c3, k4]);
    await key(G, 'Enter', 500); const tM = await G.mark();
    for (let i = 0; i < 3; i++) { await Q("(window.__MW.sys.job.J.cash&&(window.__MW.sys.job.J.cash.next=Date.now()),1)"); await sleep(700); await Q("(window.__MW.sys.job.J.cash&&window.__MW.sys.job.J.cash.cust&&(window.__MW.sys.job.J.cash.cust.due=Date.now()-10),1)"); await sleep(700) }
    const yM = await G.says(tM), k5 = await Q('window.__MW.sys.job.J.k');
    T('ฉ9 ปล่อยลูกค้ารอนานจนเดินออก 3 คน ผู้จัดการให้พักกะ เกมบอกทุกครั้งที่ลูกค้าเดินออก', yM.filter(t => t === 'ลูกค้ารอนานเกินไป วางของทิ้งไว้แล้วเดินออกจากร้าน').length === 2 && yM.some(t => /^ลูกค้ารอนานจนเดินออกไป 3 คนแล้ว ผู้จัดการร้านให้เจ้าพักกะ เลิกกะแคชเชียร์/.test(t)) && k5 === '', [yM, k5]);
    await key(G, 'Enter', 500); const k6 = await Q('window.__MW.sys.job.J.k'); w = await walkTo(G, 'เคาน์เตอร์คิดเงิน', 60000); await sleep(500); const yW = w.sy, k7 = await Q('window.__MW.sys.job.J.k');
    T('ฉ10 เดินออกจากหลังเคาน์เตอร์ระหว่างกะ เกมเลิกกะให้และบอก', k6 === 'cash' && k7 === '' && yW.some(t => /^เจ้าเดินออกจากหลังเคาน์เตอร์ เลิกกะแคชเชียร์/.test(t)), [k6, k7, yW]);
    // เก็บขยะ
    w = await walkTo(G, 'ป้ายรับคนเก็บขยะ', 400000); await key(G, 'Enter', 400); s = await st(G); y = await hear(G, () => key(G, 'Enter', 500));
    const li = await Q(`(()=>{const J9=window.__MW.sys.job,W0=window.__MW.sys.world;const L=J9.J.lit;let gap=1e9;L.forEach((a,i)=>L.forEach((b,j)=>{if(i<j)gap=Math.min(gap,Math.hypot(a.x-b.x,a.y-b.y))}));return {k:J9.J.k,n:L.length,inW:W.filter(w=>w.npc==='mwlit').length,tiles:L.map(w=>W0.TN[W0.tileAt(w.x,w.y)]),park:L.every(w=>J9.inPark(w.x,w.y)),gap,inM:mapPlaces(zoneAt(S.x,S.y)).filter(w=>w.npc==='mwlit').length,fid:new Set(L.map(w=>w.fid)).size}})()`);
    T('ฉ11 งานเก็บขยะ: รับงานที่ป้ายหน้าทางเข้าสวน ขยะ 4 ชิ้นเกิดบนสนามหญ้าหรือทางเดินในสวน ห่างกันไม่ต่ำกว่า 8 ก้าว ไม่อยู่ในเมนู M (ต้องฟังเสียงแล้วเดินหา) เกมบอกทิศของชิ้นที่ใกล้ที่สุด', s.t === 'ป้ายรับคนเก็บขยะ' && /^เจ้ารับงานเก็บขยะในสวนสาธารณะรื่นรมย์ ได้ถุงขยะมา 1 ใบ ค่าจ้างชั่วโมงละ 50 บาท/.test(y[0] || '') && /ขยะชิ้นที่ใกล้ที่สุดอยู่ทาง.+ ห่างประมาณ \d+ ก้าว$/.test(y[0] || '') && li.k === 'park' && li.n === 4 && li.inW === 4 && li.tiles.every(t => /สนามหญ้า|ทางเดินในสวน/.test(t)) && li.park && li.gap >= 8 && li.inM === 0 && li.fid === 4, [s.items, y, li]);
    const L0 = await Q("(()=>{const w=window.__MW.sys.job.litNear();return [w.x,w.y,w.n]})()"); const at0 = await Q('window.__MW.sys.audio.F9.at');
    await Q(`(()=>{posAllow();S.x=${L0[0]}-12;S.y=${L0[1]};posNote();window.__MW.sys.job.J.bcT=0;return 1})()`); await sleep(1200); const at1 = await Q('window.__MW.sys.audio.F9.at');
    const tN = await G.mark(); await Q(`(()=>{posAllow();S.x=${L0[0]}-2;S.y=${L0[1]};posNote();return 1})()`); await sleep(1700); const yN = await G.says(tN);
    await key(G, 'g', 300); s = await st(G); await key(G, 'Escape', 200); y = await hear(G, () => key(G, 'Enter', 500)); const m4 = await mw(G, ['jl']); const li2 = await Q("JSON.stringify([window.__MW.sys.job.J.lit.length,W.filter(w=>w.npc==='mwlit').length,window.__MW.sys.job.J.park.picked])"); await sleep(2800); const li3 = await Q("window.__MW.sys.job.J.lit.length");
    T('ฉ12 ขยะส่งเสียงขยับตามลมจากตำแหน่งจริง (เสียงที่ตำแหน่งในโลก) เดินเข้าใกล้ 4 ก้าวเกมบอกว่ามีขยะอยู่ใกล้ กด G บอกทิศและระยะ กด Enter เก็บ มีเสียง นับชิ้น ขยะชิ้นใหม่เกิดแทน', at1 >= at0 + 1 && yN.some(t => /^มีขยะตกอยู่ใกล้ๆ ไม่เกิน 4 ก้าว/.test(t)) && /^งานเก็บขยะในสวน เก็บได้ 0 ชิ้น ทำงานมาแล้ว 0 นาที ขยะชิ้นที่ใกล้ที่สุดอยู่ทาง.+ ห่างประมาณ 2 ก้าว$/.test(s.items[0]) && /^เก็บขยะใส่ถุงแล้ว กะนี้เก็บได้ 1 ชิ้น ขยะชิ้นที่ใกล้ที่สุด/.test(y[0] || '') && m4[0] === 1 && li2 === '[3,3,1]' && li3 === 4, [at0, at1, yN, s.items, y, m4, li2, li3]);
    const c5 = await mw(G, ['cash', 'earn']); await Q("(()=>{const p=window.__MW.sys.job.J.park;p.t0-=6*60000+3000;p.last=Date.now();return 1})()"); const tP = await G.mark(); await sleep(900); const yP = await G.says(tP); const c6 = await mw(G, ['cash', 'earn']);
    await Q("(()=>{const p=window.__MW.sys.job.J.park;p.t0-=3*60000;p.last=Date.now();return 1})()"); await key(G, 'g', 300); await pick(G, /^เลิกงาน รับค่าจ้าง$/); const yQ = await hear(G, () => key(G, 'Enter', 500)); const c7 = await mw(G, ['cash', 'earn']); const k8 = await Q("JSON.stringify([window.__MW.sys.job.J.k,W.filter(w=>w.npc==='mwlit').length])");
    T('ฉ13 ค่าจ้างเก็บขยะจ่ายเป็นงวด ทำงานครบ 6 นาทีได้ 5 บาท เลิกงานได้เศษ 3 นาทีอีก 2 บาท รวม 7 บาท ตรงกับชั่วโมงละ 50 บาท ขยะที่เหลือถูกเก็บออกจากสวน', yP.some(t => /^ทำงานครบอีก 6 นาที ได้ค่าจ้าง 5 บาท/.test(t)) && c6[0] === c5[0] + 5 && /^เลิกงานเก็บขยะ เก็บได้ 1 ชิ้น ทำงาน 9 นาที งานนี้ได้ค่าจ้างรวม 7 บาท เงินสดตอนนี้/.test(yQ[0] || '') && c7[0] === c5[0] + 7 && c7[1] === c5[1] + 7 && k8 === '["",0]', [yP, c5, c6, yQ, c7, k8]);
    const idle = await Q(`(()=>{const J9=window.__MW.sys.job;if(!J9.parkStart())return null;J9.J.park.last=Date.now()-301000;return 1})()`); await sleep(900); const yI = await Q("JSON.stringify([window.__MW.sys.job.J.k,window.__SAYS.slice(-3).map(x=>x[1]).filter(t=>/^เจ้าไม่ได้เก็บขยะนานเกิน 5 นาที หัวหน้างานให้เลิกงาน เลิกงานเก็บขยะ เก็บได้ 0 ชิ้น ทำงาน 0 นาที ยังไม่ครบนาทีที่ได้ค่าจ้าง/.test(t)).length])");
    const out = await Q(`(()=>{const J9=window.__MW.sys.job;if(!J9.parkStart())return null;return 1})()`); await G.tp(12300, 40326); await sleep(900); const yO = await Q("JSON.stringify([window.__MW.sys.job.J.k,W.filter(w=>w.npc==='mwlit').length,window.__SAYS.slice(-4).map(x=>x[1]).filter(t=>/^เจ้าเดินออกจากสวน เลิกงานเก็บขยะ/.test(t)).length])");
    T('ฉ14 ยืนเฉยๆ ไม่เก็บขยะเกิน 5 นาที หัวหน้างานให้เลิกงาน ไม่ได้ค่าจ้างจากการยืนเฉย เดินออกจากสวนระหว่างงาน เกมเลิกงานให้และเก็บขยะออก', idle === 1 && yI === '["",1]' && out === 1 && yO === '["",0,1]', [idle, yI, out, yO]);
  }

  // ---------- ช. ออกกำลังกาย ม้านั่ง ----------
  tl('ช');
  {
    await setMw(G, { hun: 900, thi: 900, ene: 900, fit: 350, fitD: 0, fitG: 0, exn: 0, laps: 0 });
    w = await walkTo(G, 'ลานออกกำลังกาย', 400000); await key(G, 'Enter', 400); let s = await st(G); const f0 = await Q('window.__MW.sys.audio.F9.n');
    let y = await hear(G, () => key(G, 'Enter', 500)); await sleep(2600); const f1 = await Q('window.__MW.sys.audio.F9.n'); await Q("(()=>{const e=window.__MW.sys.life.L.ex;e.end=Date.now()+600;return 1})()"); const tE = await G.mark(); await sleep(1500); const yE = await G.says(tE); const m1 = await mw(G, ['fit', 'fitG', 'exn', 'thi', 'ene']);
    T('ช1 ลานออกกำลังกาย: เมนูมี 5 ท่า เลือกยืดเหยียด เกมบอกเวลา ระหว่างทำมีเสียงเสื้อผ้าขยับ ครบชุดเกมบอกผล สมรรถภาพเพิ่ม 0.1 คะแนน เสียน้ำและความสดชื่นเล็กน้อย', s.t === 'ลานออกกำลังกายในสวน' && s.items.length === 7 && /^ยืดเหยียดกล้ามเนื้อ ใช้เวลาประมาณ 30 วินาที$/.test(s.items[0]) && /^เริ่มยืดเหยียดกล้ามเนื้อ ใช้เวลาประมาณ 30 วินาที อยู่กับที่จนครบ/.test(y[0] || '') && f1 >= f0 + 1 && yE.some(t => /^ยืดเหยียดครบแล้ว กล้ามเนื้อคลายตัว สมรรถภาพเพิ่มขึ้น 0.1 คะแนน ตอนนี้ 35 จาก 100/.test(t)) && m1[0] === 351 && m1[1] === 1 && m1[2] === 1 && m1[3] <= 890 && m1[4] <= 895, [s.items, y, f0, f1, yE, m1]);
    await key(G, 'Enter', 400); await pick(G, /^วิดพื้น 10 ครั้ง/); await key(G, 'Enter', 500); y = await hear(G, () => key(G, 'ArrowUp', 350), 700); const m2 = await mw(G, ['fit', 'exn']); const ex0 = await Q('window.__MW.sys.life.L.ex===null');
    T('ช2 เดินออกกลางชุด เกมบอกว่าหยุดกลางคัน ชุดนั้นไม่นับ สมรรถภาพไม่เพิ่ม', y.some(t => /^เจ้าเดินออกมากลางคัน วิดพื้น 10 ครั้ง ชุดนี้ไม่นับ$/.test(t)) && m2[0] === 351 && m2[1] === 1 && ex0, [y, m2, ex0]);
    const cap = await Q(`(()=>{const L=window.__MW.sys.life,ST=window.__MW.sys.state.ST;const d=L.dayNo();ST.set('fitD',d);ST.set('fitG',14);ST.set('fit',400);const a=L.gain(2),f1=S.mw.fit,b=L.gain(3),f2=S.mw.fit;const t=L.gainTxt(b);ST.set('fitD',d-10);ST.set('fit',500);const dn=L.fitNow();ST.set('fit',210);const fl=L.fitNow();ST.set('fitD',d-10);ST.set('fit',150);const lo=L.fitNow();ST.set('fit',500);ST.set('fitD',d-10);const g2=L.gain(3),f3=S.mw.fit,g3=S.mw.fitG;return {a,f1,b,f2,t,dn,fl,lo,g2,f3,g3,lv:[0,249,250,449,450,650,850].map(v=>L.fitLv(v))}})()`);
    T('ช3 สมรรถภาพเพิ่มได้วันละไม่เกิน 1.5 คะแนน เกินแล้วเกมบอกว่าวันนี้เต็มที่แล้ว ไม่ออกกำลังกาย 10 วันลดลง 3.5 คะแนน (วันละ 0.5 หลังวันที่ 3) ไม่ลดต่ำกว่า 20 คะแนน คนที่ต่ำกว่า 20 อยู่แล้วไม่ลด กลับมาออกกำลังกายเริ่มจากค่าที่ลดแล้ว ระดับ 5 ระดับไม่เกินมนุษย์', cap.a === 1 && cap.f1 === 401 && cap.b === 0 && cap.f2 === 401 && /^วันนี้ร่างกายพัฒนาเต็มที่แล้ว/.test(cap.t) && cap.dn === 465 && cap.fl === 200 && cap.lo === 150 && cap.g2 === 3 && cap.f3 === 468 && cap.g3 === 3 && J(cap.lv) === J(['อ่อนแอ', 'อ่อนแอ', 'ปานกลาง', 'ปานกลาง', 'แข็งแรง', 'แข็งแรงมาก', 'ระดับนักกีฬา']), cap);
    await setMw(G, { fit: 350, fitD: 0, fitG: 0, hun: 900, thi: 900, ene: 900 });
    const LP = await Q('JSON.stringify([window.__MW.sys.world.X0,window.__MW.sys.world.Y0,window.__MW.sys.world.LOOP])').then(JSON.parse);
    const hop = async (i, steps) => { await Q(`(()=>{posAllow();S.x=${LP[0] + LP[2][i][0]};S.y=${LP[1] + LP[2][i][1]};posNote();S.mw.steps+=${steps};return 1})()`); await sleep(650) };
    let tL = await G.mark(); for (const i of [0, 1, 2, 3, 0]) await hop(i, 230); await sleep(500); let yL = await G.says(tL); const m3 = await mw(G, ['laps', 'fit', 'thi', 'ene', 'hun']);
    T('ช4 เดินรอบสวนผ่านครบ 4 มุมตามลำดับจนกลับถึงมุมแรก นับ 1 รอบ เกมบอกระยะ เวลา และสมรรถภาพที่เพิ่ม 0.3 คะแนน เสียน้ำ 6 ความสดชื่น 4 ความอิ่ม 2 คะแนน', yL.filter(t => /^เดินครบ 1 รอบสวน ระยะประมาณ 900 เมตร ใช้เวลา \d+ นาที \d+ วินาที สมรรถภาพเพิ่มขึ้น 0.3 คะแนน ตอนนี้ 35 จาก 100 เดินรอบสวนมาแล้วทั้งหมด 1 รอบ$/.test(t)).length === 1 && m3[0] === 1 && m3[1] === 353 && m3[2] <= 840 && m3[2] >= 836 && m3[3] <= 860 && m3[3] >= 856 && m3[4] <= 880, [yL, m3]);
    tL = await G.mark(); for (const i of [3, 2, 1, 0, 3]) await hop(i, 230); await sleep(500); yL = await G.says(tL); const m4 = await mw(G, ['laps']);
    tL = await G.mark(); await hop(2, 230); await hop(0, 230); await hop(1, 0); await hop(2, 0); await hop(3, 0); await hop(0, 0); await sleep(500); const yS = await G.says(tL); const m5 = await mw(G, ['laps']); const rj = await Q('window.__MW.sys.life.L.lap.rej');
    T('ช5 เดินทวนทิศครบ 4 มุมจนกลับถึงมุมที่เริ่มก็นับรอบ ข้ามมุมไม่นับและเริ่มนับใหม่ ครบ 4 มุมแต่ไม่ได้เดินจริง (จำนวนก้าวไม่ถึง) ไม่นับรอบ', yL.filter(t => /^เดินครบ 1 รอบสวน/.test(t)).length === 1 && m4[0] === 2 && yS.filter(t => /^เดินครบ 1 รอบสวน/.test(t)).length === 0 && m5[0] === 2 && rj >= 1, [yL, m4, yS, m5, rj]);
    w = await walkTo(G, 'ทางเดินรอบสวน จุดเริ่ม', 400000); y = await hear(G, () => key(G, 'Enter', 400));
    const mI = await (async () => { await key(G, 'm', 300); const q = await st(G); await G.play(); return q.items.filter(t => /^ทางเดินรอบสวน มุม/.test(t)) })();
    T('ช6 จุดเริ่มเดินออกกำลังกาย กด Enter ฟังวิธี เมนู M มีมุมสวนครบ 4 มุมให้เดินอัตโนมัติไปทีละมุม', /^ทางเดินรอบสวนสาธารณะรื่นรมย์ ยาวรอบละประมาณ 900 เมตร เดินผ่านมุมสวนให้ครบ 4 มุมตามลำดับ/.test(y[0] || '') && /เดินรอบสวนมาแล้ว 2 รอบ/.test(y[0] || '') && mI.length === 4, [y, mI]);
    w = await walkTo(G, 'ม้านั่งในสวน', 400000); await setMw(G, { ene: 960 }); await key(G, 'Enter', 400); s = await st(G); await pick(G, /^งีบหลับบนม้านั่ง$/); y = await hear(G, () => key(G, 'Enter', 400));
    await setMw(G, { ene: 500 }); await key(G, 'Enter', 400); const f2 = await Q('window.__MW.sys.audio.F9.n'); const ySit = await hear(G, () => key(G, 'Enter', 400)); const f3 = await Q('window.__MW.sys.audio.F9.n'); const sit1 = await Q('JSON.stringify(window.__MW.sys.life.L.sit&&[window.__MW.sys.life.L.sit.nap])');
    const rs = await Q(`(()=>{const L=window.__MW.sys.life,ST=window.__MW.sys.state.ST;ST.set('ene',500);L.L.acc={hun:0,thi:0,ene:0};L.step(3600000,'sit');const a=S.mw.ene;ST.set('ene',500);L.L.acc={hun:0,thi:0,ene:0};L.step(3600000,'nap');const b=S.mw.ene;L.L.acc={hun:0,thi:0,ene:0};ST.set('ene',500);return [a,b]})()`);
    await key(G, 'Enter', 400); await pick(G, /^งีบหลับบนม้านั่ง$/); const yNap = await hear(G, () => key(G, 'Enter', 400)); const sit2 = await Q('JSON.stringify(window.__MW.sys.life.L.sit&&[window.__MW.sys.life.L.sit.nap])');
    await setMw(G, { ene: 955 }); await sleep(900); const yWake = await G.says(Date.now() - 1200); const yUp = await hear(G, () => key(G, 'ArrowUp', 350), 700); const sit3 = await Q('window.__MW.sys.life.L.sit===null');
    T('ช7 ม้านั่ง: ยังสดชื่นอยู่งีบไม่หลับ นั่งพักมีเสียงเสื้อผ้า นั่งแล้วความสดชื่นเพิ่มชั่วโมงละ 2 คะแนน งีบเพิ่มชั่วโมงละ 12.5 คะแนน สดชื่นถึง 95 แล้วตื่นเอง เดินออกแล้วลุกจากม้านั่ง เกมบอกทุกขั้น', s.t === 'ม้านั่งในสวน' && /^ตอนนี้เจ้ายังสดชื่นอยู่ งีบไม่หลับ/.test(y[0] || '') && /^เจ้านั่งลงบนม้านั่งในสวน/.test(ySit[0] || '') && f3 === f2 + 1 && sit1 === '[false]' && J(rs) === J([520, 625]) && /^เจ้าเอนหลังพิงม้านั่ง หลับตางีบ/.test(yNap[0] || '') && sit2 === '[true]' && yWake.some(t => /^เจ้าตื่นจากการงีบ ยังนั่งอยู่บนม้านั่ง/.test(t)) && /^เจ้าลุกจากม้านั่ง ความสดชื่น/.test(yUp[0] || '') && sit3, [s.items, y, ySit, f2, f3, sit1, rs, yNap, sit2, yWake, yUp, sit3]);
    await setMw(G, { ene: 100 }); await G.tp(12170, 40475); await sleep(400); await key(G, 'Enter', 400); y = await hear(G, () => key(G, 'Enter', 400)); await setMw(G, { ene: 900 }); await G.play();
    T('ช8 ง่วงจนตาจะปิดออกกำลังกายไม่ได้ เกมบอกให้ไปพักที่ม้านั่ง', /^ง่วงและเพลียเกินไป ทำไม่ไหว นั่งพักหรืองีบที่ม้านั่งในสวนก่อน$/.test(y[0] || '') && (await Q('window.__MW.sys.life.L.ex===null')), y);
    // บั๊ก B209-07: ตัวทิ้งเสียงของเกมทิ้งชุดเสียงเท้าที่ยังไม่ได้เหยียบ ก้าวแรกบนพื้นนั้นเงียบ ข้อนี้จำลองสองเหตุ: ยืนนิ่ง 7 นาที (งานแคชเชียร์ งีบบนม้านั่ง) และเสียงที่ถอดรหัสแล้วเกินเพดาน
    await sleep(2500);
    const ev = await Q(`(()=>{const U=window.__AUDIO,A=window.__MW.sys.audio,KQ=U.KQ,KN=U.KN,P1=A.wantL()[0],C=A.ctxFiles(),dec=L=>L.filter(n=>KN.buf[n]).length;const n0=dec(P1),c0=dec(C),e0=KQ.ev;
      const old=Date.now()-420000;P1.concat(C).forEach(n=>{KN.use[n]=old});A.want9();U.knEvict();const n1=dec(P1),c1=dec(C);
      let s=0;Object.keys(KN.buf).forEach(n=>{if(!KQ.eagerSet.has(n))s+=KN.buf[n].duration});const m0=KQ.max;let n2,c2,e2;KQ.max=Math.max(1,s-30);try{A.want9();U.knEvict();n2=dec(P1);c2=dec(C);e2=KQ.ev}finally{KQ.max=m0}
      return {p1:P1.length,n0,n1,n2,c:C.length,c0,c1,c2,ev:e2-e0,sets:A.setsRdy(),ctx:A.F9.ctx,keep:A.F9.keep,p2:A.wantL()[1].length,in9:A.wantL()[0].concat(A.wantL()[1]).filter(n=>A.FILES9.includes(n)).length,rule:['au_ctx9','au_keep9'].map(id=>{const g=window.__MW.G.find(x=>x.id===id);return !!g&&g.ok()===true})}})()`);
    T('ช9 ตัวทิ้งเสียงของเกม: ไม่ได้ใช้ชุดเสียงเท้า 7 นาที และเสียงที่ถอดรหัสแล้วเกินเพดาน 30 วินาที ชุดเสียงเท้าทุกพื้น เสียงประตูมิติ และเสียงของกลุ่มที่กำลังใช้ (ลานออกกำลังกาย) ยังพร้อมเล่นครบ ตัวทิ้งเสียงไปทิ้งไฟล์อื่นแทน เสียงชีวิตในเมือง 40 ไฟล์ไม่อยู่ในรายการถอดรหัสตอนเข้าโลก', ev.p1 === 39 && ev.n0 === 39 && ev.n1 === 39 && ev.n2 === 39 && ev.c >= 4 && ev.c0 === ev.c && ev.c1 === ev.c && ev.c2 === ev.c && ev.ev >= 1 && ev.sets === true && /fit/.test(ev.ctx) && ev.keep > 10 && ev.p2 >= 10 && ev.in9 === 0 && ev.rule.every(Boolean), ev);
  }

  // ---------- ซ. คนรอบตัวได้ยิน ----------
  tl('ซ');
  {
    const G2 = wrap(await H.client('ทดสอบชีวิตเมืองสอง', 'life209b@test.x', {})); await setup(G2); await sleep(1500);
    await goMw(G2); await sleep(1500);
    await G.tp(12348, 40312); await G2.tp(12353, 40312); await sleep(4000);
    // ช่องที่ 2 ของบันทึก = เล่นได้ทันทีตอนรหัสมาถึง ถ้าไฟล์เสียงยังถอดรหัสไม่เสร็จ เกมรอแล้วเล่นตามหลังไม่เกิน 1.4 วินาที (กลไกเดิมของทั้งเกม) จึงตรวจจากตัวนับ: เสียงที่เล่นจริง (act) ต้องเพิ่มครบทุกรหัส และตัวนับเสียงที่หายเพราะไฟล์ไม่พร้อม (nobuf) ต้องไม่เพิ่ม
    const spa = () => G2.ev("JSON.stringify([window.__AUDIO.SPA.act,window.__AUDIO.SPA.nobuf,window.__AUDIO.SPA.err])").then(JSON.parse);
    let t0 = await G2.mark(), p0 = await spa(); await Q("(()=>{posAllow();S.x=12350;S.y=40316;posNote();return 1})()"); await sleep(3200);
    const a1 = await G2.ev(`window.__AUDIO.SPA.alog.filter(x=>x[0]>=${t0}).map(x=>[x[2],x[3]])`); let p1 = await spa();
    T('ซ1 คนที่ยืนหน้าร้านได้ยินเสียงประตูอัตโนมัติและกระดิ่งตอนเพื่อนเดินเข้าร้าน (รหัส mwsdoor มาถึงและถูกเล่นจริง ไม่มีเสียงหายเพราะไฟล์ไม่พร้อม)', a1.some(x => x[0] === 'mwsdoor') && p1[0] >= p0[0] + 1 && p1[1] === p0[1] && p1[2] === p0[2], [a1, p0, p1]);
    await G2.tp(12352, 40318); await sleep(3500); t0 = await G2.mark(); p0 = await spa();
    await setMw(G, { hun: 500, thi: 500, bag: { water: 2, bread: 1 } });
    await Q("(window.__MW.sys.shop.pickOne('water'),1)"); await sleep(1300); await Q("(window.__MW.sys.shop.pay(),1)"); await sleep(1500); await Q("(window.__MW.sys.life.eat('water'),1)"); await sleep(1300); await Q("(window.__MW.sys.life.eat('bread'),1)"); await sleep(1800);
    const a2 = await G2.ev(`window.__AUDIO.SPA.alog.filter(x=>x[0]>=${t0}).map(x=>[x[2],x[3]])`); p1 = await spa();
    T('ซ2 คนที่ยืนใกล้ในร้านได้ยินเพื่อนหยิบของ จ่ายเงิน ดื่มน้ำ และกินขนมปัง (รหัส mwpick mwpay mwdrink mweat มาถึงครบ ถูกเล่นจริงครบ 4 เสียง ไม่มีเสียงหายเพราะไฟล์ไม่พร้อม)', ['mwpick', 'mwpay', 'mwdrink', 'mweat'].every(c => a2.some(x => x[0] === c)) && p1[0] >= p0[0] + 4 && p1[1] === p0[1] && p1[2] === p0[2], [a2, p0, p1]);
    await G.tp(12170, 40475); await G2.tp(12173, 40475); await sleep(4000); t0 = await G2.mark(); p0 = await spa();
    await Q("(window.__MW.sys.life.exStart('stretch'),1)"); await sleep(1500); await Q("(()=>{const e=window.__MW.sys.life.L.ex;if(e)e.end=Date.now()+200;return 1})()"); await sleep(1800);
    const a3 = await G2.ev(`window.__AUDIO.SPA.alog.filter(x=>x[0]>=${t0}).map(x=>[x[2],x[3]])`); p1 = await spa();
    T('ซ3 คนที่ยืนใกล้ลานออกกำลังกายได้ยินเพื่อนออกกำลังกายและลุกขึ้น (รหัส mwfit mwup มาถึงและถูกเล่นจริง ไม่มีเสียงหายเพราะไฟล์ไม่พร้อม)', a3.some(x => x[0] === 'mwfit') && a3.some(x => x[0] === 'mwup') && p1[0] >= p0[0] + 2 && p1[1] === p0[1] && p1[2] === p0[2], [a3, p0, p1]);
    const e2 = G2.errs(), c2 = await chk(G2);
    T('ซ4 เครื่องที่สองไม่มีข้อผิดพลาด ตัวตรวจเบื้องหลังว่าง', e2.length === 0 && c2.length === 0, [e2, c2]);
    await G2.page.close();
  }

  // ---------- ฌ. เมนูโทรศัพท์ ----------
  tl('ฌ');
  {
    const pctx = await H.mkCtx({ userAgent: UA, viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
    const P = wrap(await H.client('ทดสอบมือถือชีวิตเมือง', 'life209p@test.x', { ctx: pctx })); const pg = P.page;
    await P.ev("(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null;render()}}catch(e){}return 1})()"); await sleep(1200);
    const ctx = () => pg.evaluate(() => { const c = document.getElementById('mobctx'); return c && !c.hidden ? [...c.querySelectorAll('button')].map(b => b.textContent) : [] });
    const tapC = async re => { const r = await pg.evaluate(src => { const r = new RegExp(src); const b = [...document.querySelectorAll('#mobctx button')].find(e => r.test(e.textContent)); if (!b) return null; b.click(); return b.textContent }, re.source); await sleep(300); return r };
    await P.ev("(S.step=9,S.exp=1e9,S.hp=1,1)"); await sleep(1500); const c0 = await ctx();
    await P.ev("(()=>{window.__MW.sys.act.go();return 1})()"); await sleep(2500); await P.ev("(S.hp=1,renderMob(),1)"); await sleep(1200); const c1 = await ctx();
    T('ฌ1 เมนูโทรศัพท์: ในโลกผู้ฝึกตนมีปุ่มตามสถานการณ์ของผู้ฝึกตน (ทะลวงขั้น) เข้าโลกปัจจุบันแล้วปุ่มของผู้ฝึกตนไม่ขึ้น (ทะลวงขั้น กินโอสถ ใช้วิชา) เลือดน้อยก็ไม่มีปุ่มกินโอสถของโลกผู้ฝึกตน', (await P.ev('isMob')) === true && c0.some(t => /ทะลวงขั้น/.test(t)) && !c1.some(t => /ทะลวงขั้น|^กิน โอสถ|^กิน .*โอสถ|^ใช้ /.test(t)), [c0, c1]);
    const inv0 = await P.ev("JSON.stringify(S.inv.map(a=>[a.id,a.n]))");
    await P.ev("(()=>{const ST=window.__MW.sys.state.ST;ST.set('hun',400);ST.tx(d=>{d.bag.water=1});renderMob();return 1})()"); await sleep(1200); const c2 = await ctx(); const t0 = await P.mark(); const tp = await tapC(/^กินหรือดื่มของในกระเป๋า$/); const s1 = await P.st();
    T('ฌ2 หิวและมีของกินในกระเป๋า ปุ่ม กินหรือดื่มของในกระเป๋า ขึ้นเอง แตะแล้วเปิดเมนูของกินและเครื่องดื่ม ของของโลกผู้ฝึกตนในเซฟไม่เปลี่ยน', c2.includes('กินหรือดื่มของในกระเป๋า') && tp === 'กินหรือดื่มของในกระเป๋า' && s1.mode === 'menu' && s1.t === 'ของกินและเครื่องดื่ม' && (await P.ev("JSON.stringify(S.inv.map(a=>[a.id,a.n]))")) === inv0, [c2, tp, s1.t]);
    await P.play(); await P.ev("(()=>{const W0=window.__MW.sys.world;posAllow();S.x=W0.X0+346;S.y=W0.Y0+317;posNote();window.__MW.sys.job.J.nextOrd=0;window.__MW.sys.job.delStart(window.__MW.sys.job.delOrder());renderMob();return 1})()"); await sleep(1500); const c3 = await ctx();
    const tg = await tapC(/^เดินไปจุดส่งของ /); const wk = await P.ev("JSON.stringify([walk,!!goal&&goal.npc])"); await P.ev("(walk=false,window.__MW.sys.job.delCancel(''),1)");
    T('ฌ3 รับงานส่งของแล้ว ปุ่ม เดินไปจุดส่งของ และ ดูงานที่ทำอยู่ ขึ้นเอง จุดที่กด Enter ได้ใกล้ตัวขึ้นเป็นปุ่ม ตรงนี้ (ไม่ใช่ คุยกับ) แตะ เดินไปจุดส่งของ แล้วเกมเดินอัตโนมัติไปจุดส่งของ', c3.some(t => /^เดินไปจุดส่งของ (บ้าน|ทาวน์เฮาส์)เลขที่ 88\/\d+$/.test(t)) && c3.includes('ดูงานที่ทำอยู่') && c3.some(t => /^ตรงนี้ ป้ายรับสมัครงานและจุดรับงานส่งของ$/.test(t)) && !c3.some(t => /^คุยกับ/.test(t)) && !!tg && wk === '[true,"mwdel"]', [c3, tg, wk]);
    const grp = await pg.evaluate(() => { const b = [...document.querySelectorAll('#mobmain button')].find(e => /ตัวละครและกระเป๋า/.test(e.textContent)); if (!b) return null; b.click(); return 1 }); await sleep(500); const gl = await pg.evaluate(() => [...document.querySelectorAll('#mobmain button')].map(e => e.textContent));
    T('ฌ4 หมวด ตัวละครและกระเป๋า ของเมนูโทรศัพท์ในโลกปัจจุบัน มีปุ่ม กินและดื่ม งานในเมือง ทักษะชีวิตและสมรรถภาพ แทนป้ายของโลกผู้ฝึกตน', grp === 1 && ['กินและดื่ม', 'งานในเมือง', 'ทักษะชีวิตและสมรรถภาพ'].every(t => gl.includes(t)) && !gl.some(t => /^เควสต์$|^จัดทักษะ$|^กินยา/.test(t)), gl);
    const ep = P.errs(), cp = flt(await P.chk());
    T('ฌ5 เครื่องโทรศัพท์ไม่มีข้อผิดพลาด ตัวตรวจเบื้องหลังว่าง', ep.length === 0 && cp.length === 0, [ep, cp]);
    await pg.close();
  }

  // ---------- ฎ. ฉีดความผิดพลาดใส่ระบบใหม่ ตัวตรวจต้องจับได้ ตัวซ่อมต้องซ่อม ----------
  tl('ฎ');
  {
    await G.play(); await G.tp(12170, 40470); await sleep(1500);
    const RUN = (inj, re) => Q(`(()=>{const M=window.__MW;M.G.forEach(r=>{r.bad=0});${inj};M.chk();M.G.forEach(r=>{if(r.bad)r.bad=1});const a=M.chk().filter(x=>${re}.test(x));const fx=[];(window.__R5FXH||[]).forEach(f=>{try{f(fx)}catch(e){}});const b=M.chk().filter(x=>${re}.test(x));return {a,b,fx:fx.filter(x=>/^mw206/.test(x[0])).map(x=>x[0])}})()`);
    const hun0 = (await mw(G, ['hun']))[0];
    const fx0 = await Q("JSON.stringify([window.__MW.fix,window.__MW.log.filter(x=>/^ซ่อม/.test(x[1])).map(x=>x[1]),window.__MW.err,window.__MW.tellBad,window.__MW.sys.life.L.err,window.__MW.sys.shop.SS.err,window.__MW.sys.job.J.err,window.__MW.sys.audio.F9.err,window.__MW.sys.body.BS.err])").then(JSON.parse);
    T('ฎ0 ก่อนฉีดความผิดพลาด: ตลอดการเล่นทั้งชุดจนถึงตรงนี้ ตัวซ่อมของโลกปัจจุบันไม่ต้องซ่อมอะไรนอกจากรายการเสียงชีวิตตอนเริ่มเกม (ของเดิม) ไม่มีข้อผิดพลาดในระบบใหม่ทุกระบบ', fx0[1].every(t => /เสียงชีวิตของบ้าน/.test(t)) && fx0.slice(2).every(v => v === 0), fx0);
    TF0 = await G.mark();
    const cases = [
      ['ของค้างในตะกร้าทั้งที่อยู่นอกร้าน', "window.__MW.sys.shop.B.it.water=3", '/ของในตะกร้ามีได้เฉพาะตอนอยู่ในร้าน/'],
      ['สถานะอยู่ในร้านไม่ตรงกับตำแหน่ง', "window.__MW.sys.shop.SS.in=1", '/สถานะอยู่ในร้านตรงกับตำแหน่งจริง/'],
      ['สถานะงานไม่ตรงกับงานที่ทำ', "window.__MW.sys.job.J.k='cash'", '/ทำงานได้ทีละงาน/'],
      ['จุดส่งของค้างในโลกทั้งที่ไม่มีงาน', "W.push({z:'mw1',n:'จุดส่งของค้าง',x:S.x+9,y:S.y,npc:'mwdel',fk:1,fid:'mwdel',obj:1,mw:1})", '/จุดส่งของอยู่ในโลกเฉพาะตอนมีงานส่งของ/'],
      ['ขยะค้างในสวนทั้งที่ไม่มีงาน', "W.push({z:'mw1',n:'ขยะค้าง',x:S.x+9,y:S.y+3,npc:'mwlit',fk:1,fid:'mwlit99',obj:1,mw:1,lm:'ขยะ'})", '/ขยะอยู่ในสวนเฉพาะตอนทำงานเก็บขยะ/'],
      ['ชุดออกกำลังกายค้างเกินเวลา', "window.__MW.sys.life.L.ex={id:'stretch',end:Date.now()-20000}", '/ชุดออกกำลังกายไม่ค้างเกินเวลาของท่า/'],
      ['ป้ายปุ่ม V ในเมนูโทรศัพท์กลับเป็นของโลกผู้ฝึกตน', "MAIN.find(m=>m[1]==='KeyV')[0]='กินยา ฟื้นเลือดและปราณ (V)'", '/ป้ายปุ่ม V G S/'],
      ['ลูปเครื่องปรับอากาศค้างนอกร้าน', "window.__MW.sys.audio.F9.amb=1", '/ลูปเสียงเครื่องปรับอากาศดังเฉพาะตอนอยู่ในร้านสะดวกซื้อ/'],
      ['ค่าความอิ่มในเซฟเสีย', "S.mw.hun=NaN", '/ค่า ความอิ่มของร่างในโลกปัจจุบัน ในเซฟของโลกปัจจุบัน/'],
      ['ตัวรับปุ่ม Enter ของเคาน์เตอร์หาย', "delete NPC7.mwcash", '/เคาน์เตอร์ ตู้แช่ ชั้นวาง และมุมน้ำร้อนของร้านสะดวกซื้อ กด Enter ได้/'],
      ['ตัวรับปุ่ม Enter ของป้ายรับสมัครงานหาย', "delete NPCDO.mwjob", '/ป้ายรับสมัครงาน ที่ยืนแคชเชียร์ ป้ายเก็บขยะ จุดส่งของ และขยะ กด Enter ได้/'],
      ['ตัวรับปุ่ม Enter ของม้านั่งหาย', "delete NPC7.mwbench", '/จุดออกกำลังกาย ม้านั่ง และทางเดินรอบสวน กด Enter ได้/'],
    ];
    const bad = [];
    for (const [nm, inj, re] of cases) { const r = await RUN(inj, re); if (!(r.a.length >= 1 && r.b.length === 0 && r.fx.length >= 1)) bad.push([nm, r]) }
    TF1 = await G.mark();
    T('ฎ1 ฉีดความผิดพลาด 12 แบบใส่ร้านสะดวกซื้อ งาน การออกกำลังกาย ป้ายปุ่ม เสียง เซฟ และตัวรับปุ่ม Enter: ตัวตรวจเบื้องหลังจับได้ทุกแบบ ตัวซ่อมซ่อมทุกแบบ แล้วตัวตรวจว่าง', bad.length === 0, bad);
    const af = await Q(`JSON.stringify([Object.keys(window.__MW.sys.shop.B.it).length,window.__MW.sys.shop.SS.in,window.__MW.sys.job.J.k,W.filter(w=>w.npc==='mwdel'||w.npc==='mwlit').length,window.__MW.sys.life.L.ex,window.__MW.sys.body.labOk(),window.__MW.sys.audio.F9.amb,Number.isFinite(S.mw.hun),typeof NPC7.mwcash,typeof NPCDO.mwjob,typeof NPC7.mwbench])`);   // NPC7 = ตัวรับปุ่ม Enter (ฟังก์ชัน) NPCDO = คำกริยาที่เกมพูดตอนเดินถึง (ข้อความ)
    await setMw(G, { hun: hun0 }); await Q("(()=>{const M=window.__MW;M.G.forEach(r=>{r.bad=0});M.err=0;return 1})()"); await sleep(1200);
    T('ฎ2 หลังซ่อม สถานะของทุกระบบกลับเป็นปกติ (ตะกร้าว่าง ไม่มีงานค้าง ไม่มีจุดค้างในโลก ป้ายปุ่มถูก ค่าในเซฟถูก ตัวรับปุ่มกลับมา) ตัวตรวจเบื้องหลังว่าง', af === '[0,0,"",0,null,true,0,true,"function","string","function"]' && (await chk(G)).length === 0, [af, await chk(G)]);
  }

  // ---------- ญ. ออกจากโลกปัจจุบัน เซฟ และรุ่นเก่า ----------
  tl('ญ');
  {
    await setMw(G, { hun: 900, thi: 900, ene: 900 }); await Q("(()=>{const W0=window.__MW.sys.world;posAllow();S.x=W0.X0+346;S.y=W0.Y0+317;posNote();window.__MW.sys.job.J.nextOrd=0;return window.__MW.sys.job.delStart(window.__MW.sys.job.delOrder())})()"); await sleep(600);
    const k0 = await Q("JSON.stringify([window.__MW.sys.job.J.k,W.filter(w=>w.npc==='mwdel').length])");
    const m0 = await mw(G, ['cash', 'bag', 'fit', 'laps', 'jd', 'jc', 'jl', 'earn']);
    await G.tp(12300, 40323); await sleep(500); await key(G, 'Enter', 450); await key(G, 'Enter', 900); await sleep(2500);/* รอบ 217: ยืนบนช่องประตูมิติพอดี (รอบ 213 เป็นต้นมา ถ้ารถจอดติดตัว Enter ข้างจุดคือขึ้นรถ ยืนบนจุดคือใช้จุด) */
    const z = await st(G), k1 = await Q("JSON.stringify([window.__MW.sys.job.J.k,W.filter(w=>w.npc==='mwdel'||w.npc==='mwlit').length,window.__MW.sys.shop.B.n,window.__MW.sys.life.L.ex,window.__MW.sys.life.L.sit,window.__MW.sys.audio.F9.amb])");
    const lab = await Q(`JSON.stringify(MAIN.filter(m=>['KeyV','KeyG','KeyS'].includes(m[1])).map(m=>m[0]))`);
    let y = await hear(G, async () => { await key(G, 'g', 300) }); const sg = await st(G); await G.play();
    T('ญ1 กลับโลกผู้ฝึกตนระหว่างมีงานส่งของค้าง งานถูกเลิก จุดส่งของถูกเก็บ ไม่มีสถานะของชีวิตในเมืองค้าง ป้ายปุ่ม V G S กลับเป็นของโลกผู้ฝึกตน ปุ่ม G เปิดเควสต์ตามเดิม', k0 === '["del",1]' && z.z === 'v' && k1 === '["",0,0,null,null,0]' && lab === J(['จัดทักษะ', 'เควสต์', 'กินยา ฟื้นเลือดและปราณ (V)']) && sg.mode === 'menu' && sg.t !== 'งานในเมือง', [k0, z.z, k1, lab, sg.t]);
    const m1 = await mw(G, ['cash', 'bag', 'fit', 'laps', 'jd', 'jc', 'jl', 'earn']);
    T('ญ2 ออกจากโลกปัจจุบันแล้ว เงินสด ของในกระเป๋า สมรรถภาพ และสถิติงานของร่างยังอยู่ครบในเซฟ', J(m1) === J(m0), [m0, m1]);
    const old = await Q(`(()=>{const ST=window.__MW.sys.state.ST;const keep=JSON.parse(JSON.stringify(S.mw));['hun','thi','ene','nt','fit','fitD','fitG','cafD','cafN','laps','exn','jd','jc','jl','earn'].forEach(k=>{delete S.mw[k]});S.mw.bag={phone:1,wallet:1};const a=ST.audit(false);const d={hun:S.mw.hun,thi:S.mw.thi,ene:S.mw.ene,fit:S.mw.fit,earn:S.mw.earn,jd:S.mw.jd,nt:S.mw.nt>1e12};const bad=window.__MW.run('all').map(r=>r.id);S.mw=keep;return {a,d,bad}})()`);
    T('ญ3 เซฟของรอบ 208 (ยังไม่มีช่องของชีวิตในเมือง) เปิดด้วยรุ่นนี้ ได้ค่าเริ่มต้นของคนปกติครบทุกช่อง ไม่ถูกนับเป็นค่าเสีย กฎไม่ฟ้อง', old.a === 0 && J(old.d) === J({ hun: 800, thi: 800, ene: 900, fit: 350, earn: 0, jd: 0, nt: true }) && old.bad.length === 0, old);
    // รอบ 218: ของของร่างมี 369 ชนิด แต่กระเป๋า ตู้เย็น และช่องนับอื่นรับได้ช่องละไม่เกิน 64 ชนิด (ศูนย์กลางสถานะ BN) กรณีเต็มที่สุดที่เป็นไปได้จริง: กระเป๋า 64 ชนิดที่รหัสยาวที่สุดเต็มจำนวน ตู้เย็น 60 ชนิด ขวดที่เปิดแล้ว 64 ชนิด ของใช้ที่เปิดแล้วทุกชนิด งานทุกอาชีพ 9,999 ครั้ง ตัวเลขทุกช่องเต็มเพดาน
    const big = await Q(`(()=>{const o=JSON.parse(JSON.stringify(S.mw));const ST=window.__MW.sys.state.ST,M=window.__MW.sys,ks=Object.keys(ST.MWI).sort((a,b)=>b.length-a.length);o.bag={};ks.slice(0,ST.BN).forEach(k=>{o.bag[k]=ST.MWI[k].mx});o.fr={};ks.slice(0,60).forEach(k=>{o.fr[k]=ST.MWI[k].mx});o.op={};ks.slice(0,ST.BN).forEach(k=>{o.op[k]=ST.MWI[k].mx});o.us={};M.goods.ORD.filter(k=>M.goods.CAT[k].use).forEach(k=>{o.us[k]=M.goods.CAT[k].mx});o.jx={};M.career.JOBS.forEach(j=>{o.jx[j.id]=9999});['laps','exn'].forEach(k=>{o[k]=1e6});['jd','jc','jl'].forEach(k=>{o[k]=1e9});o.earn=1e12;o.cash=1e12;const bad=ST.KS.filter(k=>!ST.okv(k,o[k]));return {n:JSON.stringify(o).length,bad,bn:ST.BN,kinds:ks.length}})()`);
    T('ญ4 ข้อมูลของร่างในเซฟตอนทุกช่องเต็มเพดานที่เป็นไปได้จริง (กระเป๋า 64 ชนิด ตู้เย็น 60 ชนิด ทุกช่องนับเต็ม) ผ่านตัวตรวจทุกช่อง และยังไม่เกิน 4,000 ตัวอักษร', big.n > 0 && big.n <= 4000 && big.bad.length === 0 && big.bn === 64 && big.kinds === 369, big);
    await Q("(save(),1)"); await sleep(2500);
    const fx = await Q(`JSON.stringify([window.__MW.fix,window.__MW.log.filter(x=>/^ซ่อม/.test(x[1])&&!(x[0]>=${TF0}&&x[0]<=${TF1})).map(x=>x[1]),window.__MW.err,window.__MW.tellBad,window.__MW.sys.life.L.err,window.__MW.sys.shop.SS.err,window.__MW.sys.job.J.err,window.__MW.sys.audio.F9.err,window.__MW.sys.body.BS.err])`).then(JSON.parse);
    T('ญ5 หลังออกจากโลกปัจจุบันและบันทึก: นอกช่วงที่ฉีดความผิดพลาด ตัวซ่อมของโลกปัจจุบันไม่ต้องซ่อมอะไรนอกจากรายการเสียงชีวิตตอนเริ่มเกม (ของเดิม) ไม่มีข้อผิดพลาดในระบบใหม่ทุกระบบ', fx[1].every(t => /เสียงชีวิตของบ้าน/.test(t)) && fx.slice(2).every(v => v === 0), fx);
    const ms1 = await Q('JSON.stringify([window.__AUDIO.FOOT.miss,window.__AUDIO.FOOT.played])').then(JSON.parse);
    T('ญ7 ตลอดการเล่นทั้งชุด (เดินทุกพื้นของโลกปัจจุบัน ในร้าน ในสวน ในซอย) ทุกก้าวมีเสียงเท้า ตัวนับก้าวที่เงียบไม่เพิ่ม', ms1[0] === MISS0 && ms1[1] > 300, [MISS0, ms1]);
    const e1 = G.errs(), c1 = await chk(G), d1 = await dgh(G);
    T('ญ6 เครื่องหลักไม่มีข้อผิดพลาดในคอนโซล ตัวตรวจเบื้องหลังและตัวตรวจตอนเริ่มว่างหลังเล่นครบทุกอย่าง', e1.length === 0 && c1.length === 0 && d1.length === 0, [e1, c1, d1]);
  }
  if (roamN) console.log('หมายเหตุ: กรองตัวตรวจ อสูรเดินเตร่ (ตัวจับเวลาของโลกเดิม) ' + roamN + ' ครั้ง');
  const bad = done('รอบ 209 ชีวิตในเมืองของโลกปัจจุบัน');
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ชุดทดสอบพัง', e); process.exit(3) });
