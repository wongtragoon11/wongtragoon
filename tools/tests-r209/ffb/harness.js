// test harness: launches game clients sharing one fake Firebase hub (test-only). จาก reports/test-harness-r194.md + ตัวเลือก extra และ dir2 ของรอบ 199 ถึง 200
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const { Hub } = require('./hub');
const CLIENT = fs.readFileSync(path.join(__dirname, 'client.js'), 'utf8');
// รอบ 267: ตั้ง IPO_TH=1 หรือ 2 ชุดทดสอบทุกชุดจะรันกับเซิร์ฟเวอร์ไทยตัวจริงและกฎฐานข้อมูลจริง (ดู r267/thmode.js)
// ขั้นที่ 3 ส่วนที่ 2ค (เกมรุ่นที่ทุกเครื่องใช้เซิร์ฟเวอร์ไทย): ไฟล์เกมมีที่อยู่เครื่องจริงฝังอยู่ ตัวเปิดเกมนี้ต้องแทนที่อยู่นั้นทุกครั้งก่อนเปิด ห้ามให้เกมในชุดทดสอบต่อเครื่องจริง
//   ไม่ตั้ง IPO_TH หรือตั้ง 0 = โหมดเดิม ที่อยู่ว่าง เกมใช้ฐานข้อมูลจำลองของ Firebase (ไม่ตรวจกฎ) เหมือนก่อนรอบ 267 / ตั้ง 1 หรือ 2 = ใส่ที่อยู่เซิร์ฟเวอร์ทดสอบ เกมเลือกเซิร์ฟเวอร์ไทยเองแบบที่ผู้เล่นเจอจริง
const THM = require('../r267/thmode');
const TH = process.env.IPO_TH && process.env.IPO_TH !== '0' ? THM : null;
const MODS = { 'firebase-app.js': 'app', 'firebase-auth.js': 'auth', 'firebase-firestore.js': 'fs', 'firebase-database.js': 'db' };
function buildModule(page, key) { return page.evaluate(k => Object.keys(window.__FFB[k]), key).then(ks => `const M=window.__FFB.${key};\nexport const {${ks.join(',')}}=M;\nexport default M;`); }
// รอบ 278 (สมุดบัญชีเงิน): เงินที่ชุดทดสอบตั้งเองผ่าน ev จดเป็นรหัส gm เงินที่เกมเปลี่ยนเองยังจดตามจริง
const TESTHOOK = '\n;try{window.__T={ev:function(__c){return eval(__c)}};window.__SAYS=[];window.__SPK=[];const __os=say;say=function(t){try{window.__SAYS.push([Date.now(),String(t)]);if(window.__SAYS.length>5000)window.__SAYS.splice(0,1000)}catch(e){}return __os.apply(this,arguments)};setTimeout(function(){try{[[window.__SR.RA,"A"],[window.__SR.RP,"P"]].forEach(function(q){new MutationObserver(function(){try{var t=q[0].textContent;if(t)window.__SPK.push([Date.now(),q[1],t])}catch(e){}}).observe(q[0],{childList:true,subtree:true,characterData:true})})}catch(e){console.error("spk hook",e)}},0)}catch(__e){console.error("TESTHOOK",__e)};\n\n;try{if(typeof mny==="function"){const __e=window.__T.ev;window.__T.ev=function(c){const r=mny("gm",function(){return __e(c)});try{if(typeof ilSync==="function"&&Array.isArray(S.inv)&&S.inv.every(function(a){return a&&typeof a.id==="string"&&Number.isInteger(a.q)&&a.q>0}))ilSync("gm")}catch(x){}return r}}if(typeof xpg==="function"){const __x=window.__T.ev;window.__T.ev=function(c){return xpg("gm",function(){return __x(c)})}}}catch(e){}\n'; // รอบ 284: ของที่ชุดทดสอบใส่กระเป๋าตรงๆ นับเป็นของผู้พัฒนาเหมือนเงิน กระเป๋าที่ชุดทดสอบทำให้เสียไม่แตะ ตัวซ่อมของเกมต้องเจอเอง
// รอบ 237 ช่องส่วนตัว PV9: ปกติชุดทดสอบเปิดเกมแบบ "เข้ากันได้" คือให้กล่องส่วนตัวเป็นหน้าต่างเอง ชุดทดสอบเก่าที่เรียก window.__ชื่อ จึงใช้ได้ตามเดิม
// ตั้ง IPO_PRIV=1 เพื่อเปิดเกมแบบเดียวกับที่ผู้เล่นเจอจริง (กล่องส่วนตัวมองไม่เห็นจากหน้าต่าง) คำสั่งที่ส่งผ่าน ev จะถูกเปลี่ยน window.__ชื่อ เป็น PV9.__ชื่อ ให้เอง
const PRIV = process.env.IPO_PRIV === '1', PV_MARK = 'const PV9=Object.create(null);/*ipo-pv9*/';
const GOK = "typeof PV9!=='undefined'?PV9.__GAME_OK:window.__GAME_OK";
// รอบ 341: โค้ดเกมอยู่ในฟังก์ชันที่พักได้ ตัวช่วยทดสอบต้องอยู่ข้างในก่อนป้ายท้าย จึงเห็นตัวแปรของเกม เกมรุ่นก่อนหน้าไม่มีป้าย ใช้ท้ายบล็อกเหมือนเดิม
const hookAt = (s, a) => { const e = s.indexOf('</script>', a), m = s.lastIndexOf('/*ipo-boot-end*/', e); return m > a ? m : e; };
function gameHtml(file, extra) { let s = fs.readFileSync(file, 'utf8'); if (!PRIV && s.includes(PV_MARK)) s = s.replace(PV_MARK, 'const PV9=window;'); if (PRIV) return privHtml(s, extra); const tag = '<script type="text/plain" id="game">'; const a = s.indexOf(tag) + tag.length, b = hookAt(s, a); return s.slice(0, b) + TESTHOOK + (extra || '') + s.slice(b); }
function privHtml(s, extra) { const tag = '<script type="text/plain" id="game">'; const a = s.indexOf(tag) + tag.length, b = hookAt(s, a);
  const hook = TESTHOOK.replace("window.__T={ev:function(__c){return eval(__c)}}", "window.__T={ev:function(__c){return eval(String(__c).replace(/(^|[^.\\w$])window\\.(__(?!T\\b|SAYS\\b|SPK\\b|FFB|ffb)[A-Za-z0-9_$]+)/g,'$1PV9.$2'))}}").split('window.__SR').join('PV9.__SR');
  if (hook === TESTHOOK) throw new Error('privHtml: แปลงตัวช่วยทดสอบไม่ได้');
  return s.slice(0, b) + hook + (extra || '') + s.slice(b); }
// รอบ 290: เทศกาลคิดจากวันจริง ชุดทดสอบเรื่องอื่นปิดทั้งระบบทุกครั้งที่หน้าเกมโหลด ผลจึงไม่ขึ้นกับวันที่รัน (เช็คลิสต์ข้อ 29)
// fest: ไม่ใส่ = ปิด, ตัวเลข = เวลาที่ให้เทศกาลเริ่มเดินทุกครั้งที่โหลดหน้า (เปลี่ยนก่อนโหลดหน้าใหม่ด้วย H.festAt), 'real' = ตามวันจริงแบบผู้เล่น
const FEST = v => v === 'real' ? '' : '\n;try{if(HOOK.fest)HOOK.fest.set(' + (Number.isFinite(v) ? v : 0) + ')}catch(e){}\n';
// B267-14: กรอกแบบฟอร์มเข้าสู่ระบบแบบที่ไม่ชนกับตัวเริ่มของหน้าเกม แบบฟอร์มมองเห็นตั้งแต่หน้าเริ่มโหลด แต่ตัวเริ่มของหน้ายังทำงานต่ออีกราวครึ่งวินาที (วัดได้ 381 ถึง 511 มิลลิวินาที) แล้วจึงใส่ชื่อกับอีเมลที่จำไว้ลงช่อง ผูกปุ่ม และย้ายโฟกัสไปช่องชื่อ
// ถ้ากรอกก่อนตัวเริ่มจบ ตัวอักษรไปลงผิดช่องหรือถูกเขียนทับ เกมตอบว่าชื่อ อีเมล หรือรหัสผ่านไม่ถูกต้อง แล้วไม่เริ่ม (วัดได้ 4 ใน 40 ครั้งหลังเกมโหลดหน้าใหม่เอง) จึงรอให้ปุ่มถูกผูกก่อน รอโฟกัสนิ่ง กรอก แล้วอ่านค่ากลับมาเทียบ ไม่ตรงกรอกใหม่
async function formFill(p, name, mail, pw, sex) {
  await p.waitForFunction(() => { const a = document.getElementById('l_in'), b = document.getElementById('l_new'), n = document.getElementById('l_name'); return !!a && !!b && !!n && !n.closest('[hidden]') && typeof a.onclick === 'function' && typeof b.onclick === 'function' }, null, { timeout: 60000 });
  for (let k = 0; k < 5; k++) {
    await p.waitForTimeout(k ? 300 : 150);
    await p.fill('#l_name', name); await p.fill('#l_mail', mail); await p.fill('#l_pass', pw);
    const sx = await p.$('input[name="l_sex"][value="' + sex + '"]'); if (sx) await sx.check();
    const ok = await p.evaluate(v => ['l_name', 'l_mail', 'l_pass'].every((id, i) => { const el = document.getElementById(id), m = el.maxLength; return el.value === v[i] || (m > 0 && el.value === v[i].slice(0, m)) }), [name, mail, pw]); // ช่องชื่อรับได้ 20 ตัวอักษร ชื่อที่ยาวกว่าถูกตัดโดยช่องเอง ถือว่าตรง (B267-17)
    if (ok) return k;
  }
  throw new Error('harness.formFill: กรอกแบบฟอร์มเข้าสู่ระบบแล้วค่าในช่องไม่ตรง 5 รอบ');
}
class Harness {
  constructor(o) { this.o = Object.assign({ file: (process.env.IPO_DIR||'/home/claude/wongtragoon')+'/index.html', snd: (process.env.IPO_DIR||'/home/claude/wongtragoon')+'/sounds', dir: (process.env.IPO_DIR||'/home/claude/wongtragoon') }, o || {}); this.hub = new Hub(); this.clients = []; }
  async start() { this.browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox', '--disable-gpu', '--mute-audio'] }); this.html = gameHtml(this.o.file, FEST(this.o.fest) + (this.o.extra || '')); if (TH) { this.html = TH.html(this.html); this.th = await TH.boot(this); } else this.html = THM.blank(this.html); if (THM.real(this.html)) throw new Error('harness: ไฟล์เกมยังมีที่อยู่เซิร์ฟเวอร์จริง ห้ามเปิดในชุดทดสอบ'); }
  festAt(ms) { this.html = this.html.replace(/HOOK\.fest\.set\(\d+\)/, 'HOOK.fest.set(' + ms + ')'); }
  async mkCtx(o) {
    const ctx = await this.browser.newContext(Object.assign({ viewport: { width: 1000, height: 800 } }, o || {}));
    const hub = this.hub;
    await ctx.exposeBinding('__ffb', (src, op, a) => hub.handle(src.page, op, a));
    await ctx.addInitScript(CLIENT);
    if (process.env.IPO_GAP) await ctx.addInitScript("(()=>{let l=performance.now();setInterval(()=>{const n=performance.now();if(n-l>800)console.info('GAP '+Math.round(n-l)+' '+Math.round(n));l=n},100)})()"); // รอบ 273: IPO_GAP=1 พิมพ์ช่วงที่หน้าเกมหยุดนิ่งเกิน 0.8 วินาที ใช้หาว่าตัวตรวจฟ้องเพราะหน้าเกมค้างจริงไหม (เช็คลิสต์ข้อ 42)
    const modCache = {};
    await ctx.route('**/*', async route => {
      const u = route.request().url();
      if (u.startsWith('https://game.test/')) {
        const p = u.slice('https://game.test/'.length).split('?')[0].split('#')[0];
        if (p === '' || p === 'index.html') {
          // รอบ 278 (B278-09): เกมเช็กรุ่นใหม่เป็นระยะด้วยคำขอ Range 4 กิโลไบต์แรก ตอบเฉพาะช่วงนั้นแบบเว็บจริง เดิมตอบทั้งไฟล์ 42 เมกะไบต์ โปรแกรมทดสอบ (รวมเซิร์ฟเวอร์ที่อยู่ในตัว) หยุดครั้งละราว 0.4 วินาที ก้าวเดินและเสียงจึงมาช้าเป็นบางครั้งทั้งที่เกมถูก
          const rg = /^bytes=(\d+)-(\d+)$/.exec(route.request().headers().range || ''); if (rg && +rg[2] < 16384) { if (this.hbOf !== this.html) { this.hbOf = this.html; this.hb = Buffer.from(this.html.slice(0, 20000), 'utf8'); } return route.fulfill({ status: 206, contentType: 'text/html; charset=utf-8', body: this.hb.subarray(+rg[1], +rg[2] + 1) }); }
          return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: this.html });
        }
        if (p.startsWith('sounds/')) { const f = path.join(this.o.snd, decodeURIComponent(p.slice(7))); if (fs.existsSync(f)) return route.fulfill({ status: 200, body: fs.readFileSync(f), contentType: 'audio/mpeg' }); return route.fulfill({ status: 404, body: '' }); }
        // รอบ 376: เสียงพูดทยอยโหลด voice/ เสิร์ฟจากคลัง รองรับการขอเป็นช่วงไบต์แบบเว็บจริง (ตั้ง this.voiceNoRange = true เพื่อจำลองที่เก็บไฟล์ที่ไม่รองรับช่วง และ this.voiceDown = true เพื่อจำลองเน็ตล่ม)
        if (/^voice\/[a-zA-Z0-9_.\-]+\.(json|bin)$/.test(p.split('?')[0])) { if (this.voiceDown) return route.abort(); const f = path.join(this.o.dir, p.split('?')[0]); if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: '' }); const b = fs.readFileSync(f), rg = /^bytes=(\d+)-(\d+)$/.exec(route.request().headers().range || ''); this.voiceHits = (this.voiceHits || 0) + 1;
          if (rg && !this.voiceNoRange && +rg[1] <= +rg[2] && +rg[2] < b.length) return route.fulfill({ status: 206, body: b.subarray(+rg[1], +rg[2] + 1), contentType: 'application/octet-stream', headers: { 'Content-Range': 'bytes ' + rg[1] + '-' + rg[2] + '/' + b.length } });
          return route.fulfill({ status: 200, body: b, contentType: /json$/.test(f) ? 'application/json' : 'application/octet-stream' }); }
        if (/^sfx[0-9a-z]+\.bin$/.test(p)) { for (const d of [this.o.dir2, this.o.dir]) { if (!d) continue; const f = path.join(d, p); if (fs.existsSync(f)) return route.fulfill({ status: 200, body: fs.readFileSync(f), contentType: 'application/octet-stream' }); } }
        return route.fulfill({ status: 404, body: '' });
      }
      // รอบ 202: จำลองทางสำรอง REST ของ Realtime Database (เกมใช้ตอนปิดหน้าและตอนช่องสดหลุด) เดิมตัวจำลองตัดทิ้ง Chrome รุ่นใหม่จึงขึ้น error ในคอนโซลตอนโหลดหน้าใหม่
      const mr = /^https:\/\/[a-z0-9-]+\.firebaseio\.com\/(.*)\.json(\?.*)?$/.exec(u);
      if (mr) {
        const p = decodeURIComponent(mr[1]), rq = route.request(), mt = rq.method(), J = (st, v) => route.fulfill({ status: st, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(v === undefined ? null : v) });
        if (mt === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,PUT,PATCH,DELETE', 'Access-Control-Allow-Headers': 'Content-Type' }, body: '' });
        if (mt === 'GET') return J(200, hub.getAt(p));
        if (hub.isDenied(p)) { hub.denied++; return J(401, { error: 'Permission denied' }); }
        if (mt === 'PUT' || mt === 'DELETE') { let v = null; if (mt === 'PUT') { try { v = JSON.parse(rq.postData() || 'null') } catch (e) { return J(400, { error: 'bad json' }) } } hub.write([[p, v]], null); return J(200, hub.getAt(p)); }
        return J(405, { error: 'method' });
      }
      const m = /gstatic\.com\/firebasejs\/[^/]+\/(firebase-[a-z]+\.js)/.exec(u);
      if (m && MODS[m[1]]) { const k = MODS[m[1]]; if (!modCache[k]) { const pg = route.request().frame().page(); modCache[k] = await buildModule(pg, k); } return route.fulfill({ status: 200, contentType: 'application/javascript', body: modCache[k], headers: { 'Access-Control-Allow-Origin': '*' } }); }
      // รอบ 291 (B291-13): บริการข้อมูลของ YouTube ตอบแบบของจริงที่รับกุญแจของเกม ชุดที่ต้องการผลค้นตั้งตัวตอบของตัวเองที่หน้าเกม ซึ่งมาก่อนตัวนี้
      if (u.startsWith('https://www.googleapis.com/youtube/v3/')) return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ items: /[?&]id=M7lc1UVf-VE(&|$)/.test(u) ? [{ id: 'M7lc1UVf-VE' }] : [] }) });
      if (process.env.DEBUG_ABORT) console.log('ABORTED', u.slice(0, 160));
      return route.abort();
    });
    if (TH) await TH.attach(this, ctx);
    return ctx;
  }
  async raw(url, ctx) {
    ctx = ctx || await this.mkCtx();
    const page = await ctx.newPage();
    const R = { ctx, page, errors: [], cons: [], no: (this.gapN = (this.gapN | 0) + 1) };
    page.on('pageerror', e => R.errors.push(String(e && e.stack || e).slice(0, 600)));
    page.on('console', m => { const t = m.text(); if (process.env.IPO_GAP && t.startsWith('GAP ')) console.log('[หยุดนิ่ง] เครื่องที่', R.no, t); if (m.type() === 'error' && !/404/.test(t)) R.errors.push('console: ' + t.slice(0, 400)); R.cons.push(t.slice(0, 300)); });
    page.on('close', () => this.hub.disconnect(page));
    await page.goto(url || 'https://game.test/index.html');
    return R;
  }
  // ctx: reuse a context (same browser = same localStorage) or create one (another device)
  async client(name, email, opt) {
    opt = opt || {};
    const ctx = opt.ctx || await this.mkCtx();
    const page = await ctx.newPage();
    const C = { name, email, ctx, page, errors: [], cons: [], warns: [] };
    const hook = pg => { pg.on('pageerror', e => C.errors.push(String(e && e.stack || e).slice(0, 600))); pg.on('console', m => { const t = m.text(); if (m.type() === 'error') C.errors.push('console: ' + t.slice(0, 400)); if (m.type() === 'warning') C.warns.push(t.slice(0, 300)); C.cons.push(t.slice(0, 300)); if (C.cons.length > 3000) C.cons.splice(0, 1000); }); pg.on('close', () => this.hub.disconnect(pg)); };
    hook(page);
    await page.goto(opt.url || 'https://game.test/index.html');
    C.ev = code => C.page.evaluate(c => { try { const r = window.__T.ev(c); return r === undefined ? null : JSON.parse(JSON.stringify(r, (k, v) => typeof v === 'function' ? '[fn]' : v)) } catch (e) { return { __err: String(e && e.message || e) } } }, code);
    C.reload = async () => { await C.page.reload(); await this.login(C, opt); };
    this.clients.push(C);
    if (opt.login !== false) await this.login(C, opt);
    return C;
  }
  async login(C, opt) {
    const p = C.page; opt = opt || {};
    const auto = await p.waitForFunction(G => (window.__T && window.__T.ev(G)) ? 'game' : (document.querySelector('#l_name') && !document.querySelector('#l_name').closest('[hidden]')) ? 'form' : null, GOK, { timeout: 60000 }).then(h => h.jsonValue());
    if (auto === 'form') { await formFill(p, C.name, C.email, opt.pw || 'pass1234', opt.sex || 'm'); const exists = !!this.hub.users[C.email.toLowerCase()]; await p.click(exists ? '#l_in' : '#l_new', { noWaitAfter: true, timeout: 120000 }); /* B277-04: กดแล้วเกมเริ่มทันที หน้าเกมไม่ตอบหลายสิบวินาทีบนเครื่องช้า ห้ามให้ตัวกดรอจนหมดเวลา รอเหตุการณ์ว่าเกมเริ่มแล้วแทน */ }
    // รอเกมเริ่ม ถ้าไม่เริ่มในเวลา บอกสภาพหน้าเข้าสู่ระบบไว้ในข้อผิดพลาดด้วย (เดิมบอกแค่ว่าหมดเวลา หาสาเหตุไม่ได้ B267-14)
    try { await p.waitForFunction(G => window.__T && window.__T.ev(G), GOK, { timeout: 120000 }); }
    catch (e) { const st = await p.evaluate(() => { const g = id => document.getElementById(id), L = g('login'), a = g('app'), h = g('halt'); return { lmsg: g('lmsg') ? String(g('lmsg').textContent) : '', login: !!L && !L.hidden, app: !!a && !a.hidden, halt: !!h && !h.hidden, name: g('l_name') ? g('l_name').value : '', mail: g('l_mail') ? g('l_mail').value : '' } }).catch(x => ({ err: String(x && x.message).slice(0, 120) })); throw new Error('harness.login: เกมไม่เริ่มใน 120 วินาที (' + C.email + ') สภาพหน้า ' + JSON.stringify(st) + ' :: ' + String(e && e.message).slice(0, 120)); }
    // รอบ 266: อากาศคิดจากเวลาจริง ชุดทดสอบเรื่องอื่นต้องได้ฟ้าใสพื้นแห้งทุกครั้ง (คำสั่งเดียวกับเมนูอากาศทดสอบของผู้ดูแล) ชุดที่ทดสอบฝนส่ง wx: 'real' แล้วสั่งอากาศเอง
    if (opt.wx !== 'real') await p.evaluate(() => { try { window.__T.ev('(window.__MW&&window.__MW.sys.wx?window.__MW.sys.wx.set({I:0,W:0,U:0,th:0}):0)') } catch (e) { } });
    // B277-08: บัญชีใหม่ได้เมนูเลือกโลกเองราว 16 วินาทีหลังหน้าเกมเริ่มโหลด ชุดทดสอบเรื่องอื่นให้เป็นผู้เล่นที่ตอบเมนูนี้แล้ว ไม่อย่างนั้นเมนูเด้งกลางการทดสอบ ปุ่มเดินไปเลื่อนเมนูแทน (ชุดที่ทดสอบเมนูนี้เองส่ง world: 1)
    if (!opt.world) await p.evaluate(() => { try { window.__T.ev("(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null}}catch(e){}return 1})()") } catch (e) { } });
    await p.waitForTimeout(opt.settle || 3000);
  }
  async close() { try { await this.browser.close() } catch (e) {} if (this.th) { try { await this.th.close() } catch (e) {} } }
}
module.exports = { Harness, gameHtml, formFill };
