'use strict';
// รอบ 408 (กฎเหล็กข้อ 67): ข้อผิดพลาดที่ถูกกลืนต้องเป็นศูนย์ เล่นเกมจริงบนสำเนาที่ทุก catch จดก่อนกลืน (tools/swallow.js)
//   ในด่านตรวจเต็ม: เล่น 4 ชุดที่แตะทุกระบบกว้างที่สุด    บนเครื่องลองซ้ำ 10 เครื่อง (IPO_N = เลขเครื่อง): แบ่งชุดที่เปิดเกมจริงทั้งหมดของด่านกันเล่น คำสั่งเดียวจึงกวาดครบทุกชุด
//   ชุดนี้เปิด chromium เล่นเกมจริงหลายนาที ตัวเช็คเร็ว (precheck ข้อ B306-03) จึงข้ามให้ด่านเต็มกับเครื่องลองซ้ำเป็นคนรัน
// รัน: node --no-warnings tools/tests-r209/r408/t_swallow408.js index.html   ต้องขึ้น ผ่าน 4 ไม่ผ่าน 0
const fs = require('fs'), os = require('os'), path = require('path'), W = require('../../swallow'), R = path.join(__dirname, '../../..'), SRC = path.resolve(process.argv[2] || 'index.html');
let pass = 0, fail = 0; const T = (name, c, info) => { if (c) pass++; else { fail++; console.log('  FAIL ' + name + (info !== undefined ? ' :: ' + String(info).slice(0, 6000) : '')); } };
const BASE = ['self266', 't_keysweep', 't_priv237', 't_item331'], N = +process.env.IPO_N || 0, f = path.join(os.tmpdir(), 'sw408-' + process.pid + '.html'), g = f.replace('.html', 'x.html');
const ids = W.make(SRC, f), all = W.suites().filter(s => !W.SKIP.test(s.n)), known = ids.filter(x => x[0] !== '?').length;
T('ก1 สำเนาจดได้ทุก catch ของเกมและรู้ไฟล์จริงของแต่ละจุด', ids.length > 5000 && known / ids.length > .98, [ids.length, known]);
T('ก2 อ่านรายชื่อชุดที่เปิดเกมจริงจากด่านได้ครบ', all.length > 90 && BASE.every(n => all.some(s => s.n === n)), all.length);
// พิสูจน์ว่าตัวจดจับได้จริง: ใส่จุดพังหนึ่งจุดที่ถูกกลืนในสำเนาอีกใบ ต้องถูกจับ
{ const s = fs.readFileSync(f, 'utf8'), a = s.indexOf('/*ipo-boot-end*/'), id = ids.length; fs.writeFileSync(g, s.slice(0, a) + '\n;try{null.x408}catch(e){__SW9(' + id + ',e)}\n' + s.slice(a)); const r = W.play(all.filter(x => x.n === 'self266'), g), b = W.judge(r.H, ids.concat([['ทดสอบ', 1, 'จุดพังที่ใส่เอง']])); T('ก3 ใส่จุดพังที่ถูกกลืนหนึ่งจุด ตัวจดจับได้', b.some(x => /^ทดสอบ:1 TypeError/.test(x)), b.slice(0, 3).join(' / ') || 'ไม่จับอะไรเลย'); }
const list = N ? W.split(all, 10)[N - 1] : all.filter(s => BASE.includes(s.n)), r = W.play(list, f, 1), bad = W.judge(r.H, ids); bad.forEach(b => console.log('วัดใหม่ ' + b));
T('ข1 ไม่มีข้อผิดพลาดที่ถูกกลืนใน ' + list.length + ' ชุด' + (N ? ' (กองที่ ' + N + ' จาก 10)' : ''), !bad.length, bad.length + ' จุด'); for (const x of [f, g]) try { fs.unlinkSync(x); } catch (e) { }
console.log('== t_swallow408 ผ่าน ' + pass + ' ไม่ผ่าน ' + fail); process.exit(fail ? 1 : 0);
