// ตัวส่องคอนโซล (สร้างหลังลงเว็บรอบ 196 วันที่ 1 ธ.ค. 2569) เปิดไฟล์เกมแบบเดียวกับหน้าเว็บจริง (ไม่ฉีดตัวช่วยทดสอบ ที่อยู่ github.io เดียวกัน)
// เก็บข้อความคอนโซลทุกระดับ ข้อความที่เบราว์เซอร์สร้างเอง (CDP Log) Issues (CDP Audits) คำขอที่ล้มเหลว และคำขอออกนอกเว็บ
// ใช้: node p197.js <index.html> [real|harness] [login] [วินาทีหน้าเข้าสู่ระบบ] [วินาทีหลังเข้าเกม]
// รอบ 204: ผลเขียนลงโฟลเดอร์ที่กำหนดด้วย P197_OUT (ไม่กำหนดใช้ /home/claude/out) และชื่อไฟล์ผลมีป้าย P197_TAG ต่อท้าย เพื่อเทียบไฟล์สองรุ่นได้
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const { Hub } = require('./ffb/hub');
// รอบ 267 ขั้นที่ 3 ส่วนที่ 2ค: ไฟล์เกมรุ่นที่ทุกเครื่องใช้เซิร์ฟเวอร์ไทย ตัวส่องเปิดเซิร์ฟเวอร์ไทยของชุดทดสอบในเครื่องนี้ แล้วใส่ที่อยู่ทดสอบแทนที่อยู่เครื่องจริงในไฟล์เกม ห้ามให้ตัวส่องต่อเครื่องจริง (ตั้ง IPO_TH=0 = ที่อยู่ว่าง ใช้ฐานข้อมูลจำลองของ Firebase แบบเดิม)
const TH = require('./r267/thmode');
const CLIENT = fs.readFileSync(path.join(__dirname, 'ffb/client.js'), 'utf8');
const MODS = { 'firebase-app.js': 'app', 'firebase-auth.js': 'auth', 'firebase-firestore.js': 'fs', 'firebase-database.js': 'db' };
const FILE = process.argv[2] || '/home/claude/wongtragoon/index.html';
const MODE = process.argv[3] || 'real';
const LOGIN = process.argv[4] === 'login';
const W1 = +(process.argv[5] || 20) * 1000, W2 = +(process.argv[6] || 30) * 1000;
const ASSET = process.env.IPO_DIR || '/home/claude/wongtragoon';/* รอบ 206: อ่านโฟลเดอร์เกมจากตัวแปร IPO_DIR ได้ เหมือน ffb/harness.js */
const OUTDIR = process.env.P197_OUT || '/home/claude/out', TAG = process.env.P197_TAG ? '_' + process.env.P197_TAG : '';
const HOST = 'https://wongtragoon11.github.io/';
const BASE = HOST + 'wongtragoon/';
const CT = { '.js': 'application/javascript; charset=utf-8', '.html': 'text/html; charset=utf-8', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.bin': 'application/octet-stream', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json', '.md': 'text/markdown; charset=utf-8' };
(async () => {
  const hub = new Hub();
  const args = MODE === 'harness' ? ['--autoplay-policy=no-user-gesture-required', '--no-sandbox', '--disable-gpu', '--mute-audio'] : ['--no-sandbox', '--disable-gpu'];
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args });
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 800 } });
  await ctx.exposeBinding('__ffb', (src, op, a) => hub.handle(src.page, op, a));
  await ctx.addInitScript(CLIENT);
  let html = fs.readFileSync(FILE, 'utf8'), THX = null;
  if (process.env.IPO_TH === '0') html = TH.blank(html); else if (TH.marked(html)) { html = TH.html(html); THX = { hub, html }; THX.th = await TH.boot(THX); }
  if (TH.real(html)) throw new Error('p197: ไฟล์เกมยังมีที่อยู่เซิร์ฟเวอร์จริง ห้ามเปิด');
  const ev = [], ext = [];
  let phase = 'login-page';
  const T0 = Date.now();
  const rec = (kind, text, where) => ev.push({ t: ((Date.now() - T0) / 1000).toFixed(1), phase, kind, text: String(text).replace(/\s+/g, ' ').slice(0, 600), where: where || '' });
  const modCache = {};
  await ctx.route('**/*', async route => {
    const req = route.request(); const u = req.url();
    if (u.startsWith(HOST)) {
      const p = u.slice(HOST.length).split('?')[0].split('#')[0];
      if (p === 'wongtragoon/' || p === 'wongtragoon/index.html') return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html });
      if (p.startsWith('wongtragoon/')) {
        const rel = decodeURIComponent(p.slice('wongtragoon/'.length));
        // จำลองเน็ตสะดุดครั้งแรก: FAILONCE=ชื่อไฟล์ ตัดการโหลดไฟล์นั้นครั้งแรกครั้งเดียว
        if (process.env.FAILONCE && rel === process.env.FAILONCE && !global.__failed) { global.__failed = 1; rec('simulated-drop', u); return route.abort('connectionreset'); }
        const f = path.join(ASSET, rel);
        if (!rel.includes('..') && fs.existsSync(f) && fs.statSync(f).isFile()) return route.fulfill({ status: 200, body: fs.readFileSync(f), contentType: CT[path.extname(f).toLowerCase()] || 'application/octet-stream', headers: { 'Access-Control-Allow-Origin': '*' } });
      }
      rec('served404', u);
      return route.fulfill({ status: 404, contentType: 'text/html; charset=utf-8', body: '<!DOCTYPE html><title>Page not found</title><p>404</p>' });
    }
    const m = /gstatic\.com\/firebasejs\/[^/]+\/(firebase-[a-z]+\.js)/.exec(u);
    if (m && MODS[m[1]]) {
      const k = MODS[m[1]];
      if (!modCache[k]) { const pg = req.frame().page(); modCache[k] = await pg.evaluate(kk => Object.keys(window.__FFB[kk]), k).then(ks => `const M=window.__FFB.${k};\nexport const {${ks.join(',')}}=M;\nexport default M;`); }
      return route.fulfill({ status: 200, contentType: 'application/javascript', body: modCache[k], headers: { 'Access-Control-Allow-Origin': '*' } });
    }
    ext.push(phase + ' ' + req.resourceType() + ' ' + u.slice(0, 200));
    return route.abort();
  });
  if (THX) await TH.attach(THX, ctx);
  const page = await ctx.newPage();
  /* รอบ 281 (B281-08 เรื่องเดียวกับ B263-03 B267-05 B268-12): คำเตือนเวลาคิดของอสูรเดินเตร่ขึ้นกับความเร็วเครื่องทดสอบ แยกชนิดเป็น speedwarn ด่านไม่ใช้ตัดสิน ข้อความอื่นนับครบเหมือนเดิม */
  const ROAM = /อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/;
  page.on('console', m => { const l = m.location() || {}; rec((ROAM.test(m.text()) ? 'speedwarn.' : 'console.') + m.type(), m.text(), (l.url || '').slice(-50) + ':' + l.lineNumber + ':' + l.columnNumber); });
  page.on('pageerror', e => rec('pageerror', e && e.stack || e));
  page.on('requestfailed', r => rec('requestfailed', r.url().slice(0, 200) + ' ' + ((r.failure() || {}).errorText || '')));
  page.on('response', r => { if (r.status() >= 400) rec('http' + r.status(), r.url().slice(0, 200)); });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Log.enable');
  cdp.on('Log.entryAdded', e => rec('log.' + e.entry.source + '.' + e.entry.level, e.entry.text, (e.entry.url || '').slice(-60) + (e.entry.lineNumber != null ? ':' + e.entry.lineNumber : '')));
  const descNode = async id => { try { await cdp.send('DOM.getDocument', { depth: -1 }); const r = await cdp.send('DOM.describeNode', { backendNodeId: id }); const n = r.node || {}; return n.nodeName + ' ' + JSON.stringify(n.attributes || []); } catch (e) { return 'describe failed ' + e.message; } };
  try { await cdp.send('Audits.enable'); cdp.on('Audits.issueAdded', async e => { const d = e.issue.details || {}; const g = d.genericIssueDetails || {}; const nd = g.violatingNodeId ? await descNode(g.violatingNodeId) : ''; rec('issue.' + e.issue.code, JSON.stringify(d), nd); }); } catch (e) { rec('note', 'Audits.enable failed ' + e.message); }
  await page.goto(BASE);
  await page.waitForTimeout(W1);
  rec('note', 'login form visible: ' + await page.evaluate(() => { const s = document.querySelector('#login'); return !!s && !s.hidden; }));
  rec('note', 'sound packs: ' + await page.evaluate(() => { const a = window.__SFXX || {}, b = window.__SFXX189 || {}; return JSON.stringify({ x188: { ok: a.ok, from: a.from, miss: a.miss }, x189: { ok: b.ok, bedok: b.bedok, packs: (b.man && b.man.packs || []).length, loaded: (b.blob || []).filter(Boolean).length, from: b.from, miss: b.miss } }); }));
  if (LOGIN) {
    phase = 'after-login';
    await page.fill('#l_name', 'ส่องคอนโซล'); await page.fill('#l_mail', 'probe@test.x'); await page.fill('#l_pass', 'pass1234');
    const sx = await page.$('input[name="l_sex"][value="m"]'); if (sx) await sx.check();
    await page.click('#l_new');
    try { await page.waitForFunction(() => window.__GAME_OK, null, { timeout: 120000 }); rec('note', 'game ok'); } catch (e) { rec('note', 'game did not start: ' + e.message.slice(0, 200)); }
    await page.waitForTimeout(W2);
    // กดปุ่มจริงหนึ่งครั้ง ให้ระบบเสียงได้ท่าทางผู้ใช้ (เหมือนผู้เล่นจริงที่เริ่มกดเล่น)
    phase = 'after-keypress';
    await page.keyboard.press('ArrowDown'); await page.waitForTimeout(5000);
  }
  const out = { file: FILE, mode: MODE, events: ev, external: ext };
  fs.mkdirSync(OUTDIR, { recursive: true });
  fs.writeFileSync(path.join(OUTDIR, 'p197_' + MODE + (LOGIN ? '_login' : '') + TAG + '.json'), JSON.stringify(out, null, 1));
  const cnt = {};
  ev.forEach(e => { const k = e.phase + ' ' + e.kind; cnt[k] = (cnt[k] || 0) + 1; });
  console.log('COUNTS', JSON.stringify(cnt, null, 1));
  console.log('EXTERNAL', JSON.stringify([...new Set(ext)], null, 1));
  await browser.close(); if (THX) { try { await THX.th.close() } catch (e) { } }
  process.exit(0);
})().catch(e => { console.error('CRASH', e); process.exit(1); });
