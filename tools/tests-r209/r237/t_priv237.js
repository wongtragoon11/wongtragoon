// รอบ 237: ช่องส่วนตัว PV9 (ทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม)
// เปิดเกมแบบเดียวกับที่ผู้เล่นเจอจริง (กล่องส่วนตัวมองไม่เห็นจากหน้าต่าง) แล้วยืนยันว่า
// เกมเริ่มได้ ไม่มีข้อผิดพลาด บนหน้าต่างของเบราว์เซอร์ไม่มีชื่อของเกมเหลือ เรียกฟังก์ชันของเกมจากคอนโซลไม่ได้
// และระหว่างเล่นไม่มีโค้ดส่วนไหนพยายามอ่านหรือเขียนชื่อของเกมผ่านหน้าต่างจริง (กับดักบนทุกชื่อ)
// ใช้: node tools/tests-r209/r237/t_priv237.js [ไฟล์เกม]   ผู้เล่น 1 คน ราว 3 นาที ต้องผ่านครบ 15 ข้อ
'use strict';
process.env.IPO_PRIV = '1';
const path = require('path');
const TD = path.join(__dirname, '..'), GAME = path.join(__dirname, '../../../index.html');
const { Harness } = require(path.join(TD, 'ffb/harness'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0; const T = (n, ok, d) => { if (ok) pass++; else fail++; console.log((ok ? 'ผ่าน ' : 'ไม่ผ่าน ') + n + (ok ? '' : ' :: ' + JSON.stringify(d).slice(0, 700))) };
const HARN = /^__(T|SAYS|SPK|FFB.*|ffb.*|pw.*|playwright.*)$/;   // ชื่อของเครื่องมือทดสอบเอง
const SKIPTRAP = ['__GAME_OK', '__SAVEFN', '__WD', '__XF', '__AUDIO', '__SHIP', '__PTY', '__R5FXH', '__R5DGH', '__MPFIX', '__R5FIX', '__HALT', '__KEY', '__ACC', '__NAME', '__RENAME', '__PCON', '__BOX', '__R14', '__R15', '__R15C', '__PETAPI', '__ARENA7']; // ชื่อที่ตัวตรวจของเกมตั้งใจส่องบนหน้าต่างจริง
const SETUP = "(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null}}catch(e){}try{document.getElementById('app').focus()}catch(e){}return 1})()";
const realNames = pg => pg.evaluate(() => Object.getOwnPropertyNames(window).filter(k => /^__/.test(k)));
(async () => {
  const H = new Harness({ file: process.argv[2] || GAME }); await H.start();
  const A = await H.client('ผู้ตรวจช่องส่วนตัว', 'v237@test.x'); await sleep(2500); await A.ev(SETUP);
  // รอบ 239: ข้อ จ วางชื่อปลอม __SAVEFN __XF บนหน้าต่างเอง ถ้าตัวตรวจเบื้องหลังของเกม (ทุก 4 วินาที) วิ่งก่อนตัวซ่อม (ทุก 3 วินาที) เกมจะฟ้องของปลอมนั้นในคอนโซล ซึ่งเป็นการทำงานที่ถูก
  // เดิมข้อ ช1 นับข้อความนั้นเป็นข้อผิดพลาด จึงผ่านบ้างตกบ้างตามจังหวะ (ตกในด่านรอบ 239) จดตำแหน่งก่อนวางของปลอม แล้วไม่นับเฉพาะข้อความฟ้องของปลอมสองชื่อนั้นที่เกิดหลังจุดนั้น
  let injAt = -1; const FAKE = /^console: BG ช่องส่วนตัว: พบชื่อของเกมบนหน้าต่างของเบราว์เซอร์ (__SAVEFN __XF|__SAVEFN|__XF)$/;
  const errs = () => A.errors.filter((e, i) => !/404|Failed to load/.test(e) && !/อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/.test(e) && !(injAt >= 0 && i >= injAt && FAKE.test(e)));/* รอบ 263 (B263-03): คำเตือนเวลาคิดของอสูรเดินเตร่ขึ้นกับความเร็วเครื่องทดสอบ (เครื่อง 2 แกนฟ้องเท็จ 2 ครั้งในวันเดียว) ใช้กติกาเดียวกับ ROAM ของ r218/lib218.js ข้อผิดพลาดอื่นยังจับครบ */
  // ก เกมเริ่มได้ในแบบช่องส่วนตัว
  T('ก1 เกมเริ่มได้และเล่นได้', (await A.ev('mode')) === 'play' && (await A.ev('typeof S.step')) === 'number', await A.ev('mode'));
  const n = await A.ev('Object.keys(PV9).length');
  T('ก2 กล่องส่วนตัวมีชื่อของเกมมากกว่า 400 ชื่อ และไม่ใช่หน้าต่าง', n > 400 && (await A.ev('PV9!==window')) === true, n);
  T('ก3 ตัวตรวจของรอบ 237 ทำงานอยู่ (ช่องส่วนตัวเปิดใช้จริง)', (await A.ev('window.__R237.on()')) === true, null);
  // ข บนหน้าต่างไม่มีชื่อของเกม
  let names = (await realNames(A.page)).filter(k => !HARN.test(k));
  T('ข1 บนหน้าต่างของเบราว์เซอร์ไม่มีชื่อของเกมเหลือ', names.length === 0, names.slice(0, 30));
  const con = await A.page.evaluate(() => { const o = {}; ['__SAVEFN', '__WD', '__XF', '__PCON', '__AUDIO', '__SHIP', '__BOX', '__RENAME', '__HALT', '__R5FXH', '__GAME_OK', '__KEY', '__ACC', '__gmv', '__NL77', '__R189', '__PTY', '__SWCTL', '__GROOM'].forEach(k => { o[k] = typeof window[k] }); let thr = 0; try { window.__SAVEFN() } catch (e) { thr++ } try { window.__XF.give() } catch (e) { thr++ } try { window.__BOX('ch4') } catch (e) { thr++ } o.thr = thr; o.pv = typeof PV9 === 'undefined' ? 'no' : 'yes'; o.S = typeof S === 'undefined' ? 'no' : 'yes'; return o });
  T('ข2 พิมพ์เรียกฟังก์ชันของเกมจากคอนโซลไม่ได้ และมองไม่เห็นกล่องส่วนตัว', Object.keys(con).filter(k => /^__/.test(k)).every(k => con[k] === 'undefined') && con.thr === 3 && con.pv === 'no' && con.S === 'no', con);
  // ค กับดัก: วางตัวดักบนทุกชื่อของเกมที่หน้าต่างจริง แล้วเล่น ถ้ามีโค้ดส่วนไหนยังอ่านหรือเขียนผ่านหน้าต่างจริง จะถูกจดไว้
  const keys = await A.ev('Object.keys(PV9)');
  await A.page.evaluate(([keys, skip]) => { window._trap237 = []; keys.forEach(k => { if (skip.includes(k)) return; try { Object.defineProperty(window, k, { configurable: true, enumerable: false, get() { window._trap237.push('อ่าน ' + k + ' ' + String(new Error().stack).split('\n').slice(2, 4).join(' | ').slice(0, 200)); return undefined }, set(v) { window._trap237.push('เขียน ' + k) } }) } catch (e) { } }) }, [keys, SKIPTRAP]);
  const e0 = errs().length;
  const KS = ['ArrowUp', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown', 'KeyI', 'ArrowDown', 'Escape', 'KeyL', 'Escape', 'KeyS', 'ArrowDown', 'Escape', 'KeyC', 'Escape', 'KeyH', 'Space', 'KeyM', 'ArrowDown', 'Escape', 'Tab', 'KeyF', 'KeyZ', 'KeyZ', 'KeyQ', 'Escape', 'KeyP', 'F1', 'Escape', 'F4', 'Escape', 'F5', 'Escape', 'F6', 'Escape', 'KeyT', 'Escape', 'KeyB', 'Escape', 'KeyK', 'Escape', 'KeyJ', 'Escape', 'KeyU', 'Escape', 'KeyO', 'Escape', 'KeyG', 'Escape', 'KeyR', 'KeyV', 'Escape', 'KeyN', 'Escape', 'Digit1', 'Digit2', 'Digit3', 'Enter', 'Escape', 'Backspace', 'Escape', 'PageUp', 'PageDown', 'Home', 'End', 'Escape'];
  for (let r = 0; r < 3; r++) for (const k of KS) { try { await A.page.keyboard.press(k) } catch (e) { } await sleep(70) }
  // พิมพ์แชทโลกหนึ่งข้อความ เซฟ แล้วรอตัวตรวจเบื้องหลังสองรอบ
  await A.ev("(()=>{try{mode='play';mn=null;if(typeof endAsk==='function'&&$('in')&&!$('in').hidden)endAsk()}catch(e){}try{save()}catch(e){return String(e)}return 1})()");
  await sleep(9500);
  const trap = await A.page.evaluate(() => window._trap237);
  T('ค1 ระหว่างเล่น ไม่มีโค้ดส่วนไหนอ่านหรือเขียนชื่อของเกมผ่านหน้าต่างจริง', trap.length === 0, [trap.length, [...new Set(trap)].slice(0, 12)]);
  T('ค2 ระหว่างเล่นไม่มีข้อผิดพลาดในคอนโซล', errs().length === e0, errs().slice(e0, e0 + 6));
  await A.page.evaluate(keys => { keys.forEach(k => { try { delete window[k] } catch (e) { } }) }, keys);
  // ง ตัวตรวจเบื้องหลังของเกมทุกตัวเงียบ และตัวตรวจตอนเริ่มไม่ฟ้องเรื่องช่องส่วนตัว
  const ROAM237 = /^อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/;/* รอบ 268 (B268-12 เรื่องเดียวกับ B263-03): คำเตือนความเร็วเครื่องทดสอบ ไม่ใช้ตัดสินข้อ ง1 ง2 กติกาเดียวกับ ROAM ของ r218/lib218.js */
  const chk0 = await A.ev("(()=>{const o=[];CHK.forEach((f,i)=>{try{(f()||[]).forEach(m=>o.push(String(m)))}catch(e){o.push('ตัวตรวจ '+i+' พัง '+e.message)}});return o})()");
  const chk = Array.isArray(chk0) ? chk0.filter(t => !ROAM237.test(String(t))) : chk0;
  T('ง1 ตัวตรวจเบื้องหลังทุกตัวไม่ฟ้อง', Array.isArray(chk) && chk.length === 0, chk && chk.slice ? chk.slice(0, 8) : chk);
  const dg0 = await A.ev("(()=>{const is=[];(window.__R5DGH||[]).forEach((f,i)=>{try{f(is)}catch(e){is.push('ตัวตรวจตอนเริ่ม '+i+' พัง '+e.message)}});return is})()");
  const dg = Array.isArray(dg0) ? dg0.filter(t => !ROAM237.test(String(t))) : dg0;
  T('ง2 ตัวตรวจตอนเริ่มทุกตัวไม่ฟ้อง', Array.isArray(dg) && dg.length === 0, dg && dg.slice ? dg.slice(0, 8) : dg);
  // จ ตัวซ่อม: มีคนวางชื่อของเกมบนหน้าต่างเองจากคอนโซล ตัวตรวจต้องจับได้ ตัวซ่อมต้องลบ และเกมต้องไม่ใช้ของปลอมนั้น
  injAt = A.errors.length;
  // รอบ 244: วางของปลอมบนหน้าต่างจริงแล้วถามตัวตรวจในคำสั่งเดียวกัน (เดิมแยกสองคำสั่ง ตัวซ่อมทุก 3 วินาทีของเกมลบของปลอมไปก่อนตัวตรวจถูกถาม ข้อ จ1 จึงตกตามจังหวะ ตกในด่านรอบ 244 สองครั้ง รันแยกผ่าน) เกณฑ์เท่าเดิม: ตัวตรวจต้องจับได้ทั้งสองชื่อ
  // window['ชื่อ'] แบบวงเล็บเหลี่ยมไม่ถูกตัวแปลงของชุดทดสอบย้ายเข้ากล่องส่วนตัว จึงเป็นหน้าต่างจริงเหมือนคนพิมพ์ในคอนโซล
  const lk = await A.ev("(()=>{window['__SAVEFN']=()=>{window._fake237=1};window['__XF']={give(){window._fake237=2}};return window.__R237.leak()})()");
  T('จ1 ตัวตรวจจับชื่อที่ถูกวางบนหน้าต่างได้', Array.isArray(lk) && lk.includes('__SAVEFN') && lk.includes('__XF'), lk);
  await A.ev("(()=>{try{save()}catch(e){}return 1})()"); await sleep(9000);
  const aft = await A.page.evaluate(() => [typeof window.__SAVEFN, typeof window.__XF, window._fake237 || 0]);
  T('จ2 ตัวซ่อมลบของปลอมออกเองภายใน 9 วินาที และเกมไม่เคยเรียกของปลอม', aft[0] === 'undefined' && aft[1] === 'undefined' && aft[2] === 0, aft);
  // ฉ เซฟลงเครื่องได้ และเปิดหน้าใหม่แล้วเข้าเกมต่อได้
  const sv = await A.ev("(()=>{try{save();const v=localStorage.getItem(window.__KEY);return v?v.length:0}catch(e){return String(e)}})()");
  T('ฉ1 เซฟลงเครื่องได้ตามปกติ', typeof sv === 'number' && sv > 200, sv);
  const st0 = await A.ev('[S.step,S.x,S.y,S.pname]');
  let okR = true, why = ''; try { await A.reload(); await sleep(2000); await A.ev(SETUP) } catch (e) { okR = false; why = String(e.message).slice(0, 200) }
  const st1 = okR ? await A.ev('[S.step,S.x,S.y,S.pname]') : null;
  T('ฉ2 เปิดหน้าใหม่แล้วเข้าเกมต่อได้ ตัวละครเดิม', okR && st1 && st1[0] === st0[0] && st1[3] === st0[3], [why, st0, st1]);
  names = (await realNames(A.page)).filter(k => !HARN.test(k));
  T('ฉ3 หลังเปิดหน้าใหม่ บนหน้าต่างก็ยังไม่มีชื่อของเกม', names.length === 0, names.slice(0, 30));
  T('ช1 ตลอดการทดสอบไม่มีข้อผิดพลาดในคอนโซล', errs().length === 0, errs().slice(0, 6));
  await H.browser.close();
  console.log('สรุป: ผ่าน ' + pass + ' ข้อ ไม่ผ่าน ' + fail + ' ข้อ');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('ชุดทดสอบพัง', e); process.exit(2) });
