'use strict';
// สมุดนับผลเทียบของผู้ตัดสินการต่อสู้ และตัวเลื่อนขั้นเอง (รอบ 317 กฎสูงสุดข้อสอง ข้อ 3 ผู้บงการสั่ง 25 ธ.ค. 2569 12:06 เรื่องนี้เซิร์ฟเวอร์ต้องตัดสิน)
// ผู้ตัดสิน (fight.js ฝั่งคนตี hitin.js ฝั่งคนโดน) เริ่มด้วยคิดคู่ไปเงียบๆ เทียบแล้วตรงหรือไม่ตรงบอกที่นี่ทุกครั้ง ตัวนับของผู้ตัดสินเองเริ่มจากศูนย์ทุกครั้งที่เริ่มบริการใหม่ หลักฐานจึงอยู่ในไฟล์ tally.json ข้างฐานข้อมูล
// เปิดตัดสินจริงเองเมื่อหลักฐานครบ (need): ตรงอย่างน้อย n ครั้ง จากอย่างน้อย who บัญชี นานอย่างน้อย ms และเคยเห็นกรณีใน must ครบ
//   ไม่ตรงแบบที่เกมทำเองไม่ได้ (SURE) จากไม่เกิน TOL บัญชี = คนแก้เครื่อง ไม่เริ่มนับใหม่ ไม่อย่างนั้นคนโกงคนเดียวถ่วงผู้ตัดสินไว้ได้ตลอดไป (หลักเดียวกับ B316-07 ของรอบ 316)  เกิน TOL บัญชี = สูตรอาจผิด เริ่มนับใหม่
//   ไม่ตรงแบบที่คนเล่นปกติอาจเจอได้ (เน็ตช้า เกมรุ่นเก่าที่ยังไม่รีเซ็ต) แม้บัญชีเดียวก็เริ่มนับใหม่ ถ่วงได้ไม่เกิน STALL
// เปิดแล้ว บัญชีที่ผลล่าสุดไม่ตรงมีตั้งแต่ SYS บัญชี และตั้งแต่ PART ของทุกบัญชีที่เห็นในหนึ่งวัน = กติกาผิด ไม่ใช่คนโกงพร้อมกัน ถอยกลับไปคิดคู่เองแล้วเก็บหลักฐานใหม่   สูตรหรือตารางเปลี่ยน (ver) = เริ่มใหม่ทั้งหมด
// ไฟล์เสีย หาย หรือเขียนไม่ได้ = คิดคู่ไปเงียบๆ เสมอ   ไม่เก็บรหัสบัญชี เก็บลายนิ้วมือสั้นไว้นับว่ากี่บัญชี อยู่ในไฟล์บนเครื่องเท่านั้น หน้าสถานะมีแต่จำนวน   ตั้ง TH_FIGHT TH_HITIN หรือ TH_CARD เป็น 1 หรือ 2 = คนเลือกเอง ตัวนี้ไม่เปลี่ยนให้
// ถอยทันทีโดยไม่เริ่มบริการใหม่: ช่อง fight hitin หรือ card ในไฟล์ judge.json (สวิตช์ของรอบ 315) ใส่ 1 เงียบ 2 ตัดสินจริง มีผลใน 1 นาที  สวิตช์นั้นถูกปิด (on 0) หรือไฟล์เสีย = เงียบทั้งคู่  เอาออกแล้วกลับไปตามหลักฐาน
const fs = require('fs'), crypto = require('crypto'), HR = 3600000, DAY = 24 * HR, STALL = 7 * DAY, TOL = 2, SYS = 3, PART = .4, KEEP = 40, SURE = new Set(['cap', 'lv', 'low', 'hpx', 'shx', 'vhpx', 'chx']), ID = /^[a-z]{2,12}$/, HX = /^[0-9a-f]{8}$/;
const cnt = v => typeof v === 'number' && Number.isFinite(v) && v >= 0, nums = o => !!o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).length < 30 && Object.values(o).every(cnt), sha = t => crypto.createHash('sha1').update(t).digest('hex').slice(0, 8);
// ผู้ตัดสินที่นับ: need = หลักฐานที่ต้องครบก่อนเปิดเอง (ไม่มี = นับอย่างเดียว คนเป็นคนเปิด)
const WHO = {
  fight: { of: 'fight', need: { n: 1000, who: 5, ms: 6 * HR }, get: J => J.want, set: (J, m) => J.tune(m) },
  hitin: { of: 'hitin', need: { n: 1000, who: 5, ms: 6 * HR, must: { shok: 5 } }, get: J => J.want, set: (J, m) => J.tune(m) },
  unit: { of: 'hitin', need: { n: 100, who: 3, ms: 6 * HR }, get: J => J.um, set: (J, m) => J.tuneU(m) },
  vict: { of: 'hitin', need: { n: 100, who: 3, ms: 6 * HR }, get: J => J.vm, set: (J, m) => J.tuneV(m) }, // รอบ 320 ศิษย์และสัตว์อสูรโดนตี
  card: { of: 'card', need: { n: 5000, who: 10, ms: DAY }, get: J => J.want, set: (J, m) => J.tune(m) } // รอบ 330 บัตรผู้เล่น เปิดแล้วค่าที่เกินเขียนเท่าเพดาน
};
class Tally {
  // o: { file?, sw?, every?, now?, log?, who? }
  constructor(o) { this.o = Object.assign({ file: null, sw: null, every: 60000, now: Date.now, log: () => { }, who: WHO }, o || {}); this.salt = crypto.randomBytes(6).toString('hex'); this.J = {}; this.L = {}; this.hc = new Map(); this.err = 0; this.at = this.o.now(); this.dirty = false; this.busy = false; this.iv = null; this.F = this.sw(); this.read(); }
  sw() { if (!this.o.sw) return {}; let j; try { j = JSON.parse(fs.readFileSync(this.o.sw, 'utf8')); } catch (e) { return e && e.code === 'ENOENT' ? {} : { on: 0 }; } return j && typeof j === 'object' && !Array.isArray(j) ? j : { on: 0 }; }
  // โหมดที่ควรเป็น: คนสั่งผ่านสวิตช์มาก่อน แล้วจึงตามหลักฐาน
  want(id) { const v = this.F[this.L[id].q.of]; return v === 1 || v === 2 ? v : this.F.on === 0 ? 1 : this.J[id].on ? 2 : 1; }
  // t0 เริ่มนับรอบนี้  v0 เริ่มรุ่นนี้หรือถอยครั้งล่าสุด  g บัญชีที่ตรงกับเวลาล่าสุด  bw บัญชีที่ไม่ตรงกับเวลาล่าสุด  x บัญชีที่ไม่ตรงในรอบนี้แต่ไม่ถ่วง
  fresh(ver) { return { ver, on: 0, onT: 0, off: 0, v0: this.o.now(), t0: this.o.now(), n: 0, g: [], m: {}, x: [], bad: 0, by: {}, bw: [], last: 0 }; }
  ok(a) { const L = q => Array.isArray(q) && q.length <= KEEP && q.every(x => Array.isArray(x) && x.length === 2 && HX.test(x[0]) && cnt(x[1])); return !!a && typeof a === 'object' && typeof a.ver === 'string' && (a.on === 0 || a.on === 1) && [a.onT, a.off, a.v0, a.t0, a.n, a.bad, a.last].every(cnt) && L(a.g) && L(a.bw) && Array.isArray(a.x) && a.x.length <= KEEP && a.x.every(h => HX.test(h)) && nums(a.m) && nums(a.by); }
  read() {
    if (!this.o.file) return; let j = null; try { j = JSON.parse(fs.readFileSync(this.o.file, 'utf8')); } catch (e) { if (e && e.code !== 'ENOENT') { this.err++; this.o.log('สมุดนับผลเทียบอ่านไม่ได้ เริ่มนับใหม่จากคิดคู่ไปเงียบๆ'); } return; }
    if (!j || typeof j !== 'object' || typeof j.s !== 'string' || !/^[0-9a-f]{12}$/.test(j.s)) return; this.salt = j.s; for (const id of Object.keys(j.j || {})) if (ID.test(id) && this.ok(j.j[id])) this.J[id] = j.j[id];
  }
  h(u) { let h = this.hc.get(u); if (!h) { if (this.hc.size > 5000) this.hc.clear(); this.hc.set(u, h = sha(this.salt + u)); } return h; }
  // auto 1 = เปิดและถอยเองตามหลักฐาน 0 = คนเลือกโหมดไว้แล้ว นับอย่างเดียว
  reg(id, ver, X, auto) { const q = this.o.who[id]; if (!this.J[id] || this.J[id].ver !== ver) { this.J[id] = this.fresh(ver); this.dirty = true; } this.L[id] = { X, q, auto: !!(auto && q.need) }; this.fit(id); }
  fit(id) { const l = this.L[id]; if (l.auto && l.q.get(l.X) !== this.want(id)) l.q.set(l.X, this.want(id)); }
  put(q, h, now) { const i = q.findIndex(x => x[0] === h); if (i >= 0) q.splice(i, 1); q.push([h, now]); if (q.length > KEEP) q.shift(); }
  // ผลเทียบหนึ่งครั้งจากผู้ตัดสิน  bad 1 = ไม่ตรง  u บัญชีที่ผลนี้เป็นของเขา  k ชื่อตัวนับ
  tap(id, bad, u, k) {
    const a = this.J[id], l = this.L[id]; if (!a || !l) return; const h = this.h(u), now = this.o.now(); this.dirty = true;
    if (!bad) { a.n++; this.put(a.g, h, now); if (l.q.need && l.q.need.must && l.q.need.must[k]) a.m[k] = (a.m[k] || 0) + 1; return; }
    a.bad++; a.by[k] = (a.by[k] || 0) + 1; a.last = now; this.put(a.bw, h, now);
    if (!a.on) { if (!a.x.includes(h)) a.x.push(h); if (a.x.length > TOL || !(SURE.has(k) || now - a.v0 >= STALL)) this.anew(a, now); return; }
    if (l.auto && this.odd(a, now)) { a.on = 0; a.off++; a.v0 = now; this.anew(a, now); this.fit(id); this.o.log('ผู้ตัดสิน', id, 'ไม่ตรงหลายบัญชีพร้อมกัน กติกาไม่ตรงกับเกมแล้ว ถอยกลับไปคิดคู่ไปเงียบๆ'); }
  }
  odd(a, now) { const day = q => new Map(q.filter(x => now - x[1] < DAY)), g = day(a.g), b = day(a.bw), n = [...b].filter(([h, t]) => !(g.get(h) > t)).length; return n >= SYS && n >= PART * new Set([...g.keys(), ...b.keys()]).size; }
  who(a) { return a.g.filter(x => x[1] >= a.t0 && !a.x.includes(x[0])).length; }
  anew(a, now) { a.t0 = now; a.n = 0; a.g = a.g.filter(x => now - x[1] < DAY); a.x = []; a.m = {}; }
  full(a, d) { return a.n >= d.n && this.who(a) >= d.who && this.o.now() - a.t0 >= d.ms && Object.keys(d.must || {}).every(k => (a.m[k] || 0) >= d.must[k]); }
  tick() { this.at = this.o.now(); this.F = this.sw(); for (const id of Object.keys(this.L)) { const a = this.J[id], l = this.L[id]; if (l.auto && !a.on && this.full(a, l.q.need)) { a.on = 1; a.onT = this.at; this.dirty = true; this.o.log('ผู้ตัดสิน', id, 'หลักฐานครบ ตรงกัน', a.n, 'ครั้ง เริ่มตัดสินจริง'); } this.fit(id); } if (this.dirty) this.save(); }
  text() { return JSON.stringify({ v: 1, s: this.salt, j: this.J }); }
  save() { if (!this.o.file || this.busy) return; this.busy = true; this.dirty = false; const f = this.o.file; fs.promises.writeFile(f + '.tmp', this.text(), { mode: 0o600 }).then(() => fs.promises.rename(f + '.tmp', f)).catch(e => { this.err++; this.dirty = true; this.o.log('สมุดนับผลเทียบเขียนไม่ได้', String(e && e.message || e).slice(0, 100)); }).finally(() => { this.busy = false; }); }
  // หน้าสถานะ: on 2 ตัดสินจริง 1 คิดคู่  h นับรอบนี้มากี่ชั่วโมง  n ตรงกี่ครั้ง  who จากกี่บัญชี  bad ไม่ตรงสะสมกี่ครั้งแยกเหตุใน by  bw ไม่ตรงกี่บัญชีในหนึ่งวัน  off ถอยกลับเองกี่ครั้ง
  status() { const o = { err: this.err }, now = this.o.now(); for (const id of Object.keys(this.L)) { const a = this.J[id], l = this.L[id]; o[id] = { on: l.q.get ? l.q.get(l.X) : l.X.want, auto: l.auto ? 1 : 0, h: Math.round((now - a.t0) / HR * 10) / 10, n: a.n, who: this.who(a), m: a.m, bad: a.bad, by: a.by, bw: a.bw.filter(x => now - x[1] < DAY).length, off: a.off }; } return o; }
  arm() { clearInterval(this.iv); this.at = this.o.now(); this.iv = setInterval(() => { try { this.tick(); } catch (e) { this.err++; } }, this.o.every); this.iv.unref(); }
  stop() { clearInterval(this.iv); try { if (this.o.file) { fs.writeFileSync(this.o.file + '.end', this.text(), { mode: 0o600 }); fs.renameSync(this.o.file + '.end', this.o.file); } } catch (e) { this.err++; } }
  check() { if (this.o.now() - this.at > 5 * this.o.every) return 'ตัวนับผลเทียบหยุดเดิน'; for (const id of Object.keys(this.L)) { const l = this.L[id]; if (l.auto && l.q.get(l.X) !== this.want(id)) return 'โหมดของผู้ตัดสิน ' + id + ' ไม่ตรงกับหลักฐานหรือสวิตช์'; } return ''; }
  guards(G) { G.reg({ id: 'tally_on', sys: 'สมุดนับผลเทียบ', n: 'ตัวนับยังเดิน และผู้ตัดสินอยู่ในโหมดตามหลักฐาน ไม่เปิดเองและไม่ปิดเอง', chk: () => this.check(), fix: () => { this.arm(); for (const id of Object.keys(this.L)) this.fit(id); this.tick(); } }); }
}
// รุ่นของสูตร: ตารางพลังหรือค่าตัวอย่างสูตรเปลี่ยน หลักฐานเดิมใช้ไม่ได้ เริ่มใหม่เอง   ฝั่งคนตีเป็นเพดานที่ขยายตามของใหม่ จึงไม่ผูกกับไฟล์ตาราง
const verOf = () => { let t = ''; for (const f of [require('./power').FILE, require('./hitin').VFILE]) try { t += fs.readFileSync(f, 'utf8'); } catch (e) { t += '?'; } const v = 'r317-' + sha(t); return { fight: 'r287', hitin: v, unit: v, vict: v.replace('r317', 'r320'), card: 'r330' }; };
// o: { auto: { fight, hitin, card } }
function start(srv, o) {
  const T = new Tally(Object.assign({ now: srv.o.now }, o || {})), S = srv.S, V = verOf(), U = (o && o.auto) || {}; for (const id of Object.keys(WHO)) { const X = S[WHO[id].of]; if (X) T.reg(id, V[id], X, id === 'unit' || id === 'vict' ? U.hitin : U[id]); }
  const go = (id, b, u, k) => { try { T.tap(id, b, u, k); } catch (e) { T.err++; } }; if (S.fight) S.fight.tap = (b, u, k) => go('fight', b, u, k); if (S.hitin) S.hitin.tap = go; if (S.card) S.card.tap = (b, u, k) => go('card', b, u, k); S.tally = T; T.arm(); return T;
}
module.exports = { Tally, start, WHO, STALL, verOf };
