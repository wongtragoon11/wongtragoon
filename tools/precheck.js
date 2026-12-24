#!/usr/bin/env node
// ตัวเช็คเร็วก่อนส่งงาน (รอบ 261 ผู้บงการสั่ง 21 ธ.ค. 2569 17:28 "ต้องเช็คตลอดเวลา ต้องทำให้มันสำเร็จในรอบเดียว ไม่เคยจดจำ ไม่เคยเขียนไว้")
// ใช้: node tools/precheck.js          รันหลังแก้ทุกครั้ง และก่อนรัน node tools/gate.js ทุกครั้ง ราว 20 วินาที ไม่เปิดเกม
//      node tools/precheck.js --only-new   รันเฉพาะข้อตรวจจากความผิดพลาดซ้ำ (ด่านใน tools/gate.js ใช้แบบนี้ ไม่รันด่านเร็วซ้ำ)
// ต้องขึ้นบรรทัดสุดท้ายว่า "ผ่านทุกข้อ" ถ้าไม่ผ่าน แก้ก่อน ห้ามรันด่านเต็ม
// กฎ: ความผิดพลาดที่เกิดซ้ำทุกเรื่อง ต้องเพิ่มเป็นข้อตรวจอัตโนมัติในไฟล์นี้ในคอมมิตเดียวกับที่แก้ (CLAUDE.md กฎเหล็กข้อ 14)
'use strict';
const cp = require('child_process'), path = require('path'), fs = require('fs');
const REPO = path.join(__dirname, '..');
const ONLY = process.argv.includes('--only-new');
const bad = [];
const ok = (name, c, info) => { console.log((c ? 'ผ่าน    ' : 'ไม่ผ่าน ') + name); if (!c) bad.push(name + (info ? ' :: ' + info : '')) };
const rd = f => fs.readFileSync(path.join(REPO, f), 'utf8');
const walk = d => fs.readdirSync(path.join(REPO, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : /\.js$/.test(e.name) ? [path.join(d, e.name)] : []);
// 1 ด่านเร็วของ tools/gate.js (ตัวเดียวกัน เงื่อนไขเดียวกัน)
if (!ONLY) {
  const FAST = [
    ['ตัวประกอบร่างตรวจไฟล์ (build.js --check)', ['build.js', '--check'], o => /ตรวจผ่านทั้งหมด/.test(o)],
    ['ไวยากรณ์ของไฟล์เกม (chk.js)', ['tools/tests-r209/chk.js', 'index.html'], () => true],
    ['ตัวตรวจโค้ดทั้งเกม (lint236.js)', ['tools/tests-r209/r236/lint236.js'], o => /ผ่าน: ไม่พบชื่อ/.test(o)],
    ['ไม่มีชื่อเกมอื่นในคลัง (t_name257.js)', ['tools/tests-r209/r257/t_name257.js'], o => /ผ่าน 4 ไม่ผ่าน 0/.test(o)],
    ['ทะเบียนบั๊ก (t_reg251.js)', ['tools/tests-r209/r251/t_reg251.js'], o => /^ผ่านทะเบียนบั๊ก/m.test(o)],
  ];
  for (const [n, a, f] of FAST) {
    const r = cp.spawnSync(process.execPath, a, { cwd: REPO, encoding: 'utf8', timeout: 300000, maxBuffer: 64 * 1024 * 1024 });
    const o = (r.stdout || '') + (r.stderr || ''); let c = false; try { c = r.status === 0 && f(o) === true } catch (e) { }
    ok(n, c, c ? '' : o.split('\n').filter(l => /ไม่ผ่าน|ผิด|error|Error/.test(l)).slice(0, 3).join(' / ').slice(0, 300));
  }
}
// 2 ข้อตรวจจากความผิดพลาดซ้ำ (ดูทะเบียน docs/rules/bug-registry.md)
const SRC = walk('src').filter(f => !/security-guard\.js$/.test(f)).map(rd).join('\n');
// 2.1 บั๊ก B259-01 และ B261-10 (เกิดซ้ำ): ข่าวที่มีรหัส gd ต้องลงคู่มือละเอียดตามรหัสนั้น
{
  const def = new Set([...SRC.matchAll(/gd\s*:\s*'(r\d{3})'/g), ...SRC.matchAll(/gd\s*=\s*'(r\d{3})'/g)].map(m => m[1]));
  const reg = new Set([...SRC.matchAll(/\.(r\d{3})\s*=(?!=)/g), ...SRC.matchAll(/\[\s*'(r\d{3})'\s*\]\s*=(?!=)/g)].map(m => m[1]));
  const miss = [...def].filter(c => !reg.has(c));
  ok('ข่าวทุกรหัส gd มีคู่มือละเอียดลงใน window.__GOPEN (B259-01 B261-10)', def.size > 0 && miss.length === 0, 'ไม่มีคู่มือ: ' + miss.join(' '));
}
// 2.2 บั๊ก B261-11: เพิ่มข้อในชุดทดสอบแล้วลืมแก้ตัวเลขข้อในเงื่อนไขผ่านของ tools/gate.js
{
  const wrong = [];
  for (const l of rd('tools/gate.js').split('\n')) {
    const m = l.match(/\['(tools\/[^']+\.js)'/), p = l.match(/ผ่าน (\d+) ไม่ผ่าน 0/); if (!m || !p) continue;
    if (!fs.existsSync(path.join(REPO, m[1]))) { wrong.push(m[1] + ' ไม่มีไฟล์'); continue }
    const n = (rd(m[1]).match(/(^|[^\w.])T\(\s*['`]/gm) || []).length;
    if (n > +p[1]) wrong.push(m[1] + ' มี ' + n + ' ข้อ แต่ด่านรอ ' + p[1]);
  }
  ok('จำนวนข้อในเงื่อนไขผ่านของด่านไม่น้อยกว่าจำนวนข้อในชุดทดสอบ (B261-11)', wrong.length === 0, wrong.join(' / '));
}
// 2.3 รอบ 262 (ผู้บงการสั่ง 21 ธ.ค. 2569 ให้จดเป็นกฎเหล็ก ห้ามผิดพลาดอีก): ข้อตรวจคงที่ของบั๊ก B262-01 ถึง B262-07 อ่านจากไฟล์ย่อยโดยตรง ใครแก้ค่ากลับไปแบบเดิมจะไม่ผ่านทันที
{
  const UI = rd('src/game/ui-manager.js'), AE = rd('src/game/audio-engine.js'), CRS = rd('src/modern/systems/carSystem.js'), LFS = rd('src/modern/systems/lifeSystem.js');
  const num = (s, re) => { const m = re.exec(s); return m ? +m[1] : NaN };
  // B262-02 เสียงอ่านมาช้า: ทุกข้อความต้องได้พูดภายใน 3 วินาที รอข้อความยาวไม่เกิน 8 วินาที รอหลังข้อความจากปุ่มไม่เกิน 1 วินาที ตรวจคิวไม่ห่างกว่า 0.5 วินาที
  const lat = num(UI, /LAT_MAX=(\d+)/), rpm = num(UI, /RP_MAX=(\d+)/), ug = num(UI, /USER_GAP=(\d+)/), iv = num(UI, /setInterval\(\(\)=>\{try\{flushBg\(\)\}catch\(e\)\{\}\},(\d+)\)/), msc = num(UI, /MS_CH=(\d+)/);
  ok('เสียงอ่านไม่ช้า: LAT_MAX ไม่เกิน 3000 RP_MAX ไม่เกิน 8000 USER_GAP ไม่เกิน 1000 ตรวจคิวทุก 500 มิลลิวินาทีหรือถี่กว่า MS_CH ไม่เกิน 35 (B262-02)', lat <= 3000 && rpm <= 8000 && ug <= 1000 && iv <= 500 && msc <= 35 && /const late=now-o9>=LAT_MAX/.test(UI), JSON.stringify({ lat, rpm, ug, iv, msc }));
  // B262-01 รถคันเดียวกัน: ช่อง plv ห้ามอยู่ในตัวกรองห้องโดยสาร ตัวเล่นเสียงผู้เล่นอื่นต้องถามระบบรถ
  const cabk = (/const CABK=\{([^}]*)\}/.exec(AE) || [])[1] || '';
  ok('เสียงคนในรถคันเดียวกันไม่ผ่านตัวกรองเสียงข้างนอก: ช่อง plv ไม่อยู่ใน CABK plAct ถามระบบรถ window.__MWVEH ระบบรถตั้งตัวตอบ (B262-01)', cabk.length > 0 && !/plv/.test(cabk) && /pl:1/.test(cabk) && /plv:1\.3/.test(AE) && /vehRel\(o,code\)/.test(AE) && /bus:vr&&vr\.in\?'plv':'pl'/.test(AE) && /window\.__MWVEH=vehRel/.test(CRS), cabk);
  // B262-03 เสียงยาวค้างทิศเดิม: spOf ต้องคืนตำแหน่ง knSp ต้องลงทะเบียนตัวตามตำแหน่ง ตัวตามตำแหน่งต้องทำงานทุก 0.1 วินาที
  ok('เสียงยาวตามตำแหน่งจริง: spOf คืน x y R knSp ลงทะเบียน sptAdd ตัวตามทำงานทุก 100 มิลลิวินาที เสียงอสูรตามตัวอสูร (B262-03)', /lp,back,x,y,R,pl:pl\?1:0\}\}/.test(AE) && /if\(nd\)sptAdd\(rec,nd,sp,/.test(AE) && /setInterval\(\(\)=>\{try\{sptTick\(\)\}catch\(e\)\{SPT\.err\+\+\}\},100\)/.test(AE) && /o:p\.o\|\|m,fo:p\.fo\|\|2/.test(AE), '');
  // B262-04 กดตัวอักษรได้ทุกเมนู: ตัวเปิดใช้ต้องไม่จำกัดเฉพาะกระเป๋า
  const bj = (/const bjOn=\(\)=>([^;]*);/.exec(UI) || [])[1] || '';
  ok('กดตัวอักษรกระโดดได้ทุกเมนู ไม่จำกัดเฉพาะกระเป๋า หน้าต่างพิมพ์ตัวเลขไม่ถูกแย่ง (B262-04)', !!bj && !/mn\.bag|กระเป๋า/.test(bj) && /if\(mn\.dig&&\/\^\(Digit\|Numpad\)\//.test(UI), bj);
  // B262-05 ท่าทางกดซ้ำได้ทันที ห้ามมีคำสั่งให้รอ
  ok('ท่าทางกดซ้ำรัวได้ ไม่มีคำว่ารอสักครู่ค่อยทำท่าต่อไป ใช้ตัวเล่นที่ตัดเสียงก่อนหน้า (B262-05)', !/รอสักครู่ค่อยทำท่าต่อไป/.test(LFS) && /A9\.fxc\?A9\.fxc\(g,'emo'\)/.test(LFS), '');
  // B263-02 ก้าวซ้ายขวาเร็วแล้วเสียงรอบตัวเหมือนสโลว์โมชัน (ผู้บงการสั่งจดเป็นข้อผิดพลาดซ้ำ 21 ธ.ค. 2569 23:23)
  { const GC = rd('src/game/game-core.js'), ASY = rd('src/modern/systems/audioSystem.js');
    ok('ก้าวแล้วเสียงรอบตัวขยับทันที: move เรียก HOOK.stepAu ทุกก้าว ลูปเสียงที่มีที่มาเปลี่ยนซ้ายขวาเร็ว (BEDPAN ไม่เกิน 0.05 BEDPG ไม่เกิน 0.08) เสียงยาว SPT ช่วงละไม่เกิน 0.05 น้ำ เสียงยาว ตู้แช่ ลงทะเบียนครบ ไม่เรียกตัวจำลองจราจรทุกก้าว (B263-02)', /S\.x=nx;S\.y=ny;posNote\(\);try\{const n9=Date\.now\(\);if\(Array\.isArray\(HOOK\.stepAu\)/.test(GC) && num(AE, /BEDPAN=([\d.]+)/) <= .05 && num(AE, /BEDPG=([\d.]+)/) <= .08 && /pan\.setTargetAtTime\(p\.pan,t,\.0[1-5]\)/.test(AE) && /push\(wbTick\)/.test(AE) && /push\(\(\)=>\{try\{sptTick\(\)/.test(AE) && /COOL\.T=0;coolTick\(n\)/.test(ASY) && !/stepAu[\s\S]{0,200}vehTick\(n\)/.test(ASY), ''); }
  // B263-04 B263-05 คนอื่นได้ยินเราเดินเหมือนสโลว์โมชัน และเสียงรถเก๋งขาดช่วง (ข้อผิดพลาดซ้ำเรื่องเดียวกับ B263-02)
  { const SG = rd('src/game/security-guard.js'), ASY = rd('src/modern/systems/audioSystem.js'), pm = num(SG, /PUSH_MOVE=(\d+)/);
    ok('ส่งตำแหน่งตอนเดินทุกก้าว PUSH_MOVE 100 ถึง 200 มิลลิวินาที ก้าวแล้วส่งทันทีผ่าน HOOK.stepAu รถเก๋งมีเสียงเครื่องต่อเนื่อง eng (B263-04 B263-05)', pm >= 100 && pm <= 200 && /stepAu=HOOK\.stepAu\|\|\[\]\)\.push\(\(\)=>\{try\{const d=\(MP\.lastW/.test(SG) && /CENG=\[/.test(ASY) && /engTick\(L\);/.test(ASY), 'PUSH_MOVE=' + pm); }
  // B264-01 ไม่ได้ยินเสียงคนอื่นเดิน (รอบ 263 เปลี่ยนตัวส่งแต่ไม่แก้ตัวรับ)
  { const AE = rd('src/game/audio-engine.js'), a = AE.indexOf('spOthers=function('), b = AE.indexOf('const spDiag=', a), R = a > 0 && b > a ? AE.slice(a, b) : '';
    ok('เสียงเท้าผู้เล่นอื่นใช้ตัวจัดคิว stepPlan ไม่ลบก้าวที่ยังไม่ดังเมื่อตำแหน่งใหม่มาถึง (B264-01)', /stepPlan\(SPA\.q,v\.id,o\.se,now,k,span\)/.test(R) && !/SPA\.q\.filter\(s=>s\.id!==v\.id\)/.test(R) && num(R, /span=Math\.max\((\d+)/) <= 200, 'ตัวรับเสียงเท้า'); }
  // B265-01 เสียงเร่งรถโผล่มาใกล้ๆ แล้วหาย (รอบ 263 สลับเสียงเครื่องกับเสียงขับผ่านในช่องเดียวกัน ตั้งความดังโดยไม่วัดเทียบ)
  { const ASY = rd('src/modern/systems/audioSystem.js'), G = [...((/CENG=(\[\[.*?\]\])/.exec(ASY) || [])[1] || '').matchAll(/,\.?(\d*\.?\d+)\]/g)].map(m => parseFloat(m[0].slice(1))), K = ASY.slice(ASY.indexOf('const kindOf='), ASY.indexOf('const KF='));
    ok('รถเก๋งหนึ่งคันมีเสียงเครื่องเสียงเดียวในชั้นของตัวเอง (EO) ไม่สลับกับเสียงขับผ่าน เริ่มที่ระดับของความเร็วตอนนั้น ความดังไม่เกิน 0.6 (B265-01)', G.length >= 2 && G.every(g => g > 0 && g <= .6) && K.length > 100 && !/'eng'/.test(K) && /playbackRate\.value=engR\(q\.id,q\.v\)/.test(ASY) && /const EO=new Map\(\)/.test(ASY), 'ความดัง ' + G.join(' ')); }
  // รอบ 267 เซิร์ฟเวอร์ไทย (B267-01 B267-02 B267-03): ตัวเลือกเซิร์ฟเวอร์ ตัวเชื่อม และโปรแกรมเซิร์ฟเวอร์ต้องเข้าคู่กัน
  { const SG = rd('src/game/security-guard.js'), AD = rd('thai-db.js'), CO = rd('server/src/core.js'), TS = rd('src/game/thai-server.js');
    const url = (/const TH267_URL='([^']*)';\/\*ipo-th267\*\//.exec(SG) || [])[1], line = (t, n) => (new RegExp('^const ' + n + ' = .*$', 'm').exec(t) || [''])[0];
    ok('ตัวเลือกเซิร์ฟเวอร์: จุดตั้งที่อยู่มีที่เดียว ที่อยู่ว่างหรือขึ้นต้น https เท่านั้น ยังไม่เข้าสู่ระบบไม่จำผล (B267-03)', SG.split('/*ipo-th267*/').length === 2 && url !== undefined && (url === '' || /^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(url)) && SG.includes("if(!FB.auth.currentUser){TH267.p=null;return fbm()}") && SG.split('TH267.db()').length === 3, String(url));
    // ขั้นที่ 3 ส่วนที่ 2ค (ผู้บงการสั่ง 23 ธ.ค. 2569 10:27 B267-11): ทุกเครื่องใช้เซิร์ฟเวอร์ไทย เชื่อมไม่ได้ให้รอและลองใหม่ ห้ามมีทางกลับไปใช้ Firebase
    { const SEL = SG.slice(SG.indexOf('const TH267_URL='), SG.indexOf('const accs=')), UI = rd('src/game/ui-manager.js');
      ok('ตัวเลือกเซิร์ฟเวอร์: ตั้งที่อยู่แล้วทุกเครื่องใช้เซิร์ฟเวอร์ไทย เชื่อมไม่ได้วนลองใหม่จนเชื่อมได้ ไม่มีลิงก์ ?th ไม่จดอะไรลงเครื่อง ออกไปใช้ Firebase ได้ 2 กรณีเท่านั้น (ที่อยู่ว่าง กับยังไม่เข้าสู่ระบบ) ทางสำรองของเซฟชี้เซิร์ฟเวอร์ไทยตั้งแต่เปิดหน้า กันเริ่มเกมซ้อนระหว่างรอ (B267-11)', SEL.length > 800 && SEL.includes('TH267.want=()=>!!TH267.url;') && (SEL.match(/return fbm\(\)/g) || []).length === 2 && /for\(let m=null;;\)\{/.test(SEL) && !/localStorage\.setItem|URLSearchParams|ipo_th267_skip',|all:/.test(SEL) && SEL.includes('TH267.base=TH267.url||TH267.fb;') && SEL.includes('if(window.__STARTING)window.__STARTING=t') && SEL.includes('FB.auth.currentUser.uid!==u0'), String(SEL.length));
      ok('เซิร์ฟเวอร์ไทยล่ม: ไม่มีตัวสลับไป Firebase ไม่มีการจดให้ข้ามเซิร์ฟเวอร์ไทย ไม่มีตัวกดสลับในเกม ไฟล์ตัวตรวจไม่โหลดหน้าใหม่เอง (กันหน้าเกมหายตอนเน็ตผู้เล่นหลุด) ตัวซ่อมตัดออกเมื่อเกมไม่ได้ใช้เซิร์ฟเวอร์ไทย ทางพากลับเดิมรอเชื่อมได้ก่อน (B267-02 B267-11)', !/HOOK\.sw267=|const SW267=|A\.th267=function|localStorage\.setItem|sessionStorage\.setItem|haltGo\(\)|location\.(reload|replace)|fetch\(/.test(TS) && /window\.__HALT\('net'\)/.test(TS) && /เกมเปิดอยู่แต่ไม่ได้ใช้เซิร์ฟเวอร์ไทย/.test(TS) && !/a:'th267'/.test(UI) && /if\(!r\|\|r\.con!==true\|\|now-H\.t<4000\)/.test(SG));
      { const TT = rd('tools/tests-r209/r267/t_th267.js'), HS = rd('tools/tests-r209/ffb/harness.js'), P7 = rd('tools/tests-r209/p197.js'), iB = TT.indexOf("const hB = await until(async () => (await halted(B)) === 'net'"), iUp = TT.indexOf('await CTL.up(H); const backA2');
        ok('ชุดทดสอบเซิร์ฟเวอร์ไทย ข้อ จ: รอให้ทุกเครื่องที่จะดูว่ากลับเข้าเกมเองถูกตัดออกก่อน แล้วจึงเปิดเซิร์ฟเวอร์คืน (B267-10)', iB > 0 && iUp > iB);
        { const GT2 = rd('tools/gate.js'), nTH = GT2.split('\n').filter(l => /^\s*\['/.test(l) && /IPO_TH: '1'/.test(l)).length; ok('ด่านที่เปิดเกมรันกับเซิร์ฟเวอร์ไทยแบบที่ผู้เล่นเจอจริงไม่น้อยกว่า 21 ด่าน (ส่วนที่ 2ค ห้ามเอา IPO_TH ออกจากด่าน)', nTH >= 21, String(nTH));
          const CLK = /\bclock(Off|OffSet|Set|Thai|Rate)\(/, badTH = GT2.split('\n').filter(l => /^\s*\['/.test(l) && /IPO_TH: '1'/.test(l)).map(l => (l.match(/'(tools\/tests-r209\/[^']+\.js)', 'index\.html'/) || [])[1]).filter(f => f && CLK.test(rd(f))), L210 = rd('tools/tests-r209/r210/lib210.js');
          ok('ด่านที่รันกับเซิร์ฟเวอร์ไทยไม่มีชุดที่เลื่อนนาฬิกาของเครื่องทดสอบ (กฎจริงรับเวลาล้ำหน้าไม่ถึง 1 ชั่วโมง ค่าเลื่อนสะสม จะตกหรือผ่านขึ้นกับนาทีที่รัน) และตัวช่วยเลื่อนนาฬิกาแจ้งทันทีเมื่อเลื่อนเกินช่วงที่กฎรับ (B267-18)', badTH.length === 0 && /if \(TH_ON && \(off > TH_FWD \|\| off < TH_BACK\)\) throw new Error/.test(L210) && /TH_FWD = HR - MIN, TH_BACK = -\(48 \* HR - MIN\)/.test(L210), badTH.join(' '));
          { const ML = rd('server/deploy/migrate-live.sh'), iIso = ML.indexOf('fb-writes.js" isopen'), iPre = ML.indexOf('  stage pre'), iStop = ML.indexOf('swap stop; STOPPED=1; say "ขั้น 1'), iSite = ML.indexOf('say "ขั้น 2 หน้าเว็บเกมเป็นรุ่น'), iSwap = ML.indexOf('swap swap "$SHA" "$ROWS"; SWAPPED=1'), iClose = ML.indexOf('fb-writes.js" close');
            ok('ตัวย้ายวันย้ายจริง: อ่านจำนวนช่องบน Firebase พลาดครั้งเดียวไม่ทำให้ทั้งไฟล์หยุดกลางทาง (B267-22)', /fbcount\(\) \{ \{ curl [^\n]*\|\| true; \} \| python3 -c/.test(ML));
            ok('ตัวย้ายวันย้ายจริง: ทุกโหมดถามก่อนว่ากฎเขียนบน Firebase ปิดไปแล้วหรือยัง ปิดแล้วหยุดทันทีก่อนแตะเครื่องเซิร์ฟเวอร์ (ย้ายซ้ำจะเอาข้อมูลเก่าทับข้อมูลใหม่ B267-23)', iIso > 0 && iPre > iIso && /if \[ "\$rc" = 3 \]; then ALREADY=1; echo "::error::[^\n]*exit 1; fi/.test(ML) && ML.indexOf('swap stop') > iIso && ML.indexOf('fb-announce.js') > iIso);
            ok('ตัวย้ายวันย้ายจริง: หยุดบริการเซิร์ฟเวอร์ไทยก่อนรอหน้าเว็บขึ้นรุ่นใหม่ มีโหมดเตรียมที่หยุดและลองเปิดบริการก่อนส่งเกมเข้า main และปิดการเขียนที่ Firebase อยู่หลังสลับไฟล์เท่านั้น (B267-25 คำสั่งผู้บงการ 23 ธ.ค. 2569 21:06)', iStop > 0 && iSite > iStop && /if \[ "\$MODE" = "prep" \]; then\n  stage pre\n  swap stop; STOPPED=1;[^\n]*\n  swap selftest;/.test(ML) && iSwap > 0 && iClose > iSwap && ML.split('fb-writes.js" close').length === 2);
            let trg = [], skip = ''; try { cp.execFileSync('git', ['-C', REPO, 'rev-parse', '-q', '--verify', 'origin/main'], { stdio: 'pipe' }); } catch (e) { skip = 'ไม่มี origin/main ในเครื่องนี้'; }
            if (!skip) for (const f of fs.readdirSync(path.join(REPO, '.github', 'workflows')).filter(x => /\.ya?ml$/.test(x))) { const y = rd('.github/workflows/' + f); if (!/group:\s*deploy-thai/.test(y)) continue; const m = /push:\s*\n\s*branches:\s*\[([^\]]*)\]\s*\n\s*paths:\s*\[([^\]]*)\]/.exec(y); if (!m || !/(^|[\s,])main([\s,]|$)/.test(m[1])) continue;
              for (const q of m[2].split(',').map(x => x.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean)) { let a9 = '', b9 = ''; try { a9 = String(cp.execFileSync('git', ['-C', REPO, 'rev-parse', '-q', '--verify', 'origin/main:' + q], { stdio: 'pipe' })).trim(); } catch (e) { } try { if (fs.existsSync(path.join(REPO, q))) b9 = String(cp.execFileSync('git', ['-C', REPO, 'hash-object', q], { stdio: 'pipe' })).trim(); } catch (e) { } if (a9 !== b9) trg.push(f + ' ' + q); } }
            ok('การส่งเข้า main ครั้งถัดไปปลุกงานในกลุ่มคิว deploy-thai ไม่เกิน 1 งาน (กลุ่มนี้รอได้ทีละงาน งานที่มาทีหลังยกเลิกงานที่รออยู่ ตัวย้ายจริงอาจถูกยกเลิกหรือสลับลำดับ B267-24)' + (skip ? ' ข้าม: ' + skip : ''), trg.length <= 1, trg.join(' / ')); }
          { const C9 = rd('tools/tests-r209/r249/t_car249.js'), i1 = C9.indexOf('const b3 = await cs(), c3 = b3.cash, n3 = b3.n;'), i2 = C9.indexOf('a.j.d.x=S.x;a.j.d.y=S.y}return 1})()`);\n  const ok2'); ok('ชุดรถเช่าอ่านค่าตั้งต้นของข้อ จ5 ก่อนสั่งให้ถึงที่หมาย ไม่อ่านหลังสั่ง (B267-21 เกมจ่ายค่าโดยสารภายในราว 0.1 วินาที ด่านเต็มตกเมื่อเครื่องทดสอบช้า)', i1 > 0 && i2 > i1 && !/const c3 = \(await cs\(\)\)\.cash, n3 = \(await cs\(\)\)\.n;/.test(C9)); }
          { const LP = rd('tools/tests-r209/r270/t_loop270.js'); ok('ชุดเล่นวนเพลงรอตัวจดลำดับเพลงของทั้งสามเครื่องก่อนอ่าน ไม่อ่านทันทีที่เครื่องเล่นขึ้นเพลง (B267-20 ด่านเต็มตกข้อ ข4 สองรอบเพราะตัวจดเดินเป็นรอบยังไม่ทันจด)', /const c8 = await until\(C, playingV\(P1\), 8000\);/.test(LP) && /const r8 = \[await until\(A, [^\n]*await until\(B, [^\n]*await until\(C, /.test(LP) && /c8 > 0 && r8\.every\(x => x > 0\)/.test(LP) && LP.indexOf('const r8 = [') < LP.indexOf('const sA = (await seqA())')); }
          { const RN = rd('tools/tests-r209/r266/t_rain266.js'); ok('ชุดฝนวัดความดังกลางแจ้ง (ก่อนฝนและฝนหนัก) ที่สนามหญ้าห่างถนน และนับเฉพาะตัวอย่างที่เกมบอกว่าไม่มีรถในระยะ 90 ช่อง ไม่วัดตรงที่ยืนบนถนนซึ่งรถจะจอดรอคน (B267-19 เรื่องเดียวกับ B266-16)', /await openAt\(\); const q0 = await rmsOpen\(A, 12, 1\); await backA\(\);/.test(RN) && /await openAt\(\); lv\.open = await rmsOpen\(A, 10\); await backA\(\);/.test(RN) && /window\.__MW\.sys\.traffic\.near\(S\.x,S\.y,90\)\.length/.test(RN) && /if \(r\[1\] === 0\) v\.push\(r\[0\]\); else car\+\+/.test(RN) && !/(q0|lv\.open) = await rms\(/.test(RN)); } }
        { const HV = ['tools/tests-r209/r262/t_r262.js', 'tools/tests-r209/r263/t_r263.js', 'tools/tests-r209/r265/t_car265.js'].filter(f => /M\.run\('all'\)\.(some|map)\(r=>r\.id/.test(rd(f))); ok('ชุดทดสอบที่หาช่องยืนให้ผู้เล่น ถามเฉพาะกฎตำแหน่งของเกม ไม่รันตัวกันทั้งชุดทุกช่องที่ลอง (หน้าเกมของเครื่องทดสอบเคยค้าง 17 วินาที B267-16)', HV.length === 0, HV.join(' ')); }
        ok('ตัวช่วยเข้าสู่ระบบของชุดทดสอบ: รอให้ปุ่มถูกผูกก่อนกรอก อ่านค่าในช่องกลับมาเทียบก่อนกด (ค่าที่ช่องตัดตามความยาวสูงสุดถือว่าตรง B267-17) และบอกสภาพหน้าเมื่อเกมไม่เริ่ม (B267-14)', /typeof a\.onclick === 'function' && typeof b\.onclick === 'function'/.test(HS) && /el\.value === v\[i\] \|\| \(m > 0 && el\.value === v\[i\]\.slice\(0, m\)\)/.test(HS) && /harness\.login: เกมไม่เริ่มใน 120 วินาที/.test(HS) && /await formFill\(P\.page, name, mail/.test(TT));
        ok('เช็คลิสต์ข้อ 45 บอกวิธีหยุดด่านแบบบังคับและให้ตรวจว่าไม่มีเบราว์เซอร์ค้าง (B267-15)', /^45\. .*kill -9.*ไม่มีเบราว์เซอร์ค้าง/m.test(rd('CLAUDE.md')));
        ok('ตัวเปิดเกมของชุดทดสอบ (harness.js และ p197.js) แทนที่อยู่เซิร์ฟเวอร์จริงในไฟล์เกมทุกครั้ง และหยุดถ้ายังเหลือ ห้ามให้ชุดทดสอบต่อเครื่องจริง (B267-12)', HS.includes("if (THM.real(this.html)) throw") && /else this\.html = THM\.blank\(this\.html\)/.test(HS) && P7.includes("if (TH.real(html)) throw") && /const real = s =>/.test(rd('tools/tests-r209/r267/thmode.js'))); } }
    ok('ลายนิ้วมือของธุรกรรม: สูตรฝั่งตัวเชื่อมกับฝั่งเซิร์ฟเวอร์ตรงกันทุกตัวอักษร ขนาดข้อความยาวเท่ากัน (B267-01)', line(AD, 'canon').length > 100 && line(AD, 'canon') === line(CO, 'canon') && line(AD, 'hashVal').length > 100 && line(AD, 'hashVal') === line(CO, 'hashVal') && /^const BIG = 512;/m.test(AD) && /^const BIG = 512;/m.test(CO));
    ok('ตัวเชื่อมเซิร์ฟเวอร์ไทย: ธุรกรรมส่งลายนิ้วมือไม่ส่งค่าเดิมทั้งก้อน ไม่ลดหรือหยุดงานตามสถานะจอดับ (B267-01 กฎเหล็กข้อ 13)', /o: 'txc', p: path, h: hashVal\(base\)/.test(AD) && !/o: 'txc'[^}]*\bb: /.test(AD) && !/visibilityState|document\.hidden|pagehide|\bfreeze\b/.test(AD));
    const API = ['getDatabase', 'ref', 'child', 'query', 'orderByChild', 'orderByKey', 'orderByValue', 'startAt', 'endAt', 'equalTo', 'startAfter', 'endBefore', 'limitToFirst', 'limitToLast', 'get', 'set', 'update', 'remove', 'push', 'onValue', 'onChildAdded', 'onChildChanged', 'onChildRemoved', 'onChildMoved', 'off', 'onDisconnect', 'serverTimestamp', 'increment', 'runTransaction', 'goOffline', 'goOnline'];
    const miss = API.filter(n => !new RegExp('^export (const|function|async function) ' + n + '\\b', 'm').test(AD));
    ok('ตัวเชื่อมเซิร์ฟเวอร์ไทย: มีคำสั่งฐานข้อมูลครบทุกชื่อที่เกมเรียก', miss.length === 0, miss.join(' '));
    { const GT = rd('tools/gate.js'), L = [...new Set([...GT.matchAll(/tools\/tests-r209\/[\w.\/-]+\.js/g)].map(m => m[0]))].filter(t => fs.existsSync(path.join(REPO, t))), miss = L.filter(t => { const x = rd(t); return /window\.__R5DGH/.test(x) && !/อสูรเดินเตร่: \(ตัวคิดใช้เวลาเกิน/.test(x) });
      ok('ชุดทดสอบในด่านที่อ่านตัวตรวจตอนเริ่มโดยตรงต้องกรองคำเตือนความเร็วเครื่องของอสูรเดินเตร่ทุกชุด (B263-03 B268-12 เกิดซ้ำเป็น B267-05)', L.length > 30 && miss.length === 0, miss.join(' ')); }
    { const TT = rd('tools/tests-r209/r267/t_th267.js'); ok('ชุดทดสอบเซิร์ฟเวอร์ไทย: ดูว่าตัวตรวจว่างผ่านตัวรอ clean เท่านั้น ไม่ดูครั้งเดียวทันทีหลังเปิดเกมหรือหลังเหตุขัดข้อง (B267-04)', (TT.match(/\(await chk\([A-Za-z]\)\)\.length === 0/g) || []).length === 1 && /const clean = \(P, ms\) => until\(async \(\) => \(await chk\(P\)\)\.length === 0, ms \|\| 20000\);/.test(TT) && (TT.match(/await clean\(/g) || []).length >= 10); }
    { const F4 = rd('tools/tests-r209/r264/t_foot264.js'); ok('ชุดเสียงเท้ารอบ 264: มีตัวกันปุ่มค้างเองของเครื่องทดสอบ วัดเวลากดจนปล่อย ถ้าค้างถึงเกณฑ์เดินรอบนั้นใหม่เอง ไม่ตัดสินจากรอบที่เครื่องหน่วง (B267-07)', /const HOLD264 = 1[0-4]\d,/.test(F4) && /if \(q\.hold < HOLD264\) break;/.test(F4) && /addEventListener\('keyup'/.test(F4) && /hold = await holdGet\(W\)/.test(F4)); }
    { const O6 = rd('tools/tests-r209/r266/t_one266.js'); ok('ชุดปุ่มเดียวจบรอบ 266: ทุกครั้งที่วางผู้เล่นต้องถามกฎ w_pos ของเกม วางบนช่องที่เดินไม่ได้ข้อ ฌ4 ตกทุกครั้งพร้อมพิกัด ไม่ปล่อยให้ตกแบบสุ่ม (B267-08)', /tp: tp0,/.test(O6) && /const BADTP = \[\], tp = async/.test(O6) && /r\.id==='w_pos'/.test(O6) && /BADTP\.length === 0/.test(O6) && !/tp\(A, 299, 345\)/.test(O6)); }
  }
  // B262-07 เสียงของข้อความจากการกดปุ่มเล่นซ้ำได้เร็ว
  ok('เสียงของข้อความที่เกิดจากการกดปุ่มเล่นซ้ำได้ทุก 0.15 วินาที (B262-07)', /x\[3\]\|\|\(n-lastInputT<500\?150:800\)/.test(AE), '');
}
// 2.x รอบ 266 กฎเหล็กข้อ 16 ปุ่มเดียวจบ (B266-01 ถึง B266-05) และข้อ 19 ข้อความกระชับ (B266-06 B266-12)
{ const PH = rd('src/modern/systems/phoneSystem.js'), BD = rd('src/modern/systems/bodySystem.js'), CR = rd('src/modern/systems/carSystem.js'), noC = s => s.replace(/\/\*[\s\S]*?\*\//g, '');
  const cnt = (s, re) => (noC(s).match(re) || []).length, ph = noC(PH), it = ph.slice(ph.indexOf('const items=('), ph.indexOf('const reItems='));
  ok('ปุ่มเดียวจบ: กินได้จากกระเป๋าทางเดียว ไม่มีเมนูกินแยก (B266-01)', !/eatMenu\s*[:=]\s*(\(|function|[a-z]+=>)/.test(noC(BD)) && /KC\.eatMenu!=='x'/.test(BD), '');
  ok('ปุ่มเดียวจบ: ล็อกรถ เชิญผู้โดยสารลง ต่อสัญญา และเรียกน้ำมัน สั่งได้ที่เดียว (B266-02)', cnt(CR, /[^.\w]lockT\(\)/g) === 1 && cnt(CR, /[^.\w]ejectAll\(\)/g) === 1 && cnt(CR, /=>extend\(\)/g) === 1 && cnt(CR, /=>callFuel\(\)/g) === 1, 'ล็อก ' + cnt(CR, /[^.\w]lockT\(\)/g) + ' เชิญลง ' + cnt(CR, /[^.\w]ejectAll\(\)/g) + ' ต่อสัญญา ' + cnt(CR, /=>extend\(\)/g) + ' น้ำมัน ' + cnt(CR, /=>callFuel\(\)/g));
  ok('ปุ่มเดียวจบ: โทรศัพท์ในโลกปัจจุบันไม่มีรายการงานในเมือง ร่างกาย นาฬิกา และแผนที่ซ้ำกับปุ่มของมันเอง (B266-03)', it.length > 500 && !/a:'(jobs|body|clock|map)'/.test(it), 'ยาว ' + it.length);
  const r = cp.spawnSync(process.execPath, ['tools/msglen.js', '--check'], { cwd: REPO, encoding: 'utf8', timeout: 120000, maxBuffer: 16 * 1024 * 1024 }), o = (r.stdout || '') + (r.stderr || '');
  ok('ข้อความกระชับ: ไม่มีข้อความใหม่ที่ยาวเกินเพดาน และไม่มีจุดที่อ่านรายการรวดเดียวเป็นข้อความเดียว (B266-06 B266-12)', r.status === 0 && /^ผ่าน /m.test(o), o.split('\n').slice(0, 5).join(' / ').slice(0, 500));
}
// รอบ 272 ข่าวใหม่ขึ้นไปอยู่บนสุดเสมอ ชุดทดสอบของรอบเก่าจึงห้ามคาดว่าข่าวตัวเองอยู่บนสุดของทั้งหมด ต้องยอมข่าวรอบใหม่กว่า (B270 แก้ชุดรอบ 269 แล้วเกิดซ้ำเป็น B272-03)
{ const bad = [...new Set((rd('tools/gate.js').match(/tools\/tests-r209\/[A-Za-z0-9_./-]+\.js/g) || []))].filter(f => fs.existsSync(path.join(REPO, f))).filter(f => { const t = rd(f); return /\btop\b[^\n]{0,40}===\s*'r\d{3}'/.test(t) && !/\+m\[1\]\s*(>|<|<=|>=)\s*\d{3}/.test(t) });
  ok('ชุดทดสอบในด่านไม่คาดว่าข่าวรอบตัวเองอยู่บนสุดของ F5 โดยไม่ยอมข่าวรอบใหม่กว่า (B272-03)', bad.length === 0, bad.join(' ')); }
// รอบ 272 ผู้ตรวจระบบตอบเองในเกม: อยู่ครบทุกจุดที่เรียก อ่านออกเสียงจริง ไม่ส่งข้อมูลเพิ่ม คลังคำถามเพิ่มได้อย่างเดียว (B272-01 B272-02)
{ const IQ = rd('src/game/inspector.js'), WS = rd('src/game/world-system.js'), AE = rd('src/game/audio-engine.js'), U2 = rd('src/game/ui-manager.js'), Q = require(path.join(REPO, 'tools/tests-r209/r272/q272.js'));
  ok('ผู้ตรวจระบบถูกเรียกจากแชทโลก แชทแผนที่ และข้อความถึงทีมงานครบ', /HOOK\.insp\.world\(fr,msg\)/.test(WS) && /HOOK\.insp\.map\(/.test(AE) && /HOOK\.insp\.priv\(/.test(U2) && /HOOK\.npcAns=/.test(WS));
  ok('คำตอบของผู้ตรวจระบบขึ้นช่องอ่านด่วนเอง ไม่ผ่านตัวส่งเข้าแชทเดิมที่ไม่อ่านออกเสียง (B272-01)', /__SR\.again\(line\)/.test(IQ) && !/__CHATIN108\s*\(/.test(IQ));
  ok('ผู้ตรวจระบบไม่ส่งข้อมูลขึ้นเซิร์ฟเวอร์และไม่ใช้รูปแบบที่ Safari เก่าอ่านไม่ได้ (B272-02)', !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|__MPX/.test(IQ) && !/\(\?<[=!]/.test(IQ));
  ok('คลังคำถามจริงของผู้ตรวจระบบไม่ลดลง (ถาม 158 คุยเล่น 96)', Q.ASK.length >= 158 && Q.QUIET.length >= 96); }
// รอบ 272 กฎเหล็กข้อ 21 ถึง 25: F1 คือเช็คปิงอย่างเดียว คู่มือปุ่มเปิดจากคู่มือ U และ Shift ทับ และกฎชุดเซิร์ฟเวอร์ตัดสินอยู่ครบ (กันแชตอื่นรวมงานแล้วกฎหาย)
{ const UI = rd('src/game/ui-manager.js'), BD = rd('src/modern/systems/bodySystem.js'), TS = rd('src/game/thai-server.js'), CM = rd('CLAUDE.md'), SO = fs.existsSync(path.join(REPO, 'docs/rules/standing-orders-r272.md')) ? rd('docs/rules/standing-orders-r272.md') : '';
  ok('ปุ่ม F1 คือเช็คปิงของเซิร์ฟเวอร์ในทุกที่ (คีย์บอร์ด แผงปุ่มสัมผัส เมนูโทรศัพท์ โลกปัจจุบัน) และคู่มือปุ่มเปิดได้จาก Shift ทับ และคู่มือ U (กฎเหล็กข้อ 24)', /[,{]F1:'ping'/.test(UI) && /'S\+\/':'help'/.test(UI) && /\['F1','F1','เช็คปิง/.test(UI) && /\['เช็คปิงของเซิร์ฟเวอร์ \(F1\)','F1'\]/.test(UI) && /F1:'เช็คปิงของเซิร์ฟเวอร์'/.test(UI) && /\{t:'คู่มือปุ่มทั้งหมด',g:'keys'\}/.test(UI) && /kput\('ok','[^']*\bping\b/.test(BD) && /A\.ping=function/.test(TS) && !/กด F1 (ฟังปุ่ม|เลือก|เปิดคู่มือ)/.test(SRC));
  ok('ปิงที่บอกผู้เล่นวัดจริงตอนกดด้วยคำสั่งของเซิร์ฟเวอร์ ไม่มีค่าประมาณและไม่มีตัวจับเวลาค้าง (กฎเหล็กข้อ 24)', /export function thaiPing\(ms\) \{[\s\S]{0,400}rpc\(\{ o: 'ping' \}/.test(rd('thai-db.js')) && /p=m\.thaiPing\(PGWAIT\)/.test(TS) && !/setInterval/.test(TS.slice(TS.indexOf('[game 002810]'))));
  ok('กฎเหล็กข้อ 21 ถึง 25 อยู่ใน CLAUDE.md ครบ และฉบับเต็มมีครบทุกข้อ', [21, 22, 23, 24, 25].every(n => new RegExp('^' + n + '\\. .*standing-orders-r272\\.md', 'm').test(CM) && SO.includes('## กฎข้อ ' + n + ' '))); }
// รอบ 266 กฎเหล็กข้อ 20 (B266-11 เกิดซ้ำเป็น B266-15): ชุดทดสอบในด่านห้ามรอข้อความที่ไม่มีในเกมแล้ว
{ const r = cp.spawnSync(process.execPath, ['tools/testwords.js', '--check'], { cwd: REPO, encoding: 'utf8', timeout: 120000, maxBuffer: 16 * 1024 * 1024 }), o = (r.stdout || '') + (r.stderr || '');
  ok('ชุดทดสอบในด่านไม่รอข้อความที่หายไปจากเกม (กฎเหล็กข้อ 20 B266-15)', r.status === 0 && /^ผ่าน /m.test(o), o.split('\n').slice(0, 6).join(' / ').slice(0, 600)) }
// รอบ 266 (B266-10): ย่อข้อความแล้วคำขึ้นต้นที่ตารางเสียงประกอบและตัวจัดหมวดใช้ ต้องยังอยู่
{ const N = [['ui-manager.js', "' รายการ เรียงจากเก่าสุดถึงใหม่สุด'"], ['ui-manager.js', "menu('รายละเอียดอัพเดทที่ '"], ['world-system.js', "'ยันต์ทำงาน ย่นทางไป '"], ['world-system.js', "'สร้าง แก่นอสูรขั้นที่ '"], ['world-system.js', "'เจ้าพ่ายแพ้ให้ '"], ['audio-engine.js', "'ตวัดเบ็ดได้ปลา 1 ตัว '"], ['combat-system.js', "'ปราณฟื้นฟู ฟื้นเลือดต่อเนื่อง '"], ['item-economy-system.js', "รอดตาย เลือด '"]].filter(a => !rd('src/game/' + a[0]).includes(a[1]));
  ok('ข้อความที่ย่อแล้วยังขึ้นต้นด้วยคำที่ตารางเสียงประกอบและตัวจัดหมวดใช้ (B266-10)', N.length === 0, N.map(a => a.join(' ')).join(' / ')) }
// รอบ 268 (B263-03 เกิดซ้ำเป็น B268-12): ชุดช่องส่วนตัวต้องกรองคำเตือนความเร็วเครื่องของอสูรเดินเตร่ทั้งในคอนโซล ตัวตรวจเบื้องหลัง และตัวตรวจตอนเริ่ม
{ const P7 = rd('tools/tests-r209/r237/t_priv237.js');
  ok('ชุดช่องส่วนตัวไม่ใช้คำเตือนเวลาคิดของอสูรเดินเตร่ตัดสินข้อ ง1 ง2 (B263-03 B268-12)', /chk0\.filter\(t => !ROAM237\.test/.test(P7) && /dg0\.filter\(t => !ROAM237\.test/.test(P7), '') }
// รอบ 268 เพลงในรถ (docs/rules/modern-world-add-r268.md): ข้อบังคับของ YouTube และบทเรียน บ17 บ18 B268-02 B268-04 B268-05
{ const RS = rd('src/modern/systems/radioSystem.js').replace(/\/\*[\s\S]*?\*\//g, ''), CR8 = rd('src/modern/systems/carSystem.js');
  ok('เพลงในรถเล่นผ่านเครื่องเล่นของ YouTube เท่านั้น ไม่ดึง ไม่ส่งต่อ และไม่ดัดเสียงเอง (กฎรอบ 268 ข้อ 2.1 2.3)', /new window\.YT\.Player\(/.test(RS) && !/new Audio\(|AudioContext|decodeAudioData|captureStream|createMediaElementSource|createBiquadFilter|googlevideo|ytimg|youtube-dl|yt-dlp/.test(RS), '');
  ok('เพลงในรถ: เครื่องเล่นเป็นแถบเต็มความกว้างที่ดันเนื้อหาเกมลง ไม่เป็นกรอบลอยทับปุ่ม (B268-02 B268-03)', /top:0;left:0;right:0;height:'\+BOXH/.test(RS) && /H\.style\.paddingTop=BOXH\+'px'/.test(RS) && /H\.style\.paddingBottom=BOXH\+'px'/.test(RS) && !/document\.body\.style/.test(RS) && /R9\('rd_band'/.test(RS), '');
  ok('เพลงในรถ: ปุ่มตามสถานการณ์อยู่ท้ายปุ่มของรถทั้งคนขับและผู้โดยสาร ป้ายเป็นรูป (ปุ่ม 9) (B268-04 B268-05)', /add\('เพลงในรถ \(ปุ่ม 9\)'/.test(RS) && /'mwrc21',0\);RS268\(add\);return\}/.test(CR8) && /'mwrc17',0\);RS268\(add\)\}/.test(CR8) && (CR8.match(/RS268\(add\)/g) || []).length === 2, '');
  ok('เพลงในรถ: ชื่อเพลงจากนอกเกมถูกตัดก่อนพูดและขึ้นเมนูทุกจุด (B268-06)', !/tell\('[^']*'\+\(?(x|o|OW\.pend)\.tt/.test(RS) && !/t:x\.t[+|,]/.test(RS), '') }
// รอบ 269 เพลงจากรถรอบตัว (docs/rules/modern-world-add-r269.md): B269-01 ถึง B269-05 และข้อบังคับข้อ 2 ถึง 4
{ const RS = rd('src/modern/systems/radioSystem.js').replace(/\/\*[\s\S]*?\*\//g, ''), BD9 = rd('src/modern/systems/bodySystem.js'), G9 = rd('tools/gate.js');
  ok('เพลงจากรถรอบตัว: ความดังคิดจากความดังตามระยะของเกมตัวเดียว (HOOK.spAt) คูณค่านอกรถที่ต่ำกว่า 1 ชั้นเดียว ไม่ลดซ้อน (กฎรอบ 269 ข้อ 2.1 บทเรียน ต1)', /const spG=\(x,y,R\)=>\{try\{const p=[^;]*HOOK\.spAt\(x,y,R\)/.test(RS) && /OUTK=\.5[,;]/.test(RS) && /ROUT=40,RHOLD=46/.test(RS) && (RS.match(/OUTK\*/g) || []).length === 1, '');
  ok('เพลงจากรถรอบตัว: ก้าวแล้วความดังเปลี่ยนทันที ตัวปรับลงทะเบียนใน HOOK.stepAu และมีกฎ rd_step269 (เช็คลิสต์ข้อ 16)', /L\.indexOf\(stepVol\)<0\)L\.push\(stepVol\)/.test(RS) && /R9\('rd_step269'/.test(RS) && /R9\('rd_out269'/.test(RS) && /R9\('rd_near269'/.test(RS), '');
  ok('เพลงจากรถรอบตัว: ปุ่มของคนเดินเท้าต่อท้ายปุ่มตามสถานการณ์ที่เดียว ใช้ป้ายและเมนูเดิม ไม่เพิ่มปุ่มใหม่ (กฎเหล็กข้อ 16)', (BD9.match(/RD9\.ctxOut\(add\)/g) || []).length === 1 && (RS.match(/add\('เพลงในรถ \(ปุ่ม 9\)'/g) || []).length === 2 && !/เพลงจากรถ \(ปุ่ม/.test(RS), '');
  ok('เพลงในรถ: หลังโหลดและหลังโฆษณา เข้าท่อนล่าสุดทันทีโดยไม่ใช้งบของตัวไล่ปกติ และตัวไล่ปกติไม่ปิดตัวเอง 2 นาที (B269-01)', /else if\(!RX\.land\)landTry\(w,now\);else sync\(w,now\)/.test(RS) && !/RX\.syncOff=now\+/.test(RS) && /RX\.seeks=RX\.seeks\.filter\(t=>now-t<60000\);if\(RX\.seeks\.length>=3\)return;/.test(RS) && !/landTry=[^;]*RX\.seeks\.push/.test(RS), '');
  ok('เพลงในรถ: ค้างโหลดต้องนานเกิน 30 วินาทีและห่างจากโหลดก่อน 3 นาทีจึงโหลดใหม่ เล่นวนไม่โหลดใหม่ทุกรอบ (B269-01 B269-03)', /if\(s===3\)\{if\(now-RX\.stT>30000&&now-RX\.loadT>180000\)load\(w,now\)\}/.test(RS) && /if\(w\.lp&&!w\.pend\)loopGo\(w,now\)/.test(RS), '');
  ok('เพลงในรถ: สถานะจบที่ตามด้วยเล่นหรือโหลด ไม่นับว่าเพลงจบ และความยาวในแถวข้อมูลที่เป็นของโฆษณาไม่ทำให้ผู้ฟังหยุดแล้วโหลดใหม่ (B269-04 B269-05)', /const durWait=/.test(RS) && /if\(own\|\|!durWait\(o,now\)\)return null/.test(RS) && /RX\.endK===w\.k&&!w\.lp&&RX\.endD===w\.d/.test(RS) && /const anchor=/.test(RS), '');
  ok('ตัวตรวจรอบ 168 แยกกรณีทั้งหน้าเกมค้างออกก่อนฟ้องว่าตัวซ่อมหยุดทำงาน (B269-11)', /Date\.now\(\)-W\.last>15000&&Date\.now\(\)-B\.last<10000\)o\.push\('รอบ 168: ตัวซ่อมหยุดทำงาน'\)/.test(rd('src/game/sect-npc-system.js')), '');
  ok('ด่านมีชุดเพลงจากรถรอบตัวรอบ 269 และชุดเพลงในรถรอบ 268 อยู่ก่อนด่านสุดท้าย', G9.indexOf('r269/t_out269.js') > G9.indexOf('r268/t_radio268.js') && G9.indexOf('r268/t_radio268.js') > 0 && G9.indexOf('r269/t_out269.js') < G9.indexOf("['tools/tests-r209/r258/t_base258.js']"), '') }
// รอบ 270 เล่นวนทุกเพลง (docs/rules/modern-world-add-r270.md)
{ const RS = rd('src/modern/systems/radioSystem.js').replace(/\/\*[\s\S]*?\*\//g, ''), G0 = rd('tools/gate.js');
  ok('เล่นวนทุกเพลง: แถวข้อมูลตั้งวนเพลงเดียวเฉพาะตอนรายการมีเพลงเดียว และเพลงที่เกมเปิดต่อเองไม่เปลี่ยนลำดับรายการ (กฎรอบ 270 ข้อ 2)', /const lpRow=\(\)=>CFG\.lp&&!plOn\(\)\?1:0/.test(RS) && /lp:lpRow\(\)/.test(RS) && !/lp:CFG\.lp\?1:0/.test(RS) && /if\(P\.auto\)histDur\(P\.v,d\);else histAdd\(P\.v,tt9,d\)/.test(RS), '');
  ok('เล่นวนทุกเพลง: เพลงถัดไปขึ้นเองโดยไม่พูด ไม่ลบแถวข้อมูลระหว่างรอเพลงถัดไป และเพลงที่เปิดไม่ได้ถูกข้าม (กฎรอบ 270 ข้อ 3)', /auto:1\}/.test(RS) && !/auto:1[^;]{0,200}tell\(/.test(RS) && /&&!\(OW\.pend&&OW\.pend\.auto\)\)\{if\(!plGo\(now,st,o\)\)/.test(RS) && /if\(P\.auto\)\{PL\.bad\[P\.v\]=1/.test(RS), '');
  ok('เล่นวนทุกเพลง: รูปแถวข้อมูลเดิม เพลงเดียวต่อแถว รายการจำ 200 เพลงในเครื่อง มีกฎ rd_pl270 และด่านมีชุดรอบ 270', /HMAX=200,/.test(RS) && /R9\('rd_pl270'/.test(RS) && /'y1\|'\+/.test(RS) && !/'y2\|'/.test(RS) && G0.indexOf('r270/t_loop270.js') > G0.indexOf('r269/t_out269.js') && G0.indexOf('r270/t_loop270.js') < G0.indexOf("['tools/tests-r209/r258/t_base258.js']"), '') }
// รอบ 271 คิวแชทและช่องข้อความส่วนตัว (docs/reports/round271.md)
{ const SG = rd('src/game/security-guard.js'), WS = rd('src/game/world-system.js'), RU = JSON.parse(rd('firebase.rules')).rules, G1 = rd('tools/gate.js');
  const gap = k => +((new RegExp(k + ":\\{q:\\[\\],busy:0,last:0,gap:(\\d+)").exec(SG) || [])[1] || 0), lim = w => +((/now - (\d+)/.exec(w) || [])[1] || 0);
  const lw = lim(RU.worldchat.$uid['.write']), lm = lim(RU.mapchat.$zone.$uid['.write']);
  ok('คิวแชทส่งห่างกว่าช่วงที่กฎฐานข้อมูลบังคับอย่างน้อย 0.1 วินาที ทั้งแชทโลกและแชทแมพ และข้อความแชททุกท่อนเข้าคิว (B271-01)', lw > 0 && lm > 0 && gap('w') >= lw + 100 && gap('m') >= lm + 100 && /chatSplit\(text,max\)\.forEach\(p=>\{if\(c9\.q\.length<30\)c9\.q\.push/.test(SG) && !/\(w\?sendW:send\)\(p\)/.test(SG), 'กฎ ' + lw + ' ' + lm + ' คิว ' + gap('w') + ' ' + gap('m'));
  ok('ข้อความส่วนตัวใช้ช่องหมุนเวียน ไม่ใช้ช่องเดียวต่อคู่ กฎรับเฉพาะช่องที่ขึ้นต้นด้วยรหัสของผู้ส่งเอง (B271-03)', /for\(const p of chatSplit\(text,120\)\)await pmPut\(to\.id,/.test(SG) && /const id=pmFrom\(key\);/.test(SG) && RU.pm.$to.$from['.write'].includes("$from.beginsWith(auth.uid + '_') && $from.matches(/_[0-4][0-9]$/)"));
  ok('ประกาศปราบราชันอสูรส่งข้อความเดียวต่อคน (B271-02) และด่านมีชุดรอบ 271', /PB\.ann=\[t\];HOOK\.wAnn\(t\)/.test(WS) && (WS.match(/HOOK\.wAnn\(/g) || []).length === 1 && G1.includes('r271/t_chat271.js')); }
// รอบ 271 ตัวตรวจบนเซิร์ฟเวอร์และตัวสำรองรายวันบนเครื่อง (server/README.md)
{ const IN = rd('server/deploy/install.sh'), BD = rd('server/deploy/backup-daily.sh').split('\n').filter(l => !/^\s*#/.test(l)).join('\n'), WA = rd('server/src/watch.js'), SV = rd('server/src/server.js'), G2 = rd('tools/gate.js');
  ok('ตัวสำรองรายวันบนเครื่องถ่ายสำเนาด้วย snap-live.sh (VACUUM INTO) ห้ามใช้คำสั่ง .backup ของ sqlite3 ที่ไม่มีวันจบเมื่อผู้เล่นเขียนตลอด (B271-04)', /backup-daily\.sh/.test(IN) && !/\.backup /.test(IN) && /snap-live\.sh/.test(BD) && !/\.backup|sqlite3/.test(BD) && /VACUUM INTO/.test(rd('server/deploy/snap-live.sh')));
  ok('ตัวตรวจบนเซิร์ฟเวอร์: ข้อความที่ออกหน้าสถานะผ่านตัวกรอง label ทุกจุด ไม่มีข้อความดิบ และด่านมีชุดทดสอบ', (WA.match(/label\(h\.e\.m, h\.u\)/g) || []).length === 2 && !/o: \{[^\n]*h\.e\.m[^,)]*[}\]]/.test(WA.replace(/label\(h\.e\.m, h\.u\)/g, '')) && /watch: S\.watch \? S\.watch\.status\(\) : null/.test(SV) && G2.includes('server/test/t_watch271.js')); }
// รอบ 276 บอททดสอบภาระและเซิร์ฟเวอร์ที่ใช้แรงน้อยลง (docs/reports/round276.md)
{ const G3 = rd('tools/gate.js'), BO = rd('tools/bots/crowd.js'), SV = rd('server/src/server.js'), ST = rd('server/src/store.js'), cnt = [], eat = [];
  for (const f of fs.readdirSync(path.join(REPO, 'server/test')).filter(x => /^t_.*\.js$/.test(x))) { const s = rd('server/test/' + f), h = /ต้องขึ้น ผ่าน (\d+) ไม่ผ่าน 0/.exec(s), g = new RegExp('server/test/' + f.replace('.', '\\.') + "'\\], o => /ผ่าน (\\d+) ไม่ผ่าน 0/").exec(G3); if (!g || (h && h[1] !== g[1])) cnt.push(f); s.split('\n').forEach((l, i) => { if (/[;})]\s*\/\/[^\n]*?\b(ok|T|ck)\((?=[^\n]*\);)/.test(l)) eat.push(f + ':' + (i + 1)); }); }
  ok('ชุดทดสอบของเซิร์ฟเวอร์อยู่ในด่านทุกชุด จำนวนข้อที่หัวไฟล์กับในด่านตรงกัน และไม่มีข้อทดสอบถูกหมายเหตุ // กลางบรรทัดกลืน (B276-03)', !cnt.length && !eat.length, [...cnt, ...eat].join(' '));
  ok('บอททดสอบภาระ: ขั้นพลังในเซฟตรงกับในตำแหน่ง (กฎฐานข้อมูลรับจริง) และเวลาไปถึงคนข้างๆ คิดจากช่องเวลาเท่านั้น (B276-01 B276-02)', /v: \{ js, st: b\.lv, sv: b\.svn/.test(BO) && /t, lv: b\.lv, pv: 0/.test(BO) && /if \(t > 1e12 && u !== b\.uid/.test(BO));
  // ช่องย่อยที่เกมใช้เก็บของในช่องหน่วยความจำของเซิร์ฟเวอร์ ชื่อใหม่ต้องตัดสินก่อนว่าหายได้ (tmp) หรือต้องอยู่ข้ามการเริ่มบริการใหม่ (keep และเพิ่มใน DEFAULT_KEEP ของ server/src/server.js คู่กับ t_keep276.js)
  { const SS = require('../server/src/server.js'), K = SS.DEFAULT_KEEP, keep = ['rjbiz', 'ys1_'], tmp = ['mwcar', 'mwride', 'mwradio'], seen = new Set(), AE = rd('src/game/audio-engine.js'), WS = rd('src/game/world-system.js');
    for (const f of walk('src')) for (const m of rd(f).matchAll(/['"`]mapchat\/([a-z0-9_]+)/g)) seen.add(m[1]); const un = [...seen].filter(x => !keep.includes(x) && !tmp.includes(x));
    ok('ของที่เกมเก็บในช่องหน่วยความจำของเซิร์ฟเวอร์ ตัดสินแล้วทุกช่องว่าหายได้หรือต้องอยู่ข้ามการเริ่มใหม่ และช่องที่ต้องอยู่ถูกเก็บลงดิสก์จริง (B276-06)', !un.length && seen.has('rjbiz') && keep.every(k => K.mapchat.test(k)) && tmp.every(k => !K.mapchat.test(k)) && K.bossdmg.test('wbx_1') && K.bossdmg.test('rjx1') && !K.bossdmg.test('fb_pboar') && !K.bossdmg.test('m~a~b') && /const lotKey=\(u,k,lot\)=>'rj'\+u/.test(AE) && /const bid=\('wb'\+sh\.key/.test(WS) && SS.DEFAULT_MEM.join() === 'presence,online,boom,bossdmg,voice,pvp,worldchat,mapchat', un.join(' ')); }
  ok('เซิร์ฟเวอร์: ข้อความที่รอส่งรวมเที่ยวไปก่อนข้อความใหม่เสมอ และลืมคำตอบของกฎที่จำไว้ก่อนเขียนทุกครั้ง (B276-04)', /S\.idle\.add\(c\); return; \}\n\s*unlazy\(c\); c\.out\.push\(str, coKey\);/.test(SV) && /function flush\(c\) \{\n\s*unlazy\(c\);/.test(SV) && /BEGIN IMMEDIATE'\); this\.forget\(ops\);\n\s*try \{/.test(ST)); }
// รอบ 277 ชื่อบัญชี (B277-01 ถึง B277-03 เรื่องเดียวกับรอบ 179 ที่เกิดซ้ำ จึงเป็นข้อตรวจอัตโนมัติตามกฎเหล็กข้อ 14)
{ const SG = rd('src/game/security-guard.js'), GC = rd('src/game/game-core.js'), UI = rd('src/game/ui-manager.js'), G3 = rd('tools/gate.js');
  const wr = (SG.match(/\b(?:setDoc|updateDoc|tx\.set)\([^\n]*?\{[^{}]*\bname:[\w.]+/g) || []).map(x => /\bname:([\w.]+)$/.exec(x)[1]).sort().join(' '); // ใครเขียนช่องชื่อของบัญชี: nm = ยันต์เปลี่ยนชื่อ v.name = สร้างบัญชี
  const body = (s, n) => (new RegExp('const ' + n + '=(n=>[^;]+);').exec(s) || [])[1] || '';
  ok('การเซฟไม่เขียนชื่อบัญชีทับ คนที่เขียนชื่อได้มีแค่ตอนสร้างบัญชี ยันต์เปลี่ยนชื่อ และ nmW9 (B277-01 B277-02)', wr === 'nm v.name' && (SG.match(/Object\.assign\(\{email:email,save:js,t:now\},nmW9\(js\)\)/g) || []).length === 2 && !/\{name:name\b/.test(SG), wr);
  ok('สูตรบอกว่าอะไรคือชื่อจริง ของหน้าเข้าสู่ระบบ (nmOk9) กับของตัวเกม (NAMEOK179) เหมือนกันทุกตัวอักษร (B277-01)', body(SG, 'nmOk9').length > 40 && body(SG, 'nmOk9') === body(GC, 'NAMEOK179'), body(SG, 'nmOk9').slice(0, 80));
  ok('เข้าสู่ระบบใช้แค่อีเมลกับรหัสผ่าน ชื่อผิดไม่ปฏิเสธ คำทักในเกมบอกชื่อที่ถูก และด่านมีชุดรอบ 277 (B277-03)', /E\('l_in'\)\.onclick=async\(\)=>\{const v=vals\(\);if\(!v\.mail\|\|!v\.pw\)return msg\(/.test(SG) && !/ชื่อ อีเมล หรือรหัสผ่านไม่ถูกต้อง/.test(SG) && /window\.__NMTY=v\.name;/.test(SG) && /'ชื่อที่ถูกคือ ':'สวัสดี '/.test(UI) && G3.indexOf('r277/t_name277.js') > 0 && G3.indexOf('r277/t_name277.js') < G3.indexOf("['tools/tests-r209/r258/t_base258.js']")); }
// รอบ 277 ตัวจับเวลาของตัวจำลองจราจร (B277-06 เรื่องเดียวกับ B265-02 ที่เกิดซ้ำ) ลองสูตรจริงในไฟล์เกม: สะดุดครั้งเดียวไม่ฟ้อง ช้าจริงฟ้อง
{ const TR = rd('src/modern/systems/trafficSystem.js'), ex = (/TF\.avg=(TF\.msN<=5\?0:[^;]+);/.exec(TR) || [])[1], wn = (/const warmNote=(ms=>\{.*?\});\/\*/.exec(TR) || [])[1]; let r = 'อ่านสูตรไม่ได้';
  try { const run = (base, out) => { const TF = { msN: 0, avg: 0 }, f = new Function('TF', 'ms', 'return ' + ex); let mx = 0; for (let i = 0; i < 400; i++) { TF.msN++; TF.avg = f(TF, i === 200 ? out : base); mx = Math.max(mx, TF.avg); } return [mx, TF.avg]; };
    const W = L => { const TF = { warm: 0 }, f = new Function('TF', 'WL', 'return ' + wn)(TF, []); L.forEach(x => f(x)); return TF.warmMid; };
    r = run(.43, 400)[0] <= 4 && run(8, 8)[1] > 4 && W([400]) <= 150 && W([60, 400, 70]) <= 150 && W([300, 320, 310]) > 150 ? '' : 'สูตรให้ผลผิด ' + [run(.43, 400)[0], run(8, 8)[1], W([60, 400, 70]), W([300, 320, 310])].join(' '); } catch (e) { r = String(e.message); }
  ok('ตัวจับเวลาของตัวจำลองจราจรไม่ฟ้องเพราะสะดุดครั้งเดียว แต่ยังฟ้องเครื่องที่ช้าจริง (B277-06 B265-02)', r === '' && /TF\.avg<=4&&TF\.warmMid<=150/.test(TR), r); }
// รอบ 277 เปิดเกมไม่ค้างนาน (B277-05 B277-07)
{ const WS = rd('src/game/world-system.js'), GC = rd('src/game/game-core.js');
  ok('เปิดเกม: หาที่ว่างให้ผู้คนข้ามช่องนอกกรอบเมืองก่อนถามเขต และตัวตรวจตอนเริ่มทำทีละส่วนตอนไม่มีข้อความรอพูด (B277-05 B277-07)', /const freeNear=\(z,x,y\)=>\{const B=Z\.filter\(a=>a&&a\.id===z\);if\(!B\.some\(/.test(WS) && /if\(!B\.some\(a=>zIn\(a,X,Y\)\)\)continue;/.test(WS) && /window\.__PL277=q277;/.test(WS) && /window\.__SR\.q\(\)\.length>0/.test(GC) && !/setTimeout\(\(\)=>\{try\{SELF=selfCheck\(\)/.test(GC));
  ok('ตัวตรวจตอนเริ่มไม่นับสิ่งของเป็นคนซ้ำ ข้ามห้องในยานพาหนะ และดูซ้ำก่อนฟ้อง (B277-09 เรื่องเดียวกับที่รอบ 153 แก้)', /'fid'\+w\.fid:w\.npc\+\(w\.obj\?'\|'\+w\.n:''\)/.test(GC) && /!z\.inn&&!z\.cabin&&!L\.length/.test(GC) && /if\(re\.length\)\{p1=is\.map\(nk\);is=\[\];todo=re\.slice\(\)/.test(GC) && (rd('src/modern/systems/districtSystem.js').match(/z\.cabin=1;/g) || []).length === 3);
  ok('ตัวเข้าสู่ระบบกลางของชุดทดสอบ: กดเข้าเกมโดยไม่รอหน้าเกม และบัญชีใหม่ถือว่าตอบเมนูเลือกโลกแล้ว (B277-04 B277-08)', /'#l_new', \{ noWaitAfter: true/.test(rd('tools/tests-r209/ffb/harness.js')) && /if \(!opt\.world\) await p\.evaluate/.test(rd('tools/tests-r209/ffb/harness.js'))); }
// รอบ 279 กฎสูงสุดและกฎเหล็กข้อ 26 27 (docs/rules/standing-orders-r279.md)
{ const CM = rd('CLAUDE.md'), i0 = CM.indexOf('## กฎสูงสุด'), i1 = CM.indexOf('## 1. '), TOP = i0 > 0 && i1 > i0 ? CM.slice(i0, i1) : '', GC = rd('tools/gate-cloud.js'), CG = rd('src/game/game-core.js'), G9 = rd('tools/gate.js');
  ok('กฎสูงสุดอยู่ก่อนกฎเหล็กข้อ 1 ครบทุกเรื่อง (เชื่อมถึงกัน ช่วยจับผิด เสร็จก่อนไปช่วย) และเครื่องมือเรียกกระดานกลางให้เอง', ['12:08', '12:21', '12:30', 'tools/board.js'].every(t => TOP.includes(t)) && /require\('\.\/board'\)\.auto\(\)/.test(GC) && /B\.fails\(sha/.test(GC) && fs.existsSync(path.join(REPO, 'docs/rules/standing-orders-r279.md')));
  ok('กฎเหล็กข้อ 26 และ 27 อยู่ใน CLAUDE.md', /^26\. [^\n]*update-why\.txt/m.test(CM) && /^27\. [^\n]*ตัวซ่อม/m.test(CM));
  ok('ประกาศรีเซ็ต 60 วินาทีบอกเหตุผล ทั้งตอนเจอรุ่นใหม่เองและตอนผู้ดูแลสั่ง และด่านมีชุด t_why279 กับ t_board279 (กฎเหล็กข้อ 26)', /รีเซ็ตเองในอีก 60 วินาที'\+whyT\(\)\+' เซฟให้แล้ว'/.test(CG) && /UP\.why=whyOf\(t\)/.test(CG) && /probe\(\)\.then\(r9,r9\);setTimeout\(r9,2500\)/.test(CG) && G9.includes('r279/t_why279.js') && G9.includes('r279/t_board279.js'));
  { const Y = rd('.github/workflows/deploy-thai.yml'), G = rd('.github/workflows/gate.yml'), LB = rd('tools/tests-r209/r201/lib.js'), a = Y.indexOf('บอกเหตุผลแล้วรอ 60 วินาที'), b = Y.indexOf('- name: ติดตั้ง\n'), used = new Set(); const T9 = rd('tools/gate.js'); for (const m of T9.matchAll(/'(tools\/tests-r209\/[^']+\.js)'/g)) for (const q of rd(m[1]).matchAll(/require\('([a-z@][\w@/.-]*)'\)/g)) if (!require('module').builtinModules.includes(q[1])) used.add(q[1].split('/')[0]);
    ok('เซิร์ฟเวอร์เริ่มใหม่ต้องประกาศเหตุผลก่อน 60 วินาที ไม่มีเหตุผลงานหยุด (กฎเหล็กข้อ 26)', a > 0 && b > a && /sleep 60/.test(Y.slice(a, b)) && /กฎเหล็กข้อ 26\)"; exit 1/.test(Y.slice(a, b)));
    ok('โปรแกรมเสริมที่ชุดทดสอบในด่านใช้ มีในขั้นเตรียมเครื่องของ gate.yml ครบ (B279-02)', [...used].every(m => G.includes(m + '@') || (rd('tools/tests-r209/r236/package.json').includes('"' + m + '"') && G.includes('tools/tests-r209/r236'))), [...used].join(' '));
    ok('ขั้นเตรียมเครื่องของด่านหลายเครื่องไม่ใช้ apt (B279-04)', !/^[^#\n]*apt-get/m.test(G));
    ok('ตัวช่วยทดสอบเริ่มนับข้อความหลังข้อความล่าสุดเสมอ (B279-01)', /A\.mark = \(\) => A\.ev\('\(\(\)=>\{const n=Date\.now\(\),L=window\.__SAYS/.test(LB)); }
  // เหตุผลเก่าของรุ่นก่อนห้ามติดไปกับไฟล์เกมรุ่นใหม่ ไม่อย่างนั้นผู้เล่นได้ยินเหตุผลผิดเรื่อง
  const sh = a => { const r = cp.spawnSync('git', a, { cwd: REPO, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }); return r.status === 0 ? r.stdout : null; }, one = t => String(t || '').split('\n').map(l => l.trim()).filter(l => l && l[0] !== '#').join('|'), oldW = sh(['show', 'origin/main:src/game/update-why.txt']), g = sh(['diff', '--name-only', 'origin/main', '--', 'src']);
  ok('ไฟล์เกมเปลี่ยนจากบนเว็บ ต้องเขียนเหตุผลของการอัปเดตใหม่ใน src/game/update-why.txt (กฎเหล็กข้อ 26)', oldW === null || !String(g || '').split('\n').some(f => /\.js$/.test(f)) || one(oldW) !== one(rd('src/game/update-why.txt')), 'เหตุผลยังเป็นของรุ่นที่อยู่บนเว็บแล้ว: ' + one(oldW));
  // เลขข้อของกฎและเช็คลิสต์ห้ามซ้ำ (รอบ 276 277 และ 273 ใช้เลข 53 ชนกันตอนรวมงาน)
  const dup = (t, n) => { const L = [...t.matchAll(/^(\d+)\. /gm)].map(m => +m[1]); return L.length < n || L.some((v, i) => i && v <= L[i - 1]) ? L : null; }, i8 = CM.indexOf('## 8. '), d1 = dup(CM.slice(i1, CM.indexOf('## 2. ')), 27), d8 = dup(CM.slice(i8), 52);
  ok('เลขข้อของกฎเหล็กและเช็คลิสต์ใน CLAUDE.md เรียงขึ้นและไม่ซ้ำ', !d1 && !d8, JSON.stringify([d1, d8])); }
// รอบ 281 อสูรร่วมในโลกใบเล็ก (B281-01 ถึง B281-03): ทุกจุดที่อสูรเสียเลือดเพราะเราต้องนับ m.pws ถิ่นของ m.pws ห้ามเลื่อน และบันทึกการล้มราชันเขียนทันทีที่ล้ม
{ const A3 = ['combat-system.js', 'sect-npc-system.js', 'world-system.js'].map(f => rd('src/game/' + f)).join('\n'), nt = A3.split('\n').filter(l => /\.hp-=[^\n]*BSH\.note\(/.test(l)), hm = A3.split('\n').filter(l => /m\.home\[0\]=m\.x/.test(l)), bad3 = nt.filter(l => !/\.pws/.test(l) && !/try\{if\(window\.__SM199\)window\.__SM199\.eng\(m\);BSH\.note/.test(l)).concat(hm.filter(l => !/!m\.pws&&/.test(l)));
  ok('อสูรร่วมในโลกใบเล็ก: ทุกจุดตีนับความเสียหายของเรา ถิ่นไม่เลื่อนตามตัว บันทึกการล้มราชันเขียนทันที และด่านมีชุดรอบ 281 (B281-01 ถึง B281-03)', nt.length >= 4 && hm.length >= 3 && !bad3.length && /KILLH\.push\(m=>\{if\(!m\|\|!m\.pwb\|\|!m\.bid\)return;[^\n]*killRec\(m\.bid/.test(A3) && rd('tools/gate.js').includes('r281/t_boss281.js'), bad3.map(l => l.trim().slice(0, 80)).join(' / ')); }
// กฎสูงสุด: ทุกแชตเชื่อมถึงกัน ดูกระดานกลางและบอกสถานะของเราทุกครั้งที่รันตัวเช็คเร็ว (ไม่มีเน็ตไม่ขวางงาน)
if (!ONLY) { const L = require('./board').auto(); if (L.length) console.log('\nกระดานกลางของทุกแชต\n' + L.join('\n')); }
console.log(bad.length ? '\nไม่ผ่าน ' + bad.length + ' ข้อ ห้ามรันด่านเต็มและห้ามลงเว็บ\n' + bad.map(b => '  ' + b).join('\n') : '\nผ่านทุกข้อ');
process.exit(bad.length ? 1 : 0);
