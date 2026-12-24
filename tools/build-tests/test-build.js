#!/usr/bin/env node
/* ชุดทดสอบของไฟล์หลักประกอบร่าง build.js (รอบ 232 เพิ่มข้อ 27 ถึง 31 ของช่องส่วนตัวในรอบ 239 ข้อ 32 ถึง 34 เหตุผลของการอัปเดตในรอบ 279 ข้อ 35 กับ 36 ที่อยู่เซิร์ฟเวอร์ที่หัวไฟล์ในรอบ 301) ไม่ได้ถูกโหลดโดยตัวเกม
   ใช้: node tools/build-tests/test-build.js   (ทำงานในโฟลเดอร์ชั่วคราว ไม่แตะไฟล์จริงในคลัง)
   ทุกข้อคัดลอกไฟล์ที่ต้องใช้ไปโฟลเดอร์ชั่วคราว แก้ตามสถานการณ์ แล้วดูว่า build.js ทำถูกไหม */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), crypto = require('crypto');
const REPO = path.join(__dirname, '..', '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'ipo-build-test-'));
const NEED = ['build.js', 'index.html', 'FILE_MAP.md', 'CLAUDE.md', 'firebase.rules', 'firestore.rules'];
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
function cpDir(a, b) { fs.mkdirSync(b, { recursive: true }); for (const e of fs.readdirSync(a, { withFileTypes: true })) { const s = path.join(a, e.name), d = path.join(b, e.name); e.isDirectory() ? cpDir(s, d) : fs.copyFileSync(s, d); } }
function fresh() { fs.rmSync(TMP, { recursive: true, force: true }); fs.mkdirSync(TMP, { recursive: true }); for (const f of NEED) if (fs.existsSync(path.join(REPO, f))) fs.copyFileSync(path.join(REPO, f), path.join(TMP, f)); cpDir(path.join(REPO, 'src'), path.join(TMP, 'src')); }
function run(...a) { const r = cp.spawnSync(process.execPath, [path.join(TMP, 'build.js'), ...a], { encoding: 'utf8' }); return { code: r.status, out: (r.stdout || '') + (r.stderr || '') }; }
const P = f => path.join(TMP, f), rd = f => fs.readFileSync(P(f), 'utf8'), wr = (f, t) => fs.writeFileSync(P(f), t);
function blocks() { const h = fs.readFileSync(P('index.html')); const gt = Buffer.from('<script type="text/plain" id="game">'), et = Buffer.from('</script>'); const gs = h.indexOf(gt) + gt.length, ge = h.indexOf(et, gs); const ls = h.lastIndexOf(Buffer.from('<script>')) + 8, le = h.indexOf(et, ls); return { game: h.slice(gs, ge), loader: h.slice(ls, le), rest: sha(Buffer.concat([h.slice(0, gs), h.slice(ge, ls), h.slice(le)]).toString('latin1').replace(/ipo-build" content="\d+"/, 'ipo-build" content="X"')), build: /ipo-build" content="(\d+)"/.exec(h.slice(0, 4000).toString('latin1'))[1], all: sha(h) }; }
let pass = 0, fail = 0; const T = (name, cond, extra) => { if (cond) { pass++; console.log('ผ่าน ' + name); } else { fail++; console.log('ตก   ' + name + (extra ? '\n     ' + String(extra).split('\n').slice(0, 6).join('\n     ') : '')); } };
const edit = (f, a, b) => { const t = rd(f); if (!t.includes(a)) throw new Error('ไม่พบข้อความที่จะแก้ใน ' + f + ': ' + a); wr(f, t.replace(a, b)); };

fresh(); const B0 = blocks();
let r = run('--check');
T('1 ไฟล์ตั้งต้น: ตรวจผ่าน index.html ตรงกับไฟล์ย่อยทุกไบต์', r.code === 0 && /ตรวจผ่านทั้งหมด/.test(r.out), r.out);
r = run(); let B = blocks();
T('2 ประกอบร่างโดยไม่ได้แก้อะไร: index.html ไม่ถูกเขียนใหม่ เลข ipo-build เดิม', r.code === 0 && B.all === B0.all, r.out);

fresh(); edit('src/game/combat-system.js', 'function strike(', '/* ทดสอบประกอบร่าง */function strike(');
r = run(); B = blocks();
T('3 แก้ไฟล์ย่อยหนึ่งจุด: โค้ดเกมใน index.html เปลี่ยนเฉพาะจุดนั้น', r.code === 0 && B.game.toString().replace('/* ทดสอบประกอบร่าง */function strike(', 'function strike(') === B0.game.toString() && B.game.length === B0.game.length + Buffer.byteLength('/* ทดสอบประกอบร่าง */'), r.out);
T('3ข ส่วนอื่นของ index.html (หน้าเว็บ คลังเสียง ตัวเริ่มเกม) ไม่เปลี่ยนแม้ไบต์เดียว', B.loader.equals(B0.loader) && B.rest === B0.rest);
T('3ค เลข ipo-build เปลี่ยนเป็นเลขใหม่ 13 หลักที่มากกว่าเดิม', /^\d{13}$/.test(B.build) && +B.build > +B0.build, B.build + ' เดิม ' + B0.build);
r = run('--check'); T('3ง ตรวจซ้ำหลังประกอบ: ผ่าน', r.code === 0, r.out);
r = run(); T('3จ ประกอบซ้ำทันที: ไม่เขียนใหม่ เลขรุ่นไม่ขยับ', r.code === 0 && blocks().all === B.all, r.out);

fresh(); edit('src/game/combat-system.js', 'function strike(', 'function strike(){if(){}}function strike_x(');
const before = blocks().all; r = run();
T('4 ไวยากรณ์ผิดลึกในฟังก์ชัน: หยุด ไม่เขียน index.html', r.code === 1 && /ไวยากรณ์ผิด/.test(r.out) && blocks().all === before, r.out);

fresh(); edit('src/game/ui-manager.js', 'function say(', '/* ก */function say('); run();
{ const h = fs.readFileSync(P('index.html')); const k = h.indexOf(Buffer.from('function render(')); fs.writeFileSync(P('index.html'), Buffer.concat([h.slice(0, k), Buffer.from('/* แก้ตรงๆ */'), h.slice(k)])); }
edit('src/game/ui-manager.js', '/* ก */function say(', '/* ข */function say(');
const b5 = blocks().all; r = run();
T('5 มีคนแก้ index.html ตรงๆ แล้วแก้ไฟล์ย่อยด้วย: หยุด ไม่เขียนทับงานใน index.html', r.code === 3 && /ถูกแก้ตรงๆ/.test(r.out) && blocks().all === b5, r.out);
r = run('--check'); T('5ข โหมดตรวจฟ้องว่าไม่ตรง', r.code === 1 && /ไม่ตรง/.test(r.out), r.out);

fresh(); edit('src/game/security-guard.js', 'function sg99(', 'function  sg99(');
r = run(); T('6 แตะไฟล์หวงห้าม security-guard.js หนึ่งตัวอักษร: หยุดทันที', r.code === 2 && /ไฟล์หวงห้ามถูกเปลี่ยน/.test(r.out) && blocks().all === B0.all, r.out);
r = run('--check'); T('6ข โหมดตรวจก็หยุด', r.code === 2, r.out);
r = run('--owner-approved-lock-update'); T('6ค ขออนุญาตโดยไม่ใส่คำสั่งของผู้บงการ: ไม่ยอม', r.code === 2, r.out);
fresh(); edit('firebase.rules', '"pcard"', '"pcardx"'); r = run('--check'); T('7 แตะ firebase.rules: หยุดทันที', r.code === 2 && /firebase\.rules/.test(r.out), r.out);
fresh(); fs.rmSync(P('firebase.rules')); r = run('--check'); T('7ข ลบ firebase.rules: หยุดทันที', r.code === 2 && /หายไป/.test(r.out), r.out);

fresh(); wr('src/game/new-system.js', '// ระบบทดสอบ\n\n//#region [game 000015] ระบบใหม่ทดสอบ\nvar __NEWSYS232=1;\n//#endregion [game 000015]\n');
r = run(); T('8 เพิ่มไฟล์ใหม่แต่ไม่จดใน FILE_MAP.md: หยุด', r.code === 1 && /FILE_MAP\.md ยังไม่มีชื่อไฟล์: new-system\.js/.test(r.out), r.out);
wr('FILE_MAP.md', rd('FILE_MAP.md') + '\n- new-system.js ระบบทดสอบ\n'); r = run(); B = blocks();
{ const g = B.game.toString(), g0 = B0.game.toString(), k = g.indexOf('var __NEWSYS232=1;'); T('8ข จดแล้วประกอบได้ โค้ดใหม่ไปอยู่ตรงลำดับที่กำหนด (หลังส่วน 000010 ก่อนส่วน 000020)', r.code === 0 && k > 0 && g.slice(0, k) + g.slice(k + 'var __NEWSYS232=1;'.length) === g0, r.out); }

fresh(); wr('src/game/game-core.js', rd('src/game/game-core.js') + '\nvar x=1;\n'); r = run('--check'); T('9 มีโค้ดนอกส่วน //#region: หยุด (กันโค้ดที่จะไม่ถูกประกอบ)', r.code === 1 && /นอกส่วน/.test(r.out), r.out);
fresh(); edit('src/game/game-core.js', '//#endregion [game 000020]', '//#endregion [game 000021]'); r = run('--check'); T('10 เครื่องหมายปิดส่วนเสีย: หยุด', r.code === 1, r.out);
fresh(); edit('src/game/game-data.js', '//#region [game 000060]', '//#region [game 000050]'); edit('src/game/game-data.js', '//#endregion [game 000060]', '//#endregion [game 000050]'); r = run('--check'); T('11 เลขลำดับซ้ำกัน: หยุด', r.code === 1 && /เลขลำดับซ้ำ/.test(r.out), r.out);
fresh(); wr('src/game/game-core.js', rd('src/game/game-core.js').replace(/\n/, '\r\n')); r = run('--check'); T('12 ไฟล์มีอักขระขึ้นบรรทัดแบบ Windows: หยุด', r.code === 1 && /CR/.test(r.out), r.out);
fresh(); edit('src/game/ui-manager.js', 'function say(', "var __t='<\/script>';function say("); r = run(); T('13 โค้ดมีข้อความปิดแท็ก script: หยุด', r.code === 1 && /ปิดแท็ก script/.test(r.out) && blocks().all === B0.all, r.out);

fresh(); edit('src/modern/systems/citizenSystem.js', 'try{', '/* ทดสอบ */try{'); r = run('--no-bump'); B = blocks();
T('14 แก้ไฟล์ใน src/modern: ถูกดึงเข้าเกม และ --no-bump ไม่เปลี่ยนเลขรุ่น', r.code === 0 && B.game.toString().includes('/* ---- src/modern/systems/citizenSystem.js ---- */') && B.game.length === B0.game.length + Buffer.byteLength('/* ทดสอบ */') && B.build === B0.build, r.out);
fresh(); edit('src/game/audio-engine.js', 'function sfx(', '/* ล */function sfx('); r = run('--build', '1899999999999'); T('15 กำหนดเลขรุ่นเอง', r.code === 0 && blocks().build === '1899999999999', r.out);
fresh(); edit('src/game/security-guard.js', 'const FIREBASE_CONFIG', '/* x */const FIREBASE_CONFIG');
r = run('--owner-approved-lock-update', 'ทดสอบ: ผู้บงการสั่งอนุญาตแก้ตัวเริ่มเกม'); B = blocks(); const lk = JSON.parse(rd('src/game/lock.json'));
T('16 แก้ไฟล์หวงห้ามโดยมีคำสั่งอนุญาต: ประกอบได้ ตัวเริ่มเกมเปลี่ยน และจดคำสั่งอนุญาตไว้ในประวัติ', r.code === 0 && !B.loader.equals(B0.loader) && B.game.equals(B0.game) && lk.history.length >= 2 && /ทดสอบ: ผู้บงการสั่งอนุญาต/.test(lk.history[lk.history.length - 1].reason), r.out);
fresh(); fs.rmSync(P('src/modern/systems/cafeSystem.js')); r = run('--check'); T('17 ไฟล์ที่ //#include อ้างถึงหายไป: หยุด', r.code === 1 && /ไม่พบไฟล์/.test(r.out), r.out);

/* รอบ 239 ช่องส่วนตัว PV9: ทุกรูปของการเรียกชื่อของเกมบนหน้าต่างต้องถูกย้าย หรือทำให้หยุด ห้ามหลุดไปถึงเว็บจริง (บั๊ก B239-01) */
const SP_A = 'function strike(', gameTxt = () => blocks().game.toString();
fresh(); edit('src/game/combat-system.js', SP_A, 'function t239a(){return [...window.__NL77.extra([],1)]}' + SP_A);
r = run(); T('27 รูป ...window.__ชื่อ (เครื่องหมายกระจาย) ถูกย้ายเข้าช่องส่วนตัว', r.code === 0 && gameTxt().includes('function t239a(){return [...PV9.__NL77.extra([],1)]}') && !/window\s*\.\s*__(?!proto__|defineGetter__|defineSetter__|lookupGetter__|lookupSetter__)[A-Za-z0-9_$]/.test(gameTxt()), r.out);
T('27ข โค้ดเกมจริงของคลังไม่มี window.__ชื่อ เหลือแม้จุดเดียว', !/window\s*\.\s*__(?!proto__|defineGetter__|defineSetter__|lookupGetter__|lookupSetter__)[A-Za-z0-9_$]/.test(B0.game.toString() + B0.loader.toString()));
fresh(); edit('src/game/combat-system.js', SP_A, 'function t239b(q){return q.window.__T239}' + SP_A);
r = run(); T('28 รูปที่ย้ายไม่ได้ (ชื่ออื่น.window.__ชื่อ) ตัวกันขั้นสุดท้ายหยุด ไม่เขียน index.html', r.code === 1 && /ยังมี window\.__ชื่อ เหลือหลังย้ายเข้าช่องส่วนตัว/.test(r.out) && blocks().all === B0.all, r.out);
fresh(); edit('src/game/combat-system.js', SP_A, 'function t239c(){return window?.__T239}' + SP_A);
r = run(); T('29 รูป window?.__ชื่อ หยุด', r.code === 1 && /ย้ายเข้าช่องส่วนตัวไม่ได้/.test(r.out) && blocks().all === B0.all, r.out);
fresh(); edit('src/game/combat-system.js', SP_A, 'function t239d(){return [...globalThis.__T239]}' + SP_A);
r = run(); T('30 รูป ...globalThis.__ชื่อ หยุด', r.code === 1 && /ย้ายเข้าช่องส่วนตัวไม่ได้/.test(r.out) && blocks().all === B0.all, r.out);
fresh(); edit('src/game/combat-system.js', SP_A, 'function t239e(){return [...window["__T239"]]}' + SP_A);
r = run(); T('31 รูป ...window["__ชื่อ"] หยุด', r.code === 1 && /ย้ายเข้าช่องส่วนตัวไม่ได้/.test(r.out) && blocks().all === B0.all, r.out);

/* รอบ 279 เหตุผลของการอัปเดตที่หัวไฟล์เกม (กฎเหล็กข้อ 26) */
const headOf = () => fs.readFileSync(P('index.html')).slice(0, 4000).toString('utf8'), WF = 'src/game/update-why.txt', setWhy = t => wr(WF, '# หมายเหตุ\n' + t + '\n');
fresh(); setWhy('แก้เสียงเครื่องยนต์รถที่ขาดช่วง'); r = run('--check'); const rc0 = r; r = run(); B = blocks(); let hd = headOf();
T('32 เปลี่ยนเหตุผลอย่างเดียว: ตรวจฟ้องก่อน ประกอบแล้วอยู่บรรทัดก่อนเลขรุ่น มีบรรทัดเดียว โค้ดเกมและเลขรุ่นไม่เปลี่ยน ตรวจซ้ำผ่าน', rc0.code === 1 && /เหตุผลของการอัปเดต/.test(rc0.out) && r.code === 0 && hd.includes('<meta name="ipo-why" content="แก้เสียงเครื่องยนต์รถที่ขาดช่วง">\n<meta name="ipo-build" content="' + B0.build + '">') && hd.split('ipo-why').length === 2 && B.game.equals(B0.game) && B.loader.equals(B0.loader) && B.build === B0.build && run('--check').code === 0, r.out);
fresh(); let badWhy = []; for (const t of ['', 'สั้น', 'ก'.repeat(81), 'แก้ "เสียง" ของรถทุกคัน', 'แก้เสียง<b>ของรถ</b>', 'fix engine sound', 'เพราะแก้เสียงของรถทุกคัน', 'แก้เสียงรถ\nแก้เสียงเรือ']) { setWhy(t); const q = run(); if (q.code !== 1 || !/update-why\.txt/.test(q.out)) badWhy.push(t); }
T('33 เหตุผลว่าง สั้นไป ยาวไป มีเครื่องหมายคำพูด มีแท็ก ไม่มีภาษาไทย ขึ้นต้นด้วยเพราะ หรือสองบรรทัด: หยุดทุกแบบ ไม่เขียน index.html', !badWhy.length && blocks().all === B0.all, JSON.stringify(badWhy));
fresh(); fs.rmSync(P(WF)); r = run(); T('34 ไม่มีไฟล์เหตุผล: หยุด', r.code === 1 && /กฎเหล็กข้อ 26/.test(r.out) && blocks().all === B0.all, r.out);

/* รอบ 301 ที่อยู่เซิร์ฟเวอร์ที่หัวไฟล์เกม (สคริปต์ต้นหน้าใช้) คัดจากจุดตั้งเดียวในตัวเริ่มเกม */
{ const all0 = B0.all, TH = /<meta name="ipo-th" content="([^"]*)">\n/, src = (/const TH267_URL='([^']*)';\/\*ipo-th267\*\//.exec(B0.loader.toString()) || [])[1], cut = f => { const h = fs.readFileSync(P('index.html')), t = h.slice(0, 4000).toString('latin1'), m = TH.exec(t); fs.writeFileSync(P('index.html'), Buffer.concat([h.slice(0, m.index), Buffer.from(f(m[0])), h.slice(m.index + m[0].length)])); };
  fresh(); cut(() => ''); const c1 = run('--check'); r = run(); hd = headOf(); const c2 = run('--check');
  T('35 บรรทัดที่อยู่เซิร์ฟเวอร์หายจากหัวไฟล์: ตรวจฟ้อง ประกอบแล้วใส่คืนถัดจากเลขรุ่น ตรงกับจุดตั้งในตัวเริ่มเกม ไบต์อื่นไม่เปลี่ยน', !!src && c1.code === 1 && /ที่อยู่เซิร์ฟเวอร์ที่หัว index\.html ไม่ตรง/.test(c1.out) && r.code === 0 && new RegExp('<meta name="ipo-build" content="\\d{13}">\n<meta name="ipo-th" content="' + src.replace(/[.]/g, '\\.') + '">\n<meta name="viewport"').test(hd) && c2.code === 0 && blocks().all === all0, c1.out + r.out);
  fresh(); cut(() => '<meta name="ipo-th" content="https://example.invalid">\n'); const c3 = run('--check'); r = run(); hd = headOf();
  T('36 ที่อยู่ที่หัวไฟล์ถูกแก้ให้ต่างจากจุดตั้ง: ตรวจฟ้อง ประกอบแล้วกลับเป็นค่าจากจุดตั้ง มีบรรทัดเดียว', c3.code === 1 && r.code === 0 && hd.split('name="ipo-th"').length === 2 && !hd.includes('example.invalid') && blocks().all === all0 && /^<!DOCTYPE html>\n<html lang="th"><head><meta charset="utf-8">\n<meta name="ipo-why" content="[^"]+">\n<meta name="ipo-build" content="\d{13}">\n<meta name="ipo-th" /.test(hd), c3.out + r.out); }

fs.rmSync(TMP, { recursive: true, force: true });
console.log('\nสรุป: ผ่าน ' + pass + ' ข้อ ตก ' + fail + ' ข้อ');
process.exit(fail ? 1 : 0);
