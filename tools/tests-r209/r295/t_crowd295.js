// รอบ 295 เสียงเท้าของผู้เล่นจริงที่อยู่ใกล้ในที่คนแน่น (B295-04) และผู้ติดตามตอนยืนบนเนิน เหาะ หรืออยู่โลกปัจจุบัน (B295-05)
// ใช้: node --no-warnings tools/tests-r209/r295/t_crowd295.js index.html   ผู้เล่น 2 เครื่อง (คอมพิวเตอร์ 1 โทรศัพท์ 1) เซิร์ฟเวอร์ตัวจริง ราว 2 นาที
// คนแน่น = ผู้ติดตามของสำนักอื่น 60 คน ใส่ในรายชื่อคนรอบตัวช่องเดียวกับที่ตัวดูผู้ติดตามทั้งเกมใช้ (window.__XLIVE) แล้วขยับพร้อมกันทุกวินาที
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const { mk, wrap, mustSee, sleep, T, done, CX, TY0 } = require('../r201/lib');
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const until = async (f, ms) => { const t = Date.now(); for (;;) { const v = await f(); if (v || Date.now() - t > ms) return v; await sleep(200) } };
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r295/t_crowd295.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, {}), A = wrap(await H.client('หูฟังสองเก้าห้า', 'c295a@test.x', {})), P = wrap(await H.client('คนเดินสองเก้าห้า', 'c295p@test.x', { ctx: await H.mkCtx({ userAgent: UA, viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true }) })), both = [A, P];
  await sleep(9000); for (const C of both) { await C.play(); await C.focus() }
  const at = await A.ev("(()=>{const z=Z.find(q=>q.id==='rs');return [Math.round((z.r[0]+z.r[2])/2),Math.round((z.r[1]+z.r[3])/2),z.id]})()"), pid = await P.ev('HOOK.vc().MP.auth.currentUser.uid');
  await A.tp(at[0], at[1]); await P.tp(at[0] - 20, at[1] + 3); await sleep(1500); await mustSee(A, P); await until(() => A.ev("window.__AUDIO&&window.__AUDIO.dbg&&window.__AUDIO.dbg.ctx&&window.__AUDIO.dbg.ctx.state==='running'"), 8000);

  // ---------- ก เสียงเท้าในที่คนแน่น ----------
  await A.ev(`(()=>{const G=window.__G295={W:[],n:0,mute:0,mx:0},O=()=>window.__SPAS.others;G.put=()=>{const t=HOOK.srvNow(),z=(zoneAt(S.x,S.y)||{}).id;window.__XLIVE=G.W.map(w=>({id:w.id,n:'ศิษย์ทดลอง',x:w.x,y:w.y,t,c:'glob',a:'',q:0,lv:1,pv:0,z,md:'fol',npc:1,sn:'ทดลอง',rk:'d',ow:'เจ้าสำนัก',sh:''}));HOOK.liveRefresh()};
   G.iv=setInterval(()=>{const n=Date.now();Object.keys(O()).forEach(id=>{const o=O()[id];if(o.rq>=8&&o.rq0>0&&n-o.rq0>2500)G.mute++});G.mx=Math.max(G.mx,window.__SPAS.q.length)},100);return 1})()`);
  // ก1 ผู้เล่นจริงคนหนึ่งอยู่ต้นรายชื่อ ห่าง 3 ช่อง ผู้ติดตาม 60 คนรอบตัว ทุกคนขยับ 12 ช่องพร้อมกัน
  const q1 = await A.ev(`(()=>{const G=window.__G295;G.W=[{id:'realplayer295',x:S.x-6,y:S.y+3}].concat([...Array(60)].map((_,i)=>({id:'crowd295~'+i,x:S.x-20+(i%20)*2,y:S.y-10+Math.floor(i/20)*4})));G.put();G.W.forEach(w=>{w.x+=12});G.put();const q=window.__SPAS.q,c=id=>q.filter(s=>s.id===id).length,O=window.__SPAS.others;
   const D=G.W.slice(1).map(w=>[Math.max(Math.abs(w.x-S.x),Math.abs(w.y-S.y)),c(w.id)]),on=D.filter(d=>d[1]>0).map(d=>d[0]),off=D.filter(d=>!d[1]).map(d=>d[0]);return {me:c('realplayer295'),q:q.length,half:D.filter(d=>d[1]>0&&d[1]<12).length,far:on.length?Math.max(...on):-1,near:off.length?Math.min(...off):-1,wait:G.W.filter(w=>!c(w.id)&&O[w.id]&&O[w.id].rq>0).length}})()`);
  T('ก1 คนแน่นเดินพร้อมกันเกินที่คิวรับได้ ก้าวของผู้เล่นจริงที่อยู่ข้างๆ อยู่ครบ 12 ก้าว ทิ้งเฉพาะผู้ติดตามที่ไกลกว่าทั้งคน และไม่นับคนที่ทิ้งว่าเงียบค้าง', q1.me === 12 && q1.q <= 200 && q1.q > 150 && !q1.half && q1.far <= q1.near && q1.wait === 0, q1);
  // ก2 ผู้ติดตามที่ไกลเกินได้ยินไม่กินคิว คนที่เดินจากไกลเข้ามาดังตั้งแต่เข้าระยะ
  await sleep(2500); const q2 = await A.ev(`(()=>{const G=window.__G295,c=id=>window.__SPAS.q.filter(s=>s.id===id);window.__SPAS.q.length=0;G.W=[{id:'crowd295~far',x:S.x+90,y:S.y},{id:'crowd295~in',x:S.x+62,y:S.y}];G.put();G.W[0].x+=12;G.W[1].x-=22;G.put();const L=c('crowd295~in');return {far:c('crowd295~far').length,inn:L.length,mx:L.length?Math.max(...L.map(s=>s.x-S.x)):0,mn:L.length?Math.min(...L.map(s=>s.x-S.x)):0}})()`);
  T('ก2 ก้าวที่ไกลเกินได้ยินไม่เข้าคิว คนที่เดินจากไกลเข้ามาได้ก้าวตั้งแต่ก่อนถึงระยะได้ยินจนถึงก้าวสุดท้าย', q2.far === 0 && q2.inn >= 16 && q2.mx <= 57 && q2.mx >= 50 && q2.mn === 40, q2);
  // ก3 คนเดินจริงกดปุ่มเดินผ่านหน้าเราท่ามกลางคนแน่น นับก้าวที่ดังจริงของเขา
  await sleep(2600); await A.ev(`(()=>{const G=window.__G295;G.mute=0;G.mx=0;G.W=[...Array(60)].map((_,i)=>({id:'crowd295~'+i,x:S.x-20+(i%20)*2,y:S.y-10+Math.floor(i/20)*4}));G.put();let d=1;G.mv=setInterval(()=>{G.W.forEach(w=>{w.x+=12*d});d=-d;G.put()},1000);return 1})()`);
  const hs = () => A.ev(`((window.__SPAS.others['${pid}']||{}).hs|0)`), fx = () => A.ev("BUGL.filter(b=>/เสียงเท้าผู้เล่นอื่นเงียบค้าง/.test(b.m)).reduce((a,b)=>a+(b.n||1),0)"), h0 = await hs(), x0 = await P.ev('S.x'), f0 = await fx(), t0 = Date.now();
  await P.page.keyboard.down('ArrowRight'); await until(async () => (await P.ev('S.x')) >= at[0] + 20, 14000); await P.page.keyboard.up('ArrowRight'); await sleep(1500);
  const w3 = { go: (await P.ev('S.x')) - x0, hear: (await hs()) - h0, s: Math.round((Date.now() - t0) / 100) / 10, fix: (await fx()) - f0 }; Object.assign(w3, await A.ev('({mute:window.__G295.mute,mx:window.__G295.mx,err:window.__SPAS.err})'));
  T('ก3 ผู้เล่นจริงกดเดินผ่านหน้าเราท่ามกลางผู้ติดตาม 60 คน ได้ยินก้าวของเขาอย่างน้อยร้อยละ 85 ไม่มีใครถูกนับว่าเงียบค้าง และตัวซ่อมไม่ทำงาน', w3.go >= 30 && w3.hear >= w3.go * .85 && w3.mute === 0 && w3.fix === 0 && w3.err === 0, w3);
  await sleep(4000); const c3 = (await A.chk()).filter(t => /เสียงเท้าผู้เล่นอื่น/.test(t)); T('ก4 ตัวตรวจเสียงเท้าเงียบตลอดที่คนแน่น', !c3.length, c3);
  const e0 = both.flatMap(C => C.errs()); // ก่อนเริ่มทำพัง คอนโซลต้องสะอาดทั้งหมด
  // ก5 ทำให้เงียบค้างจริง ตัวตรวจต้องยังฟ้อง แล้วตัวซ่อมล้างให้
  await A.ev('(clearInterval(window.__G295.mv),window.__XLIVE=[],HOOK.liveRefresh(),1)'); await until(() => A.ev(`!!window.__SPAS.others['${pid}']`), 5000);
  const said = await A.brk(`{const o=window.__SPAS.others['${pid}'];o.rq=9;o.rq0=Date.now()-4000}`), ok5 = await until(() => A.ev(`((window.__SPAS.others['${pid}']||{}).rq|0)===0`), 8000);
  T('ก5 ผู้เล่นที่เดินแล้วไม่มีก้าวไหนดังจริง ตัวตรวจยังฟ้องและตัวซ่อมล้างให้', said.some(t => /เสียงเท้าผู้เล่นอื่น: เดินอยู่/.test(t)) && ok5, said.filter(t => /เสียงเท้า/.test(t)));
  await A.ev('(clearInterval(window.__G295.iv),1)');

  // ---------- ข ผู้ติดตามของเรา ----------
  const FOL = "(window.__PSX.fol()||[]).map(o=>o.n).sort().join('|')", SAY = "CHK.map(f=>{try{return f()||[]}catch(e){return ['ERR '+e.message]}}).flat().map(String).filter(t=>/ผู้ติดตาม|สำนักส่วนตัว/.test(t))", N3 = 'ศิษย์สอง|ศิษย์หนึ่ง|อาวุโสหนึ่ง';
  // ยืนกลางเขาที่สูงทั้งแถบ (ไม่มีพื้นราบในระยะ 8 ช่อง) เท้าอยู่บนพื้น แล้วเรียกผู้ติดตาม 3 คน
  const hill = await A.ev("(()=>{for(const p of PEAKS){if(p.z!=='m')continue;let n=0;for(let dx=-8;dx<=8;dx++)for(let dy=-8;dy<=8;dy++)if(Math.max(Math.abs(dx),Math.abs(dy))>=2&&heightAt(p.x+dx,p.y+dy)<=0)n++;if(!n)return [p.x,p.y,p.n,n]}const L=PEAKS.filter(p=>p.z==='m').map(p=>{let n=0;for(let dx=-8;dx<=8;dx++)for(let dy=-8;dy<=8;dy++)if(Math.max(Math.abs(dx),Math.abs(dy))>=2&&heightAt(p.x+dx,p.y+dy)<=0)n++;return [p.x,p.y,p.n,n]});return L.sort((a,b)=>a[3]-b[3])[0]})()");
  // เขาลูกนี้อยู่ในเขตอสูร ตัวทดสอบเลือด 100 อสูรรอบๆ จึงต้องล้มก่อน ไม่อย่างนั้นตายแล้วไปเกิดบนพื้นราบ
  const clear = () => A.ev(`(MS.forEach(m=>{if(!m.dead&&Math.hypot(m.x-${hill[0]},m.y-${hill[1]})<90)m.dead=Date.now()}),S.hp=mhp(),1)`);
  await clear(); await A.tp(hill[0], hill[1]); await A.focus(); await sleep(1200);
  await A.ev(`(S.ps={v:1,x:${at[0]},y:${at[1]},z:'${at[2]}',lv:2,name:'สำนักสองเก้าห้า',npcs:[{r:'e',n:'อาวุโสหนึ่ง',f:1},{r:'d',n:'ศิษย์หนึ่ง',f:1},{r:'d',n:'ศิษย์สอง',f:0}],t:Date.now()},1)`);
  const b1 = await until(() => A.ev(`${FOL}==='ศิษย์หนึ่ง|อาวุโสหนึ่ง'`), 7000), b1i = await A.ev(`({fol:${FOL},far:(window.__PSX.fol()||[]).map(o=>Math.max(Math.abs(o.x-S.x),Math.abs(o.y-S.y))),h:heightAt(S.x,S.y),alt:S.alt})`);
  T('ข1 ยืนกลางเขาที่รอบตัวไม่มีพื้นราบเลย ผู้ติดตามขึ้นมาอยู่ข้างตัวครบ', hill[3] === 0 && b1 && b1i.h > 0 && b1i.alt === 0 && b1i.far.every(d => d <= 10), { hill, b1i });
  // ข2 เพิ่มคนที่สามโดยยังไม่ทันขึ้น ตัวตรวจต้องฟ้องทันที แล้วขึ้นมาเองและเงียบ
  await clear(); const b2 = await A.brk("S.ps.npcs.forEach(n=>{n.f=1})"), b2k = await until(() => A.ev(`${FOL}==='${N3}'`), 4000); await until(async () => !(await A.ev(SAY)).length, 4000); const b2q = await A.ev(SAY); // ห้องในสำนักปรับตามทุก 1.5 วินาที (ในเมนูจริงปรับทันทีที่สั่ง)
  T('ข2 ผู้ติดตามหายไปทั้งที่วางได้ ตัวตรวจฟ้องทันที แล้วขึ้นมาครบและเงียบ', b2.some(t => /ผู้ติดตาม: รายชื่อในโลก/.test(t)) && b2k && !b2q.length, { said: b2.filter(t => /ผู้ติดตาม/.test(t)), b2k, b2q });
  // ข3 เกาะอยู่บนหน้าผา (กด Page Up จริง ที่เนินเขาหินครามในหมู่บ้าน เขตปลอดภัย ไม่มีอสูรทำให้ตก) ผู้ติดตามยังขึ้นไม่ได้ ต้องไม่ฟ้องและไม่สร้างสำนักใหม่ ลงถึงพื้นแล้วขึ้นมาเอง
  const fxp = () => A.ev("BUGL.filter(b=>/สร้างสำนักส่วนตัว/.test(b.m)).reduce((a,b)=>a+(b.n||1),0)"), pf = () => A.ev("(window.__PF291||{}).until>Date.now()");
  await A.ev("(S.ps.npcs.forEach(n=>{n.f=0}),1)"); await until(() => A.ev(`${FOL}===''`), 3000); const vh = await A.ev("(()=>{const p=PEAKS.find(q=>q.z==='v');return [p.x,p.y]})()"); await A.tp(vh[0], vh[1]); await A.focus(); await sleep(800); await A.press('PageUp', 500); const alt = await A.ev('S.alt');
  await A.ev("(window.__t3=[],window.__t3v=setInterval(()=>{const k=[S.alt,(window.__PSX.fol()||[]).length,(zoneAt(S.x,S.y)||{}).id,S.x,S.y,Math.round(S.hp)].join('|'),L=window.__t3;if(L.length<20&&L[L.length-1]!==k)L.push(k)},50),S.ps.npcs.forEach(n=>{n.f=1}),1)"); await sleep(2500); const n3 = await fxp(); await sleep(9000); // สั่งด้วยมือ ห้องในสำนักปรับตามใน 1.5 วินาที นับการซ่อมหลังจากนั้น
  const b3 = { alt, tr: await A.ev('(clearInterval(window.__t3v),window.__t3)'), fol: await A.ev(FOL), say: await A.ev(SAY), fix: (await fxp()) - n3, stop: await pf() }; await A.press('PageDown', 500); const b3k = await until(() => A.ev(`${FOL}==='${N3}'`), 4000);
  T('ข3 เกาะอยู่บนเขา ผู้ติดตามยังไม่ขึ้น ไม่ฟ้องเท็จและตัวซ่อมไม่ทำงาน ลงถึงพื้นแล้วมาครบ', alt === 1 && b3.fol === '' && !b3.say.length && b3.fix === 0 && !b3.stop && b3k, { b3, b3k });
  // ข4 เข้าเกมในโลกปัจจุบัน (ผู้ติดตามรออยู่โลกผู้ฝึกตน) แล้วกลับ
  await A.ev("(S.ps.npcs.forEach(n=>{n.f=0}),1)"); await until(() => A.ev(`${FOL}===''`), 3000); await A.tp(CX, TY0); await sleep(1500); const hw = await A.ev('!!(window.__MW&&window.__MW.hw&&window.__MW.hw())'); await A.ev("(S.ps.npcs.forEach(n=>{n.f=1}),1)"); await sleep(2500); const n4 = await fxp(); await sleep(9000);
  const b4 = { hw, fol: await A.ev(FOL), say: await A.ev(SAY), fix: (await fxp()) - n4, stop: await pf() }; await A.tp(at[0], at[1]); const b4k = await until(() => A.ev(`${FOL}==='${N3}'`), 5000);
  T('ข4 อยู่โลกปัจจุบัน ผู้ติดตามรออยู่โลกผู้ฝึกตน ไม่ฟ้องเท็จและตัวซ่อมไม่ทำงาน กลับมาแล้วมาครบ', hw && b4.fol === '' && !b4.say.length && b4.fix === 0 && !b4.stop && b4k, { b4, b4k });
  // ข5 ผู้ติดตามรับทัณฑ์ (เตรียม 5 นาที) เจ้าของเดินไปไหนก็ได้ เขาต้องอยู่กับที่ ตัวตรวจไม่ฟ้องและไม่สร้างสำนักใหม่ จบแล้วกลับมาข้างตัว
  await sleep(1500); const ONE = "(window.__PSX.fol()||[]).find(q=>q.n==='ศิษย์หนึ่ง')", n5 = await fxp(), p5 = await A.ev(`(()=>{const o=${ONE},X=window.__NL77&&window.__NL77.tx84;if(!o||!X)return null;
   Object.assign(X,{on:1,u:{o:S.ps.npcs[1]},ph:'prep',i:-1,n:1,x:o.x,y:o.y,z:o.z,T:{n:'ทัณฑ์ทดลอง',b:1,r:1},t1:Date.now()+300000,rem:9,help:0,heal:0,rd:100,perm:0,miss:0});
   const T=window.__t5={mv:0,bad:0,n:0};setTimeout(()=>{T.iv=setInterval(()=>{const q=${ONE};if(!q)return;T.n++;if(q.w.x!==X.x||q.w.y!==X.y)T.mv++;if(q.w.x!==q.x||q.w.y!==q.y)T.bad++},60)},900);return [o.x,o.y]})()`);
  await A.focus(); await A.page.keyboard.down('ArrowRight'); await sleep(3500); await A.page.keyboard.up('ArrowRight'); await sleep(6500);
  const b5 = await A.ev(`(()=>{const T=window.__t5,o=${ONE};if(!T)return null;clearInterval(T.iv);return {mv:T.mv,bad:T.bad,n:T.n,d:o?Math.round(Math.hypot(o.w.x-S.x,o.w.y-S.y)):-1,on:window.__NL77.tx84.on}})()`), b5s = await A.ev(SAY), b5f = (await fxp()) - n5;
  await A.ev('(window.__NL77.tx84.on=0,delete S.trx84,1)'); const b5k = await until(() => A.ev(`(()=>{const o=${ONE};return !!o&&Math.hypot(o.w.x-S.x,o.w.y-S.y)<=10})()`), 9000);
  T('ข5 ผู้ติดตามรับทัณฑ์ เจ้าของเดินห่างไป เขายืนอยู่กับที่ ไม่ฟ้องและไม่สร้างสำนักใหม่ จบทัณฑ์แล้วกลับมาข้างตัว', !!p5 && !!b5 && b5.on === 1 && b5.n > 60 && b5.mv === 0 && b5.bad === 0 && b5.d > 10 && !b5s.length && b5f === 0 && b5k, { p5, b5, b5s, b5f, b5k });
  // ---------- ง ตัวตรวจตอนเริ่ม ----------
  // ผู้มาเยือนของแต่ละวันสุ่มเมืองจากวันที่ บางวันสองคนได้เมืองเดียวกัน (25 ธ.ค. 2569) ไม่ใช่คนซ้ำ แต่คนเดียวกันสองตัวยังต้องฟ้อง
  const d1 = await A.ev("(()=>{const v=W.find(w=>w.vis104),n0=W.length,D=()=>window.__DIAG().self.filter(t=>/คนซ้ำในเขตเดียวกัน/.test(t));if(!v)return null;try{W.push(Object.assign({},v,{n:'นักพรตทดลอง สองเก้าห้า (ผู้มาเยือน)'}));const a=D();W.push(Object.assign({},v));return {now:a,dup:D()}}finally{W.length=n0}})()");
  T('ง1 ผู้มาเยือนสองคนในเมืองเดียวกัน และผู้ติดตามสามคนข้างตัว ไม่ถูกฟ้องว่าคนซ้ำ คนเดียวกันสองตัวยังถูกฟ้อง', !!d1 && !d1.now.length && d1.dup.length === 1 && (await A.ev(FOL)) === N3, d1);
  // หลังจากนี้ตัดเฉพาะข้อความของเรื่องที่ชุดนี้ตั้งใจทำพังเอง (ก5 ข2) และจังหวะไม่เกิน 1.5 วินาทีหลังใส่สำนักหรือสั่งผู้ติดตามด้วยมือ (ในเกมจริงสร้างผ่านตราก่อตั้ง) การฟ้องเท็จของจริงดูที่ข้อ ข2 ถึง ข4
  const er = e0.concat(both.flatMap(C => C.errs(/เสียงเท้าผู้เล่นอื่น: เดินอยู่ 1 คน|สำนักส่วนตัว: |ผู้ติดตาม: รายชื่อในโลก/))); T('ค1 คอนโซลสะอาดทั้งสองเครื่อง', !er.length, er.slice(0, 4));
  await H.close(); process.exit(done('รอบ 295 เสียงเท้าในที่คนแน่น และผู้ติดตามบนเนิน') ? 1 : 0);
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(1) });
