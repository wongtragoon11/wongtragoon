// รอบ 211: คอนโดรื่นรมย์ เรสซิเดนซ์ เปิดให้เช่า ห้องของเจ้า สระว่ายน้ำ ห้องฟิตเนส เสียงจริง 38 ไฟล์ (ทดสอบเท่านั้น ไม่ได้ถูกโหลดโดยตัวเกม)
// ใช้: node r211/t_condo.js ไฟล์เกม   ต้องได้ 50 ข้อ ใช้เวลาราว 11 นาที (ทุกอย่างใช้เวลาจริงของเกม ฝักบัว 25 วินาที ว่ายน้ำ 4 รอบ 95 วินาที ต้มน้ำ 50 วินาที)
// เล่นแบบผู้เล่นจริง: กดปุ่ม Enter และลูกศรในเกม เลือกรายการเมนูแบบผู้ใช้ตัวอ่านหน้าจอ อ่านเฉพาะสิ่งที่เกมพูดและค่าในเซฟ
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const L = require('../r210/lib210');
const J = JSON.stringify;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r211/t_condo.js ไฟล์เกม'); process.exit(2) }
  const CN = 'คอนโดรื่นรมย์ เรสซิเดนซ์', HM = 'window.__MW.sys.home', SM = 'window.__MW.sys.state.ST';
  const H = await mk(file, {});
  const A = wrap(await H.client('ทดสอบคอนโด', 's211c@test.x', {}));
  await L.setup(A); await sleep(1500);
  const ROAM = /^อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/;
  const chk = async () => (await A.chk()).filter(t => !ROAM.test(String(t)));
  const key = async (k, gap) => { await A.page.keyboard.press(k); await sleep(gap == null ? 300 : gap) };
  const st = () => A.st();
  const idle = ms => L.until(A, `!${HM}.H.busy`, { ms: ms || 20000, msg: 'คอนโดทำเสร็จ' });
  const pick = async re => { const m = await st(); if (m.mode !== 'menu' || !m.items) return { err: 'ไม่มีเมนู', m }; const i = m.items.findIndex(t => re.test(t || '')); if (i < 0) return { err: 'ไม่พบรายการ', m };
    await A.ev(`(mn.i=${i},1)`); await key('Enter', 350); return { m } };
  const playMode = async () => { for (let i = 0; i < 4; i++) { const m = await st(); if (m.mode !== 'menu') return; await A.ev("(mode='play',mn=null,1)"); await sleep(150) } };
  const doIt = async (re, ms) => { await playMode(); await key('Enter', 400); const r = await pick(re); const w = await idle(ms); return Object.assign(r, { w }) };
  const g = k => A.ev(`(${SM}.get(${J(k)}))`);
  const setv = (k, v) => A.ev(`(${SM}.set(${J(k)},${J(v)}))`);
  const bagAdd = (id, n) => A.ev(`(${SM}.tx(d=>{d.bag[${J(id)}]=(d.bag[${J(id)}]|0)+${n}},true))`);
  const hx = () => A.ev(`(()=>{const h=${HM};return {in:h.H.in,sp:h.H.sp,at:h.H.at,k:h.spotK(),fl:h.H.fl,busy:h.H.busy,lx:h.H.lx,ind:h.indoor(),amb:window.__MW.sys.audio.F9.ambK||''}})()`);
  await A.ev("(()=>{window.__SL=[];window.__MPL=[];const A9=window.__MW.sys.audio,p=A9.play,f=A9.fx;A9.play=function(n,o,t){window.__SL.push(String(n));return p(n,o,t)};A9.fx=function(q,d,n){window.__SL.push('g:'+q);return f(q,d,n)};const b=HOOK.bedSet;HOOK.bedSet=function(id,n){if(id==='mwhx'||id==='mwst')window.__SL.push('b:'+id+':'+n);return b.apply(this,arguments)};const m=HOOK.mpAct;HOOK.mpAct=function(a){window.__MPL.push(String(a));return m?m.apply(this,arguments):undefined};return 1})()");
  const sl = async () => A.ev('window.__SL.splice(0)');
  const m0 = await L.mark(A);

  // ---------- ก. ระบบ เสียง และจุดในโลก ----------
  await L.goMw(A); await sleep(1500);
  const r = await A.ev(`(()=>{const M=window.__MW,h=M.sys.home,G9=M.sys.audio.GRP9,U=window.__AUDIO;let nf=0,miss=[];h.MINE.forEach(k=>{for(let i=1;i<=G9[k][0];i++){nf++;const n='r_'+k+'_'+i;if(!(U.KN.url[n]||U.KN.buf[n]))miss.push(n)}});
    return {v:M.v,n:Object.keys(M.sys).length,fail:Object.keys(M.sys).filter(k=>M.sys[k].fail),bad:M.run('all').map(r=>r.id),self:h.selfT(),groups:h.MINE.length,nf,miss,used:M.sys.audio.used9(),pt:h.ptOk(),wood:(U.FT&&U.FT.wood||[]).length}})()`);
  T('ก1 แกนกลางรุ่น 211 มีระบบ 18 ระบบ (เพิ่มคอนโด) ไม่มีระบบพัง กฎในทะเบียนตัวกันผ่านทุกข้อ ข้อทดสอบตัวเองของคอนโดผ่าน', r.v >= 211 && r.n >= 18 && !r.fail.length && !r.bad.length && !r.self.length, r);
  T('ก2 เสียงคอนโด 30 ชุด 38 ไฟล์อยู่ในชุดเสียงของเกมครบ ทุกชุดมีระบบที่เล่น และมีชุดเสียงเท้าพื้นไม้', r.groups === 30 && r.nf === 38 && !r.miss.length && !r.used.length && r.wood > 0, r);
  T('ก3 ประตูล็อบบี้คอนโดอยู่ในโลกที่หน้าประตูกระจก (กด Enter ได้)', r.pt === true, r);
  await A.ev("(walk=false,tele(12489,40089,'t'),mode='play',mn=null,1)"); await sleep(800);
  const bp = await L.hearDo(A, () => key('ArrowUp', 400), 600);
  T('ก4 เดินชนประตูกระจกล็อบบี้ เกมบอกให้กด Enter สแกนลายนิ้วมือหรือกดกริ่ง', bp.say.some(t => t === 'ประตูกระจกล็อบบี้' + CN + ' ล็อกอยู่ ยืนหน้าประตูแล้วกด Enter สแกนลายนิ้วมือหรือกดกริ่งเรียกนิติบุคคล'), bp.say);

  // ---------- ข. เข้าคอนโดแบบคนนอก ----------
  await playMode(); await key('Enter', 500); const om = await st();
  T('ข1 กด Enter หน้าประตู เปิดเมนูประตูกระจกล็อบบี้ มีปุ่มกดกริ่งและป้ายราคา', om.mode === 'menu' && /^ประตูกระจกล็อบบี้/.test(om.t) && om.items.some(t => /^กดกริ่ง/.test(t)) && om.items.some(t => /4500 บาท/.test(t)), om);
  await sl(); const ge = await L.hearDo(A, async () => { await pick(/^กดกริ่ง/); await idle(15000) }, 400); let hs = await hx(); let snd = await sl();
  T('ข2 กดกริ่ง เจ้าหน้าที่เปิดประตู เข้าล็อบบี้ได้ ได้ยินกริ่ง กลอนแม่เหล็ก ประตูเปิด เสียงเท้า และประตูปิด', hs.in === 1 && hs.sp === 'lobby' && ge.say.some(t => /^เจ้าเข้ามาในล็อบบี้/.test(t)) && ['g:mwkey', 'g:mwlatch', 'r_mwdopn_1', 'r_mwdcls_2'].every(n => snd.includes(n)) && snd.filter(n => /^r_mwtile_/.test(n)).length >= 3, [hs, ge.say, snd]);
  await sleep(1500); hs = await hx(); const p0 = await st();
  T('ข3 ในล็อบบี้ ลูปพัดลมระบายอากาศดัง และนับเป็นในอาคาร (เสียงรถข้างนอกเบาลง)', hs.amb === 'r_mwvent_1' && hs.ind === true, hs);
  await key('ArrowUp', 450); const am = await st();
  T('ข4 กดลูกศรในคอนโด เปิดเมนูของที่ที่ยืน ร่างในโลกไม่ขยับ', am.mode === 'menu' && am.t.indexOf(CN) === 0 && am.x === p0.x && am.y === p0.y && am.items.some(t => /^เดินไปเคาน์เตอร์นิติบุคคล/.test(t)), am);
  await playMode(); const pz = await L.hearDo(A, () => key('r', 400), 400);
  T('ข5 กดปุ่มบอกตำแหน่ง (R) บอกว่าอยู่ในล็อบบี้ของคอนโด', pz.say.some(t => /^เจ้าอยู่ล็อบบี้ชั้น 1/.test(t)), pz.say);

  // ---------- ค. นิติบุคคล: เช่าห้อง ----------
  await sl(); await doIt(/^เดินไปเคาน์เตอร์นิติบุคคล/); hs = await hx(); snd = await sl();
  T('ค1 เดินไปเคาน์เตอร์นิติบุคคล ได้ยินเสียงเท้าบนกระเบื้อง 6 ก้าว', hs.k === 'desk' && snd.filter(n => /^r_mwtile_/.test(n)).length === 6, [hs, snd]);
  await setv('cash', 1000); await playMode(); await key('Enter', 400); await pick(/^คุยกับเจ้าหน้าที่/); await pick(/^เช่าห้อง$/);
  const nr = await L.hearDo(A, () => pick(/^เช่า ห้องสตูดิโอ.*รายสัปดาห์/), 500);
  T('ค2 เงินสดไม่พอ (1,000 บาท) เช่าไม่ได้ ไม่เสียเงิน', nr.say.some(t => /^เงินสดไม่พอ ค่าเช่า 1500 บาท/.test(t)) && await g('cash') === 1000 && await g('hmT') === 0, nr.say);
  await setv('cash', 20000); const td = await A.ev('window.__MW.sys.life.dayNo()');
  await playMode(); await key('Enter', 400); await pick(/^คุยกับเจ้าหน้าที่/); await pick(/^เช่าห้อง$/); await sl();
  const rr = await L.hearDo(A, () => pick(/^เช่า ห้องสตูดิโอ.*รายสัปดาห์/), 1800); snd = await sl();
  const ls = await A.ev(`(()=>({t:${SM}.get('hmT'),n:${SM}.get('hmN'),d:${SM}.get('hmD'),c:${SM}.get('cash'),ok:${HM}.unOk(${SM}.get('hmN'),1)}))()`);
  T('ค3 เช่าห้องสตูดิโอรายสัปดาห์ จ่ายเงินสด 1,500 บาท ได้เลขห้องชั้น 9 ถึง 28 สัญญา 7 วัน ได้ยินเสียงรับใบเสร็จและเครื่องสแกนลายนิ้วมือ', ls.t === 1 && ls.ok && ls.d === td + 6 && ls.c === 18500 && rr.say.some(t => /^ทำสัญญาเช่าแล้ว/.test(t)) && snd.includes('g:mwrcpt') && snd.includes('g:mwfscan'), [ls, rr.say, snd]);
  await playMode(); await key('Enter', 400); await pick(/^คุยกับเจ้าหน้าที่/); await pick(/^ต่อสัญญาเช่า/);
  const rn = await L.hearDo(A, () => pick(/^ต่อสัญญา ห้องสตูดิโอ.*รายเดือน/), 600); const ls2 = await A.ev(`(()=>({d:${SM}.get('hmD'),c:${SM}.get('cash'),n:${SM}.get('hmN')}))()`);
  T('ค4 ต่อสัญญารายเดือน วันหมดเลื่อนต่อจากวันเดิม 30 วัน เลขห้องเดิม เงินลด 4,500 บาท', ls2.d === ls.d + 30 && ls2.c === 14000 && ls2.n === ls.n && rn.say.some(t => /^ต่อสัญญาแล้ว/.test(t)), [ls2, rn.say]);
  await playMode(); await key('Enter', 400); await pick(/^คุยกับเจ้าหน้าที่/); const sv = await L.hearDo(A, () => pick(/^ฟังสถานะสัญญาเช่า/), 400); await playMode();
  T('ค5 ฟังสถานะสัญญาเช่า บอกเลขห้อง วันหมดสัญญาเป็นวันที่ภาษาไทย และจำนวนวันที่เหลือ', sv.say.some(t => t.indexOf('ห้อง ' + ls.n) >= 0 && /พ\.ศ\. 25\d\d/.test(t) && /เหลืออีก 37 วัน/.test(t)), sv.say);

  // ---------- ง. ตู้จดหมาย ลิฟต์ และเข้าห้อง ----------
  await doIt(/^เดินไปตู้จดหมาย/); await sl(); const ml = await L.hearDo(A, async () => { await doIt(/^เปิดตู้จดหมาย/) }, 2500); snd = await sl();
  T('ง1 เปิดตู้จดหมาย ได้ยินฝาตู้เหล็ก อ่านใบแจ้งจากนิติบุคคล', ml.say.some(t => /^ในตู้จดหมายของห้อง/.test(t)) && snd.filter(n => n === 'g:mwmbox').length >= 2, [ml.say, snd]);
  await doIt(/^เดินไปหน้าลิฟต์/); await sl(); await playMode(); await key('Enter', 400); await pick(/^กดเรียกลิฟต์/);
  const lw = await L.until(A, "mode==='menu'&&mn&&/^ในลิฟต์/.test(mn.t)", { ms: 45000, msg: 'ลิฟต์มา' }); snd = await sl(); const lm = await st();
  T('ง2 กดเรียกลิฟต์ ได้ยินปุ่ม กริ่งลิฟต์ ประตูลิฟต์เปิด แล้วเมนูเลือกชั้นขึ้นเอง มีชั้น 8 และชั้นห้องของเจ้า', lw.ok && ['g:mwkey', 'r_mwding_1', 'r_mwlfto_1'].every(n => snd.includes(n)) && lm.items.some(t => /ชั้น 8 สระ/.test(t)) && lm.items.some(t => t.indexOf('ห้องของเจ้า ' + ls.n) >= 0), [lw, snd, lm]);
  const fl = Math.floor(ls.n / 100); await pick(new RegExp('^กดปุ่มชั้น ' + fl + ' ')); await idle(60000); await sleep(1800); hs = await hx(); snd = await sl();
  T('ง3 เลือกชั้นห้องของเจ้า ประตูลิฟต์ปิด ลิฟต์เคลื่อน กริ่งดัง ประตูเปิด ออกมาที่ทางเดินชั้นนั้น', hs.sp === 'hall' && hs.fl === fl && ['r_mwlftc_1', 'r_mwding_1', 'r_mwlfto_1'].every(n => snd.includes(n)), [hs, snd]);
  await doIt(/^เดินไปหน้าห้อง/); await sl(); const ir = await L.hearDo(A, () => doIt(/^กดรหัสกลอนประตูดิจิทัล/), 1500); hs = await hx(); snd = await sl();
  T('ง4 กดรหัสกลอนประตูดิจิทัลเข้าห้อง ได้ยินปุ่มรหัส 4 ครั้ง กลอนดีด ประตูเปิดปิด และสวิตช์ไฟ ในห้องลูปแอร์ดัง', hs.sp === 'room' && snd.filter(n => /^r_mwkey_/.test(n)).length === 4 && ['r_mwlatch_2', 'r_mwdopn_1', 'r_mwdcls_1', 'g:mwlton'].every(n => snd.includes(n)) && hs.amb === 'r_mwac_1' && ir.say.some(t => /^เจ้ากดรหัสกลอนประตูดิจิทัล/.test(t)), [hs, snd, ir.say]);

  // ---------- จ. ในห้อง ----------
  await doIt(/^เดินไปห้องน้ำ/); await setv('ene', 500); await sl();
  const sh = await L.hearDo(A, () => doIt(/^อาบน้ำ/, 40000), 400); snd = await sl(); const e1 = await g('ene');
  T('จ1 อาบน้ำ เสียงฝักบัวดังเป็นลูปแล้วหยุด เช็ดตัว สดชื่นขึ้น 8 คะแนน', sh.say.some(t => /^เจ้าอาบน้ำเสร็จ/.test(t)) && snd.includes('b:mwhx:r_mwshwr_1') && snd.includes('b:mwhx:null') && snd.includes('g:mwcloth') && e1 >= 575 && e1 <= 585, [sh.say, snd, e1]);
  const fc = await L.hearDo(A, () => doIt(/^ล้างหน้า/), 300); const tl = await L.hearDo(A, () => doIt(/^เข้าห้องน้ำ/, 25000), 300); snd = await sl();
  T('จ2 ล้างหน้า ได้ยินน้ำจากก๊อก / เข้าห้องน้ำ ได้ยินกดชักโครกแล้วล้างมือ', fc.say.some(t => /^เจ้าล้างหน้า/.test(t)) && tl.say.some(t => /^เจ้ากดชักโครก/.test(t)) && snd.includes('g:mwtap') && snd.includes('g:mwflush'), [fc.say, tl.say, snd]);
  await sl(); await doIt(/^เดินไปมุมครัว/); snd = await sl();
  T('จ3 เดินออกจากห้องน้ำ ปิดไฟห้องน้ำ เสียงเท้าบนกระเบื้อง', snd.includes('g:mwltof') && snd.filter(n => /^r_mwtile_/.test(n)).length >= 2, snd);
  await bagAdd('water', 2); await sl(); await playMode(); await key('Enter', 400); await pick(/^เปิดตู้เย็น/); const fm = await st();
  await pick(/^เก็บน้ำ/); const f1 = await A.ev(`(()=>({fr:${SM}.get('fr'),w:${SM}.get('bag').water}))()`); const fm2 = await st();
  await pick(/^หยิบน้ำ/); const f2 = await A.ev(`(()=>({fr:${SM}.get('fr'),w:${SM}.get('bag').water}))()`); await pick(/^ปิดตู้เย็น/); await sleep(1300); hs = await hx(); snd = await sl();
  T('จ4 ตู้เย็น: เปิดแล้วได้ยินเสียงคอมเพรสเซอร์ เก็บน้ำ 1 ขวดเข้าตู้ หยิบคืนได้ ของไม่หายไม่งอก ปิดตู้เสียงหยุด', fm.mode === 'menu' && /^ตู้เย็น/.test(fm.t) && f1.fr.water === 1 && f1.w === 1 && /^ตู้เย็น มีของ 1 ชิ้น/.test(fm2.t) && !f2.fr.water && f2.w === 2 && snd.includes('b:mwhx:r_mwfrdg_1') && snd.includes('g:mwput') && snd.includes('g:mwpickb') && hs.lx === '', [fm.t, f1, f2, snd, hs]);
  await bagAdd('noodle', 1); const b0 = await g('bag');
  const kt = await L.hearDo(A, () => doIt(/^ต้มน้ำร้อน/, 70000), 600); const b1 = await g('bag'); snd = await sl();
  T('จ5 ต้มน้ำด้วยกาต้มน้ำ ได้ยินน้ำจากก๊อก สวิตช์กา เทน้ำร้อน บะหมี่ถ้วยกลายเป็นบะหมี่ที่เติมน้ำร้อนแล้ว 1 ถ้วย', (b1.noodle | 0) === (b0.noodle | 0) - 1 && (b1.noodleh | 0) === (b0.noodleh | 0) + 1 && ['g:mwfill', 'g:mwclick', 'g:mwpour'].every(n => snd.includes(n)) && kt.say.some(t => /^น้ำเดือดแล้ว/.test(t)), [b0, b1, snd, kt.say]);
  await bagAdd('rice', 1); await setv('hun', 300); await playMode(); await key('Enter', 400); await pick(/^อุ่นข้าวกล่อง/);
  const mw = await L.hearDo(A, async () => { await pick(/^อุ่นข้าวกะเพรา/); await idle(60000) }, 1500); const h1 = await g('hun'), b2 = await g('bag'); snd = await sl();
  T('จ6 อุ่นข้าวกล่องด้วยไมโครเวฟ ได้ยินประตูไมโครเวฟ ปุ่ม เสียงเครื่องทำงาน กริ่ง แล้วกิน อิ่มขึ้น', !(b2.rice > 0) && h1 >= 700 && ['r_mwmwo_1', 'r_mwmwc_1', 'b:mwhx:r_mwmwh_1', 'g:mwmicro'].every(n => snd.includes(n)) && mw.say.some(t => /^อาหารร้อนกำลังดี/.test(t)), [h1, b2, snd, mw.say]);
  await doIt(/^เดินไปโซฟา/); snd = await sl(); const wd = await A.ev('(window.__AUDIO.FT.wood||[]).slice()');
  T('จ7 เดินจากมุมครัว (กระเบื้อง) ไปโซฟา (พื้นไม้) เสียงเท้าเปลี่ยนจากกระเบื้องเป็นพื้นไม้', snd.some(n => /^r_mwtile_/.test(n)) && snd.some(n => wd.includes(n)), snd);
  const sf = await L.hearDo(A, () => doIt(/^นั่งพักบนโซฟา/), 400); const s1 = await A.ev('(()=>{const s=window.__MW.sys.life.L.sit;return s?{w:s.w,home:s.home,bed:s.bed,nap:s.nap}:null})()'); snd = await sl();
  T('จ8 นั่งโซฟา ได้ยินเสียงนั่งลงบนโซฟา ร่างอยู่ในท่านั่งพัก', s1 && s1.w === 'โซฟา' && s1.home === 1 && !s1.nap && snd.includes('g:mwsofa'), [s1, sf.say, snd]);
  const tvv = await L.hearDo(A, () => doIt(/^เปิดโทรทัศน์/), 2600); snd = await sl();
  T('จ9 เปิดโทรทัศน์ ได้ยินเสียงโทรทัศน์เปิด แล้วรายงานเวลาและข่าวเมือง', snd.includes('g:mwtvon') && tvv.say.some(t => /^โทรทัศน์รายงานข่าว ตอนนี้เวลา/.test(t)), [snd, tvv.say]);
  await doIt(/^เดินไปเตียง/); snd = await sl(); const s2 = await A.ev('window.__MW.sys.life.L.sit');
  T('จ10 เดินออกจากโซฟา ลุกจากโซฟา ปิดโทรทัศน์เอง', s2 === null && snd.includes('g:mwtvof') && snd.includes('g:mwgetup'), [s2, snd]);
  await setv('ene', 500); const bd = await L.hearDo(A, () => doIt(/^นอนหลับบนเตียง/), 600); const s3 = await A.ev('(()=>{const L9=window.__MW.sys.life,s=L9.L.sit;return {s:s?{w:s.w,bed:s.bed,nap:s.nap}:null,r:L9.RATE.bed,busy:L9.busy()}})()'); snd = await sl();
  T('จ11 นอนหลับบนเตียง ได้ยินเตียงสปริง หมอน สวิตช์ไฟ ใช้อัตราฟื้นของเตียง (ชั่วโมงละ 20 คะแนน)', s3.s && s3.s.bed === 1 && s3.s.nap === true && s3.r && s3.r.ene === 200 && s3.busy === 'กำลังนอนหลับอยู่บนเตียง' && snd.filter(n => n === 'g:mwbed').length === 2 && snd.includes('g:mwltof'), [s3, snd, bd.say]);
  const e2 = await g('ene'); await A.ev("(()=>{const L9=window.__MW.sys.life;L9.step(1800000,'bed');return 1})()"); const e3 = await g('ene');
  T('จ12 นอนบนเตียงครึ่งชั่วโมง ความสดชื่นเพิ่ม 10 คะแนน (100 ในหนึ่งในสิบ)', e3 - e2 >= 99 && e3 - e2 <= 101, [e2, e3]);
  const up = await L.hearDo(A, () => doIt(/^ลุกจากเตียง/), 600); snd = await sl();
  T('จ13 ลุกจากเตียง ได้ยินเสียงลุกขึ้นและสวิตช์เปิดไฟ', (await A.ev('window.__MW.sys.life.L.sit')) === null && snd.includes('r_mwrise_1') && snd.includes('g:mwlton') && up.say.some(t => /^เจ้าลุกจากเตียง/.test(t)), [snd, up.say]);
  await doIt(/^เดินไประเบียง/); await sleep(1200); hs = await hx(); snd = await sl();
  T('จ14 ออกไประเบียง ได้ยินประตูกระจกเลื่อนเปิด ได้ยินเสียงเมือง (ไม่นับเป็นในอาคาร ลูปแอร์หยุด)', hs.k === 'balc' && hs.ind === false && hs.amb === '' && snd.includes('g:mwbalo'), [hs, snd]);
  await A.ev('window.__MPL.splice(0)'); await bagAdd('water', 1); const eat = await A.ev("(window.__MW.sys.life.eat('water'))"); await sleep(400); const mp = await A.ev('window.__MPL.splice(0)');
  T('จ15 ดื่มน้ำในห้อง (ห้องส่วนตัว) ไม่ส่งเสียงให้ผู้เล่นข้างนอกได้ยิน', eat === true && !mp.length, [eat, mp]);

  // ---------- ฉ. ชั้น 8 สระว่ายน้ำและห้องฟิตเนส ----------
  await doIt(/^เดินไปประตูห้อง/); await doIt(/^ออกจากห้อง/); hs = await hx(); snd = await sl();
  T('ฉ1 ออกจากห้อง ปิดไฟ ประตูปิดและล็อกเอง กลับมาที่ทางเดิน', hs.sp === 'hall' && hs.k === 'rdoor' && ['g:mwltof', 'r_mwdopn_1', 'r_mwdcls_1'].every(n => snd.includes(n)), [hs, snd]);
  await doIt(/^เดินไปหน้าลิฟต์/); await playMode(); await key('Enter', 400); await pick(/^กดเรียกลิฟต์/); await L.until(A, "mode==='menu'&&mn&&/^ในลิฟต์/.test(mn.t)", { ms: 45000 });
  await pick(/^กดปุ่มชั้น 8/); await idle(60000); hs = await hx();
  T('ฉ2 ขึ้นลิฟต์ไปชั้น 8 ถึงหน้าลิฟต์ของชั้นสระว่ายน้ำและห้องฟิตเนส', hs.sp === 'fac' && hs.fl === 8 && hs.k === 'lift', hs);
  const thH = await A.ev("Math.floor(((window.__MW.sys.state.sNow()+25200000)%86400000)/3600000)"); const open = thH >= 6 && thH < 21;
  await doIt(/^เดินไปขอบสระ/); await sleep(1200); hs = await hx();
  T('ฉ3 ขอบสระกลางแจ้ง ลูปน้ำในสระและปั๊มน้ำดัง ได้ยินเสียงเมือง', hs.k === 'pool' && hs.amb === 'r_mwpool_1' && hs.ind === false, hs);
  await A.ev(`(${SM}.tx(d=>{d.fitD=0;d.fitG=0;d.hun=800;d.thi=800;d.ene=800}),1)`); const x0 = await g('exn'), ft0 = await g('fit'); await sl();
  const sw = await L.hearDo(A, () => doIt(/^ว่ายน้ำ 4 รอบ/, 130000), 600); snd = await sl(); const x1 = await g('exn'), ft1 = await g('fit'), th1 = await g('thi');
  if (open) T('ฉ4 ว่ายน้ำ 4 รอบ ได้ยินลงสระ เสียงน้ำทุกจังหวะ ขึ้นจากสระ สมรรถภาพเพิ่ม 2 นับเป็นการออกกำลังกาย 1 ชุด กระหายขึ้น', x1 === x0 + 1 && ft1 === ft0 + 2 && th1 <= 776 && snd.filter(n => n === 'g:mwswim').length === 44 && snd.includes('r_mwswim_1') && snd.includes('r_mwswim_2') && sw.say.some(t => /^เจ้าว่ายครบ 4 รอบสระ/.test(t)), [x0, x1, ft0, ft1, th1, snd.length, sw.say.slice(-3)]);
  else T('ฉ4 นอกเวลาสระเปิด (6 โมงเช้าถึง 3 ทุ่ม) เกมบอกว่าสระปิด ไม่นับออกกำลังกาย', x1 === x0 && sw.say.some(t => /^สระว่ายน้ำปิดแล้ว/.test(t)), [thH, sw.say]);
  await doIt(/^เดินไปห้องฟิตเนส/); hs = await hx(); await setv('ene', 800);
  const gy = await L.hearDo(A, async () => { await playMode(); await key('Enter', 400); await pick(/^ยืดเหยียดกล้ามเนื้อ/); await L.until(A, '!window.__MW.sys.life.L.ex', { ms: 45000 }) }, 600);
  T('ฉ5 ห้องฟิตเนสในร่ม ออกกำลังกายท่ายืดเหยียดได้ครบชุด (ระบบออกกำลังกายเดียวกับลานในสวน)', hs.k === 'gym' && hs.ind === true && gy.say.some(t => /^ยืดเหยียดครบแล้ว/.test(t)), [hs, gy.say.slice(-3)]);

  // ---------- ช. ย้ายออก สิทธิ์ใช้สระของคนนอก ออกจากคอนโด ----------
  await playMode(); await key('Enter', 400); await pick(/^เดินไปหน้าลิฟต์/); await idle(); await playMode(); await key('Enter', 400); await pick(/^กดเรียกลิฟต์/); await L.until(A, "mode==='menu'&&mn&&/^ในลิฟต์/.test(mn.t)", { ms: 45000 });
  await pick(/^กดปุ่มชั้น 1 /); await idle(60000); await doIt(/^เดินไปเคาน์เตอร์/);
  await A.ev(`(${SM}.tx(d=>{d.fr={water:1}}),1)`); await playMode(); await key('Enter', 400); await pick(/^คุยกับเจ้าหน้าที่/); await pick(/^แจ้งย้ายออก/); const mo1 = await L.hearDo(A, () => pick(/^ยืนยัน ย้ายออก/), 400);
  T('ช1 แจ้งย้ายออกตอนตู้เย็นยังมีของ เกมบอกให้เอาของออกก่อน สัญญายังอยู่ ของไม่หาย', mo1.say.some(t => /^ในตู้เย็นยังมีของ 1 ชิ้น/.test(t)) && await g('hmT') === 1 && (await g('fr')).water === 1, mo1.say);
  await A.ev(`(${SM}.tx(d=>{d.fr={}}),1)`); await playMode(); await key('Enter', 400); await pick(/^คุยกับเจ้าหน้าที่/); await pick(/^แจ้งย้ายออก/); const mo2 = await L.hearDo(A, () => pick(/^ยืนยัน ย้ายออก/), 500);
  const lz = await A.ev(`(()=>[${SM}.get('hmT'),${SM}.get('hmN'),${SM}.get('hmD')])()`);
  T('ช2 ตู้เย็นว่างแล้ว ย้ายออกได้ ข้อมูลห้องเช่าเป็น 0 ทั้งหมด', J(lz) === '[0,0,0]' && mo2.say.some(t => /^แจ้งย้ายออกแล้ว/.test(t)), [lz, mo2.say]);
  const c0 = await g('cash'); await playMode(); await key('Enter', 400); await pick(/^คุยกับเจ้าหน้าที่/); const ps = await L.hearDo(A, () => pick(/^ซื้อสิทธิ์ใช้สระว่ายน้ำ/), 500);
  T('ช3 คนนอกซื้อสิทธิ์ใช้สระและฟิตเนสวันนี้ 100 บาท ได้สายรัดข้อมือ ใช้ได้ถึงเที่ยงคืน', await g('hmP') === td && await g('cash') === c0 - 100 && ps.say.some(t => /สายรัดข้อมือ/.test(t)), [ps.say]);
  await doIt(/^เดินไปประตูกระจกล็อบบี้/); await sl(); const ex = await L.hearDo(A, () => doIt(/^ออกจากคอนโด/), 600); hs = await hx(); snd = await sl(); await sleep(800); const hs2 = await hx();
  T('ช4 ออกจากคอนโด ได้ยินประตูเปิด เสียงเท้า ประตูปิด กลับมายืนลานหน้าล็อบบี้ ลูปในอาคารหยุด', hs.in === 0 && hs2.amb === '' && ex.say.some(t => /^เจ้าเดินออกจาก/.test(t)) && ['r_mwdopn_1', 'r_mwdcls_2'].every(n => snd.includes(n)), [hs, hs2, ex.say, snd]);
  await playMode(); await key('Enter', 500); await pick(/^กดกริ่ง/); await idle(15000); await A.ev("(walk=false,tele(12300,40326,'t'),1)"); await sleep(900); hs = await hx(); const ms = await L.heard(A, m0);
  T('ช5 อยู่ในคอนโดแล้วร่างถูกย้ายไปที่อื่น (เช่นกด M เดินอัตโนมัติ) ออกจากคอนโดทันที บอกผู้เล่น', hs.in === 0 && ms.say.some(t => t === 'เจ้าเดินออกจาก' + CN + 'แล้ว'), hs);

  // ---------- ซ. เซฟเก่า ฉีดความผิดพลาด ตัวซ่อม ----------
  const old = await A.ev(`(()=>{const ST=${SM};['hmT','hmN','hmD','hmP','fr'].forEach(k=>delete S.mw[k]);const n=ST.mig();return {n,t:S.mw.hmT,fr:S.mw.fr,a:ST.audit(false)}})()`);
  T('ซ1 เซฟเก่าที่ยังไม่มีช่องคอนโด ได้ค่าเริ่มต้น (ยังไม่ได้เช่า ตู้เย็นว่าง) ไม่มีค่าเสีย', old.n === 5 && old.t === 0 && J(old.fr) === '{}' && old.a === 0, old);
  const fz = await A.ev(`(()=>{const ST=${SM};S.mw.fr=7;S.mw.hmT=1;S.mw.hmN=805;S.mw.hmD=0;const b=ST.audit(true);const r1=window.__MW.run('fix').map(r=>r.id);return {b,fr:S.mw.fr,n:S.mw.hmN,d:S.mw.hmD,ok:${HM}.unOk(S.mw.hmN,1),r1}})()`);
  T('ซ2 ฉีดค่าเสีย: ตู้เย็นเสียทั้งก้อนซ่อมเป็นตู้ว่าง เลขห้องนอกช่วงและวันหมดสัญญาเป็นศูนย์ ตัวซ่อม hm_lease แก้ได้', J(fz.fr) === '{}' && fz.ok && fz.d > 0 && fz.r1.includes('hm_lease'), fz);
  const fi = await A.ev(`(()=>{const h=${HM};h.H.in=1;h.H.sp='lobby';h.H.at=0;h.H.x=S.x+3;h.H.y=S.y;h.H.lx='mwshwr';const a=window.__MW.run('all').map(r=>r.id);return {a}})()`); await sleep(3400); Object.assign(fi, await A.ev(`(()=>{const h=${HM};window.__MW.run('fix');return {in:h.H.in,lx:h.H.lx,b:window.__MW.run('all').map(r=>r.id)}})()`)); /* รอบ 213: hm_pos มีช่วงผ่อน 3 วินาที */
  T('ซ3 ฉีดสถานะค้าง: อยู่ในคอนโดแต่ร่างไม่ได้ยืนหน้าประตู และเสียงฝักบัวค้าง ตัวตรวจจับได้ ตัวซ่อมคืนสถานะ', fi.a.includes('hm_pos') && fi.in === 0 && fi.lx === '' && !fi.b.filter(i => /^hm_/.test(i)).length, fi);
  await A.ev(`(${SM}.tx(d=>{d.hmT=0;d.hmN=0;d.hmD=0}),1)`);

  // ---------- ฌ. ข่าว คู่มือ เมนูโทรศัพท์ จบ ----------
  const nw = await A.ev(`(()=>{const n=NEWS.filter(x=>x&&/^r2(0\\d|1\\d)$/.test(String(x.gd||''))).sort((a,b)=>b.id-a.id)[0];const G=window.__GDX.find(x=>x&&x[0]===${HM}.TT11);return {top:n&&n.gd,h:n&&n.h,g:G?G[1].length:0,o:typeof window.__GOPEN.r211}})()`);
  T('ฌ1 ข่าว F5 ของรอบ 211 เป็นข่าวล่าสุดของโลกปัจจุบัน คู่มือ U มีเล่มคอนโด 11 บรรทัด', nw.top === 'r211' && /^คอนโดรื่นรมย์ เรสซิเดนซ์ เปิดให้เช่าห้องแล้ว/.test(nw.h) && nw.g === 11 && nw.o === 'function', nw);
  await A.ev("(walk=false,tele(12489,40089,'t'),mode='play',mn=null,1)"); await sleep(600); await key('Enter', 500); await pick(/^กดกริ่ง/); await idle(15000);
  const ctx = await A.ev("(()=>{try{const L0=[];return (window.__MW.sys.body.hwCtx(L0)||[]).map(a=>a[0])}catch(e){return ['ERR '+e.message]}})()");
  T('ฌ2 เมนูโทรศัพท์ในคอนโดมีปุ่มตามสถานการณ์ เมนูในคอนโด', ctx.some(t => t === 'เมนูใน' + CN), ctx);
  await playMode(); await key('Enter', 400); await pick(/^ออกจากคอนโด/); await idle();
  await sleep(4500);
  const all = await L.heard(A, m0), bs = L.badSpeech(all.say), c = await chk(), er = A.errs(), em = await A.ev('Object.keys(window.__MW.E).filter(k=>window.__MW.E[k]>0).map(k=>k+' + "':'" + '+window.__MW.E[k])');
  T('ฌ3 ทุกข้อความที่ตัวอ่านหน้าจอได้ยินตลอดชุดนี้ ไม่มีค่าเสีย และไม่มีคำต้องห้าม (รวมคำว่า บัตร)', bs.length === 0, bs.slice(0, 5));
  T('ฌ4 จบการทดสอบ ตัวตรวจเบื้องหลังว่าง ไม่มีข้อผิดพลาดในคอนโซล ไม่มีข้อผิดพลาดสะสมของระบบคอนโด', c.length === 0 && er.length === 0 && !em.some(t => /^home:/.test(t)), [c, er.slice(0, 3), em]);
  const bad = done('คอนโดรื่นรมย์ เรสซิเดนซ์ รอบ 211'); await H.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ชุดทดสอบพัง', e); process.exit(1) });
