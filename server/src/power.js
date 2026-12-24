'use strict';
// สมุดค่าพลัง (รอบ 305 กฎเหล็กข้อ 21 เรื่องที่สี่ และข้อ 27) ระดับหลอม จารึก หลอมกาย จิตสัมผัส ตำหนักเทพ แต้มสงคราม สำนัก สัตว์อสูร วิชา ขั้นฝึกวิชา และชุบร่างธาตุ
// ค่าพลังทุกชั้นต้องจ่ายก่อน รายการจ่ายอยู่ในสมุดทั้งสามเล่มแล้ว (server/rules/power-rules.js) เกมจึงไม่ต้องส่งอะไรเพิ่ม: เทียบเซฟที่ truth.js เปิดอยู่แล้วกับยอดที่พิสูจน์ได้ล่าสุดของคนนั้น
//   ค่าเพิ่ม = ต้องมีรายการจ่ายของทุกชั้นที่เพิ่ม หรือเป็นชั้นที่หายไปจากชิ้นอื่นในช่องสวมใส่เดียวกัน (ย้ายความเข้ม) หรือเป็นของขวัญของผู้พัฒนา หรือผู้ดูแลกู้เซฟให้   ค่าลด = จำไว้ เกมคืนให้เองได้โดยไม่ถูกฟ้อง
//   ชั้นที่หายไปเข้ากองกลางของช่องสวมใส่ ไม่ผูกกับชิ้น จึงไม่มีทางเดาผิดว่าชิ้นไหนเป็นคนให้ ใช้ได้ครั้งเดียว: มีชั้นมากกว่าที่จ่ายไม่ได้
//   หลอมและจารึก: รายการจ่ายหนึ่งครั้งพิสูจน์ได้หนึ่งชั้น และใช้ได้ถึงรอบตรวจถัดไปเท่านั้น (ผลอยู่ในเซฟเดียวกับรายการจ่ายเสมอ) ครั้งที่พลาดจึงเอามาอ้างทีหลังไม่ได้
//     ลองชั้นเดิมของชิ้นเดิมซ้ำ = ครั้งก่อนพลาดแน่นอน  ลองชั้นอื่นต่อ = ครั้งก่อนอาจสำเร็จ (ขึ้นชั้นแล้ว หรือย้ายความเข้มออกแล้วเริ่มใหม่)
//   ยังไม่เจอหลักฐาน = รอดูรอบถัดไปก่อน (สมุดอาจลงไม่ทัน) ยังไม่เจออีกจึงจด   เหตุ: pay ไม่ได้จ่าย  cap เกินที่เกมให้ได้  luk สำเร็จบ่อยเกินโอกาสจริงจนเป็นไปไม่ได้  half สมุดช่วงนั้นไม่ครบ ตัดสินไม่ได้ (นับอย่างเดียว)
// จดลงสมุดขั้นพลัง (ชื่อรายการขึ้นต้น pow.) อย่างเดียว ไม่แก้ค่า ไม่ปฏิเสธอะไร ไม่ส่งอะไรถึงผู้เล่น  ผู้ดูแลไม่ถูกตรวจ
// เห็นใครครั้งแรก: เปิดสมุดด้วยค่าเริ่มเกมพอดี = เริ่มจากศูนย์ ต้องพิสูจน์ทุกชั้น  นอกนั้นเริ่มจากค่าที่มีอยู่ (โผล่มาครั้งแรกหลังเปิดสมุดแล้วสองวัน นับไว้ที่ new อาจเป็นคนเก่าที่เพิ่งกลับมา)
const { held } = require('./money-sum'), HOLD = 60000, NEAR = 1800000, DAY = 86400000, HOLE = new Set(['cut', 'gap', 'open', 'opn-', 'fork', 'sum']), GOOD = new Set(['', 'half', 'gap']), BOOK = [['m', 'money'], ['i', 'items'], ['r', 'realm']], LK = t => t[0] === 'e' || t[0] === 'i';
class Power {
  constructor(srv, o) { this.srv = srv; this.o = Object.assign({ now: Date.now, log: () => { } }, o || {}); this.on = 1; this.n = 0; this.up = 0; this.err = 0; this.who = new Set(); this.fq = new Map(); this.sq = new WeakMap(); this.db = null; this.load(); }
  load() { const M = require('./money').loadRules(), I = require('./items').loadRules(), R = require('./realm').loadRules(), f = require.resolve('../rules/power-rules.js'); delete require.cache[f]; this.T = R.T.PW; this.R = require(f)(M.T, I.X, R.T); }
  // ตารางอยู่ในไฟล์เดียวกับสมุดขั้นพลัง สำรองและกู้ไปพร้อมกัน  m ค่าที่พิสูจน์แล้ว
  //   x: i เลขแถวล่าสุดที่อ่านแล้วของสามเล่ม  h สิทธิ์ที่จ่ายแล้วยังไม่ใช้  u ครั้งล่าสุดของการหลอมหรือจารึกแต่ละชิ้นที่ยังไม่รู้ผล [ชั้น, โอกาส, อายุ]  t ครั้งก่อนหน้าที่อาจสำเร็จ แยกตามชิ้นและชั้น [[โอกาส, อายุ], ...]
  //      f กองกลางของแต่ละช่องสวมใส่ [จำนวนชั้น 1, ชั้น 2, ...]
  //      w ค่าที่รอหลักฐาน  l คะแนนโชคของการหลอมและจารึก  s หินหลอมที่ใช้ [รอบก่อน, รอบนี้]  c เวลาที่สมุดขาดช่วงล่าสุด  g ค่าที่ผู้ดูแลกู้ให้
  q(R) { if (this.db === R.db && this.qs) return this.qs; R.db.exec('CREATE TABLE IF NOT EXISTS pow(uid TEXT PRIMARY KEY, m TEXT NOT NULL, x TEXT NOT NULL, t INTEGER NOT NULL) WITHOUT ROWID'); this.db = R.db; return (this.qs = { get: R.db.prepare('SELECT m,x,t FROM pow WHERE uid=?'), put: R.db.prepare('INSERT OR REPLACE INTO pow(uid,m,x,t) VALUES(?,?,?,?)') }); }
  led(L) { let q = this.sq.get(L.db); if (!q) this.sq.set(L.db, q = { top: L.db.prepare('SELECT MAX(id) AS m FROM led'), one: L.db.prepare('SELECT w,d,r FROM led WHERE uid=? ORDER BY id LIMIT 1'), back: L.db.prepare('SELECT t,w,c,r FROM led WHERE uid=? ORDER BY id DESC'), from: L.db.prepare('SELECT id,t,w,d,c,r FROM led WHERE uid=? AND id>? ORDER BY id') }); return q; }
  blank() { return { i: [0, 0, 0], h: {}, u: {}, t: {}, f: {}, w: {}, l: { e: 0, i: 0 }, s: [0, 0], c: 0 }; }
  good(r) { if (!r) return null; try { const M = JSON.parse(r.m), X = JSON.parse(r.x), O = v => !!v && typeof v === 'object' && !Array.isArray(v); if (O(M) && O(X) && O(X.h) && O(X.u) && O(X.t) && O(X.f) && O(X.w) && O(X.l) && X.i.length === 3 && X.s.length === 2 && Number.isFinite(X.c)) return { m: r.m, x: r.x, t: r.t, M, X }; } catch (e) { } this.err++; return null; } // แถวยอดที่อ่านไม่ออก = เริ่มใหม่จากค่าในเซฟ ไม่ฟ้องผู้เล่น
  // อ่านแถวใหม่ของสามเล่มเป็นสิทธิ์  skip = เห็นคนเก่าครั้งแรก ค่าที่มีอยู่ถือว่าพิสูจน์แล้ว เก็บเฉพาะรายการจ่ายครึ่งชั่วโมงล่าสุดของเรื่องที่ผลออกช้ากว่าการจ่ายได้  F รับครั้งที่รู้แล้วว่าพลาด [ชนิด, โอกาส]  คืนสิทธิ์จากรายการที่ยังพักรวมอยู่ในหน่วยความจำ ใช้ได้แต่ไม่เก็บ เพราะเดี๋ยวจะลงสมุดเป็นแถวเอง
  scan(uid, x, F, skip, now) {
    const pk = {}, R = this.R; BOOK.forEach(([b, k], i) => {
      const L = this.srv.S[k], q = this.led(L); if (skip) { x.i[i] = q.top.get().m || 0; for (const r of q.back.iterate(uid)) { if (now - r.t > NEAR) break; const t = GOOD.has(r.r) ? R.tok(b, r.w) : ''; if (t && !LK(t)) x.h[t] = (x.h[t] || 0) + r.c; } } else for (const r of q.from.iterate(uid, x.i[i])) {
        x.i[i] = r.id; if (HOLE.has(r.r)) x.c = Math.max(x.c, r.t); if (!GOOD.has(r.r)) continue; const t = R.tok(b, r.w); if (!t) { if (b === 'i' && R.stone(r.w)) x.s[1] += r.c; continue; } const p = b === 'i' ? R.luck(r.w, r.d) : null; if (p === null) { x.h[t] = (x.h[t] || 0) + r.c; continue; }
        const j = t.lastIndexOf('.'), id = t.slice(0, j), lv = +t.slice(j + 1), u = x.u[id]; if (u) { if (u[0] === lv) F.push([t[0], u[1]]); else (x.t[id + '.' + u[0]] || (x.t[id + '.' + u[0]] = [])).push([u[1], u[2]]); } for (let n = 1; n < r.c; n++) F.push([t[0], p]); x.u[id] = [lv, p, 0];
      } x.c = Math.max(x.c, (L.lateT && L.lateT.get(uid)) || 0); const S = L.get(uid); for (const w of Object.keys((S && S.agg) || {})) { const t = R.tok(b, w); if (t) pk[t] = (pk[t] || 0) + S.agg[w].c; }
    }); return pk;
  }
  // ของขวัญของผู้พัฒนาให้ค่าพลังได้โดยตรง (ตั้งได้แค่สูงขึ้น) อ่านเฉพาะตอนที่หารายการจ่ายไม่เจอ
  given(uid, g) { const o = Object.assign({}, g), up = (k, v) => { v = Math.floor(+v) || 0; if (v > (o[k] || 0)) o[k] = v; }, one = v => { if (!v || typeof v !== 'object') return; for (const [f, t] of [['enh', 'e.'], ['ins', 'i.'], ['pg', 'g.']]) for (const k of Object.keys(v[f] || {})) up(t + k, v[f][k]); if (Array.isArray(v.sk)) for (const k of v.sk) up('k.' + k, 1); if (Array.isArray(v.pets)) for (const p of v.pets) up('p.*', p && p.st); }; try { for (const r of this.srv.S.money.db.prepare("SELECT v FROM gf WHERE uid=? AND g<>'svfix'").iterate(uid)) one(JSON.parse(r.v)); } catch (e) { } try { const A = this.srv.store.get(['giftall']); for (const k of Object.keys(A || {})) one(A[k]); } catch (e) { } return o; }
  // ตัดสินทุกค่าที่เพิ่ม แก้ m เป็นค่าที่พิสูจน์แล้ว หักสิทธิ์และกองกลางที่ใช้  W รับครั้งที่สำเร็จ [ชนิด, โอกาส]  คืนรายการที่พิสูจน์ไม่ได้ [ค่า, จากชั้น, ถึงชั้น, เหตุ]
  judge(m, cur, st, x, pk, given, W) {
    const R = this.R, h = x.h, u = x.u, T = x.t, out = [], cut = t => { const j = t.lastIndexOf('.'); return [t.slice(0, j), +t.slice(j + 1)]; }, last = t => { const [id, lv] = cut(t), a = u[id]; return a && a[0] === lv ? id : ''; };
    for (const k of Object.keys(m)) { const s = R.slot(k), c = cur[k] || 0; if (!s || m[k] <= c) continue; const f = x.f[s] || (x.f[s] = []); for (let i = f.length; i < m[k]; i++) f[i] = 0; for (let n = c + 1; n <= m[k]; n++) f[n - 1]++; if (c) m[k] = c; else delete m[k]; }
    const up = Object.keys(cur).filter(k => cur[k] > (m[k] || 0)).sort(); if (!up.length) return out; const have = t => (LK(t) ? (T[t] ? T[t].length : 0) + (last(t) ? 1 : 0) : h[t] || 0) + (pk[t] || 0), O = {}; let gave = null;
    const eat = t => { if (!LK(t)) { if (h[t] > 1) h[t]--; else delete h[t]; return; } if (T[t] && T[t].length) { W.push([t[0], T[t].shift()[0]]); if (!T[t].length) delete T[t]; } else { const id = last(t); if (id) { W.push([t[0], u[id][1]]); delete u[id]; } } };
    const others = (s, n) => O[s + n] || (O[s + n] = Object.keys(T).concat(Object.keys(u).map(id => id + '.' + u[id][0]), Object.keys(pk)).filter(t => t[0] === s[0] && t.endsWith('.' + n) && R.slot(cut(t)[0]) === s)); // จ่ายที่ชิ้นอื่นในช่องเดียวกันแล้วย้ายมาก่อนเซิร์ฟเวอร์ได้เห็น
    // แต่ละชั้น: จ่ายของชิ้นนี้เอง  จ่ายของอีกชิ้นในช่องเดียวกัน  หรือชั้นในกองกลางของช่องนั้น
    const plan = (k, from, to) => { const use = [], q = {}, pool = {}, s = R.slot(k), f = (s && x.f[s]) || [], ok = t => have(t) > (q[t] || 0); for (let n = from + 1; n <= to; n++) { const t = R.need(k, n).find(ok) || (s && others(s, n).find(ok)); if (t) { q[t] = (q[t] || 0) + 1; use.push(t); } else if ((f[n - 1] || 0) > (pool[n] || 0)) pool[n] = (pool[n] || 0) + 1; else return null; } return { use, pool, s }; };
    const war = this.war(m, cur, up.filter(k => k[0] === 'w' && cur[k] <= R.cap(k, st)), have);
    for (const k of up) {
      const to = cur[k], a = m[k] || 0; if (to > R.cap(k, st)) { out.push([k, a, to, 'cap']); continue; } if (R.free(k, st)) { m[k] = to; continue; } let r = k[0] === 'w' ? war[k] : plan(k, a, to); if (!r) { gave = gave || given(); const s = R.slot(k); let g = Math.max(gave[k] || 0, k[0] === 'p' ? gave['p.*'] || 0 : 0); if (s) for (const b of Object.keys(gave)) if (gave[b] > g && gave[b] > (cur[b] || 0) && R.slot(b) === s) g = gave[b]; /* ของขวัญที่ให้ชิ้นอื่นในช่องเดียวกัน แล้วย้ายความเข้มมาก่อนเซิร์ฟเวอร์ได้เห็น */ g = Math.min(to, g); r = g > a ? plan(k, g, to) : null; } if (!r) { out.push([k, a, to, 'pay']); continue; }
      for (const t of r.use) eat(t); for (const n of Object.keys(r.pool || {})) x.f[r.s][n - 1] -= r.pool[n]; m[k] = to;
    }
    for (const t of Object.keys(h)) { const i = t.lastIndexOf('.'), k = t.slice(0, i); if (t[0] === 'k' ? m[t] : /^[gls]/.test(t) && (m[k] || 0) >= +t.slice(i + 1)) delete h[t]; } // สิทธิ์ของชั้นที่ได้ไปแล้ว ใช้กับชั้นอื่นไม่ได้
    for (const s of Object.keys(x.f)) { const f = x.f[s]; while (f.length && !f[f.length - 1]) f.pop(); if (!f.length) delete x.f[s]; } return out;
  }
  // แต้มสงคราม: ราคาเต็มหรือครึ่งราคา รายการจ่ายบอกแค่ราคา จึงจับคู่ทุกขั้นกับทุกราคาพร้อมกันให้ลงตัวมากที่สุด
  war(m, cur, up, have) {
    const out = {}, own = new Map(), N = []; for (const k of up) {
      const at = N.length, bak = new Map([...own].map(([t, L]) => [t, L.slice()])); for (let n = (m[k] || 0) + 1; n <= cur[k]; n++) N.push(this.R.need(k, n));
      const go = (i, seen) => { for (const t of N[i]) { if (seen.has(t)) continue; seen.add(t); const L = own.get(t) || []; if (have(t) > L.length) { L.push(i); own.set(t, L); return true; } for (let j = 0; j < L.length; j++) if (go(L[j], seen)) { L[j] = i; return true; } } return false; };
      let ok = true; for (let i = at; i < N.length && ok; i++) ok = go(i, new Set()); if (!ok) { own.clear(); for (const [t, L] of bak) own.set(t, L); N.length = at; } out[k] = ok ? { use: [] } : null;
    } const last = up.filter(k => out[k]).pop(); if (last) out[last].use = [...own].flatMap(([t, L]) => L.map(() => t)); return out;
  }
  // โชคของการหลอมและจารึก: ครั้งที่สำเร็จ W กับครั้งที่พลาด F ของรอบนี้ หินหลอมหนึ่งก้อนยกเว้นความสำเร็จที่ยากที่สุดหนึ่งครั้ง  คิดครั้งที่สำเร็จก่อนแล้วหักครั้งที่พลาด ดูผลตอนจบรอบเท่านั้น คะแนนจึงไม่มีทางสูงกว่าลำดับจริง
  lucky(x, W, F) {
    const R = this.R, bad = []; for (const id of Object.keys(x.u)) { const a = x.u[id]; if (a[2]) { F.push([id[0], a[1]]); delete x.u[id]; } else a[2] = 1; } // ครั้งล่าสุดที่เห็นตั้งแต่รอบก่อนแล้วชั้นยังไม่ขึ้น = พลาด
    for (const t of Object.keys(x.t)) { const L = x.t[t].filter(a => !a[1]); for (const a of L) a[1] = 1; if (L.length) x.t[t] = L; else delete x.t[t]; } // ครั้งก่อนหน้าที่ไม่ถูกใช้ภายในรอบถัดไป หมดอายุ เอามาอ้างทีหลังไม่ได้ (ไม่นับว่าพลาด เพราะอาจสำเร็จแล้วขายชิ้นนั้นไป)
    const G = W.map(a => [a[0], R.gain(a[1])]).sort((a, b) => b[1] - a[1]); let used = 0; for (const g of G) if (g[0] === 'e' && g[1] > 0 && used < x.s[0] + x.s[1]) { g[1] = 0; used++; } x.s = [Math.max(0, x.s[1] - Math.max(0, used - x.s[0])), 0];
    for (const ty of ['e', 'i']) { let v = x.l[ty] || 0; for (const g of G) if (g[0] === ty) v += g[1]; for (const f of F) if (f[0] === ty) v += R.loss(f[1]); v = Math.max(0, v); if (v >= R.LUCK()) { bad.push([ty, 0, Math.round(v), 'luk']); v = 0; } x.l[ty] = Math.round(v * 1000) / 1000; } return bad;
  }
  // เปิดสมุดด้วยค่าเริ่มเกมพอดีหรือไม่ (บัญชีที่เพิ่งสร้างจริง)
  zero(uid) { const a = this.led(this.srv.S.realm).one.get(uid), b = this.led(this.srv.S.money).one.get(uid); return !!a && !!b && a.w === 'open' && b.w === 'open' && !a.r && !b.r && a.d === '' && b.d === this.T.S0; }
  // เรียกจาก truth.js หลังรู้แล้วว่าเซฟอ่านได้และมีสมุดครบ  o คือเซฟที่แกะแล้ว
  check(uid, o) { try { return this.look(uid, o); } catch (e) { if (!held(e)) { this.err++; this.lastE = String(e && e.message || e).slice(0, 160); } return ''; } }
  look(uid, o) {
    const S = this.srv.S, R = S.realm, M = S.money, I = S.items; if (!this.on || !R || !M || !I || !R.on || !M.on || !I.on || !R.get(uid) || !M.get(uid) || !I.get(uid) || R.isGm(uid)) return ''; const q = this.q(R), now = this.o.now(), cur = this.R.read(o), st = o.step === undefined ? 0 : Number(o.step), at = q.get.get(uid), row = this.good(at); this.n++;
    const z = !at && this.zero(uid), x = row ? row.X : this.blank(), m = row ? row.M : {}, since = row ? row.t : now, late = !at && !z && M.get(uid).first > (M.by.get('born') || 0) + 2 * DAY, bad = [], N = [], W = [], F = []; if (!row && !z) for (const k of Object.keys(cur)) { const v = Math.min(cur[k], this.R.cap(k, st)); if (v > 0) m[k] = v; }
    if (this.fq.has(uid)) { const g = this.fq.get(uid); x.g = x.g || {}; for (const k of Object.keys(g)) x.g[k] = Math.max(x.g[k] || 0, g[k]); this.fq.delete(uid); } const pk = this.scan(uid, x, F, !row && !z, now), miss = row || z ? this.judge(m, cur, st, x, pk, () => this.given(uid, x.g), W) : [], w = {};
    for (const a of miss) { const p = x.w[a[0]]; if (!p || now - p[0] < HOLD) { w[a[0]] = p || [now, since]; continue; } m[a[0]] = Math.max(m[a[0]] || 0, a[2]); if (a[3] === 'pay' && x.c > p[1] - 600000) N.push('pow:half'); else bad.push(a); } x.w = w; bad.push(...this.lucky(x, W, F));
    if (late) N.push('pow:new'); if (row && !miss.length && !bad.length && row.x === JSON.stringify(x) && row.m === JSON.stringify(m)) return ''; this.up++; this.save(R, uid, m, x, now, bad, N, late ? st : -1); return bad.length ? 'ผิด' : Object.keys(w).length ? 'รอ' : row ? 'ผ่าน' : 'เริ่ม';
  }
  save(R, uid, m, x, now, bad, N, nw) {
    let tx = 0; const C = N.concat(...bad.map(a => ['bad', 'r:pow.' + a[0][0] + ':' + a[3]]));
    try {
      R.db.exec('BEGIN IMMEDIATE'); tx = 1; this.q(R).put.run(uid, JSON.stringify(m), JSON.stringify(x), now);
      if (bad.length || nw >= 0) { const S = R.get(uid), row = (w, r) => R.row(uid, S, S.ep, S.n, 'pow.' + w, R.K.zero(), 1, r, now); for (const a of bad.slice(0, 40)) row(a.slice(0, 3).join(','), a[3]); if (nw >= 0) row('new,' + nw, 'new'); R.keep(uid, S, S.t || now); } for (const k of C) R.q.cnt.run(k, 1); R.db.exec('COMMIT'); for (const k of C) R.by.set(k, (R.by.get(k) || 0) + 1); if (bad.length && this.who.size < 500) this.who.add(uid);
    } catch (e) { if (tx) try { R.db.exec('ROLLBACK'); } catch (y) { } R.st.delete(uid); if (!held(e)) { this.err++; this.lastE = String(e && e.message || e).slice(0, 160); } } // ไฟล์ถูกใช้อยู่: ไม่จดรอบนี้ อ่านจากจุดเดิมใหม่ครั้งหน้า
  }
  // ผู้ดูแลกู้เซฟให้ (money.js เรียกตอนเห็นคำสั่ง svfix) ค่าพลังในเซฟที่กู้ถือว่าพิสูจน์แล้ว
  fixed(uid, o) { try { const g = this.R.read(o), a = this.fq.get(uid) || {}; for (const k of Object.keys(g)) a[k] = Math.max(a[k] || 0, g[k]); if (this.fq.size > 500) this.fq.clear(); this.fq.set(uid, a); const R = this.srv.S.realm, at = this.q(R).get.get(uid), row = this.good(at); if (!row) return; const x = row.X; x.g = x.g || {}; for (const k of Object.keys(a)) x.g[k] = Math.max(x.g[k] || 0, a[k]); this.q(R).put.run(uid, row.m, JSON.stringify(x), row.t); this.fq.delete(uid); } catch (e) { if (!held(e)) this.err++; } }
  // ลองกติกากับเรื่องที่รู้คำตอบ ทั้งที่ถูกและที่ต้องฟ้อง
  test() {
    const T = this.T, R = this.R; if (!R || !T || !Array.isArray(T.SK) || T.SK.length < 100 || !T.TP || Object.keys(T.TP).length !== 9 || !Array.isArray(T.EC) || !(R.LUCK() >= 30)) return 'กติกาหรือตารางไม่ครบ'; const J = (m, c, L, st) => { const x = this.blank(); for (const w of L) { const t = R.tok(w[0], w.slice(2)); if (LK(t)) x.t[t] = [[1, 0]]; else x.h[t] = (x.h[t] || 0) + 1; } return this.judge(Object.assign({}, m), c, st === undefined ? 50 : st, x, {}, () => ({}), []).map(a => a[0] + a[3]).join(); };
    return J({ 'g.body': 2 }, { 'g.body': 3 }, ['i:pg,body,3,50']) === '' && J({ 'g.body': 2 }, { 'g.body': 3 }, []) === 'g.bodypay' && J({}, { 'g.mind': 99 }, []) === 'g.mindcap' && J({ l: 1 }, { l: 2 }, ['i:pal,2']) === '' && J({}, { 'w.me.a': 2 }, ['i:swu,50', 'i:swu,28']) === '' && J({}, { 'w.me.a': 2 }, ['i:swu,50', 'i:swu,29']) === 'w.me.apay' && J({}, { 'k.fist': 1 }, []) === '' && R.gain(.5) > 0 && R.loss(.5) < 0 && R.gain(1) === 0 && .5 * R.gain(.5) + .5 * R.loss(.5) < 0 ? '' : 'คิดผิด';
  }
  guards(G) { G.reg({ id: 'power_on', sys: 'สมุดค่าพลัง', n: 'กติกาค่าพลังครบและคิดถูก ตารางยอดเปิดอยู่', off: () => { this.on = 0; }, on: () => { this.load(); this.qs = null; this.on = 1; }, chk: () => { const e = this.test(), R = this.srv.S.realm; if (e) return e; if (R && R.on) try { this.q(R).get.get('ลอง'); } catch (x) { return held(x) ? '' : 'อ่านตารางไม่ได้'; } return ''; }, fix: () => { this.load(); this.qs = null; } }); }
  warn() { return (this.who.size ? ['ค่าพลังเพิ่มโดยไม่ได้จ่าย ' + this.who.size + ' บัญชี'] : []).concat(this.err > 20 ? ['สมุดค่าพลังผิดพลาด ' + this.err + ' ครั้ง'] : []); }
  status() { const R = this.srv.S.realm, by = (R && R.by) || new Map(); let bad = 0; for (const [k, v] of by) if (k.startsWith('r:pow.')) bad += v; return { on: this.on, n: this.n, up: this.up, bad, half: by.get('pow:half') || 0, new: by.get('pow:new') || 0, err: this.err }; }
}
function start(srv, o) { const P = new Power(srv, o); srv.S.power = P; return P; }
module.exports = { Power, start };
