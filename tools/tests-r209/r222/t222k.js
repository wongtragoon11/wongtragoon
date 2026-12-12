// รอบ 222 ส่วนที่ 10: เสียงของศิษย์ ผู้อาวุโส และสัตว์อสูร ไม่ดังออกจากตัวเจ้าของ / เข้าเขตสำนักได้ยินคนเดียว / เสียงประกาศใหม่ (ทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม)
// ใช้: IPO_DIR=โฟลเดอร์ที่มีไฟล์เกมและ sfx*.bin node r222/t222k.js ไฟล์ใหม่
// ผู้เล่นสองคนยืนห่างกัน 2 ก้าว คนแรกยืนเฉยๆ ให้ศิษย์และสัตว์อสูรฆ่าอสูร ตี บาดเจ็บ ตาย คนที่สองต้องไม่ได้รับรหัสใดเลย ส่วนการกระทำของเจ้าของเอง (ฆ่าอสูรเอง เรียกสัตว์อสูร) ยังได้รับ
const { wrap, mk, sleep, T, done } = require('../r201/lib');
const FILE = process.argv[2];
const TRAP = `(()=>{if(window.__T222K)return 1;const L=window.__T222K=[];const S0=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){try{const K=window.__AUDIO&&window.__AUDIO.KN;let n='';if(K&&K.buf)for(const k in K.buf){if(K.buf[k]===this.buffer){n=k;break}}L.push({n,t:Date.now()})}catch(e){}return S0.apply(this,a)};return 1})()`;
const PLAYED = t0 => `window.__T222K.filter(x=>x.t>=${t0}).map(x=>x.n)`;
const ALOG = t0 => `window.__AUDIO.SPA.alog.filter(x=>x[0]>=${t0}).map(x=>x[2])`;
const QA = `(()=>{const Q=window.__ACTX&&window.__ACTX.ACT;return Q?Q.q.slice():null})()`;
(async () => {
  const H = await mk(FILE, {});
  const A = wrap(await H.client('t222k', 't222k@x.th', {})); await sleep(3500);
  const B = wrap(await H.client('t222kb', 't222kb@x.th', {})); await sleep(4000);
  await A.ev(TRAP); await B.ev(TRAP); await A.play(); await B.play();
  const pA = await A.ev('({x:S.x,y:S.y})'); await B.tp(pA.x + 2, pA.y); await sleep(3000); await A.play(); await B.play(); await A.focus();
  const src = require('fs').readFileSync(FILE, 'utf8');
  const g = src.slice(src.indexOf('<script type="text/plain" id="game">')); const game = g.slice(0, g.indexOf('</script>'));
  // ---------- ก1 ตาราง ไฟล์เสียง และรายการได้ยินคนเดียว ----------
  const st = await A.ev(`(()=>{const U=window.__AUDIO,K=U.KN,J=window.__R222J,X=window.__R222K;
    return {kb:X.bad(),jb:J.bad(),jap:J.apOk(),xap:X.apOk(),pub:J.PUB.includes('sect'),priv:J.PRIV.includes('sect'),sect:window.__ACTPRIV('sect'),swpt:window.__ACTPRIV('swpt'),pick:window.__ACTPRIV('pick'),psum:window.__ACTPRIV('psum'),
      files:['r_lnnm_1','r_lnev_1'].map(f=>[!!K.url[f],!!K.bytes[f],+K.dur[f],String(U.KNBY[f]||'')]),use:['r_lnnm_1','r_lnev_1'].map(f=>(window.__KNUSE||[]).some(a=>a&&a[0]===f)),fn:[typeof ukill,typeof uqRun,typeof annSnd]}})()`);
  T('ก1 เข้าเขตสำนักและแต้มสงครามสำนักเข้ากระเป๋าได้ยินคนเดียว (รายการของบล็อกส่วนที่ 9 แก้ตามแล้ว) ไฟล์เสียงประกาศ 2 ไฟล์ฝังในชุดเสียงหลัก มีที่มา มีป้ายหน้าที่ ตัวฆ่าอสูรของศิษย์และตัวเล่นเสียงประกาศพร้อม',
    st.kb.length === 0 && st.jb.length === 0 && st.jap && st.xap && !st.pub && st.priv && st.sect && st.swpt && !st.pick && !st.psum &&
    st.files.every(f => f[0] && f[1] && f[2] > 1 && /รอบ 222$/.test(f[3])) && st.use.every(Boolean) && st.fn.join() === 'function,function,function', st);
  // ---------- ก2 ต้นฉบับแก้ครบ ----------
  const sc = {
    foPv: !game.includes('HOOK.mpAct(el)') && game.includes("const el=foEl(pick,k);fAct(o,el);/* รอบ 222 ส่วนที่ 10"),
    folDie: !game.includes("fAct(o,'die');try{HOOK.mpAct") && game.includes("fAct(o,'die');/* รอบ 222 ส่วนที่ 10") && game.includes("try{uqRun(()=>sfx('die'))}catch(e){}"),
    pfx: game.includes("if(!q&&t!=='atk'&&t!=='hurt'&&t!=='die')act({atk:'pa'"),
    uk: game.includes('function uqRun(f){HOOK.uq=(HOOK.uq|0)+1;try{return f()}finally{') && game.includes('function ukill(m){return uqRun(()=>kill(m))}') && (game.match(/ukill\(/g) || []).length === 6 && game.includes('if(tg.hp<=0)ukill(tg);dead.forEach(q=>ukill(q));') && game.includes('PT.n.kill++;ukill(tg)') && game.includes('try{ukill(m)}catch(e){RM9.err++}'),
    gate: game.includes('if((HOOK.uq|0)>0)return;') && game.includes('if((HOOK.lq|0)>0||(HOOK.uq|0)>0)return;') && game.includes('if(SAYM[r]&&!uq9)mpAct(SAYM[r])'),
    ann: (game.match(/annSnd\('r_lnnm_1',\.7\)/g) || []).length === 2 && game.includes("if(op)annSnd('r_lnev_1',.7);else snd18('gong',.7)") && game.includes("' กด F7 ร้านหยกเซียน',op)}return}"),
    own: game.includes("const c='pa'+m.k,AU0=window.__AUDIO") && game.includes("HOOK.mpAct('mkill')}catch(e){}autoLoot(m)")
  };
  T('ก2 ต้นฉบับแก้ครบ: วิชาศิษย์ ศิษย์ตาย สัตว์อสูรตีเจ็บตาย ไม่ส่ง ฆ่าผ่าน ukill 5 จุด ตัวกันส่งรหัส 3 จุด เสียงประกาศ 3 จุด อสูรตีเจ้าและเจ้าฆ่าอสูรเองยังส่งเหมือนเดิม', Object.values(sc).every(Boolean), sc);
  // ---------- ก3 ศิษย์หรือสัตว์อสูรฆ่าอสูร คนที่สองไม่ได้ยิน / เจ้าฆ่าเองยังได้ยิน ----------
  // อสูรทดสอบแบบเดียวกับ t222j ก6: ใช้อสูรจริงในเขตถ้ามี ถ้าไม่มีสร้างอสูรกระต่ายชั่วคราว (ไม่อยู่ในรายการอสูรของเขต) ยืนข้างเจ้า
  const MON = `(()=>{const z=zoneAt(S.x,S.y);let m=(typeof MS!=='undefined'?MS:[]).find(q=>q&&!q.dead&&q.hp>0&&MD[q.k]&&!BOSSES.includes(q.k)&&q.z===z.id&&!q.duel&&!q.sbid&&!q.__t222k);if(!m)m={k:'rab',x:S.x+1,y:S.y,z:z.id,hp:1,mhp:1};m.__t222k=1;m.x=S.x+1;m.y=S.y;m.ag=0;window.__M222K=m;return m.k})()`;
  const KILLM = fn => `(()=>{const m=window.__M222K;if(!m||m.dead)return null;m.__t222k=2;${fn}(m);return {dead:!!m.dead,uq:HOOK.uq|0}})()`;
  await A.play(); const t1 = Math.min(await A.mark(), await B.mark());
  const m1 = await A.ev(MON); const k1 = await A.ev(KILLM('ukill')); await sleep(2500);
  const r1 = { a: await A.ev(`(${QA}||[]).filter(c=>c==='mkill')`), b: await B.ev(ALOG(t1)) };
  await sleep(600); const t2 = Math.min(await A.mark(), await B.mark());
  const m2 = await A.ev(MON); const k2 = await A.ev(KILLM('kill')); let r2 = [];
  for (let i = 0; i < 8 && !r2.includes('mkill'); i++) { await sleep(500); r2 = await B.ev(ALOG(t2)) }
  T('ก3 อสูรที่ศิษย์หรือสัตว์อสูรฆ่า (ukill) คนที่สองไม่ได้รับเสียงร่างอสูรล้ม ตัวกันคืนค่า 0 อสูรที่เจ้าฆ่าเองยังได้รับ',
    m1 && m2 && k1 && k1.dead && k1.uq === 0 && !r1.a.length && !r1.b.includes('mkill') && k2 && k2.dead && r2.includes('mkill'), { m1, m2, k1, k2, r1, r2 });
  // ---------- ก4 เสียงที่เกิดตามมาตอนศิษย์ฆ่า (รหัสหน่วงเวลา) ไม่รั่ว ----------
  await sleep(1200); const t3 = Math.min(await A.mark(), await B.mark());
  await A.ev(`(window.__KH222K=m=>{try{if(m&&m.__t222k===3){sfx('pick');say('สังหาร ทดสอบสาม (บอส)')}}catch(e){}},KILLH.push(window.__KH222K),1)`);
  await A.ev(MON); await A.ev(`(()=>{const m=window.__M222K;if(m&&!m.dead){m.__t222k=3;ukill(m)}return 1})()`); await sleep(3000);
  const r3 = { a: await A.ev(QA), b: await B.ev(ALOG(t3)) };
  await sleep(1200); const t4 = Math.min(await A.mark(), await B.mark());
  await A.ev(MON); await A.ev(`(()=>{const m=window.__M222K;if(m&&!m.dead){m.__t222k=3;kill(m)}return 1})()`); let r4 = [];
  for (let i = 0; i < 10 && !r4.includes('bosskill'); i++) { await sleep(500); r4 = await B.ev(ALOG(t4)) }
  await A.ev(`(()=>{const i=KILLH.indexOf(window.__KH222K);if(i>=0)KILLH.splice(i,1);return 1})()`);
  T('ก4 ตอนศิษย์ฆ่า เสียงเก็บของที่หน่วง 0.12 วินาที และข้อความปราบบอสที่หน่วง 1.3 วินาที ไม่ส่งตามมาทีหลัง ตอนเจ้าฆ่าเองยังส่ง',
    !r3.b.some(c => /^(pick|bosskill|mkill)$/.test(c)) && r4.includes('bosskill'), { r3, r4 });
  // ---------- ก5 สัตว์อสูรตี บาดเจ็บ ตาย ไม่ส่ง / เสียงร้องตอนเรียกออกยังส่ง ----------
  await sleep(1200); const t5 = Math.min(await A.mark(), await B.mark());
  await A.ev(`(PETAPI9.fx({k:'wolf'},'atk',S.x,S.y),PETAPI9.fx({k:'wolf'},'hurt',S.x,S.y),PETAPI9.fx({k:'wolf'},'die',S.x,S.y),1)`); await sleep(500);
  const qa5 = await A.ev(QA); await A.ev(`(PETAPI9.fx({k:'wolf'},'call',S.x,S.y),1)`); let r5 = [];
  for (let i = 0; i < 8 && !r5.includes('pcwolf'); i++) { await sleep(500); r5 = await B.ev(ALOG(t5)) }
  T('ก5 สัตว์อสูรตี บาดเจ็บ และตาย ไม่ส่งเป็นการกระทำของเจ้าของ เสียงร้องของสัตว์อสูรตอนเจ้าเรียกออกยังส่ง',
    !(qa5 || []).some(c => /^(pawolf|phwolf|pdwolf)$/.test(c)) && !r5.some(c => /^(pawolf|phwolf|pdwolf)$/.test(c)) && r5.includes('pcwolf'), { qa5, r5 });
  // ---------- ก6 ศิษย์ตายไม่ส่งเสียงตายของเจ้าของ ----------
  const ps = await A.ev(`(()=>{const z=zoneAt(S.x,S.y);S.ps={v:1,x:Math.max(0,S.x-60),y:Math.max(0,S.y-60),z:z.id,lv:1,name:'สำนักทดสอบเค',npcs:[{r:'e',n:'อาวุโสเค',f:1},{r:'d',n:'ศิษย์เคหนึ่ง',f:1},{r:'d',n:'ศิษย์เคสอง',f:0},{r:'d',n:'ศิษย์เคสาม',f:0}],gm:0,t:Date.now()};return 1})()`);
  let fo = []; for (let i = 0; i < 12 && fo.length < 2; i++) { await sleep(500); fo = await A.ev(`window.__FOCMD.FO().map(o=>o.fn)`) }
  await sleep(1200); const t6 = Math.min(await A.mark(), await B.mark());
  const fh = await A.ev(`(()=>{const d0=window.__FPV.die;const r=window.__FOLHIT(null,'ศิษย์เคหนึ่ง',1e12,'ทดสอบ','','p');return {r,die:window.__FPV.die-d0}})()`); await sleep(2500);
  const r6 = { a: await A.ev(QA), b: await B.ev(ALOG(t6)) };
  const cl6 = await A.ev(`(()=>{S.ps=null;let t='';try{t=typeof mkPS+','+typeof foSync;if(typeof mkPS==='function')mkPS();if(typeof foSync==='function')foSync()}catch(e){t='err '+e.message}return t})()`); await sleep(1500);/* ยุบสำนักแบบเดียวกับเกม (S.ps=null แล้ว mkPS ล้างสิ่งปลูกสร้าง) */
  T('ก6 ศิษย์ตายจริง (เลือดหมด รอฟื้น) เจ้าของยืนเฉยๆ คนที่สองไม่ได้รับเสียงตาย ทั้งจากตัวศิษย์และเสียงเตือนศิษย์ตาย', fo.length >= 2 && fh.die === 1 && !r6.b.some(c => /^(f?die)$/.test(c)) && !(r6.a || []).some(c => /^(f?die)$/.test(c)), { ps, fo, fh, r6, cl6 });
  // ---------- ก7 เข้าเขตสำนักได้ยินคนเดียว ----------
  await A.ev(`(window.__AUDIO.knWant(['r_lnse_1'],1),1)`); await sleep(2500); const t7 = Math.min(await A.mark(), await B.mark());
  await A.ev(`(say('เข้าสู่ สำนักทดสอบเจ็ด'),1)`); await sleep(2500);
  const r7 = { a: await A.ev(QA), b: await B.ev(ALOG(t7)), p: await A.ev(PLAYED(t7)) };
  T('ก7 เข้าเขตสำนัก เจ้าได้ยินเสียงเข้าเขตสำนัก คนที่สองไม่ได้รับ', !r7.b.includes('sect') && !(r7.a || []).includes('sect') && r7.p.includes('r_lnse_1'), r7);
  // ---------- ก8 เสียงประกาศจากผู้พัฒนาและผู้ดูแลเกม ----------
  await A.play(); const t8 = await A.mark();
  await A.ev(`(window.__AN71.put('t222ka',{msg:'ทดสอบประกาศเค',t:HOOK.srvNow?HOOK.srvNow():Date.now()}),1)`); let p8 = [];
  for (let i = 0; i < 10 && !p8.includes('r_lnnm_1'); i++) { await sleep(400); p8 = await A.ev(PLAYED(t8)) }
  await sleep(1500); const t8b = await A.mark();
  await A.ev(`(window.__AN71.put('t222kb',{msg:'ทดสอบทีมงานเค',t:HOOK.srvNow?HOOK.srvNow():Date.now(),adm:1,f:'ผู้ดูแลเกม ทดสอบ'}),1)`); let p8b = [];
  for (let i = 0; i < 10 && !p8b.includes('r_lnnm_1'); i++) { await sleep(400); p8b = await A.ev(PLAYED(t8b)) }
  const s8 = await A.says(t8); const gongF = await A.ev(`(()=>{const U=window.__AUDIO;try{return [].concat(U.knExp('gong'))}catch(e){return ['r_gong_1']}})()`);
  T('ก8 ประกาศจากผู้พัฒนาและประกาศจากผู้ดูแลเกม เล่นเสียงประกาศใหม่ ไม่มีเสียงฆ้อง ข้อความครบ',
    p8.includes('r_lnnm_1') && p8b.includes('r_lnnm_1') && !p8.concat(p8b).some(n => gongF.includes(n)) && s8.some(x => /^ประกาศจากผู้พัฒนา: ทดสอบประกาศเค/.test(x)) && s8.some(x => /^ประกาศจากผู้ดูแลเกม ทดสอบ: ทดสอบทีมงานเค/.test(x)), { p8, p8b, gongF, s8 });
  // ---------- ก9 กิจกรรมเติมหยกเซียนเปิด ----------
  await A.play(); const t9 = await A.mark();
  await A.ev(`(()=>{const n=HOOK.srvNow?HOOK.srvNow():Date.now();window.__PRM126.evn.v={id:'t222k',s:n-1000,e:n+3600000,m:2,iv:60};return 1})()`); let s9 = [], p9 = [];
  for (let i = 0; i < 16 && !p9.includes('r_lnev_1'); i++) { await sleep(500); s9 = await A.says(t9); p9 = await A.ev(PLAYED(t9)) }
  await sleep(1500); const t9b = await A.mark();
  await A.ev(`(window.__PRM126.evn.v=null,1)`); let s9b = [], p9b = [];
  for (let i = 0; i < 16 && !s9b.some(x => /ปิดแล้ว/.test(x)); i++) { await sleep(500); s9b = await A.says(t9b) }
  await sleep(1500); p9b = await A.ev(PLAYED(t9b));
  T('ก9 กิจกรรมเติมหยกเซียนเริ่ม เล่นเสียงเปิดกิจกรรม ไม่มีฆ้อง ตอนปิดยังเป็นฆ้องเหมือนเดิม',
    s9.some(x => /กิจกรรมเติมหยกเซียน 2 เท่า เริ่มแล้ว/.test(x)) && p9.includes('r_lnev_1') && !p9.some(n => gongF.includes(n)) && s9b.some(x => /กิจกรรมเติมหยกเซียนปิดแล้ว/.test(x)) && p9b.some(n => gongF.includes(n)) && !p9b.includes('r_lnev_1'), { s9, p9, s9b, p9b });
  // ---------- ก10 ข่าว คู่มือ ตัวตรวจ ตัวซ่อม ----------
  const nw = await A.ev(`(()=>{const L=NEWS.slice().sort((a,b)=>b.id-a.id),o=NEWS.find(n=>n.gd==='r222j');return {top:L[0].gd,n:(o&&o.b||[]).length,g:typeof GUIDE.r222j==='function'?GUIDE.r222j().length:0,txt:JSON.stringify(o)+JSON.stringify(GUIDE.r222j())}})()`);
  await A.ev('(window.__GOPEN.r222j(),1)'); await sleep(300); const gm = await A.st(); await A.play();
  const fx = await A.ev(`(()=>{const X=window.__R222K;HOOK.uq=3;const KU=window.__KNUSE;const i=KU.findIndex(a=>a&&a[0]==='r_lnev_1');if(i>=0)KU.splice(i,1);
    const c1=X.chk();const D0=Date.now,t=D0();let c2=[],L=[];Date.now=()=>t+6000;try{c2=X.chk();X.fix(L)}finally{Date.now=D0}
    const c3=CHK.map(f=>{try{return f()}catch(e){return['ERR '+e.message]}}).flat();return {c1,c2,fx:L,c3,uq:HOOK.uq|0,use:KU.some(a=>a&&a[0]==='r_lnev_1')}})()`);
  // ข้อความตัวตรวจเบื้องหลังเรื่องสำนักส่วนตัวและผู้ติดตามในคอนโซลของเครื่องแรก มาจากสำนักจำลองของ ก6 (ตั้งในเขตเมือง ไม่มีอาคาร ยุบทันที ตัวตรวจของเกมจับได้ถูกต้อง) ยุบแล้วตัวตรวจว่าง จึงกรองเฉพาะสองหมวดนี้
  const fin = { ca: await A.chk(), cb: await B.chk(), da: await A.dgh(), db: await B.dgh(), ea: A.errs(/^console: BG (สำนักส่วนตัว|ผู้ติดตาม): /), eb: B.errs() };
  T('ก10 ข่าว F5 อยู่บนสุด 9 ข้อ คู่มือ U 9 ข้อเปิดได้ ไม่มีคำต้องห้าม ตัวตรวจจับตัวกันค้างและป้ายหาย ตัวซ่อมคืนได้ ตัวตรวจทุกตัวว่างทั้งสองเครื่อง ไม่มีข้อผิดพลาดในคอนโซล',
    (nw.top === 'r222j' || /^r2(2[3-9]|[3-9]\d)/.test(nw.top || '')/* รอบ 223: ข่าวของรอบที่ใหม่กว่าอยู่บนสุดได้ */) && nw.n === 9 && nw.g === 9 && gm.mode === 'menu' && gm.items.length === 10 && !/นิยาย|Life In Nature|blood_killer/.test(nw.txt) &&
    fx.c1.some(x => /ป้ายหน้าที่เสียงประกาศ/.test(x)) && fx.c2.some(x => /ค้าง/.test(x)) && fx.fx.some(x => x[0] === 'r222k') && fx.c3.length === 0 && fx.uq === 0 && fx.use &&
    Object.values(fin).every(x => x.length === 0), { nw: [nw.top, nw.n, nw.g], gm: [gm.mode, gm.items && gm.items.length], fx, fin });
  process.exit(done('r222k'));
})().catch(e => { console.error(e); process.exit(2) });
