// ตัวช่วยทดสอบรอบ 218 (ทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม): กดปุ่มจริง ฟังสิ่งที่เกมพูด เลือกรายการเมนูจากข้อความ ย้ายร่างไปยืนที่ช่องที่กำหนด ดักเสียงที่เกมสั่งเล่นและรหัสเสียงที่ส่งให้คนรอบตัว
'use strict';
const { mk, wrap, sleep } = require('../r201/lib');
const L = require('../r210/lib210');
const J = JSON.stringify;
const MWX = 12000, MWY = 40000;
async function boot(file, names) {
  const H = await mk(file, {}); const X = [];
  for (const n of names) { const A = wrap(await H.client(n[0], n[1], {})); await L.setup(A); X.push(A) }
  await sleep(1200); for (const A of X) await L.goMw(A); await sleep(1500);
  for (const A of X) await spy(A);
  return { H, X };
}
const key = async (A, k, gap) => { await A.page.keyboard.press(k); await sleep(gap == null ? 300 : gap) };
const hear = async (A, f, ms) => { const t0 = await A.mark(); await f(); if (ms) await sleep(ms); return (await A.says(t0)).map(String) };
const wait = async (A, cond, ms) => { const end = Date.now() + (ms || 20000); while (Date.now() < end) { if (await A.ev(cond)) return true; await sleep(200) } return false };
// เลือกรายการเมนูที่ข้อความตรงรูปแบบ: เลื่อนตัวชี้ไปที่รายการนั้นแล้วกด Enter จริง
const pick = async (A, re) => { const m = await A.st(); if (m.mode !== 'menu' || !m.items) return { err: 'ไม่มีเมนู', m }; const i = m.items.findIndex(t => re.test(t || '')); if (i < 0) return { err: 'ไม่พบรายการ', items: m.items, t: m.t };
  await A.ev(`(mn.i=${i},1)`); await key(A, 'Enter', 350); return { items: m.items, t: m.t, i } };
const playMode = async A => { for (let i = 0; i < 4; i++) { const m = await A.st(); if (m.mode !== 'menu') return; await A.ev("(mode='play',mn=null,1)"); await sleep(150) } };
const menuAt = async A => { await playMode(A); await key(A, 'Enter', 450); return A.st() };
const tp = (A, l, t) => A.ev(`(walk=false,posAllow(),S.x=${MWX}+${l},S.y=${MWY}+${t},posNote(),mode='play',mn=null,1)`);
const face = (A, dx, dy) => A.ev(`(S.f=DX.findIndex((v,i)=>v===${dx}&&DY[i]===${dy}),1)`);
const step = async (A, dx, dy, n) => { let y = []; for (let i = 0; i < (n || 1); i++) { await face(A, dx, dy); y = y.concat(await hear(A, () => key(A, 'ArrowUp', 260))) } return y };
const pos = A => A.ev(`({l:S.x-${MWX},t:S.y-${MWY},side:window.__MW.sys.world.sideL(S.x,S.y),walk:!!walk,mode})`);
const g = (A, k) => A.ev(`(window.__MW.sys.state.ST.get(${J(k)}))`);
const setv = (A, k, v) => A.ev(`(window.__MW.sys.state.ST.set(${J(k)},${J(v)}))`);
const tx = (A, body) => A.ev(`(window.__MW.sys.state.ST.tx(d=>{${body}},true))`);
// ดักเสียงที่เกมสั่งเล่น (g: ชุดเสียงแบบสุ่มไฟล์ i: ชุดเสียงระบุไฟล์ a: เสียงที่ตำแหน่ง ชื่อไฟล์ตรงๆ) และรหัสเสียงที่ส่งให้คนรอบตัว ไม่เปลี่ยนการทำงานของเกม (เรียกของเดิมต่อทุกครั้ง)
const spy = A => A.ev("(()=>{if(window.__SL)return 1;window.__SL=[];window.__AC=[];window.__KQP=0;window.__KQI='';window.__KQ0=Date.now();setInterval(()=>{try{const s=window.__AUDIO.KQ.sec;if(s>window.__KQP){window.__KQP=s;window.__KQI='วินาทีที่ '+Math.round((Date.now()-window.__KQ0)/1000)+' ตำแหน่ง '+S.x+','+S.y+' กลุ่มเสียง '+(window.__MW.sys.audio.F9.ctx||'-')+' คืนแล้ว '+window.__AUDIO.KQ.ev}}catch(e){}},500);const A9=window.__MW.sys.audio,p=A9.play,f=A9.fx,fi=A9.fxi,fa=A9.fxAt;A9.play=function(n,o,t){if(!t)window.__SL.push(String(n));return p(n,o,t)};A9.fx=function(q,d,n){window.__SL.push('g:'+q);return f(q,d,n)};A9.fxi=function(q,i,d,n){window.__SL.push('i:'+q+'#'+i);return fi(q,i,d,n)};A9.fxAt=function(q,x,y,R,n){window.__SL.push('a:'+q);return fa(q,x,y,R,n)};const fc=A9.fxc;if(fc)A9.fxc=function(q,k,n){window.__SL.push('g:'+q);return fc(q,k,n)};/* รอบ 262: เสียงที่กดรัวได้ (ท่าทาง) */const m=HOOK.mpAct;HOOK.mpAct=function(c){window.__AC.push(String(c));return m?m.apply(this,arguments):undefined};return 1})()");
const sl = A => A.ev('window.__SL.splice(0,window.__SL.length)');
const ac = A => A.ev('window.__AC.splice(0,window.__AC.length)');
const rules = A => A.ev("({bad:window.__MW.run('all').map(r=>r.id),err:window.__MW.err,E:JSON.stringify(window.__MW.E).slice(0,400)})");
const ROAM = /^อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/;
const chk = async A => (await A.chk()).filter(t => !ROAM.test(String(t)));
const BADT = /undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/;
const badSay = y => (y || []).filter(t => typeof t !== 'string' || !t.trim() || (BADT.test(t) && !/^ข้อความประจำวัน /.test(t)));/* รอบ 250: ชุดทดสอบที่เลื่อนนาฬิกาหลายชั่วโมง รันใกล้เที่ยงคืนแล้วข้ามวัน เกมอ่านข้อความประจำวันของวันใหม่ (ข้อความของผู้บงการ มีคำว่า ผู้พัฒนา) ไม่นับเป็นข้อความเสีย ด่านเคยตกเพราะเวลาที่รัน รุ่นก่อนแก้ก็ตก */
// เดินไปถึงที่หมายที่เลือกจากเมนู M แบบผู้เล่นจริง: กด M เลือกชื่อ รอจนหยุดเดิน
const walkM = async (A, re, ms) => { await playMode(A); await key(A, 'm', 500); const m0 = await A.st(); if (m0.mode === 'menu' && m0.items && !m0.items.some(t => re.test(t || '')) && m0.items.some(t => /^สถานที่ทั้งหมด /.test(t || ''))) await pick(A, /^สถานที่ทั้งหมด /);/* รอบ 250 เมนู M แบ่งหมวด */ const r = await pick(A, re); if (r.err) return r; await wait(A, '!walk', ms || 60000); await sleep(500); r.p = await pos(A); return r };
module.exports = { boot, key, hear, wait, pick, playMode, menuAt, tp, face, step, pos, g, setv, tx, spy, sl, ac, rules, chk, badSay, walkM, sleep, J, L, MWX, MWY };
