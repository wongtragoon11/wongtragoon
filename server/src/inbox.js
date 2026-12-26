'use strict';
// ช่องประกาศจากเครื่องเซิร์ฟเวอร์เอง (รอบ 271 ผู้บงการสั่ง 24 ธ.ค. 2569 04:55 ให้บอกผู้เล่นก่อนรีเซ็ตว่าแก้อะไร)
// คนที่เข้าเครื่องเซิร์ฟเวอร์ได้ (งาน GitHub ผ่าน server/deploy/announce-live.sh) วางไฟล์ inbox/announce.json ในโฟลเดอร์ข้อมูล โปรแกรมอ่านแล้วเขียนแถวประกาศของผู้พัฒนาให้เอง
// ไม่มีทางเรียกจากอินเทอร์เน็ต ไม่มีพอร์ตเพิ่ม เกมทุกเครื่องที่ออนไลน์ได้ยินทันทีทางช่อง giftall เดิม (ตัวรับรอบที่ 71) คนออฟไลน์ได้ยินตอนเข้าเกมครั้งถัดไปภายใน 7 วัน
// ไฟล์: {id:'รหัสไม่ซ้ำ', at:เวลาเครื่อง, msg:'ข้อความไม่เกิน 300 ตัวอักษร'} ผลอยู่ที่ inbox/announce.out  ไฟล์เก่าเกิน 2 นาทีทิ้ง (กันประกาศเรื่องที่ผ่านไปแล้วตอนเริ่มบริการใหม่)
const fs = require('fs'), path = require('path');
const { ownerUid, clean } = require('../deploy/fb-announce.js');
const OLD = 120000;
// ประกาศที่จบเร็ว ไม่ค้างให้คนที่เข้าเกมทีหลังฟัง (B283-09): คำเตือนเริ่มใหม่ถูกลบทันทีที่บริการเปิดขึ้นมา เพราะเริ่มใหม่ไปแล้ว ข่าวก่อนขึ้นของใหม่ (กฎเหล็กข้อ 28 tools/golive.js) เหลือฉบับล่าสุดฉบับเดียว
const SOON = 'เซิร์ฟเวอร์จะเริ่มใหม่ในอีก', NEWS = 'อัปเดตเกมรอบนี้ ', HALT = 'ยกเลิกการเริ่มใหม่แล้ว'; // รอบ 349: ยกเลิกแล้วคำเตือนที่ค้างต้องหายไปด้วย
function check(j, now, seen) {
  if (!j || typeof j !== 'object' || typeof j.id !== 'string' || !/^[A-Za-z0-9_-]{4,40}$/.test(j.id)) return 'badid';
  if (seen.has(j.id)) return 'dup';
  if (!Number.isFinite(j.at) || Math.abs(now - j.at) > OLD) return 'old';
  const m = clean(j.msg); if (typeof j.msg !== 'string' || !m) return 'empty'; if (m.length > 300) return 'toolong'; if (/[<>]/.test(m)) return 'badchar';
  return '';
}
function start(srv, dir, rulesFile, pushId, o) {
  const opt = Object.assign({ every: 1000, log: () => { } }, o || {}), F = path.join(dir, 'announce.json'), OUT = path.join(dir, 'announce.out'), seen = new Set(), st = { n: 0, bad: 0 };
  const uid = ownerUid(rulesFile); fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  // รอบ 276: put ประกาศข้อความเดียว word (ถ้ามี) = ลบประกาศเดิมของผู้พัฒนาที่มีคำนี้ก่อน คนที่เข้าเกมทีหลังจึงได้ยินฉบับล่าสุดฉบับเดียว drop = ลบประกาศเรื่องที่จบแล้ว แตะเฉพาะแถวประกาศ (an:1) ไม่แตะของขวัญ
  st.drop = word => { if (typeof word !== 'string' || word.length < 4) return 0; const g = srv.store.get(['giftall']) || {}, ops = []; for (const k of Object.keys(g)) { const v = g[k]; if (v && typeof v === 'object' && v.an === 1 && v.by === uid && typeof v.msg === 'string' && v.msg.includes(word)) ops.push({ p: ['giftall', k], v: null }); } for (let i = 0; i < ops.length; i += 100) srv.engine.write(null, ops.slice(i, i + 100), { admin: true }); return ops.length; };
  st.dropPre = pre => { const g = srv.store.get(['giftall']) || {}, ops = []; for (const k of Object.keys(g)) { const v = g[k]; if (v && typeof v === 'object' && v.an === 1 && v.by === uid && typeof v.msg === 'string' && v.msg.startsWith(pre)) ops.push({ p: ['giftall', k], v: null }); } for (let i = 0; i < ops.length; i += 100) srv.engine.write(null, ops.slice(i, i + 100), { admin: true }); return ops.length; };
  st.put = (msg, word) => { const err = check({ id: 'self', at: 0, msg }, 0, new Set()); if (err) { st.bad++; opt.log('ประกาศของโปรแกรมใช้ไม่ได้', err); return err; } if (word) st.drop(word); srv.engine.write(null, [{ p: 'giftall/' + pushId(srv.o.now()), v: { an: 1, msg: clean(msg), f: 'ผู้พัฒนา', by: uid, t: { '.sv': 'timestamp' } } }], { admin: true }); st.n++; return ''; };
  // รอบ 310 (ผู้บงการสั่ง 25 ธ.ค. 2569 08:59 ให้อ่านแชทแล้วตอบผู้เล่น): วางไฟล์ chat.json = ขอแชทโลกตอนนี้ (ข้อความล่าสุดของแต่ละคน ซึ่งผู้เล่นทุกคนเห็นอยู่แล้ว) ผลอยู่ที่ chat.out ไม่มีรหัสบัญชี ไม่แตะข้อความส่วนตัวและแชทสำนัก
  const CQ = path.join(dir, 'chat.json'), CO = path.join(dir, 'chat.out');
  const chat = () => { try { fs.unlinkSync(CQ); } catch (e) { return; } const g = srv.store.get(['worldchat']) || {}, L = Object.values(g).filter(v => v && typeof v === 'object' && typeof v.m === 'string').map(v => ({ t: +v.t || 0, n: clean(String(v.n || '')).slice(0, 24), m: clean(v.m).slice(0, 130) })).sort((a, b) => a.t - b.t).slice(-60); try { fs.writeFileSync(CO + '.tmp', JSON.stringify(L), { mode: 0o600 }); fs.renameSync(CO + '.tmp', CO); } catch (e) { } };
  const tick = () => {
    chat();
    let raw; try { raw = fs.readFileSync(F, 'utf8'); } catch (e) { return; }
    let j = null, err = '', key = ''; try { j = JSON.parse(raw); } catch (e) { }
    try { fs.unlinkSync(F); } catch (e) { return; } // ลบไม่ได้ ไม่ทำต่อ กันประกาศซ้ำทุกรอบ
    err = check(j, Date.now(), seen);
    if (!err) try { seen.add(j.id); key = pushId(srv.o.now()); for (const p of [SOON, NEWS]) if (clean(j.msg).startsWith(p)) st.dropPre(p); if (clean(j.msg).startsWith(HALT)) { st.dropPre(SOON); st.dropPre(HALT); } srv.engine.write(null, [{ p: 'giftall/' + key, v: { an: 1, msg: clean(j.msg), f: 'ผู้พัฒนา', by: uid, t: { '.sv': 'timestamp' } } }], { admin: true }); st.n++; } catch (e) { err = 'write'; }
    if (err) st.bad++;
    const r = { id: j && typeof j.id === 'string' ? j.id.slice(0, 40) : '', ok: err ? 0 : 1, err, key, conns: srv.S.conns.size };
    try { fs.writeFileSync(OUT + '.tmp', JSON.stringify(r)); fs.renameSync(OUT + '.tmp', OUT); } catch (e) { }
    opt.log('ประกาศจากเครื่องเซิร์ฟเวอร์', err || 'ส่งแล้ว', 'เครื่องที่ต่ออยู่', r.conns);
  };
  let iv; st.every = opt.every; st.unarm = () => clearInterval(iv); st.arm = () => { clearInterval(iv); st.at = Date.now(); iv = setInterval(() => { st.at = Date.now(); try { tick(); } catch (e) { opt.log('ช่องประกาศผิดพลาด', String(e && e.message || e)); } }, opt.every); iv.unref(); }; st.arm(); // รอบ 278: ตัวกัน say_on เรียก arm เมื่อหยุดเดิน
  try { st.old = st.dropPre(SOON); } catch (e) { opt.log('ลบคำเตือนเริ่มใหม่ที่จบแล้วไม่ได้', String(e && e.message || e)); }
  srv.S.inbox = st; return { stop: st.unarm, tick, st };
}
module.exports = { start, check, OLD, SOON, NEWS, HALT };
