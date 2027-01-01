// โหมดเซิร์ฟเวอร์ไทยของชุดทดสอบ (รอบ 267 ทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม)
// ตั้ง IPO_TH=1 แล้วรันชุดทดสอบเดิมชุดไหนก็ได้: ตัวเกมจะคุยกับเซิร์ฟเวอร์ไทยตัวจริง (server/src) ผ่านตัวเชื่อม thai-db.js ตัวจริง และถูกตรวจด้วยกฎฐานข้อมูลจริง (firebase.rules)
// แทนฐานข้อมูลจำลองที่ไม่ตรวจกฎ ส่วนระบบบัญชีและ Firestore ยังใช้ตัวจำลองเดิม (ของจริงก็ยังอยู่กับ Firebase)
//   IPO_TH=1  ชุดทดสอบเดิมที่อ่านเขียนฐานข้อมูลจำลองตรงๆ ถูกต่อสายไปที่เซิร์ฟเวอร์ไทย ไฟล์เกมก่อนรอบ 267 (ไม่มีจุดตั้งที่อยู่) สลับโมดูลฐานข้อมูลเป็นตัวเชื่อมไทยโดยตรง
//   IPO_TH=2  ไม่ต่อสายข้าม ฐานข้อมูลจำลองของ Firebase ยังแยกอยู่ ใช้พิสูจน์ว่าไม่มีอะไรไปที่ Firebase (ชุด t_th267.js)
//   ขั้นที่ 3 ส่วนที่ 2ค (เกมรุ่นที่ทุกเครื่องใช้เซิร์ฟเวอร์ไทย): ไฟล์เกมที่มีจุดตั้งที่อยู่ ถูกแทนด้วยที่อยู่เซิร์ฟเวอร์ทดสอบทุกโหมด ตัวเลือกในเกมทำงานเอง ห้ามให้เกมในชุดทดสอบเห็นที่อยู่เครื่องจริง
//   ตัดเน็ตของเครื่องเดียว: cut(H, ctx, true) ปิดสายสดและคำขอไปเซิร์ฟเวอร์ไทยของเครื่องนั้น เครื่องอื่นและเซิร์ฟเวอร์ไม่กระทบ cut(H, ctx, false) ต่อคืน
// เบราว์เซอร์ทดสอบเรียก https://th.test และ wss://th.test/ws เหมือนเรียกเครื่องจริงบนอินเทอร์เน็ต ชุดทดสอบต่อสายไปที่เซิร์ฟเวอร์ไทยในเครื่องทดสอบให้
'use strict';
const fs = require('fs'), path = require('path');
const REPO = path.join(__dirname, '..', '..', '..');
const { createServer } = require(path.join(REPO, 'server', 'src', 'server.js'));
const { parsePath } = require(path.join(REPO, 'server', 'src', 'core.js'));
const BASE = 'https://th.test', MODE = process.env.IPO_TH || '';
const MARK = /const TH267_URL='[^']*';\/\*ipo-th267\*\//; // จุดตั้งที่อยู่เซิร์ฟเวอร์ไทยในไฟล์เกม (ว่าง หรือที่อยู่จริง) ชุดทดสอบแทนด้วยที่อยู่เซิร์ฟเวอร์ทดสอบเสมอ ไม่แตะเซิร์ฟเวอร์จริง
const META = /<meta name="ipo-th" content="[^"]*">/, mset = (s, u) => { const h = s.slice(0, 4000); return META.test(h) ? h.replace(META, '<meta name="ipo-th" content="' + u + '">') + s.slice(4000) : s; }; // รอบ 301: ที่อยู่เดียวกันที่หัวหน้าเว็บ (build.js คัดจากจุดตั้ง) สคริปต์ต้นหน้าใช้ส่งสัญญาณก่อนตัวเริ่มเกมโหลดถึง ต้องแทนคู่กับจุดตั้งเสมอ
const norm = p => String(p == null ? '' : p).split('/').filter(Boolean).join('/');

// รอบ 278: เปิดสมุดบัญชีเงินของเซิร์ฟเวอร์ในทุกชุดทดสอบ เกมจริงเล่นจริงเปลี่ยนเงินเมื่อไร เซิร์ฟเวอร์คิดเทียบทุกรายการ ผิดกติกา = พิมพ์บรรทัด สมุดเงินผิดกติกา แล้วด่านตก (tools/gate.js)
// ไม่นับ: gm เงินที่ชุดทดสอบตั้งเอง ext เงินที่เปลี่ยนนอก ev  open fork cut late ชุดทดสอบสลับเซฟ  step day lim once ชุดทดสอบตั้งขั้น เลื่อนนาฬิกา หรือล้างของรายวันเอง
const MSKIP = /:(gm|ext|open|opn-|fork|cut|step|day|lim|once|nol|form)$/;
const codes = M => [...M.by].filter(x => x[0].startsWith('c:')).map(x => x[0].slice(2) + ' ' + x[1]).join(' '); // เหตุที่เกิดจริงในชุดนี้ รวมจากบันทึกของด่านหลายเครื่องแล้วรู้ว่ากติกาไหนยังไม่เคยถูกใช้ในชุดไหนเลย (รอบ 284)
// รอบ 298: เปิดเซฟจริงของทุกคนเทียบกับสมุดในเซฟเดียวกัน ระหว่างเล่นและครั้งสุดท้ายก่อนจบ ไม่ตรง = ขึ้นเป็นเหตุ save:val หรือ save:low ในสมุดเล่มนั้นแล้วด่านตก (nol กับ form ไม่นับ ชุดทดสอบสร้างเซฟเก่าเองได้)
function truth(H, th) {
  if (process.env.IPO_TRUTH === '0') return; try { th.pbook = require(path.join(REPO, 'server', 'src', 'power-book.js')).start(th, {}); } catch (e) { console.log('สมุดเงินผิดกติกา 1 สมุดค่าพลังเปิดไม่ได้ ' + (e && e.message)); } /* รอบ 305 ค่าพลังคิดคู่ไปกับทุกชุดที่เปิดเกมจริง */ try { th.truth = require(path.join(REPO, 'server', 'src', 'truth.js')).start(th, { every: 2000, step: 200 }); } catch (e) { console.log('สมุดเงินผิดกติกา 1 ตัวเทียบยอดจริงเปิดไม่ได้ ' + (e && e.message)); return; }
  process.on('exit', () => { try { const T = th.truth; if (!T.on) return; for (const u of new Set([...T.at.keys(), ...T.want.keys()])) T.look(u); console.log('วัดได้ เทียบยอดจริงในเซฟ ' + T.n + ' ครั้ง ไม่ตรง ' + (T.who.val.size + T.who.low.size) + ' คน ไม่มีสมุด ' + (T.who.nol.size + T.who.form.size) + ' คน'); if (T.err) console.log('สมุดเงินผิดกติกา ' + T.err + ' ตัวเทียบยอดจริงพัง ' + T.lastE); const P = th.pbook; if (P) { const s = P.status(); console.log('วัดได้ สมุดค่าพลัง ตรวจ ' + s.n + ' ครั้ง จด ' + s.bad + ' รายการ สมุดไม่ครบ ' + s.half); if (s.err) console.log('สมุดเงินผิดกติกา ' + s.err + ' สมุดค่าพลังพัง ' + P.lastE); } } catch (e) { console.log('สมุดเงินผิดกติกา 1 เทียบยอดจริงไม่ได้ ' + (e && e.message)); } });
}
function money(H, th) {
  truth(H, th); items(H, th); realmL(H, th);
  if (process.env.IPO_MONEY === '0') return; try { th.money = require(path.join(REPO, 'server', 'src', 'money.js')).start(th, { file: null, every: 250, log: (...a) => { if (process.env.IPO_TH_LOG) console.log('[เงิน]', ...a); } }); } catch (e) { console.log('สมุดเงินผิดกติกา 1 เปิดไม่ได้ ' + (e && e.message)); return; }
  process.on('exit', () => { try { const M = th.money; if (!M.on) return; for (let i = 0; i < 200 && M.Q.length; i++) M.tick(); const s = M.status(), B = s.by.filter(x => !MSKIP.test(x[0])), n = B.reduce((a, x) => a + x[1], 0) + s.form + s.err; if (s.n) console.log('สมุดเงิน ' + s.uid + ' คน ' + s.n + ' รายการ\nวัดได้ เหตุของเงิน ' + codes(M)); if (n) { const L = M.db.prepare("SELECT w,d,r,c FROM led WHERE r NOT IN ('','gm','ext','open','opn-','fork','cut','step','day','lim','once') LIMIT 12").all(); console.log('สมุดเงินผิดกติกา ' + n + ' ' + JSON.stringify({ B, form: s.form, err: s.err, e: M.lastE, L })); } } catch (e) { console.log('สมุดเงินผิดกติกา 1 สรุปไม่ได้ ' + (e && e.message)); } });
}
// รอบ 284: สมุดของในกระเป๋าแบบเดียวกัน ผิดกติกา = พิมพ์บรรทัด สมุดของผิดกติกา แล้วด่านตก
// รอบ 314: ของใช้ร้านหยกที่ชุดทดสอบใส่กระเป๋าเอง (เหตุ gm ext) ไม่มีใบที่มา สมุดของใช้ร้านหยกจึงบอกว่าเกินถูกแล้ว ไม่นับเฉพาะบัญชีที่ชุดทดสอบใส่เอง บัญชีที่เล่นจริงต้องไม่ถูกบอกว่าเกินแม้ครั้งเดียว
const JX = /^(jade:over|puse:src|pkop:src|pfix:buy)$/, jadeOdd = M => { const put = new Set(M.db.prepare("SELECT uid,d FROM led WHERE r IN ('gm','ext','open','fork','cut')").all().filter(r => M.jade.RX.test(r.d)).map(r => r.uid)); return M.db.prepare("SELECT uid,w,d,r,c FROM led WHERE (w LIKE 'jade.%' AND r='over') OR (r='src' AND (w LIKE 'puse,%' OR w LIKE 'pkop,%')) OR (r='buy' AND w LIKE 'pfix,%')").all().filter(r => !put.has(r.uid)).map(r => [r.w, r.d, r.r, r.c]); };
function items(H, th) {
  if (process.env.IPO_ITEMS === '0') return; try { th.items = require(path.join(REPO, 'server', 'src', 'items.js')).start(th, { file: null, every: 250, log: (...a) => { if (process.env.IPO_TH_LOG) console.log('[ของ]', ...a); } }); } catch (e) { console.log('สมุดของผิดกติกา 1 เปิดไม่ได้ ' + (e && e.message)); return; }
  process.on('exit', () => { try { const M = th.items; if (!M.on) return; for (let i = 0; i < 200 && M.Q.length; i++) M.tick(); const s = M.status(), jo = M.jade.cheat /* ชุดที่ตั้งใจทำผิดเอง */ ? [] : jadeOdd(M), B = s.by.filter(x => !MSKIP.test(x[0]) && !JX.test(x[0])).concat(jo.length || s.jade.err ? [['ของใช้ร้านหยก', jo.length + s.jade.err, M.jade.lastE, jo.slice(0, 6)]] : []), n = B.reduce((a, x) => a + x[1], 0) + s.form + s.err; if (s.n) console.log('สมุดของ ' + s.uid + ' คน ' + s.n + ' รายการ\nวัดได้ เหตุของของ ' + codes(M)); if (n) { const L = M.db.prepare("SELECT w,d,r,c FROM led WHERE r NOT IN ('','gm','ext','open','opn-','fork','cut','step','day','lim','once') LIMIT 12").all(); console.log('สมุดของผิดกติกา ' + n + ' ' + JSON.stringify({ B, form: s.form, err: s.err, e: M.lastE, L })); } } catch (e) { console.log('สมุดของผิดกติกา 1 สรุปไม่ได้ ' + (e && e.message)); } });
}
// รอบ 286: สมุดขั้นพลังแบบเดียวกัน ผิดกติกา = พิมพ์บรรทัด สมุดขั้นพลังผิดกติกา แล้วด่านตก (ชุดทดสอบเร่งเวลาได้ จึงไม่นับเหตุ time)
function realmL(H, th) {
  if (process.env.IPO_REALM === '0') return; try { th.realm = require(path.join(REPO, 'server', 'src', 'realm.js')).start(th, { file: null, every: 250, log: (...a) => { if (process.env.IPO_TH_LOG) console.log('[ขั้น]', ...a); } }); } catch (e) { console.log('สมุดขั้นพลังผิดกติกา 1 เปิดไม่ได้ ' + (e && e.message)); return; }
  process.on('exit', () => { try { const M = th.realm; if (!M.on) return; for (let i = 0; i < 200 && M.Q.length; i++) M.tick(); const s = M.status(), B = s.by.filter(x => !MSKIP.test(x[0]) && !/:(time|gift)$/.test(x[0])), n = B.reduce((a, x) => a + x[1], 0) + s.form + s.err; if (s.n) console.log('สมุดขั้นพลัง ' + s.uid + ' คน ' + s.n + ' รายการ\nวัดได้ เหตุของขั้นพลัง ' + codes(M)); if (n) { const L = M.db.prepare("SELECT w,d,r,c FROM led WHERE r NOT IN ('','gm','ext','open','opn-','fork','cut','step','time','gift','day','lim','once') LIMIT 12").all(); console.log('สมุดขั้นพลังผิดกติกา ' + n + ' ' + JSON.stringify({ B, form: s.form, err: s.err, e: M.lastE, L })); } } catch (e) { console.log('สมุดขั้นพลังผิดกติกา 1 สรุปไม่ได้ ' + (e && e.message)); } });
}
// รอบ 312: ผู้ตัดสินของแต่งจากร้านหยกแบบเดียวกับเครื่องจริง (ตัดเสียงของที่ไม่ได้ซื้อ) ผู้เล่นปกติในชุดทดสอบต้องไม่โดนตัด โดนตัด = พิมพ์บรรทัดให้เห็น ชุดที่ตั้งใจส่งของปลอมตั้ง th.gearQuiet
function gearL(th) { try { th.gear = require(path.join(REPO, 'server', 'src', 'gear.js')).start(th, {}); } catch (e) { console.log('ผู้ตัดสินของแต่งเปิดไม่ได้ ' + (e && e.message)); return; } process.on('exit', () => { const c = th.gear.cnt; if (!th.gearQuiet && (c.cut || c.plate || c.fast || th.gear.err)) console.log('ของแต่งถูกเซิร์ฟเวอร์ตัด ' + JSON.stringify(th.gear.status())); }); }
async function boot(H) {
  const th = createServer({ port: 0, testAuth: true, dataFile: process.env.IPO_TH_DB || null, log: (...a) => { if (process.env.IPO_TH_LOG) console.log('[th]', ...a); } });
  th.port = await th.listen(); th.denials = [];
  try { th.city = require(path.join(REPO, 'server', 'src', 'city.js')).start(th, { env: {}, dir: '', log: () => { } }); } catch (e) { console.log('ระบบเมืองหลวงของชุดทดสอบเปิดไม่ได้ ' + (e && e.message)); } // รอบ 383: ชุดที่ต้องสั่งแบบเจ้าของตั้ง th.city.o.owner กับ th.S.estate.o.owner
  try { th.maker = require(path.join(REPO, 'server', 'src', 'maker.js')).start(th, {}); } catch (e) { console.log('เครื่องมือสร้างของของชุดทดสอบเปิดไม่ได้ ' + (e && e.message)); } // รอบ 350: ชุดที่ต้องสร้างของตั้งเจ้าของที่ th.maker.o.owner
  try { th.city = require(path.join(REPO, 'server', 'src', 'city.js')).start(th, { owner: '', env: {} }); } catch (e) { console.log('ระบบเมืองหลวงของชุดทดสอบเปิดไม่ได้ ' + (e && e.message)); } // รอบ 381: เครื่องจริงมีคิว ธนาคาร และใบเงินเสมอ ชุดที่ต้องเป็นเจ้าของตั้งที่ th.city.o.owner
  const hub = H.hub; try { th.friends = require(path.join(REPO, 'server', 'src', 'friends.js')).start(th, {}); } catch (e) { console.log('ระบบเพื่อนของชุดทดสอบเปิดไม่ได้ ' + (e && e.message)); } // รอบ 318: เครื่องจริงมีระบบเพื่อนเสมอ
  if (process.env.IPO_MONEY !== '0' && process.env.IPO_ITEMS !== '0' && process.env.IPO_REALM !== '0') { try { th.dice = require(path.join(REPO, 'server', 'src', 'dice.js')).start(th, { want: 1 }); } catch (e) { console.log('ผู้สุ่มของชุดทดสอบเปิดไม่ได้ ' + (e && e.message)); } if (th.dice) process.on('exit', () => { if (th.S.dice === th.dice && (th.dice.err || th.dice.cnt.no)) console.log('ผู้สุ่มของเซิร์ฟเวอร์ ผิดพลาด ' + th.dice.err + ' ไม่มีสิทธิ์ ' + th.dice.cnt.no + ' ' + th.dice.lastE); }); } // รอบ 342: เครื่องจริงเซิร์ฟเวอร์เป็นคนสุ่มของตก หลอม จารึก ทุกชุดจึงเล่นทางเดียวกับผู้เล่นจริง (ขั้นคิดคู่)
  if (global.__CLIP323) try { th.clips = require(path.join(REPO, 'server', 'src', 'clips.js')).start(th, global.__CLIP323); await th.clips.load(); } catch (e) { console.log('คลังเพลงของชุดทดสอบเปิดไม่ได้ ' + (e && e.message)); } // รอบ 323: ชุดที่ทดสอบคลังเพลงใส่รายการและตัวจำลองข้างนอกของตัวเอง ชุดอื่นไม่มีคลัง เกมจึงใช้ทางเดิมของเพลงในรถ
  th.engine.onDeny = (auth, what, at, why) => { th.denials.push({ uid: auth && auth.uid, what, at, why }); if (th.denials.length > 500) th.denials.shift(); if (process.env.IPO_TH_LOG) console.log('[th] ปฏิเสธ', what, at, why || '', auth && auth.uid); };
  if (MODE === '2') { money(H, th); gearL(th); return th; } // โหมด 2: ฐานข้อมูลจำลองของ Firebase ยังเป็นของจริงสำหรับเครื่องที่ไม่ได้ใช้เซิร์ฟเวอร์ไทย (ทางสำรอง) จึงไม่ต่อสายข้าม
  // โหมด 1: ชุดทดสอบเดิมบางชุดอ่านหรือเขียนฐานข้อมูลจำลองตรงๆ: ต่อไปที่เซิร์ฟเวอร์ไทยแทน (เขียนแบบผู้ดูแลระบบ ไม่ผ่านกฎ เหมือนตัวจำลองเดิม)
  hub.getAt = p => { const v = H.th.store.get(parsePath(norm(p))); return v === null ? null : JSON.parse(JSON.stringify(v)); };
  hub.write = (ops, page) => { H.th.engine.write(null, ops.map(o => ({ p: norm(o[0]), v: o[1] })), { admin: true }); hub.writes++; };
  Object.defineProperty(hub, 'root', { configurable: true, get() { return H.th.store.get([]) || {}; }, set() { } });
  const w318 = th.engine.onWrite; th.engine.onWrite = (ops, auth) => { const t = Date.now(); for (const op of ops) hub.wlog.push([t, op.p.join('/')]); if (hub.wlog.length > 20000) hub.wlog.splice(0, 5000); if (w318) w318(ops, auth); };
  money(H, th); gearL(th); return th;
}
const marked = s => s.split(MARK).length === 2, SET = 'const TH267_URL=' + JSON.stringify(BASE) + ';/*ipo-th267*/', ownSel = s => typeof s === 'string' && s.includes(SET);
function html(s) { if (!marked(s)) { if (MODE === '2') throw new Error('thmode: ไฟล์เกมไม่มีจุดตั้งที่อยู่เซิร์ฟเวอร์ไทย (ต้องเป็นไฟล์เกมตั้งแต่รอบ 267)'); return s; } return mset(s.replace(MARK, SET), BASE); }
// โหมดเดิม (IPO_TH=0): ที่อยู่ว่าง เกมใช้ฐานข้อมูลจำลองของ Firebase เหมือนก่อนรอบ 267 ไม่แตะเครื่องจริงเช่นกัน
function blank(s) { return marked(s) ? mset(s.replace(MARK, "const TH267_URL='';/*ipo-th267*/"), '') : s; }
// ไฟล์เกมยังมีที่อยู่เครื่องจริงอยู่หรือไม่ (ไม่ว่าง และยังไม่ถูกแทนด้วยที่อยู่ทดสอบ) ตัวเปิดเกมของชุดทดสอบทุกตัวต้องเช็กก่อนเปิด
const real = s => { s = String(s); const m = /const TH267_URL='([^']*)';\/\*ipo-th267\*\//.exec(s), t = /<meta name="ipo-th" content="([^"]*)">/.exec(s.slice(0, 4000)); return !!((m && m[1]) || (t && t[1] && t[1] !== BASE)); };
// รอบ 272: หน่วงเน็ตของเครื่องเดียว ทั้งขาไปและขากลับ ขาละ ms มิลลิวินาที (เน็ตจริงมีเวลาเดินทาง เครื่องทดสอบไม่มี) lag(H, ctx, 0) เลิกหน่วง ลำดับข้อความคงเดิม
function lag(H, ctx, ms) { const c = H.thCut && H.thCut.get(ctx); if (!c) throw new Error('thmode: ไม่รู้จักเครื่องนี้'); c.lag = Math.max(0, +ms || 0); }
function cut(H, ctx, off) { const c = H.thCut && H.thCut.get(ctx); if (!c) throw new Error('thmode: ไม่รู้จักเครื่องนี้'); c.off = !!off; if (c.off) for (const k of [...c.socks]) k(); }
async function attach(H, ctx) {
  const port = () => H.th.port, own = ownSel(H.html); // own = ไฟล์เกมมีตัวเลือกเซิร์ฟเวอร์และถูกใส่ที่อยู่เซิร์ฟเวอร์ทดสอบแล้ว ตัวเลือกในเกมทำงานเอง
  const net = { off: false, lag: 0, socks: new Set() }; (H.thCut = H.thCut || new Map()).set(ctx, net);
  if (own && process.env.IPO_TH_OPT !== '0') await ctx.addInitScript("try{if(!sessionStorage.getItem('th_t_once')){sessionStorage.setItem('th_t_once','1');localStorage.setItem('ipo_th267','1')}}catch(e){}"); // โหมด 2: เครื่องทดสอบอยู่ในกลุ่มที่เปิดใช้เซิร์ฟเวอร์ไทย (เหมือนผู้เล่นที่เปิดเกมด้วย ?th=1 มาแล้ว)
  await ctx.addInitScript("(()=>{const AU=window.__FFB_AUTH;if(!AU)return;let cu=AU.currentUser;const fix=v=>{if(v)v.getIdToken=async()=>'t.'+v.uid;return v};Object.defineProperty(AU,'currentUser',{configurable:true,get(){return cu},set(v){cu=fix(v)}});fix(cu)})()");
  if (!own) {
    const ADAPTER = fs.readFileSync(path.join(REPO, 'thai-db.js'), 'utf8');
    await ctx.route(/gstatic\.com\/firebasejs\/[^/]+\/firebase-database\.js/, route => route.fulfill({ status: 200, contentType: 'application/javascript', headers: { 'Access-Control-Allow-Origin': '*' }, body: ADAPTER + '\nawait thaiConnect({url:' + JSON.stringify(BASE) + ',token:()=>window.__FFB_AUTH.currentUser.getIdToken(),timeoutMs:20000});\n' }));
  } else {
    await ctx.route('https://game.test/thai-db.js*', route => route.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(path.join(REPO, 'thai-db.js'), 'utf8') }));
  }
  const rest = async route => {
    const rq = route.request(), u = new URL(rq.url()), mt = rq.method(); let r;
    if (net.off) return route.abort('internetdisconnected').catch(() => { });
    try { r = await fetch('http://127.0.0.1:' + port() + u.pathname + u.search, { method: mt, headers: ['PUT', 'PATCH', 'POST'].includes(mt) ? { 'Content-Type': 'application/json' } : {}, body: ['PUT', 'PATCH', 'POST'].includes(mt) ? (rq.postData() || '') : undefined }); }
    catch (e) { return route.abort('connectionrefused').catch(() => { }); }
    const body = Buffer.from(await r.arrayBuffer()), headers = {}; r.headers.forEach((v, k) => { if (!/^(content-length|transfer-encoding|connection|keep-alive)$/i.test(k)) headers[k] = v; });
    return route.fulfill({ status: r.status, headers, body }).catch(() => { });
  };
  await ctx.route(/^https:\/\/th\.test\//, rest);
  if (MODE !== '2') await ctx.route(/^https:\/\/[a-z0-9-]+\.firebaseio\.com\//, rest);
  await ctx.routeWebSocket(/^wss:\/\/th\.test\/ws/, ws => {
    let up; const q = []; let open = false, dead = false; const dly = f => net.lag > 0 ? void setTimeout(f, net.lag) : f();
    if (net.off) { try { ws.close({ code: 1006 }); } catch (x) { } return; }
    try { up = new WebSocket('ws://127.0.0.1:' + port() + '/ws'); } catch (e) { try { ws.close({ code: 1011 }); } catch (x) { } return; }
    const kill = () => { net.socks.delete(kill); if (dead) return; dead = true; try { ws.close({ code: 1006 }); } catch (x) { } try { up.close(); } catch (x) { } }; net.socks.add(kill);
    up.onopen = () => { open = true; for (const m of q.splice(0)) up.send(m); };
    up.onmessage = e => dly(() => { if (!dead) try { ws.send(e.data); } catch (x) { } });
    up.onclose = up.onerror = () => { net.socks.delete(kill); if (dead) return; dead = true; try { ws.close({ code: 1006 }); } catch (x) { } };
    ws.onMessage(m => dly(() => { if (dead) return; if (open) up.send(m); else q.push(m); }));
    ws.onClose(() => { net.socks.delete(kill); dead = true; try { up.close(); } catch (x) { } });
  });
}
module.exports = { boot, attach, html, blank, cut, lag, marked, real, ownSel, BASE, MARK, MODE };
