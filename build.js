#!/usr/bin/env node
/* ===== build.js : ไฟล์หลักประกอบร่างเกม มรรคาเซียนออนไลน์ (เริ่มใช้รอบ 232) =====
   หน้าที่: ดึงไฟล์ย่อยทั้งหมดใน src/game/ และ src/modern/ มาต่อกันตามเลขลำดับ แล้วใส่ลงใน index.html (ไฟล์ที่ผู้เล่นเปิดจริง)
   เหตุที่ประกอบตอนสร้าง ไม่ใช่ตอนผู้เล่นเปิดเกม: ผู้เล่นต้องได้ทุกส่วนของเกมรุ่นเดียวกันในไฟล์เดียว กันได้ไฟล์คนละรุ่นจากแคช (กฎหมวด 31 ข้อ 2)

   วิธีใช้ (รันจากที่ไหนก็ได้ ไม่ต้องติดตั้งอะไรเพิ่ม ใช้ Node.js อย่างเดียว)
     node build.js            ประกอบร่าง: ถ้าไฟล์ย่อยเปลี่ยน จะเขียน index.html ใหม่เฉพาะส่วนโค้ดเกม และเปลี่ยนเลข ipo-build ให้เอง
     node build.js --check    ตรวจอย่างเดียว ไม่เขียนอะไร: index.html ตรงกับไฟล์ย่อยไหม ไฟล์หวงห้ามถูกแตะไหม FILE_MAP.md ครบไหม
     node build.js --no-bump  ประกอบร่างแต่ไม่เปลี่ยนเลข ipo-build
     node build.js --build 1797169778010   กำหนดเลข ipo-build เอง
     node build.js --owner-approved-lock-update "คำสั่งอนุญาตของผู้บงการ"   ใช้เฉพาะเมื่อผู้บงการสั่งอนุญาตให้แก้ไฟล์หวงห้ามแล้วเท่านั้น

   รูปแบบไฟล์ย่อย: โค้ดอยู่ระหว่างบรรทัด //#region [บล็อก เลขลำดับ] กับ //#endregion [บล็อก เลขลำดับ]
     บล็อก game   = โค้ดตัวเกม (แท็ก script id="game" ใน index.html)
     บล็อก loader = ตัวเริ่มเกม (สคริปต์ท้ายไฟล์ index.html: ตั้งค่า Firebase เข้าสู่ระบบ ซิงก์เซฟ โหลดชุดเสียง)
     บรรทัด //#include [game เลขลำดับ] ที่อยู่ไฟล์ = ดึงไฟล์นั้นทั้งไฟล์มาวาง นำหน้าด้วยคอมเมนต์ชื่อไฟล์
     นอกส่วนเหล่านี้ มีได้เฉพาะบรรทัดว่างและคอมเมนต์ที่ขึ้นต้นด้วย // (ใช้เป็นหัวอธิบายไฟล์)
   ตัวประกอบร่างไม่จัดรูป ไม่ย่อโค้ด ต่อข้อความตรงตัวทุกตัวอักษร ยกเว้นอย่างเดียว (รอบ 237 ช่องส่วนตัว):
     ทุกจุดที่ไฟล์ย่อยเขียนว่า window.__ชื่อ จะถูกเปลี่ยนเป็น PV9.__ชื่อ ตอนประกอบ
     PV9 เป็นกล่องเก็บของส่วนตัวที่ตัวเริ่มเกมสร้างไว้ คนพิมพ์คำสั่งในคอนโซลของเบราว์เซอร์มองไม่เห็นและเรียกไม่ได้
     ไฟล์ย่อยยังเขียน window.__ชื่อ ตามเดิมได้เลย ไม่ต้องเปลี่ยนวิธีเขียน
     ถ้าช่องส่วนตัวทำให้เกมมีปัญหา: เปลี่ยน PRIVATE ข้างล่างเป็น false แล้วรัน node build.js เกมจะกลับไปทำงานแบบก่อนรอบ 237 ทันที ===== */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), vm = require('vm');
const ROOT = __dirname;
const PARTS_DIR = 'src/game', INDEX = 'index.html', MAP = 'FILE_MAP.md';
const STATE = 'src/game/build-state.json', LOCKFILE = 'src/game/lock.json', TOC = 'src/game/REGIONS.md';
const LOCKED = ['src/game/security-guard.js', 'firebase.rules', 'firestore.rules'];
const BLOCKS = ['game', 'loader'];
const GAME_TAG = '<script type="text/plain" id="game">', LOADER_TAG = '<script>', END_TAG = '</script>';
/* ตัวห่อเดียวกับที่ตัวเริ่มเกมใช้ตอนสั่งโค้ดเกมทำงาน (ฟังก์ชัน start ในบล็อก loader) ใช้ตรวจไวยากรณ์เท่านั้น */
const WRAP_HEAD = '(function(){const PV9=window["_ipoPV"];const GMV=PV9.__gmv;try{delete PV9.__gmv}catch(e){PV9.__gmv=undefined}\n', WRAP_TAIL = '\n})();';
const BOOT_HEAD = 'PV9.__BT341.run((function*(){\n', BOOT_TAIL = '\n/*ipo-boot-end*/}));\n'; // รอบ 341 วงเล็บซ้อนทำให้เบราว์เซอร์แปลโค้ดรอบเดียว ไม่มีวงเล็บแปลสองรอบ (วัดได้ 313 เทียบ 183 มิลลิวินาที)
/* รอบ 237: ช่องส่วนตัว PV9 (คำอธิบายอยู่หัวไฟล์) */
const PRIVATE = true;
const PRIV_MARK = 'const PV9=Object.create(null);/*ipo-pv9*/'; // บรรทัดสร้างกล่องในตัวเริ่มเกม (src/game/security-guard.js ส่วน loader 000020) ต้องมีที่เดียว
const PRIV_KEEP = ['__proto__', '__defineGetter__', '__defineSetter__', '__lookupGetter__', '__lookupSetter__']; // ชื่อของเบราว์เซอร์เอง ไม่ย้าย
/* รอบ 239: ตัวนำหน้าของคำว่า window ต้องไม่ใช่ส่วนของชื่ออื่น (เช่น a.window หรือ mywindow) แต่ต้องยอมเครื่องหมายกระจาย ... ด้วย
   เดิมใช้ (?<![.\w$]) จุดของ ... จึงทำให้ ...window.__ชื่อ ไม่ถูกย้ายเข้าช่องส่วนตัว และตัวกันขั้นสุดท้ายใช้รูปเดียวกันจึงมองไม่เห็น
   (บั๊ก B239-01: เมนูเดินทางไกลของเรือเหาะไม่มีปลายทางข้ามทะเลไปดินแดนใจกลางบนเว็บจริง) */
const PRIV_PRE = '(?<![\\w$])(?<!(?<!\\.\\.)\\.)';
const RE_PRIV = new RegExp(PRIV_PRE + 'window\\s*\\.\\s*(__[A-Za-z0-9_$]+)', 'g');
const RE_PRIV_BAD = new RegExp(PRIV_PRE + '(?:(?:globalThis|self)\\s*(?:\\?\\s*)?\\.\\s*__[A-Za-z0-9_$]|window\\s*\\?\\s*\\.\\s*__[A-Za-z0-9_$]|(?:window|globalThis|self)\\s*(?:\\?\\s*\\.\\s*)?\\[\\s*[\'"`]__)');
/* รอบ 239 ตัวกันขั้นสุดท้าย: หลังย้ายแล้วต้องไม่เหลือ window.__ชื่อ เลยแม้จุดเดียว ไม่ว่าข้างหน้าเป็นตัวอักษรอะไร (ไม่ใช้เงื่อนไขตัวนำหน้า จะได้ไม่พลาดแบบเดิม) */
const RE_PRIV_LEFT = /window\s*(?:\?\s*)?\.\s*(__[A-Za-z0-9_$]+)/g;
function privLeft(text) { const out = []; let m; RE_PRIV_LEFT.lastIndex = 0; while ((m = RE_PRIV_LEFT.exec(text))) { if (!PRIV_KEEP.includes(m[1])) out.push(text.slice(Math.max(0, m.index - 40), m.index + m[0].length + 30).replace(/\s+/g, ' ')); } return out; }

const args = process.argv.slice(2);
const has = f => args.includes(f);
const val = f => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
const CHECK = has('--check'), NO_BUMP = has('--no-bump');
const abs = p => path.join(ROOT, p);
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const die = (code, msg) => { console.error('หยุด: ' + msg); process.exit(code); };
const ok = msg => console.log('ผ่าน: ' + msg);

/* ---------- 1) อ่านไฟล์ย่อย ---------- */
const partFiles = fs.readdirSync(abs(PARTS_DIR)).filter(f => f.endsWith('.js')).sort();
if (!partFiles.length) die(1, 'ไม่พบไฟล์ย่อยใน ' + PARTS_DIR);
const items = { game: [], loader: [] }; // {seq, file, line, kind, text|inc, raw, label}
const RE_REGION = /^\/\/#region \[(game|loader) (\d{6})( raw)?\]([^\n]*)\n([\s\S]*?)\n\/\/#endregion \[\1 \2\]$/gm;
const RE_INCLUDE = /^\/\/#include \[(game|loader) (\d{6})\] (\S+)$/gm;
for (const f of partFiles) {
  const rel = PARTS_DIR + '/' + f, src = fs.readFileSync(abs(rel), 'utf8');
  if (src.includes('\r')) die(1, rel + ' มีอักขระขึ้นบรรทัดแบบ Windows (CR) ต้องเป็น LF เท่านั้น');
  const lineAt = pos => src.slice(0, pos).split('\n').length;
  let rest = src, m;
  RE_REGION.lastIndex = 0;
  while ((m = RE_REGION.exec(src))) {
    items[m[1]].push({ seq: m[2], file: rel, line: lineAt(m.index), kind: 'region', text: m[5], raw: !!m[3], label: m[4].trim() });
  }
  RE_INCLUDE.lastIndex = 0;
  while ((m = RE_INCLUDE.exec(src))) {
    items[m[1]].push({ seq: m[2], file: rel, line: lineAt(m.index), kind: 'include', inc: m[3], label: 'ดึงไฟล์ ' + m[3] });
  }
  rest = src.replace(RE_REGION, '').replace(RE_INCLUDE, '');
  rest.split('\n').forEach((ln, k) => {
    const t = ln.trim();
    if (t && (!t.startsWith('//') || t.startsWith('//#'))) die(1, rel + ' มีข้อความนอกส่วน //#region (จะไม่ถูกประกอบเข้าเกม) หรือเครื่องหมายแบ่งส่วนเสีย: ' + JSON.stringify(t.slice(0, 80)));
  });
}

/* ---------- 2) ประกอบแต่ละบล็อกตามเลขลำดับ ---------- */
const includeFiles = [];
function assemble(block) {
  const list = items[block].slice().sort((a, b) => a.seq < b.seq ? -1 : a.seq > b.seq ? 1 : 0);
  for (let i = 1; i < list.length; i++) if (list[i].seq === list[i - 1].seq) die(1, 'เลขลำดับซ้ำ [' + block + ' ' + list[i].seq + '] ใน ' + list[i - 1].file + ' และ ' + list[i].file);
  if (!list.length) die(1, 'ไม่มีส่วนของบล็อก ' + block);
  const out = [];
  for (const it of list) {
    if (it.kind === 'include') {
      const p = abs(it.inc);
      if (!fs.existsSync(p)) die(1, 'ไม่พบไฟล์ที่ //#include อ้างถึง: ' + it.inc + ' (อ้างจาก ' + it.file + ' บรรทัด ' + it.line + ')');
      let t = fs.readFileSync(p, 'utf8');
      if (t.includes('\r')) die(1, it.inc + ' มีอักขระ CR');
      if (!t.endsWith('\n')) t += '\n';
      it.text = '/* ---- ' + it.inc + ' ---- */\n' + t;
      it.body = t;
      includeFiles.push(it.inc);
    }
    out.push(it.text);
  }
  /* รอบ 341 (B341-01): โค้ดเกมเริ่มทีละช่วง หน้าเว็บไม่ค้าง: ห่อด้วยฟังก์ชันที่พักได้ และใส่จุดพักระหว่างส่วนทุกส่วน ตัวเดินอยู่ที่ src/game/boot-slice.js
     เขียน yield 0; ไม่ใช่ yield; เพราะถ้าจุดพักไปตกในฟังก์ชันธรรมดา ไวยากรณ์จะผิดทันที ไม่หลุดไปพังตอนผู้เล่นเปิด   ป้าย ipo-boot-end คือที่ที่ชุดทดสอบใส่ตัวช่วย */
  if (block === 'game') return { list, text: BOOT_HEAD + out.map((t, i) => i && !list[i].raw && !list[i - 1].raw ? '\nyield 0;\n' + t : t).join('') + BOOT_TAIL };
  return { list, text: out.join('') };
}
const built = {}, privN = {};
for (const b of BLOCKS) {
  built[b] = assemble(b);
  privN[b] = 0;
  const bad = RE_PRIV_BAD.exec(built[b].text);
  if (bad) die(1, 'บล็อก ' + b + ' เรียกชื่อของเกมบนหน้าต่างด้วยรูปที่ตัวประกอบร่างย้ายเข้าช่องส่วนตัวไม่ได้: ' + JSON.stringify(built[b].text.slice(bad.index, bad.index + 60)) + ' ให้เขียนเป็น window.__ชื่อ ตรงๆ');
  if (PRIVATE) built[b].text = built[b].text.replace(RE_PRIV, (m, nm) => { if (PRIV_KEEP.includes(nm)) return m; privN[b]++; return 'PV9.' + nm; });
}
if (built.loader.text.split(PRIV_MARK).length !== 2) die(1, 'ตัวเริ่มเกมต้องมีบรรทัดสร้างช่องส่วนตัว ' + PRIV_MARK + ' หนึ่งที่พอดี (ส่วน loader 000020)');
if (PRIVATE) for (const b of BLOCKS) { const left = privLeft(built[b].text); if (left.length) die(1, 'บล็อก ' + b + ' ยังมี window.__ชื่อ เหลือหลังย้ายเข้าช่องส่วนตัว ' + left.length + ' จุด (ชื่อที่เหลือจะหาไม่เจอบนเว็บจริง ระบบนั้นจะเสียเงียบๆ) จุดแรก: ' + JSON.stringify(left[0]) + ' ให้เขียนเป็น window.__ชื่อ ตรงๆ ที่ไม่ได้ต่อจากชื่ออื่น'); }

/* ---------- 3) ตรวจไวยากรณ์และข้อห้าม ---------- */
function syntax(code, what) {
  try { new vm.Script(code, { filename: what }); } catch (e) { die(1, 'ไวยากรณ์ผิดใน ' + what + ': ' + (e && e.message) + (e && e.stack ? '\n' + String(e.stack).split('\n').slice(0, 4).join('\n') : '')); }
}
for (const b of BLOCKS) {
  if (/<\/script/i.test(built[b].text)) die(1, 'บล็อก ' + b + ' มีข้อความปิดแท็ก script อยู่ในโค้ด (จะทำให้หน้าเว็บพัง)');
  for (const it of built[b].list) {
    if (it.raw) continue;
    syntax('(async function(){' + (it.kind === 'include' ? it.body : it.text) + '\n})', it.kind === 'include' ? it.inc : it.file + ' ส่วน [' + b + ' ' + it.seq + '] บรรทัด ' + it.line);
  }
}
syntax(WRAP_HEAD + built.game.text + WRAP_TAIL, 'โค้ดเกมทั้งก้อนหลังประกอบ');
syntax(built.loader.text, 'ตัวเริ่มเกมทั้งก้อนหลังประกอบ');

/* ---------- 4) ไฟล์หวงห้าม ---------- */
const lock = fs.existsSync(abs(LOCKFILE)) ? JSON.parse(fs.readFileSync(abs(LOCKFILE), 'utf8')) : { files: {}, history: [] };
const lockNow = {};
for (const f of LOCKED) { if (!fs.existsSync(abs(f))) die(2, 'ไฟล์หวงห้ามหายไป: ' + f + ' (ห้ามลบ ดู CLAUDE.md)'); lockNow[f] = sha(fs.readFileSync(abs(f))); }
const lockDiff = LOCKED.filter(f => lock.files[f] !== lockNow[f]);
const approve = val('--owner-approved-lock-update');
if (lockDiff.length) {
  if (has('--owner-approved-lock-update') && !CHECK) {
    if (!approve || approve.startsWith('--') || approve.trim().length < 8) die(2, 'ต้องใส่ข้อความคำสั่งอนุญาตของผู้บงการต่อท้าย --owner-approved-lock-update (อย่างน้อย 8 ตัวอักษร)');
    lock.history = (lock.history || []).concat([{ at: new Date().toISOString(), reason: approve.trim(), changed: lockDiff.map(f => ({ file: f, from: lock.files[f] || null, to: lockNow[f] })) }]);
    lock.files = lockNow;
    lock._note = 'ลายนิ้วมือ SHA-256 ของไฟล์หวงห้าม สร้างโดย build.js ห้ามแก้ด้วยมือ ทุกครั้งที่เปลี่ยนต้องมีคำสั่งอนุญาตของผู้บงการบันทึกใน history';
    fs.writeFileSync(abs(LOCKFILE), JSON.stringify(lock, null, 1) + '\n');
    console.log('บันทึกลายนิ้วมือไฟล์หวงห้ามใหม่ ตามคำสั่งอนุญาต: ' + approve.trim());
  } else {
    die(2, 'ไฟล์หวงห้ามถูกเปลี่ยนโดยไม่มีการอนุญาต: ' + lockDiff.join(', ') +
      '\n      กฎเหล็ก (CLAUDE.md): ห้ามแก้ ลบ หรือแตะต้องไฟล์เหล่านี้ เว้นแต่ผู้บงการสั่งอนุญาตเฉพาะเจาะจง' +
      '\n      ถ้าไม่ได้ตั้งใจ: คืนไฟล์ด้วย git checkout -- ' + lockDiff.join(' ') +
      '\n      ถ้าผู้บงการสั่งอนุญาตแล้ว: node build.js --owner-approved-lock-update "คัดคำสั่งอนุญาตของผู้บงการมาใส่"');
  }
} else if (has('--owner-approved-lock-update')) console.log('ไฟล์หวงห้ามไม่ได้เปลี่ยน ไม่มีอะไรต้องบันทึก');

/* ---------- 5) FILE_MAP.md ต้องรู้จักทุกไฟล์ ---------- */
if (!fs.existsSync(abs(MAP))) die(1, 'ไม่พบ ' + MAP + ' ที่หน้าแรกของคลัง');
const mapText = fs.readFileSync(abs(MAP), 'utf8');
const mustList = partFiles.map(f => f).concat(includeFiles.map(f => path.basename(f)), LOCKED.map(f => path.basename(f)), ['build.js', 'CLAUDE.md', 'update-why.txt']);
const missing = [...new Set(mustList)].filter(n => !mapText.includes(n));
if (missing.length) die(1, MAP + ' ยังไม่มีชื่อไฟล์: ' + missing.join(', ') + ' (กฎเหล็ก: เพิ่มหรือเปลี่ยนชื่อไฟล์ต้องอัปเดต FILE_MAP.md ทุกครั้ง)');

/* ---------- 5ข) เหตุผลของการอัปเดต (รอบ 279 กฎเหล็กข้อ 26) ----------
   อยู่ที่ src/game/update-why.txt ใส่ที่หัว index.html บรรทัดก่อน ipo-build เกมที่ผู้เล่นเปิดค้างอยู่อ่านจากตรงนี้ตอนเจอรุ่นใหม่ แล้วบอกตอนนับถอยหลังว่ารีเซ็ตเพราะอะไร */
const WHYF = PARTS_DIR + '/update-why.txt';
const why = (() => {
  if (!fs.existsSync(abs(WHYF))) die(1, 'ไม่พบ ' + WHYF + ' ต้องบอกเหตุผลของการอัปเดตทุกครั้ง (กฎเหล็กข้อ 26)');
  const L = fs.readFileSync(abs(WHYF), 'utf8').split('\n').map(l => l.trim()).filter(l => l && l[0] !== '#');
  if (L.length !== 1) die(1, WHYF + ' ต้องมีเหตุผลบรรทัดเดียว ตอนนี้มี ' + L.length + ' บรรทัด');
  if (L[0].length < 8 || L[0].length > 80 || /[<>&"'\\]/.test(L[0]) || !/[\u0e01-\u0e2e]/.test(L[0]) || /^เพราะ/.test(L[0])) die(1, WHYF + ' เหตุผลต้องเป็นภาษาไทย 8 ถึง 80 ตัวอักษร ไม่มีเครื่องหมายคำพูดหรือวงเล็บแหลม และไม่ต้องขึ้นต้นด้วยคำว่า เพราะ');
  return L[0];
})();
const whyIn = () => { const m = /<meta name="ipo-why" content="([^"]*)">\n<meta name="ipo-build" /.exec(html.slice(0, 4000).toString('utf8')); return m ? m[1] : null; };
/* รอบ 301: ที่อยู่เซิร์ฟเวอร์ที่หัว index.html (บรรทัดถัดจากเลขรุ่น) สคริปต์ต้นหน้าใช้ส่งสัญญาณว่าหน้านี้เริ่มโหลดแล้ว ก่อนที่ตัวเริ่มเกมท้ายไฟล์จะโหลดถึง
   คัดจากจุดตั้งเดียวในตัวเริ่มเกม (บรรทัดที่ลงท้ายด้วยเครื่องหมาย ipo-th267) ห้ามแก้ที่ index.html ตรงๆ ไม่ตรงกัน --check ไม่ผ่าน ตัวเริ่มเกมไม่มีจุดตั้ง (ไฟล์ทดสอบของตัวประกอบร่าง) = ไม่ทำอะไร */
const thSrc = () => { const m = /const TH267_URL='([A-Za-z0-9:\/.-]*)';\/\*ipo-th267\*\//.exec(built.loader ? built.loader.text : ''); return m ? m[1] : null; };
const thIn = () => { const m = /<meta name="ipo-build" content="\d+">\n<meta name="ipo-th" content="([^"]*)">/.exec(html.slice(0, 4000).toString('latin1')); return m ? m[1] : null; };

/* ---------- 6) เทียบกับ index.html ---------- */
let html = fs.readFileSync(abs(INDEX));
/* รอบ 406: ชุดเสียงหลักเป็นไฟล์แยก (sfxm*.bin กับรายการใน src/soundpack) ก้อน sfxm sfxpack muspack ใน index.html มีแต่รายการ
   เจอเนื้อเสียงฝังอยู่ (ตัวฝังเสียงเพิ่งใส่ หรือรวมงานแล้วได้ index.html แบบเก่า) ย้ายออกเป็นชุดใหม่ให้เอง รายละเอียดอยู่หัวไฟล์ tools/soundpack.js ไม่มีก้อน sfxpack (ไฟล์ทดสอบของตัวประกอบร่าง) = ไม่ทำอะไร */
let sndNew = false, SP = null;
if (html.indexOf('<script type="application/json" id="sfxpack">') >= 0) {
  const f = path.join(__dirname, 'tools/soundpack.js'); if (!fs.existsSync(f)) die(1, 'ไม่พบ tools/soundpack.js ตัวจัดการชุดเสียงหลัก'); SP = require(f);
  if (!CHECK) try {
    const r = SP.absorb(abs('.'), html), h = SP.apply(abs('.'), html); sndNew = !h.equals(html); html = h;
    if (r.files.length) console.log('ย้ายเสียงออกจาก index.html แล้ว: ใหม่ ' + r.add.length + ' เปลี่ยน ' + r.rep.length + ' แก้ความยาวหรือจุดวน ' + r.meta.length + ' เหมือนเดิม ' + r.same + ' ไฟล์ใหม่ ' + r.files.join(' ') + ' (ต้องคอมมิตไฟล์ .bin กับ src/soundpack ด้วย)');
    const bad = SP.check(abs('.'), html); if (bad.length) die(1, 'ชุดเสียงหลักไม่ผ่าน ' + bad.length + ' ข้อ ' + bad.slice(0, 4).join(' / '));
  } catch (e) { die(1, 'จัดชุดเสียงหลักไม่ได้ ' + e.message); }
}
function locate(buf) {
  const gt = Buffer.from(GAME_TAG), et = Buffer.from(END_TAG);
  const gi = buf.indexOf(gt); if (gi < 0 || buf.indexOf(gt, gi + 1) >= 0) die(1, 'หาแท็กโค้ดเกมใน index.html ไม่เจอ หรือเจอมากกว่าหนึ่งที่');
  const gs = gi + gt.length, ge = buf.indexOf(et, gs);
  const li = buf.lastIndexOf(Buffer.from(LOADER_TAG)); if (li < ge) die(1, 'หาสคริปต์ตัวเริ่มเกมท้าย index.html ไม่เจอ');
  const ls = li + LOADER_TAG.length, le = buf.indexOf(et, ls);
  if (ge < 0 || le < 0) die(1, 'แท็ก script ใน index.html ไม่ปิด');
  return { game: [gs, ge], loader: [ls, le] };
}
const pos = locate(html);
const state = fs.existsSync(abs(STATE)) ? JSON.parse(fs.readFileSync(abs(STATE), 'utf8')) : null;
const cur = {}, neu = {}, changed = [];
for (const b of BLOCKS) {
  cur[b] = html.slice(pos[b][0], pos[b][1]);
  neu[b] = Buffer.from(built[b].text, 'utf8');
  if (!cur[b].equals(neu[b])) changed.push(b);
}
function firstDiff(a, b) { const n = Math.min(a.length, b.length); let i = 0; while (i < n && a[i] === b[i]) i++; return i; }
const info = b => built[b].list.length + ' ส่วน ' + built[b].text.length + ' ตัวอักษร sha256 ' + sha(neu[b]).slice(0, 16);

/* ---------- 7) สารบัญส่วน (REGIONS.md) ---------- */
function tocText() {
  const L = ['# สารบัญส่วนของโค้ดเกม (สร้างอัตโนมัติโดย build.js ห้ามแก้ด้วยมือ)', '',
    'เรียงตามลำดับการทำงานจริงในเกม ใช้หาว่าโค้ดเรื่องไหนอยู่ไฟล์ไหน บรรทัดไหน แล้วเปิดอ่านเฉพาะช่วงนั้น', ''];
  for (const b of BLOCKS) {
    L.push('## บล็อก ' + b + (b === 'game' ? ' (โค้ดตัวเกม)' : ' (ตัวเริ่มเกมท้าย index.html)'), '', '| ลำดับ | ไฟล์ | บรรทัด | ขนาด | เรื่อง |', '|---|---|---|---|---|');
    for (const it of built[b].list) L.push('| ' + it.seq + ' | ' + (it.kind === 'include' ? it.inc : it.file.replace(PARTS_DIR + '/', '')) + ' | ' + (it.kind === 'include' ? 'ทั้งไฟล์' : it.line) + ' | ' + (it.text.length >= 1000 ? Math.round(it.text.length / 1000) + 'K' : it.text.length) + ' | ' + it.label.replace(/\|/g, '/') + ' |');
    L.push('');
  }
  return L.join('\n');
}
function writeIfChanged(rel, text) { const p = abs(rel); if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== text) { fs.writeFileSync(p, text); return true; } return false; }

if (CHECK) {
  let bad = 0;
  for (const b of BLOCKS) {
    if (changed.includes(b)) { bad++; const i = firstDiff(cur[b], neu[b]); console.error('ไม่ตรง: บล็อก ' + b + ' ใน index.html ต่างจากไฟล์ย่อย เริ่มต่างที่ไบต์ ' + i + '\n   index.html: ' + JSON.stringify(cur[b].slice(Math.max(0, i - 40), i + 60).toString('utf8')) + '\n   ไฟล์ย่อย : ' + JSON.stringify(neu[b].slice(Math.max(0, i - 40), i + 60).toString('utf8'))); }
    else ok('บล็อก ' + b + ' ใน index.html ตรงกับไฟล์ย่อยทุกไบต์ (' + info(b) + ')');
    if (state && state[b] && state[b].sha256 !== sha(cur[b])) { bad++; console.error('ไม่ตรง: บล็อก ' + b + ' ใน index.html ไม่ใช่ผลของการประกอบร่างครั้งล่าสุด (มีคนแก้ index.html ตรงๆ หรือยังไม่ได้รัน node build.js)'); }
  }
  if (whyIn() !== why) { bad++; console.error('ไม่ตรง: เหตุผลของการอัปเดตที่หัว index.html ไม่ตรงกับ ' + WHYF + ' รัน node build.js'); } else ok('เหตุผลของการอัปเดต: ' + why);
  if (thSrc() !== null) { if (thIn() !== thSrc()) { bad++; console.error('ไม่ตรง: ที่อยู่เซิร์ฟเวอร์ที่หัว index.html ไม่ตรงกับจุดตั้งในตัวเริ่มเกม รัน node build.js'); } else ok('ที่อยู่เซิร์ฟเวอร์ที่หัว index.html ตรงกับจุดตั้งในตัวเริ่มเกม'); }
  if (SP) { const L = SP.check(abs('.'), html); if (L.length) { bad++; L.slice(0, 10).forEach(x => console.error('ไม่ตรง: ชุดเสียงหลัก ' + x)); } else ok('ชุดเสียงหลักตรงกับรายการทุกไบต์ ไม่มีเนื้อเสียงฝังใน index.html'); }
  if (!state) { bad++; console.error('ไม่พบ ' + STATE); }
  if (fs.existsSync(abs(TOC)) && fs.readFileSync(abs(TOC), 'utf8') !== tocText()) console.log('หมายเหตุ: ' + TOC + ' ยังไม่ตรงกับไฟล์ย่อย รัน node build.js เพื่อสร้างใหม่');
  ok('ไฟล์หวงห้าม ' + LOCKED.length + ' ไฟล์ ลายนิ้วมือตรง / FILE_MAP.md มีชื่อไฟล์ครบ ' + new Set(mustList).size + ' ไฟล์ / ไวยากรณ์ทุกส่วนถูกต้อง');
  if (bad) die(1, 'ตรวจไม่ผ่าน ' + bad + ' ข้อ');
  console.log('ตรวจผ่านทั้งหมด');
  process.exit(0);
}

/* ---------- 8) เขียน index.html เมื่อไฟล์ย่อยเปลี่ยน ---------- */
const meta = () => { const m = /<meta name="ipo-build" content="(\d+)">/.exec(html.slice(0, 4000).toString('latin1')); return m ? m[1] : ''; };
if (changed.length || sndNew) {
  if (!state) die(3, 'index.html ไม่ตรงกับไฟล์ย่อย และยังไม่มี ' + STATE + ' จึงไม่รู้ว่าฝั่งไหนคือของจริง ห้ามเขียนทับ');
  for (const b of BLOCKS) if (state[b].sha256 !== sha(cur[b])) die(3, 'บล็อก ' + b + ' ใน index.html ถูกแก้ตรงๆ หลังการประกอบร่างครั้งล่าสุด ถ้าประกอบตอนนี้งานที่แก้ใน index.html จะหาย' +
    '\n      ให้ย้ายการแก้นั้นไปไว้ในไฟล์ย่อยก่อน (ดูจุดต่างด้วย node build.js --check) หรือคืน index.html ด้วย git checkout -- index.html แล้วรันใหม่');
  const order = BLOCKS.slice().sort((a, b) => pos[b][0] - pos[a][0]); // แทนจากท้ายไฟล์ก่อน ตำแหน่งจะไม่เลื่อน
  for (const b of order) html = Buffer.concat([html.slice(0, pos[b][0]), neu[b], html.slice(pos[b][1])]);
  let bump = '';
  if (!NO_BUMP) {
    bump = String(val('--build') || Date.now());
    if (!/^\d{13}$/.test(bump)) die(1, 'เลข ipo-build ต้องเป็นตัวเลข 13 หลัก');
    const old = meta(); if (!old) die(1, 'หา meta ipo-build ใน index.html ไม่เจอ');
    const tag = Buffer.from('<meta name="ipo-build" content="' + old + '">'), at = html.indexOf(tag);
    html = Buffer.concat([html.slice(0, at), Buffer.from('<meta name="ipo-build" content="' + bump + '">'), html.slice(at + tag.length)]);
  }
  const p2 = locate(html);
  for (const b of BLOCKS) if (!html.slice(p2[b][0], p2[b][1]).equals(neu[b])) die(1, 'ตรวจซ้ำหลังประกอบไม่ผ่าน (บล็อก ' + b + ') ไม่ได้เขียนไฟล์');
  const tmp = abs(INDEX + '.tmp-build'); fs.writeFileSync(tmp, html); fs.renameSync(tmp, abs(INDEX));
  console.log('ประกอบร่างแล้ว: เขียน index.html ใหม่ ' + html.length + ' ไบต์ บล็อกที่เปลี่ยน: ' + changed.concat(sndNew ? ['รายการเสียง'] : []).join(', ') + (bump ? ' / ipo-build ใหม่ ' + bump : ' / ไม่เปลี่ยน ipo-build'));
} else console.log('index.html ตรงกับไฟล์ย่อยอยู่แล้ว ไม่ต้องเขียนใหม่');
if (whyIn() !== why) { // เหตุผลใหม่: เอาบรรทัดเดิมออกแล้วใส่บรรทัดใหม่ก่อนเลขรุ่น
  let h = html.slice(0, 4000).toString('latin1'); const old = /<meta name="ipo-why" [^>]*>\n?/.exec(h); if (old) html = Buffer.concat([html.slice(0, old.index), html.slice(old.index + old[0].length)]);
  h = html.slice(0, 4000).toString('latin1'); const at = h.indexOf('<meta name="ipo-build" '); if (at < 0) die(1, 'หา meta ipo-build ใน index.html ไม่เจอ');
  html = Buffer.concat([html.slice(0, at), Buffer.from('<meta name="ipo-why" content="' + why + '">\n', 'utf8'), html.slice(at)]); if (whyIn() !== why) die(1, 'ใส่เหตุผลของการอัปเดตไม่สำเร็จ ไม่ได้เขียนไฟล์');
  const tmp = abs(INDEX + '.tmp-build'); fs.writeFileSync(tmp, html); fs.renameSync(tmp, abs(INDEX)); console.log('ใส่เหตุผลของการอัปเดตแล้ว: ' + why);
}
if (thSrc() !== null && thIn() !== thSrc()) { // รอบ 301: เอาบรรทัดเดิมออกแล้วใส่บรรทัดใหม่ถัดจากเลขรุ่น
  let h = html.slice(0, 4000).toString('latin1'); const old = /<meta name="ipo-th" [^>]*>\n?/.exec(h); if (old) html = Buffer.concat([html.slice(0, old.index), html.slice(old.index + old[0].length)]);
  h = html.slice(0, 4000).toString('latin1'); const m = /<meta name="ipo-build" content="\d+">\n/.exec(h); if (!m) die(1, 'หา meta ipo-build ใน index.html ไม่เจอ');
  html = Buffer.concat([html.slice(0, m.index + m[0].length), Buffer.from('<meta name="ipo-th" content="' + thSrc() + '">\n'), html.slice(m.index + m[0].length)]); if (thIn() !== thSrc()) die(1, 'ใส่ที่อยู่เซิร์ฟเวอร์ที่หัว index.html ไม่สำเร็จ ไม่ได้เขียนไฟล์');
  const tmp = abs(INDEX + '.tmp-build'); fs.writeFileSync(tmp, html); fs.renameSync(tmp, abs(INDEX)); console.log('ใส่ที่อยู่เซิร์ฟเวอร์ที่หัว index.html แล้ว');
}
const st2 = { _note: 'สถานะการประกอบร่างครั้งล่าสุด สร้างโดย build.js ห้ามแก้ด้วยมือ ใช้กันการแก้ index.html ตรงๆ แล้วถูกเขียนทับ', ipoBuild: meta() };
for (const b of BLOCKS) st2[b] = { sha256: sha(neu[b]), bytes: neu[b].length, chars: built[b].text.length, parts: built[b].list.length };
if (writeIfChanged(STATE, JSON.stringify(st2, null, 1) + '\n')) console.log('บันทึก ' + STATE);
if (writeIfChanged(TOC, tocText())) console.log('สร้างสารบัญส่วน ' + TOC);
for (const b of BLOCKS) ok('บล็อก ' + b + ': ' + info(b) + (PRIVATE ? ' / ย้ายเข้าช่องส่วนตัว ' + privN[b] + ' จุด' : ' / ช่องส่วนตัวปิดอยู่'));
ok('ไฟล์หวงห้าม ' + LOCKED.length + ' ไฟล์ ลายนิ้วมือตรง / FILE_MAP.md ครบ / ไวยากรณ์ถูกต้อง');
