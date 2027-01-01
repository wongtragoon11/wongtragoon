'use strict';
// ช่องคำสั่งของผู้บงการในโปรแกรมเกม (รอบ 349 กฎเหล็กข้อ 48 ผู้บงการสั่ง 26 ธ.ค. 2569 23:02 ให้มีปุ่มกดจัดการเซิร์ฟเวอร์เอง)
// ใช้แบบเดียวกับช่องประกาศ inbox.js: ตัวทำงานบนเครื่อง (server/deploy/panel-do.sh) วางไฟล์ inbox/owner.json {id,at,do,...} โปรแกรมทำแล้วเขียนผลที่ inbox/owner.out {id,ok,L}
// ไม่มีทางเรียกจากอินเทอร์เน็ต ทำได้เฉพาะ 10 อย่างในตาราง DO ไม่แตะเซฟ เงิน ของ หรือขั้นพลังของใคร
//   chat แชทโลกล่าสุด  anns ประกาศที่ยังค้าง  anndel ลบประกาศตามลำดับ  cut ตัดสายที่เงียบ  cap เพดานจำนวนเครื่อง (0 = ค่าเดิม)  clip คลังเพลง  clipmore หาเพลงดังเดี๋ยวนี้  webback ถอยหน้าเว็บไปรุ่นก่อนหน้า  webnew เลิกถอย (รอบ 395 link.js)  see ค่าที่ตั้งไว้
// เพดานที่ตั้งอยู่ข้ามการเริ่มบริการใหม่ที่ owner.cap ในโฟลเดอร์ข้อมูล ไฟล์เสียหรือไม่มี = ค่าเดิมของเครื่อง
const fs = require('fs'), path = require('path');
const { ownerUid, clean } = require('../deploy/fb-announce.js');
const OLD = 120000, MINCAP = 20, IDLE = 40000, PLAIN = new Set(['an', 'msg', 'f', 'by', 't', 'mig']); // ประกาศล้วน แถวที่มีช่องอื่น (กิจกรรม ของขวัญ รีเซ็ต) ลบจากที่นี่ไม่ได้
const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, hm = t => new Date(t + 7 * 3600000).toISOString().slice(11, 16), txt = (s, n) => clean(String(s == null ? '' : s)).slice(0, n);
class Owner {
  constructor(srv, o) { this.srv = srv; this.o = Object.assign({ dir: '', file: '', every: 1000, log: () => { }, now: Date.now }, o || {}); this.F = path.join(this.o.dir, 'owner.json'); this.OUT = path.join(this.o.dir, 'owner.out'); this.seen = []; this.n = 0; this.err = 0; this.at = this.o.now(); this.def = srv.o.maxConns; this.uid = ownerUid(srv.o.rulesFile); this.iv = null; this.load(); }
  load() { let v = 0; try { v = JSON.parse(fs.readFileSync(this.o.file, 'utf8')).cap; } catch (e) { } this.cap = int(v, MINCAP, this.def) ? v : 0; this.srv.o.maxConns = this.cap || this.def; }
  // ประกาศที่ยังค้างในช่องประกาศรวม เรียงใหม่สุดก่อน  ของขวัญ กิจกรรม และคำสั่งรีเซ็ตไม่อยู่ในรายการ
  anns() { const g = this.srv.store.get(['giftall']) || {}, L = []; for (const k of Object.keys(g)) { const v = g[k]; if (v && typeof v === 'object' && v.an === 1 && v.by === this.uid && typeof v.msg === 'string' && Object.keys(v).every(q => PLAIN.has(q))) L.push([k, +v.t || 0, v.msg]); } return L.sort((a, b) => b[1] - a[1]).slice(0, 20); }
  run(j) {
    const S = this.srv.S, now = this.o.now();
    switch (j.do) {
      case 'see': return ['เพดานจำนวนเครื่อง ' + this.srv.o.maxConns + (this.cap ? ' (ตั้งเอง ค่าเดิม ' + this.def + ')' : ' (ค่าเดิม)')];
      case 'chat': { const L = Object.values(this.srv.store.get(['worldchat']) || {}).filter(v => v && typeof v === 'object' && typeof v.m === 'string').map(v => [+v.t || 0, txt(v.n, 24), txt(v.m, 130)]).sort((a, b) => b[0] - a[0]).slice(0, 30); return L.length ? L.map(x => hm(x[0]) + ' ' + x[1] + ': ' + x[2]) : ['ยังไม่มีใครคุยในแชทโลก']; }
      case 'anns': { const L = this.anns(); return L.length ? L.map((x, i) => 'ที่ ' + (i + 1) + ' เวลา ' + hm(x[1]) + ' ' + txt(x[2], 120)) : ['ไม่มีประกาศค้างอยู่']; }
      case 'anndel': { if (!int(j.n, 1, 20)) return null; const L = this.anns(), x = L[j.n - 1]; if (!x) return ['ไม่มีประกาศที่ ' + j.n]; if (typeof j.has === 'string' && j.has && !x[2].includes(j.has)) return null; this.srv.engine.write(null, [{ p: ['giftall', x[0]], v: null }], { admin: true }); return ['ลบแล้ว ' + txt(x[2], 120)]; }
      case 'cut': { let n = 0; for (const c of [...S.conns]) if (!c.bot && ((c.pong && now - c.pong > IDLE) || (!c.auth && c.t0 && now - c.t0 > IDLE))) { n++; c.endWhy = 'owner'; try { c.ws.terminate(); } catch (e) { } } return [n ? 'ตัดสายที่เงียบ ' + n + ' เครื่อง ถ้ายังเล่นอยู่เกมต่อกลับให้เอง' : 'ไม่มีสายที่ค้าง ทุกเครื่องตอบอยู่']; }
      case 'cap': { if (!(j.n === 0 || int(j.n, MINCAP, this.def))) return null; this.cap = j.n; fs.writeFileSync(this.o.file + '.tmp', JSON.stringify({ cap: j.n }), { mode: 0o600 }); fs.renameSync(this.o.file + '.tmp', this.o.file); this.srv.o.maxConns = j.n || this.def; return ['รับได้ ' + this.srv.o.maxConns + ' เครื่อง ตอนนี้ต่ออยู่ ' + S.conns.size + ' คนที่เล่นอยู่ไม่ถูกตัด']; }
      case 'webback': case 'webnew': return S.link ? S.link.web(j.do === 'webback' ? 'back' : 'new') : ['ตัวเฝ้าทางเข้าปิดอยู่ ทำไม่ได้'];
      case 'clip': { const c = S.clips; if (!c) return ['คลังเพลงปิดอยู่']; const s = c.status(); return ['มีเพลง ' + s.n + ' เพลง', 'พักไว้เพราะไม่ได้ตรวจนาน ' + s.hid + ' เพลง', 'เอาออกแล้วเพราะเปิดไม่ได้ ' + (s.dead || 0) + ' เพลง ตั้งแต่เปิดเซิร์ฟเวอร์', s.key ? 'หาเพลงเพิ่มเองได้' : 'หาเพลงเพิ่มไม่ได้ ไม่มีกุญแจของ YouTube']; }
      case 'clipmore': { const c = S.clips; if (!c || !c.o.net || !c.o.key) return ['ตอนนี้หาเพลงเพิ่มไม่ได้ คลังเพลงปิดอยู่หรือไม่มีกุญแจ']; if (now - (this.more || 0) < 3600000) return ['เพิ่งสั่งหาไป รอให้ครบ 1 ชั่วโมงก่อน']; this.more = now; c.hitT = 0; return ['สั่งแล้ว เซิร์ฟเวอร์กำลังหาเพลงดัง ใช้ราว 1 นาที ดูจำนวนได้ที่ ดูคลังเพลง']; }
    }
    return null;
  }
  tick() {
    this.at = this.o.now(); let raw; try { raw = fs.readFileSync(this.F, 'utf8'); } catch (e) { return; }
    try { fs.unlinkSync(this.F); } catch (e) { return; } // ลบไม่ได้ ไม่ทำ กันทำซ้ำทุกรอบ
    let j = null, L = null, why = ''; try { j = JSON.parse(raw); } catch (e) { }
    const id = j && typeof j.id === 'string' && /^[A-Za-z0-9_-]{4,40}$/.test(j.id) ? j.id : '';
    if (!id) why = 'คำสั่งผิดรูป'; else if (this.seen.includes(id)) return; else if (!Number.isFinite(j.at) || Math.abs(this.at - j.at) > OLD) why = 'คำสั่งเก่าเกินไป ไม่ทำ';
    else { this.seen.push(id); if (this.seen.length > 50) this.seen.shift(); try { L = this.run(j); if (!L) why = 'คำสั่งนี้ทำไม่ได้'; else this.n++; } catch (e) { this.err++; why = 'ทำไม่สำเร็จ'; this.o.log('ช่องคำสั่งผิดพลาด', String(e && e.message || e)); } }
    try { fs.writeFileSync(this.OUT + '.tmp', JSON.stringify({ id, ok: why ? 0 : 1, L: why ? [why] : L.slice(0, 40) }), { mode: 0o600 }); fs.renameSync(this.OUT + '.tmp', this.OUT); } catch (e) { this.err++; }
  }
  arm() { clearInterval(this.iv); this.at = this.o.now(); this.iv = setInterval(() => { try { this.tick(); } catch (e) { this.err++; } }, this.o.every); this.iv.unref(); }
  stop() { clearInterval(this.iv); }
  chk() { return this.o.now() - this.at > 5 * this.o.every + 10000 ? 'ช่องคำสั่งหยุดเดิน' : this.srv.o.maxConns !== (this.cap || this.def) ? 'เพดานจำนวนเครื่องไม่ตรงกับที่ตั้งไว้' : ''; }
  status() { return { on: this.o.now() - this.at > 5 * this.o.every + 10000 ? 0 : 1, cap: this.cap, n: this.n, err: this.err }; }
  guards(G) { G.reg({ id: 'owner_on', sys: 'ช่องคำสั่ง', n: 'ช่องคำสั่งยังเดินอยู่ และเพดานจำนวนเครื่องตรงกับที่ตั้งไว้', chk: () => this.chk(), fix: () => { this.load(); this.arm(); } }); }
}
function start(srv, o) { fs.mkdirSync(o.dir, { recursive: true, mode: 0o700 }); const w = new Owner(srv, o); srv.S.owner = w; w.arm(); return w; }
module.exports = { Owner, start, OLD, MINCAP };
