// รอบ 222 ส่วนที่ 9: คนรอบตัวได้ยินการกระทำทุกอย่าง ยกเว้นสิ่งที่ไม่ใช่การกระทำ และเสียงแชทโลกเข้าเบาลง (ทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม)
// ใช้: IPO_DIR=โฟลเดอร์ที่มีไฟล์เกมและ sfx*.bin node r222/t222j.js ไฟล์ใหม่
// ผู้เล่นสองคนยืนห่างกัน 2 ก้าว คนแรกทำการกระทำจริง (กด I Escape Q กด B ทะลวงขั้น เมนูอุปกรณ์ถอดของ ข้อความของเกม ตัวจ่ายเสียง) คนที่สองต้องได้รับรหัสและเล่นเสียงจริง
// ฆ่าอสูรจริง (kill) ของตกเข้ากระเป๋าเอง คนที่สองต้องไม่ได้ยินเสียงเก็บของ เงิน หยิบอาวุธ ของหายาก
const { wrap, mk, sleep, T, done } = require('../r201/lib');
const FILE = process.argv[2];
const TRAP = `(()=>{if(window.__T222J)return 1;const L=window.__T222J=[];const S0=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){try{const K=window.__AUDIO&&window.__AUDIO.KN;let n='';if(K&&K.buf)for(const k in K.buf){if(K.buf[k]===this.buffer){n=k;break}}L.push({b:this.buffer,n,t:Date.now()})}catch(e){}return S0.apply(this,a)};const P0=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...a){try{L.push({u:this.src,t:Date.now()})}catch(e){}return P0.apply(this,a)};return 1})()`;
const GOT = (L, t0) => `(()=>{const K=window.__AUDIO.KN,t0=${t0};return ${JSON.stringify(L)}.filter(f=>window.__T222J.some(x=>x.t>=t0&&(x.n===f||(x.b&&K.buf[f]&&x.b===K.buf[f])||(x.u&&K.url[f]&&x.u===(K.src.real.get(K.url[f])||K.url[f])))))})()`;
const WARM = cs => `(()=>{const U=window.__AUDIO;const L=[];${JSON.stringify(cs)}.forEach(c=>(U.PLA[c]||[]).forEach(a=>[].concat(a[0]).forEach(n=>{try{[].concat(U.knExp(n)).forEach(f=>L.push(f))}catch(e){L.push(n)}})));U.knWant(L,1);return L.length})()`;
(async () => {
  const H = await mk(FILE, {});
  const A = wrap(await H.client('t222j', 't222j@x.th', {})); await sleep(3500);
  const B = wrap(await H.client('t222jb', 't222jb@x.th', {})); await sleep(4000);
  await B.ev(TRAP); await A.play(); await B.play();
  const pA = await A.ev('({x:S.x,y:S.y})'); await B.tp(pA.x + 2, pA.y); await sleep(3000); await A.play(); await B.play(); await A.focus();
  const src = require('fs').readFileSync(FILE, 'utf8');
  // ---------- ก1 ตารางรหัสและเสียง ----------
  const st = await A.ev(`(()=>{const U=window.__AUDIO,J=window.__R222J;const m={};Object.keys(J.MAPJ).forEach(c=>{const f=J.files(J.MAPJ[c]);m[c]=!!f&&f===J.plaFiles(c)});
    return {bad:J.bad(),ap:J.apOk(),m,chat:U.ROLE.chatin.vol,chatS:U.ROLE.chat.vol,reg:J.NEWC.every(c=>U.ACTREG.includes(c)),old:['coin','eq'].every(c=>U.ACTREG.includes(c)&&U.PLA[c]),
      priv:[window.__ACTPRIV('rare'),window.__ACTPRIV('pbwolf'),window.__ACTPRIV('pick'),window.__ACTPRIV('bag'),window.__ACTPRIV('psum'),window.__ACTPRIV('pcwolf'),window.__ACTPRIV(Object.keys(U.PLA).find(k=>/^dz/.test(k))),window.__ACTPRIV('mwtp')]}})()`);
  T('ก1 รายการได้ยินคนเดียวเหลือเสียงแจ้งของหายากและเสียงหายใจสัตว์อสูร รหัสแยก 17 รหัสอยู่ในทะเบียน รหัสเดิมยังรับได้ เสียงที่คนรอบตัวได้ยินเป็นไฟล์เดียวกับเจ้าของทั้ง 25 รหัส',
    st.bad.length === 0 && st.ap && Object.values(st.m).length === 25 && Object.values(st.m).every(Boolean) && st.reg && st.old && JSON.stringify(st.priv) === '[true,true,false,false,false,false,false,false]', st);
  T('ก2 ต้นฉบับแก้ครบ: ไม่มีรายการรอบ 213 แล้ว เสียงร้องเล่นของสัตว์อสูรไม่ส่ง ของตกเข้ากระเป๋าเองตอนตีอสูรใช้เสียงที่ไม่ส่ง',
    !src.includes('ACT_PRIV213') && src.includes("pfx(p,'call',x,y,rd?.5:.6,1)}") && (src.includes("if(!q)act({atk:'pa'")||src.includes("if(!q&&t!=='atk'&&t!=='hurt'&&t!=='die')act({atk:'pa'")) && src.includes("try{sfx('pickq')}catch(e){}},700);") && src.includes('HOOK.lq=(HOOK.lq|0)+1;try{S.ground.filter(') && src.includes("sfx('cpourq');say(msg.join"));
  // ---------- ก3 คนที่สองได้รับรหัสการกระทำจริง ----------
  const ids = await A.ev(`(()=>{const w=Object.keys(I).find(k=>I[k]&&I[k].u==='eq'),a=Object.keys(I).find(k=>I[k]&&I[k].u==='arm');return {w,a}})()`);
  const EXP = ['bag', 'bagc', 'equip', 'wearh', 'wear', 'uneq', 'unwear', 'scroll', 'learn', 'buy', 'sell', 'pick', 'harv', 'cpour', 'gavel', 'drop', 'absorb', 'door', 'doorc', 'soulset', 'stow', 'turn', 'capinn', 'join', 'lvl', 'tpo'];/* รอบ 222 ส่วนที่ 10: เข้าเขตสำนัก (sect) ได้ยินคนเดียวแล้ว ต้องไม่ถึงคนที่สอง */
  await B.ev(WARM(EXP)); await sleep(3500);
  const STEPS = [
    ['bag', async () => { await A.play(); await A.focus(); await A.press('i', 300) }],
    ['bagc', async () => { await A.press('Escape', 300) }],
    ['equip', `say('สวมใส่ กระบี่ทดสอบ โจมตี +1')`], ['wearh', `say('สวม เกราะเหล็กทดสอบ')`], ['wear', `say('สวม เสื้อผ้าทดสอบ')`],
    ['uneq', `(S.wpn=${JSON.stringify(ids.w)},HOOK.unequip22('wpn'))`], ['unwear', `(S.arm=${JSON.stringify(ids.a)},HOOK.unequip22('arm'))`],
    ['scroll', `say('เรียนรู้ วิชาทดสอบ')`], ['learn', `(sfx('buy'),say('เรียน วิชาทดสอบ สำเร็จ กด S เพื่อติดตั้ง'))`], ['buy', `sfx('buy')`], ['sell', `(sfx('buy'),say('ขายแล้ว ได้ 5 เหรียญ'))`],
    ['pick', `sfx('pick')`], ['harv', `(sfx('pick'),say('เก็บเกี่ยว สมุนไพรทดสอบ 2 ชิ้น'))`], ['cpour', `sfx('coinpour')`], ['gavel', `say('ประมูลสำเร็จ ของทดสอบ')`],
    ['drop', `say('ทิ้งแล้ว ของทดสอบ 1 ชิ้น')`], ['absorb', `(sfx('levelup'),say('ดูดซับหินวิญญาณ 1 ก้อน ได้แต้มฝึกฝน 4'))`], ['door', `sfx('door')`], ['doorc', `sfx('doorclose')`],
    ['soulset', `sfx('soulset')`], ['stow', `sfx('stow')`], ['turn', async () => { await A.play(); await A.focus(); await A.press('q', 300) }], ['capinn', `sfx('capinn')`],
    ['join', `say('เข้าสังกัด สำนักทดสอบ')`], ['sect', `say('เข้าสู่ สำนักทดสอบ')`],
    ['lvl', `(()=>{S.step=3;S.exp=R[3][3]+50;mode='play';mn=null;A.brk();return S.step})()`], ['tpo', `sfx('tp_out')`]];
  const t0 = Math.min(await A.mark(), await B.mark()); const al = []; let said = {};
  for (let i = 0; i < STEPS.length; i++) {
    const [c, f] = STEPS[i]; if (typeof f === 'function') await f(); else await A.ev(`(${f},1)`);
    if (c === 'lvl') said.lvl = await A.ev(`[S.step,String(lastSay||'').slice(0,20)]`);
    await sleep(950);
    if (i % 5 === 4 || i === STEPS.length - 1) { await sleep(1500); const L = await B.ev(`window.__AUDIO.SPA.alog.filter(x=>x[0]>=${t0}).map(x=>[x[0],x[2],x[3]])`); L.forEach(x => { if (!al.some(y => y[0] === x[0] && y[1] === x[1])) al.push(x) }) }
  }
  await sleep(2500);
  // เล่นจริงบนเครื่องที่สอง: ไฟล์ของรหัสนั้นถูกเล่นหลังเริ่มลำดับ (ไฟล์ที่ยังถอดรหัสไม่เสร็จ เกมรอแล้วเล่นตามหลังไม่เกิน 1.4 วินาที บันทึก alog ช่องที่ 3 จึงเป็น 0 ได้)
  const pb = await B.ev(`(()=>{const U=window.__AUDIO,K=U.KN,t0=${t0};const ex=c=>{const L=[];(U.PLA[c]||[]).forEach(a=>[].concat(a[0]).forEach(n=>{try{[].concat(U.knExp(n)).forEach(f=>L.push(f))}catch(e){L.push(n)}}));return L};
    return ${JSON.stringify(EXP)}.filter(c=>!ex(c).some(f=>window.__T222J.some(x=>x.t>=t0&&(x.n===f||(x.b&&K.buf[f]&&x.b===K.buf[f])||(x.u&&K.url[f]&&x.u===(K.src.real.get(K.url[f])||K.url[f]))))))})()`);
  const rc = al.map(x => x[1]), miss = EXP.filter(c => !rc.includes(c)), notPlayed = pb;
  const cnt = c => rc.filter(x => x === c).length;
  T('ก3 คนที่ยืนห่าง 2 ก้าวได้รับรหัสการกระทำ 27 อย่างจริงและเล่นเสียงจริง (เปิดปิดกระเป๋า สวมถอด ตำรา ซื้อ ขาย เก็บ ประมูล ทิ้ง ดูดซับ ประตู ฝังวิญญาณ ฝากของ หันตัว พิธี เข้าสังกัด เข้าสำนัก ทะลวงขั้น เคลื่อนย้าย)',
    miss.length === 0 && notPlayed.length === 0 && !rc.includes('sect') && said.lvl && said.lvl[0] === 4, { miss, notPlayed, said, rc });
  T('ก4 เหตุการณ์ที่มีเสียงของตัวเองส่งรหัสเดียว: ขายไม่ได้ยินเสียงซื้อซ้อน เก็บเกี่ยวไม่ได้ยินเสียงเก็บของซ้อน ดูดซับไม่ได้ยินเสียงเลื่อนขั้น ไม่มีรหัสกลางเดิม',
    cnt('buy') === 1 && cnt('pick') === 1 && cnt('lvl') === 1 && cnt('coin') === 0 && cnt('eq') === 0, { buy: cnt('buy'), pick: cnt('pick'), lvl: cnt('lvl'), rc });
  // ---------- ก5 ไฟล์เสียงที่คนที่สองได้ยินจริง ----------
  const hb = {};
  for (const [nm, f, run, not] of [['bag', 'r_lnbo_1', async () => { await A.play(); await A.focus(); await A.press('i', 300) }], ['bagc', 'r_lnbc_1', async () => { await A.press('Escape', 300) }],
    ['sell', 'r_lnsl_1', async () => A.ev(`(sfx('buy'),say('ขายแล้ว ได้ 7 เหรียญ'),1)`), 'r_lnby_1'], ['turn', 'r_lntn_1', async () => { await A.play(); await A.focus(); await A.press('e', 300) }]]) {
    let h = false, o = []; for (let k = 0; k < 3 && !h; k++) { await sleep(800); const t1 = Math.min(await A.mark(), await B.mark()); await run(); for (let j = 0; j < 6 && !h; j++) { await sleep(500); h = (await B.ev(GOT([f], t1))).length === 1 } if (not) o = await B.ev(GOT([not], t1)) }
    hb[nm] = { h, o };
  }
  T('ก5 คนที่สองได้ยินไฟล์เดียวกับเจ้าของจริง: เปิดกระเป๋า ปิดกระเป๋า ขายของ (ไม่มีเสียงซื้อ) และหันตัว', Object.values(hb).every(x => x.h && !x.o.length), hb);
  // ---------- ก6 สิ่งที่ไม่ใช่การกระทำได้ยินคนเดียว ----------
  await A.play();
  const t2 = Math.min(await A.mark(), await B.mark());
  const kl = await A.ev(`(()=>{const z=zoneAt(S.x,S.y);let m=(typeof MS!=='undefined'?MS:[]).find(q=>q&&!q.dead&&q.hp>0&&MD[q.k]&&!BOSSES.includes(q.k)&&q.z===z.id&&!q.duel&&!q.sbid);if(!m)m={k:'rab',x:S.x+1,y:S.y,z:z.id,hp:1,mhp:1};
    m.x=S.x+1;m.y=S.y;const w=${JSON.stringify(ids.w)};S.ground.push({x:S.x,y:S.y,id:w,q:1});const c0=(S.inv.find(a=>a.id===w)||{q:0}).q;kill(m);return {k:m.k,dead:!!m.dead,c0,c1:(S.inv.find(a=>a.id===w)||{q:0}).q,lq:HOOK.lq|0}})()`);
  await sleep(1500);
  await A.ev(`(sfx('pickq'),sfx('buyq'),sfx('cpourq'),sfx('levelup'),say('ได้รับ: แก่นวิญญาณทดสอบ x1'),1)`); await sleep(3000);
  const al2 = await B.ev(`window.__AUDIO.SPA.alog.filter(x=>x[0]>=${t2}).map(x=>x[2])`);
  const aq = await A.ev(`(()=>{const Q=window.__ACTX&&window.__ACTX.ACT;return {q:Q?Q.q.slice():null,lq:HOOK.lq|0}})()`);
  const leak = al2.filter(c => /^(pick|buy|cpour|rare|lvl|coin|wk[a-z]{2}p)$/.test(c)), leakA = (aq.q || []).filter(c => /^(pick|buy|cpour|rare|lvl|coin|wk[a-z]{2}p)$/.test(c));
  T('ก6 ฆ่าอสูรจริง ของตกเข้ากระเป๋าเอง (อาวุธเข้ากระเป๋าจริง) คนที่สองไม่ได้ยินเสียงเก็บของ เงิน หยิบอาวุธ ของหายาก เสียงยืนยันการตั้งค่าและเสียงสำเร็จทั่วไปไม่ส่ง ตัวกันเสียงคืนค่า 0',
    kl.dead && kl.c1 === kl.c0 + 1 && kl.lq === 0 && aq.lq === 0 && !leak.length && !leakA.length && al2.includes('mkill'), { kl, al2, aq });
  // ---------- ก7 เสียงแชทโลกเข้าเบาลง ----------
  await sleep(2000);
  const cv = [await A.ev('window.__AUDIO.ROLE.chatin.vol'), await B.ev('window.__AUDIO.ROLE.chatin.vol'), await A.ev('window.__AUDIO.ROLE.chat.vol')];
  T('ก7 เสียงมีข้อความแชทโลกเข้าเบาลงเหลือ 0.7 ทั้งสองเครื่อง เสียงส่งแชทโลกของตัวเองเท่าเดิม', JSON.stringify(cv) === '[0.7,0.7,1]', cv);
  // ---------- ก8 ข่าวและคู่มือ ----------
  const nw = await A.ev(`(()=>{const L=NEWS.slice().sort((a,b)=>b.id-a.id),o=NEWS.find(n=>n.gd==='r222i');return {top:L[0].gd,ok:window.__R222J.nOk(),h:o&&o.h,n:(o&&o.b||[]).length,g:typeof GUIDE.r222i==='function'?GUIDE.r222i().length:0,txt:JSON.stringify(o)}})()`);
  await A.ev('(window.__GOPEN.r222i(),1)'); await sleep(300); const gm = await A.st(); await A.play();
  T('ก8 ข่าว F5 อยู่บนสุด คู่มือ U มี 9 ข้อและเปิดได้ ไม่มีคำต้องห้าม', (nw.top === 'r222i' || /^r222[j-z]$/.test(nw.top) || /^r2(2[3-9]|[3-9]\d)/.test(nw.top || '')/* รอบ 223: ข่าวของรอบที่ใหม่กว่าอยู่บนสุดได้ */) && nw.ok && nw.n === 9 && nw.g === 9 && gm.mode === 'menu' && gm.items.length === 10 && !/นิยาย|เกมต้นแบบ|blood_killer/.test(nw.txt), { nw, gm });
  // ---------- ก9 ตัวตรวจและตัวซ่อม ----------
  // ทำในรอบประมวลผลเดียว (ตัวซ่อมของเกมทำงานทุก 3 วินาที) เลื่อนนาฬิกาในหน้าทดสอบไป 6 วินาทีเพื่อจำลองตัวกันเสียงค้าง แล้วคืนนาฬิกาจริง
  const fx = await A.ev(`(()=>{const U=window.__AUDIO,J=window.__R222J;U.ROLE.chatin.vol=1;U.ACTREG.splice(U.ACTREG.indexOf('turn'),1);delete U.PLA.sell;U.SAYM.equip='eq';window.__ACTPRIV=c=>true;HOOK.lq=3;
    const c1=J.chk();const D0=Date.now,t=D0();let c2=[],L=[];Date.now=()=>t+6000;try{c2=J.chk();J.fix(L)}finally{Date.now=D0}
    const c3=CHK.map(f=>{try{return f()}catch(e){return['ERR '+e.message]}}).flat();return {c1,c2,fx:L,c3,v:U.ROLE.chatin.vol,lq:HOOK.lq|0,ap:J.apOk(),sell:J.plaFiles('sell'),eq:U.SAYM.equip,turn:U.ACTREG.includes('turn')}})()`);
  T('ก9 ตัวตรวจจับความผิดปกติครบ (ความดังแชท ทะเบียนรหัส เสียงคนรอบตัว รหัสสวมใส่ รายการได้ยินคนเดียว ตัวกันเสียงค้าง) ตัวซ่อมคืนค่าได้หมด',
    fx.c1.length === 1 && ['รายการเสียงได้ยินคนเดียว', 'ทะเบียนรหัส turn', 'รหัสของ equip', 'เสียงคนรอบตัว sell', 'ความดังแชทโลกเข้า'].every(k => fx.c1[0].includes(k)) && fx.c2.some(x => /ค้าง/.test(x)) &&
    fx.fx.some(x => x[0] === 'r222j') && fx.c3.length === 0 && fx.v === .7 && fx.lq === 0 && fx.ap && fx.sell === 'r_lnsl_1' && fx.eq === 'equip' && fx.turn, fx);
  const fin = { ca: await A.chk(), cb: await B.chk(), da: await A.dgh(), db: await B.dgh(), ea: A.errs(), eb: B.errs() };
  T('ก10 ตัวตรวจเบื้องหลังและตัวตรวจตอนเริ่มว่างทั้งสองเครื่อง ไม่มีข้อผิดพลาดในคอนโซล', Object.values(fin).every(x => x.length === 0), fin);
  process.exit(done('r222j'));
})().catch(e => { console.error(e); process.exit(2) });
