// รอบ 297 ทะเบียนเสียง (กฎเหล็กข้อ 35 ต้องฟังเสียงก่อนใส่ทุกชิ้น): แกล้งใส่เสียงแบบที่คนมั่วเสียงจะทำ ทุกแบบต้องไม่ผ่าน ไม่เปิดเกม ไม่ใช้โมเดล ราว 5 วินาที
// ใช้: node tools/tests-r209/r297/t_book297.js
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process'), crypto = require('crypto');
const { T, done } = require('../r201/lib'), REPO = path.join(__dirname, '..', '..', '..'), BK = require('../../soundbook.js');
const D = fs.mkdtempSync(path.join(os.tmpdir(), 'ipo-book297-')), SL = path.join(D, 'tools', 'soundlib'); fs.mkdirSync(SL, { recursive: true });
const snd = t => Buffer.from('เสียง' + t).toString('base64'), md5 = b => crypto.createHash('md5').update(Buffer.from(b, 'base64')).digest('hex');
let P, M, R, RULE; const row = (n, res, o) => { const r = [n, md5(P[n].b), res, 'hit', 'แรงกระแทก', '0.40', '-13.0', '-15.0', '7000', 'Whack, thwack / Slap, smack', 'Whack', '297', '']; Object.assign(r, o || {}); r[12] = BK.sign(r); return r };
const reset = () => { P = {}; for (const n of ['r_old_1', 'r_hit_a_1', 'r_hit_a_301', 'r_hit_a_302']) P[n] = { b: snd(n), d: '0.4' }; M = { packs: [], e: [], cur: { hit_a: ['r_hit_a_301', 'r_hit_a_302'] } }; RULE = 'OLD_MAX=2\nFIGHT=hit_a:2\nSPREAD_MAX=7\n'; R = [row('r_old_1', 'เดิม'), row('r_hit_a_1', 'เดิม'), row('r_hit_a_301', 'ผ่าน'), row('r_hit_a_302', 'ผ่าน')] };
const chk = noBook => {
  fs.writeFileSync(path.join(D, 'index.html'), '<script type="application/json" id="sfxpack">' + JSON.stringify(P) + '</script><script type="application/json" id="sfx189">' + JSON.stringify(M) + '</script>'); fs.writeFileSync(path.join(SL, 'heard.rule'), RULE);
  const f = path.join(SL, 'heard.tsv'); if (noBook) fs.rmSync(f, { force: true }); else fs.writeFileSync(f, [BK.COLS].concat(R).map(r => r.join('\t')).join('\n') + '\n');
  const r = cp.spawnSync(process.execPath, [path.join(REPO, 'tools/soundbook.js'), '--check', '--dir', D], { encoding: 'utf8', timeout: 60000 }); return { ok: r.status === 0, t: (r.stdout || '') + (r.stderr || '') };
};
let c; reset(); c = chk(); T('ก1 ฟังครบทุกเสียง ผ่าน', c.ok && /^ผ่าน ทะเบียนเสียงครบ 4 เสียง/m.test(c.t), c);
reset(); P.r_item_9 = { b: snd('ใหม่'), d: '0.3' }; c = chk(); T('ก2 ใส่เสียงใหม่โดยไม่ฟัง ไม่ผ่าน บอกชื่อไฟล์', !c.ok && /เสียงใหม่ที่ยังไม่ได้ฟัง 1 ไฟล์: r_item_9/.test(c.t), c);
reset(); P.r_hit_a_301 = { b: snd('สลับไฟล์'), d: '0.4' }; c = chk(); T('ก3 เปลี่ยนไส้ไฟล์แต่ใช้ชื่อเดิม ไม่ผ่าน', !c.ok && /ไฟล์เสียงเปลี่ยนแล้วยังไม่ได้ฟังใหม่ 1 ไฟล์: r_hit_a_301/.test(c.t), c);
reset(); P.r_item_9 = { b: snd('ใหม่'), d: '0.3' }; R.push(row('r_item_9', 'ผ่าน')); R[4][6] = '-12.0'; c = chk(); T('ก4 เขียนแถวในทะเบียนเองด้วยมือ ไม่ผ่าน', !c.ok && /แถวในทะเบียนถูกแก้ด้วยมือ 1 แถว: r_item_9/.test(c.t), c);
reset(); P.r_item_9 = { b: snd('ใหม่'), d: '0.3' }; R.push(row('r_item_9', 'เดิม')); c = chk(); T('ก5 แอบจดเสียงใหม่ว่าเป็นเสียงเดิมก่อนมีกฎ ไม่ผ่าน', !c.ok && /แถวแบบ เดิม มี 3 เกินที่ล็อกไว้ 2/.test(c.t), c);
reset(); P.r_item_9 = { b: snd('ใหม่'), d: '0.3' }; R.push(row('r_item_9', 'ไม่ผ่าน')); c = chk(); T('ก6 เสียงที่ฟังแล้วไม่ผ่านอยู่ในเกม ไม่ผ่าน', !c.ok && /ผลฟังไม่ผ่านอยู่ในเกม: r_item_9/.test(c.t), c);
reset(); M.cur.hit_a = ['r_hit_a_301', 'r_hit_a_1']; c = chk(); T('ก7 ชุดเสียงต่อสู้กลับไปใช้ไฟล์กากชุดเก่า ไม่ผ่าน', !c.ok && /ชุดเสียงต่อสู้ hit_a .*ยังไม่ผ่านการฟัง r_hit_a_1/.test(c.t), c);
reset(); M.cur.hit_a = ['r_hit_a_301']; c = chk(); T('ก8 ชุดเสียงต่อสู้ไฟล์หาย ไม่ผ่าน', !c.ok && /ชุดเสียงต่อสู้ hit_a มี 1 ไฟล์ ต้องไม่ต่ำกว่า 2/.test(c.t), c);
reset(); c = chk(1); T('ก9 ลบทะเบียนทิ้ง ไม่ผ่าน', !c.ok && /ไม่มีทะเบียนเสียง/.test(c.t), c); reset(); RULE = ''; c = chk(); T('ก10 ล้างไฟล์กติกา ไม่ผ่าน', !c.ok && /heard\.rule หายหรือว่าง/.test(c.t), c);
reset(); P.r_item_9 = { b: snd('ใหม่'), d: '0.3' }; R.push(row('r_item_9', 'ผู้บงการเลือก')); c = chk(); T('ก11 เสียงที่ผู้บงการเลือกเอง ผ่านได้', c.ok, c);
reset(); M.knb = { punch: ['r_hit_a_1'], button: ['r_old_1'] }; c = chk(); T('ก12 เปลี่ยนชุดเสียงต่อสู้แล้ว หน้าที่เสียงยังชี้ไฟล์เก่าของชุดนั้น ไม่ผ่าน บอกชื่อหน้าที่ (B297-12)', !c.ok && /หน้าที่เสียงยังเล่นไฟล์เก่าของชุดเสียงต่อสู้ที่เปลี่ยนแล้ว 1 จุด: punch r_hit_a_1/.test(c.t), c); reset(); M.knb = { punch: ['r_hit_a_301', 'r_hit_a_302'], button: ['r_old_1'] }; c = chk(); T('ก13 หน้าที่เสียงชี้ไฟล์ของชุดปัจจุบัน ผ่าน', c.ok, c);
// รอบ 306 (B306-01 B306-03): กติกาไฟล์ในชุดเดียวกันต้องดังใกล้กันบนลำโพงโทรศัพท์ และตัวตรวจต้องไม่พังเมื่อโฟลเดอร์ที่ตรวจไม่มีไฟล์โค้ดเสียง
const loud = v => { R[3][7] = v; R[3][12] = BK.sign(R[3]) }, AF = path.join(D, 'src', 'game', 'audio-engine.js');
reset(); loud('-24.2'); c = chk(); T('ก14 ไฟล์ในชุดเดียวกันดังต่างกันบนลำโพงโทรศัพท์ 9.2 เดซิเบล ไม่ผ่าน บอกชื่อชุดและตัวเลข', !c.ok && /ชุดเสียงต่อสู้ hit_a ไฟล์ในชุดดังต่างกันบนลำโพงโทรศัพท์ 9\.2 เดซิเบล เกิน 7/.test(c.t), c);
{ reset(); RULE = RULE.replace('SPREAD_MAX=7\n', ''); const c1 = chk(); reset(); RULE = RULE.replace('=7', '=9'); const c2 = chk(); T('ก15 ลบเพดาน SPREAD_MAX หรือเพิ่มเกิน 7 ไม่ผ่าน', [c1, c2].every(x => !x.ok && /SPREAD_MAX .*หายหรือถูกเพิ่ม/.test(x.t)), [c1, c2]); }
{ reset(); loud('-24.2'); RULE += 'SIZED=hit_a\n'; const c1 = chk(); fs.mkdirSync(path.dirname(AF), { recursive: true }); fs.writeFileSync(AF, "const BLK={s:[['r_hit_a_301',1]]};"); const c2 = chk(); fs.writeFileSync(AF, "const BLK={s:[['r_hit_a_301',1]]};knSp(rs('hit_a'),1);"); const c3 = chk();
  T('ก16 จดว่าเลือกไฟล์ตามขนาดตัวทั้งที่ไม่มีโค้ดหรือโค้ดยังสุ่มทั้งชุด ไม่ผ่าน มีโค้ดเลือกจริงจึงผ่าน', !c1.ok && !c3.ok && c2.ok && [c1, c3].every(x => /ชุด hit_a จดไว้ว่าเลือกไฟล์ตามขนาดตัว แต่โค้ดยังสุ่ม/.test(x.t)), [c1, c2, c3]); }
reset(); delete P.r_old_1; M.knb = {}; c = chk(); T('ก17 เสียงที่จดในทะเบียนหายจากเกม (รวมสาขาแล้วได้ชุดเสียงเก่ามา) ไม่ผ่าน บอกชื่อไฟล์ (B308-04)', !c.ok && /เสียงที่จดในทะเบียนหายจากเกม 1 ไฟล์: r_old_1/.test(c.t), c);
fs.rmSync(D, { recursive: true, force: true });
// ตัวตัดสินของเครื่องฟัง ใช้ค่าที่วัดได้จริงของเสียงอสูรตีไฟล์เดิมและไฟล์ใหม่ (ไม่ต้องมีโมเดล)
const py = `import sys;sys.path.insert(0,'tools')\nimport soundear as E\nW='Whack|Slap|Smack|Thump|Thud|Crunch'\nprint(len(E.judge('hit',dict(sec=.05,r50=-26.2,ph=-26.4,r99=9000,lead=10,clip=0),['Tick','Tick-tock','Clicking'],['Tick','Tick-tock','Clicking','Music','Speech'],False,W)),len(E.judge('hit',dict(sec=.4,r50=-15,ph=-16,r99=7000,lead=5,clip=0),['Whack, thwack','Slap, smack','Thump, thud'],['Whack, thwack','Slap, smack'],False,W)),len(E.judge('hit',dict(sec=.4,r50=-15,ph=-16,r99=7000,lead=5,clip=0),['Tick'],['Tick','Whack, thwack'],False,W)),len(E.judge('voice',dict(sec=.8,r50=-14,ph=-15,r99=3000,lead=5,clip=0),['Dog','Bark'],['Dog','Bark'],False,'Pig|Oink')),len(E.judge('voice',dict(sec=.8,r50=-14,ph=-34,r99=400,lead=300,clip=3),['Pig'],['Pig'],False,'Pig')))`;
const j = cp.spawnSync('python3', ['-c', py], { cwd: REPO, encoding: 'utf8', timeout: 60000 }), v = String(j.stdout || '').trim().split(' ').map(Number);
T('ข1 เครื่องฟังตัดเสียงติ๊กสั้นเบาแบบเดิม ผ่านเสียงกระทบจริง ไม่ผ่านเมื่อได้ยินเป็นติ๊กก่อน ไม่ผ่านเมื่อหมูป่าร้องเป็นหมา และไม่ผ่านเมื่ออับ ช้า หรือแตก', v.length === 5 && v[0] >= 4 && v[1] === 0 && v[2] === 1 && v[3] === 1 && v[4] >= 4, [v, j.stderr]);
const g = BK.check(), G = BK.game(), B = BK.book(), okN = [...B.T.values()].filter(x => x[2] === 'ผ่าน').length; T('ค1 ทะเบียนของเกมจริงครบทุกเสียง ชุดเสียงต่อสู้ 62 ชุดผ่านการฟังทุกไฟล์', !g.length && G.G.size >= 6838 && okN >= 283, [g, G.G.size, okN]);
const rd = f => fs.readFileSync(path.join(REPO, f), 'utf8'), B9 = 'tools/tests-r209/build297/', LS = JSON.parse(rd(B9 + 'list297.json')), SRC = JSON.parse(rd(B9 + 'sources297.json')), AE = rd('src/game/audio-engine.js'), wrong = [];
for (const x of LS) {
  const q = x.src.split('/'), o = SRC[x.src] || SRC[q.slice(0, 3).join('/')] || SRC[q.slice(0, 2).join('/')] || SRC[q[0]], i = AE.indexOf('"' + x.n + '":"' + x.by); if (!o) { wrong.push(x.n + ' ไม่รู้ที่มา ' + x.src); continue }
  const need = q[0] === 'oga' || q[0] === 'cc0' ? o.by + ', ' + o.title + ' (OpenGameArt, ' + o.lic + ')' : q[0] === 'fsd' ? 'ผู้บันทึก ' + o.by + ' ใบอนุญาต ' + o.lic : q[0] === 'filmcow' ? 'FilmCow Recorded SFX' : q[0] === 'sounds' ? 'ไฟล์ที่ผู้บงการวางไว้เอง' : 'เสียงเดิมของเกมไฟล์ ' + q[1];
  if (!x.by.includes(need) || i < 0) wrong.push(x.n + ' เครดิต ' + x.by.slice(0, 60) + ' ต้องเป็น ' + need);
}
T('ค3 ที่มาและใบอนุญาตของเสียงใหม่ทั้ง 283 ไฟล์ตรงกับโฟลเดอร์ต้นทาง และอยู่ในรายการที่มาของเกมครบ', LS.length === 283 && !wrong.length, wrong.slice(0, 6)); T('ค2 กฎอยู่ใน CLAUDE.md ตัวเช็คเร็วเรียกตัวตรวจทะเบียน และเครื่องฟังมีเกณฑ์ครบทุกชนิด', /^35\. [^\n]*soundear\.py/m.test(rd('CLAUDE.md')) && /tools\/soundbook\.js', '--check'/.test(rd('tools/precheck.js')) && ['hit', 'voice', 'squeak', 'swing', 'item', 'ui', 'step', 'amb', 'loop', 'motor', 'music', 'other'].every(k => new RegExp("'" + k + "': \\(").test(rd('tools/soundear.py'))));
process.exit(done('รอบ 297 ทะเบียนเสียง') ? 1 : 0);
