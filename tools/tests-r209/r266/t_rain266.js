// รอบ 266 (ผู้บงการสั่ง 22 ธ.ค. 2569 13:52 "ฝนก็ต้องมีตกแบบเบาๆ ตกแบบแรงๆ น้ำเปียกถนน เอาเหมือนโลกจริง เดินไปแล้วก็เหยียบน้ำแฉะ ... แล้วก็ฟ้าร้องฟ้าผ่า"): ฝนจริงตามตารางเวลาเซิร์ฟเวอร์ ไม่ใช่ฝนทดสอบ
// ผู้เล่น 2 คน กดปุ่มจริง เลื่อนนาฬิกาเซิร์ฟเวอร์จำลองไปที่ฝนหนักก้อนถัดไป ฟังตั้งแต่ฟ้าครึ้ม เริ่มตก หนัก ฟ้าร้อง หยุด จนพื้นแห้ง วัดสัญญาณเสียงที่ออกจริง
// ใช้: node tools/tests-r209/r266/t_rain266.js index.html   โครงคัดลอกจาก r264/t_foot264.js (เดินจริง 2 คน) และ r265/t_car265.js (วัดความดังจริง)
process.env.IPO_PRIV = '1';
const fs = require('fs'), path = require('path');
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0] + (c ? '' : ' ' + JSON.stringify(i).slice(0, 900))); return LIB.T(n, c, i) };
const { boot, key, hear, wait, pick, playMode, menuAt, tp, face, step, tx, sl, ac, rules, chk, badSay, sleep, J, L } = require('../r218/lib218');
const WX = 'window.__MW.sys.wx', CR = 'window.__MW.sys.car', FM = 'window.__MW.sys.farm';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r266/t_rain266.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['คนตากฝน', 'r266ra@test.x'], ['คนฟังฝน', 'r266rb@test.x']]); const [A, B] = X; const ALL = [];
  const hearA = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  for (const P of X) { await P.ev(`(${WX}.set(null),1)`); await tx(P, 'd.cash=20000;d.hun=900;d.thi=900;d.ene=900;return true'); await playMode(P) }
  // ---------- ก ทุกเครื่องได้ฝนเดียวกัน ไม่ส่งข้อมูล ----------
  const fp = P => P.ev(`(()=>{const X=${WX},d0=Math.floor((window.__MW.sys.time.gNow()+25200000)/86400000),o=[];for(const r of [0,1])for(let i=0;i<60;i++)X.showers(r,d0+i).forEach(w=>o.push([r,i,Math.round(w.a),Math.round(w.b),w.k,+w.pk.toFixed(4)]));const s=[];for(let q=0;q<400;q++){const e=X.strike(0,900000+q,1,1);if(e)s.push([q,+e.m.toFixed(3),+e.km.toFixed(2),e.v,e.near?1:0])}return {n:o.length,s:s.length,h:JSON.stringify([o,s])}})()`);
  const fa = await fp(A), fb = await fp(B);
  T('ก1 ผู้เล่นสองเครื่องคิดฝน 60 วันของทั้งสองภาคและฟ้าผ่าได้ตรงกันทุกค่า', fa.n > 20 && fa.s > 100 && fa.h === fb.h, { n: [fa.n, fb.n], s: [fa.s, fb.s] });
  const src = fs.readFileSync(path.join(__dirname, '../../../src/modern/systems/weatherSystem.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  T('ก2 ระบบอากาศไม่ส่งและไม่อ่านฐานข้อมูล ไม่ใช้ Math.random กับฝน', !/Math\.random|firebase|HOOK\.vc|\.push\(\{t:'w|fbSet|dbSet|onValue|fetch\(/.test(src), {});
  // ---------- หาฝนหนักก้อนถัดไปของกรุงเทพฯ ที่ไม่มีฝนอื่นใกล้กัน ----------
  const w = await A.ev(`(()=>{const X=${WX},m0=(window.__MW.sys.time.gNow()+25200000)/60000,d0=Math.floor(m0/1440);for(let d=d0+1;d<d0+400;d++){const L=X.showers(0,d);if(L.length!==1||L[0].k!==3||L[0].b-L[0].a<150)continue;if(X.showers(0,d-1).length||X.showers(0,d+1).length)continue;const h=(L[0].a%1440)/60;if(h<9||h>17)continue;return {a:L[0].a,b:L[0].b,ru:L[0].ru,fa:L[0].fa,m0}}return null})()`);
  if (!w) throw new Error('หาฝนหนักไม่เจอใน 400 วัน');
  // ฝนหนักหน้าหนาวอยู่ห่างหลายสิบวันของเกม นาฬิกาเซิร์ฟเวอร์จำลองเลื่อนได้ไม่เกิน 23.5 ชั่วโมงจริง จึงเลื่อนปฏิทินของเกมทั้งสองเครื่องไปเป็นจำนวนวันเต็มเท่ากันก่อน ที่เหลือเลื่อนด้วยนาฬิกาเซิร์ฟเวอร์ไม่เกิน 1 ชั่วโมงจริง
  const dd = Math.floor(w.a / 1440) - Math.floor(w.m0 / 1440); for (const P of X) await P.ev(`(()=>{const T=window.__MW.sys.time,a=T.gNow,b=T.gOf,D=${dd}*86400000;T.gNow=()=>a()+D;T.gOf=n=>b(n)+D;return 1})()`); await sleep(600);
  const toM = async m => { const now = await A.ev('(window.__MW.sys.time.gNow()+25200000)/60000'), d = Math.round((m - now) * 60000 / 24); for (const P of X) await L.clockOff(P, d); await sleep(600); return A.ev('(window.__MW.sys.time.gNow()+25200000)/60000') };
  const cur = P => P.ev(`(()=>{const X=${WX},c=X.cur(X.rgMe());return {I:+c.I.toFixed(3),W:+c.W.toFixed(3),U:+c.U.toFixed(3),lv:X.lvOf(c.I),sh:X.shel(),on:X.WX.on,th:X.WX.nTh,up:X.UM.up,want:X.UM.want,bw:+X.BW.w.toFixed(1)}})()`);
  // ยืนบนถนนในหมู่บ้านรื่นรมย์ ช่องที่เดินไปกลับได้ 6 ช่อง
  const spot = (P, l, t, ex) => P.ev(`(()=>{const M=window.__MW,x0=12000+${l},y0=40000+${t},free=(x,y,px)=>!M.blk(x,y,px,y)&&!M.blk(px,y,x,y)&&!npcBlk(x,y,zoneAt(x,y));for(let r=0;r<40;r++)for(let dx=-r;dx<=r;dx++)for(const dy of [-r,r]){const x=x0+dx,y=y0+dy;let ok=${ex || '(x,y)=>true'}(x,y);for(let i=1;i<=6&&ok;i++)ok=free(x-i,y,x-i+1)&&${ex || '(x,y)=>true'}(x-i,y);if(!ok)continue;walk=false;posAllow();S.x=x;S.y=y;posNote();mode='play';mn=null;return [x-12000,y-40000]}return null})()`);
  const road = "((x,y)=>/^m5road_vil$/.test(window.__MW.surf(x,y)))", grass = "((x,y)=>window.__MW.surf(x,y)==='m5grass')";
  // ตัววัดเสียง: แยกสัญญาณของลูปฝน 4 ชั้นเข้าตัววิเคราะห์ (ก่อนเข้าตัวปรับความดังรวม) ไม่เปลี่ยนเสียงที่ออกลำโพง
  const tap = P => P.ev("(()=>{const c=HOOK.eng2.c(),b=HOOK.eng2.bus(c,'amb');if(!window.__TRN){const an=window.__TRN=c.createAnalyser();an.fftSize=16384;b.connect(an);window.__TRZ=new Float32Array(16384)}return c.state})()");
  const rms = async (P, n, min) => { const v = []; for (let i = 0; i < (n || 8); i++) { v.push(await P.ev('(()=>{const z=window.__TRZ;window.__TRN.getFloatTimeDomainData(z);let s=0;for(let i=0;i<z.length;i++)s+=z[i]*z[i];return 10*Math.log10(s/z.length+1e-12)})()')); await sleep(260) } v.sort((a, b) => a - b); return +v[min ? 0 : v.length >> 1].toFixed(1) };/* min = ช่วงที่เงียบที่สุด ใช้วัดเสียงพื้นก่อนฝน เพราะเสียงรถผ่านทำให้ค่ากลางแกว่งได้ถึง 14 เดซิเบล (วัดจริง -31 ถึง -44.8) */
  for (const P of X) await tap(P);
  // ---------- ข ก่อนฝน ฟ้าครึ้ม เริ่มตก ----------
  /* B267-19: ความดังกลางแจ้ง (ก่อนฝน และฝนหนัก) วัดที่สนามหญ้าซึ่งอยู่ห่างถนน และนับเฉพาะตัวอย่างที่ตัวจำลองจราจรของเกมบอกว่าไม่มีรถในระยะ 90 ช่องของจุดวัด
     เดิมวัดตรงที่ยืนบนถนน รถที่มาถึงจะจอดรอคน (ผู้เล่นทดสอบ) ห่าง 3 ช่อง เสียงเครื่องเดินเบาดังต่อเนื่องราว -25 เดซิเบล ฐานก่อนฝนจึงดังเกือบเท่าฝนหนัก (-27) และข้อ ค1 ตก
     จราจรคิดจากเวลาเซิร์ฟเวอร์ ผลจึงขึ้นกับชั่วโมงจริงที่รัน (23 ธ.ค. 2569 ชั่วโมง 16 และ 17 ผ่าน ชั่วโมง 18 ตก 3 ครั้งจาก 3 ครั้ง) วัดจริงที่สนามหญ้า 39 วินาที ไม่มีรถในระยะ 120 ช่องเลย ฐาน -39.8 ถึง -44.8 */
  const rmsOpen = async (P, n, min) => { const v = []; let car = 0; for (let i = 0; i < n * 4 && v.length < n; i++) { const r = await P.ev('(()=>{const z=window.__TRZ;window.__TRN.getFloatTimeDomainData(z);let s=0;for(let i=0;i<z.length;i++)s+=z[i]*z[i];return [10*Math.log10(s/z.length+1e-12),window.__MW.sys.traffic.near(S.x,S.y,90).length]})()'); if (r[1] === 0) v.push(r[0]); else car++; await sleep(260) } if (v.length < n) throw new Error('วัดความดังกลางแจ้ง: จุดวัดมีรถในระยะ 90 ช่อง ' + car + ' ตัวอย่าง ได้ตัวอย่างที่ไม่มีรถ ' + v.length + ' จาก ' + n + ' ต้องย้ายจุดวัดให้ห่างถนน'); v.sort((a, b) => a - b); return +v[min ? 0 : v.length >> 1].toFixed(1) };
  let pa = null; const openAt = async () => { const g = await spot(A, 250, 470, grass); if (!g) throw new Error('วัดความดังกลางแจ้ง: หาช่องสนามหญ้าไม่ได้'); await sleep(2600) }, backA = async () => { await spot(A, pa[0], pa[1], road); await face(A, 0, -1); await sleep(600) };
  await toM(w.a - 60); pa = await spot(A, 296, 210, road); const pb = await spot(B, pa[0], pa[1] + 3, null); await sleep(2500);
  let c = await cur(A); /* เดินซ้าย 6 ก้าวแล้วเดินกลับ รอให้ก้าวเกิดจริงก่อนกดครั้งถัดไป คนเดินถนนขวางทางได้ (คิดจากเวลาของเกม) กดซ้ำจนเดินได้ไม่เกินราว 3 วินาที และเดินกลับไม่เลยจุดเริ่ม เพราะ spot() ตรวจพื้นไว้แค่ 6 ช่องนั้น (B298-04) */
  const foot = async (P, n) => { const o = []; let off = 0; for (let i = 0; i < n; i++) { const back = Math.floor(i / 6) % 2 === 1, x0 = await P.ev('S.x'); let mv = false; for (let t = 0; t < 14 && !mv && !(back && off <= 0); t++) { await P.page.keyboard.press(back ? 'ArrowRight' : 'ArrowLeft'); for (let j = 0; j < 6 && !mv; j++) { await sleep(40); mv = (await P.ev('S.x')) !== x0 } } if (mv) off += back ? -1 : 1; await sleep(190); o.push(Object.assign({ mv }, await P.ev(`(()=>{const F=window.__AUDIO.FOOT,k=window.__MW.surf(S.x,S.y);return {k,s:F.surf,n:F.lastN,e:${WX}.wetAt(k,S.x,S.y),x:S.x,y:S.y,p:F.played}})()`))) } return o };
  await face(A, 0, -1); let f = await foot(A, 12); const dry = f.map(q => q.n);
  T('ข1 ก่อนฝนตก พื้นแห้ง เดินบนถนนในหมู่บ้านได้เสียงคอนกรีตชุดเดิมทุกก้าว', c.I === 0 && c.W === 0 && f.filter(q => q.mv).length >= 8 && f.every(q => q.s === 'm5road_vil' && /^r_m5con4_\d$/.test(q.n)), { pa, f: f.map(q => [q.x, q.mv ? 1 : 0, q.s === 'm5road_vil' ? '' : q.s, q.n].join(' ')), c });
  await openAt(); const q0 = await rmsOpen(A, 12, 1); await backA();
  let y = await hearA(async () => { await toM(w.a - 20); await sleep(1500) }, 400);
  T('ข2 ก่อนฝนตกราว 1 นาทีจริง เกมบอกว่า ฟ้าครึ้ม คำเดียวสั้นๆ ครั้งเดียว', y.filter(t => t === 'ฟ้าครึ้ม').length === 1, y);
  const yb0 = hear(B, () => sleep(11000)); y = await hearA(async () => { await toM(w.a - 1); await sleep(10000) }, 400); const yb = await yb0; c = await cur(A);
  T('ข3 ฝนเริ่มตกพร้อมกันทั้งสองเครื่อง เกมบอก ฝนเริ่มตก ครั้งเดียว มีเสียงฝนดังขึ้น', y.filter(t => t === 'ฝนเริ่มตก').length === 1 && yb.filter(t => t === 'ฝนเริ่มตก').length === 1 && c.I > 0 && c.on === 1, { y, yb, c });
  // ---------- ค ฝนหนัก ฟ้าร้อง ----------
  const spyT = P => P.ev("(()=>{if(window.__THL)return 1;window.__THL=[];const e=HOOK.eng2.env;HOOK.eng2.env=(n,o)=>{const r=e(n,o);if(/^r_wxth/.test(n)&&r)window.__THL.push([n,Date.now(),+o.g.toFixed(3),+o.pan.toFixed(2)]);return r};return 1})()"); for (const P of X) await spyT(P);
  y = await hearA(async () => { await toM(w.a + w.ru + 14); await sleep(3000) }, 300); c = await cur(A); const lv = {}; await openAt(); lv.open = await rmsOpen(A, 10); await backA();
  T('ค1 ฝนแรงขึ้นจนตกหนัก เกมบอก ฝนตกหนัก ครั้งเดียว ความดังของเสียงรอบตัวเพิ่มขึ้นอย่างน้อย 3 เดซิเบล แต่ไม่เกิน -20 เดซิเบล (ไม่กลบเสียงเท้าและเสียงอ่าน)', y.filter(t => t === 'ฝนตกหนัก').length === 1 && c.lv === 3 && lv.open - q0 >= 3 && lv.open < -20, { y, c, q0, lv });
  await sleep(45000); const ta = await A.ev('window.__THL'), tb = await B.ev('window.__THL'); const pair = ta.map(a => tb.find(b => b[0] === a[0] && Math.abs(b[1] - a[1]) < 1500)).filter(Boolean).length;
  T('ค2 ฝนหนักมีฟ้าร้องฟ้าผ่า สองเครื่องได้ยินครั้งเดียวกัน ไฟล์เดียวกัน ห่างกันไม่เกิน 1.5 วินาที', ta.length >= 2 && Math.abs(ta.length - tb.length) <= 1 && pair >= Math.min(ta.length, tb.length) - 1, { ta, tb });
  // ---------- ง พื้นเปียก แอ่งน้ำ หญ้าแฉะ คนข้างๆ ได้ยิน ----------
  c = await cur(A); await spot(A, pa[0], pa[1], road); await face(A, 0, -1); await sleep(600); const kb0 = await B.ev('Date.now()'); f = []; for (const [dl, dt] of [[0, 0], [0, 12], [0, 24], [0, 36]]) { await spot(A, pa[0] + dl, pa[1] + dt, road); if (dt === 0) await spot(B, pa[0], pa[1] + 3, null); await sleep(400); await face(A, 0, -1); f = f.concat(await foot(A, 12)) }
  const pd = f.filter(q => /_p$/.test(q.s)).length, wt = f.filter(q => /_w$/.test(q.s)).length;
  T('ง1 ฝนตกหนัก เดินบนถนน ทุกก้าวเป็นเสียงพื้นเปียกหรือเหยียบแอ่งน้ำ ตรงกับพื้นจุดนั้น มีทั้งสองแบบ ไม่มีเสียงคอนกรีตแห้ง', f.length === 48 && f.every(q => q.s === q.e && (/_p$/.test(q.s) ? /^r_m5pud_\d$/ : /^r_m5wet_\d$/).test(q.n)) && pd > 0 && wt > pd, { c, pd, wt, bad: f.filter(q => q.s !== q.e || !/^r_m5(wet|pud)_\d$/.test(q.n)).slice(0, 4) });
  const kb = await B.ev(`Object.entries(window.__AUDIO.KN.use).filter(a=>a[1]>=${kb0}&&/^r_m5(wet|pud)_/.test(a[0])).map(a=>a[0])`);
  T('ง2 คนที่ยืนข้างๆ ได้ยินเสียงเท้าเปียกของเราด้วย', kb.length > 0, kb);
  const pg = await spot(A, 250, 470, grass); await sleep(500); await face(A, 0, -1); f = pg ? await foot(A, 12) : [];
  T('ง3 เดินบนสนามหญ้าตอนฝนตก ได้เสียงหญ้าแฉะหรือแอ่งน้ำ', !!pg && f.length === 12 && f.every(q => /^r_m5(sog|pud)_\d$/.test(q.n)) && f.some(q => /^r_m5sog/.test(q.n)), { pg, f: f.slice(0, 4) });
  // ---------- จ ที่กำบัง: ในร้าน ในรถ ----------
  await tp(A, 360, 318); await sleep(2600); c = await cur(A); { /* B390-11: เสียงฟ้าร้องยาวหลายวินาทีดังในร้านราว -30 เดซิเบล ขณะที่ฝนในร้านราว -45 นับเฉพาะตัวอย่างที่พ้นฟ้าร้องครั้งล่าสุดแล้ว 9 วินาที */
    const v = []; for (let i = 0; i < 160 && v.length < 8; i++) { const r = await A.ev('(()=>{const z=window.__TRZ;window.__TRN.getFloatTimeDomainData(z);let s=0;for(let i=0;i<z.length;i++)s+=z[i]*z[i];const h=window.__THL||[];return [10*Math.log10(s/z.length+1e-12),h.length?Date.now()-h[h.length-1][1]:1e9]})()'); if (r[1] > 9000) v.push(r[0]); await sleep(260); }
    if (v.length < 8) throw new Error('วัดความดังในร้าน: ฟ้าร้องติดกันจนได้ตัวอย่างแค่ ' + v.length); v.sort((x, z) => x - z); lv.shop = +v[4].toFixed(1); } f = await foot(A, 4);
  T('จ1 เดินเข้าร้านสะดวกซื้อ เสียงฝนเบาลงอย่างน้อย 6 เดซิเบล พื้นในร้านแห้ง', c.sh === 'in' && lv.open - lv.shop >= 6 && f.every(q => /^r_m5(con5|til3)_\d$/.test(q.n)), { c, lv, f });
  // ---------- ฉ ร่ม: ซื้อที่ร้าน กางจากกระเป๋า เข้าอาคารหุบเอง ----------
  await tp(A, 362, 321); await sleep(400); await menuAt(A); let r = await pick(A, /^ร่มพับ 129 บาท/); await playMode(A); await tp(A, 336, 321); await sleep(300); await menuAt(A); const c0 = await A.ev("window.__MW.sys.state.ST.get('cash')"); y = await hearA(() => pick(A, /^จ่าย 129 บาท/), 700); await playMode(A);
  const bag = await A.ev("(window.__MW.sys.state.ST.get('bag')||{}).umb|0"), c1 = await A.ev("window.__MW.sys.state.ST.get('cash')");
  T('ฉ1 ซื้อร่มพับที่ชั้นของใช้ส่วนตัว 129 บาท ร่มเข้ากระเป๋า', !r.err && bag === 1 && c0 - c1 === 129, { r, y, bag, c0, c1 });
  await spot(A, pa[0], pa[1], road); await sleep(1200); await A.ev(`(${WX}.BW.w=0,1)`); await sleep(4000); const w0 = (await cur(A)).bw; await sl(A); const t0b = await B.ev('Date.now()'); await spot(B, pa[0], pa[1] + 3, null);
  await key(A, 'i', 500); y = await hearA(() => pick(A, /^ร่มพับ 1 คัน/), 700); const st1 = await cur(A); await playMode(A); await sleep(400); await A.ev(`(${WX}.BW.w=0,1)`); await sleep(4000); const w1 = (await cur(A)).bw; await sleep(600);
  const ub = await B.ev(`(window.__AUDIO.KN.use['r_wxumo_1']||0)>=${t0b}`);
  T('ฉ2 กลางฝน กด Enter ที่ร่มในกระเป๋า กางทันที เกมบอก กางร่มแล้ว เปียกช้าลงมากกว่า 4 เท่า คนข้างๆ ได้ยินเสียงกางร่ม', y.some(t => t === 'กางร่มแล้ว') && st1.up === 1 && w0 > 4 && w1 < w0 / 4 && ub, { y, st1, w0, w1, ub });
  await tp(A, 350, 311); await sleep(900); await step(A, 0, 1, 4); await sleep(900); const s1 = await cur(A); await step(A, 0, -1, 5); await sleep(1200); const s2 = await cur(A);
  T('ฉ3 เดินเข้าร้านร่มหุบเอง เดินออกมากลางฝนร่มกางเองโดยไม่ต้องกดอะไร', s1.sh === 'in' && s1.up === 0 && s1.want === 1 && s2.sh === '' && s2.up === 1, { s1, s2 });
  await key(A, 'i', 500); y = await hearA(() => pick(A, /^ร่มพับ 1 คัน กางอยู่/), 700); await playMode(A); c = await cur(A);
  T('ฉ4 กด Enter ที่ร่มอีกครั้ง หุบร่ม บรรทัดในกระเป๋าบอกว่ากางอยู่', y.some(t => t === 'หุบร่มแล้ว') && c.up === 0 && c.want === 0, { y, c });
  // ---------- ช ตัวเปียก ----------
  await spot(A, pa[0], pa[1], road); y = await hearA(async () => { await A.ev(`(${WX}.BW.w=46,1)`); await sleep(5000) }, 300); const yh = await hearA(() => key(A, 'h', 600));
  T('ช1 ตากฝนจนตัวเปียก เกมบอก ตัวเปียก ครั้งเดียว กด H ได้ยินว่าตัวเปียก', y.filter(t => t === 'ตัวเปียก').length === 1 && yh.some(t => /ตัวเปียก/.test(t)), { y, yh });
  await tp(A, 360, 318); y = await hearA(async () => { await A.ev(`(${WX}.BW.w=6,1)`); await sleep(5000) }, 300);
  T('ช2 เข้าที่ร่มแล้วตัวแห้ง เกมบอก ตัวแห้งแล้ว', y.filter(t => t === 'ตัวแห้งแล้ว').length === 1, y);
  // ---------- ซ บอกอากาศ: นาฬิกา โทรศัพท์ ----------
  await spot(A, pa[0], pa[1], road); y = await hearA(() => key(A, 'Shift+Equal', 700)); await key(A, 'c', 500); let m = await A.st(); const li = (m.items || []).find(t => /^อากาศ /.test(t || '')); await pick(A, /^อากาศ /); m = await A.st(); const it = m.items || []; await playMode(A);
  T('ซ1 กดดูเวลา เกมบอกฝนและอุณหภูมิต่อท้าย', y.some(t => /นาฬิกา/.test(t) && /ฝนตก.* \d+ องศา$/.test(t)), y);
  T('ซ2 โทรศัพท์มีรายการอากาศหนึ่งรายการ เปิดแล้วได้พยากรณ์ 4 ถึง 6 บรรทัด บอกว่าฝนจะหยุดเมื่อไร ทุกบรรทัดสั้นไม่เกิน 60 ตัวอักษร', !!li && /ฝนตก/.test(li) && m.t === 'พยากรณ์อากาศ' && it.length >= 4 && it.length <= 6 && it.some(t => /^ฝนจะหยุดในอีก \d+ นาที$/.test(t)) && it.every(t => t.length <= 60), { li, it });
  // ---------- ฌ ฝนรดน้ำแปลงผัก ----------
  const fr = await A.ev(`(()=>{const ST=window.__MW.sys.state.ST,TM=window.__MW.sys.time,s=TM.sNow(),toS=m=>Math.round(s+(m-(TM.gNow()+25200000)/60000)*60000/24),t0=toS(${w.a}-300),k=10;ST.tx(d=>{d['fp'+k]=1;d['ft'+k]=t0;d['fw'+k]=0;return true},true);const F=${FM},a=F.plot(k,toS(${w.a}-20)),b=F.plot(k,toS(${w.a}+60));ST.tx(d=>{d['fp'+k]=0;d['ft'+k]=0;d['fw'+k]=0;return true},true);return {a:a&&[a.w,a.rn,+a.moist.toFixed(1)],b:b&&[b.w,b.rn,+b.moist.toFixed(1)],z:F.plot(k,s)}})()`);
  T('ฌ1 ปลูกผักก่อนฝนตก พอฝนตกแปลงนับว่ารดน้ำแล้ว 1 ครั้ง ดินชุ่ม โดยไม่ต้องรดเอง', !!fr.a && fr.a[0] === 0 && !!fr.b && fr.b[0] === 1 && fr.b[1] === 1 && fr.b[2] > 2 && fr.z === null, fr);
  // ---------- ญ ฝนหยุด พื้นค่อยๆ แห้ง ----------
  y = await hearA(async () => { await toM(w.b - 6); await sleep(17000) }, 300); c = await cur(A); f = await foot(A, 6);
  T('ญ1 ฝนหยุด เกมบอก ฝนหยุดแล้ว ครั้งเดียว เสียงฝนหาย พื้นยังเปียก เดินยังได้เสียงเปียก', y.filter(t => t === 'ฝนหยุดแล้ว').length === 1 && c.I === 0 && c.on === 0 && c.W > .3 && f.every(q => /^r_m5(wet|pud)_/.test(q.n)), { y, c, f: f.slice(0, 3) });
  await toM(w.b + 245); await sleep(1500); c = await cur(A); f = await foot(A, 6);
  T('ญ2 ผ่านไป 10 นาทีจริง พื้นแห้ง เสียงเท้ากลับเป็นคอนกรีตแห้ง', c.W < .3 && c.U <= .05 && f.every(q => q.s === q.k && /^r_m5con\d_\d$/.test(q.n)), { c, f: f.slice(0, 3), dry: dry.slice(0, 2) });
  // ---------- ฎ ความสั้นของข้อความ เมนูทดสอบไม่โผล่ให้ผู้เล่นทั่วไป ตัวตรวจ ----------
  r = await A.ev(`(()=>{const X=${WX};X.dvMenu();const m=mode==='menu'&&mn?mn.mw:'';return {m,g:GMREG.filter(q=>q&&q.a==='mwwxts').length,self:X.selfT(),tx:Object.values(X.TX).every(t=>t.length<=28)}})()`);
  T('ฎ1 ผู้เล่นทั่วไปเปิดเมนูอากาศทดสอบไม่ได้ รายการของผู้ดูแลมีหนึ่งรายการ ข้อความอากาศทุกข้อความไม่เกิน 28 ตัวอักษร', r.m === '' && r.g === 1 && r.self.length === 0 && r.tx, r);
  await sleep(4500); const ra = await rules(A), rb = await rules(B), ca = await chk(A), cb = await chk(B), er = X.map(P => P.errs(/Failed to load|ถอดรหัสเสียงค้างไว้มากเกินไป/));/* errs ของ lib201 ตัดตัวจับเวลาอสูรเดินเตร่ของโลกเดิมที่ขึ้นกับภาระเครื่องทดสอบออกให้แล้ว */
  T('ฎ2 ตัวตรวจว่างทั้งสองเครื่อง ไม่มีข้อผิดพลาดในคอนโซล ไม่มีข้อความเสีย', ra.bad.length === 0 && ra.err === 0 && rb.bad.length === 0 && rb.err === 0 && ca.length === 0 && cb.length === 0 && er.every(e => e.length === 0) && badSay(ALL).length === 0, { ra, rb, ca: ca.slice(0, 4), cb: cb.slice(0, 4), er: er.map(e => e.slice(0, 2)) });
  console.log('ความดังที่วัดได้ (เดซิเบล) ก่อนฝน', q0, 'ฝนหนักกลางแจ้ง', lv.open, 'ในร้าน', lv.shop);
  await H.close(); process.exit(done('รอบ 266 ฝน ฟ้าร้อง พื้นเปียก ร่ม ผู้เล่น 2 คน 24 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
