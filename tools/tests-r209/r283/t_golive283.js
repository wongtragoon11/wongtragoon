'use strict';
// รอบ 283 เครื่องมือขึ้นเว็บบอกผู้เล่นก่อนเสมอ (กฎเหล็กข้อ 28) ทดสอบกับคลังจำลองในเครื่อง ไม่แตะ GitHub จริง ไม่ประกาศจริง ไม่เปิดเกม ราว 10 วินาที
// ใช้: node tools/tests-r209/r283/t_golive283.js    ต้องขึ้นว่า ผ่าน N ไม่ผ่าน 0
const cp = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const REPO = path.join(__dirname, '..', '..', '..'), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'golive283-')), W = path.join(TMP, 'c'), LOG = path.join(TMP, 'log'), CFG = path.join(TMP, 'cfg.json'), STUB = path.join(TMP, 'stub.js');
const env = Object.assign({}, process.env, { GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t', GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', IPO_GOLIVE_STUB: STUB });
const git = (...a) => cp.execFileSync('git', a, { cwd: W, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
// ตัวแทนของ GitHub กระดาน ผลด่าน และนาฬิกา จดทุกครั้งที่ถูกเรียก
fs.writeFileSync(STUB, `const fs=require('fs'),cp=require('child_process');let T=1.8e12;const C=()=>JSON.parse(fs.readFileSync(${JSON.stringify(CFG)},'utf8')),L=(k,v)=>fs.appendFileSync(${JSON.stringify(LOG)},JSON.stringify([k,v,T])+'\\n');let said=0;
const main=()=>cp.execFileSync('git',['ls-remote','origin','refs/heads/main'],{cwd:${JSON.stringify(W)},encoding:'utf8'}).slice(0,40);
module.exports={now:()=>T,sleep:ms=>{T+=ms;if(ms>=60000){L('wait',ms);const c=C();if(c.move)cp.execSync(c.move,{cwd:${JSON.stringify(W)}})}},
 tool:a=>{const c=C();L('tool',a.join(' '));if(/board/.test(a[0]))return a[2]==='back'||a[2]==='done'?{ok:true,out:''}:c.held?{ok:false,out:'ไม่ได้คิว รอบ 999 จองอยู่'}:{ok:true,out:'ได้คิวแล้ว'};if(/guards/.test(a[0]))return c.grd===false?{ok:false,out:'ไม่ผ่าน 1 ข้อ\\n  ไม่ผ่าน ตัวกันของเซิร์ฟเวอร์ db_open หายไปทั้งตัว'}:{ok:true,out:'ผ่าน ตัวกันอยู่ครบ'};return c.gate===false?{ok:false,out:'ไม่ผ่าน 1 เรื่อง ห้ามลงเว็บ'}:{ok:true,out:'รหัสงาน x\\nผ่านทุกด่าน (68 ด่าน)'}},
 gh:a=>{const c=C();if(a[0]==='workflow'){said=T;L('announce',a[a.length-1]);return{ok:true,out:''}}if(a[1]==='cancel'){L('cancel',a[2]);return{ok:true,out:''}}if(a.includes('deploy-thai.yml')){const q=c.stuck||T-said<(c.queue||0)*1000;return{ok:true,out:JSON.stringify([{databaseId:7,event:'workflow_dispatch',createdAt:new Date(said).toISOString().slice(0,19)+'Z',status:q?'queued':'completed',conclusion:q?'':c.annFail?'failure':'success'}])}};return{ok:true,out:JSON.stringify([{name:'pages build and deployment',headSha:c.webOld?'0'.repeat(40):main(),status:'completed',conclusion:'success'}])}}};`);
let ok = 0, bad = 0; const T = (n, c, i) => { c ? ok++ : bad++; console.log((c ? 'ผ่าน ' : 'ตก ') + n + (c ? '' : ' :: ' + String(JSON.stringify(i)).slice(0, 900))); };
const TELL = 'แก้คนที่ถูกตีตอนเน็ตช้าแล้วหลุดซ้ำ จะได้สู้ต่อได้ไม่สะดุด', ORD = 'ทำเสร็จแล้วก็เอาขึ้นเว็บ';
const run = (cfg, ...a) => { fs.writeFileSync(CFG, JSON.stringify(cfg || {})); fs.writeFileSync(LOG, ''); const r = cp.spawnSync(process.execPath, ['tools/golive.js', ...(a.length ? a : ['--order', ORD, '--tell', TELL])], { cwd: W, env, encoding: 'utf8' }); return { code: r.status, out: (r.stdout || '') + (r.stderr || ''), log: fs.readFileSync(LOG, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) }; };
const main = () => git('ls-remote', 'origin', 'refs/heads/main').slice(0, 40), said = r => r.log.filter(x => x[0] === 'announce').length, freed = r => r.log.some(x => x[1] === 'tools/board.js main back');
try {
  fs.mkdirSync(path.join(TMP, 'o.git')); cp.execFileSync('git', ['init', '-q', '--bare', path.join(TMP, 'o.git')], { env }); cp.execFileSync('git', ['clone', '-q', path.join(TMP, 'o.git'), W], { env, stdio: 'ignore' });
  fs.mkdirSync(path.join(W, 'tools')); fs.mkdirSync(path.join(W, '.github')); fs.copyFileSync(path.join(REPO, 'tools/golive.js'), path.join(W, 'tools/golive.js')); fs.writeFileSync(path.join(W, 'a'), '1'); git('add', '-A'); git('commit', '-qm', 'a'); git('push', '-q', 'origin', 'HEAD:main'); const m0 = main(); fs.writeFileSync(path.join(W, 'a'), '2'); git('commit', '-qam', 'b'); const sha = git('rev-parse', 'HEAD');
  let r = run({}, '--tell', TELL); T('ก1 ไม่คัดคำสั่งของผู้บงการ ไม่ขึ้น', r.code === 1 && !r.log.length && main() === m0, r);
  const B = [['--order', ORD], ['--order', ORD, '--tell', 'แก้บั๊ก'], ['--order', ORD, '--tell', TELL + ' รอบ 283'], ['--order', ORD, '--tell', TELL + ' ในอีก 5 นาที'], ['--order', ORD, '--tell', TELL + ' B283-05'], ['--order', ORD, '--tell', TELL + ' ปิดช่องโหว่'], ['--order', ORD, '--tell', TELL + ' <b>'], ['--order', ORD, '--tell', TELL.repeat(8)]].map(a => run({}, ...a));
  T('ก2 ไม่บอกผู้เล่น บอกสั้นไป ยาวไป มีเลขรอบ เลขบั๊ก เวลา จุดอ่อน หรือเครื่องหมายที่รับไม่ได้ ไม่ขึ้นทุกแบบ และยังไม่แตะอะไร', B.every(x => x.code === 1 && !x.log.length) && main() === m0, B.map(x => [x.code, x.out.slice(0, 80), x.log.length]));
  r = run({ held: 1 }); T('ก3 แชตอื่นจองคิวอยู่ ไม่ประกาศ ไม่ขึ้น', r.code === 1 && !said(r) && main() === m0, r);
  r = run({ gate: false }); T('ก4 ด่านไม่ผ่าน ไม่ประกาศ ไม่ขึ้น คืนคิว', r.code === 1 && !said(r) && freed(r) && main() === m0, r);
  r = run({ grd: false }); T('ก8 ตัวกันหรือตัวซ่อมถูกถอด ไม่ประกาศ ไม่ขึ้น คืนคิว บอกว่าตัวไหน (กฎเหล็กข้อ 30)', r.code === 1 && !said(r) && freed(r) && main() === m0 && /db_open/.test(r.out), r);
  r = run({ webOld: 1 }); T('ก5 เว็บยังไม่ตรงกับ main ล่าสุด ไม่ประกาศ ไม่ขึ้น คืนคิว', r.code === 1 && !said(r) && freed(r) && main() === m0, r);
  fs.writeFileSync(path.join(W, 'a'), '3'); r = run(); T('ก6 มีไฟล์ที่ยังไม่ได้คอมมิต ไม่ขึ้น', r.code === 1 && !said(r) && main() === m0, r); git('checkout', '-q', '--', 'a');
  fs.writeFileSync(path.join(W, '.github/deploy-thai-now'), 'x'); git('add', '-A'); git('commit', '-qm', 'c'); r = run(); T('ก7 มีไฟล์ที่สั่งงานบนเครื่องจริงติดไป ไม่ขึ้น', r.code === 1 && !said(r) && freed(r) && main() === m0, r); git('reset', '-q', '--hard', sha);
  r = run({}, '--order', ORD, '--tell', TELL, '--dry'); T('ข1 โหมดตรวจอย่างเดียว บอกข้อความที่ผู้เล่นจะได้ยิน ไม่ประกาศ ไม่ขึ้น คืนคิว', r.code === 0 && /อัปเดตเกมรอบนี้ แก้คนที่ถูกตี/.test(r.out) && !said(r) && freed(r) && main() === m0, r);
  r = run({ annFail: 1 }); T('ข2 ประกาศไม่สำเร็จ ไม่ขึ้น คืนคิว', r.code === 1 && said(r) === 1 && freed(r) && main() === m0, r);
  // ระหว่างรอ แชตอื่นส่งเข้า main (ไม่ควรเกิดเพราะจองคิวแล้ว มีไว้กันพลาด)
  git('checkout', '-q', m0); fs.writeFileSync(path.join(W, 'z'), '1'); git('add', '-A'); git('commit', '-qm', 'z'); const other = git('rev-parse', 'HEAD'); git('checkout', '-q', sha);
  r = run({ move: 'git push -q origin ' + other + ':refs/heads/main' }); T('ข3 main เดินหน้าไประหว่างรอ ไม่ส่งทับ คืนคิว', r.code === 1 && said(r) === 1 && freed(r) && main() === other, r); cp.execFileSync('git', ['--git-dir', path.join(TMP, 'o.git'), 'update-ref', 'refs/heads/main', m0], { env });
  r = run();
  T('ข4 สั่งใหม่หลังหยุดกลางทาง ประกาศเดิมไม่ถูกส่งซ้ำ และขึ้นได้', r.code === 0 && said(r) === 0 && main() === sha && /ประกาศไปแล้ว ไม่ประกาศซ้ำ/.test(r.out), r);
  fs.writeFileSync(path.join(W, 'a'), '9'); git('commit', '-qam', 'd'); const s2 = git('rev-parse', 'HEAD'); r = run(); const K = r.log.map(x => x[0] === 'tool' ? x[1] : x[0]), an = r.log.find(x => x[0] === 'announce'), w9 = r.log.find(x => x[0] === 'wait');
  T('ค1 ลำดับถูก: จองคิว ดูผลด่าน ประกาศ รอครบ 3 นาที แล้วจึงส่ง และคืนคิว', r.code === 0 && main() === s2 && K.join().replace(/ --dir \S+/, '') === 'tools/board.js main,tools/gate-cloud.js --check,tools/guards.js --check --main,announce,wait,tools/board.js main done' && w9[1] > 170000 && w9[2] - an[2] >= 180000, { K, w9, an, out: r.out });
  T('ค2 ผู้เล่นได้ยินว่าทำอะไรและได้อะไร ด้วยคำขึ้นต้นเดียวกันทุกครั้ง', !!an && an[1] === 'text=อัปเดตเกมรอบนี้ ' + TELL, an);
  r = run(); T('ค3 สั่งซ้ำหลังขึ้นแล้ว ไม่ประกาศซ้ำ ไม่ส่งซ้ำ', r.code === 1 && !said(r) && /อยู่บนเว็บแล้ว/.test(r.out), r);
  // เครื่องของ GitHub เต็ม งานประกาศรอคิว (B293-01 วันจริงรอเกิน 200 วินาทีแล้วเครื่องมือเลิกรอทั้งที่ประกาศยังค้างคิวอยู่)
  fs.writeFileSync(path.join(W, 'a'), '10'); git('commit', '-qam', 'e'); const s3 = git('rev-parse', 'HEAD'); r = run({ stuck: 1 }); T('ค5 งานประกาศรอคิวไม่ได้ทำสักที ยกเลิกงานประกาศของตัวเองก่อน แล้วจึงหยุด ไม่ขึ้น คืนคิว', r.code === 1 && r.log.filter(x => x[0] === 'cancel' && x[1] === '7').length === 1 && freed(r) && main() === s2 && /ผู้เล่นยังไม่ได้ยินอะไร/.test(r.out), r);
  r = run({ queue: 420 }); { const a9 = r.log.find(x => x[0] === 'announce'), z = r.log.find(x => x[0] === 'wait'); T('ค6 งานประกาศรอคิว 7 นาทีแล้วจึงได้ทำ รอจนประกาศจริง แล้วนับ 3 นาทีจากตอนนั้นจึงขึ้น', r.code === 0 && main() === s3 && !r.log.some(x => x[0] === 'cancel') && !!z && z[2] - a9[2] >= 420000 + 180000 && /รอคิวอยู่/.test(r.out), r); }
  // กฎและคำบอกของเครื่องมืออื่นชี้มาที่ตัวนี้
  const rd = f => fs.readFileSync(path.join(REPO, f), 'utf8'); T('ค4 กฎเหล็กข้อ 28 กระดาน และผลด่าน บอกให้ขึ้นด้วยเครื่องมือนี้', /^28\. [^\n]*tools\/golive\.js/m.test(rd('CLAUDE.md')) && /golive\.js/.test(rd('tools/board.js')) && /golive\.js/.test(rd('tools/gate-cloud.js')));
} finally { fs.rmSync(TMP, { recursive: true, force: true }); }
console.log('== รอบ 283 ขึ้นเว็บต้องบอกผู้เล่นก่อน ผ่าน ' + ok + ' ไม่ผ่าน ' + bad); process.exit(bad ? 1 : 0);
