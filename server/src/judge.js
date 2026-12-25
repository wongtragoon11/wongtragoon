'use strict';
// สวิตช์ให้เซิร์ฟเวอร์ตัดสินจริง (รอบ 315 ผู้บงการสั่ง 25 ธ.ค. 2569 11:36 "อนุญาตให้ server ตัดสิน") คุมผู้แก้ยอด (settle.js) ของสมุดเงิน สมุดของ สมุดขั้นพลัง และสมุดของใช้ร้านหยก (jad รอบ 314 jade-book.js)
//   ไฟล์ judge.json ในโฟลเดอร์ข้อมูล วางได้เฉพาะคนที่เข้าเครื่องเซิร์ฟเวอร์ได้ (งาน deploy-thai.yml แบบ mode=judge ใช้ server/deploy/judge-live.sh) ไม่มีทางเรียกจากอินเทอร์เน็ต
//     {"id":"รหัสไม่ซ้ำ","on":1,"real":{"mon":["*:ext"],"itm":["*:ext","!abc:*"],"rlm":["*:ext"],"jad":["jade:*"]},"back":ชั่วโมง}
//     wait {"h":24,"n":5000,"real":{...}} เหตุที่ยังเก็บหลักฐานไม่ครบ เซิร์ฟเวอร์เปิดเองเมื่อครบ h ชั่วโมงโดยไม่มีใครถูกนับว่าผิดด้วยเหตุนั้นเลยสักคนในสมุดทุกเล่ม และมีรายการผ่านมาอย่างน้อย n รายการ มีคนผิดเมื่อไรเริ่มนับใหม่ เปิดแล้วเปิดเลยจนกว่าจะมีคำสั่งใหม่ (at เวลาที่วางคำสั่ง)
//     proof ค่าจริงของสมุดหลักฐาน (proof.js) ไม่ใส่ = ค่าตั้งต้น
//     on 1 แก้ยอดจริงเฉพาะเหตุที่ระบุ   on 0 คิดและจดอย่างเดียว   back N ถอนคืนทุกเรื่องที่แก้ไปใน N ชั่วโมงล่าสุด ครั้งเดียวต่อรหัส
//   เปลี่ยนไฟล์แล้วมีผลเองภายในไม่กี่วินาที ไม่ต้องเริ่มบริการใหม่ ผู้เล่นไม่หลุด   เริ่มบริการใหม่แล้วทำต่อจากไฟล์เดิม
//   ไม่มีไฟล์ ไฟล์เสีย หรือค่าผิดรูป = คิดและจดอย่างเดียวเสมอ เปิดเองโดยไม่มีคำสั่งไม่ได้
//   รายการเหตุเป็นค่าของเครื่องจริง ไม่อยู่ในคลัง ไม่ออกบันทึกงานและหน้าสถานะ (คลังเปิดสาธารณะ) หน้าสถานะบอกแค่เปิดหรือปิดกับจำนวน
const fs = require('fs'), { DEF: PD } = require('./proof'), RX = /^!?[a-z0-9*]{1,12}:[a-z0-9*]{1,12}$/, RW = /^\*:[a-z0-9]{1,12}$/, BOOK = { mon: 'money', itm: 'items', rlm: 'realm', jad: 'jbook' }, OBJ = v => !!v && typeof v === 'object' && !Array.isArray(v);
const lists = (R, rx) => OBJ(R) && !Object.keys(R).some(k => !Object.prototype.hasOwnProperty.call(BOOK, k) || !Array.isArray(R[k]) || R[k].length > 120 || !R[k].every(x => typeof x === 'string' && rx.test(x)));
const check = j => {
  if (!OBJ(j) || typeof j.id !== 'string' || !/^[A-Za-z0-9_-]{4,40}$/.test(j.id)) return 'badid'; if (j.on !== 0 && j.on !== 1) return 'badon'; if (j.back !== undefined && !(Number.isInteger(j.back) && j.back >= 1 && j.back <= 720)) return 'badback';
  if (j.proof !== undefined && (!OBJ(j.proof) || Object.keys(j.proof).some(k => !Object.prototype.hasOwnProperty.call(PD, k) || !(Number.isFinite(j.proof[k]) && j.proof[k] > 0)))) return 'badproof';
  if (j.wait !== undefined && !(OBJ(j.wait) && Number.isInteger(j.wait.h) && j.wait.h >= 1 && j.wait.h <= 720 && j.at > 0 && (j.wait.n === undefined || j.wait.n >= 0) && lists(j.wait.real, RW))) return 'badwait';
  if (j.real !== undefined && !lists(j.real, RX)) return 'badreal'; return j.on === 1 && !j.back && !Object.values(j.real || {}).some(L => L.length) ? 'badreal' : '';
};
// อ่านไฟล์หนึ่งครั้ง {none} ไม่มีไฟล์  {err} ใช้ไม่ได้  {j} ใช้ได้
const read = file => { let t; try { t = fs.readFileSync(file, 'utf8'); } catch (e) { return e && e.code === 'ENOENT' ? { none: 1 } : { err: 'read' }; } let j = null; try { j = JSON.parse(t); } catch (e) { return { err: 'json', t }; } const err = check(j); return err ? { err, t } : { j, t }; };
// โหมดและรายการของสมุดเล่ม k ตามไฟล์   base โหมดของเครื่อง (TH_SETTLE) 0 = ปิดผู้แก้ยอดทั้งระบบ สวิตช์เปิดไม่ได้   เล่มที่คำสั่งไม่ได้เอ่ยถึงจดอย่างเดียวตามเดิม ยกเว้นตอนถอนคืนซึ่งทำทุกเล่ม
const want = (r, base, k) => { if (base === 0) return { mode: 0, real: [] }; if (r.none) return { mode: base, real: null }; const j = r.j && r.j.on === 1 ? r.j : null, L = (j && (j.real || {})[k]) || [], w = (j && j.wait && j.wait.real[k]) || []; return j && (j.back || L.length || w.length) ? { mode: 2, real: L.slice() } : { mode: 1, real: [] }; };
class Judge {
  constructor(srv, o) { this.srv = srv; this.o = Object.assign({ file: '', every: 2000, base: 1, real: [], log: () => { }, now: Date.now }, o || {}); this.r = { none: 1 }; this.key = null; this.again = {}; this.rp = {}; this.rt = {}; this.at = 0; this.err = ''; this.gave = 0; }
  book(k) { const M = this.srv.S[BOOK[k]]; return M && M.fx && M.on ? M : null; }
  same(M, w) { return M.fx.o.mode === w.mode && JSON.stringify(M.fx.o.real) === JSON.stringify(w.real); } // ดูค่าที่ตั้งไว้ ไม่ดูค่าที่ทำงานอยู่ เพราะตัวกันของสมุดปิดผู้แก้ยอดชั่วคราวได้
  own(k) { return (this.o.own && this.o.own[k]) || { mode: this.o.base, real: this.o.real }; } // ค่าตั้งของเครื่องสำหรับเล่ม k (สมุดของใช้ร้านหยกมีของตัวเอง TH_JBOOK)
  need(k) { const b = this.own(k), w = want(this.r, b.mode, k); if (!w.real) w.real = b.real || []; return w.mode === 2 && this.rp[k] && this.rp[k].length ? { mode: 2, real: w.real.concat(this.rp[k]) } : w; }
  // เหตุในช่อง wait ที่ครบเงื่อนไขแล้ว คืนรายการของเล่ม k จำไว้ในไฟล์สมุดตามรหัสคำสั่ง เริ่มบริการใหม่แล้วไม่ต้องนับใหม่
  ripe(k, M, now) {
    const j = this.r.j, W = j && j.on === 1 && !j.back && j.wait; if (!W) return []; const out = [], n = M.by.get('n') || 0, h0 = 'w0:' + j.id, a = Number(M.fx.mem(h0) || -1), all = Object.keys(BOOK).map(x => this.book(x)).filter(Boolean); if (a < 0) M.fx.mem(h0, String(n));
    for (const x of W.real[k] || []) { const key = 'ripe:' + j.id + ':' + x; if (M.fx.mem(key)) { out.push(x); continue; } if (a >= 0 && now - Math.max(j.at, ...all.map(B => B.lastBad(x.slice(2)))) >= W.h * 3600000 && n - a >= (W.n === undefined ? 5000 : W.n)) { M.fx.mem(key, String(now)); out.push(x); this.o.log('สวิตช์ตัดสินจริง เหตุที่รอหลักฐานครบเงื่อนไขแล้ว เปิดเพิ่มหนึ่งเหตุใน' + M.nm); } } return out;
  }
  // อ่านแล้วทำให้ผู้แก้ยอดทุกเล่มตรงกับไฟล์ เล่มไหนไฟล์ถูกใช้อยู่ก็ลองใหม่รอบหน้า (again จำไว้รายเล่ม)
  tick() {
    this.at = this.o.now(); const r = read(this.o.file), key = r.none ? '' : r.err ? '!' + r.err + (r.t || '') : r.t;
    if (key !== this.key) { const first = this.key === null; this.key = key; this.r = r; this.again = first ? {} : Object.fromEntries(Object.keys(BOOK).map(k => [k, 1])); if (!first || !r.none) this.o.log('สวิตช์ตัดสินจริง', r.none ? 'ไม่มีไฟล์' : r.err ? 'ใช้ไม่ได้ ' + r.err : r.j.on ? 'เปิด' : 'ปิด'); }
    let e = r.err || ''; for (const k of Object.keys(BOOK)) { const M = this.book(k); if (!M) continue; try { M.prf.tune(r.j && r.j.proof); if (this.again[k] || !this.rp[k] || this.at - (this.rt[k] || 0) >= 60000 || this.at < this.rt[k]) { this.rp[k] = this.ripe(k, M, this.at); this.rt[k] = this.at; } const w = this.need(k); if (this.again[k] || !this.same(M, w)) { M.fx.retune(w.mode, w.real, !!this.again[k]); this.again[k] = 0; } if (r.j && r.j.on === 1 && r.j.back) { const n = M.fx.giveBack(r.j.back * 3600000, r.j.id, this.o.now()); if (n > 0) this.gave += n; } } catch (x) { e = e || 'busy'; } } this.err = e;
  }
  arm() { clearInterval(this.iv); this.iv = setInterval(() => { try { this.tick(); } catch (e) { this.err = 'tick'; } }, this.o.every); this.iv.unref(); }
  start() { this.tick(); this.arm(); return this; } stop() { clearInterval(this.iv); }
  check() { if (this.o.now() - this.at > 5 * this.o.every + 5000) return 'สวิตช์ตัดสินจริงหยุดเดิน'; for (const k of Object.keys(BOOK)) { const M = this.book(k); if (M && !this.same(M, this.need(k))) return 'โหมดของ' + M.nm + 'ไม่ตรงกับสวิตช์'; } return ''; }
  guards(G) { G.reg({ id: 'judge_on', sys: 'สวิตช์ตัดสินจริง', n: 'ผู้แก้ยอดทุกเล่มทำตามสวิตช์ ไม่เปิดเองและไม่ปิดเอง', chk: () => this.check(), fix: () => { this.arm(); this.tick(); } }); }
  warn() { return this.err && this.err !== 'busy' ? ['สวิตช์ตัดสินจริงใช้ไม่ได้ ' + this.err + ' เซิร์ฟเวอร์จดอย่างเดียว'] : []; }
  status() { const n = Object.keys(BOOK).map(k => { const M = this.book(k); return M && M.fx.mode === 2 ? M.fx.only.length : 0; }); const w = this.r.j && this.r.j.on === 1 && this.r.j.wait; return { on: n.some(x => x) ? 1 : 0, id: this.r.j ? this.r.j.id : '', n, wait: w ? Object.keys(BOOK).reduce((a, k) => a + (w.real[k] || []).length - (this.rp[k] || []).length, 0) : 0, back: this.gave, err: this.err }; }
}
// ค่าตั้งต้นก่อนเปิดสมุดแต่ละเล่ม: เปิดด้วยโหมดเดิมตั้งแต่แรก ยอดที่ค้างอยู่ก่อนเริ่มบริการใหม่จึงไม่หาย
const pre = (file, k, fix) => { const w = want(read(file), fix.mode, k); return Object.assign({}, fix, { mode: w.mode }, w.real ? { real: w.real } : null); };
function start(srv, o) { const j = new Judge(srv, o); srv.S.judge = j; return j.start(); }
module.exports = { Judge, start, pre, check, read };
