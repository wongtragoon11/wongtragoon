'use strict';
/* ใช้ผลด่านเดิมเมื่อไม่มีอะไรที่ด่านนั้นอ่านเปลี่ยน (รอบ 315 กฎเหล็กข้อ 41 ผู้บงการสั่ง 25 ธ.ค. 2569 13:33 และ 13:38) ของทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม
   ลายนิ้วของด่าน = เกม เซิร์ฟเวอร์ เครื่องมือ และตัวช่วยทดสอบทุกไฟล์ + ชุดของด่านนั้นกับชุดอื่นที่มันเรียก + บรรทัดของมันในรายการด่าน
   ที่ไม่อยู่ในลายนิ้วมีแค่ชุดของด่านอื่น เอกสาร และรายการด่าน  ด่านที่อ่านเอกสาร รายการด่าน หรือทั้งคลัง ใช้ลายนิ้วของทั้งคลัง จึงตรวจใหม่ทุกครั้ง
   แตะเกม เซิร์ฟเวอร์ หรือตัวช่วยแม้ไฟล์เดียว ลายนิ้วเปลี่ยนทุกด่าน = ตรวจครบเหมือนเดิม  เครื่องเป็นคนตัดสิน แชตเลือกด่านเองไม่ได้
   ด่านที่ตกแล้วลายนิ้วเท่าเดิม = ยังไม่ได้แก้ ส่งซ้ำไม่ได้ (กฎเหล็กข้อ 33 ห้ามสั่งซ้ำจนผ่าน) */
const crypto = require('crypto'), path = require('path');
const sha1 = s => crypto.createHash('sha1').update(s).digest('hex'), file = k => k.replace(/#\d+$/, ''), name = f => path.basename(f, '.js');
const FREE = /^(docs\/|[^/]+\.md$|tools\/gate(-times\.json|\.js)$)/, TEST = /^(tools\/tests-r209|server\/test)\//, MAXAGE = 6 * 3600000, HEX = /^[0-9a-f]{40}$/;
const SCAN = /['"`/]docs\/|['"`]docs['"`]|[\w-]\.md['"`]|gate\.js|gate-times|ls-files|ls-tree|readdir|\bglob(Sync)?\(|['"`]git['"` ]/;
const code = t => t.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n'), refs = t => new Set([...t.matchAll(/['"`/]([\w-]+)(?:\.js)?['"`]/g)].map(m => m[1]));
// steps รายการด่าน  keys รหัสด่าน  tree [[ไฟล์, รหัสเนื้อไฟล์], ...] ของทั้งคลัง  text(ไฟล์) เนื้อไฟล์   คืนลายนิ้วของทุกด่านตามลำดับ
function prints({ steps, keys, tree, text }) {
  const M = new Map(tree), gate = new Set(keys.map(file).filter(f => TEST.test(f) && M.has(f))), j = a => a.map(x => x.join(' ')).sort().join('\n'), T = new Map(), by = new Map();
  for (const [f] of tree) if (TEST.test(f) && /\.js$/.test(f)) { const t = code(text(f)); T.set(f, { r: refs(t), scan: SCAN.test(t) }); by.set(name(f), (by.get(name(f)) || []).concat(f)); }
  const near = f => { const S = new Set([f]), Q = [f]; while (Q.length) for (const n of T.get(Q.pop()).r) for (const x of by.get(n) || []) if (!S.has(x)) { S.add(x); Q.push(x); } return [...S]; };
  const all = sha1(j(tree)), base = sha1(j(tree.filter(([f]) => !gate.has(f) && !FREE.test(f))));
  return steps.map((s, i) => { const f = file(keys[i]); if (!gate.has(f)) return all; const N = near(f); if (N.some(x => T.get(x).scan)) return all; return sha1([base, JSON.stringify([s[1], String(s[2]), s[3], s[4] || {}]), ...N.filter(x => gate.has(x)).sort().map(x => x + ' ' + M.get(x))].join('\n')); });
}
// rows ผลของงานเดิม [{ k, ok, h, t }]   use ลำดับด่าน -> ผลเดิมที่ใช้ได้   same ลำดับด่านที่ตกไว้และยังไม่มีอะไรเปลี่ยน   ด่านสุดท้าย (ฐานของงาน) ตรวจใหม่เสมอ
function reuse({ keys, hs, rows }) {
  const by = new Map(), use = new Map(), same = []; for (const r of rows || []) if (r && typeof r.k === 'string') by.set(r.k, by.has(r.k) ? null : r);
  keys.slice(0, -1).forEach((k, i) => { const r = by.get(k); if (!r || !HEX.test(r.h || '') || r.h !== hs[i]) return; if (r.ok === true) use.set(i, r); else same.push(i); }); return { use, same };
}
// ผลของงานรหัส sha จากสาขา gate-results (ต้องดึงสาขานั้นมาก่อน) ครบทุกเครื่องจากการรันครั้งเดียวกันเท่านั้น ไม่ครบคืน null
const REF = 'refs/remotes/origin/gate-results:r';
function rows(sha, git) {
  const dir = REF + '/' + sha, P = String(git(['ls-tree', '--name-only', dir]) || '').split('\n').filter(f => /^\d+\.json$/.test(f)).map(f => { try { return JSON.parse(git(['show', dir + '/' + f])); } catch (e) { return null; } }).filter(Boolean);
  const run = Math.max(0, ...P.map(p => +p.run || 0)), G = P.filter(p => (+p.run || 0) === run); if (!G.length || G.length < G[0].n) return null;
  return [].concat(...G.map(p => (p.steps || []).map(s => Object.assign({}, s, { t: +s.t || +p.t || 0 }))));
}
// งานก่อนหน้าที่ใช้เทียบได้: อยู่ในประวัติของงานนี้ มีผลครบ มีลายนิ้ว และทุกแถวอายุไม่เกิน 6 ชั่วโมง เลือกงานที่ใหม่ที่สุด
function base(head, git, now) {
  let best = null; for (const s of String(git(['ls-tree', '--name-only', REF]) || '').split('\n').map(x => x.trim())) {
    if (!HEX.test(s) || s === head || git(['merge-base', '--is-ancestor', s, head]) === null) continue; const R = rows(s, git); if (!R || !R.length || !R.every(r => HEX.test(r.h || '') && r.t > 0 && r.t <= now + 60000 && now - r.t < MAXAGE)) continue;
    const t = Math.max(...R.map(r => r.t)); if (!best || t > best.t) best = { sha: s, t, rows: R };
  } return best;
}
const treeOf = (at, git) => String(git(['ls-tree', '-r', '-z', at]) || '').split('\0').map(l => /^\d+ blob ([0-9a-f]{40})\t([\s\S]+)$/.exec(l)).filter(Boolean).map(m => [m[2], m[1]]);
module.exports = { prints, reuse, rows, base, treeOf, MAXAGE, SCAN };
