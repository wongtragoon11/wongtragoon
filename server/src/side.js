'use strict';
// ส่วนตรวจส่วนตัวของเซิร์ฟเวอร์ (รอบ 283 กฎเหล็กข้อ 21 และ 23) ตัวตรวจเองไม่อยู่ในคลังเพราะคลังเปิดสาธารณะ อยู่บนเครื่องเซิร์ฟเวอร์ที่เดียว ไฟล์นี้คือคนส่งเหตุการณ์ให้มันดู
// ดูอย่างเดียวจริงๆ: ตัวตรวจอยู่อีกโปรแกรมหนึ่ง (side-box.js) ได้แรงประมวลผลที่เหลือจากเกมเท่านั้น ไม่มีทางแก้เซฟ ปฏิเสธคำขอ ตัดการเชื่อมต่อ หรือส่งอะไรถึงผู้เล่น
//   ไม่มีไฟล์ของตัวตรวจ = ไม่ทำอะไรเลย ทุกอย่างเหมือนเดิม   วางรุ่นใหม่ลงโฟลเดอร์ = เปลี่ยนตัวให้เองภายใน 15 วินาที ไม่ต้องเริ่มบริการใหม่ ผู้เล่นไม่หลุด
//   ตัวตรวจล้ม ค้าง หรือตามไม่ทัน = เปิดใหม่เองแบบเว้นระยะ เหตุการณ์ระหว่างนั้นข้ามไป เกมไม่รอมัน
// ไฟล์บนเครื่อง: {โฟลเดอร์}/app/main.js กับ app/ok (ลายนิ้วมือของชุดไฟล์ ตัวติดตั้งเขียนเป็นอย่างสุดท้าย) และ {โฟลเดอร์}/out ผลตรวจ ดู server/README.md
const fs = require('fs'), path = require('path'), os = require('os'), { fork } = require('child_process'), { isBot } = require('./crowd');
const clip = (s, n) => String(s === undefined || s === null ? '' : s).slice(0, n);
// ค่าที่ส่งให้ดู: ข้อความยาว (เนื้อเซฟ) บอกแค่ความยาว ตัวตรวจอ่านจากดิสก์เอง คัดลอกเสมอเพราะที่เก็บในหน่วยความจำแก้วัตถุเดิมต่อ
const thin = (v, n, d) => { if (typeof v === 'string') return v.length > n ? { '.long': v.length } : v; if (v === null || typeof v !== 'object') return v; if (d <= 0) return { '.deep': 1 }; const o = {}; for (const k of Object.keys(v)) o[k] = thin(v[k], n, d - 1); return o; };
class Side {
  constructor(srv, o) {
    this.srv = srv; this.o = Object.assign({ dir: '', dbFile: null, rulesFile: '', every: 250, look: 15000, beat: 60000, healthy: 60000, wait: [2000, 10000, 60000, 300000], qMax: 20000, long: 4000, memMb: 96, node: process.execPath, box: path.join(__dirname, 'side-box.js'), log: () => { }, now: Date.now }, o || {});
    this.q = []; this.fly = new Map(); this.air = 0; this.seq = 0; this.w = null; this.ver = ''; this.want = ''; this.tops = null; this.deny = false; this.beatT = 0; this.bornT = 0; this.nextT = 0; this.fails = 0; this.paused = false; this.stopped = false; this.L = [];
    this.noA = false; this.st = { ev: 0, drop: 0, re: 0, bad: 0, err: 0 }; this.lookT = 0;
  }
  // ---------- รับเหตุการณ์ (อยู่ในทางเดินของเกม ต้องเบาที่สุด) ----------
  onWrite(ops, auth) {
    if (auth === undefined) this.noA = true; if (this.tops === null || !auth || isBot(auth.uid)) return; let L = null;
    for (const op of ops) if (this.tops.has(op.p[0])) (L = L || []).push([op.p.join('/'), thin(op.v, this.o.long, 4)]);
    if (L) this.put([0, this.o.now(), auth.uid, L]);
  }
  onDeny(auth, what, at, why) { if (this.tops === null || !this.deny || isBot(auth && auth.uid)) return; this.put([1, this.o.now(), auth ? auth.uid : '', clip(what, 300), clip(at, 200), clip(why, 120)]); }
  put(e) { if (this.q.length + this.air >= this.o.qMax) { this.st.drop++; return; } this.q.push(e); this.st.ev++; }
  // ---------- ส่งเป็นชุด และดูแลโปรแกรมแยก ----------
  tick() {
    this.at = Date.now(); const now = this.o.now(); if (this.stopped || this.paused) return;
    if (now - this.lookT >= this.o.look || now < this.lookT) { this.lookT = now; this.look(); }
    if (!this.want) return;
    if (!this.w) { if (now >= this.nextT) this.open(); return; }
    if (now - this.beatT > this.o.beat) { this.fall('ค้าง ไม่ตอบ ' + Math.round((now - this.beatT) / 1000) + ' วินาที'); return; }
    if (this.fails && this.tops !== null && now - this.bornT > this.o.healthy) this.fails = 0;
    if (this.q.length && this.tops !== null) { const e = this.q, n = ++this.seq; this.q = []; this.fly.set(n, e.length); this.air += e.length; this.tell({ n, e }); }
  }
  look() { let v = ''; try { v = clip(fs.readFileSync(path.join(this.o.dir, 'app', 'ok'), 'utf8'), 200).trim(); } catch (e) { } if (v === this.want) return; this.want = v; this.fails = 0; this.nextT = 0; this.close(); if (v) this.open(); else { this.tops = null; this.L = []; } }
  tell(m) { const w = this.w; if (!w) return; try { w.send(m, e => { if (e && this.w === w) this.st.err++; }); } catch (e) { this.st.err++; } }
  open() {
    this.close(); const now = this.o.now(), app = path.join(this.o.dir, 'app'), out = path.join(this.o.dir, 'out'); this.ver = this.want; this.beatT = this.bornT = now; this.st.re++;
    try {
      fs.mkdirSync(out, { recursive: true, mode: 0o700 }); const arg = JSON.stringify({ db: this.o.dbFile, rules: this.o.rulesFile, app, out, ver: this.ver }), src = path.dirname(this.o.box);
      const w = fork(this.o.box, [arg], { execPath: this.o.node, execArgv: ['--no-warnings', '--max-old-space-size=' + this.o.memMb, '--permission', '--allow-fs-read=' + src + '/*', '--allow-fs-read=' + this.o.dir + '/*', '--allow-fs-read=' + this.o.rulesFile, '--allow-fs-read=' + this.o.dbFile + '*', '--allow-fs-write=' + out + '/*'], env: { PATH: process.env.PATH || '', TZ: process.env.TZ || '' }, stdio: ['ignore', 'ignore', 'pipe', 'ipc'], serialization: 'json' });
      this.w = w; let er = ''; w.stderr.on('data', d => { er = (er + d).slice(-600); }); try { os.setPriority(w.pid, 19); } catch (e) { }
      w.on('message', m => { if (this.w === w) try { this.heard(m); } catch (e) { this.st.err++; } }); w.on('error', e => { if (this.w === w) this.fall('เปิดไม่ได้ ' + clip(e && e.message, 120)); }); w.on('exit', (c, s) => { if (this.w === w) this.fall('ปิดตัวเอง ' + (s || c) + ' ' + er.replace(/\s+/g, ' ').trim().slice(-300)); }); w.unref(); if (w.channel) w.channel.unref(); w.stderr.unref();
    } catch (e) { this.fall('เปิดไม่ได้ ' + clip(e && e.message, 120)); }
  }
  heard(m) {
    if (!m || typeof m !== 'object') return; this.beatT = this.o.now();
    if (m.want && Array.isArray(m.want.tops)) { this.tops = new Set(m.want.tops.filter(t => typeof t === 'string').slice(0, 60)); this.deny = !!m.want.deny; this.o.log('ส่วนตรวจส่วนตัวพร้อม รุ่น', this.ver.slice(0, 40)); }
    if (m.ack !== undefined) { this.air -= this.fly.get(m.ack) || 0; this.fly.delete(m.ack); if (m.bad) this.st.bad += m.bad; }
    if (Array.isArray(m.say)) this.L = m.say.filter(t => typeof t === 'string').slice(0, 12).map(t => t.replace(/[\u0000-\u001f]/g, ' ').slice(0, 140));
  }
  // ล้มหรือค้าง: ปิดของเก่าให้ขาด แล้วเว้นระยะก่อนเปิดใหม่ ล้มติดกันยิ่งเว้นนาน
  fall(why) { this.close(true); this.fails++; this.nextT = this.o.now() + this.o.wait[Math.min(this.fails, this.o.wait.length) - 1]; if (this.fails <= 3 || this.fails % 20 === 0) this.o.log('ส่วนตรวจส่วนตัวหยุด เปิดใหม่ให้เอง เกมไม่กระทบ', 'ครั้งที่ ' + this.fails, why); }
  close(hard) { const w = this.w; this.w = null; this.tops = null; this.st.drop += this.q.length + this.air; this.q = []; this.fly.clear(); this.air = 0; if (!w) return; try { if (hard) w.kill('SIGKILL'); else { w.disconnect(); const t = setTimeout(() => { try { w.kill('SIGKILL'); } catch (e) { } }, 3000); t.unref(); w.once('exit', () => clearTimeout(t)); } } catch (e) { try { w.kill('SIGKILL'); } catch (x) { } } }
  // ---------- ให้คนอื่นเรียก ----------
  start() { const E = this.srv.engine, ow = E.onWrite, od = E.onDeny; E.onWrite = (ops, a) => { if (ow) ow(ops, a); try { this.onWrite(ops, a); } catch (e) { this.st.err++; } }; E.onDeny = (a, w, at, y) => { if (od) od(a, w, at, y); try { this.onDeny(a, w, at, y); } catch (e) { this.st.err++; } }; this.arm(); this.tick(); }
  arm() { clearInterval(this.iv); this.at = Date.now(); this.iv = setInterval(() => { try { this.tick(); } catch (e) { this.st.err++; } }, this.o.every); this.iv.unref(); }
  unarm() { clearInterval(this.iv); }
  stop() { this.stopped = true; this.unarm(); this.close(); }
  lines() { return this.want && !this.paused ? this.L.slice() : []; } // ข้อความให้ผู้บงการอ่านคนเดียว ห้ามออกหน้าสถานะ
  // หน้าสถานะเปิดได้ทุกคน: บอกแค่ว่าทำงานอยู่ไหม ห้ามบอกจำนวนเรื่องที่ตรวจพบ (คนโกงใช้ลองทีละอย่างว่าอะไรถูกจับได้)
  status() { return { on: this.w && this.tops !== null ? 1 : 0, set: this.want ? 1 : 0, at: this.beatT, ev: this.st.ev, drop: this.st.drop, re: this.st.re, bad: this.st.bad, err: this.st.err, wait: this.q.length + this.air }; }
  still() { return Date.now() - this.at > 4 * this.o.every + 5000; }
  sick() { if (this.stopped) return ''; if (this.still()) return 'ตัวส่งเหตุการณ์หยุดเดิน'; if (!this.want) return ''; if (this.noA) return 'ไม่ได้รับชื่อบัญชีของผู้เขียน (ตัวฟังการเขียนที่ครอบอยู่ข้างนอกไม่ส่งต่อ)'; if (this.fails >= 5) return 'ล้มติดกัน ' + this.fails + ' ครั้ง'; if (this.paused) return 'ถูกปิดไว้'; const now = this.o.now(); if (!this.w && now > this.nextT + 4 * this.o.every + 5000) return 'ไม่ได้เปิดอยู่'; if (this.w && this.tops === null && now - this.bornT > this.o.beat) return 'เปิดแล้วไม่พร้อม'; return ''; }
  guards(G) { G.reg({ id: 'side_on', sys: 'ส่วนตรวจส่วนตัว', n: 'โปรแกรมแยกยังทำงานและรับเหตุการณ์อยู่', chk: () => this.sick(), fix: () => { const s = this.still(); this.arm(); if (!s && this.fails < 5 && this.want) { this.nextT = 0; this.open(); } }, off: () => { this.paused = true; this.close(true); }, on: () => { this.paused = false; this.fails = 0; this.nextT = 0; this.arm(); this.lookT = 0; this.tick(); } }); }
}
function start(srv, o) { const s = new Side(srv, o); srv.S.side = s; s.start(); return s; }
module.exports = { Side, start, thin };
