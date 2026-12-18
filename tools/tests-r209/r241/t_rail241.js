// รอบ 241: รถไฟทางไกล สถานีรถไฟกลาง ย่านสถานีรถไฟอยุธยา และเสียงล้อกระทบรางทีละตู้ (ผู้บงการสั่ง 18 ธ.ค. 2569 19:58 ตู้หนึ่งผ่านไปดังต๊อกๆ ตู้ที่สองผ่านไปดังต๊อกๆ)
// ใช้: IPO_DIR=โฟลเดอร์คลัง node r241/t_rail241.js โฟลเดอร์คลัง/index.html   ผู้เล่น 1 คน ราว 4 นาที เปิดเกมแบบเดียวกับที่ผู้เล่นเจอจริง (ช่องส่วนตัวปิด) อยู่ในด่านตรวจก่อนลงเว็บ tools/gate.js
// ทดสอบแบบผู้เล่นจริง: กด Enter Tab และเลือกเมนูจริง ฟังข้อความที่ตัวอ่านหน้าจออ่าน เลื่อนเวลาเซิร์ฟเวอร์ให้ขบวนอยู่ในช่วงที่ต้องการ ดูเสียงที่เกมสั่งเล่นจริง (ดักการเรียกตัวเล่นเสียง ไม่แตะตัวแปรของระบบรถไฟ)
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, key, hear, wait, pick, playMode, menuAt, tp, setv, tx, spy, rules, chk, badSay, sleep, L } = require('../r218/lib218');
const RL = 'window.__MW.sys.rail', DS = 'window.__MW.sys.dist';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r241/t_rail241.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ผู้โดยสารรอบสองสี่หนึ่ง', 'r241a@test.x']]); const A = X[0];
  const ALL = []; const hearA = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  const Z = await A.ev(`(()=>{const M=${DS}.ZM;return {C:[M.mws1.X0,M.mws1.Y0],Y:[M.mw3.X0,M.mw3.Y0],T:[M.mwt1.X0,M.mwt1.Y0],S:[M.mw2.X0,M.mw2.Y0]}})()`);
  const tpa = (o, l, t) => A.ev(`(walk=false,goal=null,posAllow(),S.x=${o[0] + l},S.y=${o[1] + t},posNote(),mode='play',mn=null,window.__MW.tick(),1)`);
  const at = () => A.ev(`(()=>{const z=${DS}.here();return {z:z?z.id:'',l:z?S.x-z.X0:-1,t:z?S.y-z.Y0:-1}})()`);
  const st = () => A.ev(`(()=>{const r=${RL}.RL,ST=window.__MW.sys.state.ST,b=ST.get('bag')||{};return {on:r.on,sv:r.sv,err:r.err,ck:r.ck,cki:r.cki,bell:r.bell,horn:r.horn,gl:r.gl,gr:r.gr,gv:r.gv,gi:r.gi,cash:ST.get('cash'),t1:b.ltk1|0,t2:b.ltk2|0,ln:ST.get('ln'),lsp:ST.get('lsp')}})()`);
  const CY = await A.ev(`${RL}.CYC`);
  const setU = async u => { const cur = await A.ev(`(((${RL}.srv()/1000)%${CY})+${CY})%${CY}`); const d = ((u - cur) % CY + CY) % CY; await L.clockOff(A, Math.round(d * 1000)); await sleep(350) };
  const unlock = () => wait(A, `${RL}.RL.lock<=Date.now()`, 8000);
  const health = async () => { const r = await rules(A), c = await chk(A), e = await A.ev(`(window.__MW.E.rail|0)+(window.__MW.E.dist|0)`); return { ok: r.bad.length === 0 && r.err === 0 && c.length === 0 && e === 0, bad: r.bad.slice(0, 4), c: c.slice(0, 4), e } };
  const enter = async (o, l, t, ms) => { await tpa(o, l, t); await sleep(300); await unlock(); const y = await hearA(() => key(A, 'Enter', 400), ms || 900); await unlock(); return y };
  // ดักการเรียกตัวเล่นเสียงแบบมีจังหวะ: เก็บชื่อไฟล์ เวลาที่จะดัง (มิลลิวินาที) ความดัง ซ้ายขวา และตัวกรองเสียงทึบ
  await A.ev(`(()=>{if(HOOK.__k241)return 1;const o=HOOK.envK;HOOK.__k241=o;window.__SND241=[];HOOK.envK=(k,op)=>{try{if(/^r_mwl/.test(String(k)))window.__SND241.push([String(k),Date.now()+((op&&op.at)||0)*1000,+(op&&op.g)||0,+(op&&op.pan)||0,+(op&&op.lp)||0])}catch(e){}return o(k,op)};return 1})()`);
  const snd = (re, t0) => A.ev(`window.__SND241.filter(e=>${re}.test(e[0])&&e[1]>=${t0 || 0})`);
  const now = () => A.ev('Date.now()');
  await spy(A);
  // ---------- ก ตัวกัน ----------
  await tp(A, 300, 326); await sleep(500); await setv(A, 'cash', 500); await tx(A, 'd.bag=window.__MW.sys.state.ST.BAG0();d.hun=800;d.thi=800;d.ene=900');
  let r = await A.ev(`(()=>{const R=${RL},D=${DS},G=window.__MW.G;return {rs:R.selfT(),ds:D.selfT(),ids:G.filter(q=>q.sys==='rail').map(q=>q.id),dup:G.length-new Set(G.map(q=>q.id)).size,zs:['mws1','mw3','mwt1'].map(k=>!!Z.find(z=>z.id===k)),ax:R.AX.length,ln:R.TLEN}})()`);
  T('ก1 ข้อทดสอบตัวเองของรถไฟทางไกลและตัวสร้างเมืองผ่าน ตัวกันของรถไฟทางไกล 8 ข้อ รหัสไม่ซ้ำระบบอื่น เขตใหม่ 3 เขตอยู่ในตารางเขต ขบวนมี 30 เพลา ยาว 136 เมตร', r.rs.length === 0 && r.ds.length === 0 && r.ids.length === 8 && r.ids.every(i => /^rl_/.test(i)) && r.dup === 0 && r.zs.every(Boolean) && r.ax === 30 && r.ln === 136, r);
  let hl = await health(); T('ก2 ตัวกันทุกข้อผ่าน ตัวตรวจเบื้องหลังไม่ฟ้อง ไม่มีข้อผิดพลาดของระบบใหม่', hl.ok, hl);
  // ---------- ข ขาไป: สถานีรถไฟกลาง ซื้อตั๋ว ขึ้นรถธรรมดา นายตรวจ สถานีระหว่างทาง ถึงอยุธยา ----------
  let y = await enter(Z.S, 460, 308); let p = await at();
  T('ข1 ยืนที่ประตูทางเข้าสถานีรถไฟกลางบนทางเท้าฝั่งใต้ของถนนเลียบเมือง กด Enter เข้ามาในโถงสถานี เกมบอกว่าช่องขายตั๋วและชานชาลาอยู่ทางไหน', p.z === 'mws1' && p.l === 150 && p.t === 3 && y.some(t => /^เจ้าเดินผ่านประตูเข้ามาในโถงสถานีรถไฟกลาง/.test(t) && /ช่องขายตั๋วอยู่ทางตะวันตก/.test(t)), { p, y });
  await playMode(A); const tabs = []; for (let i = 0; i < 14; i++) { const q = (await hearA(() => key(A, 'Tab', 140), 240)).filter(x => /^ที่ \d+ จาก/.test(x))[0]; if (!q || tabs.includes(q)) break; tabs.push(q) }
  T('ข2 กด Tab ในโถงเจอช่องขายตั๋ว ป้ายบอกเวลาขบวน และประตูออกไปถนนเลียบเมือง', ['ช่องขายตั๋ว สถานีรถไฟกลาง', 'ป้ายบอกเวลาขบวน สถานีรถไฟกลาง', 'ประตูออกไปถนนเลียบเมือง'].every(n => tabs.some(t => t.includes(n))), tabs);
  await tpa(Z.C, 125, 3); await sleep(300); await menuAt(A); y = await hearA(async () => { await pick(A, /^ซื้อตั๋วรถไฟรถธรรมดา/) }, 900); await unlock(); let s = await st();
  T('ข3 ช่องขายตั๋ว เลือกซื้อตั๋วรถธรรมดา จ่าย 15 บาท ได้ตั๋ว 1 ใบ เกมบอกให้ไปชานชาลาได้เลย', s.cash === 485 && s.t1 === 1 && s.lsp === 15 && y.some(t => /^เจ้าจ่ายเงิน 15 บาทที่ช่องขายตั๋ว/.test(t)), { s, y });
  y = await enter(Z.C, 140, 6);
  T('ข4 กด Enter ที่ป้ายบอกเวลาขบวน ฟังเวลาขบวนรถธรรมดาและรถเร็วไปอยุธยา', y.some(t => /^ป้ายบอกเวลาขบวน สถานีรถไฟกลาง รถ(ธรรมดา|เร็ว)ไปอยุธยา ชานชาลา \d/.test(t) && /รถธรรมดาไปอยุธยา ชานชาลา 1/.test(t) && /รถเร็วไปอยุธยา ชานชาลา 2/.test(t)), y);
  await setU(490 + 45); y = await enter(Z.C, 108, 17); await sleep(2500); s = await st(); p = await at();
  T('ข5 ขบวนรถธรรมดาจอดที่ชานชาลา 1 กด Enter ที่ประตูขึ้นรถ ได้นั่งในตู้โดยสารชั้น 3 เกมบอกว่าอีกนานเท่าไรรถออก ในตู้ไม่ได้ยินเสียงข้างนอก (รอบ 242)', s.on === 1 && s.sv === 0 && p.z === 'mwt1' && y.some(t => /^เจ้าก้าวขึ้นตู้โดยสารชั้น 3 ขบวนรถธรรมดาไปอยุธยา/.test(t) && /เจ้ามีตั๋วแล้ว/.test(t)) && s.gv === 0, { s, p, y });
  await playMode(A); y = await hearA(() => key(A, 'Tab', 200), 500);
  T('ข6 นั่งในตู้ กด Tab เกมบอกว่าอยู่ในรถเลือกเป้าหมายไม่ได้', y.some(t => /^เจ้านั่งอยู่ในตู้โดยสารชั้น 3/.test(t) && /อยู่ในรถเลือกเป้าหมายไม่ได้/.test(t)), y);
  y = await hearA(async () => { await setU(660 + 13); await sleep(1200) }, 300); s = await st();
  T('ข7 ขบวนออก หัวรถจักรเปิดหวูด นายตรวจมาเจาะตั๋ว ตั๋วถูกเก็บ เงินไม่ถูกหักซ้ำ', s.on === 1 && s.t1 === 0 && s.cash === 485 && y.some(t => /^หัวรถจักรเปิดหวูด ขบวนรถธรรมดาออกจากสถานีรถไฟกลางแล้ว/.test(t)) && y.some(t => /^นายตรวจเดินมาตรวจตั๋ว เจ้ายื่นตั๋วรถไฟรถธรรมดา/.test(t)), { s, y });
  let t0 = await now(); await setU(660 + 40); await sleep(3000); const eA = await A.ev(`(()=>{const v=${RL}.EG.v;return v?+v.s.playbackRate.value.toFixed(3):0})()`); let ci = await snd('/^r_mwlclk_1$/', t0); s = await st();
  T('ข8 รถวิ่ง ในตู้ได้ยินเสียงในตู้และล้อของตู้ตัวเองกระทบรอยต่อราง เสียงล้อทึบ (ฟังผ่านพื้น) ไม่เอียงซ้ายขวา', s.on === 1 && ci.length >= 3 && ci.every(e => e[4] === 2500 && e[3] === 0) && s.gi > 0, { n: ci.length, s });
  // ---------- รอบ 242 (ผู้บงการสั่ง 19 ธ.ค. 2569 02:51) เดินในตู้ได้ ในตู้ได้ยินล้อบนราง เครื่องหัวรถจักรเร่งไต่ระดับ ----------
  const eg = () => A.ev(`(()=>{const R=${RL},v=R.EG&&R.EG.v;return {on:R.RL.on,hap:R.RL.hap|0,horn:R.RL.horn|0,rt:v?+v.s.playbackRate.value.toFixed(3):0,er:+(R.EG.rt||0).toFixed(3),en:R.EG.n,eg:v?+v.g.gain.value.toFixed(3):0,gr:+R.RL.gr.toFixed(3),gl:+R.RL.gl.toFixed(3)}})()`);
  { const p0 = await at(); for (let i = 0; i < 4; i++) { await key(A, 'ArrowUp', 300); await sleep(250); await key(A, 'ArrowRight', 250); await sleep(250) } await sleep(400); const p1 = await at(), e = await eg();
    T('ฉ1 ระหว่างรถวิ่งกดปุ่มเดินแล้วเดินในตู้ได้ ยังนั่งรถไฟอยู่ ในตู้ได้ยินล้อบนรางและเครื่องหัวรถจักร ตอนออกตัวเครื่องเร่งไต่ระดับสูงกว่าเดินเบา', e.on === 1 && p1.z === 'mwt1' && p1.l !== p0.l && e.gr > .02 && e.gl > .01 && e.rt >= .82 && eA > 1, { p0, p1, e, eA }) }
  y = await hearA(async () => { await setU(660 + 26.4 + 4 + 26.4 + 1); await sleep(1200) }, 300); s = await st();
  T('ข9 ถึงสถานีระหว่างทาง เกมบอกชื่อสถานีและสถานีต่อไป ในตู้ไม่ได้ยินเสียงข้างนอก (รอบ 242)', y.some(t => /^ถึงสถานีบางซื่อ ขบวนจอดครู่เดียว สถานีต่อไป สถานีดอนเมือง/.test(t)) && s.gv === 0, { y, s });
  y = await hearA(async () => { await setU(360 + 2); await sleep(1500) }, 300); p = await at(); s = await st();
  T('ข10 ถึงสถานีรถไฟอยุธยา ลงมายืนบนชานชาลา 1 นับเที่ยวเพิ่ม เกมบอกทางออก', s.on === 0 && s.ln === 1 && p.z === 'mw3' && p.l === 417 && p.t === 300 && y.some(t => /^ถึงสถานีรถไฟอยุธยา/.test(t) && /ซอยท่าเรือ/.test(t)), { s, p, y });
  // ---------- ค ย่านสถานีรถไฟอยุธยา: ทางข้ามราง ระฆังสถานี ขากลับไม่มีตั๋ว ----------
  y = await enter(Z.Y, 419, 310); p = await at();
  T('ค1 ขบวนจอดขวางอยู่ กด Enter ที่ทางข้ามราง เจ้าหน้าที่ยังไม่ให้ข้าม ยืนที่เดิม', p.l === 419 && p.t === 310 && y.some(t => /^ขบวนรถจอดขวางทางข้ามรางอยู่/.test(t)), { p, y });
  await setU(400 + 15); y = await enter(Z.Y, 419, 310); p = await at();
  T('ค2 ขบวนออกไปแล้ว กด Enter ที่ทางข้ามราง ข้ามไปชานชาลา 2 เกมบอกว่าขบวนไปกรุงเทพมหานครจอดที่นี่', p.l === 424 && p.t === 310 && y.some(t => /เดินข้ามรางมาถึงชานชาลา 2/.test(t)), { p, y });
  t0 = await now(); y = await hearA(async () => { await setU(150 - 26.4 - .4); await sleep(3200) }, 300); let bl = await snd('/^r_mwlbell_1$/', t0);
  const off = bl.length ? bl.map(e => Math.round((e[1] - bl[0][1]) / 50) * 50) : [];
  T('ค3 ระฆังสถานีตีตามรหัสจริง ขบวนไปกรุงเทพมหานครห่าง 1 สถานี ตี 4 ครั้ง เป็นสอง สอง เกมบอกความหมาย', bl.length === 4 && off.join() === '0,450,1500,1950' && y.some(t => /^ระฆังสถานีดัง 4 ครั้ง ขบวนไปกรุงเทพมหานครอยู่ห่าง 1 สถานี/.test(t)), { off, y });
  await setU(150 + 5); y = await enter(Z.Y, 431, 300); s = await st();
  T('ค4 ขบวนรถธรรมดาไปกรุงเทพมหานครจอดที่ชานชาลา 2 ขึ้นรถได้โดยไม่มีตั๋ว เกมบอกว่านายตรวจจะออกตั๋วให้บนขบวน', s.on === 1 && s.sv === 1 && s.t1 === 0 && y.some(t => /^เจ้าก้าวขึ้นตู้โดยสารชั้น 3 ขบวนรถธรรมดาไปกรุงเทพมหานคร/.test(t) && /นายตรวจจะออกตั๋วให้บนขบวน ราคา 15 บาท/.test(t)), { s, y });
  y = await hearA(async () => { await setU(190 + 13); await sleep(1200) }, 300); s = await st();
  T('ค5 ไม่มีตั๋ว นายตรวจออกตั๋วให้บนขบวน เก็บ 15 บาท', s.cash === 470 && s.lsp === 30 && y.some(t => /^นายตรวจเดินมาตรวจตั๋ว เจ้าไม่มีตั๋ว นายตรวจออกตั๋วให้บนขบวน เก็บค่าโดยสาร 15 บาท/.test(t)), { s, y });
  y = await hearA(async () => { await setU(490 + 2); await sleep(1500) }, 300); p = await at(); s = await st();
  T('ค6 ถึงสถานีรถไฟกลาง สถานีปลายทาง ลงมายืนบนชานชาลา 1 นับเที่ยวครบ 2', s.on === 0 && s.ln === 2 && p.z === 'mws1' && p.t === 16 && y.some(t => /^ถึงสถานีรถไฟกลาง สถานีปลายทาง/.test(t)), { s, p, y });
  y = await enter(Z.C, 150, 2); p = await at();
  T('ค7 กด Enter ที่ประตูออก กลับมายืนบนทางเท้าฝั่งใต้ของถนนเลียบเมือง ย่านแสงตะวัน', p.z === 'mw2' && p.l === 460 && p.t === 307 && y.some(t => /^เจ้าเดินออกจากสถานีรถไฟกลาง/.test(t)), { p, y });
  // ---------- ง เสียงล้อกระทบรางทีละตู้ ยืนที่ทางเดินริมทางรถไฟ ทางเหนือของสถานีอยุธยา ขบวนรถธรรมดาออกจากสถานีวิ่งผ่าน ----------
  await tpa(Z.Y, 417, 100); await sleep(400); await setU(400 + 22); t0 = await now(); const gs = []; for (let i = 0; i < 24; i++) { await sleep(1000); const q = await st(); gs.push([q.gl, q.gr]) }
  const cl = await snd('/^r_mwlclk_1$/', t0), gm = Math.max(0, ...cl.map(e => e[2])), ld = cl.filter(e => e[2] >= gm * .6).map(e => e[1]).sort((a, b) => a - b);
  const gp = ld.slice(1).map((t, i) => t - ld[i]), md = gp.slice().sort((a, b) => a - b)[Math.floor(gp.length / 2)] || 0, big = gp.filter(g => g > md * 2.5).length;
  T('ง1 ขบวนวิ่งผ่านจุดฟัง ล้อทุกเพลากระทบรอยต่อรางข้างตัว 30 ครั้ง (หัวรถจักร 6 เพลา ตู้โดยสาร 6 ตู้ ตู้ละ 4 เพลา)', ld.length >= 29 && ld.length <= 31, { n: ld.length, all: cl.length, gm });
  T('ง2 จังหวะเป็นทีละตู้: เสียงเป็นคู่ชิดกัน (ต๊อกๆ) มีช่วงเว้นกลางตู้ยาวกว่าช่วงระหว่างคู่อย่างน้อย 2.5 เท่า 6 ถึง 8 ช่วง (ตู้ละช่วง และช่วงในหัวรถจักร)', big >= 6 && big <= 8 && md > 60 && md < 400, { big, md, gp: gp.map(g => Math.round(g)) });
  T('ง3 ระหว่างขบวนผ่านได้ยินเครื่องยนต์หัวรถจักรและเสียงตัวขบวนวิ่ง', gs.some(g => g[0] > .02) && gs.some(g => g[1] > .02), gs);
  // ---------- ฉ รอบ 242 หวูดลากยาวได้ยินแต่ไกล และเครื่องหัวรถจักรค่อยๆ ไต่ระดับตอนออกตัว (ยืนบนชานชาลา 1 สถานีอยุธยา ห่างขบวนที่เข้าชานชาลา 2) ----------
  { await tpa(Z.Y, 417, 296); await sleep(400); const e0 = await eg(); await setU(360 - 41); await sleep(3000); const e1 = await eg();
    T('ฉ2 ขบวนรถธรรมดาใกล้ถึงสถานีอยุธยา บีบหวูดลากยาวตั้งแต่ยังอยู่ไกล คนยืนข้างนอกได้ยิน', e1.hap > e0.hap, { e0, e1 });
    await setU(400 - 1); await sleep(3500); const e2 = await eg(); await sleep(8000); const e3 = await eg();
    T('ฉ3 ขบวนออกจากสถานีอยุธยา บีบหวูดลากยาว เครื่องหัวรถจักรค่อยๆ ไต่ระดับสูงขึ้น', e2.horn > e1.horn && e2.rt > 0 && e3.rt > e2.rt + .02 && e3.rt <= 1.181, { e1, e2, e3 }) }
  // ---------- จ ปิดท้าย ----------
  hl = await health(); const bs = badSay(ALL);
  T('จ1 จบทั้งเส้นทาง ตัวกันทุกข้อผ่าน ไม่มีข้อผิดพลาดของระบบใหม่ ไม่มีข้อความเสียที่ถูกอ่านออกไป', hl.ok && bs.length === 0 && ALL.every(t => !/undefined|NaN|\[object/.test(t)), { hl, bs: bs.slice(0, 3) });
  await H.close(); process.exit(done('รอบ 241 รถไฟทางไกลและเสียงล้อกระทบรางทีละตู้ 26 ข้อ (รอบ 242 เพิ่ม 3 ข้อ)') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
