// รอบ 402: รถใหม่ 8 คัน (รถพ่วง 18 ล้อ สิบล้อ กระบะ V8 รถซิ่ง ซูเปอร์คาร์ หกสูบนอน V12 เก๋งแต่งท่อ) เช่า ขึ้นรถ สตาร์ท เร่ง เสียงหลายชั้นตามรอบจริง คนข้างทางได้ยิน รับงานได้เงินตามขนาดรถ
// ใช้: node tools/tests-r209/r402/t_car402.js index.html   ผู้เล่น 2 คน กดปุ่มจริง โครงคัดลอกจาก r249/t_car249.js รถพ่วงรับงานจริงทั้งเส้นทาง คันอื่นย้ายจุดรับและที่หมายมาที่รถจอด
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, key, hear, wait, pick, playMode, menuAt, tp, tx, sl, ac, rules, chk, badSay, sleep } = require('../r218/lib218');
const PH = 'window.__MW.sys.phone', CR = 'window.__MW.sys.car';
// [ชื่อขึ้นต้นในเมนู ราคา เสียงสตาร์ท ชนิดงาน ค่าจ้างต่ำสุด]
const NEW = [[9, 'รถพ่วง 18 ล้อ', 2000, 'r_mwcqas_1', 'cargo', 1000], [10, 'รถสิบล้อดัมพ์', 1200, 'r_mwcbss_1', 'cargo', 600], [11, 'รถกระบะ V8', 560, 'r_mwcqcs_1', 'cargo', 200], [12, 'รถซิ่ง V8', 1350, 'r_mwcqds_1', 'pax', 45],
  [13, 'ซูเปอร์คาร์ V8', 2600, 'r_mwcqes_1', 'parcel', 50], [14, 'รถสปอร์ตเครื่องหกสูบนอน', 1800, 'r_mwcqfs_1', 'parcel', 50], [15, 'รถสปอร์ตหรู V12', 2200, 'r_mwcqgs_1', 'pax', 50], [16, 'รถเก๋งแต่งท่อ', 600, 'r_mwcqhs_1', 'pax', 45]];
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r402/t_car402.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['คนขับรถพ่วง', 'r402a@test.x'], ['คนยืนข้างลานรถ', 'r402b@test.x']]); const A = X[0], B = X[1];
  const ALL = [], SND = [], ACT = []; const hearA = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  const grab = async () => { (await sl(A)).forEach(x => SND.push(x)); (await ac(A)).forEach(x => ACT.push(x)) }, clr = async () => { await grab(); SND.length = 0; ACT.length = 0 };
  const hw = async (cond, ms) => { let ok = false; await hearA(async () => { ok = await wait(A, cond, ms) }, 300); return ok };
  const cs = () => A.ev(`(()=>{const c=${CR},C=c.C,D=${PH}.DV;return {has:!!C.has,t:C.t,on:!!C.on,eng:!!C.eng,rpm:Math.round(C.rpm||0),v:+(C.v||0).toFixed(2),ev:c.EV.v?[c.EV.v.n,c.EV.v.bus,c.EV.v.s&&c.EV.v.s.lays?c.EV.v.s.lays():null]:null,mx:Object.assign({},c.MX),cash:window.__MW.sys.state.ST.get('cash'),don:D.on,ph:D.acc?D.acc.ph:'',n:D.n,got:D.got}})()`);
  const health = async () => { const r = await rules(A), c = await chk(A), e = await A.ev(`(window.__MW.E.phone|0)+(window.__MW.E.car|0)+(window.__MW.E.audio|0)`); return { ok: r.bad.length === 0 && r.err === 0 && c.length === 0 && e === 0, r, c, e } };
  const board = async () => { await sleep(2500); const dc = await A.ev(`${CR}.doorCell()`); await A.ev(`(walk=false,posAllow(),S.x=${dc[0]},S.y=${dc[1]},posNote(),mode='play',mn=null,1)`); await sleep(400); await hearA(() => key(A, 'Enter', 1800), 300) };
  const UA = await A.ev('HOOK.vc().MP.auth.currentUser.uid');
  await tp(A, 519, 321); await tp(B, 484, 333); await sleep(800); await tx(A, 'd.cash=90000;d.hun=900;d.thi=900;d.ene=900;d.crT=0;d.crE=0');
  // ---------- ก ตารางรถและเสียง ----------
  const tb = await A.ev(`(()=>{const c=${CR},o=[];for(let i=9;i<17;i++){const t=c.CT[i];o.push({k:t.k,ml:t.ml.length,up:t.ml.every((q,j)=>!j||q[1]>t.ml[j-1][1]),enc:[0,.25,.5,.75,1].every(q=>{const r=t.id+(t.rd-t.id)*q,d=c.crDec('cr'+c.crEnc(i,r));return !!d&&d[0]===t&&Math.abs(d[1]-q*9)<.2})})}const w=c.CT[9].ml;return {o,n:c.CT.length,mix:[600,1000,1260,1500,1802,2100].map(r=>c.mlW(w,r,()=>true).map(x=>+x.toFixed(2))),self:c.selfT(),pself:${PH}.selfT(),bad:['crzz','crh0','cr9','cr9_'].every(x=>c.crDec(x)===null)}})()`);
  T('ก1 ตารางรถมี 17 คัน รถใหม่ทุกคันมีเสียงเครื่องหลายชั้นเรียงตามรอบ รหัสเสียงที่ส่งให้คนรอบตัวถอดกลับได้ตรง รหัสเสียไม่นับ', tb.n === 17 && tb.o.every(x => x.ml >= 3 && x.up && x.enc) && tb.bad, tb);
  T('ก2 เสียงเครื่องดังทีละชั้น ไขว้กันเฉพาะช่วงแคบ กำลังรวมคงที่', tb.mix.every(w => Math.abs(w.reduce((a, b) => a + b * b, 0) - 1) < .03) && tb.mix[0][0] === 1 && tb.mix[5][2] === 1, tb.mix);
  T('ก3 ข้อทดสอบตัวเองของรถและโทรศัพท์ผ่านทุกข้อ', tb.self.length === 0 && tb.pself.length === 0, { s: tb.self, p: tb.pself });
  // ---------- ข ทุกสาขาจอดรถใหญ่ได้ ----------
  const bay = await A.ev(`(()=>{const c=${CR},W0=window.__MW.sys.world,o=[];const D=window.__MW.sys.dist,B=[{n:W0.RC.n,ox:W0.X0,oy:W0.Y0,R:W0.RC}].concat(D&&D.RCB||[]);B.forEach(b=>{[9,10].forEach(t=>{const n=(b.R.bays||[]).filter(q=>{const x=b.ox+q[0],y=b.oy+q[1],s=c.bodyOf(x,y,0,[[x,y,0]],c.CT[t]);return s.every(z=>c.carOk(z[0],z[1]))&&c.lotHas(s)&&!!c.doorOf(x,y,0,c.CT[t],s)}).length;o.push([b.n,t,n,(b.R.bays||[]).length])})});return o})()`);
  T('ข1 ร้านเช่ารถทุกสาขามีช่องที่รถพ่วง 18 ล้อและรถสิบล้อจอดได้พอ', bay.length >= 4 && bay.every(b => b[2] >= 5), bay);
  // ---------- ค ทุกคัน เช่า ขึ้น สตาร์ท เร่ง รับงาน ----------
  const PAY = {};
  const ONLY = +(process.env.IPO_ONLY402 || 0);/* ลองคันเดียว ใช้ตอนหาเหตุเท่านั้น ด่านรันครบทุกคัน */
  for (const [ix, nm, pr, st, kd, mn] of NEW) { if (ONLY && ix !== ONLY) continue;
    const L = 'ค' + ix; await playMode(A); await tp(A, 519, 321); await sleep(500); await A.ev(`(${CR}.C.has&&${CR}.expire(),1)`); await sleep(900); await tx(A, 'd.cash=90000;d.hun=900;d.thi=900;d.ene=900');
    await menuAt(A); const c0 = (await cs()).cash; const pk = await pick(A, new RegExp('^' + nm)); const yR = await hearA(() => pick(A, /^เช่า 1 วัน/), 600); let c = await cs();
    T(L + 'ก ' + nm + ' เช่า 1 วัน จ่ายเงินตรงราคา รถมาจอดในช่องรับรถ', c.has && c.t === ix && c.cash === c0 - pr, { c, c0, yR, pk: pk && pk.t });
    await clr(); await board(); await grab(); c = await cs(); const on = c.on, dr = await A.ev(`${CR}.CT[${ix}].dr`), dS = SND.includes(dr[1]), dA = ACT.includes(dr[3]);
    await clr(); await hearA(() => key(A, '3', 1200), 300); await grab(); await sleep(ix === 10 ? 6000 : 4200); c = await cs();
    const sO = SND.includes(st), sA = ACT.includes('mwrcs' + ix), ev0 = c.ev, rv = await B.ev(`(()=>{const c=${CR},L=Array.from(c.RV.values()),r=L.find(v=>v&&v.T&&v.T.k===c.CT[${ix}].k);return {n:L.length,l:r&&r.s&&r.s.lays?r.s.lays():null,k:r&&r.T?r.T.k:''}})()`);
    T(L + 'ข ขึ้นรถได้ยินประตู กด 3 ได้ยินเสียงสตาร์ทและเสียงเครื่องของรุ่นนี้ คนข้างลานได้ยินเครื่องเดียวกัน', on && dS && dA && c.eng && sO && sA && !!ev0 && Array.isArray(ev0[2]) && ev0[2].length >= 1 && rv.n >= 1 && Array.isArray(rv.l) && rv.l.length >= 1, { on, dS, dA, c, sO, sA, rv, SND: SND.slice(-8), ACT: ACT.slice(-8) });
    // เหยียบคันเร่งขณะเกียร์ว่าง รอบขึ้น เสียงเปลี่ยนชั้น
    const r0 = c.rpm; let top = 0, ly = new Set(ev0 && ev0[2] || []); await A.page.keyboard.down('ArrowUp'); for (let i = 0; i < 24; i++) { await sleep(120); const q = await cs(); top = Math.max(top, q.rpm); (q.ev && q.ev[2] || []).forEach(z => ly.add(z)) } await A.page.keyboard.up('ArrowUp'); await sleep(400);
    T(L + 'ค เหยียบคันเร่งเกียร์ว่าง รอบเครื่องขึ้นและเสียงไต่ขึ้นชั้นถัดไป', top > r0 * 1.4 && ly.size >= 2, { r0, top, ly: [...ly] });
    if (ix === 9) {/* คนนั่งข้างในได้ยินเครื่องของรถพ่วงไต่ตามรอบเหมือนคนขับ */
      const sd = await B.ev(`(()=>{const c=${CR},o=c.RN.cars.get(${JSON.stringify(UA)}),q=o&&c.exitCell(o);return q?[q[0]-12000,q[1]-40000]:null})()`); let rd = 0, pk2 = null; const lB = new Set(); let b0 = 0, b1 = 0;
      if (sd) { await tp(B, sd[0], sd[1]); await sleep(400); await playMode(B); await key(B, 'Enter', 700); pk2 = await pick(B, /^ขึ้นรถ/); rd = await wait(B, `${CR}.RD.on===1`, 8000); await sleep(1500) }
      const pvq = () => B.ev(`(()=>{const v=${CR}.PV.v;return v?[v.s.lays?v.s.lays():[],v.s.playbackRate.value]:null})()`); const q0 = await pvq(); b0 = q0 ? q0[1] : 0; await playMode(A); await A.page.keyboard.down('ArrowUp'); for (let i = 0; i < 24; i++) { await sleep(120); const q = await pvq(); if (q) { b1 = Math.max(b1, q[1]); q[0].forEach(z => lB.add(z)) } } await A.page.keyboard.up('ArrowUp'); await sleep(300);
      await playMode(B); for (let i = 0; i < 3 && await B.ev(`${CR}.RD.on`); i++) await key(B, 'Escape', 1200); const off9 = await B.ev(`[${CR}.RD.on,!!${CR}.PV.v]`); await tp(B, 484, 333);
      T(L + 'ซ ผู้เล่นอีกคนนั่งข้างคนขับรถพ่วง ได้ยินเสียงเครื่องไต่ตามรอบขึ้นหลายชั้น ลงรถแล้วเสียงในรถปิด', !!rd && b1 > b0 * 1.3 && lB.size >= 2 && !off9[0] && !off9[1], { sd, rd, pk2: pk2 && (pk2.t || pk2), b0, b1, lB: [...lB], off9 });
    }
    // งาน
    await playMode(A); await key(A, 'c', 450); await pick(A, /^แอปงานขับรถ/); await hearA(() => pick(A, /^เปิดรับงาน/), 500); await playMode(A); await A.ev(`(${PH}.DV.far=0,${PH}.DV.next=0,1)`);
    const ok = await wait(A, `!!${PH}.DV.off`, 40000), off = await A.ev(`${PH}.DV.off?${PH}.DV.off.j:null`); PAY[ix] = off && off.fare;
    T(L + 'ง เปิดรับงานในแอปงานขับรถ ได้งานชนิดที่ตรงกับรถ ค่าจ้างตามขนาดรถ', ok && !!off && off.kd === kd && off.fare >= mn && off.fare <= 20000, { ok, off });
    if (off) {
      await playMode(A); await key(A, 'c', 450); await hearA(() => pick(A, /^มีงานขับรถรอกดรับ/), 500);
      if (ix === 9) {/* รถพ่วงรับงานจริง ขับเองไปจุดรับและที่หมายตามถนน */
        await playMode(A); await key(A, 'c', 450); await hearA(() => pick(A, /^นำทางไปจุดรับ/), 800); const g1 = await hw(`(${PH}.DV.acc&&${PH}.DV.acc.ph==='ride')||${PH}.DV.n>0`, 420000); const at1 = await cs();
        await playMode(A); await key(A, 'c', 450); await hearA(() => pick(A, /^นำทางไปส่ง/), 800); const c1 = at1.cash, g2 = await hw(`!${PH}.DV.acc&&${PH}.DV.n>=1`, 420000); await sleep(1500); c = await cs();
        T(L + 'จ รถพ่วงขับตามถนนไปจุดรับและที่หมายได้จริง ส่งของถึงที่ ได้ค่าขนส่งครบ', g1 && g2 && c.cash === c1 + off.fare, { g1, g2, at1, c, fare: off.fare, say: ALL.slice(-12) });
      } else {
        await A.ev(`(()=>{const a=${PH}.DV.acc;if(a){a.j.p.x=S.x;a.j.p.y=S.y;if(Math.max(Math.abs(a.j.d.x-S.x),Math.abs(a.j.d.y-S.y))<60)a.j.d.x=S.x+200}return 1})()`);
        const g1 = await hw(`${PH}.DV.acc&&${PH}.DV.acc.ph==='ride'`, 60000), b3 = await cs(); await A.ev(`(()=>{const a=${PH}.DV.acc;if(a){a.j.d.x=S.x;a.j.d.y=S.y}return 1})()`);
        const g2 = await hw(`!${PH}.DV.acc&&${PH}.DV.n===${b3.n + 1}`, 60000); await sleep(1000); c = await cs();
        T(L + 'จ ทำงานเสร็จ ได้เงินสดครบตามค่าจ้าง', g1 && g2 && c.cash === b3.cash + off.fare, { g1, g2, b3, c, fare: off.fare });
      }
    }
    await A.ev(`(${PH}.dvOff('ทดสอบ'),1)`); await playMode(A); await clr(); const e9 = (await cs()).eng; if (e9) await hearA(() => key(A, '3', 1200), 300); await sleep(900); await grab(); c = await cs();
    T(L + 'ฉ กด 3 ดับเครื่อง ได้ยินเสียงดับเครื่อง เสียงเครื่องทุกชั้นปิดหมด', !c.eng && SND.some(x => /^r_lnc\do_1$|^r_mwcqfp_1$|^r_lnc\dp_1$/.test(x)) && ACT.includes('mwrcp' + ix) && !c.ev && c.mx.err === 0, { c, SND, ACT });
    if (ix === 9) { await clr(); await hearA(() => key(A, '4', 1500), 300); await grab(); T(L + 'ช กด 4 แตรลมของรถพ่วง คนรอบตัวได้ยิน', SND.includes('r_mwcqah_1') && ACT.includes('mwrchr'), { SND, ACT }) }
    await hearA(() => key(A, 'Escape', 1500), 300);
  }
  T('ง1 รถใหญ่กว่าได้เงินมากกว่า รถพ่วงมากสุด รองลงมาสิบล้อ แล้วกระบะ V8', PAY[9] > PAY[10] && PAY[10] > PAY[11], PAY);
  const nz = await A.ev(`(()=>{const c=${CR},N=NEWS.filter(n=>n&&n.gd==='r402');return {n:N.length,b:N[0]?N[0].b.length:0,g:typeof (window.__GOPEN||{}).r402,d:!!(window.__GDX||[]).find(x=>x&&x[0]===c.TT402),crT:window.__MW.sys.state.ST.get('crT')}})()`);
  T('ง2 ข่าวรอบ 402 หนึ่งฉบับ มีคู่มือ เซฟเก็บรถคันที่ 17 ได้', nz.n === 1 && nz.b === 5 && nz.g === 'function' && nz.d && nz.crT === 17, nz);
  await A.ev(`(${CR}.expire(),1)`); await sleep(3500); const hl = await health(), bs = badSay(ALL), mx = (await cs()).mx;
  T('จบ1 ตัวกันทุกข้อผ่าน ไม่มีข้อผิดพลาด ไม่มีเสียงเครื่องค้าง ไม่มีข้อความเสีย', hl.ok && bs.length === 0 && mx.err === 0 && mx.lay === 0 && ALL.every(t => !/undefined|NaN/.test(t)), { hl, bs, mx });
  await H.close(); process.exit(done('รอบ 402 รถใหม่ 8 คัน') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
