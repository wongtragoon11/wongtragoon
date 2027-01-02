'use strict';
// ทางเข้าของบอททดสอบภาระ (รอบ 276 ผู้บงการสั่ง 24 ธ.ค. 2569 06:04 ให้ใส่บอท 300 ถึง 400 ตัวเข้าเกมจริง ดูว่าเซิร์ฟเวอร์รับไหวไหม โดยต้องประกาศบอกผู้เล่น และ 06:12 ให้ประกาศไปเรื่อยๆ เว้นระยะ พร้อมบอกเหตุผล)
// ปกติปิดสนิท: ไม่มีบัตรบอทใบไหนใช้ได้จนกว่าคนที่เข้าเครื่องเซิร์ฟเวอร์ได้ (งาน GitHub ผ่าน server/deploy/crowd-live.sh) วางไฟล์คำสั่งในโฟลเดอร์ inbox ไม่มีทางเปิดจากอินเทอร์เน็ต
// กุญแจของบัตรสุ่มใหม่ทุกครั้งที่เปิด อยู่ในหน่วยความจำเท่านั้น หมดเวลาแล้วใช้ไม่ได้อีก บอทเขียนได้เฉพาะ 3 ช่องของตัวเอง (ตำแหน่ง รายชื่อออนไลน์ เซฟ) และยังถูกตรวจด้วยกฎฐานข้อมูลเดียวกับผู้เล่น
// ผู้เล่นจริงมาก่อน: ทุก 5 วินาทีดูว่าโปรแกรมหน่วงหรือใช้แรงเกินไหม เกิน 3 รอบติดกันเอาบอทออกทีละส่วนเองจนหายหน่วง
// ประกาศผูกกับการเปิดบอท: เปิดแล้วประกาศซ้ำตามรอบ ฉบับใหม่แทนฉบับเก่า ปิดแล้วลบประกาศเรื่องนี้ทั้งหมด คนที่เข้าเกมทีหลังจึงไม่ได้ยินเรื่องที่จบไปแล้ว (กฎเหล็กข้อ 15 และเช็คลิสต์ข้อ 49)
// โหมดชิม (รอบ 403 ผู้บงการสั่งให้บอทชิมรุ่นใหม่บนเว็บจริงก่อนผู้เล่น): บอทไม่เกิน 4 ตัว ไม่เกิน 20 นาที เล่นด้วยเกมตัวจริง ผู้เล่นไม่เห็นและไม่ได้ยินเลย เซฟของบอทเท่านั้นที่เก็บจริง (ลบตอนปิด)
//   การเขียนช่องอื่นทุกช่องถูกตรวจด้วยกฎจริงแล้วตอบว่ารับ แต่ไม่เก็บและไม่ส่งต่อ คำสั่งที่เปลี่ยนเงิน ของ หรือสมุด ไม่ให้ทำ จึงรู้ว่าเกมรุ่นใหม่คุยกับเซิร์ฟเวอร์จริงได้ไหมโดยไม่กระทบใคร
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { monitorEventLoopDelay, performance } = require('perf_hooks');
const { AuthError } = require('./auth');
const { parsePath } = require('./core');
const RE = /^simbot\d{4}$/, WORD = 'บอททดสอบ', MAXN = 500, MAXMIN = 120, OLD = 120000, OUT = 4010;
const uidOf = i => 'simbot' + String(i).padStart(4, '0');
const isBot = u => typeof u === 'string' && u.length === 10 && RE.test(u);
const WRITE = new Set(['presence', 'online', 'saves']), TN = 4, TMIN = 20;
// โหมดชิมถามได้เฉพาะเรื่องที่อ่านอย่างเดียว (วัดจากเกมจริงเล่นสองโลก) เรื่องอื่นตอบว่าบอททำไม่ได้
const ASK = { mw: new Set(['me', 'list']), fr: new Set(['list']), mk: new Set(['list']), clip: new Set(['cats']) };
const sign = (key, uid) => crypto.createHmac('sha256', key).update(uid).digest('hex').slice(0, 40);
const tokenOf = (key, i) => 'bot.' + uidOf(i) + '.' + sign(key, uidOf(i));
// เวลาของหน่วยประมวลผลทั้งเครื่องตั้งแต่เปิดเครื่อง: [ทั้งหมด, ว่าง, รอดิสก์, ถูกเครื่องอื่นแย่ง]
const procCpu = () => { try { const f = fs.readFileSync('/proc/stat', 'utf8').split('\n')[0].trim().split(/\s+/).slice(1, 9).map(Number); return [f.reduce((a, b) => a + b, 0), f[3], f[4], f[7]]; } catch (e) { return null; } };

class Crowd {
  constructor(srv, o) {
    this.srv = srv; this.o = Object.assign({ dir: '', every: 1000, win: 5000, lag: 150, elu: 0.93, rss: 1400, endMs: 600000, log: () => { }, now: Date.now, tops: [] }, o || {});
    this.C = new Set(); this.p = null; this.meter = null; this.M = { el: 0, p: 0, mx: 0, cpu: -1, io: -1, st: -1 }; this.badN = 0; this.hold = 0; this.shedN = 0; this.peak = 0; this.why = ''; this.left = -1; this.denied = 0; this.dry = 0; this.cleaning = null; this.seen = new Map();
  }
  // ---------- บัตรบอท ----------
  is(tok) { return typeof tok === 'string' && tok.startsWith('bot.'); }
  verify(tok) {
    const p = this.p, m = /^bot\.(simbot(\d{4}))\.([0-9a-f]{40})$/.exec(tok); if (!p || !m || this.o.now() >= p.exp) throw new AuthError('ยังไม่เปิดให้บอทเข้า');
    const i = +m[2]; if (i < 1 || i > p.n || i > p.cap || !crypto.timingSafeEqual(Buffer.from(m[3]), Buffer.from(sign(p.key, m[1])))) throw new AuthError('บัตรบอทใช้ไม่ได้');
    return { uid: m[1], exp: p.exp, token: { sub: m[1] }, bot: 1 };
  }
  join(c) { c.bot = 1; c.buid = c.auth.uid; c.taste = !!this.p && this.p.taste; /* จำที่สาย ตอนกำลังปิดก็ยังเงียบ */ this.C.add(c); if (this.C.size > this.peak) this.peak = this.C.size; }
  leave(c) { this.C.delete(c); }
  // บอทอ่านได้เท่าที่กฎให้ผู้เล่นอ่าน แต่เขียนได้เฉพาะช่องของตัวเองใน WRITE (กฎฐานข้อมูลตรวจซ้ำอีกชั้นว่าเป็นของตัวเองจริง)
  // คืน true ทำตามปกติ  false ไม่ให้ทำ  {r} ตอบตามนี้โดยไม่ทำจริง   ผิดกฎโยน BadReq ให้ผู้เรียกตอบเหมือนผู้เล่นจริงที่ถูกปฏิเสธ
  taste(c, m) {
    const E = this.srv.engine, me = p => { const a = parsePath(p); return a[0] === 'saves' && a[1] === c.auth.uid; };
    switch (m.o) {
      case 'set': case 'rm': if (me(m.p)) return true; E.write(c.auth, [{ p: m.p, v: m.o === 'rm' ? null : m.v }], { dry: 1 }); this.dry++; return { r: true };
      case 'upd': { if (m.v === null || typeof m.v !== 'object' || Array.isArray(m.v)) return true; const b = String(m.p || ''), K = Object.keys(m.v); if (!K.length || K.every(k => me(b + '/' + k))) return true; E.write(c.auth, K.map(k => ({ p: b + '/' + k, v: m.v[k] })), { dry: 1 }); this.dry++; return { r: true }; }
      case 'txc': if (me(m.p)) return true; this.dry++; return { r: E.cas(c.auth, m.p, typeof m.h === 'string' ? { h: m.h } : { b: m.b }, m.v, { dry: 1, rv: m.rv !== 0 }) };
      case 'od': return { r: true };
      case 'sd': return { r: { w: 'off' } }; // ผู้สุ่มของเซิร์ฟเวอร์จดยอดต่อคนไว้ถาวร บอทไม่เข้าไปยุ่ง เกมสุ่มเองแบบตอนผู้สุ่มปิด
      case 'mw': case 'fr': case 'mk': case 'clip': if (ASK[m.o].has(m.a)) return true; this.denied++; return false;
      default: return true;
    }
  }
  allow(c, m) {
    if (c.taste) return this.taste(c, m);
    const top = p => { const a = parsePath(p); return WRITE.has(a[0]) && (a[0] === 'presence' ? a[2] : a[1]) === c.auth.uid; };
    let ok = true; try { if (m.o === 'set' || m.o === 'rm' || m.o === 'txc' || m.o === 'od') ok = top(m.p); else if (m.o === 'upd') ok = m.v !== null && typeof m.v === 'object' && Object.keys(m.v).every(k => top(String(m.p || '') + '/' + k)); } catch (e) { ok = false; }
    if (!ok) this.denied++; return ok;
  }
  // ---------- เปิด ปิด ----------
  // สั่งเปิดด้วยรหัสเดิมซ้ำได้ (หลายงานช่วยกันส่งบอท) ได้กุญแจและเวลาเริ่มชุดเดียวกัน รหัสใหม่ระหว่างเปิดอยู่ไม่รับ
  open(j) {
    const now = this.o.now(); if (this.p) return this.p.id === j.id ? '' : 'busy'; if (this.cleaning) return 'cleaning';
    const n = j.n | 0, min = +j.min, taste = j.taste === 1; if (!(n >= 1 && n <= (taste ? TN : MAXN)) || !(min >= 1 && min <= (taste ? TMIN : MAXMIN))) return 'badsize';
    this.p = { id: j.id, key: crypto.randomBytes(32), n, cap: n, t0: now + Math.min(600000, Math.max(0, (+j.wait || 0) * 1000)), exp: now + min * 60000, taste, say: !taste && typeof j.say === 'string' ? j.say : '', end: !taste && typeof j.end === 'string' ? j.end : '', every: Math.max(300, +j.every || 600) * 1000, next: 0, said: 0 };
    this.badN = 0; this.hold = 0; this.shedN = 0; this.peak = 0; this.why = ''; this.left = -1; this.denied = 0; this.dry = 0; this.start(); this.o.log(taste ? 'เปิดให้บอทชิมเข้า' : 'เปิดให้บอทเข้า', n, 'ตัว นาน', min, 'นาที'); return '';
  }
  start() { if (this.meter) return; const h = monitorEventLoopDelay({ resolution: 10 }); h.enable(); this.meter = { h, el: performance.eventLoopUtilization(), cpu: procCpu(), t: performance.now() }; }
  stopMeter() { if (this.meter) { this.meter.h.disable(); this.meter = null; } }
  kick(L) { for (const c of L) { try { c.ws.close(OUT, 'bots out'); } catch (e) { } setTimeout(() => { try { if (c.ws.readyState !== 3) c.ws.terminate(); } catch (e) { } }, 3000).unref(); } }
  // เอาชื่อออกจากรายชื่อออนไลน์เป็นก้อนเดียวก่อนปิดสาย เครื่องผู้เล่นจึงพูดว่าออฟไลน์ประโยคเดียว ไม่ใช่หลายร้อยครั้ง
  async out(L) {
    const u = L.filter(c => !c.taste).map(c => c.buid); // บอทชิมไม่เคยมีชื่อในรายชื่อ ลบของที่ไม่มีก็ยังส่งข้อความถึงผู้เล่น
    for (let i = 0; i < u.length; i += 100) this.srv.engine.write(null, u.slice(i, i + 100).map(x => ({ p: ['online', x], v: null })), { admin: true });
    for (let i = 0; i < L.length; i += 20) { this.kick(L.slice(i, i + 20)); await new Promise(r => setTimeout(r, 100)); }
  }
  shed(k, why) { const L = [...this.C].sort((a, b) => b.buid < a.buid ? -1 : 1).slice(0, k); if (!L.length) return; this.shedN += L.length; this.why = why; if (this.p) this.p.cap = Math.min(this.p.cap, Math.max(0, this.C.size - L.length)); this.o.log('เอาบอทออก', L.length, 'ตัว เพราะ', why); this.out(L).catch(e => this.o.log('เอาบอทออกผิดพลาด', String(e && e.message || e))); }
  close(why) {
    if (!this.p && !this.C.size && !this.cleaning) return; const p = this.p; this.p = null; if (!this.why) this.why = why;
    if (p) this.o.log('ปิดทางเข้าของบอท', why, 'สูงสุด', this.peak, 'ตัว');
    if (!this.cleaning) this.cleaning = (async () => {
      await this.out([...this.C]); for (let i = 0; i < 80 && this.C.size; i++) await new Promise(r => setTimeout(r, 100));
      const n = await this.clean(); this.left = await this.count(); this.o.log('ลบข้อมูลของบอทแล้ว', n, 'รายการ เหลือค้าง', this.left);
      const I = this.srv.S.inbox; if (I && I.drop) { I.drop(WORD); if (p && p.end && p.said && !I.put(p.end, WORD)) setTimeout(() => { if (!this.p) I.drop(WORD); }, this.o.endMs).unref(); } // ประกาศว่าเสร็จแล้วอยู่ 10 นาทีพอ
    })().catch(e => this.o.log('เก็บกวาดบอทผิดพลาด', String(e && e.message || e))).finally(() => { this.cleaning = null; if (!this.p) this.stopMeter(); });
    return this.cleaning;
  }
  // ---------- เก็บกวาด: ลบทุกช่องที่เป็นชื่อบัญชีของบอท ทีละน้อย ไม่บังทางของผู้เล่น ----------
  async each(f) {
    const S = this.srv.store, brk = () => new Promise(r => setImmediate(r)); let n = 0;
    for (const t of ['presence', 'mapchat', 'boom', 'bossdmg', 'voice', 'pvp']) for (const z of S.keys([t])) for (const u of S.keys([t, z])) if (isBot(u)) { f([t, z, u]); n++; }
    for (const t of this.o.tops) { for (let i = 1; i <= MAXN; i++) { const u = uidOf(i); if (S.leaf([t, u]) !== null) { f([t, u]); n++; } if (i % 25 === 0) await brk(); } }
    return n;
  }
  clean() { return this.each(p => this.srv.engine.write(null, [{ p, v: null }], { admin: true })); }
  count() { return this.each(() => { }); }
  // ---------- วัดแรงและความหน่วง แล้วตัดสินว่าต้องเอาบอทออกไหม ----------
  measure() {
    const m = this.meter; if (!m || performance.now() - m.t < this.o.win) return; const el = performance.eventLoopUtilization(m.el), c = procCpu(), ms = x => Math.max(0, Math.round(x / 1e6) - 10);
    const M = this.M = { el: Math.round(el.utilization * 100), p: ms(m.h.percentile(99)), mx: ms(m.h.max), cpu: -1, io: -1, st: -1 };
    if (c && m.cpu) { const d = c.map((x, i) => x - m.cpu[i]); if (d[0] > 0) { M.cpu = Math.round((1 - (d[1] + d[2]) / d[0]) * 100); M.io = Math.round(d[2] / d[0] * 100); M.st = Math.round(d[3] / d[0] * 100); } }
    m.h.reset(); m.el = performance.eventLoopUtilization(); m.cpu = c; m.t = performance.now(); this.judge(M, process.memoryUsage().rss / 1048576);
  }
  judge(M, rss) {
    if (!this.C.size) { this.badN = 0; return; } if (this.hold > 0) { this.hold--; return; }
    const why = M.p >= this.o.lag ? 'หน่วง' : M.el >= this.o.elu * 100 ? 'แรงไม่พอ' : rss >= this.o.rss ? 'หน่วยความจำ' : ''; if (!why) { this.badN = 0; return; }
    if (++this.badN < 3) return; this.badN = 0; this.hold = 2; const n = this.C.size; if (n <= 50) this.close(why); else this.shed(Math.max(25, Math.ceil(n / 4)), why);
  }
  // ---------- รอบทำงาน ----------
  tick() {
    const now = this.o.now(); this.read(); const p = this.p; this.measure(); if (!p || !this.p) return;
    if (now >= p.exp) return void this.close('ครบเวลา');
    const I = this.srv.S.inbox; if (p.say && I && I.put && now >= p.next) { p.next = now + p.every; if (!I.put(p.say, WORD)) p.said++; }
  }
  read() {
    let L; try { L = fs.readdirSync(this.o.dir).filter(f => /^crowd-[a-z0-9-]{4,40}\.json$/.test(f)); } catch (e) { return; }
    for (const f of L) {
      const F = path.join(this.o.dir, f); let j = null, err = ''; try { j = JSON.parse(fs.readFileSync(F, 'utf8')); } catch (e) { } try { fs.unlinkSync(F); } catch (e) { continue; }
      if (!j || typeof j !== 'object' || typeof j.id !== 'string' || !/^[A-Za-z0-9_-]{4,40}$/.test(j.id)) err = 'badid'; else if (!Number.isFinite(j.at) || Math.abs(this.o.now() - j.at) > OLD) err = 'old';
      else if (j.op === 'open') err = this.open(j); else if (j.op === 'close') this.close('สั่งปิด'); else if (j.op !== 'info') err = 'badop';
      const r = Object.assign({ ok: err ? 0 : 1, err }, this.status()); if (!err && j.op === 'open') Object.assign(r, { key: this.p.key.toString('hex'), t0: this.p.t0, exp: this.p.exp, total: this.p.n });
      const O = F.replace(/json$/, 'out'); try { fs.writeFileSync(O + '.tmp', JSON.stringify(r), { mode: 0o600 }); fs.renameSync(O + '.tmp', O); } catch (e) { }
    }
  }
  // ตัวเลขล้วน ออกหน้าสถานะได้: n บอทตอนนี้ pk สูงสุด open เปิดอยู่ไหม el แรงของโปรแกรม cpu แรงทั้งเครื่อง io รอดิสก์ st ถูกเครื่องอื่นแย่ง (ร้อยละ) p ความหน่วงใน 99 จาก 100 mx มากสุด (มิลลิวินาที) shed ถูกเอาออกเองกี่ตัว left ข้อมูลค้างหลังปิด (-1 คือยังไม่ปิด)
  status() { return Object.assign({ n: this.C.size, pk: this.peak, open: this.p ? 1 : 0, cap: this.p ? this.p.cap : 0, shed: this.shedN, left: this.left, den: this.denied, why: this.why, taste: this.p && this.p.taste ? 1 : 0, dry: this.dry }, this.M); }
}
function start(srv, o) {
  const w = new Crowd(srv, o); srv.S.crowd = w; if (w.o.dir) fs.mkdirSync(w.o.dir, { recursive: true, mode: 0o700 });
  let iv; w.unarm = () => clearInterval(iv); w.arm = () => { clearInterval(iv); w.at = Date.now(); iv = setInterval(() => { w.at = Date.now(); try { w.tick(); } catch (e) { w.o.log('ทางเข้าของบอทผิดพลาด', String(e && e.message || e)); } }, w.o.every); iv.unref(); }; w.arm(); // รอบ 278: ตัวกัน bot_on เรียก arm เมื่อหยุดเดิน (หยุดระหว่างมีบอท = ไม่มีใครเอาบอทออกตอนผู้เล่นหน่วง)
  // บริการเริ่มใหม่ระหว่างที่บอทอยู่: เซฟของบอทค้างบนดิสก์ เก็บกวาดให้ตอนเปิด
  const t = setTimeout(() => { if (!w.p && srv.S.inbox && srv.S.inbox.drop) srv.S.inbox.drop(WORD); if (!w.p && !w.cleaning) w.cleaning = w.count().then(n => (n ? w.clean().then(k => w.o.log('ลบข้อมูลของบอทที่ค้างจากก่อนเริ่มบริการใหม่', k, 'รายการ')) : 0)).catch(() => { }).finally(() => { w.cleaning = null; }); }, w.o.boot === undefined ? 20000 : w.o.boot); t.unref();
  w.stop = () => { clearInterval(iv); clearTimeout(t); w.stopMeter(); }; return w;
}
module.exports = { start, Crowd, isBot, uidOf, tokenOf, WORD, OUT, MAXN };
