// รอบ 215: คนอื่นได้ยินเสียงเครื่องรถตามระยะ / Esc ลงจากรถไม่ต้องดับเครื่อง / เป๊ปซี่ ขวดดื่มได้หลายครั้ง เสียงเปิดปิดฝา / ของกินเพิ่ม
// ใช้: node r215/t_r215.js ไฟล์เกม   ต้องได้ 12 ข้อ ใช้เวลาราว 2 นาที
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const L = require('../r210/lib210');
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r215/t_r215.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, {});
  const A = wrap(await H.client('คนขี่', 'r215a@test.x', {})), B = wrap(await H.client('คนฟัง', 'r215b@test.x', {}));
  await L.setup(A); await L.setup(B); await sleep(1500);
  const ROAM = /^อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/;
  const chk = async X => (await X.chk()).filter(t => !ROAM.test(String(t)));
  const m0 = await L.mark(A);
  await L.goMw(A); await L.goMw(B); for (let i = 0; i < 25; i++) { await sleep(1000); if (await A.ev("NEWS.some(n=>n&&n.gd==='r215')")) break }
  const BK = 'window.__MW.sys.bike', LF = 'window.__MW.sys.life', ST = 'window.__MW.sys.state.ST';
  const r0 = await A.ev(`(()=>{const M=window.__MW,b=${BK};return {v:M.v,bad:M.run('all').map(r=>r.id),n15:b.newsOk15(),self:b.selfT(),go:typeof window.__GOPEN.r215}})()`);
  T('1 รุ่น 215 ไม่มีกฎเสีย ข่าวรอบ 215 เป็นข่าวล่าสุด มีคู่มือละเอียด ข้อทดสอบตัวเองผ่าน', r0.v >= 215 && r0.bad.length === 0 && r0.n15 && r0.self.length === 0 && r0.go === 'function', r0);
  // คนฟังยืนห่างคนขี่ 6 ก้าว
  const pa = await A.ev('[S.x,S.y]'); await B.ev(`(tele(${pa[0] + 6},${pa[1]},'ทดสอบ'),mode='play',mn=null,1)`); await sleep(1500);
  await A.ev(`(()=>{const b=${BK};b.B.t=0;b.give();b.mount();b.act(3);return 1})()`); await sleep(3000);
  const h1 = await B.ev(`(()=>{const b=${BK},r=Array.from(b.RV.values())[0];return {n:b.RV.size,f:r&&r.n,rate:r?+r.s.playbackRate.value.toFixed(2):0,g:r?+r.g.gain.value.toFixed(3):0,pan:r&&r.pn?+r.pn.pan.value.toFixed(2):null,rx:b.RX.rx}})()`);
  T('2 คนฟังได้ยินเสียงเครื่องรถของคนขี่: เสียงเดียว ไฟล์ของรถคันนั้น เดินเบา ดังตามระยะ มาจากทิศของรถ', h1.n === 1 && h1.f === 'r_mwbkid_1' && h1.rate > .85 && h1.rate < 1.3 && h1.g > .02 && h1.g < .56 && h1.rx >= 2, h1);
  for (let i = 0; i < 14; i++) { await A.ev(`(()=>{const b=${BK};b.B.g=0;b.key('fwd');return 1})()`); await sleep(100) }
  await sleep(500); const h2 = await B.ev(`(()=>{const r=Array.from(${BK}.RV.values())[0];return r?+r.s.playbackRate.value.toFixed(2):0})()`);
  await A.ev("(window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowUp',key:'ArrowUp',bubbles:true})),1)"); await sleep(4000);
  const h3 = await B.ev(`(()=>{const r=Array.from(${BK}.RV.values())[0];return r?+r.s.playbackRate.value.toFixed(2):0})()`);
  T('3 คนขี่บิดเร่ง คนฟังได้ยินเสียงไต่สูงขึ้น ปล่อยแล้วได้ยินเสียงลดลงจนเดินเบา', h2 > 1.7 && h3 < 1.3 && h3 > .85, { h1: h1.rate, h2, h3 });
  const far = await B.ev(`(()=>{const C=[[26,0],[-26,0],[0,26],[0,-26],[22,0],[-22,0],[0,22],[0,-22],[30,0],[-30,0]];for(const c of C){tele(${pa[0]}+c[0],${pa[1]}+c[1],'ทดสอบ');mode='play';mn=null;const p=HOOK.spAt(${pa[0]},${pa[1]},45);if(p&&p.g>.03&&!window.__MW.run('all').some(r=>r.id==='w_pos'))return [S.x,S.y]}return null})()`); await sleep(1800);
  const h4 = await B.ev(`(()=>{const r=Array.from(${BK}.RV.values())[0];return r?+r.g.gain.value.toFixed(3):-1})()`);
  await B.ev(`(tele(${pa[0] + 80},${pa[1]},'ทดสอบ'),mode='play',mn=null,1)`); await sleep(1800);
  const h5 = await B.ev(`${BK}.RV.size`);
  T('4 คนฟังเดินห่างออกไป เสียงเครื่องเบาลง พ้นระยะ 45 ก้าวแล้วเงียบ', !!far && h4 > 0 && h4 < h1.g && h5 === 0, { far, near: h1.g, g: h4, out: h5 });
  await B.ev(`(tele(${pa[0] + 5},${pa[1]},'ทดสอบ'),mode='play',mn=null,1)`); await sleep(2200);
  const h6 = await B.ev(`${BK}.RV.size`);
  // Esc ลงจากรถ เครื่องยังติด
  const e1 = await A.ev(`(()=>{const b=${BK};window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true,cancelable:true}));return {on:b.B.on,eng:b.B.eng,v:!!b.EV.v,mode,bad:window.__MW.run('all').map(r=>r.id)}})()`);
  await sleep(1200); const e2 = await A.ev(`(()=>{const b=${BK};return {g:+b.EV.v.g.gain.value.toFixed(3),rpm:Math.round(b.EV.rpm)}})()`);
  await A.ev(`(tele(${far ? far[0] : pa[0] + 20},${far ? far[1] : pa[1]},'ทดสอบ'),mode='play',mn=null,1)`); await sleep(1200);
  const e3 = await A.ev(`(()=>{const b=${BK};return {g:+b.EV.v.g.gain.value.toFixed(3),eng:b.B.eng,bad:window.__MW.run('all').map(r=>r.id)}})()`);
  await A.ev(`(tele(${BK}.B.x,${BK}.B.y,'ทดสอบ'),mode='play',mn=null,1)`); await sleep(600);
  const e4 = await A.ev(`(()=>{const b=${BK};b.key('enter');const r={on:b.B.on,eng:b.B.eng};b.act(3);r.eng2=b.B.eng;return r})()`); await sleep(1500);
  const h7 = await B.ev(`${BK}.RV.size`);
  T('5 กด Esc ลงจากรถได้เลย เครื่องยังติด เสียงเครื่องอยู่ที่รถ เดินห่างแล้วเบาลง กลับมากด Enter ขึ้นรถ เครื่องยังติด กด 3 ดับเครื่อง คนฟังเงียบตาม', h6 === 1 && e1.on === 0 && e1.eng === 1 && e1.v && e1.bad.length === 0 && e2.g > .3 && e3.g < e2.g * .7 && e3.eng === 1 && e3.bad.length === 0 && e4.on === 1 && e4.eng === 1 && e4.eng2 === 0 && h7 === 0, { h6, e1, e2, e3, e4, h7 });
  await A.ev(`(()=>{const b=${BK};b.key('enter');b.ret();return 1})()`);
  // เครื่องดื่ม
  await A.ev(`(()=>{window.__FX=[];const a=window.__MW.sys.audio,f0=a.fx,p0=a.play;a.fx=function(n){window.__FX.push(n);return f0.apply(this,arguments)};a.play=function(n){window.__FX.push(n);return p0.apply(this,arguments)};${ST}.tx(d=>{d.bag.pepsib=1;d.bag.pepsic=1;d.bag.water=1;d.bag.kmk=1;d.thi=200;d.hun=200;return true});return 1})()`);
  const d1 = await A.ev(`(()=>{const l=${LF},s=${ST};window.__FX.length=0;const t0=s.get('thi'),ok=l.eat('pepsib');return {ok,bag:(s.get('bag')||{}).pepsib|0,op:(s.get('op')||{}).pepsib|0,fx:window.__FX.slice(),thi:s.get('thi')-t0,ed:l.edible().some(a=>a[0]==='pepsib'),it:l.eatItems().map(x=>x.t).filter(t=>/เป๊ปซี่ ขวด 550/.test(t))[0]}})()`);
  T('6 เป๊ปซี่ขวด เปิดขวดใหม่: เสียงเปิดฝา เสียงซ่า ดื่ม 2 อึก ปิดฝา ดื่มไป 1 ใน 4 ครั้ง ขวดเปิดแล้วยังอยู่ในเมนูดื่ม บอกว่าดื่มได้อีก 3 ครั้ง', d1.ok && d1.bag === 0 && d1.op === 3 && d1.fx.join() === 'r_mwcapo_1,mwfizz,mwdrink,mwdrink,r_mwcapc_1' && d1.thi === 60 && d1.ed && /ดื่มได้อีก 3 ครั้ง/.test(d1.it || ''), d1);
  const d2 = await A.ev(`(()=>{const l=${LF},s=${ST},o=[];for(let i=0;i<3;i++){window.__FX.length=0;const ok=l.eat('pepsib');o.push([ok,(s.get('op')||{}).pepsib|0,window.__FX.join()])}o.push(l.eat('pepsib'));o.push(l.edible().some(a=>a[0]==='pepsib'));return o})()`);
  T('7 ดื่มต่อจากขวดเดิมอีก 3 ครั้ง ไม่มีเสียงซ่าซ้ำ ครั้งสุดท้ายไม่ปิดฝา (ทิ้งขวด) หมดแล้วดื่มไม่ได้และหายจากเมนู', d2[0][0] && d2[0][1] === 2 && d2[0][2] === 'r_mwcapo_1,mwdrink,mwdrink,r_mwcapc_1' && d2[1][1] === 1 && d2[2][0] && d2[2][1] === 0 && d2[2][2] === 'r_mwcapo_1,mwdrink,mwdrink' && d2[3] === false && d2[4] === false, d2);
  const d3 = await A.ev(`(()=>{const l=${LF},s=${ST};window.__FX.length=0;const a=l.eat('pepsic'),f1=window.__FX.join();window.__FX.length=0;const b=l.eat('water'),f2=window.__FX.join();return {a,f1,b,f2,bag:s.get('bag'),op:s.get('op')}})()`);
  T('8 เป๊ปซี่กระป๋องเปิดแล้วดื่มรวดเดียว (ดึงฝา ซ่า 3 อึก) น้ำดื่มขวดดื่มได้หลายครั้ง ไม่มีเสียงซ่า', d3.a && d3.f1 === 'mwcan,mwfizz,mwsip,mwsip,mwsip' && d3.b && d3.f2 === 'r_mwcapo_1,mwdrink,mwdrink,r_mwcapc_1' && !d3.bag.pepsic && !d3.bag.water && d3.op.water === 2 && !d3.op.pepsic, d3);
  const d4 = await A.ev(`(()=>{const l=${LF},s=${ST},h0=s.get('hun'),ok=l.eat('kmk');const M=window.__MW,SH=M.sys.shop,MWI=M.sys.state.ST.MWI||{};const ids=Object.keys(SH.PROD);return {ok,hun:s.get('hun')-h0,n:ids.length,miss:ids.filter(k=>!MWI[k]||(!l.FOOD[k]&&k!=='noodle'&&!M.sys.goods.usable(k))),use:ids.filter(k=>M.sys.goods.usable(k)).length,bad:M.run('all').map(r=>r.id)}})()`);
  T('9 ข้าวมันไก่กินได้ อิ่มขึ้น สินค้าทุกชิ้นในร้านมีชื่อ และมีผลต่อร่างกายหรือเป็นของใช้ที่กดใช้ได้ ร้านมีสินค้า 366 อย่าง (รอบ 218: ของเดิม 28 ของใหม่ 338 เป็นของใช้ 8 อย่าง) ไม่มีกฎเสีย', d4.ok && d4.hun === 450 && d4.n === 366 && d4.use === 8 && d4.miss.length === 0 && d4.bad.length === 0, d4);
  const sv = await A.ev(`(()=>{const s=${ST};s.tx(d=>{d.op={water:99};return true});const M=window.__MW;M.run('all');M.run('all');const o=s.get('op');return {o,bad:M.run('all').map(r=>r.id)}})()`);
  T('10 ช่องเซฟขวดที่เปิดแล้ว ค่าเกินจริงถูกซ่อมเอง ไม่มีกฎค้าง', sv.bad.length === 0 && !(sv.o && sv.o.water > 20), sv);
  await sleep(3200);
  const fa = await A.ev(`({bad:window.__MW.run('all').map(r=>r.id),err:${BK}.B.err,rx:${BK}.RX.err})`), fb = await B.ev(`({bad:window.__MW.run('all').map(r=>r.id),err:${BK}.B.err,rx:${BK}.RX.err,n:${BK}.RV.size})`);
  T('11 จบ: สองเครื่องไม่มีกฎเสีย ไม่มีข้อผิดพลาดของรถ ไม่มีเสียงรถของคนอื่นค้าง', fa.bad.length === 0 && fa.err === 0 && fa.rx === 0 && fb.bad.length === 0 && fb.err === 0 && fb.rx === 0 && fb.n === 0, { fa, fb });
  const all = await L.heard(A, m0), bs = L.badSpeech(all.say), ca = await chk(A), cb = await chk(B), er = A.errs().concat(B.errs());
  T('12 จบ: ข้อความไม่มีค่าเสีย ตัวตรวจเบื้องหลังว่างทั้งสองเครื่อง ไม่มีข้อผิดพลาดในคอนโซล', bs.length === 0 && ca.length === 0 && cb.length === 0 && er.length === 0, [bs.slice(0, 3), ca, cb, er.slice(0, 4)]);
  const bad = done('รอบ 215 เสียงรถของคนอื่น Esc ลงรถ และเครื่องดื่ม'); await H.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ชุดทดสอบพัง', e); process.exit(1) });
