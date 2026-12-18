// กวาดทุกปุ่มใน KEYS: เมนูต้องไม่ว่าง ข้อความต้องไม่เสีย (ทดสอบเท่านั้น) ใช้: node t_keysweep.js ไฟล์เกม [โค้ดเตรียมครั้งเดียว] [โค้ดก่อนกดแต่ละปุ่ม]
const { Harness } = require('./ffb/harness');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const H = new Harness({ file: process.argv[2] }); await H.start();
  const A = await H.client('ทดสอบเอ', 'a@test.x');
  await sleep(2000);
  if (process.argv[3]) await A.ev(process.argv[3]);
  const keys = await A.ev('Object.keys(KEYS).filter(k=>!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","q","e","w"," ","S+n","n","Escape","Delete","F2","F3","S+PageUp","S+PageDown","PageUp","PageDown"].includes(KEYS[k])&&!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," ","Escape","Delete"].includes(k))');
  const bad = [], menus = [];
  const press = async k => { const sh = k.startsWith('S+'), b = sh ? k.slice(2) : k; const code = /^[a-z]$/.test(b) ? 'Key' + b.toUpperCase() : /^\d$/.test(b) ? 'Digit' + b : ({ '/': 'Slash', '\\': 'Backslash', '.': 'Period', ',': 'Comma', '[': 'BracketLeft', ']': 'BracketRight', "'": 'Quote', Backquote: 'Backquote', Semicolon: 'Semicolon' })[b] || b; await A.page.keyboard.press((sh ? 'Shift+' : '') + code) };
  for (const k of keys) {
    if (process.argv[4]) await A.ev(process.argv[4]);
    /* รอบ 243: ปุ่ม Shift Y วาสนาเปิดเมนูเฉพาะตอนมีเหตุการณ์วาสนาค้าง ผลเดิมจึงขึ้นกับเวลาที่รัน ตั้งเหตุการณ์ค้างให้ก่อนกดทุกครั้ง เมนูวาสนาจึงถูกตรวจทุกรอบ */
    if (k === 'S+y') await A.ev("(()=>{try{const r=S.r14;if(!r||!r.pend){newEnc();mode='play';mn=null}}catch(e){}return 1})()");
    const before = Date.now();
    try { await press(k) } catch (e) { bad.push(k + ' press ' + e.message) }
    await sleep(150);
    const st = await A.ev('[mode, mn&&mn.t, mn&&mn.items&&mn.items.length, mn&&mn.items&&mn.items.slice(0,400).map(x=>x&&x.t)]');
    if (st && st[0] === 'menu') { menus.push(k); if (!st[2]) bad.push(k + ' เมนูว่าง ' + st[1]); (st[3] || []).forEach(t => { if (typeof t !== 'string' || !t || /undefined|NaN|\[object/.test(t)) bad.push(k + ' รายการเมนูเสีย ' + st[1] + ' :: ' + t) });
      await A.page.keyboard.press('Enter'); await sleep(150);
      const st2 = await A.ev('[mode, mn&&mn.t, mn&&mn.items&&mn.items.slice(0,400).map(x=>x&&x.t)]');
      if (st2 && st2[0] === 'menu') (st2[2] || []).forEach(t => { if (typeof t !== 'string' || !t || /undefined|NaN|\[object/.test(t)) bad.push(k + '>1 รายการเมนูเสีย ' + st2[1] + ' :: ' + t) }); }
    await A.ev("(()=>{try{if($('in')&&!$('in').hidden)endAsk()}catch(e){}mode='play';mn=null;try{document.getElementById('app').focus()}catch(e){}return 1})()"); try { await A.ev('(()=>{if(window.__LR161&&window.__LR161.on){document.getElementById("app").focus();window.__LR161.on=false}return 1})()') } catch (e) {}
    const said = await A.ev(`window.__SAYS.filter(x=>x[0]>=${before}).map(x=>x[1])`);
    said.forEach(t => { if (/undefined|NaN|\[object Object\]/.test(t)) bad.push(k + ' คำพูดเสีย: ' + t.slice(0, 160)) });
  }
  await sleep(1000);
  const chk = await A.ev('CHK.map(f=>{try{return f()}catch(e){return ["ERR "+e.message]}}).flat()');
  const errs = A.errors.filter(e => !/404|อสูรเดินเตร่/.test(e));
  console.log('keys', keys.length, 'menus', menus.length, 'pos', JSON.stringify(await A.ev('[S.x,S.y,(zoneAt(S.x,S.y)||{}).id]')));
  console.log('BAD', bad.length, bad.slice(0, 40)); console.log('CHK', chk); console.log('ERRORS', errs.length, errs.slice(0, 10), 'WARN', A.warns.length, A.warns.slice(0, 5));
  await H.close(); process.exit(bad.length || chk.length || errs.length ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(1) });
