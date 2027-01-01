// รอบ 295 ตัวซ่อมของระบบเก่าที่เดิมมีแต่ตัวตรวจ (KP295) และพลังรวมที่ลดทั้งที่ค่าขึ้น (B295-01)
// ใช้: node --no-warnings tools/tests-r209/r295/t_keep295.js index.html   คอมพิวเตอร์ 1 โทรศัพท์ 1 เซิร์ฟเวอร์ตัวจริง ราว 2 นาที
// แกล้งทำพังจริงทีละเรื่อง ต้องเห็นครบสามจังหวะ ตัวตรวจฟ้อง ตัวซ่อมคืนให้ ตัวตรวจเงียบ (กฎเหล็กข้อ 27) รุ่นก่อนแก้ต้องตกข้อ ก3 ก4 ข2 ข4 ง1
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process'), { mk, wrap, sleep, T, done } = require('../r201/lib');
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36', REPO = path.join(__dirname, '..', '..', '..');
const until = async (f, ms) => { const t = Date.now(); for (;;) { const v = await f(); if (v || Date.now() - t > ms) return v; await sleep(250) } };
// [ทำพัง, ข้อความที่ตัวตรวจเดิมต้องฟ้อง, ของที่ต้องกลับมา]
const PARTS = [
  ['delete HOOK.envK', /เสียงเครื่องเรือ: ไม่พบตัวเล่นเสียงยาว/, "typeof HOOK.envK==='function'"], ['delete HOOK.pvpHit', /ตัวโจมตีผู้เล่นหาย/, "typeof HOOK.pvpHit==='function'"], ['delete HOOK.unitSend', /ระบบหน่วยรบหาย/, "typeof HOOK.unitSend==='function'"], ['delete HOOK.pvpMsg', /ช่องตอบผู้ตีหาย/, "typeof HOOK.pvpMsg==='function'"],
  ['delete A.rank', /อันดับพลังรบ: เมนูไม่พร้อม/, "typeof A.rank==='function'"], ['delete A.garden', /สวนสมุนไพร: คำสั่งหาย/, "typeof A.garden==='function'"], ["delete KEYS['S+h']", /กลับสำนัก: ปุ่มหาย/, "KEYS['S+h']==='home75'"], ["delete KEYS['S+p']", /Shift\+P: ปุ่มติดตามผู้เล่นไม่พร้อม/, "KEYS['S+p']==='ptrack'"], ["delete KEYS['S+F7']", /ปุ่ม Shift F7 หาย/, "KEYS['S+F7']==='adm144'"],
  ["delete SK.palm28", /วิชารอบ 29: palm28/, '!!SK.palm28'], ['delete MD.nleo', /อสูรขั้นใหม่: ไม่พบ /, '!!MD.nleo&&MD.nleo.hp>0'], ['delete TC9.tsword_4', /ครูเทพแปลงกาย/, "!!TC9.tsword_4&&TC9.tsword_4.tier===4"], ['delete I.xfer22', /หินเคลื่อนย้ายความเข้ม: ข้อมูลของหาย/, '!!I.xfer22'], ['delete window.__AUDIO.KN.url.r_bagop_2', /เสียงกระเป๋า: ไม่พบเสียง/, '!!window.__AUDIO.KN.url.r_bagop_2'],
  ['window.__MPOW=3', /ความเก่งอสูร: ตัวคูณ/, 'window.__MPOW===2'], ['window.__AUTO2=null', /ออโต้: ระบบใช้ทักษะทุกช่องไม่พร้อม/, "typeof window.__AUTO2==='function'"], ['window.__GROOM=null', /ระบบสิทธิ์แขกไม่พร้อม/, "typeof window.__GROOM==='function'"], ['window.__SLOTKEY=null', /ตัวบอกชื่อวิชาไม่พร้อม/, "typeof window.__SLOTKEY==='function'"], ['window.__XFG=null', /ส่งของ: /, '!!window.__XFG'], ['window.__ANNRE=null', /ตัวอ่านประกาศไม่พร้อม/, 'window.__ANNRE instanceof RegExp'],
  ['window.__FOFAR=null', /เมนูสั่งงานรายคนไม่พร้อม/, "typeof window.__FOFAR==='function'"], ['window.__TRKPTS=null', /สงครามสำนัก: ตัวเชื่อมหาย/, "typeof window.__TRKPTS==='function'"], ['window.__EVT.act=null', /กิจกรรม: /, "typeof window.__EVT.act==='function'"], ['window.__AN71.put=null', /ตัวรับหาย/, "typeof window.__AN71.put==='function'"], ['window.__SURF=null', /ตัวบอกพื้นที่เหยียบหาย/, "!!window.__SURF&&typeof window.__SURF.now==='function'"],
  ["W.splice(W.findIndex(w=>w&&/^poi_/.test(w.npc||'')),1)", /จุดติดต่อหาย/, "true"], ["for(let i=W.length-1;i>=0;i--)if(W[i]&&W[i].npc==='food18')W.splice(i,1)", /ผู้คนรอบ 19: ไม่พบ/, "W.some(w=>w&&w.npc==='food18')"], ["W.splice(W.findIndex(w=>w&&w.npc==='sw63'),1)", /ผู้เฝ้าประตูหาย/, "W.some(w=>w&&w.npc==='sw63')"]];
// [เรื่อง, ทำพัง, ต้องเป็นหลังซ่อม]
const VALS = [
  ['ประวัติเดินอัตโนมัติยาวเกิน', 'awHist.push(...new Array(14).fill([1,1]))', 'Array.isArray(awHist)&&awHist.length<=12'], ['เดินอัตโนมัติไม่มีจุดหมาย', 'walk=true;goal={x:NaN,y:2}', 'walk===false&&!goal'],
  ['หินวิญญาณในเรือไม่ใช่ตัวเลข รหัสที่เกมไม่รู้จักต้องยังอยู่', "S.bfuel={s18_1:-5,s18_2:'ก',zz_future295:3}", "S.bfuel.s18_1===0&&S.bfuel.s18_2===0&&S.bfuel.zz_future295===3"], ['ผลของอาหารผิดชนิด', 'S.food=[1]', '!Array.isArray(S.food)'], ['สิทธิ์แขกบนเรือเกินช่วง', 'S.shpm={p:999,drive:1}', 'S.shpm.p<=255&&S.shpm.drive===1'],
  ['ช่องทักษะผิดชนิด', 'S.slots[7]=5', "S.slots[7]===null&&typeof S.slots[0]==='string'"], ['เกมเห็นว่าจอดับ', "Object.defineProperty(document,'hidden',{configurable:true,get:()=>true})", 'document.hidden===false'], ['ขั้นสงครามสำนักเกินเพดาน', 'S.swu={me:{a:1e6,h:-4,d:3},e:{},d:{}}', 'S.swu.me.a===+window.__SWUP.MAX&&S.swu.me.h===0&&S.swu.me.d===3'],
  ['กิจกรรมที่จบก่อนเริ่ม', "window.__EVT.list.zz295={s:20,end:10,id:'zz295'}", "!('zz295' in window.__EVT.list)"], ['ถังโควตาการตีสะสมเกิน', "for(let i=0;i<3100;i++)window.__PV184.B.p['z'+i]={}", 'Object.keys(window.__PV184.B.p).length<=3000']];
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r295/t_keep295.js ไฟล์เกม'); process.exit(2) }
  // ---------- ตัวล็อก: ส่วนเก่าที่มีตัวตรวจแต่ไม่มีตัวซ่อม ต้องถูกจับ ----------
  const D = fs.mkdtempSync(path.join(os.tmpdir(), 'keep295-')); for (const p of ['src', 'server/src', 'tools/gate.js', 'tools/precheck.js', 'tools/guards.js', '.github/workflows', 'docs/rules', 'CLAUDE.md']) fs.cpSync(path.join(REPO, p), path.join(D, p), { recursive: true });
  const G = () => cp.spawnSync('node', ['tools/guards.js', '--check', '--dir', D], { cwd: REPO, encoding: 'utf8', timeout: 60000 }), g0 = G(), KF = path.join(D, 'src/game/system-keeper.js'), has = fs.existsSync(KF); if (has) fs.writeFileSync(KF, fs.readFileSync(KF, 'utf8').replace(' 001790 ', ' ')); const g1 = G(); fs.rmSync(D, { recursive: true, force: true });
  T('ก1 ตัวล็อก: ทุกส่วนเก่ามีตัวซ่อมครบ ถอดชื่อส่วนเดียวออกจากรายชื่อ ตัวล็อกไม่ให้ผ่าน', has && g0.status === 0 && g1.status !== 0 && /001790/.test(g1.stdout), { s: [g0.status, g1.status], o: (g0.status ? g0.stdout : g1.stdout).slice(0, 300) });

  // ---------- เซิร์ฟเวอร์: เธรดไล่สมุดต้องหลีกให้เธรดหลัก (B295-03 เครื่องจริงมีแกนเดียว) ----------
  // B389-07: เธรดเกิดก่อนลดลำดับตัวเองเสี้ยววินาที เครื่องช้าเกิน 0.7 วินาทีได้ รอไม่เกิน 10 วินาที ไม่ลดเลยยังตกเหมือนเดิม
  const NC = "const {Worker}=require('worker_threads'),fs=require('fs'),os=require('os'),path=require('path'),{DatabaseSync}=require('node:sqlite');const d=fs.mkdtempSync(path.join(os.tmpdir(),'nice295-')),f=path.join(d,'m.db');new DatabaseSync(f).close();const nice=()=>fs.readdirSync('/proc/self/task').map(t=>{const s=fs.readFileSync('/proc/self/task/'+t+'/stat','utf8');return +s.slice(s.lastIndexOf(')')+2).split(' ')[16]});const m0=os.getPriority();new Worker(process.argv[1],{workerData:{kind:'VEC',f,ckMs:60000,auMs:60000,auRest:0,auDay:9e9,qcMs:9e8}}).on('error',e=>{console.log(JSON.stringify({err:e.message}));process.exit(1)});const t0=Date.now(),look=()=>{const L=nice();if(!L.includes(19)&&Date.now()-t0<10000)return setTimeout(look,100);console.log(JSON.stringify({m0,m1:os.getPriority(),low:L.filter(v=>v===19).length,n:L.length}));fs.rmSync(d,{recursive:true,force:true});process.exit(0)};setTimeout(look,700)";
  let nc = {}; try { nc = JSON.parse(cp.execFileSync(process.execPath, ['--no-warnings', '-e', NC, path.join(REPO, 'server/src/money-ck.js')], { encoding: 'utf8', timeout: 20000 }).trim().split('\n').pop()); } catch (e) { nc = { err: String(e && e.message || e).slice(0, 200) }; }
  T('ก6 เธรดไล่สมุดบนเซิร์ฟเวอร์ลดลำดับของตัวเองเธรดเดียว เธรดหลักที่ส่งก้าวเดินอยู่ลำดับเดิม', nc.low === 1 && nc.m0 === nc.m1 && nc.n > 1, nc);

  const H = await mk(file, {}), A = wrap(await H.client('เครื่องซ่อมคอมสองเก้าห้า', 'k295a@test.x', {})), P = wrap(await H.client('เครื่องซ่อมมือถือสองเก้าห้า', 'k295p@test.x', { ctx: await H.mkCtx({ userAgent: UA, viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true }) })), both = [A, P];
  await sleep(6000); for (const C of both) { await C.play(); await C.focus() } const K = 'window.__KP295', ALL = "CHK.map(f=>{try{return f()||[]}catch(e){return ['ERR '+e.message]}}).flat().map(String)";
  await until(async () => (await Promise.all(both.map(C => C.ev(`!!(${K}&&${K}.on)`)))).every(Boolean), 20000); await sleep(6000);

  // ---------- ก ชิ้นส่วนหาย ----------
  const n0 = await Promise.all(both.map(C => C.ev(`${K}?Object.assign({back:${K}.back,set:${K}.set,cut:${K}.cut,err:${K}.err},${K}.n()):null`)));
  T('ก2 เปิดเกมปกติ จำครบทุกทะเบียนทั้งสองเครื่อง ไม่มีการซ่อมที่ไม่จำเป็น', n0.every(n => n && n.back === 0 && n.set === 0 && n.cut === 0 && n.err === 0 && n.tb.every(v => v > 5) && /^(\d+)\/\1$/.test(n.pv) && /^(\d+)\/\1$/.test(n.fn) && /^(\d+)\/\1$/.test(n.ct) && n.w > 50 && n.z > 100), n0);
  const e0 = both.flatMap(C => C.errs()); // ก่อนเริ่มทำพัง คอนโซลต้องสะอาด
  for (const [C, nm, no] of [[A, 'คอมพิวเตอร์', 'ก3'], [P, 'โทรศัพท์', 'ก4']]) {
    const zi = await C.ev("Z.findIndex(z=>z.id==='n1')"), said = await C.brk(PARTS.map(p => 'try{' + p[0] + '}catch(e){}').join(';') + ";{const i=Z.findIndex(z=>z.id==='n1');Z.splice(i,1)}"), mute = PARTS.filter(p => !said.some(t => p[1].test(t))).map(p => p[0]);
    const chk = `[${PARTS.map(p => p[2]).join(',')},Z.findIndex(z=>z.id==='n1')===${zi}]`, ok = await until(async () => (await C.ev(chk)).every(Boolean), 17000), left = (await C.ev(chk)).map((v, i) => (v ? '' : (PARTS[i] || ['แผนที่'])[0])).filter(Boolean), quiet = (await C.ev(ALL)).filter(t => PARTS.some(p => p[1].test(t)) || /ไม่พบโซน/.test(t));
    T(no + ' ' + nm + ': ถอดชิ้นส่วน ' + (PARTS.length + 1) + ' ชิ้นของระบบเก่าพร้อมกัน ตัวตรวจเดิมฟ้องครบ ตัวซ่อมใส่คืนครบภายใน 17 วินาที แล้วตัวตรวจเงียบ', !mute.length && ok && !quiet.length, { mute, left, quiet: quiet.slice(0, 6) });
  }
  // ของที่เกมถอดเอง หรือเปลี่ยนตัวใหม่ ต้องไม่ถูกดึงกลับ
  await A.ev("(KEYS['S+Quote']='fest',window.__g295=()=>295,HOOK.t295=window.__g295,A.t295=()=>1,1)"); await sleep(4000); await A.ev("(delete KEYS['S+Quote'],A.t295=window.__g295,1)"); await sleep(7000);
  const own = await A.ev(`({fest:'S+Quote' in KEYS&&KEYS['S+Quote'],neu:A.t295===window.__g295&&HOOK.t295===window.__g295,must:[{shr:1},{shr:1,shf:1},{npc:'poi_a',fo:1},{shst:1,shd:1},{npc:'food18'},{swout:1,ps:1},{n:'บ้าน'}].map(w=>${K}?${K}.must(w):null)})`); await A.ev('(delete A.t295,1)');
  T('ก5 ปุ่มเทศกาลที่เกมถอดเองไม่กลับมา คำสั่งที่เปลี่ยนตัวใหม่ไม่ถูกดึงกลับ และไม่จำสถานที่ชั่วคราว (เรือจอด ผู้ติดตาม สำนัก)', own.fest === false && own.neu && JSON.stringify(own.must) === '[true,false,false,false,true,false,false]', own);

  // ---------- ข ค่าผิดรูปและตัวนับ ----------
  const v0 = await A.ev('({slots:S.slots.slice(),shpm:S.shpm&&Object.assign({},S.shpm),swu:S.swu&&JSON.parse(JSON.stringify(S.swu)),food:S.food,bfuel:S.bfuel})'); await A.ev('(' + VALS.map(v => `(()=>{${v[1]}})()`).join(',') + ',1)');
  const vc = `[${VALS.map(v => v[2]).join(',')}]`, vb = await A.ev(vc), vok = await until(async () => (await A.ev(vc)).every(Boolean), 10000), vl = (await A.ev(vc)).map((v, i) => (v ? '' : VALS[i][0])).filter(Boolean);
  T('ข1 ชุดทดสอบทำให้ค่าผิดจริงทุกเรื่องก่อนซ่อม', vb.every(v => !v), vb.map((v, i) => (v ? VALS[i][0] : '')).filter(Boolean)); T('ข2 ค่าผิดรูป ' + VALS.length + ' เรื่อง ถูกตั้งให้ถูกภายใน 10 วินาที ของที่เกมไม่รู้จักรหัสไม่ถูกลบ', vok, vl);
  await A.ev(`(()=>{const v=${JSON.stringify(v0)};S.slots=v.slots;S.shpm=v.shpm||{};S.swu=v.swu||{};if(v.food===undefined)delete S.food;else S.food=v.food;if(v.bfuel===undefined)delete S.bfuel;else S.bfuel=v.bfuel;return 1})()`);
  await A.ev("(menu('แผนที่ ทดสอบ หมวดทดสอบ',[{t:'ก'}],{ent:()=>{}}),delete mn.back,1)"); const bk = await until(() => A.ev("mode==='menu'&&!!mn&&typeof mn.back==='function'"), 10000); await A.play(); T('ข3 เมนูหมวดของแผนที่ที่ไม่มีทางกลับ ได้ทางกลับคืนระหว่างที่เมนูยังเปิดอยู่', !!bk, bk);
  const ct = []; for (let i = 0; i < 4; i++) { const said = await A.brk('window.__MT.err=21'); const z = await until(() => A.ev('window.__MT.err===0'), 7000); ct.push([said.some(t => /วิชาหมัดพายุสิบทิศ: ผิดพลาด/.test(t)), !!z]) } const st = (await A.ev(ALL)).some(t => /วิชาหมัดพายุสิบทิศ: ผิดพลาด/.test(t)); await A.ev('(window.__MT.err=0,1)');
  // รอบ 308 (B308-05): ค่าที่ตั้งให้แล้วไม่หาย (เครื่องยึดเสียงไว้ เช่น มีสายเข้า) ลองไม่เกิน 3 ครั้งแล้วเงียบ เสียงกลับมาแล้วเริ่มนับใหม่
  await A.ev('(AC.resume=()=>new Promise(()=>{}),AC.suspend(),1)'); await sleep(500); const au = await A.ev(`(()=>{const Q=${K},i=Q.fxn?Q.fxn.indexOf('ตัวเล่นเสียงถูกพัก'):-1,s=AC.state;let n=0;for(let k=0;k<12;k++)n+=Q.run().filter(x=>x[0]==='001810').length;return [s,n,Q.FB?Q.FB[i]:null]})()`);
  await A.ev('(delete AC.resume,AC.resume(),1)'); await until(() => A.ev("AC.state==='running'"), 5000); au.push(...await A.ev(`(()=>{const Q=${K};Q.run();return [Q.FB?Q.FB[Q.fxn.indexOf('ตัวเล่นเสียงถูกพัก')]:null,AC.state]})()`));
  T('ข4 ตัวนับผิดพลาดเกินเกณฑ์ ล้างแล้วเริ่มดูใหม่ 3 ครั้ง ครั้งที่ 4 ใน 10 นาทีปล่อยให้ตัวตรวจฟ้องต่อ และค่าที่ตั้งให้แล้วไม่หายลองไม่เกิน 3 ครั้ง', JSON.stringify(ct) === '[[true,true],[true,true],[true,true],[true,false]]' && st && JSON.stringify(au) === '["suspended",3,3,0,"running"]', { ct, st, au });

  // B389-05: ซ่อมหลายตัวในรอบเดียวไม่ใช่การวนซ่อม  เรื่องที่ต้องซ่อมครบ 10 รอบในหนึ่งนาทีจึงฟ้อง
  const pile = n => A.ev(`(()=>{const g=(zoneAt(S.x,S.y)||{}).id,L=MS.filter(m=>!m.dead&&m.z!==g&&m.ai&&Number.isInteger(m.x)).slice(0,${n});L.forEach(m=>{m.x=L[0].x;m.y=L[0].y});return L.length})()`), lap = "(()=>{const s=new Set();let n=0;MS.forEach(m=>{if(m.dead)return;const k=m.x+','+m.y;if(s.has(k))n++;else s.add(k)});return n})()", RQ = 'window.__RP291', KB = `!!${RQ}.bad.r5_monov`;
  await A.ev(`(delete ${RQ}.L.r5_monov,delete ${RQ}.bad.r5_monov,1)`); const p1 = [await pile(14), await until(async () => await A.ev(lap) === 0, 9000), await A.ev(`(${RQ}.L.r5_monov||[]).length`), await A.ev(KB)];
  await A.ev(`(${RQ}.L.r5_monov=Array.from({length:9},(_,i)=>Date.now()-50000+i*5000),1)`); const p2 = [await until(async () => { await pile(4); return A.ev(KB); }, 12000)];/* ตัวเดินเองอาจขยับหนีก่อนรอบซ่อม วางทับใหม่จนรอบซ่อมเห็น */ await A.ev(`(delete ${RQ}.L.r5_monov,delete ${RQ}.bad.r5_monov,1)`);
  T('จ2 อสูร 14 ตัวทับกัน ตัวซ่อมแยกหมดและไม่ถูกฟ้องว่าซ่อมไม่จบ เรื่องเดิมที่ซ่อมครบ 10 รอบในหนึ่งนาทียังถูกฟ้อง', p1[0] === 14 && p1[1] === true && p1[2] >= 1 && p1[2] <= 3 && p1[3] === false && p2[0] === true, [p1, p2]);

  await sleep(9000); const e1 = both.map(C => C.errs().length); // หลังจากนี้ไม่ทำพังอีก ข้อความในคอนโซลระหว่างทำพังเป็นผลของของที่ถอดออก ไม่นับ

  // ---------- ค ความหนัก ----------
  const ms = []; for (const C of both) ms.push(await C.ev(`(()=>{const t=performance.now();for(let i=0;i<60;i++)${K}.run();return +((performance.now()-t)/60).toFixed(2)})()`)); T('ค1 หนึ่งรอบใช้เวลาเฉลี่ยไม่เกิน 6 มิลลิวินาที ทุก 3 วินาที', ms.every(v => v < 6), ms);

  // ---------- ง พลังรวม (B295-01): เลือดเพิ่มแล้วพลังรวมต้องไม่ลด ----------
  const pw = await A.ev(`(()=>{const st=S.step,sk=S.sock,ar=S.arm,o={n:0,drop:0,worst:0,at:null,eq:0};try{S.arm=Object.keys(I).find(k=>I[k]&&I[k].u==='arm'&&!I[k].prm);[18,30,42,50,54].forEach(s=>{S.step=s;[1,4,9].forEach(g=>{let p=-1;for(let m=0;m<=5;m+=.05){S.sock={arm:{h:Math.round(R[s][1]*m),d:Math.round(pw162Ref(s)*g)}};const v=window.__MYPW();o.n++;if(p>=0&&v<p-1){o.drop++;const k=(p-v)/p*100;if(k>o.worst){o.worst=+k.toFixed(1);o.at=[s,g,+m.toFixed(2)]}}p=v}const f=window.__PWM167.f();if(Math.abs(f[4]-window.__MYPW())<=1)o.eq++})})}finally{S.step=st;S.sock=sk;S.arm=ar}return o})()`);
  T('ง1 เลือดจากวิญญาณอุปกรณ์เพิ่มทีละน้อยจน 6 เท่า 5 ขั้นพลัง พลังรวมไม่ลดแม้ครั้งเดียว และตัวเฝ้าเห็นเลขเดียวกับที่เกมบอก (เดิมลดได้ถึงร้อยละ 10)', pw.n === 1515 && pw.drop === 0 && pw.eq === 15, pw);
  const nu = await A.ev("(()=>{const L=[];A.equip();L.push(+String(mn.t).replace(/^.*พลังรวม ([\\d,]+).*$/,'$1').replace(/,/g,''));mode='play';mn=null;L.push(Math.round(window.__MYPW()));return L})()"); T('ง2 พลังรวมในเมนูอุปกรณ์ตรงกับที่ใช้จัดอันดับและต่อสู้', nu.length === 2 && nu[0] > 0 && Math.abs(nu[0] - nu[1]) <= 1, nu);

  await sleep(4500);
  // ข้อ ก3 ก4 ถอดโซน n1 ออกทั้งโซน ระหว่างนั้นอสูรที่จุดเกิดตรงกันแยกจากกันไม่ได้ (ไม่มีช่องไหนอยู่ในโซน) ตัวซ่อมจึงซ่อมซ้ำและคำเตือน "ซ่อมเรื่องเดิมซ้ำไม่จบ" ค้างอยู่ 2 นาทีตามที่ตั้งไว้ (B387-05)
  // รอให้คำเตือนดับเอง ไม่ล้างให้: ถ้าเกมซ่อมซ้ำไม่จบจริง เวลาจะต่อไปเรื่อยๆ ไม่ดับ ข้อนี้ต้องตก
  for (const C of both) await until(async () => !(await C.chk()).some(t => /ซ่อมเรื่องเดิมซ้ำไม่จบ/.test(t)), 135000);
  const fin = []; for (const C of both) fin.push(...await C.chk(), ...await C.dgh()); both.forEach((C, i) => fin.push(...C.errs().slice(e1[i]))); T('จ1 ก่อนทำพังและหลังซ่อมเสร็จ คอนโซลสะอาด และตัวตรวจทุกตัวเงียบ ทั้งคอมพิวเตอร์และโทรศัพท์', !e0.length && !fin.length, { e0: e0.slice(0, 4), fin: fin.slice(0, 8) });
  await H.close(); done('รอบ 295 ตัวซ่อมของระบบเก่า');
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(1) });
