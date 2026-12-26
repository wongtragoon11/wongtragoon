'use strict';
// ผู้ลงมือแก้ค่าพลังและยอดในเซฟ (รอบ 339 กฎสูงสุดข้อหก ผู้บงการสั่ง 26 ธ.ค. 2569 11:36 ให้ตัวที่จดอย่างเดียวตัดสินด้วย)
// สมุดค่าพลัง (power-book.js) กับตัวเทียบยอดจริงในเซฟ (truth.js) รู้แล้วว่าอะไรผิด แต่เดิมจดอย่างเดียว ตัวนี้ลงมือด้วยทางที่เกมทุกรุ่นมีอยู่แล้ว คือช่อง svfix (คำสั่งกู้เซฟ) เกมจึงไม่ต้องแก้:
//   pfix ค่าพลังที่ไม่ได้จ่ายหรือเกินเพดาน = ส่งเซฟล่าสุดของเขาคืนไปโดยลดเฉพาะค่านั้นลงเท่าที่พิสูจน์ได้ เกมเขียนเซฟนั้นแล้วโหลดใหม่เอง
//   sfix ยอดในเซฟไม่ตรงกับสมุดในเซฟ (val nol form) = ส่งเซฟล่าสุดคืนไปตามเดิม เกมโหลดใหม่แล้วเปิดสมุดใหม่จากยอดจริง ส่วนที่เกินสมุดเงิน ของ และขั้นพลังหักเองด้วยเหตุ open:up ที่เปิดตัดสินอยู่แล้ว
// คำสั่งของตัวนี้ขึ้นต้นด้วย PRE สมุดทุกเล่มไม่ถือว่าเซฟนั้นถูกรับรอง (money.js onWrite) ต่างจากที่ผู้ดูแลกู้ให้ จึงเอาทางนี้มาล้างความผิดไม่ได้ และของที่ใช้หรือให้คนอื่นไประหว่างนั้น สมุดหักเองเหมือนเปิดเกมใหม่ตามปกติ
// ไม่ทำตาม: สั่งครบ ORD ครั้ง ผ่านไป WAIT และมีเซฟใหม่ที่ยังผิดอยู่ SAVES ก้อน = ไม่รับเซฟจนกว่าเซฟจะถูก ดูที่ตัวเซฟเอง ไม่ดูว่าอ้างว่าทำแล้ว ถูกเมื่อไรรับต่อทันที ไม่แบน ไม่ลบอะไร
// ขึ้นขั้นตัดสินจริงเองเมื่อหลักฐานครบ (stage.js) สั่งเองด้วย TH_MEND หรือช่อง pfix กับ sfix ใน judge.json (0 ปิด 1 เงียบ 2 ตัดสินจริง)
// แก้เกิน CAP บัญชีในหนึ่งชั่วโมง = กติกาไม่ตรงกับเกมแล้ว ไม่ใช่คนโกงพร้อมกัน: ถอยไปคิดคู่ และคืนค่าที่เพิ่งลดให้ทุกคนที่แก้ไปในชั่วโมงนั้น
// ผู้ดูแลไม่ถูกตรวจ   โชคเกินจริง (luk) เป็นเรื่องความน่าจะเป็น จดอย่างเดียว   พังเองเมื่อไร เซฟผ่านตามเดิม   หน้าสถานะมีแต่จำนวน
const { BadReq } = require('./core'), { Stage } = require('./stage');
const PRE = 'pb-', MIN = 60000, HR = 60 * MIN, DAY = 24 * HR, OBJ = v => !!v && typeof v === 'object' && !Array.isArray(v), BOOKS = ['money', 'items', 'realm'], WRONG = new Set(['val', 'nol', 'form']);
const DEF = { every: 10000, again: 4 * MIN /* ส่งซ้ำห่างกันเท่านี้ */, live: 2 * MIN /* คำสั่งที่เกมไม่มารับถูกเก็บกลับ เซฟในนั้นจะได้ไม่เก่า */, ord: 3, saves: 10, wait: 15 * MIN, cap: 3, day: DAY, need: 1000, stall: 7 * DAY };
// เขียนค่าพลังหนึ่งค่าลงในเซฟที่แกะแล้ว ชื่อค่าอยู่ที่หัวไฟล์ server/rules/power-book-rules.js (read)  v 0 = ไม่มี
const setP = (o, k, v) => {
  const p = k.split('.'), t = p[0], a = p[1], at = (f, id) => { if (!OBJ(o[f])) { if (!v) return; o[f] = {}; } if (v) o[f][id] = v; else delete o[f][id]; };
  if (t === 'e') at('enh', a); else if (t === 'i') at('ins', a); else if (t === 'y') at('skm84', a); else if (t === 'g') at('pg', a); else if (t === 'z') { if (OBJ(o.tp77) && OBJ(o.tp77[a])) { o.tp77[a].l = v; o.tp77[a].p = 0; } else if (v) (OBJ(o.tp77) ? o.tp77 : (o.tp77 = {}))[a] = { l: v, p: 0 }; }
  else if (t === 'l') o.pal = v; else if (t === 'm') o.permAtk = v / 10; else if (t === 's') { if (OBJ(o.ps)) { if (v) o.ps.lv = v; else o.ps = null; } }
  else if (t === 'w') { if (OBJ(o.swu)) for (const g of [o.swu, o.swu.mx]) if (OBJ(g)) { if (!OBJ(g[a])) g[a] = {}; g[a][p[2]] = v; } } // mx คือค่าสูงสุดที่เกมจำไว้คืนเอง ต้องลดคู่กัน
  else if (t === 'p') { for (const L of [o.pets, o.pen]) if (Array.isArray(L)) for (const q of L) if (OBJ(q) && q.id === a) q.st = v; }
  else if (t === 'k') { const L = Array.isArray(o.known) ? o.known.filter(x => x !== a) : []; if (v) L.push(a); o.known = L; }
};
class Mend {
  // o: { want?, file?, now?, log?, skip?, และค่าใน DEF }
  constructor(srv, o) { this.srv = srv; this.o = Object.assign({ want: null, file: '', now: Date.now, log: () => { }, skip: () => false }, DEF, o || {}); this.cnt = { sent: 0, ok: 0, stop: 0, back: 0 }; this.err = 0; this.lastE = ''; this.off = 0; this.at = this.o.now(); this.W = new Map(); this.H = []; this.load(); }
  load() {
    const st = this.srv.store, mk = (key, nm, need) => { const p = ['nmreg', '_' + key]; return new Stage({ key, nm, file: this.o.file, want: this.o.want, now: this.o.now, log: this.o.log, day: this.o.day, need, get: () => st.get(p), put: v => { try { st.apply([{ p, v }]); } catch (e) { this.oops(e); } } }); };
    this.S = { p: mk('pfix', 'ผู้แก้ค่าพลัง', this.o.need), s: mk('sfix', 'ผู้แก้ยอดในเซฟ', this.o.need) };
  }
  oops(e) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); this.o.log('ผู้ลงมือแก้เซฟผิดพลาด', this.lastE); }
  // หลักฐานที่มีอยู่ก่อนตัวนี้: สมุดทั้งสองจดเงียบๆ มาก่อนแล้ว นับเวลาต่อจากเรื่องผิดล่าสุดที่จดไว้ในตารางที่แก้ไม่ได้ (from เวลาที่สมุดเริ่มจด) ส่วนจำนวนครั้งนับใหม่จากเครื่องจริง
  since(k, from) { let t = from; try { const one = (db, q) => { const r = db.prepare(q).get(); if (r && r.t > t) t = r.t; }, S = this.srv.S; if (k === 'p') S.pbook.q(S.realm), one(S.realm.db, "SELECT MAX(t) AS t FROM powled WHERE r IN ('pay','cap')"); else for (const b of BOOKS) one(S[b].db, "SELECT MAX(t) AS t FROM led WHERE w IN ('save.val','save.nol','save.form')"); } catch (e) { return this.o.now(); } return Math.min(t, this.o.now()); }
  mode(k) { return this.off ? 0 : this.S[k].mode; }
  // truth.js เรียกหลังตรวจเซฟหนึ่งก้อน  out ผลของสมุดสามเล่ม  R ผลของสมุดค่าพลัง [[ค่า, พิสูจน์ได้ถึง, ในเซฟ, เหตุ], ...] หรือ null เมื่อรอบนี้ไม่ได้ตรวจ
  see(u, js, out, R) {
    if (this.off || this.o.skip(u)) return; try {
      const now = this.o.now(), books = BOOKS.map(b => this.srv.S[b]); if (books.some(M => !M || !M.on || M.isGm(u))) return; const wrong = BOOKS.some(b => WRONG.has(out[b])), P = this.S.p, V = this.S.s;
      if (P.mode) { if (R && R.length) P.bad(u, true); else if (R) P.hit(u); } // ฟ้องได้เมื่อสมุดทั้งสามลงถึงเซฟก้อนนั้นแล้วเท่านั้น คนเล่นปกติจึงทำแบบนี้ไม่ได้
      if (V.mode) { if (wrong) V.bad(u, V.on || now - V.t0 >= this.o.stall); else V.hit(u); }
      const lim = {}; if (P.mode === 2 && R) for (const a of R) lim[a[0]] = a[1]; const p = Object.keys(lim).length, s = V.mode === 2 && wrong; if (p || s) this.order(u, js, p ? lim : null, !!s);
    } catch (e) { this.oops(e); }
  }
  live(u) { try { for (const c of this.srv.S.conns) if (c.auth && c.auth.uid === u && c.ws.readyState === 1) return true; } catch (e) { } return false; }
  people() { const L = new Set(); try { for (const c of this.srv.S.conns) if (c.auth && c.auth.uid) L.add(c.auth.uid); } catch (e) { } return L.size; }
  send(u, o, tag) { this.srv.engine.write(null, [{ p: ['svfix', u], v: { id: PRE + tag + this.o.now().toString(36) + Math.random().toString(36).slice(2, 7), mode: 'all', js: JSON.stringify(o), src: 'server', t: this.o.now() } }], { admin: true }); }
  mine(u) { const v = this.srv.store.get(['svfix', u]); return !v ? 0 : String(v.id || '').startsWith(PRE) ? 1 : 2; } // 2 = ผู้ดูแลส่งไว้เอง ห้ามทับ
  // สั่งแก้หนึ่งครั้ง: เฉพาะคนที่ต่ออยู่ เซฟที่ส่งคืนคือก้อนล่าสุดบนเซิร์ฟเวอร์ตอนนี้
  order(u, js, lim, sv) {
    const now = this.o.now(); let w = this.W.get(u); if (!w) this.W.set(u, w = { t: now, n: 0, c: 0, at: 0, lim: null, sv: false }); if (lim) w.lim = Object.assign({}, w.lim, lim); if (sv) w.sv = true; if (now - w.at < this.o.again || !this.live(u) || this.mine(u) === 2) return;
    this.H = this.H.filter(x => now - x.t < HR); if (new Set(this.H.map(x => x.u)).add(u).size > this.o.cap) return this.giveUp(now);
    const o = JSON.parse(js), cur = this.srv.S.pbook && w.lim ? this.srv.S.pbook.R.read(o) : {}, was = {}; for (const k of Object.keys(w.lim || {})) if ((cur[k] || 0) > w.lim[k]) { was[k] = cur[k]; setP(o, k, w.lim[k]); }
    this.send(u, o, ''); w.at = now; w.c++; this.cnt.sent++; this.H.push({ u, t: now, was });
  }
  // แก้หลายคนเกินไป: ถอยกลับไปคิดคู่ เลิกกันเซฟ และคืนค่าที่ลดไปในชั่วโมงนี้
  giveUp(now) {
    this.o.log('ผู้ลงมือแก้เซฟ แก้หลายบัญชีเกินไปในหนึ่งชั่วโมง กติกาไม่ตรงกับเกม ถอยและคืนค่าให้'); for (const k of ['p', 's']) if (this.S[k].on) this.S[k].drop(); this.tripT = now; const L = new Map(); for (const h of this.H) { const a = L.get(h.u) || {}; for (const k of Object.keys(h.was)) a[k] = Math.max(a[k] || 0, h.was[k]); L.set(h.u, a); } this.H = []; this.W.clear();
    for (const [u, was] of L) try { if (this.mine(u) === 1) this.srv.engine.write(null, [{ p: ['svfix', u], v: null }], { admin: true }); if (!Object.keys(was).length || this.mine(u)) continue; const js = this.srv.store.leaf(['saves', u, 'js']), o = JSON.parse(js), cur = this.srv.S.pbook.R.read(o); for (const k of Object.keys(was)) if ((cur[k] || 0) < was[k]) setP(o, k, was[k]); this.srv.S.pbook.fixed(u, o, 'all'); this.send(u, o, 'u'); this.cnt.back++; } catch (e) { this.oops(e); }
  }
  // เซฟก้อนนี้ยังผิดอยู่ไหม ตรงกับที่สั่งไว้หรือยัง
  still(u, w, js) { let o = null; try { o = JSON.parse(js); } catch (e) { } if (!OBJ(o)) return true; if (w.lim) { const c = this.srv.S.pbook.R.read(o); if (Object.keys(w.lim).some(k => (c[k] || 0) > w.lim[k])) return true; } return w.sv && BOOKS.some(b => WRONG.has(this.srv.S[b].match(js, o))); }
  pre(ops, auth) {
    if (!this.W.size || this.off || !auth || !this.W.has(auth.uid)) return ops; const u = auth.uid, w = this.W.get(u); if (w.lim && this.S.p.mode !== 2) w.lim = null; if (w.sv && this.S.s.mode !== 2) w.sv = false; if (!w.lim && !w.sv) { this.W.delete(u); return ops; } // ถอยหรือปิดแล้ว เลิกตามเรื่องเดิมทันที
    try {
      const op = ops.find(x => x.p[0] === 'saves' && x.p[1] === u && x.v !== null && (x.p.length === 2 || (x.p.length === 3 && x.p[2] === 'js'))); if (!op) return ops; const js = op.p.length === 2 ? op.v.js : op.v; if (typeof js !== 'string') return ops;
      if (!this.still(u, w, js)) { this.W.delete(u); if (w.c) this.cnt.ok++; return ops; } w.n++; const now = this.o.now(); if (w.c < this.o.ord) { if (w.c && now - w.at >= this.o.again) this.order(u, js, null, false); return ops; }
      if (w.n < this.o.saves || now - w.t < this.o.wait) return ops;
      const held = [...this.W.values()].filter(x => x.no).length + (w.no ? 0 : 1); if (held >= 3 && held >= .3 * this.people()) { this.giveUp(now); return ops; } // หลายคนพร้อมกันตามสัดส่วน = เกมกับเซิร์ฟเวอร์ไม่ตรงกันเอง
      w.no = 1; this.cnt.stop++; if (now - w.at >= this.o.again) { const old = this.srv.store.leaf(['saves', u, 'js']); if (typeof old === 'string') this.order(u, old, null, false); } if (!this.W.has(u)) return ops;
    } catch (e) { this.oops(e); return ops; }
    throw new BadReq('permission_denied', 'เซฟไม่ตรงกับที่เซิร์ฟเวอร์พิสูจน์ได้');
  }
  tick() {
    const now = this.at = this.o.now(); for (const [k, from] of [['p', this.o.fromP], ['s', this.o.fromS]]) { const S = this.S[k]; if (!S.t0) { S.first(); if (from) { S.since = this.since(k, from); S.save(); } } S.tick(); }
    const F = this.srv.store.get(['svfix']) || {}; for (const u of Object.keys(F)) if (String(F[u] && F[u].id || '').startsWith(PRE) && now - (+F[u].t || 0) >= this.o.live) this.srv.engine.write(null, [{ p: ['svfix', u], v: null }], { admin: true });
    for (const [u, w] of [...this.W]) if (now - Math.max(w.t, w.at) > DAY) this.W.delete(u);
  }
  arm() { clearInterval(this.iv); this.at = this.o.now(); this.iv = setInterval(() => { try { this.tick(); } catch (e) { this.oops(e); } }, this.o.every); this.iv.unref(); }
  stop() { clearInterval(this.iv); }
  // หน้าสถานะเปิดได้ทุกคน มีแต่จำนวน: p กับ s ขั้นของสองเรื่อง  c ตรวจแล้วกี่ครั้งในรอบนี้  sent สั่งแก้กี่ครั้ง  ok เซฟกลับมาถูกแล้ว  stop เซฟที่ไม่รับ  back คืนค่าให้กี่คน  wait กำลังรอดู
  status() { const P = this.S.p, V = this.S.s; return Object.assign({ p: this.mode('p'), s: this.mode('s'), clean: [P.hours(), V.hours()], c: [P.c, V.c], day: Math.max(P.days(), V.days()), drop: P.back + V.back, err: this.err, wait: this.W.size }, this.cnt); }
  warn() { return this.tripT && this.o.now() - this.tripT < DAY ? ['ผู้ลงมือแก้เซฟถอยเอง เพราะต้องแก้หลายบัญชีพร้อมกัน'] : []; }
  test() { const o = { enh: { a: 5 }, swu: { me: { a: 9 }, mx: { me: { a: 9 } } }, known: ['x', 'y'], pets: [{ id: 'q', st: 4 }], tp77: { fire: { l: 7, p: 3 } }, ps: { lv: 5 } }; for (const [k, v] of [['e.a', 2], ['w.me.a', 3], ['k.x', 0], ['p.q', 1], ['z.fire', 2], ['s', 1], ['l', 0]]) setP(o, k, v); return JSON.stringify(o) === '{"enh":{"a":2},"swu":{"me":{"a":3},"mx":{"me":{"a":3}}},"known":["y"],"pets":[{"id":"q","st":1}],"tp77":{"fire":{"l":2,"p":0}},"ps":{"lv":1},"pal":0}' ? '' : 'ลดค่าพลังในเซฟผิด'; }
  guards(G) {
    G.reg({ id: 'mend_on', sys: 'ผู้ลงมือแก้เซฟ', n: 'ตัวเดินยังเดินอยู่ และลดค่าพลังในเซฟถูกช่อง', chk: () => (this.o.now() - this.at > 5 * this.o.every + 5000 ? 'ตัวเดินหยุด' : this.test()), fix: () => { this.arm(); this.tick(); } });
    let e0 = this.err; G.reg({ id: 'mend_mem', sys: 'ผู้ลงมือแก้เซฟ', n: 'ไม่ผิดพลาดซ้ำและที่จำไว้ไม่โตเรื่อยๆ', chk: () => (this.err - e0 > 20 ? 'ผิดพลาด ' + (this.err - e0) + ' ครั้ง ' + this.lastE : !(this.W instanceof Map) || this.W.size > 1000 || this.H.length > 1000 ? 'ที่จำไว้เสียหรือโตเกิน' : ''), fix: () => { e0 = this.err; this.W = new Map(); this.H = []; this.load(); }, off: () => { this.off = 1; }, on: () => { e0 = this.err; this.off = 0; this.load(); } });
  }
}
// เปิดหลังสมุดทุกเล่ม สมุดค่าพลัง และตัวเทียบยอด  ดูเซฟต่อท้ายผู้ตัดสินตัวอื่น
function start(srv, o) { const E = srv.engine, p0 = E.pre, B = new Mend(srv, o); E.pre = (ops, auth) => { if (p0) ops = p0(ops, auth); return ops.length ? B.pre(ops, auth) : ops; }; B.arm(); srv.S.mend = B; return B; }
module.exports = { Mend, start, setP, PRE, DEF };
