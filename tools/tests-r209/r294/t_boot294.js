'use strict';
// ชุดทดสอบรอบ 294 (B294-13): เปิดเกมแบบผู้เล่นจริงแล้วยืนเฉยๆ ตัวกัน ตัวซ่อมอัตโนมัติ และตัวตรวจของทุกระบบต้องเงียบ
// ทำไมต้องมี: ตัวกันใหม่ของร้านหยกฟ้องว่าลูปหยุดเดินบนเครื่องผู้เล่นจริง 11 เครื่องทันทีที่ขึ้นเว็บ (25 ธ.ค. 2569 01:56) ทั้งที่ลูปไม่ได้หยุด
// ชุดทดสอบเดิมล้างตัวนับของตัวกันก่อนแกล้งทำพัง จึงไม่มีข้อไหนดูว่าตอนเปิดเกมปกติมีตัวกันฟ้องหรือเปล่า ชุดนี้ดูทุกตัวของทุกระบบ ไม่ใช่เฉพาะร้านหยก
// เครื่อง ก คอมพิวเตอร์ความเร็วปกติ   เครื่อง ข โทรศัพท์ หน่วงหน่วยประมวลผล 4 เท่า (เครื่องจริงช้ากว่าเครื่องทดสอบ ลำดับของตัวจับเวลาตอนเปิดเกมจึงต่างกัน)
// ใช้: node --no-warnings tools/tests-r209/r294/t_boot294.js index.html    ต้องขึ้นว่า ผ่าน 26 ไม่ผ่าน 0    ราว 2 นาที
// ข้อ ง1 ถึง ง4 เพิ่มรอบ 328 (B328-01 เข้าเกมแล้วขยับไม่ได้นาน): นับจำนวนครั้ง ไม่จับเวลา ผลจึงไม่ขึ้นกับความเร็วเครื่อง เกมรุ่นก่อนแก้ตกข้อ ง1 ด้วยเลขราว 7,000 ครั้ง
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const FIXS = 'ซ่อม' + 'อัตโนมัติ: '; // หัวข้อของบันทึกบั๊กที่ตัวซ่อมเขียน
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
// ตัวซ่อมที่วัดความหนักของเครื่องทำงานได้จริงบนเครื่องที่ถูกหน่วง ไม่ใช่การฟ้องเท็จ จึงไม่นับ (ข้อความของตัวซ่อมพวกนี้มีคำว่า หนักเกิน หรือ ใช้เวลาเกิน)
const SLOW = /หนักเกิน|ใช้เวลาเกิน/, ROAM = /^อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน)/, WAIT = 21000; // ตัวกันที่จับเวลาใช้เกณฑ์ 12 วินาที จึงยืนรอให้เกินเกณฑ์ก่อนอ่านผล
// ถามตัวตรวจเบื้องหลังก่อนตัวตรวจตอนเริ่มเสมอ ตัวตรวจตอนเริ่มทำรวดเดียวหน้าเกมค้าง 1 ถึง 3 วินาที เสียงที่จบระหว่างนั้นยังไม่ถูกเก็บ ตัวตรวจเสียงจึงฟ้องเท็จ (B328-03)
const READ = `(()=>{const G=window.__GDL278||[],K=window.__KP295||null,B=(typeof BUGL!=='undefined'&&Array.isArray(BUGL))?BUGL:null,dg=[];
  const ck=[];CHK.forEach(f=>{try{(f()||[]).forEach(x=>ck.push(String(x)))}catch(e){ck.push('ตัวตรวจพัง '+e.message)}});
  (window.__R5DGH||[]).forEach(f=>{try{f(dg)}catch(e){dg.push('ตัวตรวจตอนเริ่มพัง '+e.message)}});
  return {n:G.length,ids:G.map(g=>g.id),hit:G.filter(g=>g.hit||g.ok||g.bad||g.offT).map(g=>[g.id,g.n,g.hit|0,g.ok|0,g.bad|0,String(g.lastM||'')]),
   kp:K?[K.back|0,K.set|0,K.cut|0,K.err|0,String(K.last||'')]:null,log:B?B.map(e=>String(e.s)+': '+String(e.m)):null,dg:dg.map(String),ck,mode:String(mode)}})()`;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r294/t_boot294.js ไฟล์เกม'); process.exit(2); }
  // รอบ 347 (B347-01): เซิร์ฟเวอร์จริงมีประกาศสะสมราว 5,000 แถว ทุกเครื่องรับทั้งหมดราว 4 วินาทีหลังเข้าเกม เดิมชุดนี้เปิดกับเซิร์ฟเวอร์ว่าง จึงไม่เคยเห็นหน้าเกมค้าง
  const H = await mk(file, {}), GA = 5000; { const { pushId } = require('../../../server/src/server'), t0 = Date.now() - 50 * 864e5, L = []; for (let i = 0; i < GA; i++) { const t = t0 + i * 800000; L.push(['giftall/' + pushId(t), i % 3 ? { an: 1, msg: 'ประกาศทดสอบลำดับที่ ' + i + ' ข้อความยาวพอสมควรเหมือนของจริงในเกม', f: 'ผู้พัฒนา', by: 'dev', t } : { snd: 1, k: 'r' + i, by: 'dev', f: 'ผู้พัฒนา', t }]); } for (let i = 0; i < GA; i += 500) H.hub.write(L.slice(i, i + 500), null); }
  const slow = await H.mkCtx({ userAgent: UA, viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  slow.on('page', async p => { try { const c = await slow.newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 }); } catch (e) { console.log('วัดได้ หน่วงเครื่อง ข ไม่ได้ ' + e.message); } });
  const fast = await H.mkCtx({}); await fast.addInitScript(() => { let n = 0; const f = URL.createObjectURL.bind(URL); URL.createObjectURL = b => { n++; return f(b); }; window.urlCount328 = () => n; const W = window.WebSocket; window.rx347 = []; window.WebSocket = class extends W { set onmessage(g) { super.onmessage = g && (e => { const t = performance.now(), z = String(e.data).length; g(e); window.rx347.push([z, performance.now() - t]); }); } get onmessage() { return super.onmessage; } }; }); // นับการขอที่อยู่จริงของไฟล์ตั้งแต่เปิดหน้าเว็บ
  const A = wrap(await H.client('คนยืนเฉยคอม', 'b294a@test.x', { ctx: fast, settle: 10 })), u0 = await A.page.evaluate(() => window.urlCount328()), tA = Date.now(), B = wrap(await H.client('คนยืนเฉยมือถือ', 'b294b@test.x', { ctx: slow })), tB = Date.now();
  for (const [nm, C, t0] of [['ก คอมพิวเตอร์', A, tA], ['ข โทรศัพท์เครื่องช้า', B, tB]]) {
    const left = t0 + WAIT - Date.now(); if (left > 0) await sleep(left); const r = await C.ev(READ), k = nm[0];
    const fix = (r.log || []).filter(x => x.startsWith(FIXS) && !SLOW.test(x));
    console.log('วัดได้ เครื่อง ' + nm + ' ตัวกัน ' + r.n + ' ตัว เคยฟ้อง ' + r.hit.length + ' บันทึกบั๊ก ' + (r.log ? r.log.length : -1) + ' ข้อ');
    T(k + '1 เปิดเกมแล้วยืนเฉย 21 วินาที ตัวกันของทุกระบบไม่ฟ้องเลยแม้แต่ตัวเดียว (' + nm + ')', r.n >= 40 && r.ids.includes('jd_tick') && r.ids.includes('fst_tick') && r.hit.length === 0, { n: r.n, hit: r.hit });
    T(k + '2 ตัวซ่อมอัตโนมัติไม่ได้ซ่อมอะไรเลย บันทึกบั๊กไม่มีข้อความซ่อม', Array.isArray(r.log) && fix.length === 0, { fix: fix.slice(0, 6), log: (r.log || []).slice(0, 6) });
    T(k + '3 ตัวซ่อมของระบบเก่าไม่ได้ใส่อะไรคืน ไม่ได้ตั้งค่าใหม่ ไม่มีข้อผิดพลาด', !!r.kp && r.kp.slice(0, 4).every(v => v === 0), r.kp);
    // เครื่อง ข ถูกหน่วง 4 เท่า ตัวตรวจที่วัดว่าระบบอื่นทำงานทันเวลาหรือไม่ฟ้องได้จริง จึงพิมพ์ไว้ให้เห็นแต่ไม่ใช้ตัดสิน เครื่อง ก ความเร็วปกติต้องว่างทุกข้อ
    const ck = k === 'ข' ? [] : r.ck; if (k === 'ข' && r.ck.length) console.log('วัดได้ เครื่อง ข ตัวตรวจเบื้องหลังตอนเครื่องช้า ' + JSON.stringify(r.ck.slice(0, 4)));
    T(k + '4 ตัวตรวจเบื้องหลังและตัวตรวจตอนเริ่มว่าง เกมอยู่ในโหมดเล่น', ck.length === 0 && r.dg.filter(x => !ROAM.test(x)).length === 0 && r.mode === 'play', { ck: r.ck.slice(0, 6), dg: r.dg.slice(0, 6), mode: r.mode });
    // รอบ 344 (B344-04): ข้อความเข้าเกมต้องรอน้องสาวพูดจบทั้งเครื่องเร็วและเครื่องช้า เวลารอนับจากตอนที่เกมเริ่มครบ
    const gr = await C.ev("(()=>{const w=HOOK.WEL,m=window.__SAYS.find(x=>/^(ข้อความประจำวัน|ไม่มีประกาศใหม่|ของใหม่ในเกม)/.test(x[1]));return {st:w.st,gap:m?m[0]-w.till:null,wait:w.at-window.__BT341.end}})()"); console.log('วัดได้ เครื่อง ' + k + ' คำต้อนรับกับข้อความแรก ' + JSON.stringify(gr));
    T(k + '5 ข้อความเข้าเกมมาหลังน้องสาวพูดจบ ไม่พูดทับกัน', gr.gap !== null && (gr.st !== 1 || gr.gap >= -50), gr);
  }
  // ค1 รอบ 320 (B320-08): ข่าวเก่าลงทีหลังแล้วลำดับสลับ ตัวกันต้องเรียงเองเงียบๆ ไม่ฟ้องและไม่นับเป็นการซ่อม แต่ถ้าแย่งกันเรียงไม่จบต้องฟ้อง
  const n5 = await A.ev(`(()=>{const M=window.__MW,r=M.G.find(x=>x.id==='rc_news'),a=NEWS.find(n=>n&&n.gd==='r223'),b=NEWS.find(n=>n&&/^r222/.test(String(n.gd||''))),f0=M.fix,q0=r.nq|0,mix=()=>{b.id=a.id+50;r.bad=Date.now()-1e5;return !r.ok()},hit=()=>M.run('chk').some(x=>x.id==='rc_news'),o={};o.a=mix();o.b=hit();o.c=!!r.ok();o.d=M.fix-f0;o.e=(r.nq|0)-q0;r.nq=99;o.f=mix();o.g=hit();r.nq=q0;r.fix();o.h=hit();return o})()`);
  T('ค1 ข่าวเก่าลงทีหลัง ลำดับสลับ ตัวกันเรียงเองก่อน ไม่ฟ้อง ไม่นับเป็นการซ่อม และยังฟ้องเมื่อแย่งกันเรียงไม่จบ', JSON.stringify(n5) === '{"a":true,"b":false,"c":true,"d":0,"e":1,"f":true,"g":true,"h":false}', n5);
  // ---------- ง เข้าเกมแล้วขยับได้ทันที (รอบ 328) ----------
  const d0 = await A.ev("(()=>{const K=window.__AUDIO.KN;return {n:Object.keys(K.url).length,at:K.src?K.src.at.size:-1,mk0:K.src?K.src.mk0:-1,emb:Object.keys(K.bytes).length}})()"); console.log('วัดได้ ชื่อเสียง ' + d0.n + ' ขอที่อยู่จริงตอนเข้าเกม ' + u0 + ' ครั้ง');
  T('ง1 เข้าเกมโดยไม่ขอที่อยู่จริงของเสียงทีละไฟล์ (เดิมราว 7,000 ครั้งรวดเดียว หน้าเกมค้าง) เสียงยังลงทะเบียนครบ', d0.n > 8000 && d0.at > 6500 && d0.mk0 >= 0 && d0.mk0 <= 20 && u0 <= 20, { d0, u0 });
  // เสียงทุกแหล่งต้องถอดรหัสได้จริง: ฝังในไฟล์ ชุดเสริม ชุดประจำ 3 ชุด ลูปบรรยากาศ และชื่อแฝง ความยาวตรงกับทะเบียน
  const PICK = "(()=>{const K=window.__AUDIO.KN,M=window.__SFXX189.man,B=Object.values(M.beds),q=(L,f)=>L.filter(n=>K.url[n]&&!K.buf[n]&&(!f||f(n))).slice(0,3);return {emb:q(Object.keys(K.bytes),n=>/^r_/.test(n)),ext:q(Object.keys(EXT188.has)),p0:q(M.e.filter(e=>e[1]===0).map(e=>e[0])),p1:q(M.e.filter(e=>e[1]===1).map(e=>e[0])),p6:q(M.e.filter(e=>e[1]===6).map(e=>e[0])),bed:q(B.map(b=>b[0])),al:q(Object.keys(M.al))}})()";
  const hear = async L => { let r = []; for (let i = 0; i < 40; i++) { r = await A.ev(`(()=>{const U=window.__AUDIO,K=U.KN,L=${JSON.stringify(L)};L.filter(n=>!K.buf[n]).forEach(n=>U.knWant(n,1));return L.map(n=>[n,K.buf[n]?K.buf[n].duration:0,K.dur[n],U.KQ.fail[n]|0])})()`); if (r.every(x => x[1] > 0)) break; await sleep(250); } return r; };
  await A.press('right'); const pk = await A.ev(PICK), hv = await hear([].concat(...Object.values(pk))), off = hv.filter(x => !(x[1] > 0) || Math.abs(x[1] - x[2]) > .35 || x[3]);
  T('ง2 เสียงจากทุกแหล่งถอดรหัสได้จริง ความยาวตรงกับทะเบียน (ฝังในไฟล์ ชุดเสริม ชุดประจำ ลูปบรรยากาศ ชื่อแฝง)', Object.values(pk).every(L => L.length > 0) && off.length === 0, { n: Object.values(pk).map(L => L.length), off: off.slice(0, 5) });
  // เสียงที่ยังไม่ถอดรหัสต้องดังได้ทันทีจากตัวเล่นสำรอง และขอที่อยู่จริงเฉพาะเสียงนั้น
  const pl = await A.ev("(()=>{const U=window.__AUDIO,K=U.KN,m0=K.src.mk,r=Object.keys(U.ROLE).find(r=>{const R=U.ROLE[r];return R.bus!=='bgm'&&!R.ins&&!R.loop&&R.kn&&R.kn.length&&R.kn.every(e=>!K.buf[e.kn])});if(!r)return {r:''};const e=U.play(r,.3);window.pl328=e&&e.a;return {r,src:e&&e.a?String(e.a.src).slice(0,5):'',mk:K.src.mk-m0}})()");
  await sleep(700); const p2 = await A.page.evaluate(() => 1) && await A.ev("(()=>{const a=window.pl328;return a?[a.error?a.error.code:0,a.readyState,a.currentTime>0||a.ended]:null})()");
  T('ง3 เสียงที่ยังไม่ถอดรหัสดังได้จากตัวเล่นสำรอง ขอที่อยู่จริงครั้งเดียว', pl.src === 'blob:' && pl.mk === 1 && !!p2 && p2[0] === 0 && p2[1] >= 2 && p2[2] === true, { pl, p2 });
  // แกล้งทำทะเบียนหาย ทั้งเสียงที่ฝังในไฟล์และเสียงของชุดที่โหลดมา ต้องฟ้อง ซ่อมเอง แล้วเงียบ และเสียงกลับมาถอดได้
  const LOST = "(window.__GDL278||[]).filter(g=>/^(en_|snl_)/.test(g.id)).map(g=>[g.id,String(g.chk()||'')]).filter(x=>x[1])", FIX = "(()=>{const fx=[];(window.__R5FXH||[]).forEach(h=>{try{h(fx)}catch(e){fx.push(['X',e.message])}});return fx.map(x=>x[0])})()";
  const br = await A.ev(`(()=>{const U=window.__AUDIO,K=U.KN,M=window.__SFXX189.man,L=[Object.keys(K.bytes).find(n=>/^r_/.test(n)&&!K.buf[n]),Object.keys(EXT188.has).find(n=>!K.buf[n]),M.e.find(e=>e[1]===0&&!K.buf[e[0]])[0],Object.values(M.beds).find(b=>K.url[b[0]]&&!K.buf[b[0]])[0]];L.forEach(n=>K.src.at.delete('kn:'+n));return {L,bad:${LOST}}})()`);
  await A.ev(FIX); const after = await A.ev(`(()=>{const K=window.__AUDIO.KN;return {bad:${LOST},in:${JSON.stringify(br.L)}.map(n=>K.src.at.has(K.url[n])),size:K.src.at.size===K.src.n}})()`); /* ซ่อมครั้งเดียวต้องหาย (B328-02) */ const hb = await hear(br.L);
  const rl = await A.ev(`(()=>{const q=window.__AUDIO.KN.src,H=()=>CHK.map(f=>{try{return f()}catch(e){return []}}).flat().filter(t=>/^เข้าเกม: .*ที่อยู่จริง/.test(String(t))).length,o=[];for(let i=0;i<230;i++)q.real.set('t328'+i,'blob:x'+i);q.err=2;o.push(H());const f=${FIX};o.push(f.includes('en_real'),q.real.size<=200,q.err,H());[...q.real.keys()].filter(k=>/^t328/.test(k)).forEach(k=>q.real.delete(k));return o})()`);
  T('ง4 ทะเบียนเสียงหาย 4 เสียงจาก 4 แหล่ง และที่อยู่จริงค้างเกินเพดาน ตัวกันฟ้อง ซ่อมคืนเอง แล้วเงียบ เสียงกลับมาถอดรหัสได้', br.bad.some(x => x[0] === 'en_src') && after.bad.length === 0 && after.in.every(Boolean) && after.size && hb.every(x => x[1] > 0) && JSON.stringify(rl) === '[1,true,true,0,0]', { br, after, hb, rl });
  // ---------- จ เริ่มเกมทีละช่วง (รอบ 341 B341-01) นับจำนวน ไม่จับเวลา เกมรุ่นก่อนแก้ไม่มีตัวเดิน ตกข้อ จ1 ----------
  const bt = await A.ev("(()=>{const B=window.__BT341;return B?{on:B.on,n:B.n,q:B.q.length,ev:B.ev.length,err:B.err,left:B.left(),nat:[setTimeout,setInterval,clearTimeout,EventTarget.prototype.addEventListener].every(f=>/native code/.test(Function.prototype.toString.call(f))),mx:B.mx,ms:B.ms,wt:B.wt}:null})()"); console.log('วัดได้ เริ่มเกมทีละช่วง ' + JSON.stringify(bt));
  T('จ1 เกมเริ่มทีละช่วง ครบ ไม่มีงานค้าง และคืนตัวจับเวลากับตัวฟังของเบราว์เซอร์แล้ว', !!bt && !bt.on && bt.n >= 3 && !bt.q && !bt.ev && !bt.err && !bt.left && bt.nat, bt);
  // แกล้งเริ่มใหม่ด้วยโค้ดจำลอง 5 ช่วง ระหว่างช่องว่างยิงปุ่มและเหตุการณ์เข้าไป ต้องไม่มีอะไรแทรกจนกว่าจะครบ แล้วงานที่พักไว้ทำต่อตามลำดับ
  if (bt) {
    const g = await A.ev(`(()=>{const B=window.__BT341,L=window.bt341L=[],nat=setTimeout.bind(window),sl=B.SL;window.bt341S=[B.n,B.mx,B.ms];B.SL=1;const hit=()=>{L.push('gap');document.dispatchEvent(new KeyboardEvent('keydown',{key:'z',bubbles:true}));document.dispatchEvent(new Event('bt341'))};
      const F=f=>{for(const t=performance.now();performance.now()-t<20;);L.push(f)},on=e=>L.push('K');document.addEventListener('keydown',on);
      const p0=B.post;B.post=f=>p0(()=>{hit();f()});/* ยิงในช่องว่างทุกช่องพอดี ไม่พึ่งนาฬิกาของเครื่อง */
      B.run((function*(){setTimeout(()=>L.push('t1'),0);const x=setTimeout(()=>L.push('BAD'),0);const iv=setInterval(()=>{L.push('i');clearInterval(iv)},5);document.addEventListener('bt341',()=>L.push('E'));F('s1');yield 0;F('s2');yield 0;setTimeout(()=>L.push('t2'),0);F('s3');yield 0;clearTimeout(x);F('s4');yield 0;F('s5')}));B.idle().then(()=>L.push('idle'));
      nat(()=>{B.post=p0;document.removeEventListener('keydown',on);document.dispatchEvent(new Event('bt341'));B.SL=sl;[B.n,B.mx,B.ms]=window.bt341S;window.bt341R={L,left:B.left(),on:B.on}},900);return 1})()`); await sleep(1500);
    const r = await A.page.evaluate(() => window.bt341R), s5 = r.L.indexOf('s5'), pre = r.L.slice(0, s5 + 1).filter(x => x !== 'gap'), post = r.L.slice(s5 + 1).filter(x => /^(idle|t1|t2|i)$/.test(x));
    T('จ2 ระหว่างเริ่มไม่มีตัวจับเวลา ปุ่ม หรือตัวฟังแทรก แล้วทำต่อตามลำดับหลังครบ ตัวที่ยกเลิกแล้วไม่ทำ', g === 1 && pre.join() === 's1,s2,s3,s4,s5' && r.L.slice(0, s5).filter(x => x === 'gap').length === 5 && !r.L.includes('K') && post[0] === 'idle' && post.indexOf('t1') < post.indexOf('t2') && post.includes('i') && post.filter(x => x === 't1').length === 1 && !r.L.includes('BAD') && r.L[r.L.length - 1] === 'E' && !r.left && !r.on, r);
    // สัญญาณของช่วงถัดไปหาย (หน้าเว็บถูกพักแล้วตื่น) ตัวซ่อมต้องปลุกให้เดินต่อเอง
    const w = await A.ev(`(()=>{const B=window.__BT341,p=B.post,sl=B.SL;window.bt341S=[B.n,B.mx,B.ms];B.SL=1;let k=0;B.post=f=>{if(++k===2)return;p(f)};B.run((function*(){for(const t=performance.now();performance.now()-t<5;);yield 0;window.bt341W=1}));window.bt341E=()=>{B.post=p;B.SL=sl;[B.n,B.mx,B.ms]=window.bt341S;const o=[window.bt341W,B.rs,B.on];B.rs=0;return o};return 1})()`); await sleep(8000);
    const w2 = await A.page.evaluate(() => window.bt341E()); T('จ3 ช่วงถัดไปหายกลางทาง ตัวซ่อมปลุกให้เริ่มต่อจนครบเอง', w === 1 && w2[0] === 1 && w2[1] >= 1 && !w2[2], w2);
    const z = await A.ev(`(()=>{const B=window.__BT341,G=(window.__GDL278||[]).find(x=>x.id==='bt_left'),o=[];B.end=Date.now()-20000;o.push(String(G.chk()||''));B.q.push([1,()=>{window.bt341Z=1}]);o.push(String(G.chk()||''));G.fix();return o})()`); await sleep(400);
    const z2 = await A.ev("[window.bt341Z,String((window.__GDL278||[]).find(x=>x.id==='bt_left').chk()||'')]"); T('จ4 งานที่พักไว้ค้าง ตัวกันฟ้อง ซ่อมแล้วงานถูกทำต่อและตัวกันเงียบ', z[0] === '' && /งานที่พักไว้/.test(z[1]) && z2[0] === 1 && z2[1] === '', { z, z2 });
  } else ['จ2', 'จ3', 'จ4'].forEach(k => T(k + ' ไม่มีตัวเดิน', false));
  // ---------- ฉ หลังข้อความขึ้นหน้าเกมไม่ค้าง (รอบ 344 B344-01) เทียบกับความเร็วของเครื่องที่กำลังรัน ไม่ใช้เวลาตรงๆ เกมรุ่นก่อนแก้ตกข้อ ฉ1 ด้วยชิ้นที่หนัก 5 ถึง 7 หน่วย ----------
  const hv1 = await A.ev(`(()=>{const mn=(f,k)=>{let m=1e9;for(let i=0;i<k;i++){const t=performance.now();try{f()}catch(e){}m=Math.min(m,performance.now()-t)}return m},U=mn(()=>{let x=0;for(let i=0;i<3e6;i++)x+=Math.sqrt(i%97);window.u344=x},7),L=[],R=(k,F,a)=>F.forEach((f,i)=>{let m=mn(()=>f(a||[]),1);if(m>U*1.5)m=Math.min(m,mn(()=>f(a||[]),4));L.push([k+i,+(m/U).toFixed(2),String(f).replace(/\\s+/g,' ').slice(0,90)])});R('ตอนเริ่ม ',window.__R5DGH);R('เบื้องหลัง ',CHK);L.sort((a,b)=>b[1]-a[1]);return {U:+U.toFixed(1),n:L.length,top:L.slice(0,5)}})()`);
  console.log('วัดได้ หนึ่งหน่วย ' + hv1.U + ' มิลลิวินาที ชิ้นหนักสุด ' + JSON.stringify((hv1.top || []).map(x => x.slice(0, 2))));
  T('ฉ1 ตัวตรวจตอนเริ่มและตัวตรวจเบื้องหลังทุกชิ้นเบา ไม่มีชิ้นไหนทำหน้าเกมค้างนานบนเครื่องช้า', hv1.n > 450 && hv1.top[0][1] < 3, hv1);
  // ฉ6 (รอบ 347 B347-01): รับประกาศสะสม 5,000 แถวแล้วเรียงครั้งเดียว เกมรุ่นก่อนแก้ใช้หลายร้อยหน่วย ผู้เล่นขยับไม่ได้หลายวินาทีตอนข้อความเริ่มอ่าน
  const rx = await A.page.evaluate(() => window.rx347.slice().sort((a, b) => b[1] - a[1])), big = Math.max(0, ...rx.map(x => x[0])), top = rx[0] || [0, 1e9]; console.log('วัดได้ ข้อความยาวสุดจากเซิร์ฟเวอร์ ' + big + ' ตัวอักษร รับนานสุด ' + (top[1] / hv1.U).toFixed(1) + ' หน่วย');
  T('ฉ6 ประกาศสะสม 5,000 แถวมาถึงหลังเข้าเกม หน้าเกมไม่ค้าง', big > 400000 && top[1] / hv1.U < 40, { big, top, U: hv1.U });
  if (await A.ev('!!window.__FZ344&&!!window.__SCP') !== true) ['ฉ2', 'ฉ3', 'ฉ4', 'ฉ5', 'ฉ7'].forEach(k => T(k + ' ไม่มีตัวจับหน้าเกมค้าง', false)); else {
  const BL = "BUGL.filter(e=>e.s==='หน้าเกมค้าง').map(e=>e.m)", FR = (extra) => `(()=>{const F=window.__FZ344,w=HOOK.WEL;w.st=1;w.till=Date.now()-3000;F.done=0;F.t0=Date.now();F.n=F.mx=0;F.la=null;F.job=F.w='';F.go();for(let i=BUGL.length-1;i>=0;i--)if(BUGL[i].s==='หน้าเกมค้าง')BUGL.splice(i,1);${extra || ''};return 1})()`;
  await A.ev(FR()); await sleep(2500); const q1 = await A.ev(`(()=>{const F=window.__FZ344,m=F.mx;F.end();return [m>=1000,${BL}.length,F.iv]})()`);
  T('ฉ2 หน้าเกมไม่ค้าง ตัวจับไม่จดอะไร จบแล้วเลิกจับเวลาเอง', q1[0] === (q1[1] > 0) && q1[2] === 0, q1);
  await A.ev(FR("window.__JOB344.n=''")); await sleep(800); await A.ev("(()=>{const t=performance.now();while(performance.now()-t<1600);window.__JOB344.on('ตัวตรวจทดสอบ',performance.now()-t);return 1})()"); await sleep(900);
  const q2 = await A.ev(`(()=>{window.__FZ344.end();const L=document.getElementById('logall');return {m:${BL},spk:window.__SPK.some(x=>/หน้าเกมค้าง|หลังเข้าเกม /.test(x[2])),log:/หน้าเกมค้าง/.test((L?L.textContent:'')+document.getElementById('log').textContent)}})()`);
  T('ฉ3 หน้าเกมค้างตอนอ่านข้อความ ตัวจับจดช่วง ความนาน และงานที่ทำให้ค้างครั้งเดียว ผู้เล่นไม่ได้ยินอะไร', q2.m.length === 1 && ['หลังเข้าเกม ', 'ตอนอ่านข้อความ', 'วินาที', 'ทดสอบ'].every(x => q2.m[0].includes(x)) && !q2.spk && !q2.log, q2);
  // ฉ7 (รอบ 347): ค้างเพราะข้อมูลช่องไหน ตัวจับต้องบอกชื่อช่องนั้น และนานเกินนาทีก็ยังนับเมื่อรู้แน่ว่ากำลังรับข้อมูล
  const q7 = await A.ev(`(()=>{const F=window.__FZ344,M=window.__TH267.m,o=[],run=(mx,gap)=>{const T=window.__TH267;T.m=Object.assign({},M,{thaiState:()=>Object.assign(M.thaiState(),{mx})});try{${FR("F.l=performance.now()-gap;F.la=null")};return 1}finally{window.r347=()=>{T.m=M}}};run([9000,'giftall'],9300);return 1})()`); await sleep(700);
  const q7b = await A.ev(`(()=>{const F=window.__FZ344;F.end();const m=${BL};window.r347();return m})()`), q7c = await A.ev("(()=>{const x=window.__TH267.m.thaiState().mx;return [Array.isArray(x),x&&x[0]>=0,x&&typeof x[1]==='string'&&!/\\//.test(x[1])]})()");
  T('ฉ7 ค้างเพราะรับข้อมูล ตัวจับบอกชื่อช่องชั้นแรก ไม่มีรหัสผู้เล่น', q7 === 1 && q7b.length === 1 && /แปดวินาทีขึ้นไป รับข้อมูลช่อง giftall/.test(q7b[0]) && q7c.every(Boolean), { q7, q7b, q7c });
  await A.ev(FR()); const q3 = await A.ev("(()=>{const F=window.__FZ344,G=(window.__GDL278||[]).find(x=>x.id==='fz_run'),o=[String(G.chk()||'')];clearInterval(F.iv);F.at=Date.now()-30000;o.push(String(G.chk()||''));G.fix();return o})()"); await sleep(700);
  const q4 = await A.ev("(()=>{const F=window.__FZ344,G=(window.__GDL278||[]).find(x=>x.id==='fz_run'),r=[String(G.chk()||''),Date.now()-F.at<700];F.end();return r})()"); T('ฉ4 ตัวจับหน้าเกมค้างหยุดเดิน ตัวกันฟ้อง ซ่อมแล้วเดินต่อและเงียบ', q3[0] === '' && /ไม่เดิน/.test(q3[1]) && q4[0] === '' && q4[1], { q3, q4 });
  // ผู้เล่นที่กำลังกดปุ่มอยู่ต้องไม่ถูกตัวตรวจตอนเริ่มแทรก หยุดกดแล้วตรวจครบทุกชิ้นเหมือนเดิม
  await A.reload(); for (let i = 0; i < 22; i++) await A.press(i % 2 ? 'right' : 'left', 380); const p1 = await A.ev("[window.__SCP().i,!!window.__SC277]"); let p9 = null; for (let i = 0; i < 140 && !p9; i++) { await sleep(500); p9 = await A.ev('window.__SC277||null'); }
  console.log('วัดได้ ตัวตรวจตอนเริ่ม ' + JSON.stringify(p9)); T('ฉ5 กดปุ่มอยู่ ตัวตรวจตอนเริ่มรอ หยุดกดแล้วทำครบทุกชิ้น ไม่พบของผิด', p1[0] === -1 && p1[1] === false && !!p9 && p9.n === p9.of && p9.of >= 225 && p9.bad === 0, { p1, p9 });
  }
  await H.close(); process.exit(done('รอบ 294 เปิดเกมแล้วทุกตัวกันเงียบ') ? 1 : 0);
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(1); });
