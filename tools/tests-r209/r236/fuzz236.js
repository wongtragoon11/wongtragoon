// ตัวเจาะเกมแบบสุ่ม (ทดสอบเท่านั้น): กดปุ่มสุ่ม กดรัว เปิดเมนูซ้อน พิมพ์ค่าผิดปกติ กระโดดไปทุกเขต แล้วจับความผิดพลาดทุกแบบ
// รอบ 236 ใช้: node tools/tests-r209/r236/fuzz236.js <เมล็ดสุ่ม> <new|mid|top|mw> <นาที> [ไฟล์เกม]   ผลอยู่ที่โฟลเดอร์ R236_OUT (ไม่กำหนดใช้โฟลเดอร์ชั่วคราวของเครื่อง)
// new ผู้เล่นใหม่ / mid ขั้นกลางมีของ / top ขั้นสูงสุดมีของทุกอย่าง / mw โลกปัจจุบัน  เมล็ดสุ่มเดียวกันได้ลำดับการกดเดิม ใช้ไล่บั๊กซ้ำได้
// อ่านผล: ชนิด error inv say chk คือของจริงที่ต้องดู ชนิด buglog คือสิ่งที่เกมจดเอง ชนิด exploit? คือทรัพย์เพิ่มหลังพิมพ์ค่าผิดปกติ (ต้องดูว่าเพิ่มเพราะอะไร การสู้อัตโนมัติก็ทำให้เพิ่มได้)
// ข้อที่เกิดจากตัวทดสอบเอง ไม่ใช่บั๊ก: ย้ายตัวละครขั้นต่ำเข้าเขตขั้นสูง (ผู้เล่นอยู่ในโซนที่ขั้นสูงกว่าตัวเอง) ย้ายไปยืนในตัวอาคาร และคำพูดที่ทวนค่าที่พิมพ์เอง (NaN [object Object])
'use strict';
const fs = require('fs');
const path = require('path'), os = require('os');
const TD = path.join(__dirname, '..'), GAME = path.join(__dirname, '../../../index.html'), OUTD = process.env.R236_OUT || path.join(os.tmpdir(), 'ipo-r236');
require('fs').mkdirSync(OUTD, { recursive: true });
const { Harness } = require(TD + '/ffb/harness');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const SEED = +process.argv[2] || 1, SC = process.argv[3] || 'new', MIN = +process.argv[4] || 3, FILE = process.argv[5] || GAME;
let _s = SEED >>> 0; const rnd = () => { _s |= 0; _s = _s + 0x6D2B79F5 | 0; let t = Math.imul(_s ^ _s >>> 15, 1 | _s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const pick = a => a[Math.floor(rnd() * a.length)];
const OUT = path.join(OUTD, `fuzz_${SC}_${SEED}.json`);
const PAY = ['', '0', '-1', '-5', '1', '2', '5', '10', '999999999999', '1e9', '1e400', '0.5', '-0.5', 'NaN', 'Infinity', '-Infinity', 'abc', 'ทดสอบ', '<img src=x onerror=alert(1)>', '"\'`;--', '     ', '１２３', '1,000', '0x10', '1 2', '9007199254740993', '-999999999999', 'null', 'undefined', '[object Object]', 'ก'.repeat(2500)];
const HOSTILE = p => !/^[1-9]\d{0,3}$/.test(p);
const BADTXT = /undefined|NaN|\[object Object\]|Infinity|\bnull\b|function\s*\(|=>/;
(async () => {
  const H = new Harness({ file: FILE }); await H.start();
  const A = await H.client('ผู้เจาะ' + SC + SEED, `fz${SC}${SEED}@test.x`); await sleep(1500);
  const ev = c => A.ev(c);
  await ev("(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null}}catch(e){}try{document.getElementById('app').focus()}catch(e){}return 1})()");
  // ตัวตรวจค่าที่ต้องถูกเสมอ
  await ev(`(window.__AUD9=()=>{const bad=[];try{
    ['x','y','f','step','exp','hp','qi','gold','coin','alt'].forEach(k=>{if(typeof S[k]!=='number'||!isFinite(S[k]))bad.push('S.'+k+'='+S[k])});
    if(S.x<0||S.y<0)bad.push('พิกัดติดลบ '+S.x+','+S.y);if(S.gold<0||S.coin<0)bad.push('เงินติดลบ '+S.gold+','+S.coin);if(S.exp<0)bad.push('exp ติดลบ');
    if(!Number.isInteger(S.step)||S.step<0||S.step>=R.length)bad.push('step นอกช่วง '+S.step);
    const st=[atk(),defn(),mhp(),mqi()];if(st.some(v=>typeof v!=='number'||!isFinite(v)||v<0))bad.push('ค่าพลังเสีย '+st.join(','));
    if(S.hp>st[2]*1.0001+1)bad.push('hp เกินเพดาน '+S.hp+'>'+st[2]);if(S.qi>st[3]*1.0001+1)bad.push('qi เกินเพดาน '+S.qi+'>'+st[3]);
    if(!Array.isArray(S.inv))bad.push('inv ไม่ใช่อาร์เรย์');else{const seen={};S.inv.forEach(it=>{if(!it||typeof it.id!=='string')return bad.push('inv รายการเสีย');if(!I[it.id])bad.push('inv ไม่รู้จักของ '+it.id);if(!(it.q>0)||!Number.isInteger(it.q))bad.push('inv จำนวนเสีย '+it.id+'='+it.q);if(seen[it.id])bad.push('inv ซ้ำ '+it.id);seen[it.id]=1})}
    const walk=(o,p,d)=>{if(d>7||!o)return;for(const k in o){const v=o[k];if(typeof v==='number'&&!isFinite(v))bad.push('ตัวเลขเสียที่ '+p+'.'+k+'='+v);else if(v===undefined)bad.push('undefined ที่ '+p+'.'+k);else if(v&&typeof v==='object'&&k!=='chat')walk(v,p+'.'+k,d+1)}};walk(S,'S',0);
    if(mode==='menu'){if(!mn||!Array.isArray(mn.items)||!mn.items.length)bad.push('เมนูว่าง '+(mn&&mn.t));else mn.items.slice(0,300).forEach(x=>{const t=x&&x.t;if(typeof t!=='string'||!t||/undefined|NaN|\\[object Object\\]|Infinity/.test(t))bad.push('รายการเมนูเสีย ['+String(mn.t).slice(0,40)+'] '+String(t).slice(0,80))})}
    if(!['play','menu','ask','conf','dead','chat','text'].includes(mode)&&typeof mode!=='string')bad.push('mode เสีย '+mode);
  }catch(e){bad.push('ตัวตรวจพัง '+e.message)}return bad},1)`);
  const W8 = c => ev(`(()=>{try{return JSON.stringify([S.gold,S.coin,S.exp,S.step,S.inv.reduce((a,b)=>a+(b.q||0),0),S.inv.length,(S.known||[]).length,JSON.stringify(S.prm126||0).length,(S.pets||[]).length])}catch(e){return 'ERR'}})()`);
  if (SC === 'mid' || SC === 'top') {
    const st = SC === 'mid' ? 22 : 59;
    await ev(`(()=>{S.step=${st};S.gold=5e9;S.coin=5e9;const ks=Object.keys(I);let n=0;for(let i=0;i<ks.length;i+=${SC === 'mid' ? 9 : 2}){try{add(ks[i],3);n++}catch(e){}}S.known=Object.keys(SK).slice(0,${SC === 'mid' ? 30 : 400});S.hp=mhp();S.qi=mqi();try{save()}catch(e){}return n})()`);
  }
  if (SC === 'mw') { await ev('(window.__MW.sys.act.go(),1)'); for (let i = 0; i < 40 && !(await ev('window.__MW.inMw===true')); i++) await sleep(200); }
  const KEYS = (await ev('Object.keys(KEYS)')).filter(k => !['F10', 'S+F9'].includes(k));
  const PTS = await ev(SC === 'mw' ? `W.filter(w=>w.z==='mw1').map(w=>[w.x,w.y,w.z])` : `W.filter(w=>{const z=Z.find(q=>q.id===w.z);return z&&!z.mw&&!/^(bd_|ps_|rj|pw|hm)/.test(w.z)&&typeof w.x==='number'}).map(w=>[w.x,w.y,w.z])`);
  const press = async k => { const sh = k.startsWith('S+'), b = sh ? k.slice(2) : k; const code = /^[a-z]$/.test(b) ? 'Key' + b.toUpperCase() : /^\d$/.test(b) ? 'Digit' + b : ({ ' ': 'Space', '/': 'Slash', '\\': 'Backslash', '.': 'Period', ',': 'Comma', '[': 'BracketLeft', ']': 'BracketRight', "'": 'Quote', '-': 'Minus', '=': 'Equal', ';': 'Semicolon' })[b] || b; try { await A.page.keyboard.press((sh ? 'Shift+' : '') + code) } catch (e) { } };
  const hist = [], found = {}, order = [];
  const note = (kind, msg, extra) => { const key = kind + '|' + String(msg).replace(/\d+/g, '#').slice(0, 160); if (found[key]) { found[key].n++; return } found[key] = { kind, msg: String(msg).slice(0, 500), n: 1, at: hist.slice(-14), extra: extra || null, t: Math.round((Date.now() - T0) / 1000) }; order.push(key) };
  let T0 = Date.now(), nAct = 0, sayMark = Date.now(), bugN = await ev('BUGL.length'), errN = 0, hops = 0, zonesSeen = {};
  const check = async () => {
    const r = await ev(`(()=>{const o={};o.bad=window.__AUD9();o.says=window.__SAYS.filter(x=>x[0]>=${sayMark}).map(x=>x[1]);o.bug=BUGL.slice(${bugN});o.bn=BUGL.length;o.mode=mode;o.mt=mn&&String(mn.t).slice(0,60);o.ask=!!($('in')&&!$('in').hidden);o.z=(zoneAt(S.x,S.y)||{}).id||null;o.halt=false;o.hp=S.hp;return o})()`);
    if (!r || r.__err) { note('ev', JSON.stringify(r)); return { mode: '?' } }
    sayMark = Date.now(); bugN = r.bn;
    r.bad.forEach(b => note('inv', b)); r.says.forEach(t => { if (BADTXT.test(t)) note('say', t) });
    r.bug.forEach(b => note('buglog', b.s + ': ' + b.m, b.d));
    while (errN < A.errors.length) { const e = A.errors[errN++]; if (!/404|net::ERR|Failed to load resource/.test(e)) note('error', e) }
    if (r.z) zonesSeen[r.z] = 1;
    return r;
  };
  let st = await check();
  while (Date.now() - T0 < MIN * 60000) {
    nAct++;
    if (nAct % 140 === 0 && PTS.length) { const p = pick(PTS); hops++; hist.push('ย้ายไป ' + p[2] + ' ' + p[0] + ',' + p[1]); await ev(`(()=>{try{if($('in')&&!$('in').hidden)endAsk()}catch(e){}mode='play';mn=null;try{tele(${p[0] + (rnd() < .5 ? 1 : 0)},${p[1] + (rnd() < .5 ? 1 : 0)},'')}catch(e){return String(e)}if(S.hp<=0){S.hp=1}return 1})()`); await sleep(250); st = await check(); continue }
    if (nAct % 900 === 0) { const c = await ev('CHK.map((f,i)=>{try{return f()}catch(e){return ["ตัวตรวจ "+i+" พัง "+e.message]}}).flat()'); (c || []).forEach(m => note('chk', m)) }
    if (st.ask) {
      const p = pick(PAY), w0 = await W8(); hist.push('พิมพ์ ' + JSON.stringify(p.slice(0, 30)) + ' ที่ช่องถาม [' + (st.mt || '') + ']');
      const q = await ev(`(()=>{try{return String(($('q')||$('ask')||{}).textContent||document.activeElement.getAttribute('aria-label')||'').slice(0,120)}catch(e){return ''}})()`);
      try { await A.page.fill('#in', p) } catch (e) { }
      await press(rnd() < .85 ? 'Enter' : 'Escape'); await sleep(90);
      const w1 = await W8();
      if (HOSTILE(p) && w0 !== w1 && w0 !== 'ERR' && w1 !== 'ERR') { const a = JSON.parse(w0), b = JSON.parse(w1); if (b[0] > a[0] || b[1] > a[1] || b[2] > a[2] || b[3] > a[3] || b[4] > a[4] || b[6] > a[6] || b[8] > a[8]) note('exploit?', 'ค่าผิดปกติ ' + JSON.stringify(p.slice(0, 20)) + ' ทำให้ทรัพย์เพิ่ม ' + w0 + ' -> ' + w1 + ' คำถาม: ' + q) }
    } else if (st.mode === 'menu' || st.mode === 'conf') {
      const r = rnd(); const k = r < .3 ? 'ArrowDown' : r < .4 ? 'ArrowUp' : r < .78 ? 'Enter' : r < .9 ? 'Escape' : r < .93 ? 'End' : r < .96 ? 'Home' : pick(KEYS);
      hist.push('เมนู[' + (st.mt || '') + '] ' + k); if (k === 'ArrowDown') { const n = 1 + Math.floor(rnd() * 6); for (let i = 0; i < n; i++) await press(k) } else await press(k); await sleep(45);
    } else {
      const r = rnd();
      if (r < .2) { const k = pick(['ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'q', 'e']); const n = 1 + Math.floor(rnd() * 5); hist.push('เดิน ' + k + ' x' + n); for (let i = 0; i < n; i++) await press(k) }
      else if (r < .3) { hist.push('Enter'); await press('Enter') }
      else if (r < .38) { hist.push('Tab แล้ว Space'); await press('Tab'); await press(' ') }
      else if (r < .46) { const k = pick(KEYS), n = 6 + Math.floor(rnd() * 10); hist.push('กดรัว ' + k + ' x' + n); await Promise.all(Array.from({ length: n }, () => press(k))) }
      else if (r < .52) { const a = pick(KEYS), b = pick(KEYS); hist.push('ซ้อน ' + a + ' แล้ว ' + b); await press(a); await press(b) }
      else if (r < .58) { const d = String(Math.floor(rnd() * 10)); hist.push('เลข ' + d); await press(d) }
      else { const k = pick(KEYS); hist.push('ปุ่ม ' + k); await press(k) }
      await sleep(40);
    }
    if (hist.length > 60) hist.splice(0, 30);
    st = await check();
    if (st.halt) { note('halt', 'เกมถูกสั่งหยุด (__HALT)'); break }
  }
  const c = await ev('CHK.map((f,i)=>{try{return f()}catch(e){return ["ตัวตรวจ "+i+" พัง "+e.message]}}).flat()'); (c || []).forEach(m => note('chk-end', m));
  const fin = await ev('(()=>{try{return {dg:window.__R5DIAG?window.__R5DIAG():null,mode,pos:[S.x,S.y],z:(zoneAt(S.x,S.y)||{}).id}}catch(e){return String(e)}})()');
  const res = { seed: SEED, sc: SC, min: MIN, actions: nAct, hops, zones: Object.keys(zonesSeen).length, fin, found: order.map(k => found[k]) };
  fs.writeFileSync(OUT, JSON.stringify(res, null, 1));
  console.log('ผลอยู่ที่ ' + OUT);
  console.log(`เสร็จ ${SC} เมล็ด ${SEED}: ${nAct} การกระทำ ย้ายเขต ${hops} ครั้ง ผ่าน ${res.zones} เขต พบ ${order.length} เรื่อง`);
  const byK = {}; res.found.forEach(f => byK[f.kind] = (byK[f.kind] || 0) + 1); console.log(JSON.stringify(byK));
  await H.close(); process.exit(0);
})().catch(e => { console.error('CRASH', e); process.exit(1) });
