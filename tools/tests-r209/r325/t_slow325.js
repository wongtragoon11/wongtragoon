'use strict';
// ชุดทดสอบรอบ 325 (B325-01 ถึง B325-04): เน็ตช้าหรือหลุดตอนเข้าเกม เสียงต้องมาครบเองโดยไม่ต้องเข้าเกมใหม่ เหมือนคนเน็ตดีทุกตาราง
// ทำไมต้องมี: เครื่องผู้เล่นจริงหนึ่งเครื่องไม่ได้ยินเสียงอสูร ไอเทม และการกระทำ 1,449 เสียงนาน 2 ชั่วโมง (25 ธ.ค. 2569 16:35 ถึง 18:42) เพราะชุดเสียงมาหลังเกมเริ่ม
// วิธีวัด: เทียบทุกตารางเสียงของคนเน็ตช้ากับคนเน็ตดีทีละช่อง และฟังเสียงที่ดังจริงที่ลำโพงของเกม ไม่ใช่ดูแค่ว่าไฟล์มาถึง
// คน 4 เครื่อง: N คอมเน็ตดี   L โทรศัพท์ ข้อมูลหยดมาช้ากว่า 45 วินาที   R คอม ขาดกลางทางแล้วค้าง   F คอม เน็ตหลุดตั้งแต่เปิดเกมแล้วกลับมา
// ใช้: node --no-warnings tools/tests-r209/r325/t_slow325.js index.html    ต้องขึ้นว่า ผ่าน 25 ไม่ผ่าน 0    ราว 2 นาที
process.env.IPO_PRIV = '1'; if (process.env.IPO_TH === undefined) process.env.IPO_TH = '1';
const { mk, wrap, sleep, T, done } = require('../r201/lib'), fs = require('fs'), path = require('path');
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
// ทุกตารางเสียงของเกม เป็นข้อความที่เทียบกันได้ ไม่รวมสถานะที่เปลี่ยนตลอดเวลา (ลม ลูป คิว ช่องเสียง)
const SNAP = `(()=>{const A=window.__AUDIO,K=A.KN,o={},J=(v,k)=>JSON.stringify(v,(q,x)=>{if(typeof x==='string'&&x.startsWith('blob:'))return 'blob';if(typeof x==='function')return 'fn';if(x&&typeof x==='object'&&!Array.isArray(x)){if(x instanceof Element||x instanceof AudioNode||x instanceof AudioBuffer)return 'node';const y={};Object.keys(x).sort().forEach(z=>y[z]=x[z]);return y}return x});
 o.url=Object.keys(K.url).sort().join(' ');o.dur=J(K.dur);o.loop=J(K.lp);['ROLE','KNB','FT','PLA','PLR','PLW','MVOX','SEQ','SCN','SKC','IMP','SYN','BLK','ZBED','FSURF'].forEach(k=>{o[k]=J(A[k]||0)});o.act=(A.ACTREG||[]).slice().sort().join(' ');
 const R=A.FS.R;o.sets=J(R);o.exp=J(Object.fromEntries(Object.keys(R).sort().map(k=>[k,A.knExp(k)])));o.fight=J([A.FS.S,A.FS.X,A.FS.B,A.FS.W]);o.off=Object.keys(window.__Q9OFF||{}).sort().join(' ');o.mv=J(window.__Q9MV||0);o.old=Object.keys(A.ROLE).filter(r=>(A.ROLE[r].kn||A.ROLE[r].knf||[]).some(e=>e&&e.u!==K.url[e.kn])).join(' ');o.bad=(K.bad||[]).join('/');o.n=String(Object.keys(K.url).length);return o})()`;
const CK = `(()=>{const o=[];CHK.forEach(f=>{try{o.push(...f())}catch(e){o.push('ตัวตรวจพัง '+e.message)}});(window.__R5DGH||[]).forEach(f=>{const L=[];try{f(L)}catch(e){L.push('ตัวตรวจตอนเริ่มพัง '+e.message)}o.push(...L)});return o.map(String)})()`;
const SAID = `window.__SAYS.map(x=>x[1]).filter(x=>/เสียงบางส่วนยังโหลด|เสียงอสูรและไอเทมมาครบ/.test(x))`, GH = `(window.__GDL278||[]).filter(g=>/^snl_/.test(g.id)).map(g=>[g.id,g.hit|0,g.bad|0,g.offT?1:0,String(g.lastM||'')])`;
const ROAM = /^อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน)|ตัวคิดอสูรหนักเกิน|ตัวจำลองจราจรใช้เวลา/, /* คำเตือนความเร็วเครื่อง ไม่ใช่ของเสีย */ only = L => (Array.isArray(L) ? L : ['อ่านไม่ได้']).filter(x => !ROAM.test(x)), hit = L => (Array.isArray(L) ? L : [['?', 1]]).filter(g => g[1] || g[2] || g[3]);
const diff = (a, b) => { const o = []; if (!a || !b || a.__err || b.__err) return ['อ่านตารางไม่ได้ ' + ((a && a.__err) || (b && b.__err))]; for (const k of Object.keys(a)) if (a[k] !== b[k]) { let i = 0; while (i < a[k].length && a[k][i] === b[k][i]) i++; o.push(k + ' ปกติ …' + a[k].slice(Math.max(0, i - 24), i + 50) + ' ช้า …' + String(b[k]).slice(Math.max(0, i - 24), i + 50)); } return o; };
// เทียบสองเครื่องในวินาทีเดียวกัน บางตาราง (เสียงเหตุการณ์ของเมืองปัจจุบัน) เปลี่ยนตามชั่วโมงในเกมซึ่งเดินตามเวลาจริง อ่านคนละเวลาแล้วต่างกันทั้งที่ไม่มีอะไรเสีย (B325-06)
const same = async (ref, C) => { let d = ['ยังไม่ได้เทียบ']; for (let k = 0; k < 4 && d.length; k++) { if (k) await sleep(1500); const [a, b] = await Promise.all([ref.ev(SNAP), C.ev(SNAP)]); d = diff(a, b); } return d; };
// ตัวแทนเน็ตเสียของชุดแรก ทำงานก่อนหน้าเกมโหลด: drip หยดทีละน้อยจนชุดทดสอบสั่งปล่อย  cut ขาดกลางทาง  hang ค้างไม่ส่งต่อ  all ส่งจนจบ   รองรับการโหลดต่อ (Range) แบบเว็บจริง
const STUB = plan => `(()=>{const of=window.fetch,P=${JSON.stringify(plan)},W=window.net325={log:[],sent:0,go:0};window.fetch=function(u,i){const s=String((u&&u.url)||u);if(!/sfx222a\\.bin/.test(s))return of.apply(this,arguments);const rg=String((i&&i.headers&&i.headers.Range)||''),sig=i&&i.signal,st=P[Math.min(W.log.length,P.length-1)];W.log.push([rg,st[0]]);
 return of.call(window,s).then(r=>r.arrayBuffer()).then(b=>{const a=new Uint8Array(b),n=a.length,end=st[1]?Math.floor(n*st[1]):n;let p=rg?+/(\\d+)-/.exec(rg)[1]:0;const p0=p,out=(c,k)=>{const e=Math.min(end,p+k);c.enqueue(a.slice(p,e));W.sent+=e-p;p=e},nap=t=>new Promise(r=>setTimeout(r,t));
  const body=new ReadableStream({start(c){if(sig)sig.addEventListener('abort',()=>{try{c.error(new DOMException('Aborted','AbortError'))}catch(e){}})},async pull(c){if(p<end){if(st[0]==='drip'&&!W.go){await nap(700);out(c,30000)}else out(c,1<<20);if(p>=n)c.close();return}if(st[0]==='cut'){c.error(new TypeError('network error'));return}await new Promise(()=>{})}});
  return new Response(body,{status:rg?206:200,headers:Object.assign({'Content-Type':'application/octet-stream','Content-Length':String(n-p0)},rg?{'Content-Range':'bytes '+p0+'-'+(n-1)+'/'+n}:{})})})}})()`;
// ฟังที่ลำโพง: จดทุกบัฟเฟอร์ที่ถูกสั่งเล่นจริง
const EAR = `(()=>{if(!window.ear325){const L=window.ear325=[],o=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(){L.push([Date.now(),this.buffer]);return o.apply(this,arguments)}}return 1})()`;
// ไอเทมชิ้นแรกที่เสียงประจำอยู่ในชุดแรก (ชุดที่มาช้า)
const ITEM = `(()=>{const M=window.__SFXX189.man,P=new Set(M.e.filter(e=>e[1]===0).map(e=>e[0]));return Object.keys(M.it).find(k=>I[k]&&/^(herb|pill|ore|rock|fish)/.test(k)&&P.has(M.al['r_'+M.it[k]+'_1']))||Object.keys(M.it).find(k=>I[k]&&P.has(M.al['r_'+M.it[k]+'_1']))||''})()`;
const until = async (C, code, ms) => { const end = Date.now() + ms; for (;;) { const v = await C.ev(code); if (v && !v.__err) return v; if (Date.now() > end) return v; await sleep(200); } };
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r325/t_slow325.js ไฟล์เกม'); process.exit(2); }
  const H = await mk(file, {}), bin = f => path.join(H.o.dir, f);
  /* ก คนเน็ตดี: ลำดับโหลด ไม่มีคำบอก ตัวตรวจเงียบ */
  const cN = await H.mkCtx(), ask = []; await cN.route(/\/sfx[0-9a-z]+\.bin/, r => { ask.push(r.request().url().split('/').pop().split('?')[0]); return r.fallback(); });
  const N = wrap(await H.client('คนเน็ตดี', 'n325@test.x', { ctx: cN })); await N.ev(EAR); await sleep(8000);
  const base = await N.ev(SNAP), n0 = Number(base && base.n) || 0; console.log('วัดได้ คนเน็ตดี เสียง ' + n0 + ' ลำดับโหลด ' + ask.join(' '));
  T('ก1 ชุดที่จำเป็นที่สุดโหลดก่อน ตามด้วยชุดเสริม แล้วจึงชุดอื่น ชุดละครั้งเดียว', ask[0] === 'sfx222a.bin' && ask.slice(1, 3).sort().join() === 'sfx188a.bin,sfx188b.bin' && ask.length === new Set(ask).size && ask.length >= 9, ask);
  { const ck = only(await N.ev(CK)), sd = await N.ev(SAID), g = await N.ev(GH); T('ก2 คนเน็ตดีไม่ได้ยินคำบอกเรื่องเสียง ตัวตรวจและตัวกันเงียบ มีเสียงครบ', n0 > 6000 && !ck.length && Array.isArray(sd) && !sd.length && Array.isArray(g) && g.length === 4 && !hit(g).length, { n0, ck: ck.slice(0, 5), sd, g }); }
  /* ข กับ ง เปิดพร้อมกัน: L รอครบ 45 วินาที R ขาดแล้วค้าง 20 วินาที */
  const cL = await H.mkCtx({ userAgent: UA, viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true }), cR = await H.mkCtx(); await cL.addInitScript(STUB([['drip', 0]])); await cR.addInitScript(STUB([['cut', .4], ['hang', .7], ['all', 0]]));
  const t0 = Date.now(), [L, R] = (await Promise.all([H.client('คนเน็ตช้า', 'l325@test.x', { ctx: cL }).then(c => { c.in = Date.now() - t0; return c; }), H.client('คนเน็ตขาด', 'r325@test.x', { ctx: cR }).then(c => { c.in = Date.now() - t0; return c; })])).map(wrap);
  await L.ev(EAR); const w0 = await until(L, `${SAID}.length`, 15000); await sleep(5000); /* ตัวซ่อมของระบบเก่าเริ่มวินาทีที่ 8.5 หลังเปิดเกม ถามก่อนนั้นมันบอกว่ายังไม่เริ่ม */ const mid = await L.ev(SNAP), ckL = only(await L.ev(CK)), sdL = await L.ev(SAID), ghL = await L.ev(GH); console.log('วัดได้ คนเน็ตช้า เข้าเกม ' + L.in + ' มิลลิวินาที เสียงตอนเข้า ' + (mid && mid.n) + ' คนเน็ตขาดเข้าเกม ' + R.in);
  T('ข1 ชุดเสียงหลักยังมาไม่ถึง เกมให้เข้าเล่นก่อน และบอกผู้เล่นหนึ่งประโยค', w0 === 1 && sdL.length === 1 && /ยังโหลดอยู่/.test(sdL[0]) && Number(mid.n) < n0 - 1000 && L.in >= 40000 && L.in < 100000, { in: L.in, n: mid && mid.n, sdL });
  T('ข2 ระหว่างรอ ตัวตรวจของทุกระบบไม่ฟ้องว่าไฟล์เสียงหาย ตัวกันไม่ฟ้องเท็จ', !ckL.length && !hit(ghL).length, { ck: ckL.slice(0, 6), g: hit(ghL) });
  const item = await N.ev(ITEM), play = id => `(()=>{const c=window.__SFXX189.man.it['${id}'],t=Date.now();add('${id}',1);window.ear325T=t;return 'r_'+c+'_1'})()`, heard = n => `window.ear325.some(x=>x[0]>=window.ear325T&&x[1]&&x[1]===window.__AUDIO.KN.buf['${n}'])`;
  await L.press('down'); const q0 = await L.ev(play(item)); await sleep(1500); const h0 = await L.ev(heard(q0));
  await L.page.evaluate(() => { window.net325.go = 1; }); const okL = await until(L, `Object.keys(window.__AUDIO.KN.url).length>=${n0}`, 20000); await sleep(9000);
  const ckL2 = only(await L.ev(CK)); console.log('วัดได้ คนเน็ตช้า ตัวตรวจหลังชุดเสียงมา ' + JSON.stringify(ckL2.slice(0, 5)));
  T('ข3 ชุดเสียงมาถึงทีหลัง เกมผูกเองครบทุกเสียง ไม่ต้องเข้าเกมใหม่ ตัวตรวจเงียบ', !!okL && !okL.__err && !ckL2.length, { ckL2: ckL2.slice(0, 5) });
  { const d = await same(N, L); T('ข4 ทุกตารางเสียงเท่ากับคนเน็ตดีทุกช่อง และตัวกันเสียงต่อสู้ไม่คืนชุดเก่าที่ไม่ครบ', !d.length, d.slice(0, 5)); }
  await L.press('down'); const q1 = await L.ev(play(item)); await sleep(1500); const h1 = await L.ev(heard(q1)), sdL2 = await L.ev(SAID); T('ข5 เก็บของแล้วได้ยินเสียงประจำของชิ้นนั้นที่ลำโพงจริง (ก่อนชุดเสียงมา เงียบ)', h0 === false && h1 === true, { item, q1, h0, h1 });
  T('ข6 บอกผู้เล่นอีกครั้งเดียวเมื่อมาครบ', sdL2.length === 2 && /มาครบแล้ว/.test(sdL2[1]), sdL2);
  T('ข7 ตัวกันไม่ได้ซ่อมอะไร เพราะเกมผูกเองถูกตั้งแต่แรก', !hit(await L.ev(GH)).length, await L.ev(GH));
  /* ง ขาดกลางทางแล้วค้าง */
  const nr = await R.page.evaluate(() => ({ log: window.net325.log, sent: window.net325.sent })), sz = fs.statSync(bin('sfx222a.bin')).size, pk = await R.ev(`(()=>{const P=window.__PK325||{};return [P.rs,P.tw,P.err,window.__SFXX189.ok]})()`); console.log('วัดได้ คนเน็ตขาด ขอ ' + JSON.stringify(nr.log) + ' ส่งจริง ' + nr.sent + ' ไฟล์ ' + sz);
  T('ง1 ขาดกลางทาง โหลดต่อจากจุดที่ขาด ไม่เริ่มใหม่ ไม่โหลดซ้ำแม้ไบต์เดียว', nr.log.length === 3 && nr.log[0][0] === '' && nr.log[1][0] === 'bytes=' + Math.floor(sz * .4) + '-' && nr.log[2][0] === 'bytes=' + Math.floor(sz * .7) + '-' && nr.sent === sz, nr);
  T('ง2 ข้อมูลค้างเงียบ 20 วินาที ตัดแล้วต่อใหม่เอง หน้าเข้าเกมยังรอจนได้เสียงครบก่อนเข้า', Array.isArray(pk) && pk[0] === 2 && pk[1] === 1 && pk[2] === 0 && pk[3] === 1 && R.in > 15000 && R.in < 75000 && !(await R.ev(SAID)).length, { pk, in: R.in });
  { await sleep(500); const d = await same(N, R); T('ง3 ต่อกันแล้วได้ไฟล์ถูกต้อง ทุกตารางเสียงเท่ากับคนเน็ตดี', !d.length, d.slice(0, 5)); }
  /* ค เน็ตหลุดตั้งแต่เปิดเกม ทุกชุดโหลดไม่ได้ แล้วเน็ตกลับมา */
  const cF = await H.mkCtx(); let net = 0; await cF.route(/\/sfx[0-9a-z]+\.bin/, r => net ? r.fallback() : r.abort()); const F = wrap(await H.client('คนเน็ตหลุด', 'f325@test.x', { ctx: cF })); await until(F, `${SAID}.length`, 15000); await sleep(5000);
  { const ck = only(await F.ev(CK)); T('ค1 ทุกชุดโหลดไม่ได้ ยังเข้าเกมเล่นได้ ตัวตรวจไม่ฟ้องของที่กำลังลองอยู่', !ck.length, ck.slice(0, 6)); }
  await until(F, `window.__PK325&&window.__PK325.nx-Date.now()>6000`, 30000); const tn = Date.now(); net = 1; await F.page.evaluate(() => window.dispatchEvent(new Event('online'))); const okF = await until(F, `Object.keys(window.__AUDIO.KN.url).length>=${n0}`, 30000), dt = Date.now() - tn; console.log('วัดได้ คนเน็ตหลุด ได้เสียงครบหลังเน็ตกลับมา ' + dt + ' มิลลิวินาที'); await sleep(9000);
  { const d = await same(N, F), ck = only(await F.ev(CK)); T('ค2 เน็ตกลับมา ลองใหม่ทันที ได้ครบทั้ง 9 ชุด ทุกตารางเสียงเท่ากับคนเน็ตดี', !!okF && !okF.__err && !d.length && !ck.length, { d: d.slice(0, 5), ck: ck.slice(0, 5) }); }
  T('ค3 ได้ยินคำบอกสองประโยค ก่อนและหลัง ประโยคละครั้ง', (await F.ev(SAID)).length === 2, await F.ev(SAID));
  { const v = await F.ev(`(()=>{const K=window.__AUDIO.KN.late;return [K.err,K.ms,K.n]})()`); console.log('วัดได้ คิดตารางใหม่ ' + JSON.stringify(v)); T('ค4 คิดตารางใหม่ไม่มีข้อผิดพลาด ไม่ทำให้เกมค้าง (ไม่เกิน 250 มิลลิวินาที)', Array.isArray(v) && v[0] === 0 && v[1] <= 250 && v[2] >= 2, v); }
  /* จ ไฟล์บนเว็บไม่ตรงกับเกมรุ่นนี้ และไม่พบไฟล์: เลิกลองเอง ไม่โหลดวนเปลืองเน็ต */
  const LAST = `window.__PK325.G.find(q=>q.p.f==='sfx206a.bin')`, again = `(()=>{const q=${LAST};q.ok=0;q.c=1;q.bad=q.nf=q.k=q.at=0;window.__PK325.nap=[.05];window.__PK325.go();return 1})()`; let mode = 'big', got = 0;
  await cN.route('**/sfx206a.bin*', r => { got++; return mode === 'big' ? r.fulfill({ status: 200, body: Buffer.alloc(400000), contentType: 'application/octet-stream' }) : mode === '404' ? r.fulfill({ status: 404, body: '' }) : r.fallback(); });
  await N.ev(again); await until(N, `!window.__PK325.bz`, 20000); const v1 = await N.ev(`(()=>{const q=${LAST};return [q.ok,q.bad,q.n,q.m]})()`), g1 = got; got = 0; mode = '404'; await N.ev(again); await until(N, `!window.__PK325.bz`, 20000); const v2 = await N.ev(`(()=>{const q=${LAST};return [q.ok,q.nf]})()`), g2 = got;
  T('จ1 ขนาดบนเว็บไม่ตรงกับเกมรุ่นนี้ เลิกหลัง 3 ครั้งโดยไม่โหลดเนื้อไฟล์', v1 && v1[0] === 0 && v1[1] === 3 && v1[2] === 0 && g1 === 3 && /ขนาดไม่ตรง/.test(v1[3]), { v1, g1 }); T('จ2 ไม่พบไฟล์ เลิกหลัง 5 ครั้ง', v2 && v2[0] === 0 && v2[1] === 5 && g2 === 5, { v2, g2 });
  mode = ''; await N.ev(again); await until(N, `${LAST}.ok`, 20000);
  /* ฉ แกล้งทำพังทีละอย่าง: ฟ้อง ซ่อม เงียบ */
  const BR = { snl_pack: `(()=>{const M=window.__SFXX189.man,K=window.__AUDIO.KN;M.e.filter(e=>e[1]===4).forEach(e=>delete K.url[e[0]]);Object.values(M.beds).filter(b=>b[1]===4).forEach(b=>delete K.url[b[0]])})()`, snl_go: `(${LAST}.ok=0,${LAST}.c=0)`, snl_tab: `(window.__AUDIO.rs('door').length=0)`, snl_news: `(delete window.__GOPEN.r325)` };
  for (const id of Object.keys(BR)) { const r = await N.ev(`(()=>{const g=window.__GDL278.find(q=>q.id==='${id}');if(!g)return null;const c=()=>{try{return String(g.chk()||'')}catch(e){return 'พัง '+e.message}};g.hit=g.ok=g.bad=0;const a=c();${BR[id]};const say=c(),fx=[];window.__R5FXH.forEach(f=>{try{f(fx)}catch(e){}});return {a,say,quiet:c(),ok:g.ok,fx:fx.filter(x=>x[0]==='gd_${id}').length}})()`); T('ฉ ตัวกัน ' + id + ' แกล้งทำพัง ฟ้อง ซ่อมเอง แล้วเงียบ', !!r && r.a === '' && !!r.say && r.quiet === '' && r.ok === 1 && r.fx === 1, r); }
  await until(N, `${LAST}.ok`, 20000);
  { const d = await same(R, N); T('ฉ5 ซ่อมครบแล้วทุกตารางเสียงกลับมาเท่าเดิม', !d.length, d.slice(0, 4)); }
  { const r = await N.ev(`(()=>{const F=window.__SL325,K=window.__AUDIO.KN,D=()=>{const L=[];window.__R5DGH.forEach(f=>{try{f(L)}catch(e){}});return L.filter(x=>/^ชุดเสียง: /.test(x)).length},n=Object.keys(K.url)[7],v=K.rk.get(n),a=D();K.rk.delete(n);const b=D();K.rk.set(n,v);clearInterval(F.iv);F.told=0;F.tk=Date.now()-20000;const fx=[];window.__R5FXH.forEach(f=>{try{f(fx)}catch(e){}});return {a,b,c:D(),fx:fx.filter(x=>x[0]==='sl_tell').length,tk:Date.now()-F.tk<2000}})()`); T('ฉ6 ตัวบอกผู้เล่นหยุดเดิน เริ่มใหม่เอง และตัวตรวจตอนเริ่มเห็นเสียงที่ไม่มีลำดับประจำ', !!r && r.a === 0 && r.b === 1 && r.c === 0 && r.fx === 1 && r.tk, r); }
  /* ช ไม่มีข้อผิดพลาดในหน้าเกม */
  { const e = [N, L, R, F].map(C => C.errors.filter(x => !/Failed to load resource|404|อสูรเดินเตร่|BG /.test(x))); T('ช ไม่มีข้อผิดพลาดในคอนโซลทั้ง 4 เครื่อง', e.every(x => !x.length), e.map(x => x.slice(0, 3))); }
  await H.close(); process.exit(done('รอบ 325 เน็ตช้าก็ได้ยินเสียงครบ') ? 1 : 0);
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(1); });
