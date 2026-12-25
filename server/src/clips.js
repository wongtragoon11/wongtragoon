'use strict';
// คลังเพลงและคลิปในรถ (รอบ 323 ผู้บงการสั่ง 25 ธ.ค. 2569 18:08 "ต้องเอามาเยอะๆ ... เวลาเขาค้นหามันก็ต้องเจอข้างนอกด้วย แล้วพอใครเจออันไหนปุ๊บมันก็จะเข้าไปอยู่ในคลัง ทุกคนก็เลื่อนฟังได้เลื่อนเจอได้เหมือนกัน")
// เซิร์ฟเวอร์เก็บและตัดสินทั้งหมด (กฎสูงสุดข้อสอง): อะไรอยู่ในคลัง ชื่ออะไร เปิดได้ไหม เครื่องผู้เล่นส่งได้แค่ ขอดู ขอค้น บอกรหัสคลิป และบอกว่าเปิดไม่ได้ ชื่อคลิปมาจาก YouTube เสมอ ไม่เชื่อเครื่องที่ส่ง (เช็คลิสต์ข้อ 101)
// TikTok ไม่มีทางให้ถามว่าคลิปมีจริงหรือชื่ออะไร (รอบ 322 วัดแล้ว 25 ธ.ค. 2569: oembed ตอบ 200 กับรหัสที่ไม่มีจริงด้วย และไม่ส่งชื่อ) จึงใช้ชื่อว่า TikTok ของ ตามด้วยชื่อบัญชีที่ตรวจรูปแล้วเท่านั้น ไม่รับข้อความอิสระ และเอาออกเมื่อสองคนบอกว่าเปิดไม่ได้
// รายการตั้งต้นอยู่ที่ server/rules/clip-seed.tsv (ทำด้วย tools/cliplib.js จากช่องทางการ) ที่เพิ่มทีหลังอยู่ที่ช่อง clip ของฐานข้อมูล ซึ่งไม่มีในกฎฐานข้อมูล เครื่องผู้เล่นจึงอ่านและเขียนตรงๆ ไม่ได้
//   clip/a/{รหัส} คลิปที่เพิ่มทีหลัง  clip/o/{รหัส} ผลตรวจใหม่ของคลิปตั้งต้น (t ชื่อใหม่ at เวลาที่ตรวจ x เลิกใช้เพราะอะไร)  clip/n/{รหัส} จำนวนครั้งที่เปิดในเกม  clip/q/{แฮช} คำที่ค้นข้างนอกแล้ว  clip/b/{รหัส}/{บัญชี} คนที่แจ้ง  clip/d โควตาของวัน
// ข้อกำหนดของ YouTube: ข้อมูลที่อ่านมาเก็บได้ไม่เกิน 30 วันแล้วต้องอ่านใหม่ คลิปที่ตรวจล่าสุดเกิน 29 วันจึงไม่ถูกหยิบให้ใครจนกว่าจะตรวจใหม่ ตัวไล่ตรวจอ่านใหม่ทีละ 50 คลิป เริ่มเมื่ออายุ 20 วัน
const fs = require('fs'), path = require('path'), R = require('./clip-rules');
const { DAY, KEY } = R, PLT = 6 * 3600000, C9 = new Set(R.CATS.map(c => c[0]).filter(c => !R.LIVE.has(c) && c !== 'sh' && c !== 'tt')), HIDE = 29 * DAY, OLD = 20 * DAY, QKEEP = 30 * DAY, BLK = 60, YT = 'https://www.googleapis.com/youtube/v3/';
const LIM = { q: [2, 30], find: [0.5, 8], out: [1 / 30, 3], add: [0.2, 8], bad: [0.1, 6], rep: [1 / 60, 3], fz: [3, 6] }; // [ต่อวินาที, สะสมได้] ต่อคน (fz เทียบคำใกล้เคียง ทั้งเกมรวมกัน เพราะแพงกว่าค้นปกติสิบเท่า)
const MAX = { row: 30, page: 20, out: 95, outU: 12, addU: 150, badU: 40, repU: 10, unit: 2500, lib: 80000, rep: 3 }; // out ค้นข้างนอกทั้งเกมต่อวัน (YouTube ให้ 100) outU ต่อคน addU เพิ่มต่อคนต่อวัน badU แจ้งแล้วถามที่มาต่อคนต่อวัน unit หน่วยข้อมูลที่เซิร์ฟเวอร์ใช้เองต่อวัน (YouTube ให้ 10,000) rep คนแจ้งกี่คนจึงซ่อนคลิปที่ผู้เล่นเจอเอง (คลิปจากช่องทางการ ซ่อนได้เฉพาะเจ้าของเกม คนกลั่นแกล้งหลายบัญชีลบเพลงดังไม่ได้) repU แจ้งต่อคนต่อวัน
const TTU = /^[A-Za-z0-9_][A-Za-z0-9_.]{1,23}$/, num = v => typeof v === 'number' && Number.isFinite(v), int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, h32 = (s, h) => { for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }, qKey = s => h32(s, 2166136261).toString(36) + h32(s, 97531).toString(36);
const THAI = new Set(['lt', 'str', 'rock', 'rap', 'life', 'dance']), SONG = new Set([...Object.values(R.KIND)]), rd = v => { if (typeof v !== 'string') return v && typeof v === 'object' ? v : null; try { const j = JSON.parse(v); return j && typeof j === 'object' ? j : null; } catch (e) { return null; } };
// ตัวค้น: ชื่อกับช่องของทุกคลิปต่อกันเป็นข้อความเดียว (s) p ตำแหน่งเริ่มของแต่ละคลิป k รหัส  หาตำแหน่งแล้วย้อนหาคลิปด้วยการแบ่งครึ่ง
const mkI = () => ({ s: '\n', p: [], k: [], q: [], n: 1 }), addI = (I, k, x) => { const z = R.bare(x.t) + '\u0001' + R.bare(x.c) + '\n'; I.p.push(I.n); I.k.push(k); I.q.push(z); I.n += z.length; }, endI = I => { if (I.q.length) { I.s += I.q.join(''); I.q = []; } }, atI = (I, pos) => { let a = 0, b = I.p.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (I.p[m] <= pos) a = m; else b = m - 1; } return a; };
const mix = a => { a |= 0; a ^= a >>> 16; a = Math.imul(a, 0x45d9f3b); a ^= a >>> 16; a = Math.imul(a, 0x45d9f3b); a ^= a >>> 16; return a >>> 0; }; // เลขสุ่มที่คิดซ้ำได้เท่าเดิมเสมอ

class Clips {
  constructor(srv, o) {
    this.srv = srv; this.o = Object.assign({ seed: path.join(__dirname, '..', 'rules', 'clip-seed.tsv'), chan: path.join(__dirname, '..', 'rules', 'clip-channels.json'), key: undefined, owner: '', file: '', every: 60000, step: 1000, fetch: (u, x) => fetch(u, x), net: true, log: () => { } }, o); this.now = () => srv.o.now();
    this.A = new Map(); this.C = new Map(); this.tk = new Map(); this.cnt = { feed: 0, find: 0, none: 0, out: 0, hitq: 0, add: 0, no: 0, dead: 0, bad: 0, rep: 0, play: 0, slow: 0, ref: 0, auto: 0 }; this.err = 0; this.lastE = ''; this.at = Date.now(); this.chL = []; this.ci = 0; this.hitT = 0; this.offT = 0; this.busy = 0; this.uDay = new Map(); this.pend = new Map(); this.hits = []; this.seedN = 0; this.I = [mkI(), mkI()]; this.cg = new Map(); this.up = 0; this.ldN = 0; this.topT = 0; this.wait = null; this.net0 = this.o.net; this.swV = null;
  }
  oops(e) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); this.o.log('คลังเพลงผิดพลาด', this.lastE); }
  put(ops) { if (ops.length) this.srv.engine.write(null, ops, { admin: true }); }
  take(k, u) { const L = LIM[k], id = k + '|' + u, now = Date.now(); let q = this.tk.get(id); if (!q) this.tk.set(id, q = { n: L[1], t: now }); q.n = Math.min(L[1], q.n + Math.max(0, now - q.t) * L[0] / 1000); q.t = now; if (q.n < 1) { this.cnt.slow++; return false; } q.n--; return true; }

  // ---------- ของในคลัง ----------
  // เปิดคลังทีละพันบรรทัด คั่นด้วยงานของคนอื่น ผู้เล่นที่ต่ออยู่จึงไม่สะดุดแม้คลังมีหลายหมื่นคลิป (วัดจริงดูรายงานรอบ) ระหว่างเปิดยังไม่เสร็จ คำขอรอผลได้
  load() { if (this.wait) return this.wait; this.wait = this.load9().then(() => { this.ldN = 0; }, e => { this.oops(e); this.up = 0; this.ldN++; }).finally(() => { this.wait = null; }); return this.wait; }
  async load9() {
    const nap = () => new Promise(r => setImmediate(r)), cg = new Map(), A = new Map(), C = new Map(R.CATS.map(c => [c[0], []])), I = [mkI(), mkI()], tx = await fs.promises.readFile(this.o.seed, 'utf8'); let i = tx.indexOf('\n'), n = 0; const H = JSON.parse(tx.slice(0, i)), ch = H.ch, at = H.at; if (!Array.isArray(ch) || !num(at)) throw new Error('รายการตั้งต้นของคลังเพลงผิดรูป');
    for (i++; i < tx.length;) { for (let c = 0; c < this.o.step && i < tx.length; c++) { let e = tx.indexOf('\n', i); if (e < 0) e = tx.length; const r = tx.slice(i, e).split('\t'); i = e + 1; const k = r[0]; if (r.length !== 7 || !KEY.test(k) || !r[1] || A.has(k)) continue; const x = { t: r[1], c: ch[+r[2]] || '', d: +r[3] || 0, g: r[4].split(','), w: +r[5] || 0, p: +r[6] || 0, at, by: 0, n: 0, tt: k[0] === 't' }; A.set(k, x); for (const g of x.g) { const L = C.get(g); if (L) L.push(k); } if (SONG.has(x.g[0])) { let z = cg.get(x.c); if (!z) cg.set(x.c, z = {}); z[x.g[0]] = (z[x.g[0]] || 0) + 1; } addI(I[0], k, x); n++; } await nap(); }
    endI(I[0]); await nap(); this.chLoad(); const v = this.srv.store.get(['clip']) || {}, a = v.a || {}, o = v.o || {}, N = v.n || {}, S = []; let c = 0;
    for (const k of Object.keys(a)) { if (++c % this.o.step === 0) await nap(); const x = this.fix(a[k]); if (!KEY.test(k) || !x || A.has(k)) continue; x.tt = k[0] === 't'; A.set(k, x); S.push([k, x]); }
    for (const k of Object.keys(o)) { const x = A.get(k), y = rd(o[k]); if (x && !x.by && y && num(y.at) && y.at > x.at) { x.at = y.at; if (typeof y.t === 'string' && y.t) x.t = R.safe(y.t, 90); if (y.x) x.x = String(y.x).slice(0, 10); } } await nap();
    for (const k of Object.keys(N)) { const x = A.get(k); if (x && int(N[k], 0, 1e9)) x.n = N[k]; }
    S.sort((x, y) => x[1].s - y[1].s); for (const [k, x] of S) this.shelf(C, I[1], k, x); this.A = A; this.C = C; this.I = I; this.cg = new Map([...cg].map(([c, z]) => [c, Object.keys(z).sort((x, y) => z[y] - z[x])[0]])); this.seedN = n; this.hits = typeof v.h === 'string' ? v.h.split(',').filter(k => A.has(k)) : []; this.setHit(); this.topT = 0; this.up = 1;
  }
  chLoad() { try { const c = rd(fs.readFileSync(this.o.chan, 'utf8')); this.chL = Array.isArray(c.day) ? c.day.filter(x => x && /^UC[\w-]{22}$/.test(x.id) && R.KIND[x.k]) : []; if (this.o.key === undefined) this.o.key = typeof c.key === 'string' ? c.key : ''; } catch (e) { this.chL = []; if (this.o.key === undefined) this.o.key = ''; } }
  fix(v) { const x = rd(v); return x && typeof x.t === 'string' && x.t && num(x.at) ? { t: R.safe(x.t, 90), c: R.safe(x.c, 40), d: int(x.d, 0, 90000) ? x.d : 0, g: String(x.g || '').split(',').filter(g => R.CNAME[g] && !R.LIVE.has(g)), w: num(x.w) ? x.w : 0, p: num(x.p) ? x.p : 0, at: x.at, by: x.by === 2 ? 2 : 1, n: 0, s: num(x.s) ? x.s : x.at, x: x.x ? String(x.x).slice(0, 10) : undefined } : null; }
  ok(x) { return !!x && !x.x && (x.tt || this.now() - x.at < HIDE); } // tt = TikTok ไม่มีข้อมูลที่อ่านมาจากบริการของใคร จึงไม่มีวันหมดอายุ
  // วางคลิปที่เพิ่มทีหลังขึ้นชั้น: หน้าสุดของหมวด และในตัวค้นชุดที่สอง (ชุดแรกคือรายการตั้งต้น ไม่ต้องสร้างใหม่)
  shelf(C, I, k, x) { for (const g of x.g) { const L = C.get(g); if (L) L.unshift(k); } if (x.by === 1) { C.get('new').unshift(k); } addI(I, k, x); endI(I); }
  // ฮิตตอนนี้ = อันดับเพลงของ YouTube ในไทยที่อ่านใหม่ทุก 6 ชั่วโมง ต่อด้วยเพลงไทยที่ออกไม่เกิน 120 วัน คนดูต่อวันมากมาก่อน
  setHit() { const day = Math.floor(this.now() / DAY), H = this.hits.filter(k => this.ok(this.A.get(k))), hs = new Set(H), Z = []; for (const [k, x] of this.A) if (x.p && day - x.p <= 120 && x.d >= 100 && x.d <= 660 && !hs.has(k) && this.ok(x) && x.g.some(g => THAI.has(g))) Z.push([k, x.w / Math.max(3, day - x.p)]); Z.sort((a, b) => b[1] - a[1]); this.C.set('hit', H.concat(Z.slice(0, Math.max(0, 200 - H.length)).map(e => e[0]))); this.hitD = day; }
  setTop() { const t = Date.now(); if (this.topT && t - this.topT < 60000) return; this.topT = t; const L = []; for (const [k, x] of this.A) if (x.n > 0) L.push([k, x.n]); L.sort((a, b) => b[1] - a[1]); this.C.set('top', L.slice(0, 300).map(e => e[0])); }
  row(k) { const x = this.A.get(k); return [k, x.t, x.c, x.d]; }
  cats() { this.setTop(); return R.CATS.map(([k, t]) => [k, t, (this.C.get(k) || []).length]).filter(c => c[2] > 0); }
  // ลำดับของแต่ละคนไม่เหมือนกัน (sd) สลับภายในช่วงละ 60 คลิป คลิปดังจึงมาก่อนเสมอ เซิร์ฟเวอร์ไม่ต้องจำอะไร
  // เลขประจำตัวของคลิปในหมวดนับจากท้ายหมวด (คลิปใหม่เข้าหน้าหมวดเท่านั้น เลขเดิมจึงชี้คลิปเดิมตลอด) ลำดับในช่วงเรียงตามเลขสุ่มของแต่ละคลิป มีคลิปใหม่แทรก ลำดับของคลิปเดิมไม่เปลี่ยน คนที่ฟังค้างอยู่จึงไม่ได้ซ้ำและไม่ข้าม (B323-03)
  // p เลขของคลิปที่ฟังแล้วล่าสุด (-1 = เริ่มจากหน้าสุด)  nx เลขที่ใช้ขอหน้าถัดไป (-1 = ครบหมวดแล้ว)
  feed(g, sd, p, n) {
    if (g === 'top') this.setTop(); const L = this.C.get(g) || [], N = L.length, out = [], flat = g === 'new' || !sd, top = p < 0 || p >= N; const ord = b => { const m = Math.min(BLK, N - b * BLK), A = Array.from({ length: m }, (_, j) => j); if (flat) return A.reverse(); const s = mix(sd ^ Math.imul(b + 1, 2654435761)), K = A.map(j => mix(s + j)); return A.sort((x, y) => K[x] - K[y] || x - y); };
    let b = Math.floor((top ? N - 1 : p) / BLK), O = N ? ord(b) : [], i = top ? 0 : O.indexOf(p - b * BLK) + 1, last = top ? -1 : p; while (b >= 0 && out.length < n) { if (i >= O.length) { if (--b >= 0) { O = ord(b); i = 0; } continue; } last = b * BLK + O[i++]; const k = L[N - 1 - last]; if (this.ok(this.A.get(k))) out.push([...this.row(k), last]); }
    this.cnt.feed++; return { ok: 1, L: out, nx: b > 0 || (b === 0 && i < O.length) ? last : -1, tot: N };
  }
  // ค้นในคลัง: ทุกคำต้องอยู่ในชื่อหรือช่อง ไม่สนวรรค ตัวเล็กตัวใหญ่ และวรรณยุกต์ ไม่เจอเลยจึงเทียบทีละสามตัวอักษร (พิมพ์ผิดเล็กน้อยก็ยังเจอ)
  find(q) {
    let W = R.words(q); if (W.length > 1 && W[0] === 'เพลง') W = W.slice(1); const all = W.join(''); if (all.length < 2) return { w: 'q' }; const hit = new Map(), key = W.slice().sort((a, b) => b.length - a.length)[0]; let fz = 0;
    const scan = (w, need) => { for (const I of this.I) { const S = I.s; let i = S.indexOf(w), c = 0; while (i >= 0 && c++ < 3000) { const j = atI(I, i), a = I.p[j], e = S.indexOf('\n', a), z = S.slice(a, e), k = I.k[j]; if (!hit.has(k) && need.every(x => z.includes(x))) { const x = this.A.get(k); if (this.ok(x)) { const t = z.slice(0, z.indexOf('\u0001')); hit.set(k, (t === all ? 90 : t.startsWith(all) ? 46 : t.includes(all) ? 40 : 0) + (t.startsWith(key) ? 6 : 0) + Math.log10(x.w + 10) * 3 + Math.min(12, x.n) - Math.min(12, t.length / 8) - (x.d > 1200 && !/รวม|อัลบั้ม|คอนเสิร์ต/.test(all) ? 10 : 0)); } } i = S.indexOf(w, e); } } };
    scan(key, W); if (!hit.size && /^เพลง../.test(all)) { const b = all.slice(4); scan(b, [b]); }
    if (!hit.size && all.length >= 6 && this.take('fz', '')) { fz = 1; const G = [...new Set(Array.from({ length: all.length - 2 }, (_, i) => all.slice(i, i + 3)))], st = Math.max(1, Math.ceil(G.length / 10)), T = G.filter((_, i) => i % st === 0), lim = Math.ceil(T.length * 0.6); for (const I of this.I) { const V = new Map(); for (const g of T) { let i = I.s.indexOf(g), c = 0; while (i >= 0 && c++ < 500) { const j = atI(I, i); V.set(j, (V.get(j) || 0) + 1); i = I.s.indexOf(g, I.s.indexOf('\n', i)); } } for (const [j, m] of V) if (m >= lim) { const k = I.k[j], x = this.A.get(k); if (this.ok(x)) hit.set(k, m / T.length * 50 + Math.log10(x.w + 10)); } } }
    this.cnt.find++; if (!hit.size) this.cnt.none++; const L = [...hit].sort((a, b) => b[1] - a[1]).slice(0, MAX.row).map(e => this.row(e[0])); return { ok: 1, fz, ex: !fz && L.length && R.bare(L[0][1]).includes(all) ? 1 : 0, L }; // ex = มีชื่อตรงกับที่พิมพ์แล้ว เกมไม่ต้องใช้โควตาค้นข้างนอกเอง
  }

  // ---------- ข้างนอก (YouTube ผ่านบริการข้อมูลทางการ) ----------
  day() { const d = new Date(this.now() - 8 * 3600000).toISOString().slice(0, 10); if (!this.D || this.D.d !== d) { const v = this.srv.store.get(['clip', 'd']); this.D = v && v.d === d ? { d, s: int(v.s, 0, 1e6) ? v.s : 0, u: int(v.u, 0, 1e7) ? v.u : 0 } : { d, s: 0, u: 0 }; this.uDay.clear(); } return this.D; } // วันของโควตา YouTube ตัดที่เที่ยงคืนฝั่งแปซิฟิก
  uT(u) { this.day(); let x = this.uDay.get(u); if (!x) this.uDay.set(u, x = { o: 0, a: 0, b: 0, r: 0 }); return x; }
  async get(u) { if (!this.o.net) return { st: 0, j: null }; const c = new AbortController(), t = setTimeout(() => c.abort(), 9000); try { const r = await this.o.fetch(u, { signal: c.signal, headers: { Accept: 'application/json' } }); let j = null; try { j = await r.json(); } catch (e) { } return { st: r.status, j }; } catch (e) { return { st: 0, j: null }; } finally { clearTimeout(t); } }
  async yt(p, q) {
    if (!this.o.net || !this.o.key || this.now() < this.offT) return null; const D = this.day(); if (p === 'search' ? D.s >= MAX.out : D.u >= MAX.unit) return null; if (p === 'search') D.s++; else D.u++; this.put([{ p: ['clip', 'd'], v: { d: D.d, s: D.s, u: D.u } }]);
    const r = await this.get(YT + p + '?' + new URLSearchParams(Object.assign({ key: this.o.key }, q))); if (r.st === 200 && r.j) return r.j;
    const w = JSON.stringify((r.j && r.j.error) || {}); if (/quota|rateLimit|dailyLimit/i.test(w)) { if (p === 'search') D.s = MAX.out; else this.offT = this.now() + 1800000; this.put([{ p: ['clip', 'd'], v: { d: D.d, s: D.s, u: D.u } }]); } else if (r.st) this.oops('YouTube ตอบ ' + r.st + ' ' + p); return null;
  }
  // อ่านรายละเอียดจริงของคลิปไม่เกิน 50 ตัว คืน Map รหัส ไป {w เหตุที่ใช้ไม่ได้} หรือข้อมูล  null = ถามไม่ได้ตอนนี้
  async info(vs) {
    const j = await this.yt('videos', { part: 'snippet,contentDetails,status,statistics', id: vs.join(','), maxResults: 50, fields: 'items(id,snippet(title,channelTitle,categoryId,liveBroadcastContent,publishedAt),contentDetails(duration,regionRestriction,contentRating(ytRating)),status(embeddable,privacyStatus,uploadStatus),statistics(viewCount))' }); if (!j || !Array.isArray(j.items)) return null;
    const M = new Map(vs.map(v => [v, { w: 'gone' }])); for (const x of j.items) { if (!M.has(x.id)) continue; const w = R.unusable(x), n = x.snippet || {}, raw = String(n.title || ''), d = R.sec((x.contentDetails || {}).duration); M.set(x.id, w ? { w } : R.nasty(raw) ? { w: 'no' } : { raw, t: R.title(raw), c: R.safe(n.channelTitle, 40), d, w9: +((x.statistics || {}).viewCount) || 0, p: Math.floor(Date.parse(n.publishedAt) / DAY) || 0, yc: +n.categoryId || 0 }); } return M;
  }
  // ถามทางที่ไม่ใช้กุญแจ (oEmbed ทางการของ YouTube) ใช้เมื่อถามทางหลักไม่ได้
  async oem(k) { const r = await this.get('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + k.slice(1))); if (r.st === 401 || r.st === 403) return { w: 'noembed' }; if (r.st === 404 || r.st === 400) return { w: 'gone' }; if (r.st !== 200 || !r.j) return null; const raw = String(r.j.title || ''), t = R.title(raw); if (R.nasty(raw)) return { w: 'no' }; return t ? { raw, t, c: R.safe(r.j.author_name, 40), d: 0, w9: 0, p: 0, yc: 0 } : { w: 'gone' }; }
  // หมวดของคลิปที่ผู้เล่นเจอเอง: มาจากช่องที่คลังรู้จักและยาวแบบเพลงเต็ม ได้หมวดของช่องนั้น นอกนั้นอยู่ในหมวด ที่ผู้เล่นเพิ่งเจอ กับตัวค้น
  gOf(k, i) { if (k[0] === 't') return ['tt']; if (i.d > 0 && i.d <= 75) return ['sh']; const g = this.cg.get(i.c); return g && i.d >= 100 && i.d <= 660 && !R.NOTSONG.test(i.raw || i.t) ? [g] : []; }
  pack(x) { return JSON.stringify({ t: x.t, c: x.c, d: x.d, g: x.g.join(','), w: x.w, p: x.p, at: x.at, s: x.s, by: x.by, x: x.x }); } // หนึ่งคลิปหนึ่งแถว
  join(k, i, by, g) {
    const o = this.A.get(k), t = this.now(); if (o && !o.x) return k; if (this.A.size >= MAX.lib) { if (by !== 1) return ''; let a = null; for (const [q, x] of this.A) if (x.by === 1 && !x.n && (!a || x.s < a[1])) a = [q, x.s]; if (!a) return ''; this.A.delete(a[0]); this.put([{ p: ['clip', 'a', a[0]], v: null }]); }
    const x = { t: i.t, c: i.c, d: i.d, g: g || this.gOf(k, i), w: i.w9, p: i.p, at: t, s: t, by, n: o ? o.n : 0, tt: k[0] === 't' }; this.A.set(k, x); this.shelf(this.C, this.I[1], k, x); this.put([{ p: ['clip', 'a', k], v: this.pack(x) }, { p: ['clip', 'o', k], v: null }]); if (by === 1) this.cnt.add++; else this.cnt.auto++; return k;
  }
  drop(k, w) { const x = this.A.get(k); if (!x || x.x) return; x.x = w; this.cnt.dead++; if (x.by) this.put([{ p: ['clip', 'a', k], v: this.pack(x) }]); else this.put([{ p: ['clip', 'o', k], v: JSON.stringify({ at: this.now(), x: w }) }]); }
  // ค้นข้างนอก: คำเดิมที่เคยค้นใน 30 วันไม่ค้นซ้ำ ผลทุกคลิปที่เปิดได้เข้าคลังทันที
  async out(u, q) {
    const W = R.words(q); if (!W.length) return { w: 'q' }; const s = W.join(' ').slice(0, 60), h = qKey(s), o = this.srv.store.get(['clip', 'q', h]), t = this.now(); if (o && num(o.t) && t - o.t < QKEEP && typeof o.v === 'string') { this.cnt.hitq++; const L = o.v.split(',').filter(k => this.ok(this.A.get(k))); if (L.length || t - o.t < DAY) return { ok: 1, L: L.map(k => this.row(k)), old: 1 }; }
    if (!this.o.net || !this.o.key) return { w: 'net' }; if (this.pend.has(h)) return this.pend.get(h); const D = this.day(), z = this.uT(u); if (D.s >= MAX.out) return { w: 'quota' }; if (z.o >= MAX.outU) return { w: 'mine' }; z.o++;
    const job = (async () => {
      const j = await this.yt('search', { part: 'id', type: 'video', videoEmbeddable: 'true', videoSyndicated: 'true', maxResults: 25, safeSearch: 'moderate', regionCode: 'TH', relevanceLanguage: 'th', q: R.safe(q, 80), fields: 'items(id/videoId)' }); if (!j || !Array.isArray(j.items)) { z.o--; return { w: this.day().s >= MAX.out ? 'quota' : 'net' }; } this.cnt.out++;
      const vs = [...new Set(j.items.map(x => x && x.id && x.id.videoId).filter(v => R.ID.y.test(v)))], miss = vs.filter(v => !this.ok(this.A.get('y' + v))), M = miss.length ? await this.info(miss) : new Map(); if (!M) return { w: 'net' };
      const L = []; for (const v of vs) { const k = 'y' + v, i = M.get(v); if (this.ok(this.A.get(k))) L.push(k); else if (i && !i.w && i.t && this.join(k, i, 1)) L.push(k); } this.put([{ p: ['clip', 'q', h], v: { t, v: L.join(',') } }]); return { ok: 1, L: L.map(k => this.row(k)) };
    })().catch(e => { this.oops(e); return { w: 'net' }; }).finally(() => this.pend.delete(h)); this.pend.set(h, job); return job;
  }
  // เปิดจากลิงก์ หรือเปิดคลิปที่คลังยังไม่รู้จัก: ถามที่มาก่อนว่ามีจริงและฝังได้ แล้วจึงเข้าคลัง
  async add(u, k, c) {
    const x = this.A.get(k); if (this.ok(x)) return { ok: 1, r: this.row(k) }; if (x && (x.x === 'no' || x.x === 'rep')) return { w: 'no' }; const z = this.uT(u); if (z.a >= MAX.addU) return { w: 'mine' };
    if (k[0] === 't') { if (typeof c !== 'string' || !TTU.test(c) || R.nasty(c)) return { w: 'bad' }; if (x && x.x) { const b = this.srv.store.get(['clip', 'b', k]); if (b && Object.keys(b).length) return { w: 'gone' }; } z.a++; return this.join(k, { t: 'TikTok ของ ' + c, c, d: 0, w9: 0, p: 0 }, 1) ? { ok: 1, r: this.row(k), nu: 1 } : { w: 'full' }; }
    if (this.pend.has(k)) return this.pend.get(k); z.a++;
    const job = (async () => { const M = await this.info([k.slice(1)]), i = (M && M.get(k.slice(1))) || await this.oem(k); if (!i) return { w: 'net' }; if (i.w) { if (i.w === 'no') this.cnt.no++; if (x) this.drop(k, i.w); return { w: i.w }; } return this.join(k, i, 1) ? { ok: 1, r: this.row(k), nu: 1 } : { w: 'full' }; })().catch(e => { this.oops(e); return { w: 'net' }; }).finally(() => this.pend.delete(k)); this.pend.set(k, job); return job;
  }
  play(u, k) { const x = this.A.get(k); if (!this.ok(x)) return { w: 'who' }; const id = u + k, t = Date.now(), L = this.pl || (this.pl = new Map()); const r = { ok: 1, g: x.g.find(g => C9.has(g)) || '' }; if (L.has(id) && t - L.get(id) < PLT) return r; L.delete(id); L.set(id, t); if (L.size > 20000) for (const a of L.keys()) { L.delete(a); if (L.size <= 19000) break; } x.n++; this.cnt.play++; this.put([{ p: ['clip', 'n', k], v: x.n }]); return r; }
  // เครื่องผู้เล่นบอกว่าเปิดไม่ได้: ไม่เชื่อทันที ถามที่มาเอง หายจริงจึงเอาออก
  async bad(u, k) {
    const x = this.A.get(k); if (!this.ok(x)) return { ok: 1 }; this.cnt.bad++; if (k[0] === 't') { this.put([{ p: ['clip', 'b', k, u], v: this.now() }]); if (Object.keys(this.srv.store.get(['clip', 'b', k]) || {}).length >= 2) this.drop(k, 'gone'); return { ok: 1, x: x.x ? 1 : 0 }; }
    const z = this.uT(u), t = this.now(); if ((x.bt && t - x.bt < 600000) || z.b >= MAX.badU || !this.o.net) return { ok: 1 }; x.bt = t; z.b++; const M = await this.info([k.slice(1)]), i = (M && M.get(k.slice(1))) || await this.oem(k); if (i && i.w) { this.drop(k, i.w); return { ok: 1, x: 1 }; } return { ok: 1 };
  }
  rep(u, k) { const x = this.A.get(k); if (!this.ok(x)) return { w: 'who' }; const z = this.uT(u); if (z.r >= MAX.repU) return { w: 'mine' }; z.r++; this.put([{ p: ['clip', 'b', k, u], v: this.now() }]); this.cnt.rep++; const n = Object.keys(this.srv.store.get(['clip', 'b', k]) || {}).length; if (u === this.o.owner || (x.by === 1 && n >= MAX.rep)) this.drop(k, 'rep'); return { ok: 1, x: x.x ? 1 : 0 }; }

  // ---------- งานเบื้องหลัง นาทีละเรื่องเดียว ----------
  async chart() { const j = await this.yt('videos', { part: 'id', chart: 'mostPopular', regionCode: 'TH', videoCategoryId: '10', maxResults: 50, fields: 'items(id)' }); if (!j || !Array.isArray(j.items)) return; const vs = j.items.map(x => x.id).filter(v => R.ID.y.test(v)), miss = vs.filter(v => !this.ok(this.A.get('y' + v))), M = miss.length ? await this.info(miss) : new Map(); if (!M) return; const L = []; for (const v of vs) { const k = 'y' + v, i = M.get(v); if (this.ok(this.A.get(k)) || (i && !i.w && i.t && i.d >= 75 && this.join(k, i, 2, ['str']))) L.push(k); } if (L.length >= 5) { this.hits = L; this.put([{ p: ['clip', 'h'], v: L.join(',') }]); } this.setHit(); }
  async fresh(c) { const j = await this.yt('playlistItems', { part: 'contentDetails', playlistId: 'UULF' + c.id.slice(2), maxResults: 50, fields: 'items(contentDetails(videoId))' }); if (!j || !Array.isArray(j.items)) return; const vs = j.items.map(x => x && x.contentDetails && x.contentDetails.videoId).filter(v => R.ID.y.test(v) && !this.A.has('y' + v)); if (!vs.length) return; const M = await this.info(vs); if (!M) return; for (const [v, i] of M) { if (i.w || !i.t) continue; const g = R.cats(c.k, i.d, i.raw, i.yc); if (g.length && (i.w9 >= 20000 || i.d <= 660) && g[0] !== 'sh') this.join('y' + v, i, 2, g); } }
  async again(L) { const M = await this.info(L.map(k => k.slice(1))); if (!M) return; const t = this.now(), ops = []; for (const k of L) { const i = M.get(k.slice(1)), x = this.A.get(k); if (!x) continue; if (i.w || !i.t) { this.drop(k, i.w || 'gone'); continue; } x.at = t; x.t = i.t; x.w = i.w9 || x.w; this.cnt.ref++; if (x.by) ops.push({ p: ['clip', 'a', k], v: this.pack(x) }); else ops.push({ p: ['clip', 'o', k], v: JSON.stringify({ at: t, t: x.t }) }); } this.put(ops); }
  // สวิตช์ใน judge.json ของเครื่อง (ช่อง clips) มีผลใน 1 นาทีโดยไม่ต้องเริ่มบริการใหม่: 0 ปิดคลัง เกมกลับไปใช้ทางเดิม  1 มีแต่คลัง ไม่ถามข้างนอก  2 หรือไม่ใส่ ทำงานเต็ม
  sw() { if (!this.o.file) return; let v = null; try { const j = JSON.parse(fs.readFileSync(this.o.file, 'utf8')); if (j && [0, 1, 2].includes(j.clips)) v = j.clips; } catch (e) { } if (v === this.swV) return; this.swV = v; this.o.net = v === null ? this.net0 : v === 2; if (v === 0) { if (this.srv.S.clips === this) this.srv.S.clips = null; } else if (!this.srv.S.clips) this.srv.S.clips = this; this.o.log('คลังเพลงเปลี่ยนตามสวิตช์', v); }
  async tick() {
    this.at = Date.now(); this.sw(); if (this.busy) return; this.busy = this.at; try {
      if (!this.up) { await this.load(); return; }
      const t = this.now(); if (t - (this.swT || 0) > 600000) { this.swT = t; for (const [k, q] of this.tk) if (this.at - q.t > 900000) this.tk.delete(k); }
      if (!this.o.net) return; if (t - this.hitT > 6 * 3600000) { this.hitT = t; await this.chart(); return; }
      const L = []; for (const [k, x] of this.A) if (k[0] === 'y' && !x.x && t - x.at > OLD) L.push([k, x.at]); if (L.length) { L.sort((a, b) => a[1] - b[1]); await this.again(L.slice(0, 50).map(e => e[0])); return; }
      if (this.chL.length && t - (this.frT || 0) > DAY / this.chL.length) { this.frT = t; await this.fresh(this.chL[this.ci++ % this.chL.length]); }
    } catch (e) { this.oops(e); } finally { this.busy = 0; }
  }
  arm() { clearInterval(this.iv); this.at = Date.now(); this.iv = setInterval(() => { this.tick(); }, this.o.every); this.iv.unref(); }
  stop() { clearInterval(this.iv); }

  // คำสั่งเดียวจากเครื่องผู้เล่น คืนผลหรือสัญญาของผล {ok:1,...} หรือ {w:เหตุ}
  op(c, m) {
    const u = c.auth && c.auth.uid; if (!u) return { w: 'auth' }; if (!this.take('q', u)) return { w: 'slow' }; if (!this.up) return this.load().then(() => (this.up ? this.op9(u, m) : { w: 'net' })); return this.op9(u, m);
  }
  op9(u, m) {
    const a = m.a; if (a === 'cats') return { ok: 1, L: this.cats(), n: this.A.size }; if (a === 'feed') return typeof m.g === 'string' && R.CNAME[m.g] && int(m.p, -1, 1e6) ? this.feed(m.g, int(m.sd, 0, 4294967295) ? m.sd : 0, m.p, int(m.n, 1, MAX.page) ? m.n : MAX.page) : { w: 'bad' };
    if (a === 'find' || a === 'out') { if (typeof m.q !== 'string' || !m.q.trim() || m.q.length > 200) return { w: 'q' }; if (!this.take(a, u)) return { w: 'slow' }; return a === 'find' ? this.find(m.q) : this.out(u, m.q); }
    const k = m.k; if (typeof k !== 'string' || !KEY.test(k)) return { w: 'bad' }; if (a === 'play') return this.play(u, k); if (a !== 'add' && a !== 'bad' && a !== 'rep') return { w: 'bad' }; if (!this.take(a, u)) return { w: 'slow' }; return a === 'add' ? this.add(u, k, m.c) : a === 'bad' ? this.bad(u, k) : this.rep(u, k);
  }
  seeds() { let n = 0; for (const x of this.A.values()) if (!x.by) n++; return n; } // นับเฉพาะรายการตั้งต้น คลิปที่ผู้เล่นเจอมีมากแค่ไหนก็บังการหายไม่ได้
  // หน้าสถานะเปิดได้ทุกคน มีแต่จำนวน
  status() { const D = this.day(), t = this.now(); let old = 0, hid = 0; for (const x of this.A.values()) if (!x.x && !x.tt) { const a = t - x.at; if (a > old) old = a; if (a >= HIDE) hid++; } return Object.assign({ on: this.iv ? 1 : 0, up: this.up, n: this.A.size, seed: this.seedN, hid, old: Math.floor(old / DAY), key: this.o.key ? 1 : 0, s: D.s, u: D.u, hits: this.hits.length, err: this.err }, this.cnt); }
  guards(G) {
    G.reg({ id: 'clip_tick', sys: 'คลังเพลง', n: 'ตัวเติมและตรวจคลังยังเดินอยู่ ไม่ค้างกลางงาน', chk: () => (Date.now() - this.at > this.o.every * 4 + 5000 ? 'ตัวเติมคลังหยุดเดิน' : this.busy && Date.now() - this.busy > 180000 ? 'งานเติมคลังค้าง' : ''), fix: () => { this.busy = 0; this.arm(); } });
    G.reg({ id: 'clip_lib', sys: 'คลังเพลง', n: 'คลิปในคลังครบตามรายการตั้งต้น ตัวค้นตรงกับคลัง', chk: () => { if (this.wait && !this.ldN) return ''; if (!this.up) return 'คลังยังไม่เปิด'; if (!this.seedN || this.seeds() !== this.seedN) return 'คลิปในคลังหาย'; const I = this.I[0], J = this.I[1]; if (I.k.length !== this.seedN || I.s.length !== I.n || J.s.length !== J.n || J.k.length !== J.p.length) return 'ตัวค้นไม่ตรงกับคลัง'; return this.tk.size > 50000 ? 'ที่จำไว้โตเกิน' : ''; }, fix: () => { if (this.tk.size > 50000) { this.tk.clear(); if (this.up && this.seeds() === this.seedN) return; } this.load(); }, off: () => { if (this.srv.S.clips === this) this.srv.S.clips = null; }, on: () => { this.srv.S.clips = this; this.ldN = 0; this.load(); } }); // ซ่อมไม่หาย (ไฟล์รายการเสียหรือหาย) ปิดคลังไว้ก่อน เกมกลับไปใช้ทางเดิมของเพลงในรถเอง ลองเปิดใหม่ทุก 10 นาที
    let e0 = this.err; G.reg({ id: 'clip_err', sys: 'คลังเพลง', n: 'ไม่ผิดพลาดซ้ำ', chk: () => (this.err - e0 > 30 ? 'ผิดพลาด ' + (this.err - e0) + ' ครั้ง ' + this.lastE : ''), fix: () => { e0 = this.err; this.pend.clear(); this.offT = this.now() + 600000; } });
  }
}
function start(srv, o) { const C = new Clips(srv, o); srv.S.clips = C; C.sw(); C.arm(); C.load(); return C; }
module.exports = { Clips, start, MAX, LIM, HIDE, OLD, qKey };
