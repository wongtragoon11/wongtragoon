// รอบ 230: ปุ่ม Backspace เรียกรถทุกโลก ขับนอกโลกปัจจุบัน ไม่จำกัดความเร็ว Enter หลังลงรถ เสียงท่อไอเสีย เพศของผู้อาวุโสและศิษย์ (ผู้เล่น 2 คน คนหนึ่งขับ อีกคนฟัง)
// ใช้: node r230/t_r230.js ไฟล์เกม   ราว 4 นาที
const { T, done } = require('../r201/lib');
const { boot, key, hear, wait, rules, chk, sleep, J } = require('../r218/lib218');
const CR = 'window.__MW.sys.car';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r230/t_r230.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ขับทุกโลก', 'a230@test.x'], ['คนฟังรถ', 'b230@test.x']]); const A = X[0], B = X[1];
  await A.ev(`(window.__MW.sys.state.ST.tx(d=>{d.cash=60000;d.crT=0;d.crE=0},true),1)`); await A.ev(`(${CR}.rent(1),1)`); await sleep(900);
  const cs = () => A.ev(`(()=>{const C=${CR}.C;return {x:C.x,y:C.y,h:C.h,v:Math.round(C.v*36)/10,on:C.on,eng:C.eng,g:C.g,auto:C.auto,sx:S.x,sy:S.y,ow:${CR}.owCar(),cap:C.cap||0,mode,mt:mn?mn.t:null}})()`);
  const put = (x, y, h, on, eng) => A.ev(`(()=>{const C=${CR}.C;C.x=${x};C.y=${y};C.h=${h};C.tr=[[C.x,C.y,C.h]];C.v=0;C.th=0;C.br=0;C.auto=0;C.path=null;C.prog=0;posAllow();S.x=C.x;S.y=C.y;S.f=C.h;posNote();walk=false;mode='play';mn=null;C.on=${on ? 1 : 0};C.eng=${eng ? 1 : 0};C.stU=0;C.g=${on ? 1 : 0};C.stopT=Date.now();${CR}.cabSet(${on ? 0 : 1});${CR}.ptSync();return 1})()`);
  const tpA = (x, y) => A.ev(`(walk=false,posAllow(),S.x=${x},S.y=${y},posNote(),mode='play',mn=null,1)`);
  const hold = async (k, ms) => { await A.page.keyboard.down(k); await sleep(ms); await A.page.keyboard.up(k) };
  const BAD = /ความเร็วจำกัด|เร็วเกินกฎหมาย|undefined|NaN|\[object/;
  // ---------- ก ไม่จำกัดความเร็ว (โลกปัจจุบัน ทางเท้ายาว) ----------
  const sw = await A.ev(`(()=>{const W0=window.__MW.sys.world,T9=W0.T,N=W0.N;for(let t=10;t<N-10;t++)for(let l=10;l<N-70;l++){let ok=true;for(let d=0;d<60&&ok;d++)if(W0.tileL(l+d,t)!==T9.SIDE)ok=false;if(ok)return [W0.X0+l,W0.Y0+t]}return null})()`);
  let y = [], mx = 0, c;
  if (sw) { await put(sw[0], sw[1], 2, 1, 1); await A.ev(`(${CR}.C.g=2,1)`); const t0 = await A.mark(); await A.page.keyboard.down('ArrowUp'); for (let i = 0; i < 14; i++) { await sleep(300); c = await cs(); mx = Math.max(mx, c.v) } await A.page.keyboard.up('ArrowUp'); y = (await A.says(t0)).map(String) }
  T('ก1 ขับบนทางเท้า เร่งได้เกิน 15 กิโลเมตรต่อชั่วโมง (เดิมจำกัด 15) เกมไม่พูดว่าความเร็วจำกัด และไม่เตือนเร็วเกินกฎหมาย', !!sw && mx > 25 && c.cap === 0 && !y.some(t => BAD.test(t)), { sw, mx, cap: c && c.cap, y: y.slice(-4) });
  // ขับอัตโนมัติบนถนนยาวเร็วเกิน 50 (เดิมจำกัด 50 บนถนนเลียบเมือง 30 ที่อื่น)
  const rd = await A.ev(`(()=>{const W0=window.__MW.sys.world,N=W0.N;for(let t=10;t<N-10;t++)for(let l=10;l<N-320;l++){let ok=true;for(let d=0;d<300&&ok;d+=3)if(!W0.carL(l+d,t)||!W0.carL(l+d,t+1))ok=false;if(ok)return [W0.X0+l,W0.Y0+t+1]}return null})()`);
  mx = 0; if (rd) { await put(rd[0], rd[1], 2, 1, 1); await A.ev(`(${CR}.autoGo({x:${rd[0]}+290,y:${rd[1]},n:'ทดสอบไกล'}),1)`); for (let i = 0; i < 40; i++) { await sleep(300); c = await cs(); mx = Math.max(mx, c.v) } }
  T('ก2 ขับอัตโนมัติบนถนนยาวตรง เร่งได้เกิน 50 กิโลเมตรต่อชั่วโมง (ไม่จำกัดความเร็ว ชะลอเฉพาะก่อนเลี้ยวและก่อนถึง)', !!rd && mx > 55, { rd, mx });
  await A.ev(`(${CR}.C.auto=0,${CR}.C.path=null,${CR}.C.v=0,1)`);
  // ---------- ข ลงจากรถแล้วกด Enter ขึ้นรถเลย แม้มีจุดอื่นตรงที่ยืน (ผู้บงการแจ้ง 16:56) ----------
  const op = await A.ev(`(()=>{const W0=window.__MW.sys.world,N=W0.N,B=${CR}.bldK();for(let t=30;t<N-30;t+=2)for(let l=30;l<N-30;l+=2){let ok=true;for(let dy=-8;dy<=8&&ok;dy++)for(let dx=-8;dx<=8&&ok;dx++){const k=W0.tileL(l+dx,t+dy);if(B.has(k)||!W0.WK[k]||!W0.carL(l+dx,t+dy))ok=false}if(ok)return [W0.X0+l,W0.Y0+t]}return null})()`);
  await put(op[0], op[1], 0, 1, 0); await key(A, 'Escape', 900); c = await cs();
  await A.ev(`(()=>{const z9=(zoneAt(S.x,S.y)||{}).id,w0=W.find(o=>o&&o.mw&&o.npc&&o.obj===1&&!o.crv&&!o.fo&&!o.rco&&NPC7[o.npc]);W.push(Object.assign({},w0,{z:z9,x:S.x,y:S.y,t230:1}));return w0.npc})()`);
  y = await hear(A, () => key(A, 'Enter', 900)); const c2 = await cs();
  T('ข1 ลงจากรถแล้วยืนตรงประตูรถที่มีจุดอื่นซ้อนอยู่ กด Enter ขึ้นรถทันที ไม่มีเมนูให้เลือก', c.on === 0 && c2.on === 1 && c2.mode === 'play' && !y.some(t => /ตรงนี้มีหลายอย่าง/.test(t)), { c, c2, y: y.slice(-3) });
  await key(A, 'Escape', 900); await A.ev(`(()=>{for(let i=W.length-1;i>=0;i--)if(W[i]&&W[i].t230)W.splice(i,1);const C=${CR}.C,b=${CR}.body(),d=${CR}.doorCell();for(const q of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const x=S.x+q[0],y=S.y+q[1];if(b.some(c=>c[0]===x&&c[1]===y)||(d&&d[0]===x&&d[1]===y))continue;if(Math.max(...b.map(c=>Math.max(Math.abs(c[0]-x),Math.abs(c[1]-y))))<1)continue;posAllow();S.x=x;S.y=y;posNote();break}const z9=(zoneAt(S.x,S.y)||{}).id,w0=W.find(o=>o&&o.mw&&o.npc&&o.obj===1&&!o.crv&&!o.fo&&!o.rco&&NPC7[o.npc]);W.push(Object.assign({},w0,{z:z9,x:S.x,y:S.y,t230:2}));return w0.npc})()`);
  const kr = await A.ev(`${CR}.key('enter')`); c = await cs(); await A.ev(`(()=>{for(let i=W.length-1;i>=0;i--)if(W[i]&&W[i].t230)W.splice(i,1);mode='play';mn=null;return 1})()`); if (c.on) { await key(A, 'Escape', 1200) }
  T('ข2 เดินไปยืนบนจุดอื่นข้างรถ (ไม่ใช่ประตูรถ) ปุ่ม Enter ของรถปล่อยให้จุดนั้นทำงาน ไม่ขึ้นรถแทน', kr === false && c.on === 0, { kr, c });
  // ---------- ค ปุ่ม Backspace เรียกรถในโลกปัจจุบัน ----------
  await tpA(op[0] + 7, op[1] - 7); await sleep(300); await tpA(op[0] + 8, op[1] - 8);
  await A.ev(`(${CR}.C.x=${op[0]}-40,${CR}.C.y=${op[1]},${CR}.C.tr=[[${op[0]}-40,${op[1]},0]],${CR}.ptSync(),1)`);
  y = await hear(A, () => key(A, 'Backspace', 1200)); c = await cs(); const dc = await A.ev(`${CR}.doorCell()`);
  T('ค1 โลกปัจจุบัน กด Backspace รถมาจอดข้างตัวในระยะ 6 ก้าว ประตูห่างไม่เกิน 2 ก้าว เกมบอกว่ามาจอดแล้วและประตูอยู่ทางไหน', Math.max(Math.abs(c.x - c.sx), Math.abs(c.y - c.sy)) <= 7 && dc && Math.max(Math.abs(dc[0] - c.sx), Math.abs(dc[1] - c.sy)) <= 2 && y.some(t => /มาจอดข้างตัวแล้ว ประตูรถอยู่/.test(t)), { c, dc, y: y.slice(-2) });
  await tpA(dc[0], dc[1]); await key(A, 'Enter', 900); c = await cs();
  const kb = await A.ev(`({k:KEYS.Backspace,a:typeof A.carcall,m:MAIN.some(m=>m[1]==='Backspace'),hp:!!document.getElementById('pad'),p:!!document.querySelector('#pad [data-code="Backspace"]'),al:(document.querySelector('#pad [data-code="Backspace"]')||{getAttribute:()=>''}).getAttribute('aria-label')})`);
  T('ค2 เดินไปที่ประตูแล้วกด Enter ขึ้นรถได้ ปุ่ม Backspace ผูกครบ คีย์บอร์ด เมนูโทรศัพท์ แผงปุ่มสัมผัสมีชื่อปุ่มให้ตัวอ่านหน้าจอ', c.on === 1 && kb.k === 'carcall' && kb.a === 'function' && kb.m && (!kb.hp || (kb.p && /เรียกรถ/.test(kb.al))), { c, kb });
  await key(A, 'Escape', 900);
  // ---------- ง โลกผู้ฝึกตน: เรียกรถ ขับ ลง เสียงเครื่องและเสียงท่อ ----------
  const ow = await A.ev(`(()=>{const C9=${CR},Z9=typeof Z!=='undefined'?Z:[];const zs=Z9.filter(z=>z&&z.safe&&!z.mw&&!z.inn&&z.r&&!z.rm100);for(const z of zs){const cx=Math.round((z.r[0]+z.r[2])/2),cy=Math.round((z.r[1]+z.r[3])/2);for(let r=0;r<40;r+=2)for(const q of [[r,0],[-r,0],[0,r],[0,-r]]){const x=cx+q[0],y=cy+q[1];let ok=true;for(let dy=-12;dy<=12&&ok;dy++)for(let dx=-12;dx<=12&&ok;dx++)if(C9.owWhy(x+dx,y+dy))ok=false;if(ok&&!W.some(o=>o&&Math.abs(o.x-x)<=12&&Math.abs(o.y-y)<=12))return [x,y,z.id]}}return null})()`);
  T('ง0 พบลานโล่งกลางแจ้งในโลกผู้ฝึกตนสำหรับทดสอบ', !!ow, ow);
  if (!ow) { await H.close(); done('r230'); return }
  await tpA(ow[0], ow[1]); await B.ev(`(walk=false,posAllow(),S.x=${ow[0]}+4,S.y=${ow[1]}+2,posNote(),mode='play',mn=null,1)`); await sleep(2500);
  const inw = await A.ev(`({mw:window.__MW.inMw,here:${CR}.owHere()})`);
  y = await hear(A, () => key(A, 'Backspace', 1200)); c = await cs(); const dc2 = await A.ev(`${CR}.doorCell()`);
  T('ง1 โลกผู้ฝึกตน กด Backspace รถมาจอดข้างตัว รถอยู่นอกโลกปัจจุบัน ประตูห่างไม่เกิน 2 ก้าว', !inw.mw && inw.here && c.ow && dc2 && Math.max(Math.abs(dc2[0] - c.sx), Math.abs(dc2[1] - c.sy)) <= 2 && y.some(t => /มาจอดข้างตัวแล้ว/.test(t)), { inw, c, dc2, y: y.slice(-2) });
  await tpA(dc2[0], dc2[1]); await key(A, 'Enter', 900); await key(A, '3', 2600); await key(A, '1', 400); const p0 = await cs();
  await hold('ArrowUp', 3000); await sleep(1500); c = await cs();
  T('ง2 นั่งในรถในโลกผู้ฝึกตน กด Enter ขึ้นรถ 3 สตาร์ท 1 เข้าเกียร์ ลูกศรขึ้น รถวิ่งได้จริง ตัวผู้เล่นอยู่ที่ที่นั่งคนขับ', p0.on === 1 && p0.eng === 1 && (c.x !== p0.x || c.y !== p0.y) && c.x === c.sx && c.y === c.sy && c.ow, { p0, c });
  const bh = await B.ev(`(()=>{const R=${CR}.RV;let n=0,x9=0;R.forEach(r=>{n++;if(r.x9)x9++});return {n,x9,rx:${CR}.RX.rx}})()`);
  T('ง3 ผู้เล่นอีกคนที่ยืนใกล้ในโลกผู้ฝึกตนได้ยินเสียงเครื่องรถ (ตัวรับเสียงรถเปิดอยู่)', bh.n >= 1 && bh.rx > 0, bh);
  await A.ev(`(${CR}.C.v=0,${CR}.C.th=0,1)`); await sleep(400); await key(A, 'Escape', 1200); c = await cs();
  const okOut = await A.ev(`!${CR}.owWhy(S.x,S.y)&&!${CR}.body().some(q=>q[0]===S.x&&q[1]===S.y)`);
  await A.ev(`(()=>{const b=${CR}.body(),T9=${CR}.TY(),q=${CR}.rearOf(T9,${CR}.C.tr);posAllow();S.x=q[0]-${CR}.DIRN.length*0;S.y=q[1];posNote();return 1})()`); await sleep(1500);
  const ex = await A.ev(`(()=>{const E=${CR}.EV;return {x:!!E.x,n:E.x?E.x.n:'',g:E.x?E.x.g.gain.value:0,v:!!E.v}})()`);
  T('ง4 ลงจากรถทิ้งเครื่องติด ยืนนอกรถที่ว่าง ได้ยินเสียงเครื่องและเสียงท่อไอเสียที่ท้ายรถ (รถเก๋งกลางใช้ไฟล์ท่อของรถเก๋ง)', c.on === 0 && c.eng === 1 && okOut && ex.v && ex.x && ex.n === 'r_mwexs_1', { c, okOut, ex });
  const bx = await B.ev(`(()=>{let x9=0;${CR}.RV.forEach(r=>{if(r.x9)x9++});return x9})()`);
  T('ง5 ผู้เล่นอีกคนได้ยินเสียงท่อไอเสียของรถคันนี้ด้วย', bx >= 1, bx);
  // ---------- จ อาคารในโลกผู้ฝึกตน รถเข้าไม่ได้ ----------
  const sb = await A.ev(`(()=>{const C9=${CR};for(const s of (typeof SOLID!=='undefined'?SOLID:[])){const x=Math.round((s.x0+s.x1)/2),y=s.y1+7;let ok=true;for(let d=1;d<=7&&ok;d++)for(let j=0;j<2;j++)if(C9.owWhy(x-j,s.y1+d))ok=false;if(ok&&C9.OWQ(x,y))return [x,y,s.y1,s.n]}return null})()`);
  if (sb) { await put(sb[0], sb[1], 0, 1, 1); y = await hear(A, () => hold('ArrowUp', 3500), 500); c = await cs() }
  T('จ1 ขับเข้าหาตัวอาคารในโลกผู้ฝึกตน รถหยุดก่อนถึงผนัง ไม่เข้าไปในอาคาร', !!sb && c.y > sb[2] && c.v === 0 && y.some(t => /ผนัง|เบรกฉุกเฉิน/.test(t)), { sb, c, y: y.slice(-3) });
  // ---------- ฉ ขับอัตโนมัติในโลกผู้ฝึกตน ----------
  await put(ow[0], ow[1], 2, 1, 1); const ag = await A.ev(`(()=>{const t0=Date.now(),ok=${CR}.autoGo({x:${ow[0]}+9,y:${ow[1]}+9,n:'จุดทดสอบ'}),C=${CR}.C;return {ok,ms:Date.now()-t0,n:C.path?C.path.length:0,auto:C.auto}})()`);
  await sleep(12000); c = await cs();
  T('ฉ1 ขับอัตโนมัติในโลกผู้ฝึกตน หาทางได้เร็ว รถไปถึงที่หมาย', ag.ok && ag.n > 0 && ag.ms < 800 && Math.max(Math.abs(c.x - ow[0] - 9), Math.abs(c.y - ow[1] - 9)) <= 2, { ag, c });
  // ---------- ช ไปโลกปัจจุบันแล้วรถที่ทิ้งเครื่องติดไว้ดับเอง ----------
  await A.ev(`(${CR}.C.auto=0,${CR}.C.v=0,1)`); await key(A, 'Escape', 900); await A.ev(`(window.__MW.sys.act.go(),1)`); await wait(A, 'window.__MW.inMw===true', 8000); await sleep(2500); c = await cs();
  T('ช1 ลงจากรถทิ้งเครื่องติดในโลกผู้ฝึกตนแล้วไปโลกปัจจุบัน เครื่องดับเอง รถยังจอดอยู่โลกผู้ฝึกตน กด Backspace เรียกมาได้', c.eng === 0 && c.ow === true, c);
  y = await hear(A, () => key(A, 'Backspace', 1200)); c = await cs();
  T('ช2 กด Backspace ในโลกปัจจุบัน รถจากโลกผู้ฝึกตนมาจอดข้างตัว', c.ow === false && Math.max(Math.abs(c.x - c.sx), Math.abs(c.y - c.sy)) <= 7 && y.some(t => /มาจอดข้างตัวแล้ว/.test(t)), { c, y: y.slice(-2) });
  // ---------- ซ เพศของผู้อาวุโสและศิษย์ ----------
  const nx = await A.ev(`(()=>{const p={npcs:[{n:'ก',r:'e',sx:'x'},{n:'ข',r:'d',sx:'f'},{n:'ค',r:'d'}],lv:1};try{normPS(p)}catch(e){return 'พัง '+e.message}return {a:p.npcs[0].sx,b:p.npcs[1].sx,c:p.npcs[2].sx,l:typeof window.__SXL,s:typeof window.__SXA}})()`);
  T('ซ1 เพศของผู้อาวุโสและศิษย์ ค่าผิดถูกลบ ค่าถูกคงไว้ มีเมนูเลือกเพศ', nx && nx.a === undefined && nx.b === 'f' && nx.c === undefined && nx.l === 'function' && nx.s === 'function', nx);
  // ---------- ฌ ข่าว คู่มือ ตัวตรวจ คอนโซล ----------
  const nw = await A.ev(`(()=>{const C9=${CR},n=NEWS.find(x=>x&&x.gd==='r230'),mx=Math.max(...NEWS.filter(x=>x&&!/^r2(3[1-9]|[4-9]\\d)/.test(String(x.gd||''))).map(x=>x.id));return {top:!!n&&n.id===mx,b:n?n.b.length:0,g:(window.__GDX||[]).some(x=>x&&x[0]===C9.TT230),self:C9.selfT()}})()`);
  const ru = await rules(A), ce = await chk(A), rb = await rules(B), cb = await chk(B);
  T('ฌ1 ข่าว F5 รอบ 230 อยู่บนสุด 7 บรรทัด มีคู่มือ ตัวตรวจตัวเองของรถผ่าน กฎทุกข้อผ่าน ไม่มีข้อผิดพลาดในคอนโซลทั้งสองเครื่อง', nw.top && nw.b === 7 && nw.g && nw.self.length === 0 && ru.bad.length === 0 && ru.err === 0 && ce.length === 0 && rb.bad.length === 0 && cb.length === 0, { nw, ru, ce: ce.slice(0, 4), rb, cb: cb.slice(0, 4) });
  await H.close(); done('r230');
})().catch(e => { console.error(e); process.exit(1) });
