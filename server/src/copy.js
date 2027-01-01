'use strict';
// สำเนาเซฟระหว่างวัน (รอบ 386 ผู้บงการสั่ง 1 ม.ค. 2570 21:27 "เริ่มรอบแรก ... ต้องสมบูรณ์แบบ") ส่วนที่อยู่ในเซิร์ฟเวอร์เกม
// ทุกคำสั่งที่ลงดิสก์ผ่าน SqlStore.apply ที่เดียว (onDisk) ตัวนี้จำแค่ชื่อช่อง ส่งให้โปรแกรมแยก copy-box.js ซึ่งอ่านค่าจากดิสก์แล้วจดทุก 30 วินาที ไม่แปลงเซฟ ไม่อ่านดิสก์ ไม่รอในเธรดของเกม
// ชื่อช่องที่ส่งไปแล้วเก็บไว้จนโปรแกรมแยกตอบว่าลงดิสก์แล้ว มันล้มหรือค้างกลางทางก็ส่งชุดเดิมให้ตัวใหม่ ตัวใหม่จดทุกช่องหนึ่งรอบก่อนเสมอ จึงไม่มีช่วงที่เป็นรู
// เกมถูกปิดหรือล้ม โปรแกรมแยกเห็นสายขาดแล้วจดชุดสุดท้ายก่อนปิดตัวเอง
// ใช้เมื่อไร: heal.js เล่นบันทึกซ้ำต่อจากไฟล์สำรองรายวันเมื่อฐานข้อมูลเสียหรือหาย ผู้เล่นถอยไม่เกินราวครึ่งนาทีแทนที่จะถอยถึงเมื่อวาน
// และดูว่าสำเนานอกเครื่อง (copy-offsite.sh) ล่าสุดเมื่อไรจากไฟล์ offsite.ok ที่งานนั้นวางไว้หลังเก็บสำเร็จ
// ปิดได้ด้วย TH_COPY=0
const fs = require('fs'), path = require('path'), os = require('os'), { fork } = require('child_process');
const MIN = 60000, HOUR = 3600000, int = (v, d) => (Number.isFinite(v) ? Math.round(v) : d);
class Copy {
  constructor(store, o) {
    this.store = store; this.o = Object.assign({ dir: '', dbFile: '', box: path.join(__dirname, 'copy-box.js'), node: process.execPath, every: 30000, tick: 500, memMb: 96, qMax: 20000, wait: [2000, 10000, 60000, 300000], healthy: 5 * MIN, bye: 1200, far: '', farH: 12, opt: {}, log: () => { }, now: Date.now }, o || {});
    this.S = new Set(); this.fly = new Map(); this.seq = 0; this.w = null; this.up = false; this.bornT = 0; this.beatT = 0; this.nextT = 0; this.fails = 0; this.paused = false; this.stopped = false; this.t0 = this.openT = this.o.now(); this.at = Date.now();
    this.st = { t: 0, fr: 0, kb: 0, re: 0, err: 0, mb: 0, full: 0, wide: 0 }; this.farT = 0; this.farV = 0; this.lastE = ''; this.gone = null;
  }
  // ---------- ทางเดินของเกม ต้องเบาที่สุด ----------
  onDisk(ops) { if (this.stopped || this.paused) return; for (const op of ops) if (op.p.length) this.S.add(op.p.join('/')); if (this.S.size > this.o.qMax) this.wide(); }
  // ช่องเยอะผิดปกติ (ย้ายข้อมูลทั้งก้อน) จำแค่สองชั้นบน จดทั้งกิ่งแทน ไม่มีอะไรหล่น
  wide() { this.st.wide++; const S = new Set(); for (const k of this.S) { const i = k.indexOf('/'), j = i < 0 ? -1 : k.indexOf('/', i + 1); S.add(j < 0 ? k : k.slice(0, j)); } if (S.size > this.o.qMax) { const T = new Set(); for (const k of S) T.add(k.split('/')[0]); this.S = T; } else this.S = S; }
  // ---------- ส่ง และดูแลโปรแกรมแยก ----------
  run() {
    this.at = Date.now(); const now = this.o.now(); if (this.stopped || this.paused) return; if (now - this.farT > MIN || now < this.farT) this.far();
    if (!this.w) { if (now >= this.nextT || now < this.bornT) this.open(); return; }
    if (now - this.beatT > 3 * this.o.every + 30000) { this.fall('ค้าง ไม่ตอบ ' + Math.round((now - this.beatT) / 1000) + ' วินาที'); return; }
    if (this.fails && this.st.t > this.bornT && now - this.bornT > this.o.healthy) this.fails = 0;
    if (this.up && this.S.size) this.ship();
  }
  ship() { const k = [...this.S], n = ++this.seq; this.S = new Set(); this.fly.set(n, k); const w = this.w; try { w.send({ n, k }, e => { if (e && this.w === w) this.st.err++; }); } catch (e) { this.st.err++; } }
  open() {
    this.close(true); const now = this.o.now(); this.bornT = this.beatT = now; this.up = false; this.st.re++;
    try {
      fs.mkdirSync(this.o.dir, { recursive: true, mode: 0o700 }); const src = path.dirname(this.o.box), arg = JSON.stringify(Object.assign({ db: this.o.dbFile, dir: this.o.dir, every: this.o.every }, this.o.opt));
      const w = fork(this.o.box, [arg], { execPath: this.o.node, execArgv: ['--no-warnings', '--max-old-space-size=' + this.o.memMb, '--permission', '--allow-fs-read=' + src + '/*', '--allow-fs-read=' + this.o.dbFile + '*', '--allow-fs-read=' + this.o.dir + '/*', '--allow-fs-write=' + this.o.dir + '/*'], env: { PATH: process.env.PATH || '', TZ: process.env.TZ || '' }, stdio: ['ignore', 'ignore', 'pipe', 'ipc'], serialization: 'json' });
      this.w = w; let er = ''; w.stderr.on('data', d => { er = (er + d).slice(-600); }); try { os.setPriority(w.pid, 19); } catch (e) { }
      w.on('message', m => { if (this.w === w) this.heard(m); }); w.on('error', e => { if (this.w === w) this.fall('เปิดไม่ได้ ' + String(e && e.message || e).slice(0, 120)); }); w.on('exit', (c, s) => { if (this.w === w) this.fall('ปิดตัวเอง ' + (s || c) + ' ' + er.replace(/\s+/g, ' ').trim().slice(-300)); }); w.unref(); if (w.channel) w.channel.unref(); w.stderr.unref();
    } catch (e) { this.fall('เปิดไม่ได้ ' + String(e && e.message || e).slice(0, 120)); }
  }
  heard(m) {
    if (!m || typeof m !== 'object') return; this.beatT = this.o.now(); if (m.up) { this.up = true; return; } if (Number.isFinite(m.mb)) this.st.mb = m.mb;
    if (m.err) { this.st.err++; this.lastE = String(m.err).slice(0, 120); return; }
    if (!Number.isFinite(m.done)) return; for (const n of this.fly.keys()) if (n <= m.done) this.fly.delete(n); this.st.full = m.full ? 1 : 0; if (m.full) return; this.st.t = this.beatT; if (m.n) { this.st.fr += m.n; this.st.kb += int(m.kb, 0); }
  }
  fall(why) { this.close(true); this.fails++; this.nextT = this.o.now() + this.o.wait[Math.min(this.fails, this.o.wait.length) - 1]; if (this.fails <= 3 || this.fails % 20 === 0) this.o.log('ผู้จดสำเนาเซฟหยุด เปิดใหม่ให้เอง เกมไม่กระทบ', 'ครั้งที่ ' + this.fails, why); }
  // ชุดที่ยังไม่ได้คำตอบกลับเข้าคิว ตัวใหม่จดให้
  back() { for (const k of this.fly.values()) for (const x of k) this.S.add(x); this.fly.clear(); }
  close(hard) { const w = this.w; this.w = null; this.up = false; this.back(); if (!w) return; try { if (hard) w.kill('SIGKILL'); else w.disconnect(); } catch (e) { try { w.kill('SIGKILL'); } catch (x) { } } }
  // ---------- สำเนานอกเครื่อง ----------
  far() { this.farT = this.o.now(); if (!this.o.far) return; fs.stat(this.o.far, (e, s) => { this.farV = e ? 0 : s.mtimeMs; }); }
  // ---------- ให้คนอื่นเรียก ----------
  start() { const q = this.store.q, old = q.onDisk; q.onDisk = ops => { if (old) old(ops); try { this.onDisk(ops); } catch (e) { this.st.err++; } }; this.arm(); this.run(); }
  arm() { clearInterval(this.iv); this.at = Date.now(); this.iv = setInterval(() => { try { this.run(); } catch (e) { this.st.err++; } }, this.o.tick); this.iv.unref(); }
  // เรียกหลังตัดผู้เล่นครบและก่อนปิดฐานข้อมูล รอผู้จดเขียนชุดสุดท้ายแล้วปิดตัวจริง ไม่เกิน bye มิลลิวินาที เกินแล้วฆ่า เกมต้องเป็นคนสุดท้ายที่ปิดไฟล์ ไม่อย่างนั้นไฟล์ไม่ถูกรวบเป็นไฟล์เดียว (B386-05)
  stop() {
    if (this.stopped) return this.gone; if (this.w && this.up && this.S.size) this.ship(); this.stopped = true; clearInterval(this.iv); const w = this.w; this.w = null; if (!w || w.exitCode !== null || w.signalCode) return this.gone = Promise.resolve();
    return this.gone = new Promise(res => { const t = setTimeout(() => { try { w.kill('SIGKILL'); } catch (e) { } setTimeout(res, 300); }, this.o.bye); w.once('exit', () => { clearTimeout(t); res(); }); try { w.disconnect(); } catch (e) { try { w.kill('SIGKILL'); } catch (x) { } } });
  }
  // จดทันที (ชุดทดสอบและตอนเตรียมติดตั้ง)
  now() { this.run(); if (this.w && this.up) try { this.w.send({ now: 1 }); } catch (e) { } }
  // นับจากสำเนาที่ลงดิสก์จริงครั้งล่าสุดเสมอ เปิดผู้จดใหม่แล้วยังไม่มีสำเนาใหม่ไม่ถือว่าหาย (openT ให้เวลาตัวใหม่เท่านั้น)
  age() { return this.o.now() - (this.st.t || this.t0); }
  still() { return Date.now() - this.at > 4 * this.o.tick + 5000; }
  sick() { if (this.stopped) return ''; if (this.still()) return 'ตัวส่งหยุดเดิน'; if (this.paused) return 'ถูกปิดไว้'; if (this.st.full) return 'พื้นที่ดิสก์เหลือน้อย หยุดจดไว้ก่อน'; if (Math.min(this.age(), this.o.now() - this.openT) > 4 * this.o.every + 60000) return 'ไม่มีสำเนาใหม่ ' + Math.round(this.age() / 1000) + ' วินาที'; return ''; }
  warn() { const W = []; if (!this.stopped && this.age() > 15 * MIN) W.push('สำเนาเซฟระหว่างวันหยุดมา ' + Math.round(this.age() / MIN) + ' นาที'); if (this.o.far && this.farV && this.o.now() - this.farV > this.o.farH * HOUR) W.push('สำเนานอกเครื่องล่าสุดเมื่อ ' + Math.round((this.o.now() - this.farV) / HOUR) + ' ชั่วโมงก่อน'); return W; }
  // หน้าสถานะเปิดได้ทุกคน มีแต่ตัวเลข: age สำเนาล่าสุดกี่วินาทีก่อน far สำเนานอกเครื่องกี่นาทีก่อน (-1 ยังไม่เคย)
  status() { return { on: this.w && this.up ? 1 : 0, age: this.st.t ? Math.round(this.age() / 1000) : -1, fr: this.st.fr, kb: this.st.kb, mb: this.st.mb, re: this.st.re, err: this.st.err, full: this.st.full, wide: this.st.wide, wait: this.S.size, far: this.farV ? Math.round((this.o.now() - this.farV) / MIN) : -1 }; }
  guards(G) { G.reg({ id: 'copy_on', sys: 'สำเนาเซฟระหว่างวัน', n: 'ผู้จดสำเนายังทำงาน และมีสำเนาใหม่อยู่เสมอ', chk: () => this.sick(), fix: () => { const s = this.still(); this.arm(); if (!s && !this.st.full) { this.nextT = 0; this.openT = this.o.now(); this.open(); } }, off: () => { this.paused = true; this.close(true); this.S.clear(); }, on: () => { this.paused = false; this.fails = 0; this.nextT = 0; this.st.full = 0; this.openT = this.o.now(); this.arm(); this.run(); } }); }
}
function start(srv, o) { if (!srv.store.q) return null; const c = new Copy(srv.store, o); srv.S.copy = c; c.start(); return c; }
module.exports = { Copy, start };
