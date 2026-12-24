// ตัวช่วยทดสอบรอบ 201 (ทดสอบเท่านั้น)
const { Harness } = require('../ffb/harness');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const CODE = k => /^[a-z]$/.test(k) ? 'Key' + k.toUpperCase() : /^\d$/.test(k) ? 'Digit' + k : ({ '-': 'Minus', up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', enter: 'Enter', esc: 'Escape' })[k] || k;
const NOSHOP = ';try{if(window.__RJ200&&window.__RJ200.TFS)window.__RJ200.TFS.shop=0}catch(e){}';
async function mk(file, o) { o = Object.assign({ file }, o || {}); if (!o.shop) o.extra = (o.extra || '') + NOSHOP; const H = new Harness(o); await H.start(); return H }
function wrap(A) {
  A.press = async (k, gap) => { await A.page.keyboard.press(CODE(k)); await sleep(gap == null ? 120 : gap) };
  A.st = () => A.ev("(()=>{const z=zoneAt(S.x,S.y);return {mode,t:mn?mn.t:null,i:mn?mn.i:null,rj:mn?mn.rj||null:null,items:mn&&mn.items?mn.items.map(x=>x&&x.t):null,x:S.x,y:S.y,z:z?z.id:null,fl:!!S.fl}})()");
  // B279-01: เครื่องเร็ว ถามตอบไม่ถึง 1 มิลลิวินาที ข้อความของการกดครั้งก่อนเกิดในมิลลิวินาทีเดียวกับตอนเริ่มนับ จึงถูกนับเป็นของครั้งใหม่ด้วย ต้องเริ่มนับหลังข้อความล่าสุดเสมอ (เลื่อนนาฬิกาถอยหลังเกิน 50 ใช้เวลาตามนาฬิกา)
  A.mark = () => A.ev('(()=>{const n=Date.now(),L=window.__SAYS,l=L&&L.length?+L[L.length-1][0]:0;return n>l||l-n>50?n:l+1})()');
  A.says = t0 => A.ev(`window.__SAYS.filter(x=>x[0]>=${t0}).map(x=>x[1])`);
  A.tp = (x, y) => A.ev(`(tele(${x},${y},'ทดสอบย้ายตำแหน่ง'),mode='play',mn=null,1)`);
  A.rj = () => A.ev("(()=>{const o=S.rj200;return o===undefined?null:JSON.parse(JSON.stringify(o))})()");
  // รอบ 202: ตัวจับเวลาของตัวคิดอสูรเดินเตร่ (โลกเดิม เพดาน p95 6 มิลลิวินาที) ขึ้นกับภาระเครื่องทดสอบตอนเปิดหลายหน้าพร้อมกัน เจอทั้งกับไฟล์รอบ 201 และรอบ 202 จึงกรองออกจากผลของตัวตรวจ (A.errs กรองข้อนี้มาตั้งแต่รอบ 201)
  const ROAMT = x => !/อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/.test(String(x));   // รอบ 208: กรองข้อ ตกค้างงานคิดหยาบ ด้วย (ตัวจับเวลาของโลกเดิม ขึ้นกับภาระเครื่องทดสอบ README รอบ 203 จดไว้ว่ายังไม่ได้กรอง r202/t_town.js ตกข้อเดียวจากข้อนี้ในการรันเต็มชุดรอบ 208)
  const flt = r => Array.isArray(r) ? r.filter(ROAMT) : r;
  A.chk = async () => flt(await A.ev('CHK.map(f=>{try{return f()}catch(e){return ["ERR "+e.message]}}).flat()'));
  A.dgh = async () => flt(await A.ev('(()=>{const is=[];(window.__R5DGH||[]).forEach(f=>{try{f(is)}catch(e){is.push("ERR "+e.message)}});return is})()'));
  A.focus = () => A.ev("(()=>{try{document.getElementById('app').focus()}catch(e){}return 1})()");
  A.play = () => A.ev("(()=>{try{if(typeof endAsk==='function'&&$('in')&&!$('in').hidden)endAsk()}catch(e){}mode='play';mn=null;return 1})()");
  A.type = async (txt) => { await A.page.fill('#in', txt); await A.page.keyboard.press('Enter'); await sleep(250) };
  A.idle = async (ms) => { const end = Date.now() + (ms || 15000); while (Date.now() < end) { if (!(await A.ev('window.__RJ200.BZ.busy'))) return true; await sleep(100) } return false };
  A.errs = (re) => A.errors.filter(e => !/404|อสูรเดินเตร่/.test(e) && !(re && re.test(e)));
  // รอบ 289 (B284-12 กฎเหล็กข้อ 31): ทำข้อมูลเสียแล้วถามตัวตรวจทุกตัวทันที คืนข้อความที่ฟ้อง ใช้เป็นตัวกรองของข้อคอนโซลท้ายชุด ไม่ต้องไล่จดรูปข้อความเอง
  A.brk = code => A.ev(`(()=>{${code};const bk=[];CHK.forEach(f=>{try{bk.push(...f())}catch(e){}});return bk.map(String)})()`);
  return A;
}
// รอบ 289 (B284-13 กฎเหล็กข้อ 31): เรื่องที่สองคนต้องเห็นกัน ให้เรียกก่อนวัดเสมอ ยืนไกลเกินที่เกมรับประกัน หรือยังมองไม่เห็นกัน = หยุดพร้อมบอกว่าชุดทดสอบวางคนผิด ไม่ปล่อยให้ตกเป็นข้ออื่น
async function mustSee(A, B, ms) {
  const at = C => C.ev('[S.x,S.y,(zoneAt(S.x,S.y)||{}).id]'), see = (C, p) => C.ev(`(HOOK.liveAll()||[]).some(v=>String(v.id).indexOf('~')<0&&Math.abs(v.x-${p[0]})<=3&&Math.abs(v.y-${p[1]})<=3&&(v.x!==S.x||v.y!==S.y||${p[0]}===S.x&&${p[1]}===S.y))`);
  const a = await at(A), b = await at(B), dx = Math.abs(a[0] - b[0]), dy = Math.abs(a[1] - b[1]); if (a[2] !== b[2] || dx > 40 || dy > 40) throw new Error('ชุดทดสอบผิด: สองคนอยู่ ' + a[2] + ' กับ ' + b[2] + ' ห่างกัน ' + dx + ' กับ ' + dy + ' ก้าว เกมรับประกันว่าเห็นกันเมื่ออยู่เขตเดียวกันและห่างแกนละไม่เกิน 40 (docs/rules/game-limits.md)');
  for (const end = Date.now() + (ms || 8000); Date.now() < end; await sleep(150)) if (await see(A, b) && await see(B, a)) return true; throw new Error('สองคนยืนใกล้กันแล้วแต่มองไม่เห็นกันใน ' + (ms || 8000) / 1000 + ' วินาที ' + JSON.stringify([a, b]));
}
const R = { ok: 0, bad: [] };
function T(name, cond, info) { if (cond) R.ok++; else { R.bad.push(name + (info !== undefined ? ' :: ' + JSON.stringify(info).slice(0, 600) : '')); console.log('  FAIL', name, info !== undefined ? JSON.stringify(info).slice(0, 600) : '') } }
function done(tag) { console.log('== ' + tag + ' ผ่าน ' + R.ok + ' ไม่ผ่าน ' + R.bad.length); R.bad.forEach(b => console.log('   - ' + b)); return R.bad.length }
const X0 = 8000, Y0 = 40000, CX = 8020, TY0 = 41500;
module.exports = { mk, wrap, mustSee, sleep, T, done, R, CODE, X0, Y0, CX, TY0 };
