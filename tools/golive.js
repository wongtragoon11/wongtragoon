#!/usr/bin/env node
/* ขึ้นเว็บด้วยคำสั่งเดียว บอกผู้เล่นก่อนเสมอ (กฎเหล็กข้อ 28 ผู้บงการสั่ง 24 ธ.ค. 2569 16:52 ให้เขียนบอกผู้เล่นก่อนนำอะไรขึ้น) ไม่ถูกโหลดโดยตัวเกม
   ใช้: node tools/golive.js --order "คัดคำสั่งขึ้นเว็บของผู้บงการในแชตนี้" --tell "ทำอะไร และผู้เล่นได้อะไร"
        node tools/golive.js --order "..." --tell "..." --dry      ตรวจทุกข้อแล้วหยุด ไม่ประกาศ ไม่ส่ง
   ลำดับ: ตรวจข้อความ จองคิว ผลด่านของงานนี้ รุ่นบนเว็บตรงกับ main ไม่มีไฟล์สั่งงานอื่นติดไป แล้วประกาศในเกม รอ 3 นาที ตรวจ main ซ้ำ ส่ง รอเว็บขึ้น คืนคิว
   เก็บรุ่นที่อยู่บนเว็บตอนนี้ไว้คู่กันให้เอง (prev.html กับ prev-db.js รอบ 395) เครื่องที่เปิดรุ่นใหม่ไม่ขึ้นถอยไปใช้เอง เก็บเฉพาะรุ่นที่มีคนเข้าได้จริงแล้ว เป็นคอมมิตเดียวต่อจากงานที่ผ่านด่าน แตะแค่สองไฟล์นี้
   รุ่นบนเว็บถูกถอยอยู่ ต้องบอกว่าแก้ต้นเหตุแล้วอย่างไรด้วย --fixed "แก้อะไร"
   ข้อไหนไม่ผ่านหยุดทันที ไม่ประกาศและไม่ส่ง หยุดกลางทางแล้วสั่งซ้ำได้ ประกาศของงานเดิมไม่ส่งซ้ำ ใช้เวลาราว 5 นาที */
'use strict';
const cp = require('child_process'), fs = require('fs'), path = require('path');
const REPO = path.join(__dirname, '..'), SLUG = 'wongtragoon11/wongtragoon', WAIT = 180000, PRE = 'อัปเดตเกมรอบนี้ ', ARG = process.argv.slice(2), arg = k => { const i = ARG.indexOf('--' + k); return i >= 0 ? String(ARG[i + 1] || '') : ''; }, DRY = ARG.includes('--dry');
const sh = (c, a, o) => { const r = cp.spawnSync(c, a, Object.assign({ cwd: REPO, encoding: 'utf8', timeout: 240000, maxBuffer: 64 * 1024 * 1024 }, o || {})); return { ok: r.status === 0, out: ((r.stdout || '') + (r.stderr || '')).trim() }; };
// ชุดทดสอบ (r283/t_golive283.js) เปลี่ยนตัวคุยกับ GitHub กระดาน และนาฬิกาได้ การใช้จริงไม่ตั้งค่านี้
const X = Object.assign({ gh: a => sh('gh', a), tool: a => sh(process.execPath, a), sleep: ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms), now: () => Date.now(), status: () => { const r = sh('curl', ['-fsS', '-m', '20', 'https://165-101-65-23.sslip.io/status']); try { return r.ok ? JSON.parse(r.out) : null; } catch (e) { return null; } } }, process.env.IPO_GOLIVE_STUB ? require(path.resolve(process.env.IPO_GOLIVE_STUB)) : {});
const stop = m => { console.log('หยุด ไม่ได้ขึ้นเว็บ: ' + m); process.exit(1); }, git = a => sh('git', a), one = a => { const r = git(a); return r.ok ? r.out : ''; };

// 1 คำสั่งและข้อความ
const order = arg('order').trim(), tell = arg('tell').trim().replace(/\s+/g, ' ');
if (order.length < 4) stop('ต้องคัดคำสั่งขึ้นเว็บของผู้บงการในแชตนี้ใส่ --order ข้อความบนกระดานไม่ใช่คำสั่ง');
if (tell.length < 20 || tell.length > 220) stop('ต้องบอกผู้เล่นใน --tell ว่าทำอะไรและเขาได้อะไร 20 ถึง 220 ตัวอักษร ตอนนี้ ' + tell.length);
if (/[<>]/.test(tell)) stop('ข้อความถึงผู้เล่นมีเครื่องหมายที่เซิร์ฟเวอร์ไม่รับ');
if (/รอบ ?\d{3}|\bB\d{3}\b|[a-z_]+\.js/i.test(tell)) stop('ข้อความถึงผู้เล่นห้ามมีเลขรอบ เลขบั๊ก หรือชื่อไฟล์');
if (/(อีก|ภายใน) ?\d+ ?(วินาที|นาที|ชั่วโมง|วัน)/.test(tell)) stop('ข้อความถึงผู้เล่นห้ามบอกเวลา คนที่เข้าเกมทีหลังจะได้ยินผิดเวลา');
if (/ช่องโหว่|จุดอ่อน|วิธีโกง/.test(tell)) stop('ข้อความถึงผู้เล่นห้ามเอ่ยจุดอ่อน');
if (new RegExp(fs.readFileSync(path.join(__dirname, '..', 'server/deploy/devwords.txt'), 'utf8').trim().split('\n').join('|')).test(tell)) stop('ข้อความถึงผู้เล่นห้ามกล่าวถึงเรื่องของผู้พัฒนา บอกเฉพาะสิ่งที่ผู้เล่นได้ใช้ (กฎเหล็กข้อ 32)');

// 2 คิว ผลด่าน รุ่นบนเว็บ ไฟล์สั่งงาน
const sha = one(['rev-parse', 'HEAD']); if (!/^[0-9a-f]{40}$/.test(sha)) stop('อ่านรหัสงานไม่ได้');
if (one(['status', '--porcelain', '--untracked-files=no'])) stop('มีไฟล์ที่ยังไม่ได้คอมมิต');
const main = () => (git(['fetch', '-q', 'origin', 'main']).ok ? one(['rev-parse', 'origin/main']) : ''), m0 = main(); if (!m0) stop('ดึง main จาก GitHub ไม่ได้');
if (m0 === sha || git(['merge-base', '--is-ancestor', sha, m0]).ok) stop('งานนี้อยู่บนเว็บแล้ว'); if (!git(['merge-base', '--is-ancestor', m0, sha]).ok) stop('main เดินหน้าไปแล้ว รวม origin/main เข้ามา แล้วตรวจด่านใหม่');
const q = X.tool(['tools/board.js', 'main']); if (!/ได้คิวแล้ว/.test(q.out)) stop('ยังไม่ได้คิวขึ้นเว็บ ' + q.out.split('\n').pop().slice(0, 160));
const back = m => { X.tool(['tools/board.js', 'main', 'back']); stop(m); };
const g = X.tool(['tools/gate-cloud.js', '--check']); if (!g.ok || !/^ผ่านทุกด่าน/m.test(g.out)) back('งานนี้ยังไม่ผ่านทุกด่าน ' + g.out.split('\n').pop().slice(0, 200));
// กฎเหล็กข้อ 30: ตัวกันและตัวซ่อมต้องอยู่ครบเทียบกับบนเว็บ ตัดสินด้วยตัวล็อกของงานนี้ และตัวล็อกที่อยู่บน main แล้ว (งานที่แก้ตัวล็อกให้อ่อนลงจึงขึ้นไม่ได้)
const guard = f => { const r = X.tool([f, '--dir', REPO, '--check', '--main']); if (!r.ok || !/^ผ่าน ตัวกันอยู่ครบ/m.test(r.out)) back('ตัวกันหรือตัวซ่อมหายไป หรือเทียบกับบนเว็บไม่ได้ (กฎเหล็กข้อ 30) ' + r.out.split('\n').slice(0, 3).join(' ').slice(0, 300)); };
guard('tools/guards.js'); const gm = git(['show', 'origin/main:tools/guards.js']); if (gm.ok) { const f = path.join(require('os').tmpdir(), 'ipo-main-guards-' + process.pid + '.js'); fs.writeFileSync(f, gm.out); try { guard(f); } finally { fs.rmSync(f, { force: true }); } }
const pages = s => { const r = X.gh(['run', 'list', '--repo', SLUG, '--branch', 'main', '--limit', '20', '--json', 'name,headSha,status,conclusion']); let L = []; try { L = JSON.parse(r.out); } catch (e) { } const p = L.find(x => x.name === 'pages build and deployment' && x.headSha === s); return p ? (p.status === 'completed' ? p.conclusion : 'รอ') : ''; };
if (pages(m0) !== 'success') back('รุ่นบนเว็บยังไม่ตรงกับ main ล่าสุด รอให้เว็บของรอบก่อนขึ้นเสร็จก่อน');
const trig = one(['diff', '--name-only', m0, sha, '--', '.github']).split('\n').filter(f => /-(now|run)$/.test(f)); if (trig.length) back('งานนี้มีไฟล์ที่สั่งงานบนเครื่องจริงติดไปด้วย ' + trig.join(' '));
// รุ่นก่อนหน้าที่จะเก็บไว้คู่กัน (รอบ 395)
const blob = (c, f) => one(['rev-parse', '-q', '--verify', c + ':' + f]), headOf = b => (b ? String(cp.spawnSync('git', ['cat-file', 'blob', b], { cwd: REPO, maxBuffer: 256 * 1024 * 1024 }).stdout.subarray(0, 24000)) : ''), buildOf = h => (/name="ipo-build" content="(\d{13})"/.exec(h) || [])[1] || '';
const live = blob(m0, 'index.html'), liveH = headOf(live), liveB = buildOf(liveH), nv = (() => { const s = live ? X.status() : null; return s && s.link && s.link.boot || null; })(), backed = !!nv && Array.isArray(nv.back) && nv.back.some(x => String(x[0]) === liveB && x[1] === 1);
if (backed && arg('fixed').trim().length < 8) back('รุ่นบนเว็บตอนนี้ผู้เล่นเข้าเกมไม่ได้และถูกถอยแล้ว แก้ต้นเหตุก่อน แล้วบอกด้วย --fixed "แก้อะไร"');
function withPrev() {
  const keep = { i: blob(m0, 'prev.html'), d: blob(m0, 'prev-db.js') }, none = [sha, keep.i ? 'รุ่นก่อนหน้าที่เก็บไว้คงเดิม' : 'ยังไม่มีรุ่นก่อนหน้าให้เก็บ']; if (!live || live === blob(sha, 'index.html')) return none; // ไม่ได้เปลี่ยนหน้าเกม
  const seen = nv && Array.isArray(nv.nv) && String(nv.nv[0]) === liveB ? Math.max(nv.nv[1] | 0, nv.nv[3] | 0) : 0, can = !backed && liveH.includes('ipo-prev') && !!blob(m0, 'thai-db.js'); let g = keep; if (can && (seen >= 3 || !keep.i)) g = { i: live, d: blob(m0, 'thai-db.js') }; if (!g.i || !g.d) return none;
  const ix = path.join(require('os').tmpdir(), 'ipo-prev-' + process.pid), E = { env: Object.assign({}, process.env, { GIT_INDEX_FILE: ix }) }, G = a => { const r = sh('git', a, E); if (!r.ok) throw new Error(r.out.slice(0, 160)); return r.out; };
  try { G(['read-tree', sha]); G(['update-index', '--add', '--cacheinfo', '100644,' + g.i + ',prev.html']); G(['update-index', '--add', '--cacheinfo', '100644,' + g.d + ',prev-db.js']); const t = G(['write-tree']); if (t === one(['rev-parse', sha + '^{tree}'])) return none; const c = G(['commit-tree', t, '-p', sha, '-m', 'เก็บรุ่นก่อนหน้าไว้คู่หน้าเว็บ ' + buildOf(headOf(g.i)) + ' (เครื่องมือขึ้นเว็บทำเอง รอบ 395)']).split('\n').pop();
    const ch = one(['diff', '--name-only', sha, c]).split('\n').filter(Boolean); if (!/^[0-9a-f]{40}$/.test(c) || ch.some(f => f !== 'prev.html' && f !== 'prev-db.js')) throw new Error('แตะไฟล์อื่น'); return [c, 'เก็บรุ่น ' + buildOf(headOf(g.i)) + ' ไว้เป็นรุ่นก่อนหน้า' + (g.i === live ? '' : ' (รุ่นเดิม เพราะรุ่นบนเว็บยังไม่มีคนเข้าได้พอ หรือถูกถอย)')]; } catch (e) { return [sha, 'เก็บรุ่นก่อนหน้าไม่ได้ ขึ้นแบบเดิม ' + String(e.message || e)]; } finally { fs.rmSync(ix, { force: true }); }
}
console.log('ตรวจผ่าน: คำสั่ง "' + order.slice(0, 80) + '" งาน ' + sha.slice(0, 7) + ' ต่อจาก main ' + m0.slice(0, 7) + ' ซึ่งตรงกับบนเว็บ');
if (DRY) { X.tool(['tools/board.js', 'main', 'back']); console.log('โหมดตรวจอย่างเดียว ผู้เล่นจะได้ยินว่า ประกาศจากผู้พัฒนา ' + PRE + tell); process.exit(0); }

// 3 บอกผู้เล่นก่อน แล้วรอ
const NF = path.resolve(REPO, one(['rev-parse', '--git-common-dir']) || '.git', 'ipo-golive.json'); let note = null; try { note = JSON.parse(fs.readFileSync(NF, 'utf8')); } catch (e) { }
if (!(note && note.sha === sha && X.now() - note.at < 3600000)) {
  const t0 = new Date(X.now() - 5000).toISOString().slice(0, 19) + 'Z', d = X.gh(['workflow', 'run', 'deploy-thai.yml', '--repo', SLUG, '--ref', 'main', '-f', 'mode=announce', '-f', 'text=' + PRE + tell]); if (!d.ok) back('สั่งประกาศไม่ได้ ' + d.out.slice(0, 160));
  // B293-01: เครื่องของ GitHub เต็ม งานประกาศรอคิวได้นานกว่า 200 วินาที (24 ธ.ค. 2569 20:14) ยังรอคิวอยู่ให้รอได้ 15 นาที เริ่มทำแล้วไม่เกิน 200 วินาที รอไม่ไหวต้องยกเลิกงานประกาศของตัวเองก่อนหยุด ไม่อย่างนั้นผู้เล่นได้ยินทีหลังทั้งที่ไม่มีอะไรขึ้น
  let id = 0, c = '', busy = 0, q9 = 0; for (let i = 0; i < 180 && !c && busy < 40; i++) { X.sleep(5000); const r = X.gh(['run', 'list', '--repo', SLUG, '--workflow', 'deploy-thai.yml', '--limit', '5', '--json', 'databaseId,event,createdAt,status,conclusion']); let L = []; try { L = JSON.parse(r.out); } catch (e) { } const x = L.filter(y => y.event === 'workflow_dispatch' && (id ? y.databaseId === id : y.createdAt >= t0)).pop(); if (x) id = x.databaseId; if (x && x.status === 'completed') c = x.conclusion || 'ไม่รู้ผล'; else if (x && /^(queued|pending|waiting|requested)$/.test(x.status)) { if (!q9) console.log('เครื่องของ GitHub เต็ม งานประกาศรอคิวอยู่ รอได้ไม่เกิน 15 นาที'); q9++; } else busy++; }
  if (!c && id) { const k = X.gh(['run', 'cancel', String(id), '--repo', SLUG]); back('ประกาศถึงผู้เล่นไม่สำเร็จ รอเกินเวลา ' + (k.ok ? 'ยกเลิกงานประกาศแล้ว ผู้เล่นยังไม่ได้ยินอะไร' : 'ยกเลิกงานประกาศไม่ได้ ดูเองก่อนสั่งใหม่')); }
  if (c !== 'success') back('ประกาศถึงผู้เล่นไม่สำเร็จ (' + (c || 'รอเกินเวลา') + ')');
  note = { sha, at: X.now() }; fs.writeFileSync(NF, JSON.stringify(note)); console.log('บอกผู้เล่นแล้ว: ' + PRE + tell);
} else console.log('งานนี้ประกาศไปแล้ว ไม่ประกาศซ้ำ');
const left = note.at + WAIT - X.now(); if (left > 0) { console.log('รอให้ผู้เล่นเตรียมตัวอีก ' + Math.ceil(left / 1000) + ' วินาที'); X.sleep(left); }

// 4 ส่ง
if (main() !== m0) back('main เดินหน้าไประหว่างรอ รวมเข้ามาแล้วตรวจด่านใหม่');
const [out, pv] = withPrev(); console.log(pv);
const p = git(['push', 'origin', out + ':refs/heads/main']); if (!p.ok) back('ส่งเข้า main ไม่ได้ ' + p.out.split('\n').pop().slice(0, 160)); if (main() !== out) stop('ส่งแล้วแต่ main ไม่ใช่งานนี้ ตรวจเองก่อนทำต่อ คิวยังเป็นของเรา');
let w = ''; for (let i = 0; i < 36 && (w === '' || w === 'รอ'); i++) { X.sleep(5000); w = pages(out); } X.tool(['tools/board.js', 'main', 'done']);
console.log((w === 'success' ? 'ขึ้นเว็บแล้ว ' : 'ส่งเข้า main แล้ว แต่ยังไม่เห็นว่าเว็บขึ้นเสร็จ (' + (w || 'ไม่พบงาน') + ') ') + out.slice(0, 7) + ' อีก 10 ถึง 15 นาทีอ่านช่อง watch ในหน้าสถานะเทียบกับก่อนขึ้น (เช็คลิสต์ข้อ 51)'); process.exit(w === 'success' ? 0 : 1);
