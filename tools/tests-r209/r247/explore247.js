// รอบ 247 ต่อ (ผู้บงการสั่ง 19 ธ.ค. 2569 22:15 "ต้องให้ผู้ทดสอบทำทุกอย่างทุกอย่างที่มี ... เป็นหมื่นอย่าง"): ตัวไล่ทุกอย่างในเกมแบบผู้เล่นจริง ใช้โดย audit247.js เท่านั้น ไม่ใช่ส่วนของตัวเกม
// อ่านรายการทุกอย่างจากข้อมูลของเกมเองตอนเปิดเกม (ปุ่ม KEYS ปุ่มโทรศัพท์ MAIN MOBG เขต Z จุดในแผนที่ W ผู้คน ไอเทม I วิชา SK อสูร MD สูตรสร้างของ RECIPES)
// แล้วไล่ทำทีละอย่าง เมนูไหนเปิดเมนูย่อยก็ลงลึกต่อทุกชั้น เมนูปิดไปก็ย้อนเส้นทางจากต้นใหม่ ช่องพิมพ์พิมพ์คำทดสอบ คำยืนยันกดยืนยัน ยกเว้นเรื่องอันตราย (ออกจากระบบ ลบตัวละคร เติมเงินจริง รหัสผ่าน)
// ทุกการกระทำจดสิ่งที่เกมพูด เสียงที่ดังจริง ข้อผิดพลาดในคอนโซลที่เกิดตามหลังทันที แล้วจดความครบลง SUM.cov ให้รายงานบอกว่าเกมมีกี่อย่าง ทดสอบแล้วกี่อย่าง อะไรยังไม่ได้ทดสอบ
// งานแบ่งตามกลุ่ม: ของลำดับที่ i เป็นของกลุ่ม (i % GROUPS) + 1 ทุกกลุ่มรวมกันครบทั้งเกม ไม่ทำซ้ำกัน
'use strict';
const L218 = require('../r218/lib218');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const DANGER = /ออกจากระบบ|ลบตัวละคร|ลบบัญชี|ปิดบัญชี|เติมเงิน|เติมหยก|ชำระเงิน|ชำระ|ออกจากเกม|เปลี่ยนรหัส|รีเซ็ตรหัส|ตั้งรหัสผ่าน|ล้างเซฟ|ลบเซฟ|เริ่มเกมใหม่|รหัสผู้พัฒนา/;
const NEG = /ไม่มี|ไม่ได้|ไม่พบ|ยังไม่|ไม่สามารถ|ใช้ไม่ได้|ไม่อยู่|ไกลเกิน|ต้องอยู่|ต้องไป|ต้องมี|ไม่ใช่|ไม่ว่าง|ห่างเกิน|ไม่เห็น|ไม่พอ|เต็มแล้ว/;
// เมนูที่ไม่ลงลึกเมื่อเด้งกลับมาจากการกระทำอื่น: กระเป๋าหน้าแรก (ไอเทมมีตัวไล่ของตัวเอง) และเมนูแผนที่ M (จุดในแผนที่มีตัวไล่ของตัวเอง)
const NOSUB = /^(กระเป๋า ของทั้งหมด|กระเป๋า$|แผนที่และจุดเชื่อมโยง)/;
const NOISE = /404|อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/;
// ปุ่มที่ไม่กดในการไล่ลึก: เดิน หันตัว (มีตัวเดินทดสอบแยก) ออกจากระบบ เติมเงินจริง แผงผู้พัฒนา บัญชีและรหัสผ่าน เปิดปิดเสียงพูดและปรับระดับเสียง (กดแล้วค้างค่าไว้ ทำให้การทดสอบที่ตามมาผิด)
const SKIPACT = new Set(['fwd', 'back', 'left', 'right', 'tl', 'tr', 'snap', 'esc', 'logout', 'prem126', 'adm144', 'gm', 'acct193', 'svclear', 'tts', 'ambT', 'musUp', 'musDn', 'sfxUp', 'sfxDn', 'spd', 'del']);
const RANK = { err: 7, bad: 6, silent: 5, neg: 4, gone: 3, ok: 2, dup: 1, skip: 0 };
const norm = s => String(s == null ? '' : s).replace(/[0-9๐-๙][0-9๐-๙,.:/%]*/g, '#').replace(/\s+/g, ' ').trim();
const findIdx = (items, t) => { if (!Array.isArray(items)) return -1; let k = items.findIndex(x => x === t); if (k < 0) { const n = norm(t); k = items.findIndex(x => norm(x) === n) } return k };
const sigOf = st => norm(st.t) + '|' + st.items.slice(0, 4).map(norm).join('|');
const RTAB = { '/': 'Slash', '\\': 'Backslash', '.': 'Period', ',': 'Comma', '[': 'BracketLeft', ']': 'BracketRight', "'": 'Quote', ';': 'Semicolon', '`': 'Backquote', '-': 'Minus', '=': 'Equal', ' ': 'Space', Semicolon: 'Semicolon', Backquote: 'Backquote', Quote: 'Quote', Minus: 'Minus', Equal: 'Equal' };
const pk = k => { const sh = k.startsWith('S+'), b = sh ? k.slice(2) : k; const c = /^[a-z]$/.test(b) ? 'Key' + b.toUpperCase() : /^\d$/.test(b) ? 'Digit' + b : RTAB[b] || b; return (sh ? 'Shift+' : '') + c };
const mine = (i, o) => (i % o.G) === (o.g - 1);
const cap = (a, x, n) => { if (a.length < (n || 4000)) a.push(x) };

function mkX(A, E) {
  const SUM = E.SUM, X = { seen: new Set(), n: 0, E, bg: new Set() }; SUM.cov = SUM.cov || {}; SUM.prob = SUM.prob || {}; SUM.nAct = SUM.nAct || 0;
  const P = (k, x) => cap(SUM.prob[k] = SUM.prob[k] || [], Object.assign({ b: E.tag }, x), 1500);
  const lim = () => Math.min(E.deadline(), X.until || Infinity), left = () => lim() - Date.now();
  X.left = left;
  // งบเวลาของแต่ละช่วงงาน (นาที) ช่วงไหนเสร็จเร็ว เวลาที่เหลือไปให้ช่วงถัดไปเอง
  X.phase = async (maxMin, f) => { const u0 = X.until; X.until = Math.min(u0 || Infinity, Date.now() + maxMin * 60000); try { return await f() } catch (e) { P('thrown', { cat: 'phase', what: 'ช่วงงานสะดุด', e: String(e && e.message || e).slice(0, 200) }) } finally { X.until = u0 } };
  // ---------- กลับสู่โหมดเล่นปกติ (ปิดเมนู ช่องพิมพ์ คำยืนยัน หน้าเลือกช่องวิชา) ----------
  const reset = async () => {
    for (let i = 0; i < 5; i++) { const m = await A.st(); if (!m || m.__err) { await X.alive(); continue } if (m.mode === 'play') break;
      if (m.mode === 'input') await A.ev("(()=>{try{endAsk()}catch(e){}mode='play';mn=null;return 1})()"); else if (m.mode === 'confirm' || m.mode === 'slot') { await A.page.keyboard.press('Escape').catch(() => {}); await sleep(120) } else await A.ev("(mode='play',mn=null,1)"); await sleep(60) }
    await A.ev("(()=>{try{if(typeof mobSel!=='undefined')mobSel=null}catch(e){}try{const a=document.activeElement;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&a.blur)a.blur();document.getElementById('app').focus()}catch(e){}return 1})()").catch(() => {});
  };
  X.reset = reset;
  // หน้าเกมยังอยู่ไหม ถ้าโหลดใหม่ (เช่นปุ่มบางปุ่มทำให้หน้าเว็บโหลดซ้ำ) เข้าเกมใหม่แล้วติดตัวฟังกลับ จดเป็นปัญหา
  X.alive = async why => { let ok = false; try { ok = await A.page.evaluate(() => !!(window.__T && window.__T.ev('typeof S==="object"&&!!S'))) } catch (e) {} if (ok) return true;
    P('reload', { why: String(why || '').slice(0, 120) }); try { await E.relogin() } catch (e) { P('reloadFail', { e: String(e && e.message || e).slice(0, 120) }) } return false };
  // ---------- ทำหนึ่งอย่างแล้วฟัง: ข้อความที่พูด เสียงที่ดังจริง (ไม่นับเสียงวน) เวลาตอบครั้งแรก ข้อผิดพลาดในคอนโซลที่ตามมาทันที ----------
  const see = async (f, ms, capH) => {
    const e0 = A.errors.length; const t0 = await A.ev('Date.now()'); await A.ev('(window.__HEARD&&(window.__HEARD.length=0),1)'); const tp = Date.now(); let thrown = null;
    try { await f() } catch (e) { thrown = String(e && e.message || e).slice(0, 160) }
    const end = Date.now() + (ms || 900); let hit = false; await sleep(170);
    for (;;) { const g = await A.ev(`(()=>{const s=window.__SAYS.filter(x=>x[0]>=${t0}).length+(window.__SPK||[]).filter(x=>x[0]>=${t0}&&x[1]==='A').length;return {n:s,h:(window.__HEARD||[]).filter(h=>!h[2]).map(h=>h[1])}})()`); hit = !!(g && (g.n || (Array.isArray(g.h) && g.h.some(h => !X.bg.has(h))))); if (hit || Date.now() >= end) break; await sleep(100) }
    if (hit) await sleep(170);
    const S1 = await A.ev(`window.__SAYS.filter(x=>x[0]>=${t0}).concat((window.__SPK||[]).filter(x=>x[0]>=${t0}&&x[1]==='A').map(x=>[x[0],x[2]])).sort((a,b)=>a[0]-b[0])`); const hd = await A.ev('window.__HEARD?window.__HEARD.splice(0,window.__HEARD.length):[]');
    const said = [...new Set((Array.isArray(S1) ? S1 : []).map(x => String(x[1]).trim()).filter(Boolean))], first = Array.isArray(S1) && S1.length ? S1[0][0] - tp : -1;
    const errs = A.errors.length > e0 ? A.errors.splice(e0).filter(e => !NOISE.test(e)) : [];
    return { said, heard: [...new Set((Array.isArray(hd) ? hd : []).filter(h => !h[2]).map(h => h[1]))].slice(0, capH || 10), first, errs, thrown } };
  X.see = see;
  // เสียงที่ดังเองตอนยืนเฉยๆ (บรรยากาศ สัตว์ ลม) ไม่นับเป็นเสียงตอบสนองของการกระทำ
  X.learnBg = async ms => { await A.ev('(window.__HEARD&&(window.__HEARD.length=0),1)'); await sleep(ms || 2000); const hd = await A.ev('window.__HEARD?window.__HEARD.splice(0,window.__HEARD.length):[]'); (Array.isArray(hd) ? hd : []).forEach(h => X.bg.add(h[1])) };
  const judge = (r, menu) => r.errs.length ? 'err' : L218.badSay(r.said).length ? 'bad' : menu ? 'ok' : (!r.said.length && !r.heard.some(h => !X.bg.has(h))) ? 'silent' : r.said.slice(0, 2).some(t => NEG.test(t)) ? 'neg' : 'ok';
  X.judge = judge;
  // จดการกระทำหนึ่งครั้ง คืนผล ok neg silent bad err
  X.log = (cat, what, r, o) => {
    X.n++; SUM.nAct++; const code = (o && o.code) || judge(r, o && o.menu);
    const row = Object.assign({ do: what, c: code, said: r.said.slice(0, 2).map(t => t.slice(0, 140)), heard: r.heard.slice(0, 6) }, o || {}); delete row.code; if (r.said.length && !r.heard.some(h => !X.bg.has(h)) && !(o && o.menu)) row.noSnd = 1; E.rec(A, row);
    if (row.noSnd) P('noSnd', { cat, what: what.slice(0, 160) });
    if (r.errs.length) { cap(SUM.err, { b: E.tag, why: what.slice(0, 160), e: r.errs.slice(0, 3) }, 3000); P('err', { cat, what: what.slice(0, 160), e: r.errs.slice(0, 2).map(e => String(e).slice(0, 200)) }) }
    const bd = L218.badSay(r.said); if (bd.length) cap(SUM.bad, { b: E.tag, o: what.slice(0, 160), bad: bd.slice(0, 3) }, 3000);
    if (code === 'silent' && !(o && o.menu)) P('silent', { cat, what: what.slice(0, 160) });
    if (r.first > 1500) cap(SUM.slow, { b: E.tag, o: what.slice(0, 160), ms: r.first }, 3000);
    if (r.thrown) P('thrown', { cat, what: what.slice(0, 160), e: r.thrown });
    return code };
  X.cov = (cat, id, code) => { const C = SUM.cov[cat] = SUM.cov[cat] || { done: {} }; C.done = C.done || {}; const p = C.done[id]; if (p == null || (RANK[code] || 0) > (RANK[p] || 0)) C.done[id] = code };
  X.setAll = (cat, all, nMine) => { const C = SUM.cov[cat] = SUM.cov[cat] || { done: {} }; C.all = all; C.mine = nMine };
  // ---------- หลังทุกการกระทำ: หยุดเดินอัตโนมัติ ฟื้นเลือดและปราณ ยกเลิกทัณฑ์สายฟ้าที่เผลอเริ่ม กลับโลกเดิมถ้าถูกพาข้ามโลก ----------
  // เงินและค่าร่างกายไม่ให้หมดจนทดสอบต่อไม่ได้ ตะกร้าร้านสะดวกซื้อเต็มแล้วคืนของบนชั้น (ทดสอบหยิบสินค้าได้ครบทุกชิ้น)
  let gN = 0;
  const guard = async why => {
    if (++gN % 20 === 0) await A.ev("(()=>{try{if((S.gold||0)<20000)S.gold=200000;if((S.coin||0)<20000)S.coin=200000}catch(e){}try{const M=window.__MW;if(M&&M.inMw){const ST=M.sys.state.ST;if((ST.get('cash')||0)<3000)ST.set('cash',50000);ST.tx(d=>{if(!(d.hun>300))d.hun=900;if(!(d.thi>300))d.thi=900;if(!(d.ene>300))d.ene=900},true)}}catch(e){}return 1})()").catch(() => {});
    let g = await A.ev("(()=>{const o={};try{try{const sh=window.__MW&&window.__MW.sys.shop;if(sh&&sh.B&&sh.B.n>=sh.MAXB-1)sh.clear()}catch(e){}if(walk){walk=false;o.walk=1}try{if(auto){auto=false;o.auto=1}}catch(e){}if(S.med)S.med=false;if(!(S.hp>0)){o.dead=1;S.hp=mhp()}else if(S.hp<mhp()*0.5)S.hp=mhp();try{if(S.qi<mqi()*0.3)S.qi=mqi()}catch(e){}try{if(typeof TB!=='undefined'&&TB.on)o.tb=TB.ph||1}catch(e){}o.mw=!!(window.__MW&&window.__MW.inMw);const z=zoneAt(S.x,S.y);o.z=z?z.id:''}catch(e){o.e=String(e.message)}return o})()");
    if (!g || g.__err) { await X.alive(why); return null }
    if (g.dead) P('dead', { why: String(why || '').slice(0, 160), z: g.z });
    if (g.tb) { await A.page.keyboard.press('KeyB').catch(() => {}); await sleep(250); P('trib', { why: String(why || '').slice(0, 160), ph: g.tb }) }
    if (E.world != null && !!g.mw !== E.world) { P('worldJump', { why: String(why || '').slice(0, 160) }); await E.goWorld(E.world); }
    return g };
  X.guard = guard;
  // ---------- กดรายการในเมนู: คีย์บอร์ดกด Enter / ผู้เล่นโทรศัพท์แตะปุ่มของรายการนั้นบนหน้าจอแบบ TalkBack ----------
  const press = async (k, t) => {
    if (!E.touch) { await A.page.keyboard.press('Enter'); return }
    const ok = await A.page.evaluate(tx => { try { window.__T.ev('renderMob()') } catch (e) {} const bs = [...document.querySelectorAll('#mob button')]; const b = bs.find(x => (x.textContent || '').trim() === tx) || bs.find(x => (x.getAttribute('aria-label') || '').trim() === tx); if (b) { b.click(); return 1 } return 0 }, String(t).trim()).catch(() => 0);
    if (!ok) { P('mobMiss', { t: String(t).slice(0, 80) }); await A.page.keyboard.press('Enter'); return }
    await sleep(120); if (await A.ev("typeof mobSel!=='undefined'&&mobSel!=null") === true) await A.page.evaluate(() => { const b = [...document.querySelectorAll('#mob button')].find(x => /^(ใช้หรือกิน|กด Enter ที่บรรทัดนี้)/.test((x.textContent || '').trim())); if (b) b.click() }).catch(() => {});
  };
  // ---------- ช่องพิเศษหลังกด: คำยืนยัน ช่องพิมพ์ หน้าเลือกช่องวิชา ----------
  const special = async st => {
    if (!st) return null;
    if (st.mode === 'confirm') { const ct = String(await A.ev("String(typeof confT!=='undefined'?confT:'')") || '');
      if (DANGER.test(ct)) { await A.page.keyboard.press('Escape'); await sleep(150); return { kind: 'ยกเลิกคำยืนยันเรื่องอันตราย ' + ct.slice(0, 60) } }
      return { kind: 'กดยืนยัน ' + ct.slice(0, 60), r: await see(() => A.page.keyboard.press('Enter'), 800) } }
    if (st.mode === 'input') { const inf = await A.ev("(()=>{const i=$('in');return {pw:!!(i&&i.type==='password'),num:!!(i&&i.inputMode==='numeric'),p:String(i&&i.getAttribute('aria-label')||'').slice(0,80)}})()");
      if (!inf || inf.__err || inf.pw) { await A.ev("(()=>{try{endAsk()}catch(e){}mode='play';mn=null;return 1})()"); return { kind: 'ข้ามช่องรหัสผ่าน' } }
      const v = inf.num ? '1' : 'ทดสอบ'; return { kind: 'พิมพ์ ' + v + ' ในช่อง ' + inf.p, r: await see(async () => { await A.page.fill('#in', v); await A.page.keyboard.press('Enter') }, 900) } }
    if (st.mode === 'slot') return { kind: 'ติดตั้งวิชาที่ปุ่ม 4', r: await see(() => A.page.keyboard.press('Digit4'), 500) };
    return null };
  const mergeR = (a, b) => b ? { said: a.said.concat(b.said), heard: a.heard.concat(b.heard), first: a.first >= 0 ? a.first : b.first, errs: a.errs.concat(b.errs), thrown: a.thrown || b.thrown } : a;
  // ---------- ตัวไล่เมนูลึกทุกชั้น ----------
  // entry: ทำให้เมนูต้นทางเปิด (กดปุ่ม แตะปุ่ม เดินไปจุดแล้วกด Enter ฯลฯ) ทุกครั้งที่ต้องย้อนเส้นทาง
  X.dfs = async (name, entry, o) => {
    o = o || {}; const maxD = o.maxD == null ? 5 : o.maxD, capN = o.cap || 400, wI = o.w || 900, until = Math.min(lim(), Date.now() + (o.ms || 25 * 60000)), seen = o.fresh ? new Set() : X.seen; let acts = 0;
    const open = async path => { await reset(); let r0 = null; try { r0 = await see(entry, o.w0 || 1200) } catch (e) { return { st: null, r0 } } let st = await A.st();
      for (const p of path) { if (!st || st.mode !== 'menu' || !st.items) return { st: null, r0 }; const k = findIdx(st.items, p); if (k < 0) return { st: null, r0 }; await A.ev(`(mn.i=${k},1)`); await press(k, p); await sleep(o.wp || 280); st = await A.st() }
      return { st: st && st.mode === 'menu' && Array.isArray(st.items) && st.items.length ? st : null, r0, raw: st } };
    const visit = async (path, st, depth) => {
      const sig = sigOf(st); if (seen.has(sig)) return; seen.add(sig);
      const from = (o.label || name) + (path.length ? ' > ' + path.map(p => String(p).slice(0, 40)).join(' > ') : '');
      cap(SUM.menus, { from: from.slice(0, 200), t: String(st.t || '').slice(0, 60), n: st.items.length, dup: st.items.length - new Set(st.items).size, long: st.items.filter(s => String(s || '').length > 70).length }, 6000); X.cov('menu', sig, 'ok');
      const items = st.items.slice(0), lim = Math.min(items.length, capN); if (items.length > capN) P('cap', { from: from.slice(0, 160), n: items.length, cap: capN });
      for (let k = 0; k < lim; k++) {
        if (Date.now() > until || left() < 45000) { P('trunc', { from: from.slice(0, 160), done: k, n: items.length }); return }
        const t = String(items[k] == null ? '' : items[k]), id = sig + '#' + norm(t);
        if (!t.trim()) { P('emptyItem', { from: from.slice(0, 160), k }); continue }
        if (DANGER.test(t) || (o.skip && o.skip.test(t)) || (o.keep && !o.keep(t, k, path.length))) { X.cov('mitem', id, 'skip'); continue }
        let cur = await A.st(), kk = cur && cur.mode === 'menu' && cur.items && norm(cur.t) === norm(st.t) ? findIdx(cur.items, t) : -1;
        if (kk < 0) { const op = await open(path); cur = op.st; if (!cur) { P('replay', { from: from.slice(0, 160), at: t.slice(0, 60) }); return } kk = norm(cur.t) === norm(st.t) ? findIdx(cur.items, t) : -1; if (kk < 0) { X.cov('mitem', id, 'gone'); continue } }
        if (o.before) await o.before();
        await A.ev(`(mn.i=${kk},1)`); const r = await see(() => press(kk, t), wI); acts++;
        let after = await A.st(); const ex = await special(after); if (ex) after = await A.st();
        const subm = !!(after && after.mode === 'menu' && Array.isArray(after.items) && after.items.length && sigOf(after) !== sig && !(norm(after.t) === norm(st.t) && after.items.length === st.items.length));
        const what = ((o.label || name) + ' > ' + path.concat([t]).map(p => String(p).slice(0, 50)).join(' > ')).slice(0, 240);
        const code = X.log(o.cat || 'menu', what, ex && ex.r ? mergeR(r, ex.r) : r, { menu: subm ? String(after.t || '').slice(0, 60) : undefined, ex: ex ? ex.kind : undefined });
        X.cov('mitem', id, subm && code === 'silent' ? 'ok' : code);
        if (subm && depth + 1 < maxD && !NOSUB.test(String(after.t || ''))) await visit(path.concat([t]), after, depth + 1);
        if (o.after) await o.after(); await guard(what);
        if (acts % 50 === 0 && E.health) await E.health(A, 'ไล่เมนู ' + name);
      } };
    const op = await open([]); if (op.r0) X.log(o.cat || 'entry', (o.label || name).slice(0, 200), op.r0, { menu: op.st ? String(op.st.t || '').slice(0, 60) : undefined });
    const ex = !op.st && op.raw ? await special(op.raw) : null; if (ex) { const st2 = await A.st(); if (st2 && st2.mode === 'menu' && st2.items && st2.items.length) { await visit([], st2, 0) } }
    if (op.st) await visit([], op.st, 0);
    await reset(); await guard(name); return { acts, menu: !!op.st, r0: op.r0 } };
  // ---------- ย้ายไปยืนข้างจุด (ช่องว่างที่ใกล้ที่สุดในเขตเดียวกัน) แล้วหันหน้าเข้าหา ----------
  X.near = (x, y, zid) => A.ev(`(()=>{try{const Z9=${JSON.stringify(zid)};const ok=(cx,cy)=>{const z=zoneAt(cx,cy);if(!z||z.id!==Z9)return false;try{if(window.__MW&&window.__MW.inMw){if(window.__MW.sys.world.blk(cx,cy,cx,cy))return false}else if(solidAt(cx,cy))return false}catch(e){}return true};const C=[[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1],[0,2],[2,0],[-2,0],[0,-2],[0,0]];let p=null;for(const d of C){if(ok(${x}+d[0],${y}+d[1])){p=[${x}+d[0],${y}+d[1]];break}}if(!p)p=[${x},${y}];walk=false;goal=null;posAllow();S.x=p[0];S.y=p[1];posNote();mode='play';mn=null;const dx=Math.sign(${x}-p[0]),dy=Math.sign(${y}-p[1]);if(dx||dy){const f=DX.findIndex((v,i)=>v===dx&&DY[i]===dy);if(f>=0)S.f=f}try{if(window.__MW&&window.__MW.inMw)window.__MW.tick()}catch(e){}const z=zoneAt(S.x,S.y);return {x:S.x,y:S.y,z:z?z.id:''}}catch(e){return {e:String(e.message)}}})()`);
  // ระดับพลังให้พอเข้าเขต (เขตที่ต้องมีขั้นพลังขั้นต่ำ)
  X.lvFor = zmin => A.ev(`(()=>{try{if(${+zmin || 0}>S.step){S.step=Math.min(R.length-1,${+zmin || 0});S.hp=mhp();try{S.qi=mqi()}catch(e){}}}catch(e){}return S.step})()`);
  // ---------- รายการทุกอย่างของเกม (เหมือนกันทุกกลุ่ม ลำดับคงที่) ----------
  X.universe = () => A.ev(`(()=>{const c=s=>String(s==null?'':s).replace(/\\s+/g,' ').slice(0,70);const seen={};
    const pts=W.map((w,i)=>{let id=w.z+'|'+c(w.n);if(seen[id]){seen[id]++;id+='#'+seen[id]}else seen[id]=1;const z=Z.find(q=>q.id===w.z)||{};return [id,c(w.n),w.z,w.npc?1:0,w.lm?1:0,z.mw?1:0,z.min||0,i]});
    return {pts,
      zs:Z.map(z=>[z.id,c(z.n),z.mw?1:0,z.inn?1:0,z.min||0,(z.mons||[]).length,z.r]),
      items:Object.keys(I).map(k=>[k,c(I[k].n),String(I[k].u||'')]),
      sk:Object.keys(SK).map(k=>[k,c(SK[k].n),SK[k].passive?1:0]),
      md:Object.keys(MD).map(k=>[k,c(MD[k].n),MD[k].lv||0]),
      rec:Object.keys(RECIPES).map(k=>[k,(RECIPES[k]||[]).length]),
      rn:Object.keys(RECIPES).flatMap(k=>(RECIPES[k]||[]).map((r,i)=>[k+'#'+i,c(r&&I[r.o]?I[r.o].n:(r&&r.o))+' ('+k+')'])),
      keys:Object.keys(KEYS).map(k=>[k,KEYS[k]]),
      mobg:MOBG.map(g=>[g[0],c(g[1]),(typeof mobItems==='function'?mobItems(g[0]):[]).map(x=>[c(x[0]),x[1]])])}})()`);
  // ---------- 1. ทุกปุ่มที่เปิดเมนู ไล่เมนูลึกทุกชั้น ----------
  X.keysDeep = async (keys, w, sh) => { let n = 0; await reset(); await X.learnBg(3000);
    for (let i = 0; i < keys.length; i++) { const [k, act] = keys[i]; if (!mine(i, sh) || SKIPACT.has(act) || ['inv', 'map', 'enter', 'auto', 'fly', 'climbUp', 'climbDn', 'go'].includes(act)) continue; if (left() < 120000) break;
      const r = await X.dfs(w + ' ปุ่ม ' + k + ' (' + act + ')', () => A.page.keyboard.press(pk(k)), { cat: 'key', maxD: 5 }); X.cov('keyDeep', w + '|' + k, r.r0 ? judge(r.r0, r.menu) : 'err'); n += r.acts } return n };
  // ---------- 2. ทุกจุดในแผนที่ (ร้าน ผู้คน ประตู ป้าย ของให้เก็บ) ไปยืนข้างจุด กด Enter แตะปุ่มตามสถานการณ์ทุกปุ่ม เมนูไหนเปิดก็ไล่ลึก ----------
  X.points = async (pts, w) => { let n = 0, lastZ = '';
    for (const p of pts) { if (left() < 120000) break; const [id, nm, zid, isNpc, isLm, , zmin, wi] = p; await X.lvFor(zmin);
      const goPt = async () => { const cur = await A.ev(`(()=>{const c=s=>String(s==null?'':s).replace(/\\s+/g,' ').slice(0,70),Z9=${JSON.stringify(zid)},N9=${JSON.stringify(nm)};let w=W[${wi}];if(!w||w.z!==Z9||c(w.n)!==N9)w=W.find(q=>q&&q.z===Z9&&c(q.n)===N9);return w?[w.x,w.y,w.z]:null})()`); if (!cur || cur.__err) return null; return X.near(cur[0], cur[1], cur[2]) };
      const at = await goPt(); if (!at || at.e || at.z !== zid) { X.cov('point', id, 'gone'); P('ptFail', { id, at }); continue }
      if (zid !== lastZ) { lastZ = zid; await X.learnBg(1500); const r = await see(() => A.page.keyboard.press('Tab'), 500); X.log('zone', w + ' เขต ' + zid + ' กด Tab ฟังสิ่งรอบตัว', r) }
      let worst = 'ok'; const upd = c => { if ((RANK[c] || 0) > (RANK[worst] || 0)) worst = c };
      const r1 = await X.dfs(w + ' จุด ' + nm + ' กด Enter', async () => { await goPt(); await A.page.keyboard.press('Enter') }, { cat: 'point', maxD: 4, ms: 8 * 60000 }); n += r1.acts + 1;
      if (r1.r0) upd(r1.menu ? 'ok' : judge(r1.r0));
      if (!isLm) { await goPt(); const L = await A.ev('mobCtxList().map(x=>x[0])'); if (Array.isArray(L)) for (const b of L.slice(0, 8)) { if (DANGER.test(b) || /เดิน|หัน|ก้าว|ถอย/.test(b)) continue;
          const r2 = await X.dfs(w + ' จุด ' + nm + ' ปุ่ม ' + b, async () => { await goPt(); await A.ev(`(()=>{const L=mobCtxList();const x=L.find(q=>q[0]===${JSON.stringify(b)});if(x&&typeof x[1]==='function')x[1]();return 1})()`) }, { cat: 'ctx', maxD: 4, ms: 6 * 60000 }); n += r2.acts + 1; if (r2.r0) upd(r2.menu ? 'ok' : judge(r2.r0)) } }
      X.cov('point', id, (r1.r0 && judge(r1.r0) === 'silent' && isLm) ? 'ok' : worst); if (isNpc) X.cov('npc', id, worst) }
    return n };
  // ---------- 3. ไอเทมทุกชิ้น ทุกคำสั่งของชิ้นนั้น (ใช้ สวม ถอด อ่าน ขาย ทิ้ง ย่อย ฯลฯ) ผ่านกระเป๋าปุ่ม i แบบผู้เล่นจริง ----------
  X.items = async its => { let n = 0; await reset(); await X.learnBg(2500);
    for (const [id, nm] of its) { if (left() < 120000) break; const ID = JSON.stringify(id);
      const top = () => A.ev(`(()=>{try{const lv=typeof LV!=='undefined'&&typeof LV[${ID}]==='number'?LV[${ID}]:0;if(lv>S.step)S.step=Math.min(R.length-1,lv);const s=S.inv.find(a=>a.id===${ID});const q=s?s.q:0;if(q<3)add(${ID},3-q);S.hp=Math.max(1,Math.floor(mhp()*0.6));try{S.qi=Math.floor(mqi()*0.6)}catch(e){}return 1}catch(e){return String(e.message)}})()`);
      const ent = async () => { await top(); await A.page.keyboard.press('KeyI'); await sleep(350); const k = await A.ev(`(()=>{if(mode!=='menu'||!mn||!mn.items)return -1;return mn.items.findIndex(x=>x&&x.id===${ID})})()`); if (typeof k === 'number' && k >= 0) { await A.ev(`(mn.i=${k},1)`); await A.page.keyboard.press('Enter') } else P('itemRow', { id, nm }) };
      const r = await X.dfs('ไอเทม ' + nm, ent, { cat: 'item', maxD: 3, cap: 40, fresh: true, ms: 4 * 60000, before: top, w0: 900 }); n += r.acts + 1;
      X.cov('item', id, r.r0 ? (r.menu ? 'ok' : judge(r.r0)) : 'err');
      await A.ev(`(()=>{try{const s=S.inv.find(a=>a.id===${ID});if(s&&typeof remN==='function')remN(${ID},s.q)}catch(e){}return 1})()`) }
    return n };
  // ---------- 4. วิชาทุกวิชา: เรียนให้ครบ ติดตั้งที่ปุ่ม 4 ผ่านเมนูทักษะ (ปุ่ม s) แล้วใช้ใส่อสูรที่อยู่ใกล้ ----------
  X.skills = async sks => { let n = 0; await A.ev('(()=>{try{Object.keys(SK).forEach(k=>{if(!S.known.includes(k))S.known.push(k)})}catch(e){}return 1})()');
    for (const [k, nm] of sks) { if (left() < 120000) break; const K = JSON.stringify(k);
      const m = await A.ev(`(()=>{const z=zoneAt(S.x,S.y);let L=MS.filter(m=>!m.dead&&z&&m.z===z.id);if(!L.length)L=MS.filter(m=>!m.dead&&MD[m.k]&&MD[m.k].lv<=12);L.sort((a,b)=>Math.hypot(a.x-S.x,a.y-S.y)-Math.hypot(b.x-S.x,b.y-S.y));return L[0]?[L[0].x,L[0].y,L[0].z]:null})()`);
      if (Array.isArray(m)) await X.near(m[0], m[1], m[2]);
      await reset(); await A.page.keyboard.press('KeyS'); await sleep(300); const j = await A.ev(`(()=>{if(mode!=='menu'||!mn||!mn.items)return -1;return mn.items.findIndex(x=>x&&x.k===${K})})()`);
      if (!(typeof j === 'number' && j >= 0)) { X.cov('skill', k, 'gone'); P('skillRow', { k, nm }); await reset(); continue }
      await A.ev(`(mn.i=${j},1)`); const r1 = await see(async () => { await A.page.keyboard.press('Enter'); await sleep(200); await A.page.keyboard.press('Digit4') }, 500);
      await A.ev('(()=>{try{S.hp=mhp();S.qi=mqi()}catch(e){}return 1})()'); await A.page.keyboard.press('Tab').catch(() => {}); await sleep(200);
      const r2 = await see(() => A.page.keyboard.press('Digit4'), 1300); n += 2;
      const c1 = X.log('skill', 'ติดตั้งวิชา ' + nm + ' ที่ปุ่ม 4', r1), c2 = X.log('skill', 'ใช้วิชา ' + nm + ' (ปุ่ม 4)', r2); X.cov('skill', k, (RANK[c2] || 0) >= (RANK[c1] || 0) ? c2 : c1); await guard('วิชา ' + nm) }
    return n };
  // ---------- 5. สูตรสร้างของทุกสูตร: ใส่วัตถุดิบให้ครบ แล้วกดสร้างจริงในเมนูสร้างของของสถานีนั้น ตรวจว่าได้ของจริง ----------
  X.recipes = async recs => { let n = 0;
    for (const [np] of recs) { if (left() < 120000) break; const NP = JSON.stringify(np); const cnt = await A.ev(`(RECIPES[${NP}]||[]).length`); if (!(cnt > 0)) continue;
      for (let i = 0; i < cnt; i++) { if (left() < 120000) break;
        const info = await A.ev(`(()=>{const r=RECIPES[${NP}][${i}];if(!r||!I[r.o])return null;try{const lv=typeof LV!=='undefined'&&typeof LV[r.o]==='number'?LV[r.o]:0;S.step=Math.min(R.length-1,Math.max(S.step,lv+2))}catch(e){}Object.entries(r.m).forEach(([k,v])=>{if(I[k]){const s=S.inv.find(a=>a.id===k);const q=s?s.q:0;if(q<v)add(k,v-q)}});const s=S.inv.find(a=>a.id===r.o);return {o:r.o,n:I[r.o].n,q0:s?s.q:0,bad:Object.keys(r.m).filter(k=>!I[k])}})()`);
        if (!info || info.__err) { P('recipe', { np, i, why: 'สูตรอ้างของที่ไม่มีในเกม' }); X.cov('recipe', np + '#' + i, 'err'); continue }
        if (info.bad && info.bad.length) P('recipe', { np, i, why: 'วัตถุดิบไม่มีในเกม ' + info.bad.join(',') });
        await reset(); await A.ev(`(craftMenu(${NP},{n:${JSON.stringify('สถานี ' + np)}}),1)`); const st = await A.st(); if (!st || st.mode !== 'menu') { X.cov('recipe', np + '#' + i, 'err'); continue }
        await A.ev(`(mn.i=${i},1)`); const r = await see(() => A.page.keyboard.press('Enter'), 700); n++;
        const q1 = await A.ev(`(()=>{const s=S.inv.find(a=>a.id===${JSON.stringify(info.o)});return s?s.q:0})()`); const okMade = q1 > info.q0;
        const c = X.log('recipe', 'สร้าง ' + info.n + ' ที่สถานี ' + np, r, okMade ? {} : { code: r.errs.length ? 'err' : 'neg' }); X.cov('recipe', np + '#' + i, okMade ? c : (c === 'ok' ? 'neg' : c)); if (!okMade) P('recipeFail', { np, i, n: info.n, said: r.said.slice(0, 1) }) } await reset() }
    return n };
  // ---------- 6. ทุกเขตแผนที่: ไปยืนจุดเกิด ฟังประกาศเข้าเขต เดิน 4 ก้าว ฟังเสียงเท้า กดเรดาร์ แผนที่ Tab ปุ่มตามสถานการณ์ทุกปุ่ม ----------
  X.zones = async (zs, w, spawnOf) => { let n = 0;
    for (const z of zs) { if (left() < 120000) break; const [zid, nm, , , zmin, , r] = z; await X.lvFor(zmin); const sp = spawnOf(zid) || (Array.isArray(r) ? [Math.round((r[0] + r[2]) / 2), Math.round((r[1] + r[3]) / 2)] : null); if (!sp) continue;
      const r0 = await see(async () => { await X.near(sp[0], sp[1], zid) }, 900); const at = await A.ev('(()=>{const z=zoneAt(S.x,S.y);return z?z.id:""})()'); if (at !== zid) { X.cov('zone', zid, 'gone'); P('zoneFail', { zid, nm, at }); continue }
      await X.learnBg(1200); let worst = X.log('zone', w + ' เข้าเขต ' + nm, r0, { code: r0.errs.length ? 'err' : 'ok' }); const steps = []; let mute = 0;
      for (let i = 0; i < 4; i++) { const p0 = await A.ev('[S.x,S.y]'); const rs = await see(() => A.page.keyboard.press('ArrowUp'), 380); const p1 = await A.ev('[S.x,S.y]'); if (Array.isArray(p0) && Array.isArray(p1) && (p0[0] !== p1[0] || p0[1] !== p1[1])) { steps.push(rs.heard[0] || '-'); if (!rs.heard.length) mute++ } }
      if (steps.length && mute === steps.length) P('muteSteps', { zid, nm, n: steps.length });
      for (const k of ['a', 'm', 'Tab', 'l']) { const rk = await see(() => A.page.keyboard.press(pk(k)), 600); const st = await A.st(); const c = X.log('zone', w + ' เขต ' + nm + ' กด ' + k, rk, { menu: st && st.mode === 'menu' ? String(st.t || '').slice(0, 60) : undefined }); if (c === 'err' || c === 'bad') worst = c; await reset() }
      if (E.touch) { const L = await A.ev('mobCtxList().map(x=>x[0])'); if (Array.isArray(L)) for (let i = 0; i < L.length && i < 8; i++) { if (DANGER.test(L[i])) continue; const rc = await see(() => A.ev(`(()=>{const L=mobCtxList();const x=L[${i}];if(x&&typeof x[1]==='function')x[1]();return 1})()`), 600); X.log('ctx', w + ' เขต ' + nm + ' ปุ่มตามสถานการณ์ ' + L[i], rc); await reset(); await X.near(sp[0], sp[1], zid) } }
      n += 9; X.cov('zone', zid, worst); await guard('เขต ' + nm) }
    return n };
  // ---------- 7. อสูรทุกชนิด: ไปยืนข้างตัว เลือกเป้า สู้จริงด้วยปุ่มวิชาและออโต้ ฟังเสียงตี เสียงร้อง เสียงตาย ----------
  X.monsters = async mds => { let n = 0;
    for (const [k, nm, lv] of mds) { if (left() < 150000) break; const K = JSON.stringify(k);
      /* ไม่มีตัวเป็นอยู่: เกิดในเขตของชนิดนั้น ถ้าไม่มีเขตของตัวเอง (บอส) เกิดในทุ่งที่ไม่ใช่เขตปลอดภัยและติดป้ายเป็นอสูรชั่วคราว (tmp) แบบที่เกมใช้กับอสูรเรียกออกมา ตัวตรวจอาณาเขตจึงไม่แจ้งผิด */
      const m = await A.ev(`(()=>{const K=${K};let i=MS.findIndex(m=>m.k===K&&!m.dead);if(i<0){const own=Z.find(z=>(z.mons||[]).includes(K)),z=own||Z.find(z=>z.mons&&z.mons.length&&!z.safe&&!z.inn&&!z.mw);if(!z)return null;let x=0,y=0,ok=false;for(let t=0;t<60&&!ok;t++){x=z.r[0]+2+Math.floor(Math.random()*Math.max(1,z.r[2]-z.r[0]-4));y=z.r[1]+2+Math.floor(Math.random()*Math.max(1,z.r[3]-z.r[1]-4));let sf=false;try{sf=!!safeAt9(x,y)}catch(e){}ok=!solidAt(x,y)&&!sf&&zoneAt(x,y)&&zoneAt(x,y).id===z.id}if(!ok)return null;try{spawn(z,K,x,y)}catch(e){return 'ERR '+e.message}i=MS.length-1;if(!own){MS[i].tmp=1;MS[i].home=[x,y]}}const m=MS[i];return [m.x,m.y,m.z,i]})()`);
      if (!Array.isArray(m)) { X.cov('monster', k, 'gone'); P('monFail', { k, nm, m }); continue }
      await A.ev(`(()=>{try{S.step=Math.min(R.length-1,Math.max(S.step,Math.round(${+lv || 0}*0.6)));S.hp=mhp();S.qi=mqi()}catch(e){}return 1})()`);
      await X.near(m[0], m[1], m[2]); await reset();
      const r = await see(async () => { await A.page.keyboard.press('Tab'); await sleep(250); await A.page.keyboard.press('Space');
        for (let q = 0; q < 14; q++) { await sleep(600); await A.page.keyboard.press(['Digit1', 'Digit2', 'Digit3'][q % 3]); await A.ev(`(()=>{try{S.hp=Math.max(S.hp,mhp()*0.6);const m=MS[${m[3]}];if(m&&!m.dead&&Math.hypot(m.x-S.x,m.y-S.y)>2.5){posAllow();S.x=m.x;S.y=m.y+1;posNote()}}catch(e){}return 1})()`) }
        await A.ev(`(()=>{try{const m=MS[${m[3]}];if(m&&!m.dead)m.hp=1}catch(e){}return 1})()`); for (let q = 0; q < 4; q++) { await sleep(500); await A.page.keyboard.press('Digit1') } }, 1500, 60);
      await A.page.keyboard.press('Space').catch(() => {}); await sleep(150);
      const dead = await A.ev(`(()=>{const m=MS[${m[3]}];return !m||!!m.dead})()`); n++;
      const c = X.log('monster', 'สู้กับ ' + nm, r, { dead, heardAll: r.heard }); X.cov('monster', k, !r.heard.length ? 'silent' : c); (SUM.fight = SUM.fight || []).push({ k, nm, said: r.said.length, heard: r.heard.length, snd: r.heard.filter(h => !/^r_st_|^\?$/.test(h)).slice(0, 14), dead });
      if (!dead) P('monAlive', { k, nm }); await guard('อสูร ' + nm) }
    return n };
  // ---------- 8. ปุ่มโทรศัพท์ทุกหมวด ทุกปุ่ม แตะแบบ TalkBack ปุ่มไหนเปิดเมนูก็แตะลงลึกทุกชั้น ----------
  X.mobDeep = async (groups, w, sh) => { let n = 0, idx = 0; await reset(); await X.learnBg(2500);
    const goGrp = async g => { await reset(); await A.ev(`(()=>{try{if(typeof mobLogSet==='function'&&mobLog)mobLogSet(false)}catch(e){}try{mobGrp=null;mobSel=null;renderMob()}catch(e){}return 1})()`); await A.page.evaluate(g9 => { const b = document.querySelector('#mob button[data-f="g:' + g9 + '"]'); if (b) b.click() }, g).catch(() => {}); await sleep(200) };
    for (const [g, gn, its] of groups) { for (const [lab, code] of its) { const i = idx++; if (!mine(i, sh)) continue; if (left() < 120000) return n; if (DANGER.test(lab)) continue;
        const act = await A.ev(`(()=>{try{const k=String(${JSON.stringify(code)});const kn=k.replace(/^S\\+/,'');const b=kn.startsWith('Key')?kn[3].toLowerCase():kn.startsWith('Digit')?kn[5]:({Slash:'/',Backslash:'\\\\',Period:'.',Comma:',',BracketLeft:'[',BracketRight:']',Space:' '})[kn]||kn;return KEYS[(k.startsWith('S+')?'S+':'')+b]||''}catch(e){return ''}})()`);
        if (SKIPACT.has(act)) { X.cov('mob', w + '|' + g + '|' + code, 'skip'); continue }
        await goGrp(g); if (!(await A.page.evaluate(c9 => !!document.querySelector('#mob button[data-f="c:' + c9 + '"]'), code).catch(() => false))) { P('mobMiss', { g, code, lab, why: 'ไม่มีปุ่มนี้บนหน้าจอหมวด' }); X.cov('mob', w + '|' + g + '|' + code, 'gone'); continue }
        const ent = async () => { await goGrp(g); const ok = await A.page.evaluate(c9 => { const b = document.querySelector('#mob button[data-f="c:' + c9 + '"]'); if (b) { b.click(); return 1 } return 0 }, code).catch(() => 0); if (!ok) P('mobMiss', { g, code, lab }) };
        const r = await X.dfs(w + ' หมวด ' + gn + ' ปุ่ม ' + lab, ent, { cat: 'mob', maxD: 4, ms: 10 * 60000 }); n += r.acts + 1; X.cov('mob', w + '|' + g + '|' + code, r.r0 ? (r.menu ? 'ok' : judge(r.r0)) : 'err') } }
    await A.ev('(()=>{try{mobGrp=null}catch(e){}return 1})()'); return n };
  return X;
}
module.exports = { mkX, pk, mine, norm, DANGER, NEG, SKIPACT };
