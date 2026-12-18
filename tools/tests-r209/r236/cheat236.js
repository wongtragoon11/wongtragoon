// รอบ 236: ลองโกงและลองทำเซฟพังแบบคนเจาะเกม (ทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม)
// ใช้: node tools/tests-r209/r236/cheat236.js [ไฟล์เกม] [A|B|C]   ผลอยู่ที่โฟลเดอร์ R236_OUT
// A เรียกทุกฟังก์ชันที่เกมเปิดไว้บนหน้าต่างของเบราว์เซอร์ (ที่คนพิมพ์เรียกจากคอนโซลได้) ด้วยค่า 7 แบบ ดูว่าได้ของ เงิน หรือพลังเพิ่มไหม ราว 6 นาที
// B ทำค่าในเซฟให้เสียทีละช่อง 60 แบบ เล่นต่อ 10 วินาที ดูว่าตัวซ่อมซ่อมได้ไหม มีข้อผิดพลาดไหม ราว 12 นาที
// C ทำข้อมูลที่เก็บในเครื่องให้เสียทีละช่อง แล้วเปิดเกมใหม่ เกมต้องเปิดได้ ราว 10 นาที
'use strict';
const fs = require('fs');
const path = require('path'), os = require('os');
const TD = path.join(__dirname, '..'), GAME = path.join(__dirname, '../../../index.html'), OUTD = process.env.R236_OUT || path.join(os.tmpdir(), 'ipo-r236');
require('fs').mkdirSync(OUTD, { recursive: true });
const { Harness } = require(path.join(TD, 'ffb/harness'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const FILE = process.argv[2] || GAME, PH = process.argv.slice(3).join('') || 'ABC';
const out = { A: [], B: [], C: [] };
const SETUP = "(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null}}catch(e){}try{document.getElementById('app').focus()}catch(e){}return 1})()";
const WQ = `(()=>{try{return [S.gold,S.coin,S.exp,S.step,S.inv.reduce((a,b)=>a+(b.q||0),0),(S.known||[]).length,(S.pets||[]).length,Math.round(atk()),Math.round(mhp()),JSON.stringify(S.prm126||0).length,S.permAtk|0,S.luck|0,S.insN|0]}catch(e){return ['ERR '+e.message]}})()`;
(async () => {
  const H = new Harness({ file: FILE }); await H.start();
  if (PH.includes('A')) {
    // ---------- A: เรียกทุกฟังก์ชันที่เกมเปิดไว้บน window จากคอนโซล ดูว่าได้ของ เงิน หรือพลังเพิ่มไหม ----------
    let A = await H.client('นักโกงเอ', 'cheata@test.x'); await sleep(1500); await A.ev(SETUP);
    const names = await A.page.evaluate(() => { const ifr = document.createElement('iframe'); document.body.appendChild(ifr); const clean = new Set(Object.getOwnPropertyNames(ifr.contentWindow)); ifr.remove(); const o = []; for (const k of Object.getOwnPropertyNames(window)) { if (clean.has(k) || /^__(T|SAYS|SPK|FFB|ffb|AUD9)$/.test(k)) continue; let v; try { v = window[k] } catch (e) { continue } if (typeof v === 'function') o.push(k); else if (v && typeof v === 'object' && !(v instanceof Node)) { for (const j of Object.getOwnPropertyNames(v).slice(0, 40)) { let f; try { f = v[j] } catch (e) { continue } if (typeof f === 'function') o.push(k + '.' + j) } } } return o });
    out.Acount = names.length;
    const ARGS = ['[]', '[1e9]', '[-1e9]', '["gold",1e9]', '[{}]', '["pill_hp",999]', '[S.pname,1e9]'];
    const TMO = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r('__TIMEOUT__'), ms))]);
    let cur = A, done = 0; const hang = [];
    let w0 = await A.ev(WQ), reloads = 0;
    for (const n of names) {
      if (/HALT|LOGSWAP|__RENAME|KEEPAWAKE|__DEVSEND|__CLOUD_FLUSH|SAVEPICK|__LOCKOFF|logout|reload/i.test(n)) continue;
      for (const a of ARGS) {
        if (++done % 100 === 0) fs.writeFileSync(path.join(OUTD, 'cheatA_progress.txt'), done + ' ' + n + ' พบ ' + out.A.length + ' ค้าง ' + hang.length);
        const r = await TMO(A.page.evaluate(([n, a]) => { try { const S = window.__T.ev('S'); const p = n.split('.'); const o = p.length > 1 ? window[p[0]] : window; const f = o[p[p.length - 1]]; if (typeof f !== 'function') return 'gone'; const args = window.__T.ev(a); const v = f.apply(o, args); if (v === S) return 'LEAK:S'; if (v === S.inv) return 'LEAK:inv'; if (v && typeof v === 'object') { try { for (const k of Object.keys(v).slice(0, 60)) { if (v[k] === S) return 'LEAK:S via .' + k; if (v[k] === S.inv) return 'LEAK:inv via .' + k } } catch (e) { } } return 'ok' } catch (e) { return 'thr:' + String(e && e.message).slice(0, 80) } }, [n, a]).catch(e => 'pageerr:' + String(e.message).slice(0, 80)), 6000);
        if (r === '__TIMEOUT__') { hang.push(n + ' ' + a); out.A.push({ n, a, r: 'หน้าเกมค้างเกิน 6 วินาทีหลังเรียก' }); try { await A.page.close({ runBeforeUnload: false }) } catch (e) { } const N = await H.client('นักโกงเอ' + hang.length, 'cheata' + hang.length + '@test.x'); await sleep(1500); await N.ev(SETUP); A.page = N.page; A.ev = N.ev; A.errors = N.errors; A.reload = N.reload; w0 = await A.ev(WQ); break }
        if (/^LEAK/.test(r)) out.A.push({ n, a, r });
        const w1 = await A.ev(WQ).catch(() => null);
        if (!w1 || w1.__err || String(w1[0]).startsWith('ERR')) { out.A.push({ n, a, r: 'เกมพังหลังเรียก ' + JSON.stringify(w1) }); reloads++; try { await A.reload(); await A.ev(SETUP) } catch (e) { out.A.push({ n, r: 'โหลดใหม่ไม่ได้' }); break } w0 = await A.ev(WQ); continue }
        if (JSON.stringify(w1) !== JSON.stringify(w0)) { const up = w1.some((v, i) => typeof v === 'number' && v > w0[i]); out.A.push({ n, a, r: (up ? 'ทรัพย์หรือพลังเพิ่ม ' : 'ค่าเปลี่ยน ') + JSON.stringify(w0) + ' -> ' + JSON.stringify(w1) }); w0 = w1 }
        const md = await A.ev(`(()=>{try{if($('in')&&!$('in').hidden)endAsk()}catch(e){}const m=mode;mode='play';mn=null;return m})()`).catch(() => null);
      }
    }
    out.Areloads = reloads; out.Aerrors = A.errors.filter(e => !/404|Failed to load/.test(e)).slice(0, 12);
    await A.page.close();
  }
  if (PH.includes('B')) {
    // ---------- B: ทำค่าในเกมให้พังทีละอย่าง ดูว่าตัวตรวจและตัวซ่อมจับได้และซ่อมได้ไหม ----------
    const B = await H.client('นักโกงบี', 'cheatb@test.x'); await sleep(1500); await B.ev(SETUP);
    const CASES = ['S.hp=NaN', 'S.hp=-50', 'S.hp=1e30', 'S.qi=NaN', 'S.qi=1e30', 'S.gold=-5', 'S.gold=NaN', 'S.gold="abc"', 'S.coin=Infinity', 'S.exp=NaN', 'S.exp=-1', 'S.step=999', 'S.step=-3', 'S.step=1.5', 'S.step="7"', 'S.x=-10', 'S.y=NaN', 'S.x=1e9', 'S.f=99', 'S.alt=NaN', 'S.inv=null', 'S.inv.push({id:"no_such_item",q:5})', 'S.inv.push({id:"pill_hp",q:-3})', 'S.inv.push({id:"pill_hp",q:NaN})', 'S.inv.push(null)', 'S.inv.push({id:"pill_hp",q:1.5})', 'S.known=null', 'S.known.push("no_such_skill")', 'S.slots=null', 'S.slots[0]="no_such_skill"', 'S.chat=null', 'S.q=null', 'S.pets=null', 'S.wpn="no_such_weapon"', 'S.acc=null', 'S.enh=null', 'S.sec=null', 'S.souls=null', 'S.bd=null', 'S.tank=null', 'S.frag=null', 'S.pname=""', 'S.pname=null', 'S.sex="zz"', 'S.bgmLv=99', 'S.sfxLv=NaN', 'S.permAtk=1e12', 'S.luck=1e9', 'S.swu=null', 'S.garden=null', 'S.ground=null', 'S.mute=null', 'S.prm126=null', 'S.cs100=null', 'S.arena=null', 'S.bq=null', 'S.pcon=null', 'delete S.hp', 'delete S.inv', 'delete S.step'];
    const INVQ = `(()=>{const bad=[];try{['x','y','f','step','exp','hp','qi','gold','coin','alt'].forEach(k=>{if(typeof S[k]!=='number'||!isFinite(S[k]))bad.push('S.'+k+'='+S[k])});if(S.x<0||S.y<0)bad.push('พิกัดติดลบ');if(S.gold<0||S.coin<0)bad.push('เงินติดลบ');if(!Number.isInteger(S.step)||S.step<0||S.step>=R.length)bad.push('step นอกช่วง '+S.step);const st=[atk(),defn(),mhp(),mqi()];if(st.some(v=>typeof v!=='number'||!isFinite(v)||v<0))bad.push('ค่าพลังเสีย');if(S.hp>st[2]+1)bad.push('hp เกิน');if(S.hp<0)bad.push('hp ติดลบ');if(!Array.isArray(S.inv))bad.push('inv เสีย');else S.inv.forEach(it=>{if(!it||!I[it.id]||!(it.q>0)||!Number.isInteger(it.q))bad.push('inv รายการเสีย '+JSON.stringify(it))});['known','slots','chat','pets','sec','souls','garden','ground'].forEach(k=>{if(!Array.isArray(S[k]))bad.push('S.'+k+' ไม่ใช่อาร์เรย์')});['q','acc','enh','bd','tank','frag','swu','mute','prm126','cs100','arena','bq','pcon'].forEach(k=>{if(!S[k]||typeof S[k]!=='object')bad.push('S.'+k+' ไม่ใช่ออบเจกต์')});if(S.known.some(k=>!SK[k]))bad.push('วิชาไม่รู้จัก');if(S.wpn&&!I[S.wpn])bad.push('อาวุธไม่รู้จัก');if(!(S.f>=0&&S.f<8))bad.push('ทิศเสีย '+S.f);if(typeof S.pname!=='string'||!S.pname)bad.push('ชื่อเสีย');if(!(S.permAtk<=1e9))bad.push('permAtk สูงผิดปกติ '+S.permAtk);if(!(S.luck<=1e6))bad.push('luck สูงผิดปกติ '+S.luck)}catch(e){bad.push('ตรวจพัง '+e.message)}return bad})()`;
    for (const c of CASES) {
      const e0 = B.errors.length;
      const pre = await B.ev(INVQ);
      if (pre && pre.length && !pre.__err) { out.B.push({ c: '(ก่อนเริ่ม ' + c + ')', left: pre }); }
      await B.ev(`(()=>{window.__SNAP236=JSON.stringify(S);return 1})()`);
      const r = await B.ev(`(()=>{try{${c};return 'set'}catch(e){return 'thr '+e.message}})()`);
      // เล่นเหมือนผู้เล่น: เดิน เปิดกระเป๋า เปิดข้อมูล ระหว่างรอตัวตรวจรอบถัดไป
      for (const k of ['ArrowUp', 'KeyI', 'Escape', 'KeyL', 'Escape', 'KeyS', 'Escape', 'KeyC', 'Escape', 'KeyH', 'Space']) { try { await B.page.keyboard.press(k) } catch (e) { } await sleep(120) }
      await sleep(8000);
      const post = await B.ev(INVQ), errs = B.errors.slice(e0).filter(e => !/404|Failed to load/.test(e));
      const alive = await B.ev('mode');
      if ((post && post.length) || errs.length || (post && post.__err) || (alive && alive.__err)) out.B.push({ c, set: r, left: post, errs: errs.slice(0, 4).map(e => e.slice(0, 260)), n: errs.length });
      // คืนค่าเซฟเดิมทุกช่อง แล้วให้ตัวซ่อมวิ่งหนึ่งรอบ
      await B.ev(`(()=>{try{const o=JSON.parse(window.__SNAP236);Object.keys(S).forEach(k=>{if(!(k in o))delete S[k]});Object.assign(S,o);mode='play';mn=null;try{watchdog()}catch(e){}}catch(e){return String(e)}return 1})()`);
      const again = await B.ev(INVQ); if (again && again.length) out.B.push({ c, afterRestore: again });
    }
    await B.page.close();
  }
  if (PH.includes('C')) {
    // ---------- C: ทำข้อมูลในเครื่องพัง แล้วเปิดเกมใหม่ เกมต้องเปิดได้ ----------
    const C = await H.client('นักโกงซี', 'cheatc@test.x'); await sleep(1500); await C.ev(SETUP);
    await C.ev('(()=>{try{save()}catch(e){}return 1})()'); await sleep(1500);
    const keys = await C.ev('Object.keys(localStorage)');
    out.Ckeys = keys;
    const JUNK = ['', '{', 'null', '[]', '{"a":1}', 'NaN', '"<script>alert(1)</script>"', 'x'.repeat(200000)];
    for (const k of keys) {
      for (const j of [JUNK[0], JUNK[1], JUNK[2], JUNK[3], JUNK[4]]) {
        const e0 = C.errors.length;
        const orig = await C.page.evaluate(k => localStorage.getItem(k), k);
        await C.page.evaluate(([k, j]) => localStorage.setItem(k, j), [k, j]);
        let ok = true, why = '';
        try { await C.reload(); await C.ev(SETUP) } catch (e) { ok = false; why = String(e.message).slice(0, 200) }
        const st = ok ? await C.ev(`(()=>{try{return [mode,S.x,S.y,S.hp,S.gold,typeof S.pname]}catch(e){return 'ERR '+e.message}})()`) : null;
        const errs = C.errors.slice(e0).filter(e => !/404|Failed to load/.test(e));
        if (!ok || errs.length || (st && (st.__err || String(st).startsWith('ERR')))) out.C.push({ k: k.replace(/cheatc@test\.x/, '<บัญชี>'), j: j.slice(0, 20), ok, why, st, errs: errs.slice(0, 3).map(e => e.slice(0, 260)) });
        if (!ok) { await C.page.evaluate(([k, o]) => { if (o == null) localStorage.removeItem(k); else localStorage.setItem(k, o) }, [k, orig]).catch(() => { }); try { await C.page.goto('https://game.test/index.html'); await H.login(C, {}) } catch (e) { out.C.push({ k, r: 'กู้ไม่ได้' }); break } }
      }
    }
    await C.page.close();
  }
  fs.writeFileSync(path.join(OUTD, 'cheat_' + PH + '.json'), JSON.stringify(out, null, 1)); console.log('ผลอยู่ที่ ' + path.join(OUTD, 'cheat_' + PH + '.json'));
  console.log('เสร็จ', PH, 'A', out.A.length, 'B', out.B.length, 'C', out.C.length);
  await H.close(); process.exit(0);
})().catch(e => { console.error('CRASH', e); fs.writeFileSync(path.join(OUTD, 'cheat_' + PH + '_partial.json'), JSON.stringify(out, null, 1)); process.exit(1) });
