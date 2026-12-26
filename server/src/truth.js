'use strict';
// ยอดจริงในเซฟตรงกับสมุดหรือไม่ (รอบ 298 กฎเหล็กข้อ 21 23 และ 27)
// สมุดเงิน ของ และขั้นพลังคิดจากรายการที่เกมจดมาในเซฟ ตัวนี้เปิดเซฟทั้งก้อนเป็นครั้งคราว แล้วเทียบเงิน ของในกระเป๋า ขั้นพลัง และแต้มจริงในเซฟ กับที่สมุดในเซฟก้อนเดียวกันอ้าง
//   nol เคยมีสมุดแล้วแต่เซฟนี้ไม่มี (เกมทุกรุ่นตั้งแต่รอบ 278 ส่งเสมอ)   form สมุดหรือเซฟอ่านไม่ได้   val ในเซฟมีมากกว่าที่สมุดอ้าง   low มีน้อยกว่าหรือค่าเสีย (จดไว้ ไม่เตือน)   ตัวเทียบอยู่ที่ match ของสมุดแต่ละเล่ม (money.js)
// ไม่ตรง = จดลงสมุดเล่มนั้น (เหตุละไม่เกินวันละแถวต่อคน) และเตือนผู้บงการ ไม่แก้เซฟ ไม่ปฏิเสธอะไร ไม่ส่งอะไรถึงผู้เล่น  คนที่ยังไม่เคยมีสมุดและผู้ดูแลไม่ถูกตรวจ
// แรงที่ใช้: คนละไม่เกินหนึ่งครั้งต่อ every ทีละคนต่อ step   ทุกบัญชีได้ตรวจอย่างน้อยวันละครั้ง (ตัวไล่เซฟของสมุดเงินเรียก ask)
const { isBot } = require('./crowd'), BOOKS = ['money', 'items', 'realm'];
class Truth {
  constructor(srv, o) { this.srv = srv; this.o = Object.assign({ every: 300000, step: 500, now: Date.now, log: () => { } }, o || {}); this.want = new Map(); this.at = new Map(); this.who = { nol: new Set(), form: new Set(), val: new Set(), low: new Set() }; this.on = 1; this.n = 0; this.ms = 0; this.max = 0; this.err = 0; this.beat = this.o.now(); }
  ask(u) { if (typeof u !== 'string' || !u || this.want.has(u) || isBot(u)) return; if (this.want.size >= 5000) this.want.delete(this.want.keys().next().value); this.want.set(u, Math.max(this.o.now(), (this.at.get(u) || 0) + this.o.every)); }
  onWrite(ops) { for (const op of ops) if (op.p[0] === 'saves' && op.v !== null && (op.p.length === 2 || (op.p.length === 3 && op.p[2] === 'js'))) this.ask(op.p[1]); }
  tick() { const now = this.beat = this.o.now(); if (!this.on) return; for (const [u, t] of this.want) if (t <= now) { this.want.delete(u); this.look(u); return; } }
  look(u) {
    const t0 = performance.now(), out = {}; if (this.at.size > 5000) this.at.clear(); this.at.set(u, this.o.now());
    try {
      const js = this.srv.store.leaf(['saves', u, 'js']); if (typeof js !== 'string') return out; let o = null; try { o = JSON.parse(js); } catch (e) { } if (!o || typeof o !== 'object') o = null;
      for (const k of BOOKS) { const L = this.srv.S[k], r = L && L.on ? L.truth(u, js, o) : ''; if (!r) continue; out[k] = r; if (this.who[r].size < 500) this.who[r].add(u); L.flag(u, r); } this.n++;
      const P = this.srv.S.pbook; if (P) P.res = null; if (P && o && !Object.keys(out).some(k => out[k] === 'nol' || out[k] === 'form')) out.pbook = P.check(u, o); if (!out.pbook) delete out.pbook; // รอบ 305 ค่าพลังใช้เซฟที่แกะแล้วก้อนเดียวกัน
      const B = this.srv.S.mend; if (B) B.see(u, js, out, P ? P.res : null); // รอบ 339 ผู้ลงมือแก้
    } catch (e) { const s = String(e && e.message || e).slice(0, 160); if (/finalized|not open/.test(s)) this.ask(u); /* ฐานข้อมูลเซฟกำลังปิดหรือเปิดใหม่ (ตัวกัน db_open ดูแล) ตรวจคนนี้ใหม่รอบหน้า */ else { this.err++; this.lastE = s; } } finally { const ms = performance.now() - t0; this.ms += ms; this.max = Math.max(this.max, ms); } return out;
  }
  // ลองตัวเทียบกับเซฟที่รู้คำตอบ ทั้งตรงและไม่ตรงครบทุกแบบ
  test() {
    const M = this.srv.S.money; if (!M || !M.on) return ''; const z = ',0,0,0,0,0,0', led = ',"led278":"1|abcdef12||5' + z + '|1|5' + z + '|"', t = s => { let o = null; try { o = JSON.parse(s); } catch (e) { } return M.match(s, o); };
    return t('{"coin":5' + led + '}') === '' && t('{"coin":6' + led + '}') === 'val' && t('{"coin":4' + led + '}') === 'low' && t('{"npc":{"coin":5},"coin":9e6' + led + '}') === 'val' && t('{"coin":5}') === 'nol' && t('{"coin":5,"led278":"x"}') === 'form' ? '' : 'เทียบผิด';
  }
  guards(G) { G.reg({ id: 'truth_on', sys: 'ยอดจริงในเซฟ', n: 'ตัวเทียบยอดจริงในเซฟกับสมุดยังเดินอยู่ และเทียบถูก', off: () => { this.on = 0; }, on: () => { this.on = 1; this.arm(); }, chk: () => (this.o.now() - this.beat > 4 * this.o.step + 10000 ? 'หยุดเดิน' : !(this.want instanceof Map) || !(this.at instanceof Map) ? 'รายชื่อเสีย' : this.test()), fix: () => { if (!(this.want instanceof Map)) this.want = new Map(); if (!(this.at instanceof Map)) this.at = new Map(); this.arm(); } }); }
  arm() { clearInterval(this.iv); this.beat = this.o.now(); this.iv = setInterval(() => { try { this.tick(); } catch (e) { this.err++; } }, this.o.step); this.iv.unref(); }
  start() { const E = this.srv.engine, ow = E.onWrite; E.onWrite = (ops, a) => { if (ow) ow(ops, a); try { this.onWrite(ops); } catch (e) { this.err++; } }; this.arm(); }
  stop() { clearInterval(this.iv); this.on = 0; }
  warn() { const W = [], n = this.who.nol.size + this.who.form.size; if (this.who.val.size) W.push('ยอดในเซฟมากกว่าที่สมุดอ้าง ' + this.who.val.size + ' บัญชี'); if (n) W.push('เซฟไม่มีสมุดหรืออ่านสมุดไม่ได้ ' + n + ' บัญชี'); if (this.err > 20) W.push('ตัวเทียบยอดจริงในเซฟผิดพลาด ' + this.err + ' ครั้ง'); return W; }
  status() { return { on: this.on, n: this.n, q: this.want.size, ms: Math.round(this.ms), max: +this.max.toFixed(1), err: this.err }; }
}
function start(srv, o) { const T = new Truth(srv, o); srv.S.truth = T; T.start(); return T; }
module.exports = { Truth, start };
