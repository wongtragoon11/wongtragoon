// รอบ 213: รถมอเตอร์ไซค์ไรเดอร์ (ปุ่ม 1 2 3 4 Enter ลูกศร ขับอัตโนมัติ ไม่มีเสียงเท้าตอนขี่) และวันในเกม (ทดสอบเท่านั้น ไม่ได้ถูกโหลดโดยตัวเกม)
// ใช้: node r213/t_bike.js ไฟล์เกม   ต้องได้ 10 ข้อ ใช้เวลาราว 2 นาที
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const L = require('../r210/lib210');
const J = JSON.stringify;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r213/t_bike.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, {});
  const A = wrap(await H.client('ทดสอบรอบ213', 's213@test.x', {}));
  await L.setup(A); await sleep(1500);
  const ROAM = /^อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/;
  const chk = async () => (await A.chk()).filter(t => !ROAM.test(String(t)));
  const m0 = await L.mark(A);
  await L.goMw(A); for (let i = 0; i < 20; i++) { await sleep(1000); if (await A.ev("NEWS.some(n=>n&&n.gd==='r213')")) break }
  const BK = 'window.__MW.sys.bike';
  const r0 = await A.ev(`(()=>{const M=window.__MW;return {v:M.v,n:Object.keys(M.sys).length,has:!!M.sys.bike,bad:M.run('all').map(r=>r.id),day:M.sys.life.dayNo(),gd:Math.floor((M.sys.time.gOf(Date.now())+25200000)/86400000),cash:S.mw.cash,news:NEWS.some(n=>n&&n.gd==='r213'),ride:window.__MWRIDE()}})()`);
  T('1 ระบบรถลงทะเบียน (19 ระบบ) ไม่มีกฎเสีย วันของร่างกายเป็นวันในเกม เงินสดอย่างน้อย 15,000 ข่าวรอบ 213 อยู่ ยังไม่ได้ขี่', r0.has && r0.n >= 19 && r0.bad.length === 0 && r0.day === r0.gd && r0.cash >= 15000 && r0.news && r0.ride === 0, r0);
  await A.ev("(()=>{window.__SL=[];window.__ST=0;const A9=window.__MW.sys.audio,f=A9.fx;A9.fx=function(q,d,n){window.__SL.push(q);return f(q,d,n)};const s0=sfx;sfx=function(n){if(n==='step')window.__ST++;return s0.apply(this,arguments)};const p0=A9.play;A9.play=function(n,o,t){window.__SL.push(String(n));return p0.apply(this,arguments)};const b0=HOOK.bedSet;HOOK.bedSet=function(id,n){if(/^mwbk/.test(id))window.__SL.push('bed:'+n);return b0.apply(this,arguments)};return 1})()");
  const g1 = await A.ev(`(()=>{const b=${BK};b.give();b.mount();b.act(3);b.act(1);return {has:b.B.has,on:b.B.on,eng:b.B.eng,g:b.B.g,ride:window.__MWRIDE()}})()`);
  await sleep(1200);
  const p0 = await A.ev('[S.x,S.y]'); let moved = false; const tries = [];
  for (let i = 0; i < 4 && !moved; i++) {
    await A.ev(`(()=>{const b=${BK};b.B.dir=${i * 2};b.key('fwd');return 1})()`); await sleep(1500);
    const p = await A.ev(`[S.x,S.y,${BK}.B.mv]`); tries.push(p); moved = p[0] !== p0[0] || p[1] !== p0[1];
    await A.ev(`(${BK}.key('back'),1)`);
  }
  const st = await A.ev('window.__ST');
  T('2 ขึ้นรถ สตาร์ท เข้าเกียร์ 1 ลูกศรขึ้นแล้วรถวิ่ง ไม่มีเสียงเท้าตอนขี่', g1.has === 1 && g1.on === 1 && g1.eng === 1 && g1.g === 1 && g1.ride === 1 && moved && st === 0, { g1, p0, tries, st });
  const g2 = await A.ev(`(()=>{const b=${BK};const s=[];b.act(2);s.push(b.B.g);b.act(2);s.push(b.B.g);b.act(2);s.push(b.B.g);b.act(1);s.push(b.B.g);for(let i=0;i<6;i++)b.act(1);s.push(b.B.g);return s})()`);
  T('3 ปุ่ม 2 เกียร์ลงจาก 1 เป็นเกียร์ว่างแล้วถอยหลัง ปุ่ม 1 เกียร์ขึ้นถึง 4 ไม่เกิน', J(g2) === J([0, -1, -1, 0, 4]), g2);
  const h = await A.ev(`(()=>{const b=${BK};window.__SL.length=0;b.act(4);b.B.g=0;b.key('fwd');return {sl:window.__SL.slice(),mv:b.B.mv,rev:b.B.rev,horn:b.B.horn}})()`);
  T('4 ปุ่ม 4 บีบแตร เกียร์ว่างกดลูกศรขึ้นเป็นเร่งเครื่อง (แตรเล็ก ไม่มีเสียงรถวิ่งผ่าน) รถไม่วิ่ง', h.sl.includes('r_mwbkhorn_1') && !h.sl.includes('r_mwmoto_1') && h.mv === 0 && h.rev >= 1 && h.horn >= 1, h);
  const v3 = []; for (const i of [1, 2]) { await A.ev(`(()=>{const b=${BK};window.__SL.length=0;if(b.B.eng)b.act(3);b.B.t=${i};b.act(3);b.B.g=0;b.key('fwd');b.act(4);return 1})()`); await sleep(i === 1 ? 4000 : 900); v3.push(await A.ev(`(()=>{const b=${BK};return {s:window.__SL.slice(),n:b.EV.v&&b.EV.v.n,bad:window.__MW.run('all').map(r=>r.id).filter(i=>/^bk_/.test(i))}})()`)) }
  await A.ev(`(${BK}.B.t=0,1)`);
  T('4ข รถให้เลือก 3 คัน เสียงต่างกัน: สองจังหวะ สตาร์ท เสียงเครื่องของคันนั้น แตรเล็ก บิ๊กไบค์ เสียงเครื่องของคันนั้น แตรรถใหญ่ ไฟล์มีที่มาครบ (รอบ 214: เสียงเครื่องตัวเดียวต่อคัน แทนชั้นเสียงเดินเบา วิ่ง รอบสูง)', v3[0].s.includes('r_mwtwost_1') && v3[0].s.includes('r_mwbkhorn_2') && v3[0].n === 'r_mwtwoid_1' && v3[1].s.includes('r_mwthorn_1') && v3[1].n === 'r_mwbigid_1' && v3.every(x => x.bad.length === 0), v3);
  const a1 = await A.ev(`(()=>{const M=window.__MW;for(const r of [12,18,25])for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){const g={x:S.x+d[0]*r,y:S.y+d[1]*r,n:'จุดทดสอบ'};if(M.blk(g.x,g.y,g.x,g.y))continue;const q=M.next({x:g.x,y:g.y});if(q){goal=g;walk=true;return {g:[g.x-S.x,g.y-S.y]}}}return null})()`);
  await sleep(800);
  const a2 = await A.ev(`({auto:${BK}.B.auto,walk,eng:${BK}.B.eng})`);
  let a3 = null; for (let i = 0; i < 45; i++) { await sleep(1000); a3 = await A.ev(`({auto:${BK}.B.auto,g:${BK}.B.g,d:goal?Math.max(Math.abs(S.x-goal.x),Math.abs(S.y-goal.y)):-1,n:${BK}.B.n,wN:${BK}.B.wN})`); if (!a3.auto) break }
  T('5 กด N เลือกที่หมาย รถขับไปเอง เข้าเกียร์เอง จอดหน้าที่หมาย เกียร์ว่าง ไม่มีเสียงเท้า', !!a1 && a2.auto === 1 && a2.walk === false && a2.eng === 1 && a3 && a3.auto === 0 && a3.d <= 1 && a3.g === 0 && (await A.ev('window.__ST')) === 0, { a1, a2, a3 });
  const ctx = await A.ev(`(()=>{const o=[];${BK}.ctx((t,f,k,c)=>o.push(t));return o})()`);
  T('6 เมนูรถในปุ่มคุย (มือถือ) มีสตาร์ท เกียร์ขึ้นลง แตร ลงจากรถ', ctx.length >= 8 && ctx.some(t => /เกียร์ขึ้น/.test(t)) && ctx.some(t => /บีบแตร/.test(t)) && ctx.some(t => /ลงจากรถ/.test(t)), ctx);
  const o1 = await A.ev(`(()=>{const b=${BK};b.key('enter');const r={on:b.B.on,eng:b.B.eng,bed:b.B.bed,ride:window.__MWRIDE()};b.ret();r.has=b.B.has;return r})()`);
  T('7 Enter ลงจากรถ ดับเครื่อง เสียงเครื่องหยุด เลิกงานคืนรถแล้วไม่มีรถ', o1.on === 0 && o1.eng === 0 && o1.bed === 0 && o1.ride === 0 && o1.has === 0, o1);
  const c2 = await A.ev(`(()=>{const b=${BK};b.give();window.dispatchEvent(new KeyboardEvent('keydown',{code:'Digit1',bubbles:true}));const m1=mode==='menu'&&mn&&mn.mw==='bike'?mn.items.length:0;if(m1)mn.ent(mn.items[1]);const o=[];b.ctx((t)=>o.push(t));const r={m1,t:b.B.t,d:Math.max(Math.abs(S.x-b.B.x),Math.abs(S.y-b.B.y)),mode,call:b.B.call,ctx:o.some(t=>/^เรียกรถ/.test(t))};b.ret();r.has=b.B.has;r.ctx2=(()=>{const q=[];b.ctx(t=>q.push(t));return q.length})();return r})()`);
  T('7ข ยังไม่ได้ขี่ กดเลข 1 เปิดเมนูเรียกรถ เลือกรถสองจังหวะแล้วรถมาจอดติดตัว มีปุ่มเรียกรถ เลิกงานแล้วปุ่มหาย', c2.m1 === 3 && c2.t === 1 && c2.d <= 1 && c2.mode === 'play' && c2.call >= 1 && c2.ctx && c2.has === 0 && c2.ctx2 === 0, c2);
  await sleep(4500);
  const fin = await A.ev(`({bad:window.__MW.run('all').map(r=>r.id),err:${BK}.B.err})`);
  const all = await L.heard(A, m0), bs = L.badSpeech(all.say), c = await chk(), er = A.errs();
  T('8 จบ: ไม่มีกฎเสีย รถไม่มีข้อผิดพลาด ข้อความไม่มีค่าเสีย ตัวตรวจเบื้องหลังว่าง ไม่มีข้อผิดพลาดในคอนโซล', fin.bad.length === 0 && fin.err === 0 && bs.length === 0 && c.length === 0 && er.length === 0, [fin, bs.slice(0, 3), c, er.slice(0, 3)]);
  const bad = done('รอบ 213 รถมอเตอร์ไซค์ไรเดอร์'); await H.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ชุดทดสอบพัง', e); process.exit(1) });
