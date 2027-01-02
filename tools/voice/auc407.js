'use strict';
// รอบ 407: บทพูดของหญิงสาวผู้ดำเนินการประมูลสองคน (ผู้บงการสั่ง 2 ม.ค. 2570 21:18 "มีเสียงสาวคนนำเสนอการประมูล") คนหนึ่งของโลกผู้ฝึกตน อีกคนของโลกปัจจุบัน
// ใช้: node tools/voice/auc407.js --lines   เพิ่มสองคนนี้ต่อท้าย lines376.json แล้วส่งสาขา voicejob/ชื่องาน ให้โรงงานเสียง   รวมผลด้วย python tools/voice/collect376.py --add โฟลเดอร์ผล
// เหตุการณ์ (ช่องที่สองของประโยค เกมเรียกด้วยคำนี้): hi เปิดตลาด  put วางขายแล้ว  new ขึ้นประมูล  bid มีคนให้ราคา  out ถูกแซง  n1 n2 n3 นับก่อนปิด  win ชนะ  sold ขายได้  none ไม่มีคนประมูล  back ของคืน
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const CAST = {
  auf: ['f', 'แม่นางผู้ดำเนินการประมูล', 'A young Thai woman in her early twenties, bright sweet clear voice, elegant confident auction hostess, lively and inviting', 'เชิญทุกท่านชมของล้ำค่าชิ้นนี้ให้ชัดๆ ก่อนตัดสินใจเจ้าค่ะ'],
  aum: ['f', 'พิธีกรสาวผู้ดำเนินการประมูล', 'A young Thai woman in her mid twenties, cheerful polished television host voice, clear and energetic, friendly smile', 'ขอเชิญทุกท่านชมสินค้าชิ้นนี้ให้ชัดๆ ก่อนตัดสินใจนะคะ'],
};
const T = (e, h) => ({
  hi: ['ยินดีต้อนรับสู่ตลาดประมูล' + e, 'เชิญเลือกชมของในตลาดได้เลย' + e],
  put: ['วางขายให้เรียบร้อยแล้ว' + e, 'รับของขึ้นชั้นวางแล้ว' + e],
  new: ['ของชิ้นใหม่ขึ้นแท่นประมูลแล้ว' + e, 'เปิดประมูลของชิ้นใหม่ เชิญเสนอราคาได้เลย' + e, 'มีของดีมาเปิดประมูลอีกชิ้นแล้ว' + e],
  bid: ['มีผู้ให้ราคาสูงขึ้นแล้ว' + e, 'ราคาขยับขึ้นแล้ว มีท่านใดให้มากกว่านี้ไหม' + h, 'ได้ราคาใหม่แล้ว เชิญเสนอราคาต่อได้' + e],
  out: ['มีผู้ให้ราคาแซงท่านแล้ว' + e, 'ราคาของท่านถูกแซงแล้ว จะสู้ต่อไหม' + h],
  n1: ['ครั้งที่หนึ่ง'], n2: ['ครั้งที่สอง'], n3: ['ครั้งที่สาม'],
  win: ['ขอแสดงความยินดีด้วย ท่านชนะการประมูล' + e, 'ของชิ้นนี้เป็นของท่านแล้ว' + e],
  sold: ['ขายแล้ว' + e, 'ปิดการประมูล ขายได้แล้ว' + e],
  none: ['ไม่มีผู้เสนอราคา ขอปิดการประมูลชิ้นนี้' + e, 'น่าเสียดาย ชิ้นนี้ไม่มีผู้ประมูล' + e],
  back: ['ส่งของคืนเจ้าของแล้ว' + e],
});
const L = { auf: T('เจ้าค่ะ', 'เจ้าคะ'), aum: T('ค่ะ', 'คะ') }, id = (w, t) => w + '.' + crypto.createHash('sha1').update(w + '|' + t).digest('hex').slice(0, 8);
const people = Object.keys(CAST).map(k => { const c = CAST[k]; return { id: k, kind: 'auc', g: c[0], name: c[1], desc: c[2], ref: '', cal: c[3], lines: Object.keys(L[k]).flatMap(s => L[k][s].map(t => [id(k, t), 'auc.' + s, t])) }; });
if (process.argv.includes('--lines')) { const p = path.join(__dirname, 'lines376.json'), J = JSON.parse(fs.readFileSync(p, 'utf8')); J.people = J.people.filter(q => !CAST[q.id]).concat(people); fs.writeFileSync(p, JSON.stringify(J)); console.log('ผู้ดำเนินการประมูล', people.length, 'คน ประโยค', people.reduce((a, q) => a + q.lines.length, 0)); }
module.exports = { CAST, L, people };
