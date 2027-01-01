'use strict';
// ของกลางของเมืองหลวง (รอบ 383 งาน ง ใช้ร่วมกันทั้งบ้าน ธนาคาร และธุรกิจ) คำสั่งเดียว cap กับใบเงินสองแบบ
// คำสั่ง: เกมส่ง {o:'cap', k:ระบบ, a:เรื่อง, ...} ตัวนี้ส่งต่อให้ระบบที่ลงทะเบียนด้วย reg(k, {op(c, m, u), paid(u, d, amt, id), hi(u, c)}) ตอบ {ok:1,...} หรือ {w:เหตุ} เรื่องที่เกิดเองบอกเกมด้วย push(u, k, ข้อมูล) กับ all(k, ข้อมูล)
// เงินสดบาทของผู้เล่นอยู่ในเซฟของเขา เซิร์ฟเวอร์หักหรือเติมเองไม่ได้ ทุกบาทจึงผ่านใบที่เซิร์ฟเวอร์ออกและสมุดบัญชีเงิน (money.js) เท่านั้น:
//   ใบแจ้งจ่าย bill(u, k, amt, d) -> เกมหักเงินสดด้วยรหัส mvo,เลขใบ,ยอด -> เซฟมาถึง สมุดเงินเรียก see -> paid ของระบบนั้นทำงานครั้งเดียว   ระบบไม่รับแล้ว (ใบหมดอายุ ของหมด) = ออกใบรับเงินคืนเต็มจำนวนเอง
//   ใบรับเงิน pay(u, k, amt, เหตุ) -> เกมเติมเงินสดด้วยรหัส mvi,เลขใบ,ยอด -> สมุดเงินเรียก see -> ใบถูกใช้   ไม่มีใบ ใช้ซ้ำ หรือยอดไม่ตรง = เหตุ src ผู้แก้ยอดเดิมหักคืน
// ที่เก็บ cap/b/{บัญชี}/{ใบ} ใบแจ้งจ่าย  cap/v ใบรับเงิน  cap/u ใบที่ใช้แล้ว (เวลา|รอบเปิดเกม:เลขรายการ) จำ 60 วัน   ช่อง cap ไม่มีในกฎฐานข้อมูล เครื่องผู้เล่นอ่านและเขียนตรงๆ ไม่ได้
// สมุดเงินลงซ้ำหลังล้มกลางทางได้ (รายการเดิม เลขเดิม) จึงเทียบรอบเปิดเกมกับเลขรายการก่อนเสมอ   เซิร์ฟเวอร์ล้มระหว่างทาง ใบที่ค้างถูกเทียบกับแถวในสมุดเงินเอง (heal)
const crypto = require('crypto'), { BadReq } = require('./core');
const ROOT = 'cap', DAY = 86400000, UID = /^[A-Za-z0-9_-]{6,40}$/, ID = /^[bv][a-z0-9]{11}$/, MAXB = 1e10, LIM = [4, 40];
const DEF = { every: 5000, bill: 10 * 60000 /* อายุใบแจ้งจ่าย */, late: 30 * 60000 /* เซฟมาช้าแต่หักเงินก่อนใบหมดอายุ */, keep: 60 * DAY, open: 200 /* ใบค้างต่อบัญชี */, bills: 6, healAt: 45000 };
const J = s => { try { const v = JSON.parse(s); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } };
class Cap {
  constructor(srv, o) { this.srv = srv; this.o = Object.assign({ log: () => { } }, DEF, o || {}); this.now = () => srv.o.now(); this.M = new Map(); this.tk = new Map(); this.hT = new Map(); this.Q = new Map(); this.cnt = { op: 0, slow: 0, bill: 0, paid: 0, back: 0, pay: 0, got: 0, deny: 0, heal: 0, same: 0 }; this.err = 0; this.lastE = ''; this.at = Date.now(); this.load(); }
  oops(e) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); this.o.log('ของกลางเมืองหลวงผิดพลาด', this.lastE); }
  put(L) { this.srv.engine.write(null, L.map(a => ({ p: [ROOT, ...a[0]], v: a[1] })), { admin: true }); }
  leaf(...p) { return this.srv.store.leaf([ROOT, ...p]); }
  rows(t, u) { const v = this.srv.store.get([ROOT, t, u]), o = {}; if (v && typeof v === 'object') for (const id of Object.keys(v)) { const r = typeof v[id] === 'string' ? J(v[id]) : null; if (r && ID.test(id) && r.a > 0) o[id] = r; } return o; }
  // ใบที่ยังค้างของทุกคน จำในหน่วยความจำเพื่อไล่ซ่อมโดยไม่ต้องอ่านทั้งที่เก็บ
  load() { for (const t of ['b', 'v']) { const all = this.srv.store.get([ROOT, t]); if (all && typeof all === 'object') for (const u of Object.keys(all)) for (const id of Object.keys(this.rows(t, u))) this.Q.set(id, u); } }
  reg(k, m) { if (!/^[a-z]{2,8}$/.test(k) || this.M.has(k)) throw new Error('ชื่อระบบใช้ไม่ได้ ' + k); this.M.set(k, m); return this; }
  ready() { const M = this.srv.S.money; return !!(M && M.on); } // ไม่มีสมุดเงิน = ไม่ออกใบ ไม่มีใครเสียเงินเปล่า
  take(u) { const t = Date.now(); let q = this.tk.get(u); if (!q) { if (this.tk.size > 5000) this.tk.clear(); this.tk.set(u, q = { n: LIM[1], t }); } q.n = Math.min(LIM[1], q.n + (t - q.t) * LIM[0] / 1000); q.t = t; if (q.n < 1) { this.cnt.slow++; return false; } q.n--; return true; }
  nid(c) { let s = c; const b = crypto.randomBytes(11); for (const x of b) s += '0123456789abcdefghijklmnopqrstuvwxyz'[x % 36]; return s; }
  // ---------- ใบ ----------
  bill(u, k, amt, d, ttl) {
    if (!this.ready()) return { w: 'off' }; if (!UID.test(u) || !this.M.has(k) || !Number.isInteger(amt) || amt < 1 || amt > MAXB) return { w: 'bad' }; const t = this.now(), L = this.rows('b', u), own = Object.keys(L).filter(id => L[id].x > t); if (own.length >= this.o.bills) return { w: 'bills' };
    const id = this.nid('b'), r = { k, a: amt, d: d === undefined ? null : d, t, x: t + (ttl || this.o.bill) }; this.put([[['b', u, id], JSON.stringify(r)]]); this.Q.set(id, u); this.cnt.bill++; return { ok: 1, id, a: amt, x: r.x };
  }
  // ยกเลิกใบที่ยังไม่จ่าย ถ้าเงินมาถึงทีหลังก็ได้คืนเอง
  void(u, id) { if (!ID.test(id || '') || this.leaf('b', u, id) === null) return false; this.put([[['b', u, id], null]]); this.Q.delete(id); return true; }
  pay(u, k, amt, why) {
    if (!UID.test(u) || !Number.isInteger(amt) || amt < 1 || amt > MAXB) throw new Error('ใบรับเงินใช้ไม่ได้ ' + amt); const id = this.nid('v'), r = { k, a: amt, w: String(why || '').slice(0, 80), t: this.now() };
    this.put([[['v', u, id], JSON.stringify(r)]]); this.Q.set(id, u); this.cnt.pay++; this.push(u, '$', { v: [[id, r.a, r.k, r.w]] }); return id;
  }
  used(u, id, tag) { this.put([[['b', u, id], null], [['v', u, id], null], [['u', u, id], this.now() + '|' + tag]]); this.Q.delete(id); }
  /* สมุดเงินเจอรายการของใบ (money.js) คืนเหตุผิด ว่าง = ถูก   r เหตุที่สมุดเงินตัดสินมาก่อน  ep รอบเปิดเกม n เลขรายการ
     จ่าย: เงินถูกหักจากเซฟแล้วจริง จึงต้องได้ของหรือได้เงินคืน ไม่มีทางหายเงียบๆ */
  see(u, w, d, r, ep, n) {
    const p = w.split(','), out = p[0] === 'mvo', id = p[1] || '', amt = Number(p[2]), tag = ep + ':' + n; if (!UID.test(u) || !Number.isInteger(amt) || amt < 1 || d[6] !== (out ? -amt : amt)) return r || 'par';
    const q = ID.test(id) ? this.leaf('u', u, id) : null; if (typeof q === 'string' && q.slice(q.indexOf('|') + 1) === tag) { this.cnt.same++; return r; }
    if (!out) { const v = ID.test(id) && id[0] === 'v' ? J(this.leaf('v', u, id)) : null; if (q !== null || !v || v.a !== amt) { this.cnt.deny++; return 'src'; } this.used(u, id, tag); this.cnt.got++; return r === 'gap' ? '' : r; }
    const b = ID.test(id) && id[0] === 'b' && q === null ? J(this.leaf('b', u, id)) : null, m = b && this.M.get(b.k); let ok = false, why = 'คืนเงินที่จ่ายไม่สำเร็จ';
    if (b && m && b.a === amt && this.now() < b.x + this.o.late) { this.used(u, id, tag); try { const v = m.paid(u, b.d, amt, id); ok = v === true; if (typeof v === 'string' && v) why = v; } catch (e) { this.oops(e); } } else if (!/^[a-z0-9]{1,24}$/.test(id)) return r || 'par'; else this.used(u, id, tag);
    if (ok) { this.cnt.paid++; this.push(u, '$', { paid: id, of: b.k }); } else { this.cnt.back++; this.pay(u, b ? b.k : 'rf', amt, why); } return r === 'gap' ? '' : r;
  }
  // ใบค้างที่สมุดเงินลงแล้วแต่ที่เก็บไม่ทันจำ (เซิร์ฟเวอร์ล้มกลางทาง) กับใบแจ้งจ่ายที่หมดอายุ
  heal() {
    const M = this.srv.S.money, t = this.now(); let n = 0; if (!this.ready()) return 0; if (!this.qH || this.qD !== M.db) { this.qD = M.db; this.qH = M.db.prepare('SELECT ep,n FROM led WHERE uid=? AND w=? LIMIT 1'); }
    for (const [id, u] of [...this.Q]) { if (n >= 20) break; const k = id[0], r = J(this.leaf(k, u, id)); if (!r) { this.Q.delete(id); continue; } if (t - r.t < this.o.healAt || t - (this.hT.get(id) || 0) < 300000) continue; n++; this.hT.set(id, t);
      const w = (k === 'b' ? 'mvo,' : 'mvi,') + id + ',' + r.a, x = this.qH.get(u, w); if (x) { this.cnt.heal++; this.see(u, w, [0, 0, 0, 0, 0, 0, k === 'b' ? -r.a : r.a], '', x.ep, x.n); this.hT.delete(id); } else if (k === 'b' && t > r.x + this.o.late) { this.void(u, id); this.hT.delete(id); } }
    return n;
  }
  sweep() { const t = this.now(), all = this.srv.store.get([ROOT, 'u']), L = []; if (all && typeof all === 'object') for (const u of Object.keys(all)) for (const id of Object.keys(all[u] || {})) if (!(t - parseInt(all[u][id], 10) < this.o.keep)) { L.push([['u', u, id], null]); if (L.length >= 500) break; } if (L.length) this.put(L); if (this.hT.size > 5000) this.hT.clear(); return L.length; }
  // ---------- สายของผู้เล่น ----------
  conns(u) { const L = []; for (const c of this.srv.S.conns) if (c.cap && c.auth && c.auth.uid === u && !c.cut && !c.bot) L.push(c); return L; }
  push(u, k, m, not) { const s = JSON.stringify(Object.assign({ x: 'cap', k }, m)); let n = 0; for (const c of this.conns(u)) if (c !== not) { c.push(s, true); n++; } return n; }
  all(k, m) { const s = JSON.stringify(Object.assign({ x: 'cap', k }, m)); for (const c of this.srv.S.conns) if (c.cap && !c.cut && !c.bot) c.push(s, true); }
  name(u) { for (const p of [['online', u, 'n'], ['pcard', u, 'n']]) { const v = this.srv.store.leaf(p); if (typeof v === 'string' && v.trim()) return v.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20) || 'ผู้เล่น'; } return 'ผู้เล่น'; }
  list(u) { const b = this.rows('b', u), v = this.rows('v', u), t = this.now(); return { ok: 1, on: this.ready() ? 1 : 0, b: Object.keys(b).filter(id => b[id].x > t).map(id => [id, b[id].a, b[id].k]), v: Object.keys(v).slice(0, this.o.open).map(id => [id, v[id].a, v[id].k, v[id].w]) }; }
  op(c, m) {
    const u = c.auth && c.auth.uid; if (!u || !UID.test(u)) throw new BadReq('permission_denied', 'ยังไม่ได้เข้าสู่ระบบ'); c.cap = 1; if (!this.take(u)) return { w: 'slow' }; this.cnt.op++; if (m.k === '$') return m.a === 'list' ? this.list(u) : { w: 'bad' };
    const q = typeof m.k === 'string' ? this.M.get(m.k) : null; if (!q) return { w: 'old' }; if (this.srv.store.leaf(['ban', u]) !== null) return { w: 'ban' }; try { const r = q.op(c, m, u); return r && typeof r === 'object' ? r : { w: 'err' }; } catch (e) { this.oops(e); return { w: 'err' }; }
  }
  tick() { this.at = Date.now(); this.heal(); for (const [k, m] of this.M) if (typeof m.tick === 'function') try { m.tick(this.now()); } catch (e) { this.oops(e); } if (this.at - (this.swT || 0) > 3600000) { this.swT = this.at; this.sweep(); } }
  arm() { clearInterval(this.iv); this.at = Date.now(); this.iv = setInterval(() => { try { this.tick(); } catch (e) { this.oops(e); } }, this.o.every); this.iv.unref(); } stop() { clearInterval(this.iv); this.iv = null; }
  // หน้าสถานะเปิดได้ทุกคน มีแต่จำนวน
  status() { const o = Object.assign({ on: this.iv ? 1 : 0, rdy: this.ready() ? 1 : 0, open: this.Q.size, err: this.err }, this.cnt); for (const [k, m] of this.M) if (typeof m.status === 'function') try { o[k] = m.status(); } catch (e) { } return o; }
  guards(G) {
    G.reg({ id: 'cap_tick', sys: 'เมืองหลวง', n: 'ตัวเดินของใบเงินเมืองหลวงยังทำงาน', chk: () => (Date.now() - this.at > this.o.every * 5 + 5000 ? 'ตัวเดินของใบเงินหยุด' : ''), fix: () => this.arm() });
    let e0 = this.err; G.reg({ id: 'cap_mem', sys: 'เมืองหลวง', n: 'ใบเงินที่ค้างตรงกับที่เก็บ และไม่ผิดพลาดซ้ำ', chk: () => { for (const [id, u] of this.Q) if (this.leaf(id[0], u, id) === null) return 'ใบเงินในหน่วยความจำไม่ตรงกับที่เก็บ'; return this.err - e0 > 20 ? 'ผิดพลาด ' + (this.err - e0) + ' ครั้ง ' + this.lastE : ''; }, fix: () => { e0 = this.err; this.Q.clear(); this.load(); } });
    for (const m of this.M.values()) if (typeof m.guards === 'function') m.guards(G);
  }
}
function start(srv, o) { const C = new Cap(srv, o); srv.S.cap = C; C.arm(); return C; }
module.exports = { Cap, start, ID, UID, DAY };
