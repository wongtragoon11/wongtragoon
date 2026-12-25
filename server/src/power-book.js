'use strict';
// สมุดค่าพลัง (รอบ 305 กฎเหล็กข้อ 21 เรื่องที่สี่ และข้อ 27) ระดับหลอม จารึก หลอมกาย จิตสัมผัส ตำหนักเทพ แต้มสงคราม สำนัก สัตว์อสูร วิชา ขั้นฝึกวิชา และชุบร่างธาตุ
// ค่าพลังทุกชั้นต้องจ่ายก่อน รายการจ่ายอยู่ในสมุดทั้งสามเล่มแล้ว (server/rules/power-book-rules.js) เกมจึงไม่ต้องส่งอะไรเพิ่ม: เทียบเซฟที่ truth.js เปิดอยู่แล้วกับยอดที่พิสูจน์ได้ล่าสุดของคนนั้น
//   ค่าเพิ่ม = ต้องมีรายการจ่ายของทุกชั้นที่เพิ่ม หรือเป็นชั้นที่หายไปจากชิ้นอื่นในช่องสวมใส่เดียวกัน (ย้ายความเข้ม) หรือเป็นของขวัญของผู้พัฒนา หรือผู้ดูแลกู้เซฟให้   ค่าลด = จำไว้ เกมคืนให้เองได้โดยไม่ถูกฟ้อง
//   ชั้นที่หายไปเข้ากองกลางของช่องสวมใส่ ไม่ผูกกับชิ้น จึงไม่มีทางเดาผิดว่าชิ้นไหนเป็นคนให้ ใช้ได้ครั้งเดียว: มีชั้นมากกว่าที่จ่ายไม่ได้
//   หลอมและจารึก: รายการจ่ายหนึ่งครั้งพิสูจน์ได้หนึ่งชั้น และใช้ได้ถึงรอบตรวจถัดไปเท่านั้น (ผลอยู่ในเซฟเดียวกับรายการจ่ายเสมอ) ครั้งที่พลาดจึงเอามาอ้างทีหลังไม่ได้
//     ครั้งที่ถูกใช้พิสูจน์ชั้นที่ขึ้น = สำเร็จ  ครั้งที่หมดอายุโดยไม่มีชั้นไหนขึ้น = พลาด (เดาจากลำดับไม่ได้ว่าครั้งไหนพลาด เพราะย้ายความเข้มออกแล้วหลอมชั้นเดิมใหม่ได้) แล้วให้คะแนนโชคตัดสินว่าสำเร็จบ่อยเกินจริงหรือไม่
//   ยังไม่เจอหลักฐาน = รอดูรอบถัดไปก่อน (สมุดอาจลงไม่ทัน) ยังไม่เจออีกจึงจด   เหตุ: pay ไม่ได้จ่าย  cap เกินที่เกมให้ได้  luk สำเร็จบ่อยเกินโอกาสจริงจนเป็นไปไม่ได้  half สมุดช่วงนั้นไม่ครบ ตัดสินไม่ได้ (นับอย่างเดียว)
// จดลงตารางของตัวเอง powled ในไฟล์เดียวกับสมุดขั้นพลัง (แก้ไม่ได้ ลบไม่ได้ ร้อยลายนิ้วต่อบัญชี) และตัวนับขึ้นต้น pow: แยกจากแถวและตัวนับของสมุดขั้นพลัง จึงไม่ปนกับตัวเลขคนเล่นปกติถูกนับผิดของสมุดขั้นพลัง
// จดอย่างเดียว ไม่แก้ค่า ไม่ปฏิเสธอะไร ไม่ส่งอะไรถึงผู้เล่น  ผู้ดูแลไม่ถูกตรวจ
// เห็นใครครั้งแรก: เปิดสมุดด้วยค่าเริ่มเกมพอดี = เริ่มจากศูนย์ ต้องพิสูจน์ทุกชั้น  นอกนั้นเริ่มจากค่าที่มีอยู่ (โผล่มาครั้งแรกหลังเปิดสมุดแล้วสองวัน นับไว้ที่ new อาจเป็นคนเก่าที่เพิ่งกลับมา)
const crypto = require('crypto'), { held } = require('./money-sum'), TRIG = { powled_noupd: "CREATE TRIGGER powled_noupd BEFORE UPDATE ON powled BEGIN SELECT RAISE(ABORT,'สมุดค่าพลังแก้ไม่ได้'); END", powled_nodel: "CREATE TRIGGER powled_nodel BEFORE DELETE ON powled BEGIN SELECT RAISE(ABORT,'สมุดค่าพลังลบไม่ได้'); END" }, HOLD = 60000, FAR = 1800000, NEAR = 1800000, DAY = 86400000, HOLE = new Set(['cut', 'gap', 'open', 'opn-', 'fork', 'sum']), GOOD = new Set(['', 'half', 'gap']), BOOK = [['m', 'money'], ['i', 'items'], ['r', 'realm']], LK = t => t[0] === 'e' || t[0] === 'i';
class PowerBook {
  constructor(srv, o) { this.srv = srv; this.o = Object.assign({ now: Date.now, log: () => { } }, o || {}); this.on = 1; this.n = 0; this.up = 0; this.err = 0; this.who = new Set(); this.fq = new Map(); this.sq = new WeakMap(); this.db = null; this.load(); }
  load() { const M = require('./money').loadRules(), I = require('./items').loadRules(), R = require('./realm').loadRules(), f = require.resolve('../rules/power-book-rules.js'); delete require.cache[f]; this.T = R.T.PW; this.R = require(f)(M.T, I.X, R.T); }
  // ตารางอยู่ในไฟล์เดียวกับสมุดขั้นพลัง สำรองและกู้ไปพร้อมกัน  m ค่าที่พิสูจน์แล้ว
  //   x: i เลขแถวล่าสุดที่อ่านแล้วของสามเล่ม  h สิทธิ์ที่จ่ายแล้วยังไม่ใช้  t การหลอมและจารึกที่จ่ายแล้วยังไม่รู้ผล แยกตามชิ้นและชั้น [[โอกาส, อายุ], ...]
  //      f กองกลางของแต่ละช่องสวมใส่ [จำนวนชั้น 1, ชั้น 2, ...]
  //      b รหัสของขวัญที่นับเข้ากองกลางแล้ว  w ค่าที่รอหลักฐาน  l คะแนนโชคของการหลอมและจารึก  s หินหลอมที่ใช้ [รอบก่อน, รอบนี้]  c เวลาที่สมุดขาดช่วงล่าสุด
  q(R) { if (this.db === R.db && this.qs) return this.qs; const db = R.db; db.exec('CREATE TABLE IF NOT EXISTS pow(uid TEXT PRIMARY KEY, m TEXT NOT NULL, x TEXT NOT NULL, t INTEGER NOT NULL) WITHOUT ROWID; CREATE TABLE IF NOT EXISTS powled(id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER NOT NULL, uid TEXT NOT NULL, w TEXT NOT NULL, r TEXT NOT NULL, h TEXT NOT NULL); CREATE INDEX IF NOT EXISTS powled_uid ON powled(uid,id);'); for (const k of Object.keys(TRIG)) if (!db.prepare("SELECT 1 FROM sqlite_master WHERE type='trigger' AND name=?").get(k)) db.exec(TRIG[k]); this.db = db; return (this.qs = { get: db.prepare('SELECT m,x,t FROM pow WHERE uid=?'), put: db.prepare('INSERT OR REPLACE INTO pow(uid,m,x,t) VALUES(?,?,?,?)'), add: db.prepare('INSERT INTO powled(t,uid,w,r,h) VALUES(?,?,?,?,?)'), last: db.prepare('SELECT h FROM powled WHERE uid=? ORDER BY id DESC LIMIT 1') }); }
  led(L) { let q = this.sq.get(L.db); if (!q) this.sq.set(L.db, q = { top: L.db.prepare('SELECT MAX(id) AS m FROM led'), one: L.db.prepare('SELECT w,d,r FROM led WHERE uid=? ORDER BY id LIMIT 1'), back: L.db.prepare('SELECT t,w,c,r FROM led WHERE uid=? ORDER BY id DESC'), from: L.db.prepare('SELECT id,t,w,d,c,r FROM led WHERE uid=? AND id>? ORDER BY id') }); return q; }
  blank() { return { i: [0, 0, 0], h: {}, t: {}, f: {}, w: {}, l: { e: [0, 0, 0], i: [0, 0, 0] }, s: [0, 0], c: 0 }; }
  good(r) { if (!r) return null; try { const M = JSON.parse(r.m), X = JSON.parse(r.x), O = v => !!v && typeof v === 'object' && !Array.isArray(v); if (O(M) && O(X) && O(X.h) && O(X.t) && O(X.f) && O(X.w) && O(X.l) && X.i.length === 3 && X.s.length === 2 && Number.isFinite(X.c)) return { m: r.m, x: r.x, t: r.t, M, X }; } catch (e) { } this.err++; return null; } // แถวยอดที่อ่านไม่ออก = เริ่มใหม่จากค่าในเซฟ ไม่ฟ้องผู้เล่น
  // อ่านแถวใหม่ของสามเล่มเป็นสิทธิ์  skip = เห็นคนเก่าครั้งแรก ค่าที่มีอยู่ถือว่าพิสูจน์แล้ว เก็บเฉพาะรายการจ่ายครึ่งชั่วโมงล่าสุดของเรื่องที่ผลออกช้ากว่าการจ่ายได้  คืนสิทธิ์จากรายการที่ยังพักรวมอยู่ในหน่วยความจำ ใช้ได้แต่ไม่เก็บ เพราะเดี๋ยวจะลงสมุดเป็นแถวเอง
  scan(uid, x, skip, now) {
    const pk = {}, R = this.R; BOOK.forEach(([b, k], i) => {
      const L = this.srv.S[k], q = this.led(L); if (skip) { x.i[i] = q.top.get().m || 0; for (const r of q.back.iterate(uid)) { if (now - r.t > NEAR) break; const t = GOOD.has(r.r) ? R.tok(b, r.w) : ''; if (t && !LK(t)) x.h[t] = (x.h[t] || 0) + r.c; } } else for (const r of q.from.iterate(uid, x.i[i])) {
        x.i[i] = r.id; if (HOLE.has(r.r)) x.c = Math.max(x.c, r.t); if (!GOOD.has(r.r)) continue; const t = R.tok(b, r.w); if (!t) { if (b === 'i' && R.stone(r.w)) x.s[1] += r.c; continue; } const p = b === 'i' ? R.luck(r.w, r.d) : null; if (p === null) { x.h[t] = (x.h[t] || 0) + r.c; continue; }
        const L = x.t[t] || (x.t[t] = []); for (let n = 0; n < r.c && L.length < 60; n++) L.push([p, 0]);
      } x.c = Math.max(x.c, (L.lateT && L.lateT.get(uid)) || 0); const S = L.get(uid); for (const w of Object.keys((S && S.agg) || {})) { const t = R.tok(b, w); if (t) pk[t] = (pk[t] || 0) + S.agg[w].c; }
    }); return pk;
  }
  // ของขวัญของผู้พัฒนา อ่านเฉพาะตอนที่หารายการจ่ายไม่เจอ  top ค่าที่ไม่มีช่องสวมใส่ ของขวัญตั้งให้ได้โดยตรง  ev ของขวัญที่ตั้งระดับหลอมหรือจารึก [รหัสของขวัญ, [[ช่องสวมใส่, ระดับ], ...]]
  given(uid) { const top = {}, ev = [], num = v => Math.floor(+v) || 0, one = (id, v) => { if (!v || typeof v !== 'object') return; const L = []; for (const [f, t] of [['enh', 'e.'], ['ins', 'i.'], ['pg', 'g.']]) for (const k of Object.keys((typeof v[f] === 'object' && v[f]) || {})) { const n = num(v[f][k]), s = this.R.slot(t + k); if (n <= 0) continue; if (s) L.push([s, Math.min(n, 60)]); else if (n > (top[t + k] || 0)) top[t + k] = n; } if (Array.isArray(v.sk)) for (const k of v.sk) top['k.' + k] = 1; if (Array.isArray(v.pets)) for (const q of v.pets) { const n = num(q && q.st); if (n > (top['p.*'] || 0)) top['p.*'] = n; } if (L.length) ev.push([id, L]); }; try { for (const r of this.srv.S.money.db.prepare("SELECT g,v FROM gf WHERE uid=? AND g<>'svfix'").iterate(uid)) try { one('i' + r.g, JSON.parse(r.v)); } catch (e) { } } catch (e) { } try { const A = this.srv.store.get(['giftall']); for (const k of Object.keys(A || {})) one('a' + k, A[k]); } catch (e) { } return { top, ev }; }
  // ของขวัญหนึ่งชิ้นที่ตั้งระดับหลอมหรือจารึก = ชั้น 1 ถึงระดับนั้นเข้ากองกลางของช่องสวมใส่นั้นหนึ่งชุด ครั้งเดียวต่อของขวัญ (จำรหัสของขวัญไว้ใน b) ชิ้นที่ได้รับหยิบจากกองกลางเหมือนชิ้นอื่น จึงนับถูกแม้ย้ายความเข้มไปชิ้นอื่นก่อนเซิร์ฟเวอร์ได้เห็น และของขวัญชิ้นเดิมอ้างซ้ำไม่ได้
  grant(x, ev) { const b = Array.isArray(x.b) ? x.b : (x.b = []); for (const [id, L] of ev) { if (b.includes(id)) continue; for (const [s, lv] of L) { const f = x.f[s] || (x.f[s] = []); for (let n = f.length; n < lv; n++) f[n] = 0; for (let n = 0; n < lv; n++) f[n]++; } b.push(id); } if (b.length > 120) b.splice(0, b.length - 120); if (!b.length) delete x.b; }
  // ตัดสินทุกค่าที่เพิ่ม แก้ m เป็นค่าที่พิสูจน์แล้ว หักสิทธิ์และกองกลางที่ใช้  W รับครั้งที่สำเร็จ [ชนิด, โอกาส]  คืนรายการที่พิสูจน์ไม่ได้ [ค่า, จากชั้น, ถึงชั้น, เหตุ]
  judge(m, cur, st, x, pk, given, W) {
    const R = this.R, h = x.h, T = x.t, out = [];
    for (const k of Object.keys(m)) { const s = R.slot(k), c = cur[k] || 0; if (!s || m[k] <= c) continue; const f = x.f[s] || (x.f[s] = []); for (let i = f.length; i < m[k]; i++) f[i] = 0; for (let n = c + 1; n <= m[k]; n++) f[n - 1]++; if (c) m[k] = c; else delete m[k]; }
    // ค่าที่รอหลักฐานมานานกว่าได้เลือกก่อน: รายการจ่ายหลายชนิดไม่บอกว่าเป็นของวิชาไหนหรือของตัวไหน (ฝึกวิชา แต้มสงคราม สัตว์อสูร) และรายการของสิ่งที่ทำก่อนลงสมุดก่อน ถ้าให้ค่าที่เพิ่งเห็นหยิบไป ค่าที่รอมาก่อนจะเหลือแต่ช่องว่าง
    const age = k => (x.w && x.w[k] ? x.w[k][0] : Infinity), up = Object.keys(cur).filter(k => cur[k] > (m[k] || 0)).sort().sort((a, b) => (age(a) < age(b) ? -1 : age(a) > age(b) ? 1 : 0)); if (!up.length) return out; const have = t => (LK(t) ? (T[t] ? T[t].length : 0) : h[t] || 0) + (pk[t] || 0), O = {}; let gave = null;
    const eat = t => { if (!LK(t)) { if (h[t] > 1) h[t]--; else delete h[t]; } else if (T[t] && T[t].length) { W.push([t[0], T[t].shift()[0]]); if (!T[t].length) delete T[t]; } };
    const others = (s, n) => O[s + n] || (O[s + n] = Object.keys(T).concat(Object.keys(pk)).filter(t => t[0] === s[0] && t.endsWith('.' + n) && R.slot(t.slice(0, t.lastIndexOf('.'))) === s)); // จ่ายที่ชิ้นอื่นในช่องเดียวกันแล้วย้ายมาก่อนเซิร์ฟเวอร์ได้เห็น
    // แต่ละชั้น: จ่ายของชิ้นนี้เอง  จ่ายของอีกชิ้นในช่องเดียวกัน  หรือชั้นในกองกลางของช่องนั้น
    const plan = (k, from, to) => { const use = [], q = {}, pool = {}, s = R.slot(k), f = (s && x.f[s]) || [], ok = t => have(t) > (q[t] || 0); for (let n = from + 1; n <= to; n++) { const t = R.need(k, n).find(ok) || (s && others(s, n).find(ok)); if (t) { q[t] = (q[t] || 0) + 1; use.push(t); } else if ((f[n - 1] || 0) > (pool[n] || 0)) pool[n] = (pool[n] || 0) + 1; else return { use, pool, s, to: n - 1 }; } return { use, pool, s, to }; }; // to ชั้นสูงสุดที่พิสูจน์ได้ต่อเนื่องจากชั้นล่าง: รายการจ่ายของชั้นบนอาจยังลงสมุดไม่ถึง ชั้นล่างที่พิสูจน์ได้ต้องได้นับก่อน
    // พิสูจน์ค่าหนึ่งค่าขึ้นไปถึงชั้น to  last = รอบสุดท้าย ชั้นที่ยังพิสูจน์ไม่ได้ให้รายงาน
    const run = (k, to, last, wr) => {
      const a = m[k] || 0; if (to <= a) return; let r = wr || plan(k, a, to); if (r.to < to && !gave) { gave = given(); this.grant(x, gave.ev); if (!wr) r = plan(k, a, to); }
      if (r.to < to && !wr && !R.slot(k)) { const g = Math.min(to, Math.max(gave.top[k] || 0, k[0] === 'p' ? gave.top['p.*'] || 0 : 0)); if (g > r.to) r = plan(k, g, to); } // ของขวัญตั้งให้ถึงชั้น g โดยตรง ชั้นที่เหลือต้องมีรายการจ่าย
      for (const t of r.use) eat(t); for (const n of Object.keys(r.pool || {})) x.f[r.s][n - 1] -= r.pool[n]; if (r.to > a) m[k] = r.to; if (last && r.to < to) out.push([k, Math.max(a, r.to), to, 'pay']); // พิสูจน์ได้ถึงชั้นไหนนับถึงชั้นนั้น ที่เหลือรอหลักฐาน
    }, can = k => cur[k] <= R.cap(k, st) && !R.free(k, st), wars = (K, C) => { const o = this.war(m, C, K, have); for (const k of K) run(k, C[k], C === cur, o[k]); };
    // รอบแรก: ทุกค่าที่รอหลักฐานอยู่ พิสูจน์แค่ถึงชั้นที่รออยู่ ใครเห็นก่อนได้ก่อน (ชั้นที่เพิ่งขึ้นเพิ่ม ห้ามหยิบรายการจ่ายของชั้นที่อีกค่าหนึ่งรอมาก่อน)  รอบสอง: ทุกชั้นที่เหลือ
    //   ถูกเสมอเพราะ: รายการจ่ายของสิ่งที่เห็นก่อนลงสมุดก่อนเสมอ เมื่อสมุดลงถึงเซฟที่เห็นค่านั้นครั้งแรก รายการของค่านั้นและของทุกค่าที่เห็นก่อนหน้าจึงอยู่ครบแล้ว
    const old = up.filter(k => x.w && x.w[k] && x.w[k][2] > (m[k] || 0) && can(k)), cap1 = Object.assign({}, cur); for (const k of old) cap1[k] = Math.min(cur[k], x.w[k][2]);
    wars(old.filter(k => k[0] === 'w'), cap1); for (const k of old) if (k[0] !== 'w') run(k, cap1[k], false);
    wars(up.filter(k => k[0] === 'w' && can(k)), cur);
    for (const k of up) { if (cur[k] > R.cap(k, st)) { out.push([k, m[k] || 0, cur[k], 'cap']); continue; } if (R.free(k, st)) { m[k] = cur[k]; continue; } if (k[0] !== 'w') run(k, cur[k], true); }
    for (const t of Object.keys(h)) { const i = t.lastIndexOf('.'), k = t.slice(0, i); if (t[0] === 'k' ? m[t] : /^[gls]/.test(t) && (m[k] || 0) >= +t.slice(i + 1)) delete h[t]; } // สิทธิ์ของชั้นที่ได้ไปแล้ว ใช้กับชั้นอื่นไม่ได้
    for (const s of Object.keys(x.f)) { const f = x.f[s]; while (f.length && !f[f.length - 1]) f.pop(); if (!f.length) delete x.f[s]; } return out;
  }
  // แต้มสงคราม: ราคาเต็มหรือครึ่งราคา รายการจ่ายบอกแค่ราคา จึงจับคู่ทุกขั้นกับทุกราคาพร้อมกันให้ลงตัวมากที่สุด
  war(m, cur, up, have) {
    const out = {}, own = new Map(), N = []; for (const k of up) {
      const at = N.length; for (let n = (m[k] || 0) + 1; n <= cur[k]; n++) N.push(this.R.need(k, n));
      const go = (i, seen) => { for (const t of N[i]) { if (seen.has(t)) continue; seen.add(t); const L = own.get(t) || []; if (have(t) > L.length) { L.push(i); own.set(t, L); return true; } for (let j = 0; j < L.length; j++) if (go(L[j], seen)) { L[j] = i; return true; } } return false; };
      let i = at; while (i < N.length && go(i, new Set())) i++; N.length = i; out[k] = { use: [], to: (m[k] || 0) + i - at }; // ชั้นล่างก่อน หยุดที่ชั้นแรกที่จับคู่ราคาไม่ได้ (ครั้งที่จับคู่ไม่สำเร็จไม่เปลี่ยนคู่เดิม)
    } const last = up[up.length - 1]; if (last) out[last].use = [...own].flatMap(([t, L]) => L.map(() => t)); return out;
  }
  // โชคของการหลอมและจารึก: ครั้งที่สำเร็จ W กับครั้งที่พลาด F ของรอบนี้ หินหลอมหนึ่งก้อนยกเว้นความสำเร็จที่ยากที่สุดหนึ่งครั้ง  คิดครั้งที่สำเร็จก่อนแล้วหักครั้งที่พลาด ดูผลตอนจบรอบเท่านั้น คะแนนจึงไม่มีทางสูงกว่าลำดับจริง
  lucky(x, W) {
    const R = this.R, bad = [], F = []; for (const t of Object.keys(x.t)) { const L = []; for (const a of x.t[t]) { if (a[1]) F.push([t[0], a[0]]); else { a[1] = 1; L.push(a); } } if (L.length) x.t[t] = L; else delete x.t[t]; } // ครั้งที่เห็นตั้งแต่รอบก่อนแล้วไม่มีชั้นไหนขึ้น = พลาด หมดอายุ เอามาอ้างทีหลังไม่ได้
    const G = W.map(a => [a[0], a[1]]).sort((a, b) => a[1] - b[1]); let used = 0; for (const g of G) if (g[0] === 'e' && g[1] < 1 && used < x.s[0] + x.s[1]) { g[1] = 1; used++; } x.s = [Math.max(0, x.s[1] - Math.max(0, used - x.s[0])), 0];
    for (const ty of ['e', 'i']) { const v = (Array.isArray(x.l[ty]) ? x.l[ty] : [0, 0, 0]).slice(0, 3), add = L => { for (let j = 0; j < 3; j++) v[j] = (+v[j] || 0) + L[j]; }; for (const g of G) if (g[0] === ty) add(R.gain(g[1])); for (const f of F) if (f[0] === ty) add(R.loss(f[1])); const top = Math.max(0, ...v); x.l[ty] = top >= R.LUCK() ? [0, 0, 0] : v.map(a => Math.round(Math.max(0, a) * 1000) / 1000); if (top >= R.LUCK()) bad.push([ty, 0, Math.round(top), 'luk']); } return bad;
  }
  // เปิดสมุดด้วยค่าเริ่มเกมพอดีหรือไม่ (บัญชีที่เพิ่งสร้างจริง)
  zero(uid) { const a = this.led(this.srv.S.realm).one.get(uid), b = this.led(this.srv.S.money).one.get(uid); return !!a && !!b && a.w === 'open' && b.w === 'open' && !a.r && !b.r && a.d === '' && b.d === this.T.S0; }
  // เรียกจาก truth.js หลังรู้แล้วว่าเซฟอ่านได้และมีสมุดครบ  o คือเซฟที่แกะแล้ว
  check(uid, o) { try { return this.look(uid, o); } catch (e) { if (!held(e)) { this.err++; this.lastE = String(e && e.message || e).slice(0, 160); } return ''; } }
  look(uid, o) {
    const S = this.srv.S, R = S.realm, M = S.money, I = S.items; if (!this.on || !R || !M || !I || !R.on || !M.on || !I.on || !R.get(uid) || !M.get(uid) || !I.get(uid) || R.isGm(uid)) return ''; const q = this.q(R), now = this.o.now(), cur = this.R.read(o), st = o.step === undefined ? 0 : Number(o.step), at = q.get.get(uid), row = this.good(at); this.n++;
    const z = !at && this.zero(uid), x = row ? row.X : this.blank(), m = row ? row.M : {}, since = row ? row.t : now, late = !at && !z && M.get(uid).first > (M.by.get('born') || 0) + 2 * DAY, bad = [], N = [], W = []; if (!row && !z) for (const k of Object.keys(cur)) { const v = Math.min(cur[k], this.R.cap(k, st)); if (v > 0) m[k] = v; }
    if (this.fq.has(uid)) { const g = this.fq.get(uid); for (const k of Object.keys(g)) if (g[k] > (m[k] || 0)) m[k] = g[k]; this.fq.delete(uid); } const pk = this.scan(uid, x, !row && !z, now), miss = row || z ? this.judge(m, cur, st, x, pk, () => this.given(uid), W) : [], w = {};
    // ค่าที่ยังพิสูจน์ไม่ได้: จำชั้นสูงสุดที่เห็นครั้งแรกกับหัวสมุดของเซฟก้อนนั้นไว้ [เวลา, ตรวจครั้งก่อน, ชั้น, ชุดกับเลขแถวของสมุดสามเล่ม] รายการจ่ายอยู่ในเซฟก้อนเดียวกับผลเสมอ แต่สมุดลงช้ากว่าเซฟได้
    //   จึงจดได้ก็ต่อเมื่อสมุดทั้งสามลงถึงเซฟก้อนนั้นแล้วยังไม่เจอ  ชั้นที่เคยรอพิสูจน์ได้ครบแล้ว ชั้นที่เหลือคือของใหม่ เริ่มรอใหม่  สมุดลงไม่ถึงเกินครึ่งชั่วโมง = ตัดสินไม่ได้ นับเป็น half
    const hd = BOOK.map(([b, k]) => S[k].hd), flat = hd.every(Boolean) ? [].concat(...hd) : [], got = p => p.length < 9 || BOOK.every(([b, k], i) => { const L = S[k], e = L.epOf(uid, L.get(uid), p[3 + 2 * i]); return !!e && e.n >= p[4 + 2 * i]; });
    for (const a of miss) {
      const k = a[0], p = x.w[k], fresh = () => [now, since, a[2]].concat(flat); if (!p || a[1] >= (p[2] || a[2])) { w[k] = fresh(); continue; } const far = now - p[0] >= FAR, ok = got(p); if (now - p[0] < HOLD || (!ok && !far)) { w[k] = p; continue; }
      const top = Math.min(a[2], p[2] || a[2]); m[k] = Math.max(m[k] || 0, top); if (!ok || (a[3] === 'pay' && x.c > p[1] - 600000)) N.push('pow:half'); else bad.push([k, a[1], top, a[3]]); if (a[2] > top) w[k] = fresh();
    } x.w = w; bad.push(...this.lucky(x, W));
    if (late) N.push('pow:new'); if (row && !miss.length && !bad.length && row.x === JSON.stringify(x) && row.m === JSON.stringify(m)) return ''; this.up++; this.save(R, uid, m, x, now, bad, N, late ? st : -1); return bad.length ? 'ผิด' : Object.keys(w).length ? 'รอ' : row ? 'ผ่าน' : 'เริ่ม';
  }
  save(R, uid, m, x, now, bad, N, nw) {
    let tx = 0; const C = N.concat(...bad.map(a => ['pow:bad', 'pow:' + a[0][0] + ':' + a[3]])), q = this.q(R);
    try {
      R.db.exec('BEGIN IMMEDIATE'); tx = 1; q.put.run(uid, JSON.stringify(m), JSON.stringify(x), now);
      if (bad.length || nw >= 0) { let h = (q.last.get(uid) || { h: '' }).h; const row = (w, r) => { h = crypto.createHash('sha1').update(h + '|' + now + '|' + uid + '|' + w + '|' + r).digest('hex').slice(0, 16); q.add.run(now, uid, 'pow.' + w, r, h); }; for (const a of bad.slice(0, 40)) row(a.slice(0, 3).join(','), a[3]); if (nw >= 0) row('new,' + nw, 'new'); } for (const k of C) R.q.cnt.run(k, 1); R.db.exec('COMMIT'); for (const k of C) R.by.set(k, (R.by.get(k) || 0) + 1); if (bad.length && this.who.size < 500) this.who.add(uid);
    } catch (e) { if (tx) try { R.db.exec('ROLLBACK'); } catch (y) { } if (!held(e)) { this.err++; this.lastE = String(e && e.message || e).slice(0, 160); } } // ไฟล์ถูกใช้อยู่: ไม่จดรอบนี้ อ่านจากจุดเดิมใหม่ครั้งหน้า
  }
  // ผู้ดูแลกู้เซฟให้ (money.js เรียกตอนเห็นคำสั่ง svfix) ค่าพลังในเซฟที่กู้ถือว่าพิสูจน์แล้ว: ยกยอดที่พิสูจน์แล้วขึ้นเท่าค่าในเซฟนั้นทันที ไม่ลดค่าไหน  เขียนไม่ได้ตอนนี้ (ยังไม่มีแถว หรือไฟล์ถูกใช้อยู่) ก็จำไว้ใช้ตอนตรวจครั้งหน้า
  //   แบบคืนเฉพาะค่าที่ลดลง (max) เกมเอาค่าที่สูงกว่าทีละชิ้น ชิ้นที่ย้ายความเข้มออกไปแล้วจึงได้ระดับเดิมคืนทั้งที่อีกชิ้นยังถือระดับนั้นอยู่: ชั้นที่ชิ้นนั้นเคยพิสูจน์แล้วเข้ากองกลางหนึ่งชุด
  fixed(uid, o, mode) { try { const g = this.R.read(o), a = this.fq.get(uid) || {}; for (const k of Object.keys(g)) a[k] = Math.max(a[k] || 0, g[k]); if (this.fq.size > 500) this.fq.clear(); this.fq.set(uid, a); const R = this.srv.S.realm, at = this.q(R).get.get(uid), row = this.good(at); if (!row) return; const m = row.M, x = row.X; for (const k of Object.keys(a)) { const s = mode === 'max' ? this.R.slot(k) : null, n = Math.min(m[k] || 0, a[k], 60); if (s && n > 0) { const f = x.f[s] || (x.f[s] = []); for (let i = f.length; i < n; i++) f[i] = 0; for (let i = 0; i < n; i++) f[i]++; } if (a[k] > (m[k] || 0)) m[k] = a[k]; } this.q(R).put.run(uid, JSON.stringify(m), JSON.stringify(x), row.t); this.fq.delete(uid); } catch (e) { if (!held(e)) this.err++; } }
  // ลองกติกากับเรื่องที่รู้คำตอบ ทั้งที่ถูกและที่ต้องฟ้อง
  test() {
    const T = this.T, R = this.R; if (!R || !T || !Array.isArray(T.SK) || T.SK.length < 100 || !T.TP || Object.keys(T.TP).length !== 9 || !Array.isArray(T.EC) || !(R.LUCK() >= 30)) return 'กติกาหรือตารางไม่ครบ'; const J = (m, c, L, st) => { const x = this.blank(); for (const w of L) { const t = R.tok(w[0], w.slice(2)); if (LK(t)) x.t[t] = [[1, 0]]; else x.h[t] = (x.h[t] || 0) + 1; } return this.judge(Object.assign({}, m), c, st === undefined ? 50 : st, x, {}, () => ({ top: {}, ev: [] }), []).map(a => a[0] + a[3]).join(); };
    return J({ 'g.body': 2 }, { 'g.body': 3 }, ['i:pg,body,3,50']) === '' && J({ 'g.body': 2 }, { 'g.body': 3 }, []) === 'g.bodypay' && J({}, { 'g.mind': 99 }, []) === 'g.mindcap' && J({ l: 1 }, { l: 2 }, ['i:pal,2']) === '' && J({}, { 'w.me.a': 2 }, ['i:swu,50', 'i:swu,28']) === '' && J({}, { 'w.me.a': 2 }, ['i:swu,50', 'i:swu,29']) === 'w.me.apay' && J({}, { 'k.fist': 1 }, []) === '' && [.04, .3, .5, .86].every(p => R.gain(p).every((g, j) => g > 0 && R.loss(p)[j] < 0 && p * g + (1 - p) * R.loss(p)[j] < 0)) && R.gain(1).every(g => g === 0) ? '' : 'คิดผิด';
  }
  guards(G) { G.reg({ id: 'pbook_on', sys: 'สมุดค่าพลัง', n: 'กติกาค่าพลังครบและคิดถูก ตารางยอดเปิดอยู่', off: () => { this.on = 0; }, on: () => { this.load(); this.qs = null; this.on = 1; }, chk: () => { const e = this.test(), R = this.srv.S.realm; if (e) return e; if (R && R.on) try { this.q(R).get.get('ลอง'); } catch (x) { return held(x) ? '' : 'อ่านตารางไม่ได้'; } return ''; }, fix: () => { this.load(); this.qs = null; } }); }
  warn() { return (this.who.size ? ['ค่าพลังเพิ่มโดยไม่ได้จ่าย ' + this.who.size + ' บัญชี'] : []).concat(this.err > 20 ? ['สมุดค่าพลังผิดพลาด ' + this.err + ' ครั้ง'] : []); }
  status() { const R = this.srv.S.realm, by = (R && R.by) || new Map(); return { on: this.on, n: this.n, up: this.up, bad: by.get('pow:bad') || 0, half: by.get('pow:half') || 0, new: by.get('pow:new') || 0, err: this.err }; }
}
function start(srv, o) { const P = new PowerBook(srv, o); srv.S.pbook = P; return P; }
module.exports = { PowerBook, start };
