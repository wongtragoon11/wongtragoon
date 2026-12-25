// รอบ 222 ส่วนที่ 6: เสียงอาวุธ เครื่องแต่งกาย โอสถ ขั้นพลัง เข้าเกม และอินเทอร์เน็ต 13 เสียงที่ผู้บงการเลือกเอง (ทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม)
// ใช้: IPO_DIR=โฟลเดอร์ที่มีไฟล์เกมและ sfx*.bin node r222/t222g.js ไฟล์ใหม่
// เสียงที่ผูกกับข้อความ ทดสอบผ่านคำพูดจริงของเกม (say) ซึ่งเป็นทางเดียวกับตอนเล่นจริง เลื่อนขั้นผ่านตัวจ่ายเสียง sfx จริง
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const FILE = process.argv[2];
const P = { equip: 'r_lneq_1', unequip: 'r_lngs_1', wear: 'r_lnwc_1', wearh: 'r_lnvh_1', potion: 'r_lnpl_1', absorb: 'r_lnab_1', levelup: 'r_lnlv_1', brkfail: 'r_fizzle_1', situp: 'r_lnsu_1', shielddown: 'r_lnsd_1', login: 'r_lnlg_1', online: 'r_lnio_1', offline: 'r_lnif_1' };
const SAYS = [['equip', 'สวมใส่ กระบี่ไม้ทดสอบ'], ['unequip', 'ถอด กระบี่ไม้ทดสอบ'], ['wear', 'สวม ชุดผ้าทดสอบ'], ['wearh', 'สวม เกราะเหล็กทดสอบ'], ['potion', 'กินโอสถทดสอบ'], ['absorb', 'ดูดซับหินวิญญาณทดสอบ'], ['brkfail', 'ทะลวงล้มเหลว ทดสอบ'], ['situp', 'ลุกขึ้นจากการนั่งสมาธิ'], ['shielddown', 'เกราะปราณสลายไป']];
(async () => {
  const H = await mk(FILE, {}); const A = wrap(await H.client('t222g', 't222g@x.th', {})); await sleep(3500);
  // จดเสียงที่เริ่มเล่นจริงทุกเสียง (ดักที่ตัวเล่นเสียงของเบราว์เซอร์ในหน้าทดสอบเท่านั้น ไม่แตะตัวเกม)
  await A.ev(`(()=>{if(window.__T222G)return 1;const L=window.__T222G=[];const S0=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){try{L.push({b:this.buffer,t:Date.now()})}catch(e){}return S0.apply(this,a)};const P0=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...a){try{L.push({u:this.src,t:Date.now()})}catch(e){}return P0.apply(this,a)};return 1})()`);
  const now = () => A.ev('Date.now()');
  const got = (L, t0) => A.ev(`(()=>{const K=window.__AUDIO.KN,t0=${t0};return ${JSON.stringify(L)}.filter(f=>window.__T222G.some(x=>x.t>=t0&&((x.b&&K.buf[f]&&x.b===K.buf[f])||(x.u&&K.url[f]&&x.u===(K.src.real.get(K.url[f])||K.url[f])))))})()`);
  const heard = async (f, t0) => (await got([f], t0)).length === 1;
  const st0 = await A.ev(`(()=>{const U=window.__AUDIO,K=U.KN,P=${JSON.stringify(P)},o={};Object.keys(P).forEach(r=>{o[r]=(U.ROLE[r].kn||[]).map(e=>e.kn).join(',')});const M=window.__SFXX189&&window.__SFXX189.man,G=M&&M.g222||{},old=G.old||{};return {o,bad:window.__R222G.bad(),ins:U.ROLE.levelup.ins||null,old,lost:Object.values(old).flat().filter(n=>!K.url[n]),lv:K.url.r_levelup_1?1:0}})()`);
  const OLD = st0.old || {};
  T('ก1 ทั้ง 13 หน้าที่เสียงผูกไฟล์ที่ผู้บงการเลือก เลื่อนขั้นเลิกผูกทำนองเครื่องดนตรี และเสียงเดิมทุกไฟล์ยังอยู่ในคลัง', Object.keys(P).every(r => st0.o[r] === P[r]) && st0.bad.length === 0 && st0.ins === null && Object.keys(OLD).length === 13 && st0.lost.length === 0 && st0.lv === 1, st0);
  await A.play(); await sleep(800);
  const sy = {};
  for (const [r, txt] of SAYS) {
    let h = false, old = [];
    for (let k = 0; k < 3 && !h; k++) { const t0 = await now(); await A.ev(`(say(${JSON.stringify(txt)}),1)`); await sleep(900); h = await heard(P[r], t0); old = await got((OLD[r] || []).filter(f => f !== P[r]), t0); if (!h) await sleep(900) }
    sy[r] = { h, old }; await sleep(600);
  }
  // เข้าเกมบัญชีเดิม: คำต้อนรับของเกมเล่นเสียงเข้าเกม (บัญชีใหม่เล่นเสียงสร้างบัญชีใหม่ ทดสอบแล้วในส่วนที่ 5) ปิดธงบัญชีใหม่ของหน้าทดสอบก่อน
  { let h = false, old = []; await A.ev('(window.__NEWACC=false,1)'); for (let k = 0; k < 3 && !h; k++) { const t0 = await now(); await A.ev(`(say('ยินดีต้อนรับสู่มรรคาเซียนออนไลน์'),1)`); await sleep(1000); h = await heard(P.login, t0); old = await got(OLD.login || [], t0); if (!h) await sleep(900) } sy.login = { h, old } }
  const sq = await A.ev(`(()=>{const Q=window.__AUDIO.SEQ;return Q&&Q.potion?JSON.stringify(Q.potion):''})()`);
  T('ก2 คำพูดของเกม 10 เหตุการณ์ (สวมใส่อาวุธ ถอด สวมชุดผ้า สวมเกราะ กินโอสถ ดูดซับ ทะลวงล้มเหลว ลุกจากสมาธิ เกราะปราณสลาย เข้าเกม) ดังเป็นเสียงที่เลือก ไม่ใช่เสียงเดิม และลำดับเสียงกินโอสถเหลือเสียงที่เลือกเสียงเดียว', Object.values(sy).every(x => x.h && !x.old.length) && sq === JSON.stringify([[P.potion, .85, 0]]), [sy, sq]);
  const lv = [];
  for (let k = 0; k < 2; k++) { let h = false, old = [], via = ''; for (let j = 0; j < 3 && !h; j++) { const t0 = await now(); via = await A.ev(`(()=>{if(typeof sfx==='function'){sfx('levelup');return 'sfx'}window.__AUDIO.play('levelup',1);return 'play'})()`); await sleep(800); h = await heard(P.levelup, t0); old = await got(OLD.levelup || [], t0) } lv.push({ h, old, via }); await sleep(1200) }
  T('ก3 เลื่อนขั้นผ่านตัวจ่ายเสียงจริง ดังเป็นเสียงที่เลือก ไม่ใช่เสียงเดิม (สองครั้ง)', lv.every(x => x.h && !x.old.length && x.via === 'sfx'), lv);
  const nt = {};
  for (const r of ['online', 'offline']) { let h = false, old = []; for (let k = 0; k < 3 && !h; k++) { const t0 = await now(); await A.ev(`(window.__AUDIO.play('${r}',.8),1)`); await sleep(700); h = await heard(P[r], t0); old = await got(OLD[r] || [], t0) } nt[r] = { h, old }; await sleep(600) }
  T('ก4 อินเทอร์เน็ตกลับมาและอินเทอร์เน็ตหลุด ดังเป็นเสียงที่เลือก ไม่ใช่เสียงเดิม', Object.values(nt).every(x => x.h && !x.old.length), nt);
  await sleep(5000);
  const nw = await A.ev(`(()=>{const o=NEWS.find(n=>n&&n.gd==='r222f');const top=[...NEWS].sort((a,b)=>b.id-a.id)[0];return {has:!!o,top:top&&top.gd,ok:window.__R222G.nOk(),t:o&&[o.h].concat(o.b)}})()`);
  T('ข1 ข่าว F5 เสียงอาวุธและโอสถชุดใหม่รอบ 222 อยู่บนสุด', nw.has && (nw.top === 'r222f' || /^r222[g-z]$/.test(nw.top || '') || /^r2(2[3-9]|[3-9]\d)/.test(nw.top || '')/* รอบ 223: ข่าวของรอบที่ใหม่กว่าอยู่บนสุดได้ */) && nw.ok, nw);
  const BAD = /undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|ผู้บงการ|บัตร|เกมต้นแบบ|blood_killer/;
  T('ข2 ข้อความข่าวไม่มีคำต้องห้ามและไม่เอ่ยชื่อที่มาของเสียง', !BAD.test(JSON.stringify(nw.t)), nw.t);
  const gd = await A.ev(`(()=>{const G=window.__GDX||[];const e=G.find(x=>x&&x[0]==='เสียงอาวุธ เครื่องแต่งกาย โอสถ และเข้าเกม รอบ 222');window.__GOPEN.r222f();const m={mode,t:mn&&mn.t,n:mn&&mn.items&&mn.items.length};mode='play';mn=null;return {e:!!e,m}})()`);
  T('ข3 คู่มือละเอียดเสียงอาวุธและโอสถชุดใหม่อยู่ในคู่มือ U และเปิดได้', gd.e && gd.m.mode === 'menu' && /เสียงอาวุธ/.test(gd.m.t || '') && gd.m.n === 5, gd);
  const fx = await A.ev(`(()=>{const U=window.__AUDIO,K=U.KN,o='${(OLD.potion || ['r_cork_1'])[0]}';U.ROLE.potion.kn=[{u:K.url[o],d:K.dur[o],kn:o,kg:.75}];U.ROLE.levelup.ins='levelup';U.SEQ.potion=[['cork',.75,0]];const c=window.__R222G.chk();const fx=[];(window.__R5FXH||[]).forEach(h=>{try{h(fx)}catch(e){}});return {c,fx:fx.filter(x=>/^r222g/.test(x[0])),now:(U.ROLE.potion.kn||[]).map(e=>e.kn).join(','),ins:U.ROLE.levelup.ins||null,sq:U.SEQ.potion[0][0],c2:window.__R222G.chk()}})()`);
  T('ข4 ฉีดความผิดพลาด: เสียงกินโอสถและลำดับเสียงกินโอสถกลับเป็นเสียงเดิม และเลื่อนขั้นกลับไปผูกทำนอง ตัวตรวจฟ้อง ตัวซ่อมแก้คืน ตัวตรวจเงียบ', fx.c.some(x => /ผูกผิด .*potion/.test(x) && /ทำนอง/.test(x) && /SEQ\.potion/.test(x)) && fx.fx.length === 1 && fx.now === P.potion && fx.ins === null && fx.sq === P.potion && fx.c2.length === 0, fx);
  await sleep(4500);
  T('ข5 จบชุด CHK ว่าง ตัวตรวจตอนเริ่มว่าง ไม่มีข้อผิดพลาดในคอนโซล', (await A.chk()).length === 0 && (await A.dgh()).length === 0 && A.errs().length === 0, [await A.chk(), await A.dgh(), A.errs().slice(0, 4)]);
  process.exit(done('r222g') ? 1 : 0);
})().catch(e => { console.error('ERR', e); process.exit(2) });
