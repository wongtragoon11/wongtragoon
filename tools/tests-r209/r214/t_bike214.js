// รอบ 214: เสียงเครื่องรถมอเตอร์ไซค์ตัวเดียว ระดับเสียงไต่ตามรอบเครื่อง ความดังคงที่ / ยกเลิกงานแล้วคืนรถทันที / ปุ่มรถบนมือถือครบ / เลิกงานไรเดอร์จากเมนู G
// ใช้: node r214/t_bike214.js ไฟล์เกม   ต้องได้ 12 ข้อ ใช้เวลาราว 2 นาที
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const L = require('../r210/lib210');
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r214/t_bike214.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, {});
  const A = wrap(await H.client('ทดสอบรอบ214', 's214@test.x', {}));
  await L.setup(A); await sleep(1500);
  const ROAM = /^อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/;
  const chk = async () => (await A.chk()).filter(t => !ROAM.test(String(t)));
  const m0 = await L.mark(A);
  await L.goMw(A); for (let i = 0; i < 25; i++) { await sleep(1000); if (await A.ev("NEWS.some(n=>n&&n.gd==='r214')")) break }
  const BK = 'window.__MW.sys.bike';
  const r0 = await A.ev(`(()=>{const M=window.__MW,b=${BK};return {v:M.v,bad:M.run('all').map(r=>r.id),n14:b.newsOk14(),n13:!!NEWS.find(n=>n&&n.gd==='r213'),self:b.selfT(),files:b.BT.map(t=>t.E)}})()`);
  T('1 ระบบรถรุ่น 214 ไม่มีกฎเสีย ข่าวรอบ 214 เป็นข่าวล่าสุด ข่าวรอบ 213 ยังอยู่ ข้อทดสอบตัวเองผ่าน รถ 3 คันมีไฟล์เสียงเครื่องคันละไฟล์', r0.v === 214 && r0.bad.length === 0 && r0.n14 && r0.n13 && r0.self.length === 0 && r0.files.join() === 'r_mwbkid_1,r_mwtwoid_1,r_mwbigid_1', r0);
  await A.ev("(()=>{window.__BD=0;const b0=HOOK.bedSet;HOOK.bedSet=function(id){if(/^mwbk/.test(id))window.__BD++;return b0.apply(this,arguments)};window.__ST=0;const s0=sfx;sfx=function(n){if(n==='step')window.__ST++;return s0.apply(this,arguments)};return 1})()");
  // หาทิศที่ว่างข้างหน้าอย่างน้อย 14 ช่อง
  const dir = await A.ev(`(()=>{const M=window.__MW,DX=[0,1,1,1,0,-1,-1,-1],DY=[-1,-1,0,1,1,1,0,-1];for(const f of [0,2,4,6]){let ok=true;for(let i=1;i<=14&&ok;i++){if(M.blk(S.x+DX[f]*i,S.y+DY[f]*i,S.x+DX[f]*(i-1),S.y+DY[f]*(i-1)))ok=false}if(ok)return f}return -1})()`);
  const s1 = await A.ev(`(()=>{const b=${BK};b.B.t=0;b.give();b.mount();b.act(3);return {has:b.B.has,on:b.B.on,eng:b.B.eng}})()`);
  await sleep(3200);
  const e1 = await A.ev(`(()=>{const b=${BK},v=b.EV.v;return {n:v&&v.n,rpm:Math.round(b.EV.rpm),rate:v?+v.s.playbackRate.value.toFixed(3):0,gain:v?+v.g.gain.value.toFixed(4):0,loop:v?v.s.loop:false,bd:window.__BD}})()`);
  T('2 รถสี่จังหวะ สตาร์ทแล้วมีเสียงเครื่องตัวเดียว ไฟล์ r_mwbkid_1 วนต่อเนื่อง เดินเบาระดับเสียงราว 1 เท่า ไม่ใช้ชั้นเสียงแบบเก่า', s1.eng === 1 && e1.n === 'r_mwbkid_1' && e1.loop && e1.rate > .9 && e1.rate < 1.25 && e1.gain > .2 && e1.bd === 0 && dir >= 0, { s1, e1, dir });
  // บิดเร่งค้างในเกียร์ว่าง 1.2 วินาที แล้วปล่อย
  const rv = []; for (let i = 0; i < 12; i++) { rv.push(await A.ev(`(()=>{const b=${BK};b.B.g=0;b.key('fwd');const v=b.EV.v;return [Math.round(b.EV.rpm),v?+v.s.playbackRate.value.toFixed(3):0,v?+v.g.gain.value.toFixed(4):0]})()`)); await sleep(100) }
  await A.ev("(window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowUp',key:'ArrowUp',bubbles:true})),1)");
  await sleep(500); const rl1 = await A.ev(`[Math.round(${BK}.EV.rpm),${BK}.EV.v?+${BK}.EV.v.s.playbackRate.value.toFixed(3):0]`);
  await sleep(2800); const rl2 = await A.ev(`[Math.round(${BK}.EV.rpm),${BK}.EV.v?+${BK}.EV.v.s.playbackRate.value.toFixed(3):0,${BK}.B.mv]`);
  const pk = rv[rv.length - 1], gs = rv.map(x => x[2]).filter(x => x > 0);
  T('3 บิดเร่งค้าง รอบเครื่องและระดับเสียงไต่ขึ้นเรื่อยๆ (ไม่กระโดด) ความดังคงที่ ปล่อยแล้วค่อยๆ ผ่อนลงจนเดินเบา รถไม่วิ่ง', rv[2][0] < rv[6][0] && rv[6][0] < pk[0] && pk[0] > 5500 && pk[1] > 1.8 && Math.max(...gs) / Math.min(...gs) < 1.1 && rl1[0] > 2500 && rl1[0] < pk[0] && rl2[0] < 2000 && rl2[1] < 1.3 && rl2[2] === 0, { rv, rl1, rl2 });
  // เกียร์ 1 ออกรถ: รอบไต่ขึ้น รถเร็วขึ้นตามรอบ
  const p0 = await A.ev(`(()=>{const b=${BK};window.__MVT=[];let m=b.B.moved;window.__MVI=setInterval(()=>{if(b.B.moved!==m){m=b.B.moved;window.__MVT.push(Date.now())}},10);b.B.dir=${dir < 0 ? 0 : dir};b.act(1);b.key('fwd');return [S.x,S.y]})()`);
  const tr = []; for (let i = 0; i < 9; i++) { await sleep(250); tr.push(await A.ev(`[Math.round(${BK}.EV.rpm),S.x,S.y,${BK}.B.mv]`)) }
  const mt = await A.ev('(clearInterval(window.__MVI),window.__MVT)'), iv = mt.slice(1).map((t, i) => t - mt[i]);
  T('4 เกียร์ 1 ออกรถ รอบเครื่องไต่ขึ้นทีละน้อย รถวิ่งและเร็วขึ้นตามรอบ (ช่วงห่างระหว่างก้าวสั้นลง) ไม่มีเสียงเท้า', tr[0][0] < tr[3][0] && tr[3][0] < tr[8][0] && tr[8][3] === 1 && iv.length >= 4 && iv[0] > iv[iv.length - 1] + 100 && (await A.ev('window.__ST')) === 0, { p0, tr, iv });
  const g2 = await A.ev(`(()=>{const b=${BK},a=b.EV.rpm;b.act(1);b.rpmTick(Date.now());return [Math.round(a),Math.round(b.EV.rpm),b.B.g,b.B.mv]})()`);
  await sleep(1500); const g3 = await A.ev(`[Math.round(${BK}.EV.rpm),${BK}.B.mv]`);
  T('5 เข้าเกียร์ 2 ตอนวิ่ง รอบเครื่องตกตามอัตราทดแล้วไต่ขึ้นใหม่', g2[2] === 2 && g2[1] < g2[0] * .8 && g2[1] > g2[0] * .65 && (g3[1] === 0 || g3[0] > g2[1]), { g2, g3 });
  const b1 = await A.ev(`(()=>{const b=${BK},a=b.EV.rpm;b.key('back');return [Math.round(a),b.B.mv]})()`);
  await sleep(400); const b2 = await A.ev(`Math.round(${BK}.EV.rpm)`); await sleep(3000); const b3 = await A.ev(`[Math.round(${BK}.EV.rpm),!!${BK}.EV.v]`);
  T('6 เบรก รถหยุด รอบเครื่องค่อยๆ ลง ไม่หายวับ แล้วเดินเบา เครื่องยังติด', b1[1] === 0 && b2 > 2000 && b2 < b1[0] && b3[0] < 1950 && b3[1], { b1, b2, b3 });
  const ty = []; for (const i of [1, 2, 0]) { await A.ev(`(()=>{const b=${BK};b.act(3);b.B.t=${i};b.act(3);return 1})()`); await sleep(i === 1 ? 4200 : 900); ty.push(await A.ev(`(()=>{const b=${BK},v=b.EV.v;return {t:b.B.t,n:v&&v.n,open:b.EV.opn-b.EV.cls}})()`)) }
  T('7 รถสองจังหวะ (หลังเสียงสตาร์ท) และบิ๊กไบค์ เสียงเครื่องเป็นไฟล์ของคันนั้น มีเสียงเครื่องตัวเดียวทุกครั้ง', ty[0].n === 'r_mwtwoid_1' && ty[1].n === 'r_mwbigid_1' && ty[2].n === 'r_mwbkid_1' && ty.every(x => x.open === 1), ty);
  const cx = await A.ev(`(()=>{const o=[];${BK}.ctx((t,f,k)=>o.push(k));let m=[];try{m=(typeof mobCtxList==='function'?mobCtxList():[]).map(l=>l[2]).filter(k=>/^mwbk/.test(k))}catch(e){m=['err:'+e.message]}return {o,m}})()`);
  T('8 ปุ่มรถตอนขี่ (มือถือ) รหัสไม่ซ้ำ ขึ้นครบ 8 ปุ่มในกล่องปุ่มตามสถานการณ์', cx.o.length === 8 && new Set(cx.o).size === 8 && cx.m.length === 8, cx);
  const off = await A.ev(`(()=>{const b=${BK};b.key('enter');return {on:b.B.on,eng:b.B.eng,v:!!b.EV.v}})()`); await sleep(700);
  const c1 = await A.ev(`(()=>{const b=${BK},J=window.__MW.sys.job;J.J.k='del';J.J.del={w:{x:S.x+20,y:S.y,n:'จุดทดสอบ'},due:Date.now()+600000,lab:'บ้านทดสอบ',soi:1,side:'เหนือ',pay:15,items:'น้ำ',m:100,t0:Date.now()};b.tick();const h1=b.B.has;J.delCancel('ทดสอบ ลูกค้ายกเลิก');b.tick();const o=[];b.ctx(t=>o.push(t));const r={h1,h2:b.B.has,on:b.B.on,ld:b.B.lastDel,ctx:o.length,k:J.J.k};b.tick();r.h3=b.B.has;return r})()`);
  T('9 ลงจากรถแล้วเสียงเครื่องหยุด ยกเลิกงานส่งของแล้วบริษัทเรียกรถคืนทันที ไม่มีปุ่มรถเหลือ ไม่ได้รถคืนมาเอง', off.on === 0 && off.eng === 0 && !off.v && c1.h1 === 1 && c1.h2 === 0 && c1.h3 === 0 && c1.ctx === 0 && c1.ld === 0 && c1.k === '', { off, c1 });
  const c2 = await A.ev(`(()=>{const b=${BK},J=window.__MW.sys.job;b.give();b.B.lastDel=Date.now();b.tick();const h1=b.B.has;J.jobMenu();const m=mode==='menu'&&mn&&mn.mw==='job'?mn.items[0]:null;if(m)mn.ent(m);const r={h1,t:m&&m.t,h2:b.B.has,mode};b.tick();r.h3=b.B.has;return r})()`);
  T('10 ส่งของเสร็จแล้วรถยังอยู่ให้ขี่กลับ เมนูงาน G มี เลิกงานไรเดอร์ เลือกแล้วคืนรถ', c2.h1 === 1 && /^เลิกงานไรเดอร์/.test(c2.t || '') && c2.h2 === 0 && c2.h3 === 0 && c2.mode === 'play', c2);
  const f1 = await A.ev(`(()=>{const b=${BK};b.give();b.mount();b.act(3);b.EV.rpm=NaN;return 1})()`); await sleep(300);
  const f2 = await A.ev(`(()=>{const b=${BK};const r={rpm:b.EV.rpm};window.__MW.run('all');r.rpm2=b.EV.rpm;r.bad=window.__MW.run('all').map(x=>x.id).filter(i=>/^bk_/.test(i));b.key('enter');b.ret();return r})()`);
  T('11 รอบเครื่องเสีย (ไม่ใช่ตัวเลข) ถูกซ่อมเองเป็นเดินเบา กฎของรถไม่เสีย', Number.isFinite(f2.rpm2) && f2.rpm2 > 0 && f2.bad.length === 0, f2);
  await sleep(3500);
  const fin = await A.ev(`({bad:window.__MW.run('all').map(r=>r.id),err:${BK}.B.err,v:!!${BK}.EV.v})`);
  const all = await L.heard(A, m0), bs = L.badSpeech(all.say), c = await chk(), er = A.errs();
  T('12 จบ: ไม่มีกฎเสีย รถไม่มีข้อผิดพลาด ไม่มีเสียงเครื่องค้าง ข้อความไม่มีค่าเสีย ตัวตรวจเบื้องหลังว่าง ไม่มีข้อผิดพลาดในคอนโซล', fin.bad.length === 0 && fin.err === 0 && !fin.v && bs.length === 0 && c.length === 0 && er.length === 0, [fin, bs.slice(0, 3), c, er.slice(0, 3)]);
  const bad = done('รอบ 214 เสียงเครื่องรถและบั๊กรถ'); await H.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ชุดทดสอบพัง', e); process.exit(1) });
