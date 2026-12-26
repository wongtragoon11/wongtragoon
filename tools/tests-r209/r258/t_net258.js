// รอบ 258: กันบั๊ก B258-01 ทุกเครื่องดึงตำแหน่งของผู้เล่นทุกคนทั้งเกม (presence ทั้งก้อน) ถี่เกินไป
// เดิมระบบเรือดึงทุก 4 วินาที ระบบผู้ติดตามดึงทุก 6 วินาที แม้หน้าจอดับ เดือนธันวาคม 2569 ใช้ข้อมูลวันละ 30 ถึง 55 GB
// ใช้: node tools/tests-r209/r258/t_net258.js index.html  ผู้เล่น 1 คน เปิดเกมแบบเดียวกับที่ผู้เล่นเจอจริง
// นับจำนวนครั้งที่เครื่องผู้เล่นขอ presence ทั้งก้อนจากเซิร์ฟเวอร์จำลอง ในแต่ละสถานการณ์ และตรวจว่าข้อมูลผู้ติดตามของคนอื่นยังมาครบ
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), { mk, wrap, sleep, done } = LIB;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const L = require('../r210/lib210');
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r258/t_net258.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, {});
  const hub = H.hub, orig = hub.handle.bind(hub), CNT = [];
  hub.handle = (page, op, a) => { try { if (op === 'get' && a && String(a.path).replace(/^\/+|\/+$/g, '') === 'presence') CNT.push(Date.now()) } catch (e) {} return orig(page, op, a) };
  // รอบ 346 (B346-03): ตั้งนาฬิกาของเครื่องทดสอบเป็น 20:25 เวลาไทยเสมอ สงครามสำนักเปิดอยู่ ข้อ จ1 จึงได้ตรวจทุกครั้งไม่ขึ้นกับเวลาที่รัน
  const th = new Date(Date.now() + 7 * 36e5), off = (20 * 60 + 25 - (th.getUTCHours() * 60 + th.getUTCMinutes())) * 6e4, CX = await H.mkCtx({});
  await CX.addInitScript(o => { const D = Date, N = D.now.bind(D); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(N() + o); } static now() { return N() + o; } }; }, off);
  const A = wrap(await H.client('ผู้ทดสอบรอบสองห้าแปด', 'r258a@test.x', { ctx: CX })); await L.setup(A); await sleep(3000);
  const ev = s => A.ev(s);
  const win = async ms => { const t0 = Date.now(); const end = t0 + ms; while (Date.now() < end) { await ev('(S.hp=mhp(),1)'); await sleep(Math.min(5000, end - Date.now())) } return CNT.filter(t => t >= t0).length };
  const c258 = async () => (await A.chk()).map(String).filter(t => /รอบ 258/.test(t));

  // ---------- ก. ตัวดึงแบบใช้ร่วมมีอยู่ ตัวตรวจตอนเริ่มไม่แจ้ง ----------
  T('ก1 มีตัวดึงตำแหน่งทั้งเกมแบบใช้ร่วม HOOK.presAll258 และตัวตรวจตอนเริ่มไม่แจ้งเรื่องนี้', (await ev("typeof HOOK.presAll258==='function'")) === true && !(await A.dgh()).map(String).some(t => /รอบ 258/.test(t)));

  // ---------- ข. ผู้เล่นทั่วไป เปิดจออยู่ ไม่ได้อยู่ในเขตสู้ได้เสมอ ----------
  const z0 = await ev("(()=>{const z=zoneAt(S.x,S.y);return z?z.id:''})()");
  const n1 = await win(45000);
  T('ข1 อยู่แผนที่ทั่วไป 45 วินาที ดึงตำแหน่งทั้งเกมไม่เกิน 5 ครั้ง (เดิมราว 18 ครั้ง) แผนที่ ' + z0 + ' ดึง ' + n1 + ' ครั้ง', n1 >= 1 && n1 <= 5, n1);
  const st = await ev("(()=>{const P=HOOK.presAllState258();return {n:P.n,hit:P.hit}})()");
  T('ข2 ระบบเรือใช้ก้อนเดียวกับระบบผู้ติดตาม (มีการใช้ซ้ำ ' + st.hit + ' ครั้ง)', st.hit >= 1, st);

  // ---------- ค. ข้อมูลผู้ติดตามของผู้เล่นอื่นที่อยู่ไกลเจ้าของยังมาครบ ----------
  const me = await ev("(()=>{const z=zoneAt(S.x,S.y);return {x:Math.round(S.x),y:Math.round(S.y),z:z?z.id:''}})()");
  // รอบ 349 (B349-08): เวลาของแถวต้องเป็นนาฬิกาเดียวกับเครื่องทดสอบ (off) ไม่อย่างนั้นรันก่อน 20:25 เกมเห็นเป็นแถวเก่าหลายชั่วโมงแล้วไม่นับ ตกทุกครั้ง
  const put = () => hub.write([['presence/90_90/fk258', { n: 'ผู้เล่นทดสอบไกล', x: 3600, y: 3600, z: me.z, t: Date.now() + off, lv: 30, pv: 0, sn: 'สำนักทดสอบ', fl: [['ศิษย์ทดสอบ', 'd', me.x + 3, me.y + 2, 20, me.z, 'guard']] }]], null);
  put(); let fol = false; for (let i = 0; i < 12 && !fol; i++) { await sleep(2500); put(); fol = await ev("(window.__XLIVE||[]).some(v=>v&&v.id==='fk258~0'&&v.n==='ศิษย์ทดสอบ')") }
  T('ค1 ผู้ติดตามของผู้เล่นอื่นที่เจ้าของอยู่ไกลยังขึ้นในรายชื่อรอบตัว ภายใน 30 วินาที', fol === true, { นาฬิกาเร็วกว่าจริงนาที: Math.round(off / 6e4) });
  hub.write([['presence/90_90/fk258', null]], null);

  // ---------- ง. ผู้ติดตามของตัวเองอยู่ในเขตสู้ได้เสมอ (จำลองผ่านตัวบอกของระบบผู้ติดตาม HOOK.folFZ) ต้องดึงถี่เหมือนเดิม ----------
  await ev("(window.__T258=HOOK.folFZ,HOOK.folFZ=j=>j===0?{z:'sw1',x:100,y:100,n:'ศิษย์ทดสอบ'}:null,1)");
  await sleep(7000); const n2 = await win(30000);
  const fr2 = await ev("(()=>{const X=window.__XPL163;return !!(X&&X.t&&Date.now()-X.t<8000)})()");
  await ev("(HOOK.folFZ=window.__T258,1)");
  T('ง1 ผู้ติดตามของตัวเองอยู่ในเขตสู้ได้เสมอ 30 วินาที ดึง 3 ถึง 8 ครั้ง ข้อมูลผู้เล่นในเขตสดไม่เกิน 8 วินาที ดึง ' + n2 + ' ครั้ง', n2 >= 3 && n2 <= 8 && fr2 === true, { n2, fr2 });
  // ---------- จ. อยู่ในเขตสู้ได้เสมอ ยังดึงถี่พอให้ตัดสินการตีศิษย์ได้เหมือนเดิม ----------
  const fz = await ev("(()=>{const z=Z.find(q=>/^sw[1-4]$/.test(q.id)&&q.r);if(!z)return null;for(let k=0;k<200;k++){const x=Math.round(z.r[0]+(z.r[2]-z.r[0])*(.3+.4*Math.random())),y=Math.round(z.r[1]+(z.r[3]-z.r[1])*(.3+.4*Math.random()));const q=zoneAt(x,y);if(q&&q.id===z.id&&!(typeof isSolid==='function'&&isSolid(x,y)))return {id:z.id,x,y}}return null})()");
  if (fz) {
    await A.tp(fz.x, fz.y); await sleep(2500);
    const zin = await ev("(()=>{const z=zoneAt(S.x,S.y);return z?z.id:''})()");
    // รอบ 346 (B346-03): อสูรในเขตตีตัวละครทดสอบตายได้ระหว่างรอ แล้วไปเกิดที่หมู่บ้าน ซึ่งดึงห่างขึ้นถูกแล้ว จึงเติมเลือดถี่ๆ ในหน้าเกม และดูว่ายังอยู่ในเขตจนจบ
    await ev("(window.hp346=setInterval(()=>{S.hp=mhp()},50),1)"); const n3 = await win(30000), zend = await ev("(clearInterval(window.hp346),(zoneAt(S.x,S.y)||{}).id)");
    const fresh = await ev("(()=>{const X=window.__XPL163;return !!(X&&X.t&&Date.now()-X.t<8000)})()");
    if (zin === fz.id) T('จ1 เดินเข้าเขตสงครามสำนัก (' + zin + ') 30 วินาที ดึง 3 ถึง 8 ครั้ง ข้อมูลผู้เล่นในเขตสดไม่เกิน 8 วินาที ดึง ' + n3 + ' ครั้ง', n3 >= 3 && n3 <= 8 && fresh === true && zend === zin, { zin, zend, n3, fresh });
    else T('จ1 เข้าเขตสงครามสำนักไม่ได้ทั้งที่ตั้งนาฬิกาเป็นช่วงที่เปิด', false, { zin });
  } else T('จ1 หาเขตสู้ได้เสมอในแผนที่ไม่พบ', false);

  // ---------- ฉ. โลกปัจจุบัน ----------
  let mwOk = false; try { await L.goMw(A); mwOk = true } catch (e) {}
  if (mwOk) {
    await sleep(3000); const zmw = await ev("(()=>{const z=zoneAt(S.x,S.y);return z?[z.id,!!z.mw]:null})()");
    const n4 = await win(45000);
    T('ฉ1 อยู่โลกปัจจุบัน 45 วินาที ดึงตำแหน่งทั้งเกมไม่เกิน 3 ครั้ง (ตรวจตัวเองทุก 20 วินาที ช่วง 45 วินาทีมีได้ 2 หรือ 3 ครั้งตามจังหวะ B263-08) ดึง ' + n4 + ' ครั้ง แผนที่ ' + JSON.stringify(zmw), n4 <= 3, { n4, zmw });
  } else T('ฉ1 เข้าโลกปัจจุบันไม่ได้', false);

  // ---------- ช. ตัวตรวจเบื้องหลังไม่แจ้ง และไม่มีข้อผิดพลาดในคอนโซล ----------
  const k = await c258();
  T('ช1 ตัวตรวจเบื้องหลังไม่แจ้งเรื่องการดึงตำแหน่งทั้งเกม', k.length === 0, k);
  const er9 = A.errors.filter(e => !/อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/.test(String(e)));/* รอบ 263 (B263-03): คำเตือนเวลาคิดของอสูรเดินเตร่ขึ้นกับความเร็วเครื่องทดสอบ กรองแบบ ROAM */
  T('ช2 ไม่มีข้อผิดพลาดในคอนโซลของผู้เล่น', er9.length === 0, er9.slice(0, 3));
  await H.close(); process.exit(done('รอบ 258 การดึงตำแหน่งทั้งเกม') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
