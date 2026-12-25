// รอบ 222 ส่วนที่ 7: เสียงล้างขยะทั้งเซิร์ฟเวอร์ ผู้พัฒนาเรียกตัว เคลื่อนย้าย สร้างของ เก็บเกี่ยว ขายปลา ประมูล ได้ปลา ยันต์ (ทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม)
// ใช้: IPO_DIR=โฟลเดอร์ที่มีไฟล์เกมและ sfx*.bin node r222/t222h.js ไฟล์ใหม่
// ล้างขยะและเรียกตัว: เขียนคำสั่งลงฐานข้อมูลจำลองแบบเดียวกับที่เครื่องผู้พัฒนาเขียนจริง (servercmd/clear และ summon/uid) แล้วฟังเสียงที่เครื่องผู้เล่นเล่นเอง
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const FILE = process.argv[2];
const P = { teleport: 'r_lntp_1', craft: 'r_lncf_1', harvest: 'r_lnhv_1', coinpour: 'r_lncp_1', gavel: 'r_lngv_1', fishget: 'r_lnfg_1', sigh: 'r_lnsg_1' };
const SAYS = [['harvest', 'เก็บเกี่ยว หญ้าวิญญาณทดสอบ'], ['coinpour', 'ขายปลา ทดสอบ ได้เงิน'], ['gavel', 'ประมูลสำเร็จ ทดสอบ'], ['fishget', 'ได้ปลา ทดสอบ'], ['sigh', 'ยันต์ทำงาน ทดสอบ'], ['teleport', 'เคลื่อนย้ายสู่ ทดสอบ'], ['craft', 'สร้าง ดาบทดสอบ สำเร็จ']];
(async () => {
  const H = await mk(FILE, {}); const A = wrap(await H.client('t222h', 't222h@x.th', {})); await sleep(3500);
  // จดเสียงที่เริ่มเล่นจริงทุกเสียง (ดักที่ตัวเล่นเสียงของเบราว์เซอร์ในหน้าทดสอบเท่านั้น ไม่แตะตัวเกม)
  await A.ev(`(()=>{if(window.__T222H)return 1;const L=window.__T222H=[];const S0=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){try{L.push({b:this.buffer,t:Date.now()})}catch(e){}return S0.apply(this,a)};const P0=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...a){try{L.push({u:this.src,t:Date.now()})}catch(e){}return P0.apply(this,a)};return 1})()`);
  const now = () => A.ev('Date.now()');
  const got = (L, t0) => A.ev(`(()=>{const K=window.__AUDIO.KN,t0=${t0};return ${JSON.stringify(L)}.filter(f=>window.__T222H.some(x=>x.t>=t0&&((x.b&&K.buf[f]&&x.b===K.buf[f])||(x.u&&K.url[f]&&x.u===(K.src.real.get(K.url[f])||K.url[f])))))})()`);
  const heard = async (f, t0) => (await got([f], t0)).length === 1;
  const st0 = await A.ev(`(()=>{const U=window.__AUDIO,K=U.KN,P=${JSON.stringify(P)},o={};Object.keys(P).forEach(r=>{o[r]=(U.ROLE[r].kn||[]).map(e=>e.kn).join(',')});const M=window.__SFXX189&&window.__SFXX189.man,X=M&&M.h222||{},old=X.old||{};return {o,bad:window.__R222H.bad(),sq:[U.SEQ.teleport,U.SEQ.craft,U.SEQ.fishget].map(q=>JSON.stringify(q)),sv:['r_lntr_1','r_lngm_1'].filter(f=>!K.url[f]),old,lost:Object.values(old).flat().filter(n=>!K.url[n])}})()`);
  const OLD = st0.old || {};
  T('ก1 หน้าที่เสียง 7 อย่างผูกไฟล์ที่ผู้บงการเลือก ลำดับเสียงเคลื่อนย้าย สร้างของ และได้ปลา เหลือเสียงที่เลือกเสียงเดียว ไฟล์ล้างขยะและเรียกตัวอยู่ครบ เสียงเดิมทุกไฟล์ยังอยู่ในคลัง', Object.keys(P).every(r => st0.o[r] === P[r]) && st0.bad.length === 0 && st0.sq[0] === JSON.stringify([[P.teleport, .8, 0]]) && st0.sq[1] === JSON.stringify([[P.craft, .8, 0]]) && st0.sq[2] === JSON.stringify([[P.fishget, .8, 0]]) && st0.sv.length === 0 && Object.keys(OLD).length === 7 && st0.lost.length === 0, st0);
  await A.play(); await sleep(800);
  const sy = {};
  for (const [r, txt] of SAYS) {
    let h = false, old = [];
    for (let k = 0; k < 3 && !h; k++) { const t0 = await now(); await A.ev(`(say(${JSON.stringify(txt)}),1)`); await sleep(1000); h = await heard(P[r], t0); old = await got(OLD[r] || [], t0); if (r === 'fishget') old = old.concat(await A.ev(`(()=>{const K=window.__AUDIO.KN;return Object.keys(K.buf).filter(n=>/^r_fishflop_/.test(n)&&window.__T222H.some(x=>x.t>=${t0}&&x.b===K.buf[n]))})()`)); if (!h) await sleep(900) }
    sy[r] = { h, old }; await sleep(600);
  }
  T('ก2 คำพูดของเกม 7 เหตุการณ์ (เก็บเกี่ยว ขายปลา ประมูลสำเร็จ ได้ปลา ยันต์ทำงาน เคลื่อนย้าย สร้างของสำเร็จ) ดังเป็นเสียงที่เลือก ไม่ใช่เสียงเดิม', Object.values(sy).every(x => x.h && !x.old.length), sy);
  await sleep(6000);
  const uid = await A.ev(`(()=>{const u=a=>{try{return a&&a.currentUser&&a.currentUser.uid||''}catch(e){return ''}};let r=u(window.__FFB_AUTH)||u(window.__FFB&&window.__FFB.auth);try{if(!r&&window.__FFB&&typeof window.__FFB.auth==='function')r=u(window.__FFB.auth())}catch(e){}return r||''})()`);
  const sw = { uid };
  for (let k = 0; k < 4 && !sw.h; k++) { const t0 = await now(); H.hub.write([['servercmd/clear', { t: t0 + 1000 + k, by: 'gm_t222h' }]], null); await sleep(1500); sw.h = await heard('r_lntr_1', t0); sw.old = await got(['r_swish_1', 'r_swish_2', 'r_swish_3', 'r_swish_4', 'r_swish_5', 'r_swish_6'], t0); sw.ann = await A.ev(`String(lastSay||'').slice(0,60)`); if (!sw.h) await sleep(2500) }
  T('ก3 ผู้พัฒนาสั่งล้างของตกพื้นทั้งเซิร์ฟเวอร์ (คำสั่งจริงผ่านฐานข้อมูล) เครื่องผู้เล่นเล่นเสียงล้างขยะที่เลือก ไม่ใช่ลมวูบเดิม', !!uid && sw.h && !sw.old.length, sw);
  const pos0 = await A.ev(`({x:S.x,y:S.y})`);
  const sm = {};
  for (let k = 0; k < 3 && !sm.h; k++) { const t0 = await now(); H.hub.write([['summon/' + uid, { x: pos0.x + 3, y: pos0.y, t: t0 + k, by: 'gm_t222h', n: 'ผู้ทดสอบ' }]], null); await sleep(1500); sm.h = await heard('r_lngm_1', t0); sm.old = await got(['r_tp_in_1'], t0); sm.pos = await A.ev(`({x:S.x,y:S.y})`); if (!sm.h) await sleep(2000) }
  T('ก4 ผู้พัฒนาเรียกตัว (คำสั่งจริงผ่านฐานข้อมูล) ผู้เล่นถูกดึงไปข้างผู้พัฒนา และได้ยินเสียงเรียกตัวที่เลือก ไม่ใช่เสียงปรากฏตัวเดิม', sm.h && !sm.old.length && (sm.pos.x !== pos0.x || sm.pos.y !== pos0.y), [pos0, sm]);
  await sleep(5000);
  const nw = await A.ev(`(()=>{const o=NEWS.find(n=>n&&n.gd==='r222g');const top=[...NEWS].sort((a,b)=>b.id-a.id)[0];return {has:!!o,top:top&&top.gd,ok:window.__R222H.nOk(),t:o&&[o.h].concat(o.b)}})()`);
  T('ข1 ข่าว F5 เสียงล้างขยะชุดใหม่รอบ 222 อยู่บนสุด', nw.has && (nw.top === 'r222g' || /^r222[h-z]$/.test(nw.top || '') || /^r2(2[3-9]|[3-9]\d)/.test(nw.top || '')/* รอบ 223: ข่าวของรอบที่ใหม่กว่าอยู่บนสุดได้ */) && nw.ok, nw);
  const BAD = /undefined|NaN|\[object|\bnull\b|นิยาย|ผู้ดูแลเกม|ผู้บงการ|บัตร|เกมต้นแบบ|blood_killer/;
  T('ข2 ข้อความข่าวไม่มีคำต้องห้ามและไม่เอ่ยชื่อที่มาของเสียง', !BAD.test(JSON.stringify(nw.t)), nw.t);
  const gd = await A.ev(`(()=>{const G=window.__GDX||[];const e=G.find(x=>x&&x[0]==='เสียงล้างขยะ เรียกตัว เคลื่อนย้าย และตกปลา รอบ 222');window.__GOPEN.r222g();const m={mode,t:mn&&mn.t,n:mn&&mn.items&&mn.items.length};mode='play';mn=null;return {e:!!e,m}})()`);
  T('ข3 คู่มือละเอียดเสียงล้างขยะชุดใหม่อยู่ในคู่มือ U และเปิดได้', gd.e && gd.m.mode === 'menu' && /เสียงล้างขยะ/.test(gd.m.t || '') && gd.m.n === 4, gd);
  const fx = await A.ev(`(()=>{const U=window.__AUDIO,K=U.KN,o='${(OLD.gavel || ['r_hit_strike_25'])[0]}';U.ROLE.gavel.kn=[{u:K.url[o],d:K.dur[o],kn:o,kg:.75}];U.SEQ.craft=[['anvil',.6,0]];const c=window.__R222H.chk();const fx=[];(window.__R5FXH||[]).forEach(h=>{try{h(fx)}catch(e){}});return {c,fx:fx.filter(x=>/^r222h/.test(x[0])),now:(U.ROLE.gavel.kn||[]).map(e=>e.kn).join(','),sq:U.SEQ.craft[0][0],c2:window.__R222H.chk()}})()`);
  T('ข4 ฉีดความผิดพลาด: เสียงประมูลกลับเป็นเสียงเดิมและลำดับเสียงสร้างของกลับเป็นตีทั่ง ตัวตรวจฟ้อง ตัวซ่อมแก้คืน ตัวตรวจเงียบ', fx.c.some(x => /ผูกผิด .*gavel/.test(x) && /SEQ\.craft/.test(x)) && fx.fx.length === 1 && fx.now === P.gavel && fx.sq === P.craft && fx.c2.length === 0, fx);
  await sleep(4500);
  T('ข5 จบชุด CHK ว่าง ตัวตรวจตอนเริ่มว่าง ไม่มีข้อผิดพลาดในคอนโซล', (await A.chk()).length === 0 && (await A.dgh()).length === 0 && A.errs().length === 0, [await A.chk(), await A.dgh(), A.errs().slice(0, 4)]);
  process.exit(done('r222h') ? 1 : 0);
})().catch(e => { console.error('ERR', e); process.exit(2) });
