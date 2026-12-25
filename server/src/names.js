'use strict';
// ผู้ตัดสินชื่อ (รอบ 316 ผู้บงการสั่ง 25 ธ.ค. 2569 11:59 ให้เซิร์ฟเวอร์ตัดสินทุกอย่าง) ชื่อที่ติดไปกับแชท จดหมาย ตำแหน่ง ป้ายผู้เล่น และการตี ต้องเป็นชื่อของบัญชีที่ส่งจริง
// ทะเบียนชื่ออยู่ที่ nmreg/รหัสบัญชี = { n ชื่อในเซฟ, k เลขต่อท้ายเมื่อชื่อซ้ำ, t เวลาที่ได้ชื่อนี้ } กฎฐานข้อมูลไม่เปิดช่องนี้ให้เครื่องไหนอ่านหรือเขียน เซิร์ฟเวอร์เขียนเอง
//   บัญชีที่มีอยู่ก่อนวันเริ่ม ใช้ชื่อเดิมทุกคนแม้ซ้ำกัน   บัญชีใหม่หรือคนเปลี่ยนชื่อ ถ้าซ้ำหรือฟังเหมือนชื่อของคนอื่น ได้เลขต่อท้าย เช่น สมชาย 2 เล่นต่อได้ตามปกติ
//   เปลี่ยนชื่อ: เซฟของบัญชีนั้นเปลี่ยนชื่อเมื่อไร ทะเบียนเปลี่ยนตาม ก่อนเซฟขึ้นยังเป็นชื่อเดิม
// โหมด 1 คิดคู่ไปเงียบๆ นับอย่างเดียว   โหมด 2 ตัดสินจริง ชื่อที่ไม่ตรงถูกเปลี่ยนเป็นชื่อในทะเบียนก่อนส่งถึงคนอื่น   โหมด 0 ปิด
//   ไม่ตั้งอะไร = เริ่มที่โหมด 1 แล้วขึ้นโหมด 2 เองเมื่อครบ 24 ชั่วโมงและตรวจครบ 2,000 ครั้งโดยไม่มีคนเล่นปกติถูกนับว่าผิดเลย (stage.js) ใช้ชื่อของคนอื่น = ผิดแน่ ชื่อไม่ตรงเซฟเฉยๆ = ไม่แน่ จนครบ 7 วัน สั่งเองได้ด้วย TH_NAMES หรือช่อง names ใน judge.json
// พังเองเมื่อไร ปล่อยชื่อผ่านตามเดิม ไม่ทำให้การเขียนล้ม   หน้าสถานะมีแต่จำนวน ไม่มีชื่อหรือรหัสบัญชี
const { Stage } = require('./stage'), REG = 'nmreg', LATE = 180000, SAVE = 3000, MAX = 24, WEEK = 7 * 86400000;
// ชื่อที่ฟังเหมือนกันถือว่าซ้ำ: ตัวพิมพ์ใหญ่เล็ก ช่องว่าง เครื่องหมาย ตัวอักษรที่มองไม่เห็น เลขไทย สระแอที่พิมพ์เป็นสระเอสองตัว และลำดับวรรณยุกต์
const norm = n => { const s = String(n === null || n === undefined ? '' : n).normalize('NFKC').toLowerCase().replace(/[\u00ad\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, '').replace(/เเ/g, 'แ').replace(/[๐-๙]/g, d => String(d.charCodeAt(0) - 0xe50)).replace(/[ัิ-ฺ็-๎]{2,}/g, m => [...m].sort().join('')); return s.replace(/[\s\p{P}\p{S}]+/gu, '') || s.trim(); };
const NONE = new Set(['ผู้ฝึกตน', 'ชาวเมือง', 'ไม่มีชื่อ', 'ผู้เล่น', 'คน', ''].map(norm)), RES = /^(ผู้พัฒนา|ผู้ดูแล|ผู้ตรวจระบบ|แอดมิน|เซิร์ฟเวอร์|ระบบ|admin|gm$|system|server|developer)/, RESN = [...'ผู้พัฒนา ผู้ดูแล ผู้ตรวจระบบ'.split(' ')].map(norm);
const reserved = nn => RES.test(nn) || RESN.some(w => nn.startsWith(w));
const okName = n => typeof n === 'string' && n.trim().length >= 2 && !NONE.has(norm(n));
// ช่องที่มีชื่อผู้ส่งอยู่ในค่า และรหัสบัญชีเจ้าของอยู่ในทางเดิน: ลำดับของรหัส ความลึกของค่าทั้งก้อน
const AT = { worldchat: [1, 2], mapchat: [2, 3], online: [1, 2], pcard: [1, 2], presence: [2, 3], pm: [2, 3], pvp: [2, 4] };
// แถวที่ช่อง n เป็นป้ายบอกชนิด ไม่ใช่ชื่อผู้ส่ง: ผลค้นหาเพลงที่ใช้ร่วมกัน (radioSystem.js เขียน n ว่า เพลง) มีคนชื่อ เพลง เมื่อไร คนที่ค้นเพลงจะถูกนับว่าใช้ชื่อคนอื่น (B316-13)
const LABEL = /^ys1_/;
class Names {
  constructor(srv, o) { this.srv = srv; this.o = Object.assign({ now: Date.now, log: () => { }, owner: '', want: null, file: '', every: 60000, need: 2000, day: 86400000, out: () => { } }, o || {}); this.err = 0; this.lastE = ''; this.off = 0; this.cnt = { chk: 0, mis: 0, ren: 0, dup: 0, clash: 0, late: 0, put: 0 }; this.load(); }
  oops(e) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); this.o.log('ผู้ตัดสินชื่อผิดพลาด', this.lastE); }
  adm(ops) { this.srv.engine.write(null, ops, { admin: true }); }
  // ทะเบียนทั้งหมดอยู่ในหน่วยความจำ (R ตามบัญชี N ตามชื่อ)
  load() {
    this.R = new Map(); this.N = new Map(); this.bad = new Map(); this.sv = new Map(); this.q = []; const st = this.srv.store, G = st.get([REG]) || {}, O = this.o;
    this.S = new Stage({ now: O.now, log: O.log, nm: 'ผู้ตัดสินชื่อ', key: 'names', file: O.file, want: O.want, day: O.day, need: O.need, get: () => (G._ && typeof G._ === 'object' ? G._ : null), put: v => this.adm([{ p: [REG, '_'], v }]) });
    for (const u of Object.keys(G)) if (u[0] !== '_') this.back(u, G[u]); // แถวที่ขึ้นต้นด้วยขีดล่างคือที่จำของตัวขึ้นขั้น ไม่ใช่บัญชี
    this.raw = !this.S.t0;
  }
  // เปิดครั้งแรกของเครื่อง: ทุกบัญชีที่มีอยู่แล้วได้ชื่อเดิม ป้ายผู้เล่นอ่านได้ทันที ที่เหลืออ่านจากเซฟทีละน้อยไม่ให้เกมสะดุด
  // ทำเมื่อมีคนใช้งานจริงหรือครบ 1 นาที ไม่ทำตอนเปิดโปรแกรม เพราะเครื่องมือย้ายเซิร์ฟเวอร์เปิดโปรแกรมมาลองแล้วเทียบว่าไฟล์ฐานข้อมูลไม่เปลี่ยนแม้ไบต์เดียว (B316-08)
  boot() {
    this.raw = false; const st = this.srv.store, P = st.get(['pcard']) || {}, W = []; for (const u of Object.keys(P)) if (!this.R.has(u) && P[u] && okName(P[u].n)) W.push({ p: [REG, u], v: this.row(this.keep(u, P[u].n, 0)) }); if (W.length) this.adm(W); this.q = st.keys(['saves']).filter(u => !this.R.has(u)); if (!this.q.length) this.S.first(); else if (this.iv) this.drip();
  }
  back(u, v) { if (!v || typeof v.n !== 'string' || !v.n.trim() || !(v.k > 1 || okName(v.n))) return false; const r = this.keep(u, v.n, v.k > 1 ? v.k : 0); if (v.s === 1) r.s = 1; return true; }
  row(r) { const v = { n: r.n, t: this.o.now() }; if (r.k) v.k = r.k; if (r.s) v.s = 1; return v; }
  keep(u, n, k) { const o = this.R.get(u); if (o) for (const x of [o.nn, o.dn]) { const s = this.N.get(x); if (s) { s.delete(u); if (!s.size) this.N.delete(x); } } n = String(n).trim().slice(0, MAX); const d = k ? n.slice(0, MAX - 1 - String(k).length) + ' ' + k : n, r = { n, k, d, nn: norm(n), dn: norm(d), m0: 0 }; this.R.set(u, r); for (const x of [r.nn, r.dn]) { let s = this.N.get(x); if (!s) this.N.set(x, s = new Set()); s.add(u); } return r; }
  taken(nn, u) { const s = this.N.get(nn); return !!s && s.size > 0 && (s.size > 1 || !s.has(u)); }
  // บอกเจ้าตัวหนึ่งครั้งว่าคนอื่นได้ยินชื่อเป็นอะไร เฉพาะตอนตัดสินจริงแล้ว
  tell(u, r) { r.s = 1; this.adm([{ p: [REG, u], v: this.row(r) }, { p: ['pm', u, 'server316'], v: { n: 'เซิร์ฟเวอร์', m: ('ชื่อ ' + r.n + ' มีคนใช้อยู่ก่อนแล้ว คนอื่นจะได้ยินชื่อเป็น ' + r.d + ' เปลี่ยนได้ด้วยยันต์เปลี่ยนชื่อที่ร้านของชำ').slice(0, 130), t: this.o.now() } }]); }
  // ให้ชื่อ: old = บัญชีเดิม ใช้ชื่อเดิมแม้ซ้ำ   นอกนั้นซ้ำหรือเป็นคำสงวน ได้เลขต่อท้าย
  put(u, n, old) { let k = 0; n = String(n).trim().slice(0, MAX); if (!old && u !== this.o.owner && !this.staff(u)) { if (reserved(norm(n))) n = 'ผู้ฝึกตน'; if (NONE.has(norm(n)) || this.taken(norm(n), u)) { k = 2; while (this.taken(norm(n + k), u)) k++; this.cnt.dup++; } } const r = this.keep(u, n, k); this.adm([{ p: [REG, u], v: this.row(r) }]); return r; }
  staff(u) { return this.srv.store.leaf(['admins', u]) !== null; }
  saveName(u, now) { let a = this.sv.get(u); if (a && now - a.t < SAVE) return a.n; let n = ''; const v = this.srv.store.leaf(['saves', u, 'sv']); if (a && a.v === v && v !== null) n = a.n; else { const js = this.srv.store.leaf(['saves', u, 'js']); if (typeof js === 'string') try { const p = JSON.parse(js).pname; if (okName(p)) n = p.trim(); } catch (e) { } } this.sv.set(u, { t: now, n, v }); return n; }
  same(r, v, nn) { return nn === r.nn || nn === r.dn || norm(r.n.slice(0, 20)) === nn || norm(r.d.slice(0, 20)) === nn; }
  flag(u, why, v) { this.cnt[why]++; this.S.bad(u, why === 'clash' || (this.S.t0 > 0 && this.o.now() - this.S.t0 > WEEK)); let a = this.bad.get(u); if (!a) { this.bad.set(u, a = { n: 0 }); if (this.bad.size > 500) this.bad.delete(this.bad.keys().next().value); } a.n++; a.why = why; a.v = String(v).slice(0, 24); a.d = this.R.get(u).d; a.t = this.o.now(); }
  // ชื่อที่ควรติดไปกับข้อความของบัญชี u ซึ่งเครื่องส่งมาว่า v
  judge(u, v) {
    const now = this.o.now(), nn = norm(v); this.cnt.chk++; this.S.hit(u); let r = this.R.get(u); if (!r) { const s = this.saveName(u, now); if (!s && (NONE.has(nn) || this.q.length)) return v; r = this.put(u, s || v, this.q.length > 0); }
    if (r.k && !r.s && this.S.mode === 2 && !this.off) this.tell(u, r); if (this.same(r, v, nn)) { r.m0 = 0; return r.d; } if (NONE.has(nn)) return r.d; // เกมส่งชื่อกลางเมื่อยังไม่รู้ชื่อตัวเอง
    const s = this.saveName(u, now); if (s && !this.same(r, s, norm(s))) { r = this.put(u, s, 0); this.cnt.ren++; if (this.same(r, v, nn)) return r.d; }
    if (!r.m0) r.m0 = now; this.cnt.mis++; if (this.taken(nn, u) || reserved(nn)) this.flag(u, 'clash', v); else if (now - r.m0 > LATE) this.flag(u, 'late', v); return r.d;
  }
  // เรียกหลังกฎฐานข้อมูลรับแล้ว ก่อนเขียนจริง โหมด 2 เท่านั้นที่เปลี่ยนค่า
  pre(ops, auth) {
    const mode = this.off ? 0 : this.S.mode; if (!mode || !auth) return ops; try {
      if (this.raw) this.boot(); for (const op of ops) {
        const A = AT[op.p[0]]; if (!A || op.v === null || op.v === undefined || (op.p[0] === 'mapchat' && LABEL.test(String(op.p[1])))) continue; const L = op.p.length, whole = L === A[1]; if (!whole && !(L === A[1] + 1 && op.p[L - 1] === 'n')) continue; const raw = whole ? op.v.n : op.v; if (typeof raw !== 'string') continue;
        const u = op.p[0] === 'pm' ? String(op.p[A[0]]).replace(/_[0-4][0-9]$/, '') : op.p[A[0]]; if (u !== auth.uid) continue; const d = this.judge(u, raw); if (mode !== 2 || d === raw || d.slice(0, 20).trim() === raw) continue;
        this.cnt.put++; if (whole) op.v = Object.assign({}, op.v, { n: d }); else op.v = d;
      }
    } catch (e) { this.oops(e); } return ops;
  }
  // ถามก่อนใช้ยันต์เปลี่ยนชื่อ: ชื่อนี้ใช้ได้โดยไม่ต้องมีเลขต่อท้ายไหม (u = คนถาม ชื่อที่เป็นของตัวเองอยู่แล้วถือว่าว่าง)
  free(n, u) { if (this.raw) this.boot(); const nn = norm(n); return !!nn && !NONE.has(nn) && !reserved(nn) && !this.taken(nn, u); }
  tick() { this.at = this.o.now(); if (this.raw) this.boot(); if (this.q.length) return; this.S.tick(); for (const [u, a] of this.sv) if (this.at - a.t > 600000) this.sv.delete(u); if (this.bad.size) this.o.out([...this.bad].slice(-60)); }
  fill() { const now = this.o.now(); for (let i = 0; i < 5 && this.q.length; i++) { const u = this.q.shift(); if (this.R.has(u)) continue; const n = this.saveName(u, now); this.sv.delete(u); if (n) this.put(u, n, 1); } if (!this.q.length && !this.S.t0) this.S.first(); }
  arm() { clearInterval(this.iv); clearInterval(this.fv); this.at = this.o.now(); this.iv = setInterval(() => { try { this.tick(); } catch (e) { this.oops(e); } }, this.o.every); this.iv.unref(); if (this.q.length) this.drip(); }
  drip() { clearInterval(this.fv); this.fv = setInterval(() => { try { this.fill(); if (!this.q.length) clearInterval(this.fv); } catch (e) { this.oops(e); } }, 250); this.fv.unref(); }
  status() { return Object.assign({ on: this.off ? 0 : this.S.mode, n: this.R.size, wait: this.q.length, bad: this.bad.size, clean: this.S.hours(), day: this.S.days(), back: this.S.back, err: this.err }, this.cnt); }
  guards(G) {
    G.reg({ id: 'name_on', sys: 'ผู้ตัดสินชื่อ', n: 'ตัวเดินนาทีละครั้งยังเดินอยู่', chk: () => (this.o.now() - this.at > 5 * this.o.every + 5000 ? 'ตัวเดินหยุด' : ''), fix: () => { this.arm(); this.tick(); } });
    const st = this.srv.store, n9 = () => st.keys([REG]).filter(u => u[0] !== '_').length;
    G.reg({ id: 'name_reg', sys: 'ผู้ตัดสินชื่อ', n: 'ทะเบียนชื่อในหน่วยความจำครบเท่าในฐานข้อมูล', chk: () => (n9() !== this.R.size ? 'ทะเบียนไม่ครบ' : ''), fix: () => { const G0 = st.get([REG]) || {}, W = []; for (const [u, r] of this.R) if (!G0[u]) W.push({ p: [REG, u], v: this.row(r) }); for (const u of Object.keys(G0)) if (u[0] !== '_' && !this.R.has(u) && !this.back(u, G0[u])) W.push({ p: [REG, u], v: null }); if (W.length) this.adm(W); } });
    let e0 = this.err; G.reg({ id: 'name_err', sys: 'ผู้ตัดสินชื่อ', n: 'ไม่ผิดพลาดซ้ำ', chk: () => (this.err - e0 > 20 ? 'ผิดพลาด ' + (this.err - e0) + ' ครั้ง ' + this.lastE : ''), fix: () => { e0 = this.err; this.load(); this.arm(); }, off: () => { this.off = 1; }, on: () => { e0 = this.err; this.off = 0; this.load(); this.arm(); } });
  }
  stop() { clearInterval(this.iv); clearInterval(this.fv); }
}
function start(srv, o) { const E = srv.engine, p0 = E.pre, N = new Names(srv, Object.assign({ now: srv.o.now }, o || {})); E.pre = (ops, auth) => { if (p0) ops = p0(ops, auth); return ops.length ? N.pre(ops, auth) : ops; }; N.arm(); srv.S.names = N; return N; }
module.exports = { Names, start, norm, reserved };
