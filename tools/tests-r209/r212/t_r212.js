// รอบ 212: ข้างในกับข้างนอกอาคารแยกกัน ประตูเลื่อนปิด เสียงกินเคี้ยวหลายคำ กาแฟกระป๋อง เดินอัตโนมัติรอรถผ่าน (ทดสอบเท่านั้น ไม่ได้ถูกโหลดโดยตัวเกม)
// ใช้: node r212/t_r212.js ไฟล์เกม   ต้องได้ 15 ข้อ ใช้เวลาราว 2 นาที
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const L = require('../r210/lib210');
const J = JSON.stringify;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r212/t_r212.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, {});
  const A = wrap(await H.client('ทดสอบรอบ212', 's212@test.x', {}));
  await L.setup(A); await sleep(1500);
  const ROAM = /^อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/;
  const chk = async () => (await A.chk()).filter(t => !ROAM.test(String(t)));
  const SM = 'window.__MW.sys.state.ST';
  await A.ev("(()=>{window.__SL=[];const A9=window.__MW.sys.audio,p=A9.play,f=A9.fx;A9.play=function(n,o,t){window.__SL.push(String(n));return p(n,o,t)};A9.fx=function(q,d,n){window.__SL.push('g:'+q);return f(q,d,n)};return 1})()");
  const sl = () => A.ev('window.__SL.splice(0)');
  const tp = (l, t) => A.ev(`(walk=false,posAllow(),S.x=12000+${l},S.y=40000+${t},posNote(),mode='play',mn=null,1)`);
  const m0 = await L.mark(A);
  await L.goMw(A); await sleep(1500);
  const r = await A.ev("(()=>{const M=window.__MW;return {v:M.v,n:Object.keys(M.sys).length,bad:M.run('all').map(r=>r.id),f12:M.sys.audio.F12().length,f9:M.sys.audio.F9R().length,f11:M.sys.audio.F11().length,occ:typeof M.occ,amb:typeof M.ambF}})()");
  T('1 แกนกลางรุ่น 212 มี 18 ระบบ กฎในทะเบียนตัวกันผ่านทุกข้อ ไฟล์เสียงนับแยก ชีวิตในเมือง 40 คอนโด 38 เสียงกินใหม่ 7', r.v >= 212 && r.n >= 18 && !r.bad.length && r.f12 === 7 && r.f9 === 40 && r.f11 === 38 && r.occ === 'function' && r.amb === 'function', r);
  // ---------- ข้างในกับข้างนอกร้าน ----------
  await tp(350, 325); await sleep(600);
  const a = await A.ev("(()=>{const M=window.__MW,W=M.sys.world,X=W.X0,Y=W.Y0;return {inS:M.sys.shop.inStore(),out:M.occ(X+350,Y+305),inn:M.occ(X+360,Y+330),sp1:HOOK.spAt(X+350,Y+311,45),sp2:HOOK.spAt(X+355,Y+330,45),amb:M.ambF()}})()");
  T('2 ยืนในร้าน เสียงจากข้างนอกร้านไม่ได้ยิน (spOf ไม่เล่น) เสียงในร้านได้ยิน ลูปบรรยากาศข้างนอกเหลือ 0.15 เท่า', a.inS === true && a.out === 0 && a.inn === 1 && a.sp1 === null && a.sp2 !== null && a.amb === .15, a);
  await tp(350, 308); await sleep(600);
  const b = await A.ev("(()=>{const M=window.__MW,W=M.sys.world,X=W.X0,Y=W.Y0;return {inS:M.sys.shop.inStore(),inn:M.occ(X+355,Y+330),out:M.occ(X+340,Y+306),sp:HOOK.spAt(X+355,Y+325,45),amb:M.ambF()}})()");
  T('3 ยืนข้างนอกร้าน เสียงคนในร้านไม่ได้ยิน เสียงข้างนอกได้ยิน บรรยากาศข้างนอกเต็มที่', b.inS === false && b.inn === 0 && b.out === 1 && b.sp === null && b.amb === 1, b);
  const jn = await A.ev("(()=>{const s=document.getElementById('game')?'':'';return 1})()");
  const src = require('fs').readFileSync(file, 'utf8');
  T('4 การแจ้งผู้เล่นเข้ามาใกล้ไม่นับคนที่อยู่คนละฝั่งผนัง และลูปบรรยากาศข้างนอกเบาในอาคาร (จุดแก้ฟังก์ชันต้นฉบับอยู่ในไฟล์เกมครบ)', src.split('&&!(window.__MW&&window.__MW.occ&&!(window.__MW.occ(v.x,v.y,1)>0)))cur[v.id]').length === 2/* รอบ 217: ตัวกรองผู้เล่นส่งเครื่องหมายว่าถามถึงผู้เล่น */ && src.split("if((id==='zone'||id==='ins')&&name&&window.__MW&&window.__MW.ambF)").length === 2 && jn === 1, '');
  // ---------- ประตูเลื่อนปิด ----------
  await tp(350, 312); await sleep(400); await sl(); await A.page.keyboard.press('ArrowDown'); await sleep(300); await A.page.keyboard.press('ArrowDown'); await sleep(3400); const d1 = await sl();
  T('5 เดินเข้าร้าน ประตูเลื่อนเปิดแล้วปิดเองหลัง 2.6 วินาที (เสียงปิดของประตูบานเดียวกัน)', d1.includes('g:mwsdoor') && d1.some(n => /^r_s5close_[12]$/.test(n)), d1);
  // ---------- เสียงกิน ----------
  await A.ev(`(${SM}.tx(d=>{d.bag.rice=(d.bag.rice|0)+1;d.bag.coffee=(d.bag.coffee|0)+1;d.bag.chips=(d.bag.chips|0)+1;d.hun=300;d.thi=300;d.ene=500}),1)`); await sleep(300); await sl();
  // รอบ 220: ตัวจดว่าไฟล์ถูกถอดรหัสแล้ว (เก็บทุก 150 มิลลิวินาที) ตัวคืนหน่วยความจำของเกมลบไฟล์ที่ไม่ได้ใช้เกิน 8 วินาทีเมื่อถอดไว้รวมเกิน 240 วินาที ข้อ 9 จึงตรวจจากตัวจด ไม่ใช่จากหน่วยความจำตอนท้าย
  await A.ev("(()=>{const U=window.__AUDIO,L=['r_eat_1','r_eat_2','r_eat_3','r_eat_6','r_mwspoon_1','r_mwcan_1','r_mwfizz_1','r_s5close_1'];window.__DEC212=new Set();clearInterval(window.__DEC212T);window.__DEC212T=setInterval(()=>{L.forEach(n=>{if(U.KN.buf[n])window.__DEC212.add(n)})},150);return 1})()");
  const e1 = await A.ev("window.__MW.sys.life.eat('rice')"); await sleep(400); const s1 = await sl();
  T('6 กินข้าวกล่อง: เปิดฝา ตักด้วยช้อน 5 คำ เคี้ยว 10 ครั้ง แล้วกลืน', e1 === true && s1[0] === 'g:mwbox' && s1.filter(n => n === 'g:mwspoon').length === 5 && s1.filter(n => /^r_eat_[12]$/.test(n)).length === 10 && s1[s1.length - 1] === 'g:mwgulp', s1);
  await sleep(9000); await sl(); const e2 = await A.ev("window.__MW.sys.life.eat('coffee')"); await sleep(400); const s2 = await sl();
  T('7 กาแฟกระป๋อง: ดึงฝากระป๋อง เสียงฟู่ แล้วดูด 2 ครั้ง', e2 === true && J(s2) === J(['g:mwcan', 'g:mwfizz', 'g:mwsip', 'g:mwsip']), s2);
  await sleep(3000); await sl(); const e3 = await A.ev("window.__MW.sys.life.eat('chips')"); await sleep(400); const s3 = await sl();
  T('8 มันฝรั่งทอด: ล้วงถุง เคี้ยวกรอบ 10 ครั้ง แล้วกลืน', e3 === true && s3.filter(n => /^r_eat_[3-6]$/.test(n)).length === 10 && s3[s3.length - 1] === 'g:mwgulp', s3);
  await sleep(8000);
  const dec = await A.ev("(()=>{const U=window.__AUDIO;clearInterval(window.__DEC212T);return ['r_eat_1','r_eat_2','r_eat_3','r_eat_6','r_mwspoon_1','r_mwcan_1','r_mwfizz_1','r_s5close_1'].filter(n=>!U.KN.buf[n]&&!(window.__DEC212&&window.__DEC212.has(n)))})()");
  T('9 เสียงเคี้ยว ช้อน ฝากระป๋อง เสียงฟู่ และประตูปิด ถอดรหัสแล้วเล่นได้จริง (ไม่เงียบ)', dec.length === 0, dec);
  // ---------- เดินอัตโนมัติรอรถผ่าน ----------
  await tp(300, 288); await sleep(400);
  const w = await A.ev("(()=>{const M=window.__MW,T9=M.sys.traffic,o=T9.occ,W=M.sys.world;const fake={v:1,P:{th:'รถเก๋ง'}};T9.occ=(x,y)=>(x===S.x&&y===S.y+2)?fake:null;const g0=goal;try{goal={x:S.x,y:S.y+20,n:'ทดสอบ'};walk=true;const r1=M.blk(S.x,S.y+2,S.x,S.y);walk=false;const r2=M.blk(S.x,S.y+2,S.x,S.y);return {r1:r1==='\\u0001',r2,tw:W.TW.n}}finally{T9.occ=o;goal=g0;walk=false}})()");
  T('10 เดินอัตโนมัติแล้วรถวิ่งผ่านช่องข้างหน้า: ตัวเดินรอ (ไม่หยุดเดิน ไม่ชน) / เดินเองด้วยลูกศร: บอกอันตรายเหมือนเดิม', w.r1 === true && w.r2 === 'อันตราย รถเก๋งกำลังวิ่งผ่านตรงหน้า ก้าวลงไม่ได้' && w.tw >= 1, w);
  T('11 ตัวเดินของเกมไม่หยุดตอนรอรถผ่าน / ปุ่ม A ในอาคารหาเฉพาะข้างใน / ตัวตรวจโมเดลระยะไม่นับผนัง (จุดแก้อยู่ในไฟล์เกม)', src.split("if(mb==='\\u0001')return;").length === 2 && src.split('window.__MWWAIT&&Date.now()-window.__MWWAIT<600').length === 3 /* รอบ 216: มี 2 ที่ (ก้าวไม่ได้ และตัวกันเดินวน) */ && src.split('dist(S,w)<=r&&OC9(w.x,w.y)').length === 2 && src.split('window.__SPRAW=1;').length === 3, '');
  // ---------- คอนโด: คนข้างในอยู่ในตัวอาคาร ----------
  await tp(489, 89); await sleep(400); await A.page.keyboard.press('Enter'); await sleep(500);
  await A.ev("(()=>{const i=mn.items.findIndex(x=>/^กดกริ่ง/.test(x.t));mn.i=i;return i})()"); await A.page.keyboard.press('Enter');
  await L.until(A, '!window.__MW.sys.home.H.busy&&window.__MW.sys.home.H.in===1', { ms: 15000 });
  const c1 = await A.ev("(()=>{const W=window.__MW.sys.world;return {x:S.x-W.X0,y:S.y-W.Y0,o:window.__MW.occ(W.X0+489,W.Y0+95),sp:HOOK.spAt(W.X0+489,W.Y0+95,45)}})()");
  const ka = await L.hearDo(A, async () => { await A.page.keyboard.press('a') }, 500); const km = await L.hearDo(A, async () => { await A.page.keyboard.press('m') }, 500); const ks = await A.st();
  T('12 อยู่ในคอนโด เสียงข้างนอกไม่เข้ามา / ปุ่ม A รอบตัว บอกเฉพาะจุดในล็อบบี้ / ปุ่ม M (รอบ 218: ในคอนโดใช้ได้แล้ว) เปิดแผนที่ของล็อบบี้ มีเฉพาะของในล็อบบี้ 4 อย่าง ไม่มีที่ข้างนอก', c1.x === 489 && c1.y === 87 && c1.o === 0 && c1.sp === null && ka.say.some(t => /^รอบตัวในล็อบบี้ชั้น 1: ประตูกระจกล็อบบี้ ทางออกจากคอนโด เจ้าอยู่ตรงนี้/.test(t))/* รอบ 217: ร่างยืนหลังประตูในล็อบบี้จริง */ && km.say.some(t => /^แผนที่และจุดเชื่อมโยง ล็อบบี้ชั้น 1 คอนโดรื่นรมย์ เรสซิเดนซ์ 4 รายการ /.test(t)) && ks.mode === 'menu' && ks.items.length === 4 && !ks.items.some(t => /ทางม้าลาย|ปากซอย|ประตูมิติ|ร้านสะดวกซื้อ|สวน/.test(t)) && (await A.ev("(mode='play',mn=null,1)")) === 1, [c1, ka.say, km.say, ks.mode, ks.items]);
  await A.ev(`(posAllow(),S.x=S.x+1,posNote(),1)`); await sleep(700); const nd = await A.ev('window.__MW.sys.home.H.in'); await A.ev(`(posAllow(),S.x=S.x-1,posNote(),1)`); await sleep(400);
  const cx = await A.ev("(()=>{try{return (window.__MW.sys.body.hwCtx([])||[]).map(a=>a[0])}catch(e){return ['ERR']}})()");
  T('12ข ร่างถูกขยับเล็กน้อยโดยไม่ได้เดินเอง ไม่เด้งออกจากคอนโด / เมนูโทรศัพท์ในคอนโดมีเฉพาะปุ่มของข้างใน', nd === 1 && cx.length >= 1 && cx[0] === 'เมนูในคอนโดรื่นรมย์ เรสซิเดนซ์' && !cx.some(t => /ประตูล็อบบี้|ฟังรถ|หยุดเดิน/.test(t)), [nd, cx]);
  await A.ev("(window.__MW.sys.home.exit(),1)"); await L.until(A, 'window.__MW.sys.home.H.in===0', { ms: 15000 }); await sleep(300);
  const c2 = await A.ev("(()=>{const W=window.__MW.sys.world;return {x:S.x-W.X0,y:S.y-W.Y0}})()");
  T('13 ออกจากคอนโด กลับมายืนหน้าประตูล็อบบี้', c2.x === 489 && c2.y === 89, c2);
  await sleep(4500);
  const all = await L.heard(A, m0), bs = L.badSpeech(all.say), c = await chk(), er = A.errs();
  T('14 จบ: ข้อความไม่มีค่าเสีย ตัวตรวจเบื้องหลังว่าง ไม่มีข้อผิดพลาดในคอนโซล', bs.length === 0 && c.length === 0 && er.length === 0, [bs.slice(0, 3), c, er.slice(0, 3)]);
  const bad = done('รอบ 212'); await H.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ชุดทดสอบพัง', e); process.exit(1) });
