// รอบ 234: เสียงของตลาดนัดรื่นรมย์ (ผู้บงการสั่ง 18 ธ.ค. 2569 06:08 เสียงมีอยู่แล้วในชุดเสียงที่ส่งมา และ 06:16 ทำต่อเลย)
// ใช้: node r234/t_marketsnd234.js ไฟล์เกม   ใช้เวลาราว 4 นาที ต้องได้ 28 ข้อ
// ทดสอบแบบผู้เล่นจริงเท่าที่ทำได้: ยืนตามจุดจริง กด Enter ซื้อจริง ฟังข้อความที่ตัวอ่านหน้าจออ่าน ดูเสียงที่เกมสั่งเล่นจริง (ตัวจด __SL ของ lib218) ชั้นลูปจริงของตัวเล่นเสียง (BED.L.mwmk) และเวลาที่เสียงเงินถูกเลื่อน
// ข้อจำกัด: เครื่องทดสอบไม่มีหูคน ข้อทดสอบยืนยันว่าเล่นไฟล์ไหน เมื่อไร ดังเท่าไร ไม่ได้ยืนยันว่าเสียงในไฟล์ฟังเป็นอย่างไร (ดูรายงานรอบ 234 ข้อ ยังไม่ได้ทดสอบ)
const { T, done } = require('../r201/lib');
const { boot, key, hear, wait, pick, playMode, menuAt, tp, pos, g, setv, tx, sl, rules, chk, badSay, sleep, J, L } = require('../r218/lib218');
const MK = 'window.__MW.sys.market', W0 = 'window.__MW.sys.world', A9 = 'window.__MW.sys.audio', TMQ = 'window.__MW.sys.time';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r234/t_marketsnd234.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['คนฟังเสียงตลาด', 'm234a@test.x']]); const A = X[0];
  const hearA = (f, ms) => hear(A, f, ms);
  const unlock = () => wait(A, `!${MK}.MK.lock||${MK}.MK.lock<=Date.now()`, 8000);
  const at = async k => { const a = await A.ev(`${MK}.stRow(${J(k)})`); await tp(A, a[1], a[2]); await sleep(350) };
  const bag = async id => ((await g(A, 'bag')) || {})[id] | 0;
  const gclock = async (h, mi) => { const q = await A.ev(`(()=>{const T=${TMQ};return {p:T.parts(),r:T.RATE}})()`); const d = (((h * 3600 + mi * 60) - (q.p.h * 3600 + q.p.mi * 60 + q.p.s)) % 86400 + 86400) % 86400; await L.clockOff(A, Math.round(d * 1000 / q.r) + 50); await sleep(500); return A.ev(`${TMQ}.parts()`) };
  const amb = () => A.ev(`(()=>{const M=${MK},b=window.__AUDIO.BED.L.mwmk;return {on:M.AMB.on,g:M.AMB.g,pan:M.AMB.pan,d:M.mkDist(),n:M.openList(M.tNow()).length,bed:b&&b.name?String(b.name):'',err:M.AMB.err,ind:${W0}.indoorNow(),med:window.__AUDIO.med?window.__AUDIO.med():1}})()`);
  const ambAt = async (l, t, ms) => { await tp(A, l, t); await sleep(ms || 1300); return amb() };
  const cl = (a, b, e) => Math.abs(a - b) <= (e || .004);
  // ตัวจดเวลาที่เสียงเงินถูกเลื่อน (วินาที) ดักที่ทางเข้าเดียวกับที่ระบบตลาดเรียก
  await A.ev(`(()=>{const a=${A9},c=a.cash;window.__D234=[];a.cash=function(m,d){window.__D234.push(+d||0);return c(m,d)};return 1})()`);
  const dly = () => A.ev('window.__D234.splice(0,window.__D234.length)');
  const buy = async (k, re) => { await unlock(); await at(k); await sl(A); await dly(); const m = await menuAt(A); const t0 = Date.now(); let r; const y = await hearA(async () => { r = await pick(A, re) }, 500); const s = await sl(A), d = await dly(), lock = await A.ev(`${MK}.MK.lock-Date.now()`), lvn = await A.ev(`${MK}.LV.next-${MK}.MK.lock`); await unlock(); await playMode(A); return { r, y, s, d, lock, lvn, m, ms: Date.now() - t0 } };
  const ck = (o, grp) => { const i = o.s.indexOf('g:' + grp), j = o.s.findIndex(n => /^i:mwbill#|^g:mwcoin$/.test(n)); return i >= 0 && j > i && o.s.filter(n => /^g:mwmk/.test(n)).length === 1 };
  const none = o => !o.s.some(n => /^g:mwmk/.test(n)) && o.s.some(n => /^i:mwbill#|^g:mwcoin$/.test(n)) && o.d.length === 1 && o.d[0] === 0;
  // ---------- ก ไฟล์เสียงและตาราง ----------
  let r = await A.ev(`(()=>{const U=window.__AUDIO,a=${A9},M=${MK},L=a.F34();return {n:L.length,url:L.every(n=>!!U.KN.url[n]&&!!U.KN.bytes[n]),by:L.every(n=>/^ชุดเสียงที่ผู้บงการส่งมา ไฟล์ [a-z0-9_]+ ใช้เป็น.* รอบ 234$/.test(String(U.KNBY[n]||''))),dur:Math.round(L.reduce((s,n)=>s+(+U.KN.dur[n]||0),0)*100)/100,lp:U.KN.lp['r_mwmkamb_1'],lp2:L.filter(n=>U.KN.lp[n]).length,tot:U.KN.n,f9:a.F9R().length,f21:a.F21().length,self:M.selfT(),grp:['mwmkamb','mwmkfry','mwmkboil','mwmkcut','mwmkpour'].map(q=>a.GRP9[q]?a.GRP9[q][0]:0),other:/li${''}fe\\s*in\\s*na${''}ture|ca${''}fe\\s*ty${''}coon/i.test(L.map(n=>U.KNBY[n]).join(' '))}})()`);
  T('ก1 เสียงตลาดนัด 12 ไฟล์ฝังในชุดเสียงหลัก มีที่มาและป้ายรอบ 234 ทุกไฟล์ ความยาวรวมไม่เกิน 40 วินาที มีลูปไฟล์เดียวคือบรรยากาศ ไม่มีชื่อเกมอื่นในที่มา', r.n === 12 && r.url && r.by && r.dur > 15 && r.dur <= 40 && Array.isArray(r.lp) && r.lp2 === 1 && !r.other && r.grp.join() === '1,3,4,3,1', r);
  T('ก2 ชุดเสียงเดิมไม่ถูกปน: เสียงชีวิตในเมืองยังนับ 40 ไฟล์ เสียงร้านกาแฟยังนับ 14 ไฟล์ ข้อทดสอบตัวเองของตลาดผ่านทุกข้อ', r.f9 === 40 && r.f21 === 14 && r.self.length === 0, { f9: r.f9, f21: r.f21, self: r.self });
  r = await A.ev(`(()=>{const M=${MK};return {a:M.ckOf('kamp'),b:M.ckOf('kfkp'),c:M.ckOf('kens'),d:M.ckOf('khsp'),e:M.ckOf('kict'),f:M.ckOf('kitp'),g:M.ckOf('kkst'),h:M.ckOf('khmp'),i:M.ckOf('ไม่มี'),n:Object.keys(M.CKI).length,dup:Object.values(M.CKI).filter(v=>v==='ซ้ำ').length,life:Object.keys(M.LIFE).length}})()`);
  T('ก3 เสียงทำอาหารตรงกับของจริง: หมูปิ้ง ส้มตำ แตงโมปั่น และน้ำมะพร้าวไม่มีเสียงทำอาหาร (ไม่มีเสียงเตาถ่าน ครก เครื่องปั่น) กะเพราเสียงทอด ก๋วยเตี๋ยวเสียงน้ำเดือด สับปะรดเสียงหั่น ชาไทยเสียงเทน้ำ', r.a === '' && r.b === 'mwmkfry' && r.c === 'mwmkboil' && r.d === 'mwmkcut' && r.e === 'mwmkpour' && r.f === '' && r.g === '' && r.h === '' && r.i === '' && r.n === 45 && r.dup === 0 && r.life === 8, r);
  // ---------- ข บรรยากาศผู้คน ----------
  let c0 = await gclock(12, 2);
  await setv(A, 'cash', 900); await tx(A, 'd.bag=window.__MW.sys.state.ST.BAG0();d.hun=300;d.thi=300;d.ene=500');
  let far = await ambAt(380, 300, 1500);
  T('ข1 เที่ยงวัน อยู่ห่างขอบตลาดเกิน 45 ก้าว ไม่มีเสียงบรรยากาศตลาด ชั้นลูปของตลาดว่าง', c0.h === 12 && far.d > 45 && far.on === 0 && far.g === 0 && far.bed === '', far);
  await tp(A, 450, 290); await wait(A, `${MK}.AMB.on===1`, 9000); let mid = await ambAt(450, 290, 900);
  T('ข2 เดินเข้ามาห่างขอบตลาด 23 ก้าว เริ่มได้ยินบรรยากาศผู้คน ชั้นลูปเล่นไฟล์บรรยากาศตลาดจริง ความดังตรงสูตรตามระยะและจำนวนแผงที่เปิด', mid.on === 1 && mid.bed === 'r_mwmkamb_1' && cl(mid.d, 23, .01) && mid.n === 9 && cl(mid.g, .34 * Math.pow(1 - 23 / 45, 1.6) * 1 * mid.med) && mid.err === 0, mid);
  let edge = await ambAt(450, 310), ins = await ambAt(450, 330);
  T('ข3 ยิ่งเข้าใกล้ยิ่งดัง ดังที่สุดเมื่ออยู่ในตลาด (0.34 ของเต็ม ไม่เกินเพดาน) เสียงอยู่กลางเมื่ออยู่ในตลาด', edge.g > mid.g && ins.g > edge.g && cl(ins.g, .34 * ins.med) && ins.d === 0 && ins.pan === 0 && ins.bed === 'r_mwmkamb_1', { mid: mid.g, edge: edge.g, ins });
  await A.ev('(S.f=0,1)'); let west = await ambAt(425, 330), east = await ambAt(475, 330);
  T('ข4 หันหน้าไปทางเหนือ ยืนทางตะวันตกของตลาดได้ยินเสียงตลาดทางขวา ยืนทางตะวันออกได้ยินทางซ้าย', west.on === 1 && east.on === 1 && west.pan > .3 && east.pan < -.3 && Math.abs(west.pan) <= .8 && Math.abs(east.pan) <= .8, { west, east });
  let cf = await A.ev(`(()=>{const W=${W0},p=W.CAF.plot,sx=S.x,sy=S.y;let o=null;for(let t=p[1];t<=p[3]&&!o;t++)for(let l=p[0];l<=p[2]&&!o;l++){S.x=W.X0+l;S.y=W.Y0+t;if(W.indoorNow()&&!window.__MW.blk(S.x,S.y))o=[l,t]}S.x=sx;S.y=sy;return o})()`);
  let inc = cf ? await ambAt(cf[0], cf[1], 1500) : null;
  T('ข5 อยู่ในร้านกาแฟข้างตลาด (ในอาคาร) เสียงผู้คนของตลาดเบาลงเหลือ 15 ส่วนใน 100 ของข้างนอกที่ระยะเดียวกัน', !!inc && inc.ind === true && inc.d < 45 && cl(inc.g, .34 * Math.pow(Math.max(0, 1 - inc.d / 45), 1.6) * .15 * inc.med, .003) && (inc.g > .003 ? inc.on === 1 : inc.on === 0), { cf, inc });
  await ambAt(450, 330, 1000); await A.ev('(ambOn=false,1)'); await sleep(900); let off = await amb(); await A.ev('(ambOn=true,1)'); await sleep(1300); let on2 = await amb();
  T('ข6 ปิดเสียงบรรยากาศของเกม เสียงตลาดหยุดและชั้นลูปว่าง เปิดกลับแล้วดังเหมือนเดิม', off.on === 0 && off.g === 0 && off.bed === '' && on2.on === 1 && on2.bed === 'r_mwmkamb_1' && cl(on2.g, ins.g), { off, on2 });
  // ---------- ค เสียงทำอาหารตอนซื้อ (เที่ยงวัน) ----------
  r = await A.ev(`(()=>{const U=window.__AUDIO;return ${A9}.F34().filter(n=>!U.KN.buf[n])})()`);
  T('ค1 ยืนในตลาดแล้ว ไฟล์เสียงของตลาดทั้ง 12 ไฟล์ถอดรหัสพร้อมเล่น (ตัวถอดรหัสของเบราว์เซอร์เปิดไฟล์ได้ทุกไฟล์)', r.length === 0, r);
  let f0 = await A.ev(`({n:${A9}.F9.n,e:${A9}.F9.err,m:${A9}.AS.miss})`);
  let o = await buy('mwmkf', /^ข้าวกะเพราหมูสับไข่ดาว กล่องละ 60 บาท/);
  T('ค2 ร้านอาหารตามสั่ง ซื้อข้าวกะเพรา ได้ยินเสียงทอดในกระทะก่อน เสียงเงินเลื่อนไปหลังเสียงทอดจบ (1.15 วินาที) ไม่ดังทับกัน ได้ของ เงินถูกหัก 60 บาท', !o.r.err && ck(o, 'mwmkfry') && o.d.length === 1 && cl(o.d[0], 1.15) && await bag('kfkp') === 1 && await g(A, 'cash') === 840 && o.y.some(t => /^เจ้าซื้อข้าวกะเพราหมูสับไข่ดาว 1 กล่อง จ่ายเงินสด 60 บาท/.test(t)) && badSay(o.y).length === 0, o);
  T('ค3 หลังซื้อไปแล้วราว 1 วินาที ตัวรอของแผงยังรออยู่ให้เสียงทอดและเสียงเงินจบ ไม่เกิน 4 วินาที และเสียงทำอาหารของแผงรอบถัดไปเว้นหลังจากนั้นอย่างน้อย 1.5 วินาที', o.lock > 700 && o.lock <= 3900 && o.lvn >= 1500, { lock: o.lock, lvn: o.lvn });
  o = await buy('mwmke', /^ก๋วยเตี๋ยวหมูน้ำใส ถ้วยละ 50 บาท/);
  T('ค4 ร้านก๋วยเตี๋ยว ซื้อก๋วยเตี๋ยวหมูน้ำใส ได้ยินเสียงน้ำเดือดก่อน แล้วเสียงเงิน', !o.r.err && ck(o, 'mwmkboil') && cl(o.d[0], .75) && await bag('kens') === 1 && await g(A, 'cash') === 790, o);
  o = await buy('mwmkh', /^สับปะรดหั่นชิ้น ถุงละ 20 บาท/); let o2 = await buy('mwmkh', /^น้ำมะพร้าวน้ำหอม ลูกละ 35 บาท/);
  T('ค5 รถเข็นผลไม้ ซื้อสับปะรดหั่นชิ้นได้ยินเสียงมีดหั่นก่อนเสียงเงิน ซื้อน้ำมะพร้าวทั้งลูกไม่มีเสียงทำอาหาร เสียงเงินดังทันที', !o.r.err && ck(o, 'mwmkcut') && cl(o.d[0], .98) && !o2.r.err && none(o2) && await bag('khsp') === 1 && await bag('khmp') === 1 && await g(A, 'cash') === 735, { o, o2 });
  await unlock(); await at('mwmki'); await sl(A); await dly(); await menuAt(A); let y = await hearA(async () => { r = await pick(A, /^ชาไทยโบราณเย็น แก้วละ 25 บาท/) }, 400); let lk = await A.ev(`${MK}.MK.lock-Date.now()`);
  let y2 = await hearA(async () => { await key(A, 'Enter', 300) }, 500); let s = await sl(A), d = await dly();
  T('ค6 แผงน้ำชง ซื้อชาไทยโบราณเย็น ได้ยินเสียงเทน้ำลงแก้วก่อน เสียงเงินเลื่อน 2.56 วินาที กด Enter ซ้ำทันทีไม่ซื้อซ้อน ไม่มีเสียงซ้อน เกมบอกให้รอ', !r.err && s.filter(n => n === 'g:mwmkpour').length === 1 && d.length === 1 && cl(d[0], 2.56) && lk > 2500 && lk <= 3900 && await bag('kict') === 1 && await g(A, 'cash') === 710 && y2.some(t => /กำลังทอนเงินและหยิบของให้อยู่/.test(t)), { r, s, d, lk, y, y2 });
  await unlock(); await playMode(A); o = await buy('mwmki', /^แตงโมปั่น แก้วละ/);
  T('ค7 ซื้อแตงโมปั่น ไม่มีเสียงทำอาหาร (ยังไม่มีเสียงเครื่องปั่นจริง ไม่เอาเสียงอื่นมาแทน) เสียงเงินดังทันที', !o.r.err && none(o) && await bag('kitp') === 1, o);
  let f1 = await A.ev(`({n:${A9}.F9.n,e:${A9}.F9.err,m:${A9}.AS.miss})`);
  T('ค8 ตัวเล่นเสียงเล่นเสียงทำอาหารครบทุกครั้ง ไม่มีเสียงที่เล่นไม่สำเร็จ ไม่มีข้อผิดพลาดของตัวเล่นเสียง', f1.e === f0.e && f1.m === f0.m && f1.n - f0.n >= 4, { f0, f1 });
  // ---------- ง เสียงทำอาหารของแผง (ดังจากตำแหน่งแผง) ----------
  await unlock(); await at('mwmkf'); await sl(A); await A.ev(`(${MK}.LV.next=0,${MK}.LV.last='',1)`); const n0 = await A.ev(`${MK}.LV.try`); await sleep(11500); s = (await sl(A)).filter(n => /^a:mwmk/.test(n)); const n1 = await A.ev(`${MK}.LV.try`); let lv = await A.ev(`({n:${MK}.LV.n,err:${MK}.LV.err,list:${MK}.lifeList(${MK}.tNow()).map(c=>c.k)})`);
  T('ง1 ยืนที่ร้านอาหารตามสั่งตอนเที่ยง ได้ยินเสียงทำอาหารของแผงใกล้ตัวที่เปิดอยู่เป็นระยะ ทีละแผง เว้นอย่างน้อย 3 วินาที (11.5 วินาทีได้ 2 ถึง 4 ครั้ง) เป็นเสียงของแผงที่มีเสียงตรงจริง', s.length >= 2 && s.length <= 4 && n1 - n0 === s.length && s.every(n => /^a:mwmk(fry|boil|cut|pour)$/.test(n)) && lv.err === 0 && lv.list.length >= 2 && lv.list.includes('mwmkf'), { s, n0, n1, lv });
  r = await A.ev(`(()=>{const M=${MK},p=M.tNow();return {far:(()=>{const sx=S.x,sy=S.y;S.x=${W0}.X0+380;S.y=${W0}.Y0+300;const n=M.lifeList(p).length,i=M.inMk(M.LV.R);S.x=sx;S.y=sy;return [n,i]})(),at12:M.SL.filter(s=>M.LIFE[s.k]&&M.isOpen(s,p)).map(s=>s.k)}})()`);
  T('ง2 เที่ยงวัน แผงที่มีเสียงทำอาหารคือแผงที่เปิดอยู่เท่านั้น (ก๋วยเตี๋ยว ตามสั่ง ผลไม้ น้ำชง) แผงเช้า เย็น และโต้รุ่งที่ปิดอยู่ไม่มีเสียง อยู่ไกลตลาดไม่มีเสียง', r.at12.join() === 'mwmke,mwmkf,mwmkh,mwmki' && r.far[0] === 0 && r.far[1] === false, r);
  await tp(A, 380, 300); await sleep(600); await sl(A); await A.ev(`(${MK}.LV.next=0,1)`); await sleep(3500); s = (await sl(A)).filter(n => /^a:mwmk/.test(n));
  T('ง3 เดินออกไปไกลตลาด ไม่มีเสียงทำอาหารของแผงตามมา', s.length === 0, s);
  // ---------- จ ทุกแผงปิด ช่วงเช้า ข่าว คู่มือ และตัวกัน ----------
  let c1 = await gclock(4, 20); await ambAt(450, 330, 1500); let cls = await amb(); await sl(A); await A.ev(`(${MK}.LV.next=0,1)`); await sleep(3500); s = (await sl(A)).filter(n => /^a:mwmk/.test(n));
  T('จ1 ตี 4 ยี่สิบ ปิดทุกแผง ยืนกลางตลาด ตลาดเงียบ ไม่มีเสียงผู้คน ไม่มีเสียงทำอาหาร', c1.h === 4 && cls.n === 0 && cls.on === 0 && cls.g === 0 && cls.bed === '' && s.length === 0, { c1, cls, s });
  let c2 = await gclock(7, 2); await sleep(1300); let mor = await amb();
  T('จ2 7 นาฬิกา เปิด 5 แผง เสียงผู้คนกลับมา เบากว่าตอนเที่ยงที่เปิด 9 แผง (คนน้อยกว่า)', c2.h === 7 && mor.n === 5 && mor.on === 1 && cl(mor.g, .34 * (.45 + .55 * 5 / 8) * mor.med) && mor.g < ins.g, { c2, mor, noon: ins.g });
  await setv(A, 'cash', 500); o = await buy('mwmka', /^หมูปิ้ง ไม้ละ 10 บาท/);
  T('จ3 แผงหมูปิ้ง ซื้อหมูปิ้ง ไม่มีเสียงทำอาหาร (ยังไม่มีเสียงเตาถ่านจริง) เสียงเหรียญดังทันทีเหมือนรอบ 233', !o.r.err && none(o) && o.s.includes('g:mwcoin') && await bag('kamp') === 1 && await g(A, 'cash') === 490, o);
  o = await buy('mwmkb', /^โจ๊กหมู ถ้วยละ 40 บาท/); o2 = await buy('mwmkb', /^ปาท่องโก๋ ชุดละ 20 บาท/); let o3 = await buy('mwmkb', /^น้ำเต้าหู้ร้อน แก้วละ 12 บาท/);
  T('จ4 แผงโจ๊ก เสียงตามของที่ซื้อจริง: โจ๊กเสียงน้ำเดือด ปาท่องโก๋เสียงทอด น้ำเต้าหู้เสียงเทน้ำลงแก้ว', !o.r.err && ck(o, 'mwmkboil') && !o2.r.err && ck(o2, 'mwmkfry') && !o3.r.err && ck(o3, 'mwmkpour') && await g(A, 'cash') === 418, { o, o2, o3 });
  r = await A.ev(`(()=>{const M=${MK},N=NEWS.slice().sort((a,b)=>b.id-a.id).filter(n=>{const m9=/^r(\\d{3})/.exec(String(n&&n.gd||''));return !m9||+m9[1]<=234}),/* รอบ 238: ไม่นับข่าวของรอบหลังรอบ 234 */G=(window.__GDX||[]).find(x=>x&&x[0]===M.TT234),G3=(window.__GDX||[]).find(x=>x&&x[0]===M.TT233),a=N.find(n=>n.gd==='r234'),b=N.find(n=>n.gd==='r233');return {top:N[0].gd,second:N[1].gd,h:a&&a.h,nb:a&&a.b.length,d:a&&a.d,b6:b&&b.b[5],gl:G?G[1].length:0,g3:G3?G3[1].length:0,go:typeof window.__GOPEN.r234,bad:M.ALLT().filter(t=>/undefined|NaN|\\[object|\\bnull\\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/.test(t)).length,ok:M.newsOk234()&&M.newsOk233()}})()`);
  T('จ5 ข่าว F5 รอบ 234 อยู่บนสุด เหนือข่าวรอบ 233 ข่าวรอบ 233 ไม่บอกว่ายังไม่มีเสียงแล้ว รอบ 234 มีคู่มือละเอียดของตัวเอง 5 เรื่อง (ตัวตรวจตอนเริ่มไม่ฟ้องว่าข่าวไม่มีคู่มือ) คู่มือรอบ 233 ยังมี 6 เรื่อง ไม่มีคำต้องห้าม', r.top === 'r234' && r.second === 'r233' && /^รอบ 234: เสียงของตลาดนัดรื่นรมย์/.test(r.h) && r.nb === 6 && r.d === '2026-12-18' && /เพิ่มในรอบ 234/.test(r.b6) && !/ยังไม่มี/.test(r.b6) && r.gl === 5 && r.g3 === 6 && r.go === 'function' && r.bad === 0 && r.ok, r);
  await playMode(A); y = await hearA(async () => { await key(A, 'F5', 700); await key(A, 'Enter', 700) }, 600); let m = await A.st(); const it = (m.items || []).map(String), i4 = it.findIndex(t => /รอบ 234: เสียงของตลาดนัดรื่นรมย์/.test(t)), i3 = it.findIndex(t => /รอบ 233: ตลาดนัดรื่นรมย์/.test(t));
  T('จ6 กด F5 แล้วกด Enter เปิดหมวดทั้งหมดจริง (เรียงจากเก่าไปใหม่) ข่าวรอบ 234 เป็นรายการสุดท้าย อยู่ถัดจากข่าวรอบ 233', m.mode === 'menu' && i3 === i4 - 1 && i4 >= 0 && it.slice(i4 + 1).every(t => /รอบ (23[5-9]|2[4-9]\d|[3-9]\d\d)/.test(String(t))),/* รอบ 238: หลังข่าวรอบ 234 มีได้เฉพาะข่าวของรอบที่ใหม่กว่า */ { t: m.t, n: it.length, i3, i4, last: it.slice(-2) });
  await playMode(A); y = await hearA(async () => { await A.ev('(window.__GOPEN.r234(),1)'); await sleep(400) }, 300); m = await A.st();
  T('จ6ข เปิดคู่มือเสียงของตลาดนัดรอบ 234 ได้ มี 5 เรื่องกับปุ่มกลับคู่มือเกม', m.mode === 'menu' && /^คู่มือ เสียงของตลาดนัดรื่นรมย์ รอบ 234/.test(m.t || '') && (m.items || []).length === 6 && badSay(y).length === 0, m);
  await playMode(A); await L.clockReal(A); await sleep(1500);
  r = await rules(A); const ckk = await chk(A); const dgs = await A.dgh(), errs = A.errs(); let fin = await A.ev(`({a:${MK}.AMB.err,l:${MK}.LV.err,k:${MK}.MK.err,f:${A9}.F9.err})`);
  T('จ7 จบการทดสอบ: ตัวกันทุกข้อของโลกปัจจุบันผ่าน ตัวตรวจเบื้องหลังว่าง ตัวตรวจตอนเริ่มว่าง (ไม่ฟ้องว่าข่าวรอบ 234 ไม่มีคู่มือ) ไม่มีข้อผิดพลาดในคอนโซล เสียงของตลาดไม่มีข้อผิดพลาด', r.bad.length === 0 && r.err === 0 && ckk.length === 0 && dgs.length === 0 && errs.length === 0 && fin.a === 0 && fin.l === 0 && fin.k === 0 && fin.f === f0.e, { r, ckk, dgs, errs, fin });
  await H.close(); process.exit(done('รอบ 234 เสียงของตลาดนัดรื่นรมย์ 28 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
