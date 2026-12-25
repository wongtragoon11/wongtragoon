'use strict';
// ชุดทดสอบรอบ 277: ชื่อบัญชีไม่ถูกชื่อสำรองทับ เปลี่ยนชื่อแล้วไม่กลับเป็นชื่อเก่า และเข้าเกมได้เมื่ออีเมลกับรหัสผ่านถูก (B277-01 B277-02 B277-03)
// เกมจริงกับเซิร์ฟเวอร์ไทยตัวทดสอบ กรอกแบบฟอร์มและกดปุ่มเข้าสู่ระบบจริงทุกครั้ง ระบบบัญชีเป็นตัวจำลองเดิมของชุดทดสอบ
// ใช้: node --no-warnings tools/tests-r209/r277/t_name277.js index.html    ต้องขึ้นว่า ผ่าน N ข้อ ไม่ผ่าน 0 ข้อ   (ต่อท้ายด้วย ก เพื่อรันเฉพาะหมวด ก)
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const path = require('path'); process.env.IPO_DIR = process.env.IPO_DIR || path.join(__dirname, '..', '..', '..');
const { mk, wrap, sleep } = require('../r201/lib'), THM = require('../r267/thmode');
const until = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (await f()) return true; } catch (e) { } await sleep(150); } return false; };
const GOK = "typeof PV9!=='undefined'?PV9.__GAME_OK:window.__GAME_OK", GAME = 'https://game.test/index.html';
(async () => {
  const H = await mk(process.argv[2] || 'index.html', {}), hub = H.hub; let ok = 0, bad = 0;
  const T = (n, c, i) => { if (c) ok++; else bad++; console.log((c ? 'ผ่าน ' : 'ไม่ผ่าน ') + n + (i !== undefined ? ' | ' + JSON.stringify(i).slice(0, 420) : '')); };
  // คำที่ชุดทดสอบพิมพ์เอง
  const W = { a: 'จักรสองเจ็ดหก', n2: 'นามใหม่เจ็ดหก', x: 'พิมพ์ผิดนะ', y: 'มั่วมาเลย', b: 'บีสองเจ็ดหก', d0: 'ผู้ฝึกตน' }, MA = 'n277a@test.x', MB = 'n277b@test.x', PW = 'pass1234';
  // ระบบบัญชีช้า (ms) หรือล่ม (fail) เฉพาะการอ่านเอกสารบัญชี และจดทุกครั้งที่มีคนเขียนชื่อบัญชี
  let slow = 0, fail = 0; const wr = [], h0 = hub.handle.bind(hub);
  hub.handle = async (pg, op, a) => { const acc = a && /^users\//.test(String(a.path || '')); if (acc && op === 'fs.get') { if (slow) await sleep(slow); if (fail) throw new Error('unavailable'); } if (acc && op === 'fs.set') wr.push({ k: Object.keys(a.data || {}), n: a.data && a.data.name }); return h0(pg, op, a); };
  const pn = P => P.ev('S.pname'), hi = async P => ((await P.says(0)).find(t => /กด U อ่านคู่มือ/.test(t)) || ''); // hi = คำทักที่เกมพูดตอนเข้าเกม
  const key = m => Object.keys(hub.docs).find(k => /^users\//.test(k) && hub.docs[k] && hub.docs[k].email === m), nameOf = m => { const k = key(m); return k ? hub.docs[k].name : null; }, uidOf = m => (hub.users[m] || {}).uid;
  const gok = P => P.page.evaluate(g => { try { return !!(window.__T && window.__T.ev(g)); } catch (e) { return false; } }, GOK).catch(() => false);
  // เซฟขึ้นระบบบัญชีหนึ่งครั้ง (เกมส่งทุก 10 นาที เลื่อนนาฬิกาในหน้าเกม 11 นาทีให้ถึงรอบ)
  // B326-09: เลื่อนได้เฉพาะตอนเซฟขึ้นครบแล้ว ตรวจกับเลื่อนในคำสั่งเดียว เลื่อนตอนยังมีเซฟค้างส่ง ตัวเฝ้าของเกม (ตรวจทุก 1 วินาที) เห็นว่าค้างมา 11 นาทีแล้วตัดออกจากเกม ไม่มีเซฟขึ้นอีกเลย
  const fsSave = async (P, shift) => { if (shift) await until(() => P.ev("(()=>{const C=window.__CSYNC||{};if(window.jmp277)return 1;if(window.__DIRT0||(C.unc&&C.unc()))return 0;const d=Date.now.bind(Date);window.jmp277=1;Date.now=()=>d()+660000;return 1})()"), 30000); const n = wr.length; await P.ev("(()=>{S.exp+=1;save();try{window.__CLOUD_FLUSH(true)}catch(e){}return 1})()"); return until(() => wr.length > n, 15000); };
  // เปิดหน้าเกมในเครื่องใหม่ แล้วกรอกแบบฟอร์มและกดปุ่มจริง คืนข้อความที่ผู้เล่นได้ยินบนหน้าเข้าสู่ระบบ
  const device = async o => { const ctx = await H.mkCtx(o); await ctx.addInitScript("window.lm277=[];document.addEventListener('DOMContentLoaded',()=>{const e=document.getElementById('lmsg');if(e)new MutationObserver(()=>{if(e.textContent)window.lm277.push(e.textContent)}).observe(e,{childList:true,characterData:true,subtree:true})})"); return ctx; };
  // no = คาดว่าเข้าไม่ได้: รอข้อความบนหน้าเข้าสู่ระบบ แล้วดูต่ออีก 1.5 วินาทีว่าไม่ได้เข้าเกม / นอกนั้นรอจนเกมเริ่มและพูดคำทัก (เครื่องทดสอบงานหนักช้าได้ จึงรอเหตุการณ์ ไม่รอเวลาตายตัว)
  const login = async (ctx, nm, mail, pw, no) => {
    const P = await H.client(nm, mail, { ctx, login: false }), p = P.page; await p.waitForFunction(() => { const a = document.getElementById('l_in'); return a && typeof a.onclick === 'function' && !a.closest('[hidden]'); }, null, { timeout: 120000 }); await sleep(400);
    if (uidOf(mail)) H.th.engine.write(null, [{ p: 'saves/' + uidOf(mail) + '/t', v: Date.now() - 900000 }], { admin: true }); // เซฟเก่า 15 นาที เกมจึงไม่ต้องรอเครื่องก่อนหน้าส่งต่อ 10 วินาที
    await p.fill('#l_name', nm); await p.fill('#l_mail', mail); await p.fill('#l_pass', pw); await p.evaluate(() => { window.lm277 = []; }); const NW = { noWaitAfter: true, timeout: 150000 }; if (ctx.touch277) await p.tap('#l_in', NW); else await p.click('#l_in', NW); // กดแล้วเกมเริ่มทันที หน้าเกมไม่ตอบหลายสิบวินาทีบนเครื่องช้า ห้ามให้ตัวกดรอจนหมดเวลา
    const lm = () => p.evaluate(() => window.lm277 || []); if (no) { await until(async () => (await lm()).length > 0, 60000); await sleep(1500); } else await until(async () => (await gok(P)) || (await lm()).some(t => /ไม่ถูกต้อง|ให้ครบ|ยังไม่มีชื่อ/.test(t)), 150000); // ถูกปฏิเสธแล้วไม่ต้องรอต่อ
    const inn = await gok(P), W2 = wrap(P); if (inn) await until(async () => !!(await hi(W2)), 20000); return { P: W2, inn, m: await lm(), app: await p.evaluate(() => !document.getElementById('app').hidden) };
  };
  const why = P => P.ev("(()=>{const C=window.__CSYNC||{},n=Date.now();let r=null;try{r=C.rd()}catch(e){}if(r){r.okT=n-r.okT;r.lastFs=n-r.lastFs}return {r,err:C.err||'',fail:C.fail||0,pend:C.pend?1:0,inF:C.inF?n-(C.inFT||0):0,stuck:C.inStuck||0,again:C.again||'',lock:window.__SAVE_LOCK?1:0,by:window.__LOCKBY||'',dup:window.__DUP?1:0,halt:window.__HALTED?1:0,fq:window.__FS_QUOTA?n-window.__FS_QUOTA:0,mode:mode}})()").catch(e => String(e)); // รอบ 326: เซฟไม่ขึ้นระบบบัญชีเมื่อไร บอกว่าเพราะอะไร
  const RT = 'ชื่อที่ถูกคือ ', HI = 'สวัสดี ';

  console.log('ก ชื่อบัญชีไม่ถูกทับ');
  const ctxA = await device(), A = wrap(await H.client(W.a, MA, { ctx: ctxA })); await fsSave(A);
  T('ก1 สมัครใหม่ ชื่อบัญชีและชื่อในเกมตรงกับที่พิมพ์', nameOf(MA) === W.a && (await pn(A)) === W.a, [nameOf(MA), await pn(A)]);
  { // ใช้ยันต์เปลี่ยนชื่อจริงในกระเป๋า พิมพ์ชื่อใหม่ กด Enter แล้วยืนยัน จากนั้นเล่นต่อจนเกมเซฟขึ้นระบบบัญชีรอบถัดไป (ทุก 10 นาที)
    await A.ev("(add('rename_card',1),mode='play',mn=null,useItem('rename_card'),1)"); await sleep(700); await A.type(W.n2); await sleep(500); await A.press('enter'); const r1 = await until(async () => nameOf(MA) === W.n2 && (await pn(A)) === W.n2, 8000), left = await A.ev("S.inv.some(a=>a.id==='rename_card')"), n = wr.length, sv = await fsSave(A, 1);
    T('ก2 ใช้ยันต์เปลี่ยนชื่อ แล้วเล่นต่อจนเซฟรอบถัดไป ชื่อบัญชียังเป็นชื่อใหม่ ไม่กลับเป็นชื่อเก่า', r1 && left === false && sv && wr.length > n && nameOf(MA) === W.n2 && (await pn(A)) === W.n2, [r1, left, sv, nameOf(MA), await pn(A), sv ? 0 : await why(A), wr.slice(-6)]); }
  { // เซิร์ฟเวอร์เกมหลุด เกมใช้ระบบบัญชีเก็บเซฟแทน (ทางสำรองรอบ 118)
    const n = wr.length; THM.cut(H, ctxA, true); await until(async () => { await A.ev("(()=>{try{S.exp+=1;save();window.__CLOUD_FLUSH(true)}catch(e){}return 1})()"); await sleep(1500); return wr.length > n; }, 60000);
    T('ก3 เซิร์ฟเวอร์เกมหลุด เซฟไปทางสำรองที่ระบบบัญชี ชื่อบัญชียังเป็นชื่อใหม่', wr.length > n && nameOf(MA) === W.n2 && wr.slice(n).every(w => w.k.includes('save') && (w.n === undefined || w.n === W.n2)), [nameOf(MA), wr.length - n, wr.length > n ? 0 : await why(A)]); THM.cut(H, ctxA, false); await sleep(1500); }
  await ctxA.addInitScript("(()=>{try{const A=window.__FFB_AUTH;if(A&&!A.currentUser)A.currentUser={uid:'" + uidOf(MA) + "',email:'" + MA + "',emailVerified:true,getIdToken:async()=>'t." + uidOf(MA) + "',reload:async()=>{}}}catch(e){}})()"); // เครื่องนี้จำการเข้าสู่ระบบไว้
  const nA = wr.length; slow = 7000; await A.page.reload(); const auto = await until(() => gok(A), 90000); await sleep(1500); slow = 0; await A.ev("(()=>{S.exp+=1;save();try{window.__CLOUD_FLUSH(true)}catch(e){}return 1})()"); const svA = await until(() => wr.length > nA, 20000);
  T('ก4 เปิดเกมใหม่ เข้าเกมเองตอนระบบบัญชีตอบช้า 7 วินาที แล้วเซฟ ชื่อบัญชีไม่ถูกชื่อสำรองทับ', auto && svA && nameOf(MA) === W.n2 && (await pn(A)) === W.n2, [auto, svA, nameOf(MA), await pn(A)]);
  const mem = await A.page.evaluate(() => ['ipo_rem', 'ipo_pre'].map(k => (JSON.parse(localStorage.getItem(k) || '{}') || {}).n)); T('ก5 ชื่อที่จำไว้ในเครื่องยังเป็นชื่อจริง', mem.every(n => n === W.n2), mem);
  { const q = await A.ev('window.__PL277'); // นับจำนวนครั้ง ไม่จับเวลา จึงไม่ขึ้นกับความเร็วเครื่อง (รุ่นก่อนแก้นับได้ 3,144,510 ครั้ง)
    T('ก6 เปิดเกมไม่ค้างนาน: วางผู้คนถามเขตไม่เกิน 100,000 ครั้ง (B277-07)', q > 0 && q <= 100000, q); }
  { // ตัวตรวจตอนเริ่มที่แบ่งเป็นชิ้น: ทำครบทุกชิ้นเองหลังเปิดเกม เกมปกติไม่ฟ้องอะไรเลย (B277-09 เดิมฟ้องผิด 29 จุดทุกครั้งที่ผู้พัฒนาเข้าเกม) และยังจับของเสียได้ อย่างละครั้งเดียว (ใส่กฎเสีย ระบบเสีย เขตที่ไม่มีสถานที่ คนซ้ำ และของชื่อซ้ำ แล้วเอาออก)
    await until(() => A.ev('!!window.__SC277'), 120000); const c = await A.ev('[window.__SC277&&window.__SC277.n,window.__SC277&&window.__SC277.of,window.__SC277&&window.__SC277.bad]'), W3 = ['กฎเสียสองเจ็ดเจ็ด', 'ระบบเสียสองเจ็ดเจ็ด', 'เขตเสียสองเจ็ดเจ็ด', 'คนเสียสองเจ็ดเจ็ด', 'ของเสียสองเจ็ดเจ็ด'];
    await until(() => A.ev('window.__DIAG().self.length===0'), 30000); const r = await A.ev("(()=>{const M=window.__MW,W3=" + JSON.stringify(W3) + ",d0=M.sys.goods.dgh;M.rule('zz277',W3[0],()=>false,null,{s:1});M.sys.goods.dgh=is=>is.push(W3[1]);Z.push({id:'zz277',n:W3[2],r:[1,1,2,2]});const p0=W.find(w=>w.npc&&!w.obj&&!w.fk),o0=W.find(w=>w.obj),n0=W.length;W.push(Object.assign({},p0,{n:W3[3]}),Object.assign({},o0,{n:W3[4]}),Object.assign({},o0,{n:W3[4]}));let L=[];try{L=window.__DIAG().self}finally{W.length=n0;M.G.splice(M.G.findIndex(r=>r.id==='zz277'),1);M.sys.goods.dgh=d0;Z.pop()}return [W3.map(w=>L.filter(t=>t.includes(w)).length),window.__DIAG().self]})()");
    T('ก7 ตัวตรวจตอนเริ่มที่แบ่งเป็นชิ้นทำครบทุกชิ้นเอง ไม่ฟ้องผิดในเกมปกติ และยังจับของเสียได้ครบอย่างละครั้งเดียว (B277-05 B277-09)', c[0] > 100 && c[0] === c[1] && c[2] === 0 && JSON.stringify(r) === '[[1,1,1,1,1],[]]', [c, r]); }
  { // ตอนเปิดเกมระบบอื่นเพิ่มของลงตาราง แล้วตัวตรวจตอนเริ่มทำงานก่อนตัวติดป้ายระดับ (เดินทุก 5 วินาที): ตัวตรวจเบื้องหลังต้องไม่ฟ้องว่าชื่อไม่บอกระดับ และป้ายต้องติดเองครบ (B284-02 เรื่องเดียวกับที่รอบ 168 แก้)
    const K = "'abcdefgh'.split('').map(k=>'zz277'+k)", r = await A.ev('(()=>{const K=' + K + ",s=I[Object.keys(I).find(k=>I[k].u==='eq'&&!I[k].prm)];K.forEach(k=>{I[k]=Object.assign({},s,{n:'ดาบลองสองเจ็ดเจ็ด'})});return 1})()") && (await A.dgh(), (await A.chk()).filter(t => /ระดับอุปกรณ์/.test(String(t))));
    const lb = await until(() => A.ev(K + ".every(k=>/ ระดับ/.test(I[k].n))"), 9000); await A.ev('(()=>{' + K + ".forEach(k=>delete I[k]);window.__GR160.label();return 1})()"); const af = (await A.chk()).filter(t => /ระดับอุปกรณ์/.test(String(t)));
    T('ก9 ของเพิ่มเข้าตารางตอนเปิดเกม ตัวตรวจไม่ฟ้องปลอมเรื่องป้ายระดับ และป้ายติดเองครบ (B284-02)', r.length === 0 && !!lb && af.length === 0, [r, !!lb, af]); }
  { // ผู้เล่นใหม่กดเดินไปมาต่อเนื่อง 24 วินาที เมนูเลือกโลก (ขึ้นเองหลังเริ่มโหลด 16 วินาที) ต้องไม่เด้งแย่งปุ่มเดิน แล้วต้องขึ้นเองเมื่อหยุดกด
    const N = wrap(await H.client('คนใหม่สองเจ็ด', 'n277n@test.x', { ctx: await device(), world: 1 })); await N.focus(); let pop = 0, mv = 0, last = '', k = 0; const t0 = Date.now();
    while (Date.now() - t0 < 24000 && !pop) { await N.press(k++ % 8 < 4 ? 'up' : 'down', 250); const q = await N.ev("[!!(mn&&mn.rj==='world'),S.x+','+S.y]"); if (q[0]) pop++; if (q[1] !== last) mv++; last = q[1]; }
    const up = await until(() => N.ev("mode==='menu'&&!!mn&&mn.rj==='world'"), 20000); T('ก8 ผู้เล่นใหม่ที่กำลังเดิน เมนูเลือกโลกไม่เด้งแย่งปุ่ม แล้วขึ้นเองเมื่อหยุดกด (B277-08)', pop === 0 && mv > 20 && up, [pop, mv, k, up]); await N.page.close(); }
  await A.page.close(); if (process.argv[3] === 'ก') { console.log('หยุดหลังหมวด ก: ผ่าน ' + ok + ' ข้อ ไม่ผ่าน ' + bad + ' ข้อ'); await H.close(); process.exit(bad ? 1 : 0); }

  console.log('ค เข้าสู่ระบบด้วยอีเมลและรหัสผ่าน'); const ctxB = await device(); // เครื่องที่สอง ใช้ซ้ำหลายข้อ (ครั้งแรกเป็นเครื่องใหม่ที่ไม่เคยจำอะไรไว้)
  { const r = await login(ctxB, W.x, MA, PW); const h = r.inn ? await hi(r.P) : ''; T('ค1 ชื่อพิมพ์ผิด อีเมลกับรหัสถูก เข้าเกมได้ด้วยชื่อจริง ทั้งหน้าเข้าสู่ระบบและคำทักในเกมบอกชื่อที่ถูก', r.inn && (await pn(r.P)) === W.n2 && r.m.some(t => t.startsWith(RT + W.n2)) && h.startsWith(RT + W.n2), [r.inn, h, r.m]);
    if (r.inn) { await fsSave(r.P); T('ค2 เข้าด้วยชื่อที่พิมพ์ผิดแล้วเซฟ ชื่อบัญชีไม่ถูกทับ', nameOf(MA) === W.n2, nameOf(MA)); } else T('ค2 เข้าด้วยชื่อที่พิมพ์ผิดแล้วเซฟ ชื่อบัญชีไม่ถูกทับ', false); await r.P.page.close(); }
  { const r = await login(ctxB, W.n2, MA, 'wrong-pass-9', 1), t = r.m[r.m.length - 1] || ''; T('ค3 รหัสผ่านผิด เข้าไม่ได้ และข้อความไม่พาไปแก้ที่ชื่อ', !r.inn && !r.app && /อีเมลหรือรหัสผ่านไม่ถูกต้อง/.test(t) && !/ชื่อ/.test(t), r.m); await r.P.page.close(); }
  { const r = await login(ctxB, '', MA, PW); const h = r.inn ? await hi(r.P) : ''; T('ค4 เว้นช่องชื่อว่าง อีเมลกับรหัสถูก เข้าเกมได้ คำทักบอกชื่อจริง', r.inn && (await pn(r.P)) === W.n2 && h.startsWith(HI + W.n2), [r.inn, h, r.m]); await r.P.page.close(); }
  { const r = await login(ctxB, W.n2, MA, '', 1); T('ค5 ไม่ใส่รหัสผ่าน เข้าไม่ได้ และบอกให้ใส่', !r.inn && r.m.some(t => /รหัสผ่านให้ครบ/.test(t)), r.m); await r.P.page.close(); }
  { const r = await login(ctxB, W.n2, MA, PW); const h = r.inn ? await hi(r.P) : ''; T('ค6 ชื่อถูกอยู่แล้ว เข้าได้ตามเดิม คำทักเหมือนเดิม ไม่มีข้อความเรื่องชื่อผิด', r.inn && (await pn(r.P)) === W.n2 && !r.m.some(t => t.includes(W.n2)) && h.startsWith(HI + W.n2), [h, r.m]); await r.P.page.close(); }
  { slow = 7000; const r = await login(await device(), W.y, MA, PW); slow = 0; const i = r.inn ? await pn(r.P) : null; if (r.inn) await fsSave(r.P); T('ค7 ระบบบัญชีตอบช้าตอนกดเข้าสู่ระบบ และชื่อพิมพ์ผิด ชื่อในเกมและชื่อบัญชียังเป็นชื่อจริง', r.inn && i === W.n2 && nameOf(MA) === W.n2, [r.inn, i, nameOf(MA)]); await r.P.page.close(); }
  { const c = await device({ userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36', viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true }); c.touch277 = 1; const r = await login(c, W.x, MA, PW); const h = r.inn ? await hi(r.P) : ''; T('ค8 โทรศัพท์ แตะปุ่มจริง ชื่อพิมพ์ผิดก็เข้าได้ ได้ชื่อจริง และได้ยินชื่อที่ถูก', r.inn && (await pn(r.P)) === W.n2 && h.startsWith(RT + W.n2), [h, r.m]); await r.P.page.close(); }

  console.log('ข บัญชีที่เคยถูกทับไปแล้ว หายเอง');
  hub.docs[key(MA)].name = W.d0;
  { const r = await login(ctxB, W.n2, MA, PW); const i = r.inn ? await pn(r.P) : null; if (r.inn) await fsSave(r.P); T('ข1 ชื่อบัญชีเคยถูกทับเป็นชื่อสำรอง เข้าด้วยชื่อจริงได้ เล่นแล้วชื่อบัญชีกลับเป็นชื่อจริงเอง', r.inn && i === W.n2 && nameOf(MA) === W.n2, [r.inn, i, nameOf(MA), r.m]); await r.P.page.close(); }
  hub.docs[key(MA)].name = W.d0;
  { const r = await login(await device(), W.y, MA, PW); const i = r.inn ? await pn(r.P) : null; if (r.inn) await fsSave(r.P); T('ข2 บัญชีที่เคยถูกทับ เข้าด้วยชื่อที่พิมพ์ผิด ได้ชื่อจริงจากเซฟ ไม่ใช่ชื่อที่พิมพ์ผิด', r.inn && i === W.n2 && nameOf(MA) === W.n2, [r.inn, i, nameOf(MA)]);
    if (r.inn) { const c = await r.P.chk(), g = (await r.P.dgh()).filter(x => /ชื่อบัญชี|ชื่อตัวละคร/.test(x)); T('ข3 ตัวตรวจเบื้องหลังและตัวตรวจตอนเริ่มไม่ฟ้องเรื่องชื่อ ไม่มีข้อผิดพลาดในหน้าเกม', !c.filter(x => /ชื่อ/.test(x)).length && Array.isArray(g) && !g.length && !r.P.errors.filter(e => !/404|BG |Failed to load/.test(e)).length, [c.slice(0, 3), g, r.P.errors.slice(0, 2)]); } else T('ข3 ตัวตรวจเบื้องหลังและตัวตรวจตอนเริ่มไม่ฟ้องเรื่องชื่อ ไม่มีข้อผิดพลาดในหน้าเกม', false);
    const look = "nmChk277().join('/')"; let b4 = '', a4 = '', n4 = ''; if (r.inn) { b4 = await r.P.ev("(S.pname=" + JSON.stringify(W.b) + "," + look + ")"); await until(async () => (await pn(r.P)) === W.n2, 20000); a4 = await r.P.ev(look); n4 = await pn(r.P); }
    T('ข4 ชื่อในเกมถูกทำให้ไม่ตรงกับบัญชี ตัวตรวจจับได้ แล้วตัวซ่อมคืนชื่อจริงเอง', r.inn && /ไม่ตรงกับชื่อบัญชี/.test(b4) && a4 === '' && n4 === W.n2, [b4, a4, n4]); await r.P.page.close(); }
  { // บัญชีที่ไม่มีชื่อเลย (สมัครแล้วเน็ตหลุดก่อนจดชื่อ)
    const B = wrap(await H.client(W.b, MB, { ctx: await device() })); await B.page.close(); delete hub.docs[key(MB)].name; H.th.engine.write(null, [{ p: 'saves/' + uidOf(MB), v: null }], { admin: true }); delete hub.docs[key(MB)].save;
    const r0 = await login(await device(), '', MB, PW, 1); T('ข5 บัญชีไม่มีชื่อที่ไหนเลยและเว้นช่องชื่อ เกมขอชื่อก่อน', !r0.inn && r0.m.some(t => /ใส่ชื่อตัวละคร/.test(t)), r0.m); await r0.P.page.close();
    const r = await login(await device(), W.b, MB, PW); const i = r.inn ? await pn(r.P) : null; if (r.inn) await fsSave(r.P); T('ข6 ใส่ชื่อแล้วเข้าได้ และบัญชีได้ชื่อนั้น', r.inn && i === W.b && nameOf(MB) === W.b, [r.inn, i, nameOf(MB)]); await r.P.page.close(); }
  { // เปิดลิงก์ตั้งรหัสผ่านใหม่จากอีเมล พิมพ์รหัสใหม่สองช่อง แล้วเกมเข้าให้เอง (ทางเข้าเกมทางที่สาม นอกจากปุ่มเข้าสู่ระบบและเข้าเอง)
    const c = await device(), NP = 'NewPass#277'; await c.exposeBinding('pw277', (src, pw) => { hub.users[MA].pw = pw; }); await c.addInitScript("(()=>{const f=window.__FFB&&window.__FFB.auth;if(f){f.verifyPasswordResetCode=async()=>'" + MA + "';f.confirmPasswordReset=async(a,c,pw)=>{await window.pw277(pw)}}})()");
    const P = await H.client(W.n2, MA, { ctx: c, login: false, url: GAME + '?mode=resetPassword&oobCode=c277&lang=th' }), p = P.page; const f = await until(() => p.evaluate(() => !document.getElementById('pr_form').hidden), 120000); if (f) { await p.fill('#pr_p1', NP); await p.fill('#pr_p2', NP); await p.click('#pr_ok', { noWaitAfter: true, timeout: 150000 }); }
    const inn = f && await until(() => gok(P), 150000), w = wrap(P); if (inn) { await until(async () => !!(await hi(w)), 20000); await fsSave(w); }
    T('ค9 ตั้งรหัสผ่านใหม่จากลิงก์ในอีเมลแล้วเกมเข้าให้เอง ได้ชื่อจริง คำทักปกติ ชื่อบัญชีไม่ถูกทับ', inn && hub.users[MA].pw === NP && (await pn(w)) === W.n2 && (await hi(w)).startsWith(HI + W.n2) && nameOf(MA) === W.n2, [f, inn, inn && await hi(w), nameOf(MA)]); await p.close(); hub.users[MA].pw = PW; }
  { // โหมดเก็บในเครื่อง (หน้าเกมที่ไม่ได้ตั้งค่าระบบบัญชี) ใช้กฎเดียวกัน
    const h0 = H.html, MC = 'n277c@test.x'; H.html = h0.replace('const CLOUD=!!FIREBASE_CONFIG', 'const CLOUD=false'); const ctx = await device(), C = wrap(await H.client(W.b, MC, { ctx })); const c1 = await pn(C); await C.page.evaluate(() => { localStorage.removeItem('ipo_rem'); sessionStorage.clear(); }); await C.page.close();
    const r = await login(ctx, W.x, MC, PW), n = r.inn ? await pn(r.P) : '', h = r.inn ? await hi(r.P) : ''; await r.P.page.evaluate(() => { localStorage.removeItem('ipo_rem'); sessionStorage.clear(); }); await r.P.page.close(); const w = await login(ctx, W.b, MC, 'wrong-pass-9', 1); await w.P.page.close();
    T('ค10 โหมดเก็บในเครื่อง ชื่อผิดรหัสถูกเข้าได้ด้วยชื่อจริง รหัสผิดเข้าไม่ได้', h0 !== H.html && c1 === W.b && r.inn && n === W.b && h.startsWith(RT + W.b) && !w.inn && w.m.some(t => /อีเมลหรือรหัสผ่านไม่ถูกต้อง/.test(t)), [c1, r.inn, n, h, w.inn, w.m]); H.html = h0; }
  console.log('ผ่าน ' + ok + ' ข้อ ไม่ผ่าน ' + bad + ' ข้อ'); await H.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(1); });
