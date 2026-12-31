'use strict';
// แกนกลางตัวกันและตัวซ่อมของเซิร์ฟเวอร์ (รอบ 278 ผู้บงการสั่ง 24 ธ.ค. 2569 "ไม่ใช่เงินอย่างเดียว ทุกอย่างเลย ต้องมีตัวกันตัวซ่อม แล้วต้องรัดกุมด้วย" และ "ต้องแก้ไขให้ได้ด้วย")
// ทุกระบบที่เซิร์ฟเวอร์ดูแลหรือตัดสินต้องลงทะเบียนที่นี่ reg({id,sys,n,chk,fix,off,on}) ขาดตัวตรวจหรือตัวซ่อม = ไม่รับลงทะเบียน (โยนข้อผิดพลาดทันที)
//   chk คืนข้อความว่างเมื่อปกติ คืนข้อความเมื่อเสีย   fix ซ่อม แล้วแกนกลางตรวจซ้ำเองว่าหายจริง ห้ามเชื่อว่าซ่อมแล้วโดยไม่ตรวจซ้ำ
//   ซ่อมไม่หาย 3 รอบติดกัน = ปิดระบบนั้นด้วย off (ผู้เล่นเล่นต่อได้ตามเดิม) เตือนผู้บงการทางตัวตรวจ (watch) แล้วลองเปิดใหม่ด้วย on ทุก 10 นาที
//   ระบบที่ปิดไม่ได้ (เช่น ที่เก็บเซฟ) ไม่ต้องมี off ซ่อมไม่หายก็ยังลองซ่อมต่อทุกรอบ
// แกนกลางกับตัวตรวจเฝ้ากันเอง ตัวหนึ่งหยุด อีกตัวปลุกและเตือน พังเองไม่ทำให้เซิร์ฟเวอร์ล้ม
// ทุกตัวต้องมีข้อทดสอบที่แกล้งทำให้เสียใน server/test/t_guard278.js ชุดทดสอบไล่รายชื่อจากทะเบียนจริง ขาดตัวไหนตก
const fs = require('fs'), path = require('path');
const MIN = 60000;
class Guards {
  constructor(o) { this.o = Object.assign({ every: 15000, again: 10 * MIN, maxFail: 3, log: () => { }, now: Date.now }, o || {}); this.L = []; this.at = 0; this.rounds = 0; this.err = 0; this.woke = 0; this.iv = null; this.hist = []; }
  reg(g) {
    const miss = !g || typeof g !== 'object' ? 'ข้อมูล' : !/^[a-z0-9_]{3,16}$/.test(g.id || '') ? 'รหัส' : !g.sys ? 'ชื่อระบบ' : !g.n ? 'คำอธิบาย' : typeof g.chk !== 'function' ? 'ตัวตรวจ chk' : typeof g.fix !== 'function' ? 'ตัวซ่อม fix' : g.off && typeof g.on !== 'function' ? 'ตัวเปิดใหม่ on' : this.L.some(x => x.id === g.id) ? 'รหัสที่ไม่ซ้ำ' : '';
    if (miss) throw new Error('ตัวกันตัวซ่อม ' + ((g && g.id) || '?') + ' ขาด' + miss);
    this.L.push(Object.assign({ bad: 0, hit: 0, ok: 0, offT: 0, last: '', t: 0 }, g)); return g.id;
  }
  look(g) { try { return String(g.chk() || ''); } catch (e) { return 'ตัวตรวจพัง ' + String(e && e.message || e).slice(0, 120); } }
  note(g, w) { this.hist.push({ t: this.o.now(), id: g.id, w }); if (this.hist.length > 200) this.hist.shift(); this.o.log('ตัวกันตัวซ่อม', g.sys, g.n, w); }
  one(g) {
    const now = this.o.now(); g.t = now;
    if (g.offT) { if (now - g.offT < this.o.again) return; try { g.on(); } catch (e) { } if (this.look(g)) { g.offT = now; return; } g.offT = 0; g.bad = 0; this.note(g, 'กลับมาทำงานแล้ว'); return; }
    const m = this.look(g); if (!m) { g.bad = 0; return; }
    g.hit++; g.last = m; try { g.fix(); } catch (e) { g.last = m + ' / ตัวซ่อมพัง ' + String(e && e.message || e).slice(0, 80); }
    const m2 = this.look(g); if (!m2) { g.ok++; g.bad = 0; this.note(g, 'พบ ' + m + ' ซ่อมหายแล้ว'); return; }
    if (++g.bad === 1 || g.bad === this.o.maxFail) this.note(g, 'พบ ' + m2 + ' ซ่อมยังไม่หาย ครั้งที่ ' + g.bad);
    if (g.bad >= this.o.maxFail && g.off) { g.offT = now; try { g.off(); } catch (e) { } this.note(g, 'ปิดระบบนี้ไว้ก่อน ผู้เล่นเล่นต่อได้'); }
  }
  run() { this.at = this.o.now(); this.rounds++; for (const g of this.L) { try { this.one(g); } catch (e) { this.err++; } } }
  start() { if (this.iv) clearInterval(this.iv); this.at = this.o.now(); this.iv = setInterval(() => { try { this.run(); } catch (e) { this.err++; } }, this.o.every); this.iv.unref(); }
  stop() { clearInterval(this.iv); this.iv = null; }
  // ตัวตรวจ (watch) เรียกทุกรอบ: แกนกลางหยุดเดินเมื่อไร ปลุกให้
  wake() { if (this.o.now() - this.at <= 4 * this.o.every + 5000) return false; this.woke++; this.start(); this.run(); return true; }
  warn() { const W = this.L.filter(g => g.offT || g.bad >= this.o.maxFail).map(g => g.sys + (g.offT ? ' ปิดไว้เพราะซ่อมไม่หาย: ' : ' ซ่อมไม่หาย: ') + g.n); if (this.woke > 2) W.push('แกนกลางตัวกันตัวซ่อมหยุดเดิน ' + this.woke + ' ครั้ง'); return W; }
  // หน้าสถานะเปิดได้ทุกคน: มีแต่รหัสกับตัวเลข ไม่มีข้อความจากข้อมูลผู้เล่น
  status() { return { n: this.L.length, at: this.at, hit: this.L.reduce((a, g) => a + g.hit, 0), ok: this.L.reduce((a, g) => a + g.ok, 0), bad: this.L.filter(g => g.bad).map(g => g.id), off: this.L.filter(g => g.offT).map(g => g.id), woke: this.woke, by: this.L.filter(g => g.hit).map(g => [g.id, g.hit, g.ok]) }; }
}
// ตัวกันตัวซ่อมของระบบที่เซิร์ฟเวอร์ดูแลอยู่ก่อนรอบ 278
function base(G, srv, o) {
  const S = srv.S, st = srv.store, file = o && o.dataFile, now = G.o.now, walMax = (o && o.walMax) || 64 * 1048576;
  if (file && st.q) {
    const wal = () => { try { return fs.statSync(file + '-wal').size; } catch (e) { return 0; } };
    G.reg({ id: 'db_wal', sys: 'ที่เก็บเซฟ', n: 'ไฟล์พักการเขียนของฐานข้อมูลไม่บวม', chk: () => { const n = wal(); return n > walMax ? 'ไฟล์พักการเขียน ' + Math.round(n / 1048576) + ' เมกะไบต์' : ''; }, fix: () => { st.q.db.exec('PRAGMA wal_checkpoint(TRUNCATE)'); } });
    G.reg({ id: 'db_open', sys: 'ที่เก็บเซฟ', n: 'ฐานข้อมูลเปิดอยู่ อ่านและเขียนได้', chk: () => { try { st.q.q.anyAll.get(); st.q.db.exec('BEGIN IMMEDIATE'); st.q.db.exec('ROLLBACK'); return ''; } catch (e) { if (S.dbErr) S.dbErr(e); return 'ใช้ฐานข้อมูลไม่ได้ ' + String(e && e.message || e).slice(0, 80); } }, fix: () => st.q.reopen() });
    if (st.q.ckEv) G.reg({ id: 'db_ck', sys: 'ที่เก็บเซฟ', n: 'เธรดแยกที่รอดิสก์แทนเกมยังทำงาน (รอบ 309)', chk: () => (!st.q.ckW ? 'เธรดแยกของฐานข้อมูลเซฟหยุด' : Date.now() - st.q.ckT > st.q.ckEv * 3 + 30000 ? 'เธรดแยกของฐานข้อมูลเซฟเงียบ ' + Math.round((Date.now() - st.q.ckT) / 1000) + ' วินาที' : ''), fix: () => st.q.ckOn() });
    // ของในหน่วยความจำที่ต้องอยู่ข้ามการเริ่มใหม่ (รอบ 276 B276-06): สำเนาบนดิสก์ต้องมีครบ ขาดช่องไหนเขียนเพิ่มจากหน่วยความจำ
    const gap = () => { const L = []; for (const t of Object.keys(st.kp)) { const v = st.m.get([t]); if (v === null || typeof v !== 'object') continue; for (const k of Object.keys(v)) if (st.kp[t].test(k)) { const d = new Set(st.q.keys([t, k])); if (st.m.keys([t, k]).some(u => !d.has(u))) L.push({ p: [t, k], v: v[k] }); } } return L; };
    G.reg({ id: 'keep_disk', sys: 'ข้อมูลที่ต้องอยู่ข้ามการเริ่มใหม่', n: 'สำเนาบนดิสก์มีครบเท่าในหน่วยความจำ', chk: () => { const L = gap(); return L.length ? 'ขาดบนดิสก์ ' + L.length + ' ช่อง' : ''; }, fix: () => { const L = gap(); if (L.length) st.q.apply(L); } });
  }
  // จำนวนการเชื่อมต่อต่อที่อยู่: นับค้างเมื่อไร คนที่ใช้เน็ตเดียวกันจะต่อเข้าเกมไม่ได้
  const cnt = () => { const m = new Map(); for (const c of S.conns) m.set(c.ip, (m.get(c.ip) || 0) + 1); return m; };
  G.reg({ id: 'conn_ip', sys: 'การเชื่อมต่อ', n: 'ตัวนับการเชื่อมต่อต่อที่อยู่ตรงกับของจริง', chk: () => { const m = cnt(); if (m.size !== S.perIp.size) return 'ตัวนับไม่ตรง'; for (const [k, v] of m) if (S.perIp.get(k) !== v) return 'ตัวนับไม่ตรง'; return ''; }, fix: () => { const m = cnt(); S.perIp.clear(); for (const [k, v] of m) S.perIp.set(k, v); } });
  G.reg({ id: 'conn_dead', sys: 'การเชื่อมต่อ', n: 'เครื่องที่หลุดไปแล้วไม่ค้างในรายชื่อ', chk: () => { let n = 0; for (const c of S.conns) if (c.ws.readyState === 3) { c.dead = (c.dead || 0) + 1; if (c.dead > 1) n++; } return n ? 'เครื่องที่ปิดแล้วค้าง ' + n + ' เครื่อง' : ''; }, fix: () => { for (const c of [...S.conns]) if (c.ws.readyState === 3 && c.dead > 1) c.ws.emit('close'); } });
  // ตัวส่งเป็นชุดทุก 25 มิลลิวินาที: หยุดเมื่อไร ผู้เล่นทุกคนจะไม่ได้ยินคนอื่นขยับ
  G.reg({ id: 'auth_hold', sys: 'บัตรผ่านหมดอายุกลางสาย', n: 'ไม่มีสายที่พักรอบัตรใหม่ค้างเกินเวลา', chk: () => { const t = Date.now(), lim = ((srv.o && srv.o.authHold) || 8000) + 5000; let n = 0; for (const c of S.conns) if (c.hold && t - c.hold > lim) n++; return n ? 'สายที่พักรอบัตรใหม่ค้าง ' + n + ' สาย' : ''; }, fix: () => { const t = Date.now(), lim = ((srv.o && srv.o.authHold) || 8000) + 5000; for (const c of [...S.conns]) if (c.hold && t - c.hold > lim) S.holdEnd(c); } }); // รอบ 367: ตัวจับเวลาของสายนั้นหายหรือไม่ทำงาน ตัดสายให้เกมต่อใหม่เอง
  G.reg({ id: 'send_on', sys: 'การส่งข้อมูลถึงผู้เล่น', n: 'ตัวส่งเป็นชุดยังเดินอยู่', chk: () => (Date.now() - S.tickT > 5000 ? 'ตัวส่งเป็นชุดหยุดเดิน' : Date.now() - S.beatT > 65000 ? 'ตัวตรวจว่าเครื่องผู้เล่นยังอยู่หยุดเดิน' : ''), fix: () => S.rearm() });
  if (S.inbox) G.reg({ id: 'say_on', sys: 'ช่องประกาศถึงผู้เล่น', n: 'ช่องรับประกาศยังเดินอยู่', chk: () => (Date.now() - S.inbox.at > 4 * S.inbox.every + 5000 ? 'ช่องรับประกาศหยุดเดิน' : ''), fix: () => S.inbox.arm() });
  if (S.crowd) G.reg({ id: 'bot_on', sys: 'บอททดสอบภาระ', n: 'ตัวคุมบอทยังเดินอยู่ (หยุดเมื่อไรบอทไม่ถูกเอาออกตอนผู้เล่นหน่วง)', chk: () => (Date.now() - S.crowd.at > 4 * S.crowd.o.every + 5000 ? 'ตัวคุมบอทหยุดเดิน' : ''), fix: () => S.crowd.arm() });
  if (S.crowd) G.reg({ id: 'bot_shut', sys: 'บอททดสอบภาระ', n: 'ไม่มีบอทค้างในเกมเมื่อไม่ได้เปิดทดสอบ', chk: () => (!S.crowd.p && S.crowd.C.size ? 'บอทค้าง ' + S.crowd.C.size + ' ตัว' : ''), fix: () => { const L = [...S.crowd.C]; S.crowd.kick(L); for (const c of L) S.crowd.C.delete(c); } });
  if (S.watch) G.reg({ id: 'watch_on', sys: 'ตัวตรวจบนเซิร์ฟเวอร์', n: 'ตัวตรวจยังเดินอยู่', chk: () => (S.watch.base && now() - (S.watch.st.last || now()) > 4 * S.watch.o.every + 5000 ? 'ตัวตรวจหยุดเดิน' : ''), fix: () => S.watch.rearm() });
}
function start(srv, o) { const G = new Guards(o); srv.S.guards = G; base(G, srv, o); G.start(); return G; }
module.exports = { Guards, base, start };
