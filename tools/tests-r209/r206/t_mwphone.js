// รอบ 206: โลกปัจจุบันบนโทรศัพท์ ลองเล่นแบบผู้เล่นที่ใช้ TalkBack (แตะปุ่มในเมนูโทรศัพท์ ไม่กดคีย์บอร์ด) (ทดสอบเท่านั้น) ใช้: node r206/t_mwphone.js ไฟล์เกม
// ทางเดินของผู้เล่น: เปิดหมวดแผนที่และเดินทาง แตะนาฬิกา / แตะ M เลือกประตูมิติ เดินไปถึง แตะโต้ตอบ แตะก้าวผ่านประตูมิติ / ในโลกปัจจุบันแตะนาฬิกา แตะเดินหน้า แตะบอกตำแหน่ง แตะ M เลือกที่หมาย / กลับหมู่บ้าน
// ตรวจทั้งสิ่งที่เกมพูด (say) และสิ่งที่ตัวอ่านหน้าจออ่านจริงจากช่อง RA และ RP (window.__SPK)
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const UA = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36';
const DEVX = ";try{if(localStorage.getItem('__t_dev')==='1'){GMV.acct=()=>true;DA.t=0}}catch(e){}";
const J = JSON.stringify;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r206/t_mwphone.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, { extra: DEVX });
  const pctx = await H.mkCtx({ userAgent: UA, viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  await pctx.addInitScript(() => { try { localStorage.setItem('__t_dev', '1') } catch (e) {} });
  const P = wrap(await H.client('ทดสอบมือถือโลกปัจจุบัน', 'mwph206@test.x', { ctx: pctx })); const pg = P.page;
  await P.ev("(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null;render()}}catch(e){}return 1})()"); await sleep(800);
  const mmL = () => pg.evaluate(() => [...document.querySelectorAll('#mobmain > *')].map(e => [e.tagName === 'BUTTON' ? 'B' : 'D', e.textContent, e.dataset.f || '', e.getAttribute('aria-label') || '']));
  const tap = async re => { const r = await pg.evaluate(src => { const r = new RegExp(src); const b = [...document.querySelectorAll('#mob button')].find(e => !e.closest('[hidden]') && r.test(e.textContent)); if (!b) return null; b.click(); return b.textContent }, re.source); await sleep(200); return r };
  const tapF = async f => { const r = await pg.evaluate(f => { const b = document.querySelector('#mob [data-f="' + f + '"]'); if (!b || b.closest('[hidden]')) return null; b.click(); return b.textContent }, f); await sleep(200); return r };
  const kind = () => P.ev('mobKind');
  const waitKind = async k => { for (let i = 0; i < 40; i++) { if ((await kind()) === k) return true; await sleep(100) } return false };
  const spk = t0 => P.ev(`window.__SPK.filter(x=>x[0]>=${t0}).map(x=>x[1]+':'+x[2])`);
  const waitWalk = async ms => { const end = Date.now() + ms; await sleep(400); while (Date.now() < end) { if (!(await P.ev('walk'))) return true; await sleep(250) } return false };
  const home = async () => { for (let i = 0; i < 4 && (await kind()) !== 'home'; i++) { if (!(await tap(/^กลับหน้าหลัก$/))) await tap(/^ปิดเมนูนี้$/); await sleep(150) } return (await kind()) === 'home' };
  T('1 โหมดโทรศัพท์ทำงาน บัญชีได้รับอนุญาต', (await P.ev('[isMob,window.__MW.ok()]')).every(Boolean));
  await home();

  // ---------- หมวดแผนที่และเดินทาง: ปุ่มนาฬิกา ----------
  await tapF('g:map'); await waitKind('grp:map'); let L = await mmL();
  const ck = L.find(x => x[2] === 'c:S+Equal');
  T('2 หมวดแผนที่และเดินทางมีปุ่ม นาฬิกา บอกเวลา วันที่ และช่วงของวัน (ไม่มีชื่อปุ่มคีย์บอร์ดปน)', !!ck && ck[1] === 'นาฬิกา บอกเวลา วันที่ และช่วงของวัน', L.map(x => x[1] + '|' + x[2]).slice(0, 20));
  let t0 = await P.mark(); await tapF('c:S+Equal'); await sleep(500); let sy = await P.says(t0), sp = await spk(t0);
  T('3 แตะนาฬิกาในหมู่บ้าน ได้ยินเวลาไทย วันที่ ปีพุทธศักราช และช่วงของวัน ตัวอ่านหน้าจออ่านจริง', sy.some(t => /^ตอนนี้เวลา \d{1,2} นาฬิกา.* พ\.ศ\. 25\d\d ช่วง\S+ เวลาประเทศไทย$/.test(t)) && sp.some(t => /ตอนนี้เวลา/.test(t)), [sy, sp]);
  await home();

  // ---------- แตะ M เลือกประตูมิติ เดินไปถึง แตะโต้ตอบ แตะก้าวผ่าน ----------
  const SP = await P.ev(`(()=>{const V=[311,305];for(let r=6;r<=12;r++){for(let dy=r;dy>=-r;dy--)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=V[0]+dx,y=V[1]+dy,z=zoneAt(x,y);if(!z||z.id!=='v')continue;if(SOLID.length&&solidAt(x,y))continue;if(W.some(w=>w.npc&&w.z==='v'&&Math.abs(w.x-x)<=1&&Math.abs(w.y-y)<=1))continue;if(heightAt(x,y)>0||window.__AUDIO.surfAt(x,y)==='water')continue;return [x,y]}}return null})()`);
  await P.tp(SP[0], SP[1]); await sleep(300); await home();
  await tapF('q:KeyM'); await waitKind('menu'); L = await mmL();
  const gi = L.findIndex(x => /^ประตูมิติสู่โลกปัจจุบัน/.test(x[1]));
  t0 = await P.mark(); if (gi >= 0) await pg.evaluate(i => document.querySelectorAll('#mobmain > *')[i].click(), gi);
  let fin = await waitWalk(40000); sy = await P.says(t0); let p = await P.ev('[S.x,S.y]');
  T('4 แตะ M แล้วแตะ ประตูมิติสู่โลกปัจจุบัน เกมเดินไปถึงเอง (ห่างไม่เกิน 2 ก้าว)', gi >= 0 && fin && Math.hypot(p[0] - 311, p[1] - 305) <= 2 && sy.some(t => /^ถึง ประตูมิติสู่โลกปัจจุบัน \(กด Enter\) แล้ว อยู่ห่างประมาณ \d+ ก้าว$/.test(t)), [gi, fin, p, sy.slice(-3)]);
  await home(); t0 = await P.mark(); await tapF('q:Enter'); await waitKind('menu'); L = await mmL();
  T('5 แตะโต้ตอบที่ประตูมิติ เปิดเมนู หัวข้อเป็นรายการแรก ตามด้วยปิดเมนูนี้ และ 3 ทางเลือก', L[0][1] === 'ประตูมิติสู่โลกปัจจุบัน' && L[1][1] === 'ปิดเมนูนี้' && /^ก้าวผ่านประตูมิติ/.test(L[2][1]) && L.length === 5, L.map(x => x[1]));
  t0 = await P.mark(); await tap(/^ก้าวผ่านประตูมิติ ไปกรุงเทพมหานคร โลกปัจจุบัน/); await sleep(1500); sy = await P.says(t0); sp = await spk(t0); p = await P.ev('[S.x,S.y,(zoneAt(S.x,S.y)||{}).id,mobKind]');
  T('6 แตะก้าวผ่านประตูมิติ ไปถึงลานประตูมิติของหมู่บ้านรื่นรมย์ ได้ยินคำบอกครั้งแรก ตัวอ่านหน้าจออ่านจริง กลับหน้าหลักของเมนูโทรศัพท์', p[2] === 'mw1' && p[0] === 12300 && p[1] === 40326 && p[3] === 'home' && sy.some(t => /^เจ้าก้าวผ่านประตูมิติ ลืมตาขึ้นที่ลานประตูมิติ/.test(t)) && sp.some(t => /ลืมตาขึ้นที่ลานประตูมิติ/.test(t)), [p, sy, sp.slice(-4)]);

  // ---------- ในโลกปัจจุบัน ----------
  await tapF('g:map'); await waitKind('grp:map'); t0 = await P.mark(); await tapF('c:S+Equal'); await sleep(400); sy = await P.says(t0);
  T('7 แตะนาฬิกาในโลกปัจจุบัน ได้ยินเรื่องไฟถนนด้วย', sy.some(t => /^ตอนนี้เวลา .* ตามนาฬิกาของโลกปัจจุบัน ไฟถนน(เปิด|ปิด)อยู่/.test(t)), sy);/* รอบ 218: ในโลกปัจจุบันนาฬิกาบอกเวลาของที่นั่น ไม่พูดว่าเวลาประเทศไทย */
  await home(); await P.ev('(S.f=0,1)'); t0 = await P.mark(); for (let i = 0; i < 22; i++)await tapF('mv:ArrowUp'); sy = await P.says(t0); p = await P.ev('[S.x,S.y]');
  T('8 แตะเดินหน้า 22 ครั้ง เดินขึ้นเหนือ 22 ก้าว ผ่านประตูมิติ ลงทางเท้า ขึ้นทางม้าลาย ได้ยินชื่อพื้น (รอบ 207 ทางเท้าเป็นแผ่นหิน เสียงเท้าต่างจากถนน)', p[0] === 12300 && p[1] === 40304 && sy.indexOf('เหยียบทางเท้าพื้นปูนริมถนนเลียบเมือง') >= 0 && sy.indexOf('เหยียบทางม้าลายพื้นปูน') > sy.indexOf('เหยียบทางเท้าพื้นปูนริมถนนเลียบเมือง')/* รอบ 226: ชื่อพื้นตามพื้นที่และวัสดุที่เลือก */, [p, sy.filter(t => /^เหยียบ|^ชน/.test(t))]);
  await tapF('g:map'); await waitKind('grp:map'); t0 = await P.mark(); await tapF('c:KeyR'); await sleep(400); sy = await P.says(t0);
  T('9 แตะบอกตำแหน่ง ได้ยินว่าอยู่บนทางม้าลายกลาง ข้ามถนนเลียบเมือง', sy.some(t => /^พิกัด x 301 y 305 อยู่ที่บนทางม้าลายกลาง ข้ามถนนเลียบเมือง ย่านรื่นรมย์ กรุงเทพมหานคร โลกปัจจุบัน ยืนบน ทางม้าลาย/.test(t)), sy);
  await home(); await tapF('q:KeyM'); await waitKind('menu'); L = await mmL();
  T('10 แตะ M ในโลกปัจจุบัน (ยืนข้างนอก) รายการที่หมายข้างนอก 31 แห่ง (รอบ 218: เมนู M แยกข้างในกับข้างนอกอาคาร จุดในร้านสะดวกซื้อ 21 จุดไม่อยู่ในรายการของข้างนอก ร้านเหลือประตูทางเข้า เพิ่มบอร์ดงานหมู่บ้าน ไม้กั้น รถรับซื้อของเก่า แผงขายในสวน และแมวจร) มีปุ่มปิดเมนูทั้งต้นและท้าย', L[0][1] === 'แผนที่และจุดเชื่อมโยง ย่านรื่นรมย์ กรุงเทพมหานคร โลกปัจจุบัน' && L.length === 36 + 3/* รอบ 223: ร้านเช่ารถรื่นรมย์ 4 จุดข้างนอก */ + 1/* รอบ 223 ส่วนที่ 2: หมวดรถยนต์ในย่านอยู่บนสุด */ &&/* รอบ 221: ประตูทางเข้าร้านกาแฟรื่นรมย์อยู่ข้างนอก (จุดอื่นของร้านกาแฟอยู่ข้างใน) */ L.some(x => /^ประตูทางเข้าร้านกาแฟรื่นรมย์/.test(x[1])) &&/* รอบ 211 เพิ่มประตูล็อบบี้คอนโด รอบ 218 เหลือเฉพาะข้างนอก */ !L.some(x => /แลกเงิน|ตู้แช่|เคาน์เตอร์คิดเงิน|ประตูทางออก/.test(x[1])) && L.some(x => /^ประตูทางเข้าร้านสะดวกซื้อรื่นรมย์/.test(x[1])) && L[L.length - 1][1] === 'ปิดเมนูนี้', [L.length, L.map(x => x[1].slice(0, 30))]);
  const di = L.findIndex(x => /^ประตูหมู่บ้านรื่นรมย์และป้อมยาม/.test(x[1])); t0 = await P.mark(); await pg.evaluate(i => document.querySelectorAll('#mobmain > *')[i].click(), di);
  fin = await waitWalk(40000); sy = await P.says(t0); p = await P.ev('[S.x-12000,S.y-40000]');
  T('11 แตะที่หมาย ประตูหมู่บ้านรื่นรมย์และป้อมยาม เดินข้ามถนนไปถึงเอง ไม่ชน', fin && J(p) === J([306, 282]) && sy.some(t => /^ถึง ประตูหมู่บ้านรื่นรมย์และป้อมยาม แล้ว/.test(t)) && !sy.some(t => /^ชน|^หยุด/.test(t)), [fin, p, sy.slice(-3)]);
  // กลับหมู่บ้าน
  await home(); await tapF('q:KeyM'); await waitKind('menu'); L = await mmL(); const bi = L.findIndex(x => /^ประตูมิติกลับหมู่บ้านลำธารใส/.test(x[1]));
  await pg.evaluate(i => document.querySelectorAll('#mobmain > *')[i].click(), bi); fin = await waitWalk(40000);
  await home(); await tapF('q:Enter'); await waitKind('menu'); t0 = await P.mark(); await tap(/^ก้าวผ่านประตูมิติ กลับหมู่บ้านลำธารใส/); await sleep(1500); sy = await P.says(t0); p = await P.ev('[S.x,S.y,(zoneAt(S.x,S.y)||{}).id]');
  T('12 แตะ M เลือกประตูมิติกลับ เดินไปถึง แตะโต้ตอบ แตะก้าวผ่าน กลับมายืนในหมู่บ้านลำธารใส', fin && J(p) === J([311, 306, 'v']) && sy.some(t => /^เจ้าก้าวผ่านประตูมิติ กลับมายืนข้างประตูมิติในหมู่บ้านลำธารใส/.test(t)), [fin, p, sy]);
  const c = await P.chk(); T('13 ตัวตรวจเบื้องหลังว่าง ไม่มีข้อผิดพลาดในคอนโซล', c.length === 0 && P.errs().length === 0, [c, P.errs()]);
  const bad = done('โลกปัจจุบันบนโทรศัพท์ รอบ 206'); await H.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(1) });
