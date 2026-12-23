'use strict';
// ช่องประกาศจากเครื่องเซิร์ฟเวอร์เอง (รอบ 271 ผู้บงการสั่ง 24 ธ.ค. 2569 04:55 ให้บอกผู้เล่นก่อนรีเซ็ตว่าแก้อะไร)
// คนที่เข้าเครื่องเซิร์ฟเวอร์ได้ (งาน GitHub ผ่าน server/deploy/announce-live.sh) วางไฟล์ inbox/announce.json ในโฟลเดอร์ข้อมูล โปรแกรมอ่านแล้วเขียนแถวประกาศของผู้พัฒนาให้เอง
// ไม่มีทางเรียกจากอินเทอร์เน็ต ไม่มีพอร์ตเพิ่ม เกมทุกเครื่องที่ออนไลน์ได้ยินทันทีทางช่อง giftall เดิม (ตัวรับรอบที่ 71) คนออฟไลน์ได้ยินตอนเข้าเกมครั้งถัดไปภายใน 7 วัน
// ไฟล์: {id:'รหัสไม่ซ้ำ', at:เวลาเครื่อง, msg:'ข้อความไม่เกิน 300 ตัวอักษร'} ผลอยู่ที่ inbox/announce.out  ไฟล์เก่าเกิน 2 นาทีทิ้ง (กันประกาศเรื่องที่ผ่านไปแล้วตอนเริ่มบริการใหม่)
const fs = require('fs'), path = require('path');
const { ownerUid, clean } = require('../deploy/fb-announce.js');
const OLD = 120000;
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
  const tick = () => {
    let raw; try { raw = fs.readFileSync(F, 'utf8'); } catch (e) { return; }
    let j = null, err = '', key = ''; try { j = JSON.parse(raw); } catch (e) { }
    try { fs.unlinkSync(F); } catch (e) { return; } // ลบไม่ได้ ไม่ทำต่อ กันประกาศซ้ำทุกรอบ
    err = check(j, Date.now(), seen);
    if (!err) try { seen.add(j.id); key = pushId(srv.o.now()); srv.engine.write(null, [{ p: 'giftall/' + key, v: { an: 1, msg: clean(j.msg), f: 'ผู้พัฒนา', by: uid, t: { '.sv': 'timestamp' } } }], { admin: true }); st.n++; } catch (e) { err = 'write'; }
    if (err) st.bad++;
    const r = { id: j && typeof j.id === 'string' ? j.id.slice(0, 40) : '', ok: err ? 0 : 1, err, key, conns: srv.S.conns.size };
    try { fs.writeFileSync(OUT + '.tmp', JSON.stringify(r)); fs.renameSync(OUT + '.tmp', OUT); } catch (e) { }
    opt.log('ประกาศจากเครื่องเซิร์ฟเวอร์', err || 'ส่งแล้ว', 'เครื่องที่ต่ออยู่', r.conns);
  };
  const iv = setInterval(() => { try { tick(); } catch (e) { opt.log('ช่องประกาศผิดพลาด', String(e && e.message || e)); } }, opt.every); iv.unref();
  srv.S.inbox = st; return { stop: () => clearInterval(iv), tick, st };
}
module.exports = { start, check, OLD };
