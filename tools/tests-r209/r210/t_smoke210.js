// รอบ 210: ชุดพิสูจน์ตัวช่วยทดสอบ r210/lib210.js กับไฟล์เกมปัจจุบัน (ทดสอบเท่านั้น) คุมเวลาเซิร์ฟเวอร์ ฟังข้อความ รอเงื่อนไข เก็บสถานะทุกก้าว ฉีดความผิดพลาด วัดเวลาตัวตรวจ
// ใช้: node r210/t_smoke210.js ไฟล์เกม   ต้องได้ 15 ข้อ
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const L = require('./lib210');
const J = JSON.stringify;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r210/t_smoke210.js ไฟล์เกม'); process.exit(2) }
  const T00 = Date.now(), tl = s => console.log('-- ' + s + ' (' + ((Date.now() - T00) / 1000).toFixed(1) + ' วินาที)');
  const H = await mk(file, {});
  const A = wrap(await H.client('ทดสอบตัวช่วยเอ', 's210a@test.x', {}));
  await L.setup(A); await sleep(1500);
  const ROAM = /^อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/;
  const chk = async X => (await X.chk()).filter(t => !ROAM.test(String(t)));
  const key = async (k, gap) => { await A.page.keyboard.press(k); await sleep(gap == null ? 200 : gap) };
  const body = () => A.ev('[S.mw.hun,S.mw.thi,S.mw.ene,S.x,S.y]');
  const near = (a, b, d) => a.every((v, i) => Math.abs(v - b[i]) <= d);

  // ---------- ก. เวลาเซิร์ฟเวอร์ ----------
  tl('ก');
  const raw = await L.clockRaw(A);
  T('ก1 ที่มาของเวลา: HOOK.vc คืน MP liveList srvNow / HOOK.srvNow เป็นตัวเดียวกัน / ตัวจำลองส่งค่าเลื่อน 0 มาแล้ว / ระบบเวลาและศูนย์กลางสถานะของโลกปัจจุบันอ่านเวลาเดียวกับ srvNow', J(raw.keys) === J(['MP', 'liveList', 'srvNow']) && raw.off === 0 && raw.offT === 'number' && raw.plain && raw.same && [raw.srv, raw.hook, raw.mwT, raw.stT].every(v => Math.abs(v - raw.dev) <= 50), raw);
  const g = await L.goMw(A); await sleep(1200);
  const b0 = await body();
  let c7; try { c7 = await L.clockThai(A, '07:30', { wd: 'weekday' }) } catch (e) { console.log('   หมายเหตุ: ' + e.message + ' ใช้วันใดก็ได้แทน'); c7 = await L.clockThai(A, '07:30', {}) }
  const k7 = await L.clock(A), wk = k7.th.wd >= 1 && k7.th.wd <= 5;
  const h7 = await L.hearDo(A, () => key('Shift+Equal'), 700);
  const re7 = new RegExp('^ตอนนี้เวลา 7 นาฬิกา 3[01] นาที วัน(อาทิตย์|จันทร์|อังคาร|พุธ|พฤหัสบดี|ศุกร์|เสาร์)ที่ ' + k7.th.d + ' .* พ\\.ศ\\. ' + (k7.th.y + 543) + ' ช่วงกลางวัน ตามนาฬิกาของโลกปัจจุบัน ไฟถนนปิดอยู่' + (wk ? ' ช่วงเวลาเร่งด่วนตอนเช้า' : '$'));
  T('ก2 เลื่อนเวลาเซิร์ฟเวอร์ไป 07:30 เวลาไทย แล้วกดปุ่มนาฬิกา (Shift เท่ากับ) ในโลกปัจจุบัน: เกมพูดเวลา 7 นาฬิกา 30 นาที ช่วงกลางวัน ไฟถนนปิด (วันทำงานมีช่วงเร่งด่วนตอนเช้า) และข้อความเดียวกันขึ้นในช่องที่ตัวอ่านหน้าจออ่าน', g.ok && k7.th.h === 7 && k7.th.mi === 30 && h7.say.some(t => re7.test(t)) && h7.ra.concat(h7.rp).some(t => t.indexOf('7 นาฬิกา 3') >= 0) && h7.bad.length === 0, [g, c7, k7, h7]);
  await sleep(2500);
  const m3 = await L.mark(A); await sleep(1500); const h3 = await L.heard(A, m3), b1 = await body(), c3 = await chk(A);
  T('ก3 หลังเลื่อนเวลา ตัวกันของเกมไม่ปฏิเสธ: ตัวตรวจเบื้องหลังว่าง ไม่มี error ค่าของร่างกายและตำแหน่งเท่าเดิม (ตัวช่วยประทับเวลาของร่างกายให้) เกมไม่พูดว่าผู้เล่นหายไปนาน', c3.length === 0 && A.errs().length === 0 && near(b1, b0, 3) && !h3.all.some(t => /ระหว่างที่เจ้าไม่อยู่/.test(t)), [c3, A.errs().slice(0, 3), b0, b1, h3.say]);
  let refuse = ''; try { await L.clockSet(A, Date.now() + 25 * 3600000) } catch (e) { refuse = e.message }
  const gf = await L.guardProbe(A, 25 * 3600000), gb = await L.guardProbe(A, -25 * 3600000), g0 = await chk(A);
  console.log('   ตัวกันตอนเลื่อนบวก 25 ชั่วโมง', J(gf), 'ลบ 25 ชั่วโมง', J(gb));
  const ONL = /ออนไลน์: นาฬิกาเครื่องต่างจากเซิร์ฟเวอร์เกิน 1 วัน/;
  T('ก4 ตัวกันของเกมมีจริง: เลื่อนเกิน 1 วัน (ลองในคำสั่งเดียวแล้วคืนค่า) ตัวตรวจของระบบออนไลน์ฟ้องทั้งสองทิศ ตัวช่วยจึงไม่ยอมเลื่อนเกิน 23.5 ชั่วโมงและบอกเหตุผล หลังลองแล้วตัวตรวจกลับมาว่าง', /23\.5 ชั่วโมง/.test(refuse) && gf.some(x => ONL.test(x)) && gb.some(x => ONL.test(x)) && g0.length === 0, [refuse, gf, gb, g0]);
  await L.clockSet(A, L.thaiTarget(Date.now(), '17:59:40', {})); await sleep(2400);
  const m5 = await L.mark(A), r5 = await L.clockRate(A, 30);
  const u5 = await L.until(A, async () => (await L.heard(A, m5)).say.some(t => /ฟ้าเริ่มมืด ไฟถนน/.test(t)), { ms: 6000, msg: 'เกมประกาศว่าไฟถนนสว่างขึ้นหลังเวลาเร่งข้าม 18:00' });
  const q1 = await L.clock(A); await sleep(1000); const q2 = await L.clock(A), ratio = (q2.srv - q1.srv) / (q2.dev - q1.dev);
  T('ก5 เร่งเวลาเซิร์ฟเวอร์ 30 เท่าจาก 17:59:40: ลูปเกมของโลกปัจจุบันเห็นเวลาข้าม 18:00 เองและประกาศว่าไฟถนนสว่างขึ้น เวลาเซิร์ฟเวอร์เดินเร็ว 30 เท่าของเวลาเครื่อง', u5.ok && Math.abs(ratio - 30) < 0.5 && r5.leftMs > 60000, [u5, ratio, r5]);
  await L.clockRate(A, 1); const q3 = await L.clock(A); await sleep(600); const q4 = await L.clock(A), ratio1 = (q4.srv - q3.srv) / (q4.dev - q3.dev);
  const h6 = await L.hearDo(A, () => key('Shift+Equal'), 600), c6 = await chk(A);
  T('ก6 กลับเป็นอัตราปกติ: เวลาต่อเนื่อง ไม่ย้อน เดินเท่าเวลาเครื่อง กดปุ่มนาฬิกาเกมพูดเวลา 18 นาฬิกา ไฟถนนเปิดอยู่ ตัวตรวจว่าง', q3.srv >= q2.srv && Math.abs(ratio1 - 1) < 0.05 && h6.say.some(t => /^ตอนนี้เวลา 18 นาฬิกา/.test(t) && /ไฟถนนเปิดอยู่/.test(t)) && c6.length === 0, [q2.srv, q3.srv, ratio1, h6.say, c6]);

  // ---------- ข. ข้อความที่พูด ----------
  tl('ข');
  const bs = L.badSpeech(['ค่า undefined', 'ปกติดี', 'เหลือ NaN บาท', 'ยื่นบัตร', '[object Object]', '']);
  T('ข1 ตัวจับข้อความเสีย: จับ undefined NaN [object คำต้องห้าม และข้อความว่าง ไม่จับข้อความปกติ และตลอดชุดจนถึงตรงนี้เกมไม่พูดข้อความเสีย', bs.length === 5 && !bs.includes('ปกติดี') && h7.bad.length === 0 && h6.bad.length === 0, bs);
  const fill = await A.ev("(()=>{const a=window.__SAYS;let n=0;while(a.length<5000){a.push([Date.now(),'เติมให้เต็ม']);n++}return [n,a.length]})()");
  const m2 = await L.mark(A); await key('Shift+Equal', 600); const h2 = await L.heard(A, m2), len2 = await A.ev('window.__SAYS.length');
  T('ข2 จุดที่จดทนการตัดรายการเก่าของตัวดัก: เติมรายการจนเต็ม 5000 จดจุด กดปุ่มนาฬิกา (ตัวดักตัดทิ้ง 1000 รายการ) ยังได้เฉพาะข้อความหลังจุดที่จด', len2 < 5000 && !h2.lost && h2.say.length >= 1 && h2.say.length <= 3 && h2.say.every(t => t !== 'เติมให้เต็ม') && h2.say.some(t => /^ตอนนี้เวลา/.test(t)), [fill, len2, h2.say, h2.lost]);

  // ---------- ค. รอเงื่อนไข ----------
  tl('ค');
  const u1 = await L.until(A, 'window.__MW.ticks>0&&window.__MW.inMw', { ms: 3000, msg: 'ลูปเกมเดิน' });
  const u2 = await L.until(A, 'window.__MW.inMw===false', { ms: 700, every: 100, msg: 'ออกจากโลกปัจจุบันเอง (ต้องไม่เกิด)' });
  const u3 = await L.until(A, 'ไม่มีตัวแปรนี้210', { ms: 400, every: 100, msg: 'คำสั่งพัง' });
  T('ค1 รอเงื่อนไข: สำเร็จคืนทันที / หมดเวลาคืนข้อความที่บอกชื่อเงื่อนไข เวลาที่รอ และค่าสุดท้าย / คำสั่งพังไม่ถือว่าสำเร็จ', u1.ok && u1.ms < 3000 && !u2.ok && u2.ms >= 700 && u2.ms < 2500 && /ออกจากโลกปัจจุบันเอง/.test(u2.why) && /700/.test(u2.why) && /false/.test(u2.why) && !u3.ok && /__err/.test(u3.why), [u1, u2, u3]);

  // ---------- ง. เก็บสถานะทุกก้าว ----------
  tl('ง');
  const bd0 = await body(), kd0 = await L.clock(A);
  const dayT0 = Math.floor((Date.now() - 12 * 3600000) / 60000) * 60000, md0 = Math.floor(((dayT0 + L.TZ) % L.DAY) / 60000);
  const expPh = 5 - ([300, 420, 1020, 1140, 1380].includes(md0) ? 1 : 0), expLt = 2 - ([360, 1080].includes(md0) ? 1 : 0);
  const READ = "(()=>{const W=M.sys.time,p=W.parts();return {m:p.h*60+p.mi,wd:p.wd,ph:W.phaseOf(p),lt:W.lightsOn(p),rush:W.rushOf(p),txt:W.clockTxt(undefined,true)}})()";
  const INV = `(cur,prev,i,t,acc)=>{const d=new Date(t+25200000),m=d.getUTCHours()*60+d.getUTCMinutes(),wd=d.getUTCDay(),o=[];
    const ph=m<300?'ดึก':m<420?'รุ่งเช้า':m<1020?'กลางวัน':m<1140?'เย็น':m<1380?'ค่ำ':'ดึก',lt=m>=1080||m<360,rush=(wd===0||wd===6)?'':(m>=420&&m<540)?'เช้า':(m>=990&&m<1170)?'เย็น':'';
    if(cur.m!==m||cur.wd!==wd)o.push('เวลาที่เกมอ่านไม่ตรงกับเวลาที่ตั้ง');if(cur.ph!==ph)o.push('ช่วงของวันผิด');if(cur.lt!==lt)o.push('ไฟถนนผิด');if(cur.rush!==rush)o.push('ช่วงเร่งด่วนผิด');
    if(prev){if((cur.m-prev.m+1440)%1440!==1)o.push('เวลากระโดด');if(cur.ph!==prev.ph)acc.ph=(acc.ph||0)+1;if(cur.lt!==prev.lt)acc.lt=(acc.lt||0)+1}
    if(!/^ตอนนี้เวลา /.test(cur.txt))o.push('ข้อความนาฬิกาผิดรูป');return o}`;
  const s1 = await L.sample(A, { n: 1440, stepMs: 60000, t0: dayT0, read: READ, inv: INV, keep: 60 });
  T('ง1 เต็มวันจำลอง 1440 ก้าว ก้าวละ 1 นาที (จากเวลาเครื่องลบ 12 ชั่วโมงถึงบวก 12 ชั่วโมง): ทุกก้าวระบบเวลาของเกมอ่านเวลา ช่วงของวัน ไฟถนน และช่วงเร่งด่วน ตรงกับตัวคิดอิสระของชุดทดสอบ เวลาไม่กระโดด ไม่มีค่าเสีย ช่วงของวันเปลี่ยน 5 ครั้ง ไฟถนนเปลี่ยน 2 ครั้ง', s1.n === 1440 && s1.nb === 0 && (s1.acc.ph || 0) === expPh && (s1.acc.lt || 0) === expLt && s1.trace.length === 24 && s1.t1 - s1.t0 === 86400000, { n: s1.n, nb: s1.nb, bad: s1.bad, acc: s1.acc, expPh, expLt, ms: s1.ms });
  const s2 = await L.sample(A, { n: 1440, stepMs: 60000, t0: dayT0, read: 'M.sys.time.phaseOf(M.sys.time.parts())', inv: "(cur)=>cur==='เย็น'?'ช่วงเย็น (ตั้งใจให้ผิด)':''", cap: 5 });
  const s3 = await L.sample(A, { n: 10, stepMs: 1000, read: '({v:i===7?0/0:1,w:i===8?undefined:2})' });
  const m17 = s2.bad.length ? Math.floor(((s2.bad[0].t + L.TZ) % L.DAY) / 60000) : -1;
  T('ง2 ข้อควบคุมที่ตั้งใจให้ผิด: ข้อคงที่ ห้ามเป็นช่วงเย็น ถูกรายงาน 120 ก้าว เก็บรายละเอียด 5 ข้อแรก ข้อแรกอยู่ในช่วง 17:00 ถึง 18:59 / ค่า NaN ที่ก้าว 7 และ undefined ที่ก้าว 8 ถูกจับพร้อมเลขก้าว', s2.nb === 120 && s2.bad.length === 5 && m17 >= 1020 && m17 < 1140 && s3.nb === 2 && s3.bad[0].i === 7 && /ไม่ใช่จำนวนจำกัด/.test(s3.bad[0].w) && s3.bad[1].i === 8 && /undefined/.test(s3.bad[1].w), [s2.nb, s2.bad, m17, s3.bad]);
  const s4 = await L.sample(A, { n: 40, stepMs: 250, step: 'M.busy=0;M.tick()', read: '[M.ticks,S.x,S.y,S.mw.hun,S.mw.thi,S.mw.ene,M.err]', inv: "(c,p)=>{const o=[];if(p){if(c[0]!==p[0]+1)o.push('ลูปเกมไม่ได้เดินหนึ่งรอบต่อก้าว');if(c[1]!==p[1]||c[2]!==p[2])o.push('ตำแหน่งผู้เล่นเปลี่ยนเอง');if(c[6]!==p[6])o.push('มีข้อผิดพลาดใหม่ในระบบ')}return o}" });
  await sleep(1300);
  const bd1 = await body(), kd1 = await L.clock(A), cd = await chk(A);
  T('ง3 สั่งลูปเกมของโลกปัจจุบันเดินทีละก้าว 40 ก้าว (10 วินาทีจำลอง): เดินหนึ่งรอบต่อก้าว ผู้เล่นไม่ขยับ ไม่มีข้อผิดพลาดใหม่ / หลังเก็บสถานะทั้งสามรอบ นาฬิกากลับมาต่อเนื่องจากเดิม ค่าของร่างกายเท่าเดิม ตัวตรวจว่าง', s4.n === 40 && s4.nb === 0 && Math.abs((kd1.srv - kd0.srv) - (kd1.dev - kd0.dev)) < 100 && near(bd1, bd0, 3) && cd.length === 0, [s4.bad, kd1.srv - kd0.srv, kd1.dev - kd0.dev, bd0, bd1, cd]);

  // ---------- ฉ. ฉีดความผิดพลาด ----------
  tl('ฉ');
  const FB = { inj: 'delete NPC7.mwbench', re: '/จุดออกกำลังกาย ม้านั่ง และทางเดินรอบสวน กด Enter ได้/' };
  const f1 = await L.faultDirect(A, FB), f0 = await L.faultDirect(A, { inj: 'void 0', re: FB.re });
  const af = await A.ev('typeof NPC7.mwbench');
  T('ฉ1 ฉีดความผิดพลาดแบบตรงกับกฎของรอบ 209 (ลบตัวรับปุ่ม Enter ของม้านั่ง): ตัวตรวจเห็น ตัวซ่อมซ่อม ตัวตรวจว่าง ของของผู้เล่นเท่าเดิม ลูปเกมเดิน / ข้อควบคุมที่ไม่ฉีดอะไร ตัวช่วยต้องรายงานว่าไม่ผ่านพร้อมเหตุผล', f1.ok && af === 'function' && !f0.ok && /ตัวตรวจไม่เห็น/.test(f0.why), [f1, f0, af]);

  // ---------- ช. วัดเวลา ----------
  tl('ช');
  const c1 = await L.costChk(A, 'life', 100);
  console.log('   เวลาตัวตรวจ', J(c1));
  T('ช1 วัดเวลาตัวตรวจของระบบชีวิตประจำวัน: มีกฎไม่น้อยกว่า 5 ข้อ ได้ตัวเลขที่เป็นจำนวนจำกัด มากกว่า 0 และตัวตรวจของโลกปัจจุบันทั้งก้อนไม่ถูกกว่าของระบบเดียว', c1.rules >= 5 && c1.chkMs > 0 && c1.chkMs < 5 && Number.isFinite(c1.mwChkMs) && c1.mwChkMs >= c1.chkMs, c1);

  // ---------- ฌ. จบ ----------
  tl('ฌ');
  await L.clockOffSet(A, 0); const real = await L.clockReal(A), rw = await L.clockRaw(A); await sleep(1500);
  const eA = A.errs(), cA = await chk(A), me = await A.ev('[window.__MW.err,window.__MW.last,window.__MW.tellBad]');
  T('ฌ1 คืนนาฬิกาจริง (MP.off กลับเป็นช่องธรรมดาค่า 0) ตลอดทั้งชุดไม่มี error ในคอนโซล ตัวตรวจเบื้องหลังว่าง ระบบโลกปัจจุบันไม่มีข้อผิดพลาดสะสม', real === 1 && rw.plain && rw.off === 0 && eA.length === 0 && cA.length === 0 && me[0] === 0 && me[2] === 0, [real, rw.off, rw.plain, eA.slice(0, 4), cA, me]);
  const bad = done('พิสูจน์ตัวช่วยทดสอบรอบ 210');
  console.log('ใช้เวลา ' + ((Date.now() - T00) / 1000).toFixed(1) + ' วินาที');
  await H.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
