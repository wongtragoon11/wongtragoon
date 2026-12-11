// รอบ 208: เช็กอินรายวัน (J) และร้านหยกเซียน (F7) ใช้ได้ทุกโลก รวมโลกมนุษย์ทั้งสองใบ (ผู้บงการสั่ง 6 ธ.ค. 2569 "เช็คอินหยกเซียนได้เหมือนเดิม") (ทดสอบเท่านั้น)
// ใช้: node r208/t_acct.js ไฟล์เกม   ต้องได้ 34 ข้อ
// ทดสอบแบบผู้เล่นจริง (กฎแม่บทหมวด 32): กดปุ่มจริง ฟังข้อความที่ตัวอ่านหน้าจอได้ยิน เดินข้ามประตูมิติจริง ตรวจว่าของของโลกผู้ฝึกตนเปลี่ยนเฉพาะช่องที่เช็กอินให้
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const DEVX = ";try{if(localStorage.getItem('__t_dev')==='1'){GMV.acct=()=>true;DA.t=0}}catch(e){}";
const VP = [311, 305];
const J = JSON.stringify;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r208/t_acct.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, { extra: DEVX });
  const devCtx = async () => { const c = await H.mkCtx(); await c.addInitScript(() => { try { localStorage.setItem('__t_dev', '1') } catch (e) {} }); return c };
  const G = wrap(await H.client('ทดสอบของบัญชี', 'acct208g@test.x', { ctx: await devCtx() }));
  const Q = c => G.ev(c);
  const setup = async A => { await A.ev("(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null}}catch(e){}return 1})()"); await A.focus() };
  await setup(G); await sleep(1500);
  for (let i = 0; i < 80 && !(await Q('window.__AUDIO.KN.done')); i++)await sleep(250);
  const key = async (A, k, gap) => { await A.page.keyboard.press(k); await sleep(gap == null ? 170 : gap) };
  const says = (A, t0) => A.says(t0);
  const st = A => A.st();
  const waitWalk = async (A, ms) => { const end = Date.now() + ms; await sleep(300); while (Date.now() < end) { if (!(await A.ev('walk'))) return true; await sleep(250) } return false };
  const walkTo = async (A, name, ms) => {
    await A.play(); await key(A, 'm', 300); const s = await st(A); if (s.mode !== 'menu' || !Array.isArray(s.items)) return { err: 'ไม่มีเมนู M ' + J(s) };
    const i = s.items.findIndex(t => t && t.indexOf(name) >= 0); if (i < 0) return { err: 'ไม่พบ ' + name + ' ในเมนู M', items: s.items.slice(0, 40) };
    const n = s.items.length, down = i, up = (n - i) % n;
    if (down <= up) { for (let k = 0; k < down; k++)await key(A, 'ArrowDown', 60) } else { for (let k = 0; k < up; k++)await key(A, 'ArrowUp', 60) }
    const t0 = await A.mark(); await key(A, 'Enter', 200);
    const fin = await waitWalk(A, ms || 90000); return { fin, sy: await says(A, t0), items: s.items };
  };
  const actAt = async (A, re, gap) => { await key(A, 'Enter', gap || 400); let m = await st(A), multi = null; if (m.mode === 'menu' && /^ตรงนี้มีหลายอย่าง/.test(String(m.t))) { multi = m.items; const i = m.items.findIndex(t => re.test(t || '')); if (i < 0) return { m, multi, err: 'ไม่พบรายการ' }; for (let k = 0; k < i; k++)await key(A, 'ArrowDown', 80); await key(A, 'Enter', gap || 400); m = await st(A) } return { m, multi } };
  const hw = A => A.ev('window.__MW.hw()');
  // ตัวตรวจ อสูรเดินเตร่ ของโลกเดิมสองข้อเป็นตัวจับเวลา ขึ้นกับภาระเครื่องทดสอบช่วงเปิดเกม (README หัวข้อ ข้อควรรู้ รอบ 202 และ 203) ชุดนี้ไม่ได้แตะโลกเดิม จึงกรองสองข้อนั้นออก และนับไว้พิมพ์ตอนจบ
  const ROAM = /^อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/; let roamN = 0;
  const flt = L => (L || []).filter(t => { if (ROAM.test(String(t))) { roamN++; return false } return true });
  const chk = async A => flt(await A.chk()), dgh = async A => flt(await A.dgh());
  const SNAPK = ['inv', 'gold', 'coin', 'step', 'exp', 'known', 'slots', 'wpn', 'arm', 'pets', 'petOut', 'petRing', 'sect', 'ps', 'q', 'permAtk', 'jade', 'stone'];
  const snap = A => A.ev(`JSON.stringify(${J(SNAPK)}.map(k=>{const v=S[k];if(k==='pets'&&Array.isArray(v))return v.map(p=>[p.id,p.k,p.n,p.rm,p.xp,p.st]);return v===undefined?'<ไม่มี>':v}))`);
  const sdiff = (a, b) => { try { const A = JSON.parse(a), B = JSON.parse(b); return SNAPK.map((k, i) => J(A[i]) === J(B[i]) ? null : [k, String(J(A[i])).slice(0, 140), String(J(B[i])).slice(0, 140)]).filter(Boolean) } catch (e) { return ['เทียบไม่ได้ ' + e.message] } };
  const SP = await Q(`(()=>{const V=[${VP}];for(let r=6;r<=12;r++){for(let dy=r;dy>=-r;dy--)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=V[0]+dx,y=V[1]+dy,z=zoneAt(x,y);if(!z||z.id!=='v')continue;if(SOLID.length&&solidAt(x,y))continue;if(W.some(w=>w.npc&&w.z==='v'&&Math.abs(w.x-x)<=1&&Math.abs(w.y-y)<=1))continue;if(heightAt(x,y)>0||window.__AUDIO.surfAt(x,y)==='water')continue;return [x,y]}}return null})()`);
  const goMw = async A => { await A.tp(SP[0], SP[1]); await sleep(300); const w = await walkTo(A, 'ประตูมิติสู่โลกปัจจุบัน', 30000); const t0 = await A.mark(); const m = (await actAt(A, /ประตูมิติ/, 350)).m; await key(A, 'Enter', 700); return { w, m, sy: await says(A, t0), t0 } };
  const backMw = async A => { await A.play(); const w = await walkTo(A, 'ประตูมิติกลับหมู่บ้านลำธารใส', 60000); const t0 = await A.mark(); const m = (await actAt(A, /ประตูมิติ/, 350)).m; await key(A, 'Enter', 700); return { w, m, sy: await says(A, t0), t0 } };
  // ของที่เช็กอินให้ตามขั้นพลัง (สูตรของเกมเดิม: หินวิญญาณต่ำ 3 บวกขั้น แต้มฝึกฝน 30 บวก 15 คูณขั้น)
  const expect = step => ({ gold: (3 + step) * 100, exp: 30 + 15 * step });

  // ---------- ก. ตารางคำสั่ง ข่าว คู่มือ ตัวตรวจ ----------
  {
    const b = await Q(`(()=>{const B=window.__MW.sys.body;return {ck:B.KC.checkin,pm:B.KC.prem126,wh:B.KC.wheel,pt:B.KC.party,lb:[!!B.LB.checkin,!!B.LB.prem126,!!B.LB.wheel,!!B.LB.party],unk:B.unk(),nolab:Object.keys(B.KC).filter(a=>B.KC[a]==='x'&&!B.LB[a]),keys:[KEYS.j,KEYS.F7,KEYS.y],v:window.__MW.v,wp:B.WP}})()`);
    T('ก1 ตารางคำสั่งของโลกมนุษย์: เช็กอินรายวันและร้านหยกเซียนเป็นชนิดใช้ได้ทุกโลก วงล้อโชคชะตายังปิด ทีมของผู้ฝึกตน (ปุ่ม T คำสั่ง party) รอบ 210 เป็นคำสั่งฟังรถและทางข้ามของโลกปัจจุบัน (ชนิด mwx) คำสั่งที่ปิดทุกตัวมีชื่อพูด ไม่มีคำสั่งที่ยังไม่จัดชนิด', b.ck === 'ok' && b.pm === 'ok' && b.wh === 'x' && b.pt === 'mwx' && J(b.lb) === J([false, false, true, true]) && b.unk.length === 0 && b.nolab.length === 0 && J(b.keys) === J(['checkin', 'prem126', 'wheel']) && b.v >= 208, b);
    const nw = await Q(`(()=>{const n=NEWS.find(x=>x&&x.gd==='r208'),o=NEWS.find(x=>x&&x.gd==='r207');const mx=Math.max(...NEWS.map(x=>x.id));const A9=window.__MW.sys.act;const all=(n?[n.h].concat(n.b):[]).concat(A9.G7);return {id:n?n.id:0,mx,o:o?o.id:0,b:n?n.b.length:0,g:typeof (window.__GOPEN&&window.__GOPEN.r208),g7:A9.G7.filter(t=>/เช็กอินรายวัน กด J และร้านหยกเซียน กด F7 เป็นของบัญชี ใช้ได้ทุกโลก/.test(t)).length,bad:all.some(t=>/undefined|NaN|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/.test(t)),rule:!!window.__MW.G.find(r=>r.id==='a_news8')}})()`);
    T('ก2 ข่าว F5 ของรอบ 208 ยังอยู่ (รอบ 209: ข่าวรอบ 209 มาต่อท้าย ข่าวรอบ 208 จึงไม่ใช่ข่าวล่าสุดแล้ว) อยู่หลังข่าวรอบ 207 ทันที มีคู่มือ U ให้เปิด คู่มือร่างคนธรรมดามีบรรทัดของบัญชี ไม่มีคำต้องห้าม มีกฎตรวจข่าว', nw.id > 0 && nw.id <= nw.mx && nw.o === nw.id - 1 && nw.b === 5 && nw.g === 'function' && nw.g7 === 1 && !nw.bad && nw.rule, nw);
    T('ก3 ตัวตรวจเบื้องหลัง (CHK) ว่าง', (await chk(G)).length === 0, await chk(G));
    T('ก4 ตัวตรวจตอนเริ่มของทั้งเกมว่าง', (await dgh(G)).length === 0, await dgh(G));
  }

  // ---------- ข. โลกปัจจุบัน: ข้ามประตูมิติจริง แล้วเช็กอินและเปิดร้านหยกเซียนในร่างคนธรรมดา ----------
  await Q("(S.step=5,S.gold=50000,S.exp=0,1)"); await sleep(600);
  let S0 = await snap(G); { let same = 0; for (let i = 0; i < 20 && same < 3; i++) { await sleep(1200); const sx = await snap(G); if (sx === S0) same++; else { same = 0; S0 = sx } } }
  const ck0 = await Q("JSON.stringify(S.ckin||null)");
  {
    const g = await goMw(G); await sleep(2300);
    const z = await st(G);
    T('ข1 เดินไปประตูมิติ กด Enter ข้ามไปโลกปัจจุบัน อยู่ในร่างคนธรรมดา', !g.w.err && z.z === 'mw1' && (await hw(G)) === 'mw', [g.w.err, z.z, g.sy.slice(-2)]);
    const step = await Q('S.step'), ex = expect(step), g0 = await Q('[S.gold,S.exp]');
    let t0 = await G.mark(); await key(G, 'j', 400); let sy = await says(G, t0); let m = await st(G); const g1 = await Q('[S.gold,S.exp]');
    const reTxt = new RegExp('^เช็กอินวันที่ 1 ติดต่อกัน ได้หินวิญญาณต่ำ ' + (3 + step) + ' ก้อน แต้มฝึกฝน ' + ex.exp + '$');
    T('ข2 กด J ในโลกปัจจุบัน: เช็กอินได้ ได้ยินผลเช็กอินประโยคเดียว ไม่มีข้อความว่าใช้ในโลกนี้ไม่ได้ ไม่เปิดเมนู', m.mode === 'play' && sy.length === 1 && reTxt.test(sy[0]) && !sy.some(t => /ใช้ในโลกปัจจุบันไม่ได้|เป็นของโลกผู้ฝึกตน/.test(t)), [m.mode, sy]);
    T('ข3 ของที่เช็กอินให้เข้าบัญชีของโลกผู้ฝึกตนตามสูตรเดิม (หินวิญญาณและแต้มฝึกฝนเพิ่มตามขั้นพลัง)', g1[0] - g0[0] === ex.gold && g1[1] - g0[1] === ex.exp, [g0, g1, ex]);
    { const sx = await snap(G), d = sdiff(S0, sx); T('ข4 ของของโลกผู้ฝึกตนในเซฟเปลี่ยนเฉพาะสองช่องที่เช็กอินให้ (หินวิญญาณ แต้มฝึกฝน) ช่องอื่นเท่าเดิมทุกค่า', d.length === 2 && d[0][0] === 'gold' && d[1][0] === 'exp', d); S0 = sx }
    const ck1 = await Q("JSON.stringify(S.ckin||null)"), today = await Q('dayKey()');
    T('ข5 เกมจดว่าวันนี้เช็กอินแล้ว (วันที่ตรงกับวันนี้ นับต่อเนื่อง 1 วัน)', ck0 !== ck1 && J(JSON.parse(ck1)) === J({ d: today, s: 1 }), [ck0, ck1, today]);
    t0 = await G.mark(); await key(G, 'j', 400); sy = await says(G, t0);
    { const sx = await snap(G); T('ข6 กด J ซ้ำในวันเดียวกัน: เกมบอกว่าวันนี้เช็กอินแล้ว ไม่ได้ของซ้ำ', sy.length === 1 && /^วันนี้เช็กอินแล้ว ต่อเนื่อง 1 วัน/.test(sy[0]) && sx === S0, [sy, sdiff(S0, sx)]) }
    // ร้านหยกเซียน
    t0 = await G.mark(); await key(G, 'F7', 600); sy = await says(G, t0); m = await st(G);
    T('ข7 กด F7 ในโลกปัจจุบัน: ร้านหยกเซียนเปิด ได้ยินชื่อร้าน ยอดหยก และจำนวนรายการครั้งเดียว มีรายการกรอกรหัสเติมหยกและรับของรายวัน', m.mode === 'menu' && /^ร้านหยกเซียน /.test(m.t || '') && Array.isArray(m.items) && m.items.some(t => t === 'กรอกรหัสเติมหยก') && m.items.some(t => /^รับของรายวัน/.test(t)) && sy.some(t => /^ร้านหยกเซียน .* \d+ รายการ /.test(t) && (t.match(/ รายการ /g) || []).length === 1), [m.mode, m.t, sy]);
    const di = m.items.findIndex(t => /^รับของรายวัน/.test(t || ''));
    for (let k = 0; k < di; k++)await key(G, 'ArrowDown', 70);
    t0 = await G.mark(); await key(G, 'Enter', 900); sy = await says(G, t0);
    T('ข8 เลือก รับของรายวัน ในร้านหยกเซียน: ร้านตอบตามปกติของบัญชีที่ยังไม่มีตราสมาชิก (รายการในร้านทำงานในโลกมนุษย์)', sy.some(t => /^ของรายวันได้จากตราสมาชิกเซียนหรือระดับเซียนสะสม/.test(t)), sy);
    await G.play(); await key(G, 'm', 300); t0 = await G.mark(); await key(G, 'F7', 600); m = await st(G); sy = await says(G, t0);
    T('ข9 เปิดเมนูแผนที่ค้างไว้แล้วกด F7: เกมทำเหมือนในโลกผู้ฝึกตน (เมนูแผนที่ยังเปิดอยู่ ปุ่ม F ไม่สลับเมนู) และไม่มีข้อความว่าใช้ในโลกนี้ไม่ได้', m.mode === 'menu' && /^แผนที่และจุดเชื่อมโยง/.test(m.t || '') && !sy.some(t => /ใช้ในโลกปัจจุบันไม่ได้|เป็นของโลกผู้ฝึกตน/.test(t)), [m.mode, m.t, sy]);
    await key(G, 'Escape', 250); await key(G, 'F7', 600); m = await st(G); const shopOpen = m.mode === 'menu' && /^ร้านหยกเซียน /.test(m.t || ''); await key(G, 'Escape', 250); m = await st(G);
    T('ข10 ปิดเมนูแผนที่แล้วกด F7 ร้านหยกเซียนเปิด กด Esc ปิดร้าน กลับมาเดินได้', shopOpen && m.mode === 'play', [shopOpen, m.mode]);
    // ปุ่มของโลกผู้ฝึกตนที่ยังปิด
    const cl = [];
    for (const [k, nm] of [['KeyY', 'วงล้อโชคชะตา'], ['KeyS', 'วิชาและทักษะ'], ['KeyZ', 'การนั่งสมาธิ'], ['KeyX', 'การขี่กระบี่เหาะ']]) { await G.play(); const t1 = await G.mark(); await key(G, k, 160); const s1 = await st(G), y1 = await says(G, t1); cl.push([k, k === 'KeyS' ? (s1.mode === 'menu' && s1.t === 'ทักษะชีวิตและสมรรถภาพ') : (s1.mode === 'play' && y1.length === 0), y1, s1.mode, nm]) }
    T('ข11 วงล้อโชคชะตา นั่งสมาธิ และการเหาะ ยังใช้ในโลกปัจจุบันไม่ได้ตามเดิม (รอบ 209 ผู้บงการสั่ง: กดแล้วเงียบ ไม่มีเสียงพูด ไม่เปิดเมนู) ปุ่ม S ในโลกปัจจุบันเปิดเมนู ทักษะชีวิตและสมรรถภาพ แทนวิชาของผู้ฝึกตน', cl.every(x => x[1]), cl);
    // กระเป๋าของร่าง: ของที่เช็กอินได้ไม่อยู่ในกระเป๋าใบนี้ และเกมพูดจำนวนรายการครั้งเดียว
    await G.play(); t0 = await G.mark(); await key(G, 'i', 400); sy = await says(G, t0); m = await st(G);
    T('ข12 กด I: กระเป๋าของร่างคนธรรมดามีของของโลกนี้ 3 รายการเท่าเดิม เกมพูดจำนวนรายการครั้งเดียว (บั๊ก B208-01 เดิมพูดซ้ำสองครั้ง)', m.mode === 'menu' && m.t === 'กระเป๋าของร่างคนธรรมดาในโลกปัจจุบัน' && m.items.length === 3 && /^เงินสด [\d,]+ บาท$/.test(m.items[0]) && J(m.items.slice(1)) === J(['โทรศัพท์มือถือ 1 เครื่อง', 'กระเป๋าสตางค์ 1 ใบ']) && sy.length === 1 && sy[0] === 'กระเป๋าของร่างคนธรรมดาในโลกปัจจุบัน 3 รายการ ' + m.items[0],/* รอบ 217: ไม่ผูกจำนวนเงิน (เงินตั้งต้นเปลี่ยนเป็น 15,000 บาทตั้งแต่รอบ 213 ข้อนี้ตรวจจำนวนรายการและการพูดครั้งเดียว) */ [m.t, m.items, sy]);
    await G.play(); t0 = await G.mark(); await key(G, 'l', 350); sy = await says(G, t0);
    T('ข13 กด L: เกมบอกว่าของจากเช็กอินรายวันและร้านหยกเซียนเก็บไว้ในกระเป๋าของโลกผู้ฝึกตน', sy.length === 1 && /^เจ้าอยู่ในร่างคนธรรมดาของโลกปัจจุบัน/.test(sy[0]) && /ของจากเช็กอินรายวันและร้านหยกเซียนเก็บไว้ในกระเป๋าของโลกผู้ฝึกตน$/.test(sy[0]) && !/undefined|NaN/.test(sy[0]), sy);
    const bs = await Q('JSON.parse(JSON.stringify(window.__MW.sys.body.BS))');
    T('ข14 ตัวกั้นคำสั่งไม่ผิดพลาด ไม่มีคำสั่งที่ไม่รู้จัก', bs.err === 0 && bs.unk === 0, bs);
    T('ข15 ตัวตรวจเบื้องหลังว่างระหว่างอยู่ในโลกปัจจุบัน', (await chk(G)).length === 0, await chk(G));
  }

  // ---------- ค. กลับโลกผู้ฝึกตน: ของที่เช็กอินได้อยู่ครบ ----------
  {
    const b = await backMw(G); await sleep(1500);
    const z = await st(G);
    T('ค1 เดินกลับทางประตูมิติ กลับถึงหมู่บ้านลำธารใสในร่างผู้ฝึกตน', !b.w.err && z.z === 'v' && !(await hw(G)), [b.w.err, z.z]);
    { const sx = await snap(G); T('ค2 กลับมาแล้วของของโลกผู้ฝึกตนเท่ากับหลังเช็กอินทุกค่า (ของที่เช็กอินได้ไม่หาย ไม่ได้ซ้ำ)', sx === S0, sdiff(S0, sx)) }
    let t0 = await G.mark(); await key(G, 'j', 400); let sy = await says(G, t0);
    T('ค3 กด J ในโลกผู้ฝึกตนวันเดียวกัน: เกมบอกว่าวันนี้เช็กอินแล้ว (เช็กอินได้วันละครั้งไม่ว่าอยู่โลกไหน)', sy.length === 1 && /^วันนี้เช็กอินแล้ว/.test(sy[0]), sy);
    t0 = await G.mark(); await key(G, 'F7', 600); const m = await st(G); await G.play();
    T('ค4 กด F7 ในโลกผู้ฝึกตน: ร้านหยกเซียนเปิดได้เหมือนเดิม', m.mode === 'menu' && /^ร้านหยกเซียน /.test(m.t || ''), [m.mode, m.t]);
  }

  // ---------- ง. ดาวเหรินเจียน (บัญชีที่สอง ยังไม่เคยเช็กอิน) ----------
  const G2 = wrap(await H.client('ทดสอบของบัญชีบนดาว', 'acct208r@test.x', { ctx: await devCtx() }));
  {
    const Q2 = c => G2.ev(c);
    await setup(G2); await sleep(1500);
    await Q2("(S.step=8,S.gold=1000,S.exp=0,1)"); await sleep(400);
    await Q2("(window.__RJ200.T.D(),S.rj200.reg=1,S.rj200.cash=345,tele(8300,40320,'ทดสอบ'),mode='play',mn=null,walk=false,1)"); await sleep(2300);
    const w = await hw(G2), z = await st(G2);
    T('ง1 บัญชีที่สองอยู่ในเมืองหลินเจียงบนดาวเหรินเจียน ในร่างคนธรรมดา', w === 'rj' && z.z === 'rj1', [w, z.z]);
    let R0 = await snap(G2); { let same = 0; for (let i = 0; i < 20 && same < 3; i++) { await sleep(1000); const sx = await snap(G2); if (sx === R0) same++; else { same = 0; R0 = sx } } }
    const step = await Q2('S.step'), ex = expect(step), g0 = await Q2('[S.gold,S.exp]');
    await G2.play(); let t0 = await G2.mark(); await key(G2, 'j', 400); let sy = await says(G2, t0); const g1 = await Q2('[S.gold,S.exp]');
    T('ง2 กด J บนดาวเหรินเจียน: เช็กอินได้ ได้หินวิญญาณและแต้มฝึกฝนตามสูตรเดิม ไม่มีข้อความว่าใช้บนดาวนี้ไม่ได้', sy.length === 1 && /^เช็กอินวันที่ 1 ติดต่อกัน ได้หินวิญญาณต่ำ /.test(sy[0]) && g1[0] - g0[0] === ex.gold && g1[1] - g0[1] === ex.exp, [sy, g0, g1, ex]);
    { const sx = await snap(G2), d = sdiff(R0, sx); T('ง3 ของของโลกผู้ฝึกตนในเซฟเปลี่ยนเฉพาะสองช่องที่เช็กอินให้', d.length === 2 && d[0][0] === 'gold' && d[1][0] === 'exp', d); R0 = sx }
    t0 = await G2.mark(); await key(G2, 'F7', 600); let m = await st(G2);
    T('ง4 กด F7 บนดาวเหรินเจียน: ร้านหยกเซียนเปิดได้', m.mode === 'menu' && /^ร้านหยกเซียน /.test(m.t || ''), [m.mode, m.t]);
    await G2.play(); t0 = await G2.mark(); await key(G2, 'y', 300); sy = await says(G2, t0); m = await st(G2);
    T('ง5 วงล้อโชคชะตายังใช้บนดาวเหรินเจียนไม่ได้ (รอบ 209 ผู้บงการสั่ง: กดแล้วเงียบ ไม่มีเสียงพูด ไม่เปิดเมนู)', m.mode === 'play' && sy.length === 0, [m.mode, sy]);
    t0 = await G2.mark(); await key(G2, 'y', 300); sy = await says(G2, t0); m = await st(G2);
    T('ง6 กดวงล้อซ้ำ ยังเงียบและไม่เปิดเมนูเหมือนเดิม', m.mode === 'play' && sy.length === 0, [m.mode, sy]);
    await G2.play(); t0 = await G2.mark(); await key(G2, 'i', 400); sy = await says(G2, t0); m = await st(G2);
    T('ง7 กด I บนดาวเหรินเจียน: กระเป๋าของร่างมีเฉพาะของของดาว เกมพูดจำนวนรายการครั้งเดียว', m.mode === 'menu' && m.t === 'กระเป๋าของร่างคนธรรมดาบนดาวเหรินเจียน' && Array.isArray(m.items) && m.items[0] === 'เงิน 345 อีแปะ' && sy.some(t => t.indexOf('กระเป๋าของร่างคนธรรมดาบนดาวเหรินเจียน ' + m.items.length + ' รายการ เงิน 345 อีแปะ') === 0 && (t.match(/ รายการ /g) || []).length === 1), [m.t, m.items, sy]);
    await G2.play();
    T('ง8 ตัวตรวจเบื้องหลังว่างบนเครื่องที่สอง', (await chk(G2)).length === 0, await chk(G2));
  }

  // ---------- จ. จบ ----------
  {
    T('จ1 จบการทดสอบ ตัวตรวจเบื้องหลังและตัวตรวจตอนเริ่มว่างทั้งสองเครื่อง', (await chk(G)).length === 0 && (await dgh(G)).length === 0 && (await dgh(G2)).length === 0, [await chk(G), await dgh(G), await dgh(G2)]);
    const er = G.errs().concat(G2.errs());
    T('จ2 ไม่มีข้อผิดพลาดในคอนโซลของทั้งสองเครื่อง', er.length === 0, er.slice(0, 6));
    const me = await Q('[window.__MW.err,JSON.stringify(window.__MW.E)]');
    T('จ3 ระบบโลกปัจจุบันและโลกมนุษย์ไม่มีข้อผิดพลาดสะสม', me[0] === 0, me);
  }
  if (roamN) console.log('  หมายเหตุ: ตัวตรวจ อสูรเดินเตร่ ของโลกเดิม (ตัวจับเวลา ขึ้นกับภาระเครื่องทดสอบ) ขึ้น ' + roamN + ' ครั้ง กรองออกตาม README');
  const bad = done('รอบ 208 เช็กอินรายวันและร้านหยกเซียนในโลกมนุษย์');
  await H.browser.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ชุดทดสอบพัง', e); process.exit(3) });
