// รอบ 222 ส่วนที่ 8: เสียง 10 หัวข้อที่ผู้บงการเลือกจากหน้าฟังเลือกชุดที่ 6 (ทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม)
// ใช้: IPO_DIR=โฟลเดอร์ที่มีไฟล์เกมและ sfx*.bin node r222/t222i.js ไฟล์ใหม่
// ทางเล่นจริง: คำพูดของเกม (say) 9 เหตุการณ์ กดปุ่ม Q และ E จริง (หันซ้ายขวา) ย้ายไปภูเขาแล้วกด Page Up Page Down จริง (ปีนขึ้น ปีนลง ถึงยอด)
//  ฟื้นที่ลานเกิดทั้งตัวละครชายและหญิง (เสียงและรหัสที่ส่งให้คนรอบตัว) และเดินไปที่ประตูแล้วกด Enter จริง (ประตูที่ไม่มีเสียงประจำสถานที่)
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const FILE = process.argv[2];
const P = { learn: 'r_lnle_1', eat: 'r_lnea_1', sip: 'r_lndw_1', brew: 'r_lnbw_1', rod: 'r_lnrc_1', tankput: 'r_lnft_1', whoosh: 'r_lntn_1', rare: 'r_lnra_1', sectenter: 'r_lnse_1', summit: 'r_lnmt_1', scroll: 'r_lnsc_1', climbup: 'r_lncu_1', climbdn: 'r_lncd_1', revive: 'r_lnrv_1',
  unequip: 'r_lngs_1', wearh: 'r_lnvh_1', potion: 'r_lnpl_1', pageflip: 'r_lnpp_1', bookclose: 'r_lnbb_1', slotset: 'r_lnsx_1', toggle: 'r_lntt_1', drop: 'r_lndd_1', chatm: 'r_lncm_1', brkfail: 'r_fizzle_1', chatp: 'r_chs_p_1' };
const SQ = { eat: 'r_lnea_1', sip: 'r_lndw_1', brew: 'r_lnbw_1', rod: 'r_lnrc_1', tankput: 'r_lnft_1', revive: 'r_lnrv_1', revivef: 'r_lnrf_1', potion: 'r_lnpl_1', unwear: 'r_lnrj_1', soulset: 'MetalLatch' };
const NOINS = ['learn', 'sectenter', 'summit', 'rare', 'revive'];
const SAYS = [['learn', 'เรียน วิชาทดสอบ สำเร็จ'], ['eat', 'กิน ผลไม้ทดสอบ'], ['sip', 'ดื่มน้ำค้างวิญญาณ ทดสอบ'], ['brew', 'สร้าง โอสถทดสอบ สำเร็จ'], ['rod', 'ทิ้งเบ็ดลงน้ำ ทดสอบ'], ['tankput', 'ใส่ ปลาทดสอบ ลงตู้ปลา'], ['sectenter', 'เข้าสู่ สำนักทดสอบ'], ['rare', 'ได้รับ: กระบี่ทดสอบ'], ['scroll', 'เรียนรู้ วิชาทดสอบ'],
  ['wearh', 'สวม เกราะเหล็กทดสอบ'], ['potion', 'กินโอสถทดสอบ'], ['brkfail', 'ทะลวงล้มเหลว ทดสอบ'], ['pageflip', 'หมวด ทดสอบ เรียงจากใหม่ไปเก่า'], ['drop', 'ทิ้งแล้ว ทดสอบ'], ['slotset', 'ติดตั้งที่ปุ่ม 1 ทดสอบ'], ['toggle', 'เปิดการใช้ทักษะอัตโนมัติ']];
// ไฟล์ของลำดับเสียงเดิม (หลายจังหวะ) ต้องไม่ดัง
const SQOLD = { eat: ['r_eat_1'], sip: ['r_sipw_1', 'r_ahh_1'], brew: ['r_pourw_1', 'r_potionfx_1'], rod: ['r_swish_1', 'r_swish_2', 'r_swish_3', 'r_swish_4', 'r_swish_5', 'r_swish_6', 'r_plop_19', 'r_plop_20', 'r_plop_26', 'r_plop_32', 'r_plop_35', 'r_plop_37', 'r_plop_40', 'r_plop_42'], tankput: ['r_pour_14', 'r_pour_16', 'r_pour_18', 'r_pour_19', 'r_pour_23', 'r_pour_24', 'r_pour_25', 'r_pour_27', 'r_wade_27', 'r_wade_32', 'r_wade_33', 'r_wade_40', 'r_wade_56', 'r_wade_66', 'r_wade_67', 'r_wade_70'] };
(async () => {
  const H = await mk(FILE, {}); const A = wrap(await H.client('t222i', 't222i@x.th', {})); await sleep(3500);
  // จดเสียงที่เริ่มเล่นจริงทุกเสียง (ดักที่ตัวเล่นเสียงของเบราว์เซอร์ในหน้าทดสอบเท่านั้น ไม่แตะตัวเกม)
  await A.ev(`(()=>{if(window.__T222I)return 1;const L=window.__T222I=[];const S0=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){try{L.push({b:this.buffer,t:Date.now()})}catch(e){}return S0.apply(this,a)};const P0=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...a){try{L.push({u:this.src,t:Date.now()})}catch(e){}return P0.apply(this,a)};return 1})()`);
  const now = () => A.ev('Date.now()');
  const got = (L, t0) => A.ev(`(()=>{const K=window.__AUDIO.KN,t0=${t0};return ${JSON.stringify(L)}.filter(f=>window.__T222I.some(x=>x.t>=t0&&((x.b&&K.buf[f]&&x.b===K.buf[f])||(x.u&&K.url[f]&&x.u===(K.src.real.get(K.url[f])||K.url[f])))))})()`);
  const heard = async (f, t0) => (await got([f], t0)).length === 1;
  const st0 = await A.ev(`(()=>{const U=window.__AUDIO,K=U.KN,P=${JSON.stringify(P)},o={};Object.keys(P).forEach(r=>{o[r]=(U.ROLE[r].kn||[]).map(e=>e.kn).join(',')});const M=window.__SFXX189&&window.__SFXX189.man,X=M&&M.i222||{},old=X.old||{};
    const sq={};${JSON.stringify(Object.keys(SQ))}.forEach(k=>{sq[k]=JSON.stringify(U.SEQ[k])});const ins={};${JSON.stringify(NOINS)}.forEach(r=>{ins[r]=U.ROLE[r]&&U.ROLE[r].ins||''});
    const pla={};['summit','sect','rare','rsp','frsp','rev'].forEach(c=>{pla[c]=JSON.stringify(U.PLA[c]||null)});pla.reg=['rev'].concat(window.__R222I.NEWC).every(c=>U.ACTREG.includes(c));const XP=window.__R222I.PLX;pla.miss=Object.keys(XP).filter(c=>JSON.stringify(U.PLA[c]||null).indexOf('"'+XP[c]+'"')<0);
    return {o,bad:window.__R222I.bad(),sq,ins,pla,old,lost:Object.values(old).flat().filter(n=>!K.url[n]),mel:['learn','sectenter','summit','rare'].filter(n=>!(typeof U.insPlay==='function'))}})()`);
  const OLD = st0.old || {};
  T('ก1 หน้าที่เสียง 25 อย่างผูกไฟล์ที่ผู้บงการเลือก ลำดับเสียงเหลือเสียงที่เลือกเสียงเดียว 5 เหตุการณ์ไม่ผูกทำนองแล้ว เสียงเดิมทุกไฟล์ยังอยู่ในคลัง',
    Object.keys(P).every(r => st0.o[r] === P[r]) && st0.bad.length === 0 && Object.keys(SQ).every(k => st0.sq[k] === JSON.stringify([[SQ[k], ['eat', 'sip', 'revive', 'revivef', 'potion', 'unwear', 'soulset'].includes(k) ? .85 : .8, 0]])) && NOINS.every(r => !st0.ins[r]) && Object.keys(OLD).length === 25 && st0.lost.length === 0, st0);
  T('ก2 เสียงที่คนรอบตัวได้ยินเป็นเสียงเดียวกับเจ้าของการกระทำ: กิน ดื่ม กินโอสถ ปรุงโอสถ สร้างของ ทิ้งเบ็ด ใส่ปลาลงตู้ ได้ปลา ปีนขึ้น ปีนลง ถึงยอดเขา ฟื้นที่ลานเกิดชายและหญิง รหัส rev เดิม (นอนพักตื่น) ยังเป็นเสียงเดิม', /r_lnmt_1/.test(st0.pla.summit) && /r_lnse_1/.test(st0.pla.sect) && /r_lnra_1/.test(st0.pla.rare) && /r_lnrv_1/.test(st0.pla.rsp) && /r_lnrf_1/.test(st0.pla.frsp) && /r_q9n44x_1/.test(st0.pla.rev) && st0.pla.reg && st0.pla.miss.length === 0, st0.pla);
  // ผู้เล่นคนที่สองยืนข้างกัน ได้ยินการกระทำของผู้เล่นคนแรกจริง (กฎผู้บงการ: ผู้เล่นคนอื่นต้องได้ยินการกระทำของคนอื่น)
  const B = wrap(await H.client('t222ib', 't222ib@x.th', {})); await sleep(4000);
  await B.ev(`(()=>{if(window.__T222I)return 1;const L=window.__T222I=[];const S0=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){try{L.push({b:this.buffer,t:Date.now()})}catch(e){}return S0.apply(this,a)};const P0=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...a){try{L.push({u:this.src,t:Date.now()})}catch(e){}return P0.apply(this,a)};return 1})()`);
  const gotB = (L, t0) => B.ev(`(()=>{const K=window.__AUDIO.KN,t0=${t0};return ${JSON.stringify(L)}.filter(f=>window.__T222I.some(x=>x.t>=t0&&((x.b&&K.buf[f]&&x.b===K.buf[f])||(x.u&&K.url[f]&&x.u===(K.src.real.get(K.url[f])||K.url[f])))))})()`);
  await A.play(); await B.play();
  const pA = await A.ev('({x:S.x,y:S.y})'); await B.tp(pA.x + 2, pA.y); await sleep(3000); await B.play();
  const hb = {};
  for (const [nm, txt, f] of [['กิน', 'กิน ผลไม้ทดสอบ', 'r_lnea_1'], ['ปรุงโอสถ', 'สร้าง โอสถทดสอบ สำเร็จ', 'r_lnbw_1'], ['ทิ้งเบ็ด', 'ทิ้งเบ็ดลงน้ำ ทดสอบ', 'r_lnrc_1']]) {
    let h = false; for (let k = 0; k < 4 && !h; k++) { await B.ev("(window.__AUDIO.knWant('" + f + "',1),1)"); const t0 = Math.min(await now(), await B.ev('Date.now()')); await A.ev(`(say(${JSON.stringify(txt)}),1)`); for (let j = 0; j < 8 && !h; j++) { await sleep(600); h = (await gotB([f], t0)).length === 1 } if (!h) await sleep(1500) }
    hb[nm] = h; await sleep(1200);
  }
  T('ก2ข ผู้เล่นคนที่สองยืนข้างกัน ได้ยินผู้เล่นคนแรกกิน ปรุงโอสถ และทิ้งเบ็ด เป็นเสียงเดียวกับที่เจ้าของได้ยิน', Object.values(hb).every(x => x), hb);
  await B.tp(pA.x + 60, pA.y + 60); await sleep(1500);
  await A.play(); await sleep(800);
  const sy = {};
  for (const [r, txt] of SAYS) {
    let h = false, old = [];
    for (let k = 0; k < 3 && !h; k++) { const t0 = await now(); await A.ev(`(say(${JSON.stringify(txt)}),1)`); await sleep(1100); h = await heard(P[r], t0); old = await got((OLD[r] || []).concat(SQOLD[r] || []).filter(f => f !== P[r]), t0); if (!h) await sleep(900) }
    sy[r] = { h, old }; await sleep(700);
  }
  T('ก3 คำพูดของเกม 16 เหตุการณ์ (เรียนวิชาสำเร็จ กิน ดื่ม ปรุงโอสถ ทิ้งเบ็ด ใส่ปลาลงตู้ เข้าเขตสำนัก ของหายาก คัมภีร์ สวมเกราะหนัก กินโอสถ ทะลวงล้มเหลว เปิดหมวด ทิ้งของ ติดตั้งวิชา เปิดปิดตัวเลือก) ดังเป็นเสียงที่เลือก ไม่มีเสียงเดิม', Object.values(sy).every(x => x.h && !x.old.length), sy);
  // ถอดอาวุธกับถอดเกราะผ่านฟังก์ชันถอดของจริงของเมนูอุปกรณ์ C (HOOK.unequip22)
  const uq = await A.ev(`(()=>{const w=Object.keys(I).find(k=>I[k]&&I[k].u==='eq'),a=Object.keys(I).find(k=>I[k]&&I[k].u==='arm');return {w,a,wn:w&&I[w].n,an:a&&I[a].n}})()`);
  const uqr = { uq };
  for (const [slot, id, f, nf] of [['wpn', uq.w, P.unequip, SQ.unwear], ['arm', uq.a, SQ.unwear, P.unequip]]) {
    let h = false, other = [], old = [], said = '';
    for (let k = 0; k < 3 && !h; k++) { await A.ev(`(S.${slot}=${JSON.stringify(id)},1)`); const t0 = await now(); await A.ev(`(HOOK.unequip22('${slot}'),1)`); await sleep(1100); h = await heard(f, t0); other = await got([nf], t0); old = await got((OLD.unequip || []).filter(x => x !== f), t0); said = await A.ev(`String(lastSay||'').slice(0,50)`); if (!h) await sleep(900) }
    uqr[slot] = { h, other, old, said };
  }
  const wp = await A.ev(`(()=>{const f=window.__UQW222;const bad=[];Object.keys(I).forEach(k=>{const d=I[k];if(!d)return;const t='ถอด'+d.n+'เข้ากระเป๋าแล้ว';if(d.u==='eq'&&!f(t))bad.push('อาวุธ '+d.n);if((d.u==='arm'||d.u==='acc')&&f(t))bad.push('ไม่ใช่อาวุธ '+d.n)});return {n:Object.keys(I).filter(k=>I[k]&&I[k].u==='eq').length,bad:bad.slice(0,6)}})()`);
  T('ก4ก ถอดอาวุธในเมนูอุปกรณ์จริง ได้ยินเสียงหยิบกระบี่ ถอดเกราะได้ยินเสียงถอดเสื้อ แยกกันไม่ปนกัน ตัวแยกรู้จักอาวุธทุกชิ้นและไม่นับเกราะหรือเครื่องประดับเป็นอาวุธ',
    uqr.wpn.h && !uqr.wpn.other.length && !uqr.wpn.old.length && uqr.arm.h && !uqr.arm.other.length && !uqr.arm.old.length && wp.n > 5 && wp.bad.length === 0, [uqr, wp]);
  const sl = {};
  { const t0 = await now(); await A.ev(`(say('ถอดวิญญาณทดสอบ ออกจากอาวุธ เข้ากระเป๋าแล้ว'),1)`); await sleep(1100); sl.uq = await got([P.unequip, SQ.unwear], t0); }
  for (let k = 0; k < 3 && !sl.h; k++) { const t0 = await now(); await A.ev(`(sfx('soulset'),1)`); await sleep(900); sl.h = await heard('MetalLatch', t0); sl.other = await got([P.slotset], t0) }
  sl.src = require('fs').readFileSync(FILE, 'utf8').includes("try{sfx('soulset')}catch(e){}/* รอบ 192: ฝังวิญญาณ");
  T('ก4ข ถอดวิญญาณไม่ดังเสียงถอดอาวุธหรือถอดเสื้อ ฝังวิญญาณดังเสียงกลอนโลหะของตัวเอง ไม่ใช่เสียงติดตั้งวิชา', !sl.uq.length && sl.h && !sl.other.length && sl.src, sl);
  await A.play(); await A.focus(); await sleep(300);
  const tn = {};
  for (const key of ['q', 'e']) { let h = false, old = [], f0 = 0, f1 = 0, md = ''; for (let k = 0; k < 3 && !h; k++) { await A.play(); await A.focus(); md = await A.ev('mode'); f0 = await A.ev('S.f'); const t0 = await now(); await A.press(key, 700); h = await heard(P.whoosh, t0); old = await got(OLD.whoosh || [], t0); f1 = await A.ev('S.f'); if (!h) await sleep(600) } tn[key] = { h, old, f0, f1, md } }
  T('ก4 กดปุ่ม Q และ E จริง ตัวละครหันซ้ายขวาและได้ยินเสียงหันที่เลือก ไม่ใช่เสียงลมวูบเดิม 6 เสียง', ['q', 'e'].every(k => tn[k].h && !tn[k].old.length && tn[k].f0 !== tn[k].f1), tn);
  const pk = await A.ev(`(()=>{const L=typeof PEAKS!=='undefined'?PEAKS:[];const z0=(zoneAt(S.x,S.y)||{}).id;const p=L.find(p=>p&&!p.wall&&(zoneAt(p.x,p.y)||{}).id===z0)||L.find(p=>p&&!p.wall);return p?{x:p.x,y:p.y,h:p.h,n:p.n}:null})()`);
  const sm = { pk };
  if (pk) {
    await A.tp(pk.x, pk.y); await sleep(1500); await A.play(); await A.focus();
    const cl = {};
    for (let k = 0; k < 3 && !(cl.u && cl.d); k++) { await A.ev('(S.alt=0,S.fl=false,1)'); await sleep(400); let t0 = await now(); await A.press('PageUp', 700); cl.u = await heard(P.climbup, t0); cl.uo = await got(OLD.climbup || [], t0); cl.a1 = await A.ev('S.alt'); t0 = await now(); await A.press('PageDown', 700); cl.d = await heard(P.climbdn, t0); cl.do = await got(OLD.climbdn || [], t0); cl.a2 = await A.ev('S.alt'); if (!(cl.u && cl.d)) await sleep(800) }
    sm.cl = cl;
    for (let k = 0; k < 3 && !sm.h; k++) { await A.ev(`(S.alt=${pk.h - 1},S.fl=false,1)`); await sleep(400); const t0 = await now(); await A.press('PageUp', 900); sm.h = await heard(P.summit, t0); sm.old = await got(OLD.summit || [], t0); sm.alt = await A.ev('S.alt'); sm.say = await A.ev(`String(lastSay||'').slice(0,40)`); if (!sm.h) await sleep(800) }
    await A.ev('(S.alt=0,1)');
  }
  T('ก5 ที่ภูเขากด Page Up และ Page Down จริง ได้ยินเสียงปีนขึ้นและปีนลงที่เลือก ไม่ใช่เสียงเดิม', !!pk && sm.cl.u && sm.cl.d && !sm.cl.uo.length && !sm.cl.do.length && sm.cl.a1 === 1 && sm.cl.a2 === 0, sm.cl);
  T('ก6 ปีนจนถึงยอดเขาด้วย Page Up จริง ได้ยินเสียงถึงยอดเขาที่เลือก ไม่ใช่เสียงเดิม', !!pk && sm.h && !sm.old.length && sm.alt === pk.h && /^ถึงยอด/.test(sm.say || ''), sm);
  await A.ev(`(()=>{if(window.__T222IC)return 1;window.__T222IC=[];const o=HOOK.mpAct;HOOK.mpAct=function(c){try{window.__T222IC.push([c,Date.now()])}catch(e){}return o.apply(this,arguments)};return 1})()`);
  const rv = {}; const sex0 = await A.ev('S.sex||""');
  for (const [sx, f, nf, code] of [['m', P.revive, 'r_lnrf_1', 'rsp'], ['f', 'r_lnrf_1', P.revive, 'frsp']]) {
    let h = false, other = [], old = [], codes = [];
    for (let k = 0; k < 3 && !h; k++) { await A.ev(`(S.sex=${JSON.stringify(sx)},1)`); const t0 = await now(); await A.ev(`(window.__RSP9=Date.now(),say('ฟื้นที่ลานเกิด ทดสอบ'),1)`);/* รอบ 224: เสียงฟื้นตามเพศเล่นเฉพาะตอนเจ้าฟื้นเอง ตัวฟื้นจริงจดเวลา __RSP9 ก่อนพูด ข้อทดสอบจดแบบเดียวกัน (รุ่นเก่าไม่สนค่านี้) */ await sleep(3300); h = await heard(f, t0); other = await got([nf], t0); old = await got(OLD.revive || [], t0); codes = await A.ev(`window.__T222IC.filter(x=>x[1]>=${t0}).map(x=>x[0])`); if (!h) await sleep(1500) }
    rv[sx] = { h, other, old, codes, ok: codes.includes(code) && !codes.includes('rev') }; await sleep(2500);
  }
  await A.ev(`(S.sex=${JSON.stringify(sex0)},1)`);
  T('ก7 ฟื้นที่ลานเกิด ตัวละครชายได้ยินเสียงผู้ชาย ตัวละครหญิงได้ยินเสียงผู้หญิง ไม่มีทำนองเดิม และส่งรหัส rsp กับ frsp ให้คนรอบตัวตามเพศ', ['m', 'f'].every(k => rv[k].h && !rv[k].other.length && !rv[k].old.length && rv[k].ok), rv);
  const dr = await A.ev(`(()=>{const L=W.filter(w=>w&&w.go&&/^ประตูทางเข้า/.test(String(w.n||'')));const z0=(zoneAt(S.x,S.y)||{}).id;const d=L.find(w=>w.z===z0)||L[0];return d?{x:d.x,y:d.y,z:d.z,n:d.n}:null})()`);
  const dd = { dr };
  if (dr) {
    await A.tp(dr.x, dr.y); await sleep(1200); await A.play(); await A.focus();
    await A.ev(`(()=>{const D=window.__DR186;if(!D||D.__t222i)return 1;D.__t222i=D.door;D.door=function(){return false};return 1})()`);
    for (let k = 0; k < 2 && !dd.h; k++) { const z1 = await A.ev('(zoneAt(S.x,S.y)||{}).id'); const t0 = await now(); await A.press('Enter', 900); dd.z = [z1, await A.ev('(zoneAt(S.x,S.y)||{}).id')]; dd.h = (await got(await A.ev('(window.__AUDIO.KNB.door||[]).slice()'), t0)).length > 0; dd.menu = await got(['r_lnmo_1'], t0); dd.codes = await A.ev(`window.__T222IC.filter(x=>x[1]>=${t0}).map(x=>x[0])`); if (!dd.h) { await A.tp(dr.x, dr.y); await sleep(900); await A.play(); await A.focus() } }
    await A.ev(`(()=>{const D=window.__DR186;if(D&&D.__t222i){D.door=D.__t222i;delete D.__t222i}return 1})()`);
  }
  T('ก8 เดินถึงประตูแล้วกด Enter จริง ประตูที่ไม่มีเสียงประจำสถานที่ได้ยินเสียงเปิดประตูจริง ไม่ใช่เสียงเปิดเมนู', !!dr && dd.h && !dd.menu.length && dd.z[0] !== dd.z[1] && dd.codes.includes('door'), dd);
  await sleep(5000);
  const nw = await A.ev(`(()=>{const o=NEWS.find(n=>n&&n.gd==='r222h');const top=[...NEWS].sort((a,b)=>b.id-a.id)[0];return {has:!!o,top:top&&top.gd,ok:window.__R222I.nOk(),t:o&&[o.h].concat(o.b)}})()`);
  T('ข1 ข่าว F5 เสียงวิชา ของกิน และตกปลาชุดใหม่รอบ 222 อยู่บนสุด', nw.has && (nw.top === 'r222h' || /^r222[i-z]$/.test(nw.top || '') || /^r2(2[3-9]|[3-9]\d)/.test(nw.top || '')/* รอบ 223: ข่าวของรอบที่ใหม่กว่าอยู่บนสุดได้ */) && nw.ok, nw);
  const BAD = /undefined|NaN|\[object|\bnull\b|นิยาย|ผู้ดูแลเกม|ผู้บงการ|บัตร|เกมต้นแบบ|blood_killer/;
  T('ข2 ข้อความข่าวไม่มีคำต้องห้ามและไม่เอ่ยชื่อที่มาของเสียง', !BAD.test(JSON.stringify(nw.t)), nw.t);
  const gd = await A.ev(`(()=>{const G=window.__GDX||[];const e=G.find(x=>x&&x[0]==='เสียงวิชา ของกิน ตกปลา ปีนเขา อุปกรณ์ และเมนู รอบ 222');window.__GOPEN.r222h();const m={mode,t:mn&&mn.t,n:mn&&mn.items&&mn.items.length};mode='play';mn=null;return {e:!!e,m}})()`);
  T('ข3 คู่มือละเอียดเสียงชุดนี้อยู่ในคู่มือ U และเปิดได้', gd.e && gd.m.mode === 'menu' && /เสียงวิชา/.test(gd.m.t || '') && gd.m.n === 11, gd);
  const fx = await A.ev(`(()=>{const U=window.__AUDIO,K=U.KN,o='r_swish_1';U.ROLE.whoosh.kn=[{u:K.url[o],d:K.dur[o],kn:o,kg:.75}];U.ROLE.rare.ins='rare';U.SEQ.rod=[['swish',.6,0],['plop',.55,.5]];U.PLA.frsp=[['wake',.55,0]];const c=window.__R222I.chk();const fx=[];(window.__R5FXH||[]).forEach(h=>{try{h(fx)}catch(e){}});return {c,fx:fx.filter(x=>/^r222i/.test(x[0])),now:(U.ROLE.whoosh.kn||[]).map(e=>e.kn).join(','),ins:U.ROLE.rare.ins||'',sq:JSON.stringify(U.SEQ.rod),pl:/r_lnrf_1/.test(JSON.stringify(U.PLA.frsp)),c2:window.__R222I.chk()}})()`);
  T('ข4 ฉีดความผิดพลาด: เสียงหันกลับเป็นลมวูบเดิม ของหายากกลับไปผูกทำนอง ลำดับเสียงทิ้งเบ็ดกลับเป็นสองจังหวะ ตัวตรวจฟ้องครบ ตัวซ่อมแก้คืน ตัวตรวจเงียบ',
    fx.c.some(x => /ผูกผิด .*whoosh/.test(x) && /SEQ\.rod/.test(x) && /ทำนอง rare/.test(x) && /เสียงคนรอบตัว frsp/.test(x)) && fx.fx.length === 1 && fx.now === P.whoosh && !fx.ins && fx.sq === JSON.stringify([[P.rod, .8, 0]]) && fx.pl && fx.c2.length === 0, fx);
  await sleep(4500);
  T('ข5 จบชุด CHK ว่าง ตัวตรวจตอนเริ่มว่าง ไม่มีข้อผิดพลาดในคอนโซล', (await A.chk()).length === 0 && (await A.dgh()).length === 0 && A.errs().length === 0, [await A.chk(), await A.dgh(), A.errs().slice(0, 4)]);
  process.exit(done('r222i') ? 1 : 0);
})().catch(e => { console.error('ERR', e); process.exit(2) });
