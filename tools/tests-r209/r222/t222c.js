// รอบ 222 ส่วนที่ 1: เสียงแชทและเสียงผู้เล่นเข้าออกที่ผู้บงการเลือกเอง (ทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม)
// ใช้: IPO_DIR=โฟลเดอร์ที่มีไฟล์เกมและ sfx*.bin node r222/t222c.js ไฟล์ใหม่ ไฟล์รอบ221
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const fs = require('fs');
const FILE = process.argv[2], BASE = process.argv[3];
const tagj = (s, t) => { const g = '<script type="application/json" id="' + t + '">', i = s.indexOf(g) + g.length; return JSON.parse(s.slice(i, s.indexOf('</script>', i))) };
const EXP = { plon: 'r_lnon_1', ploff: 'r_lnoff_1', chat: 'r_lnsw_1', chatin: 'r_lnrw_1', chatm: 'r_lncm_1', chatinm: 'r_lnrm_1', chatp: 'r_chs_p_1', chatinp: 'r_lnrp_1', chatt: 'r_lnst_1' };
// รอบ 222 ส่วนที่ 8: ส่งแชทแผนที่และส่งข้อความส่วนตัวเปลี่ยนตามหน้าฟังเลือกชุดที่ 8 (ชื่อไฟล์เดิมผิดประเภท) ไฟล์ 9 ไฟล์ของส่วนที่ 1 ยังฝังอยู่ครบ ข้อมูลในไฟล์ตรวจด้วยชุดเดิม EXP0
const EXP0 = { plon: 'r_lnon_1', ploff: 'r_lnoff_1', chat: 'r_lnsw_1', chatin: 'r_lnrw_1', chatm: 'r_lnsm_1', chatinm: 'r_lnrm_1', chatp: 'r_lnsp_1', chatinp: 'r_lnrp_1', chatt: 'r_lnst_1' };
(async () => {
  const S0 = fs.readFileSync(BASE, 'utf8'), S1 = fs.readFileSync(FILE, 'utf8');
  const P0 = tagj(S0, 'sfxpack'), P1 = tagj(S1, 'sfxpack'), M0 = tagj(S0, 'sfx189'), M1 = tagj(S1, 'sfx189'), N = Object.values(EXP0);
  // ---------- ก ข้อมูลในไฟล์ ----------
  const had = N.every(n => P0[n]);  // ไฟล์ฐานเป็นรุ่นที่มีเสียงแชทรอบ 222 แล้ว (รันซ้ำในรอบถัดไป) ตรวจว่าคงเดิม
  const okN = n => P1[n] && P1[n].d > 0.1 && P1[n].d < 4.6;
  T('ก1 ชุดเสียงหลักมีเสียงแชทใหม่ 9 ไฟล์ ความยาวพอดี เสียงเดิมไม่เปลี่ยน', N.every(okN) && (had ? N.every(n => JSON.stringify(P1[n]) === JSON.stringify(P0[n])) : (Object.keys(P1).length === Object.keys(P0).length + 9 && N.every(n => !P0[n]))) && Object.keys(P0).filter(n => !/^r_mw(conc|stone|tile|grass|gravel|wall|fence)_\d+$/.test(n)).every(n => JSON.stringify(P1[n]) === JSON.stringify(P0[n])) && Object.keys(P0).filter(n => /^r_mw(conc|stone|tile|grass|gravel|wall|fence)_\d+$/.test(n)).every(n => !P1[n])/* รอบ 226: เสียงเท้า 5 ชุดและเสียงชน 2 ไฟล์ของโลกปัจจุบันออกจากเกมโดยตั้งใจ (ผู้บงการเลือกเสียงใหม่ทุกพื้นที่และทุกสิ่งที่ชน) */);
  const tot = s => +(/const KN_TOTAL=(\d+),/.exec(s) || [])[1];
  T('ก2 จำนวนไฟล์เสียงถูกต้อง และมีที่มาของทุกไฟล์ในตารางที่มา', (had ? tot(S1) >= tot(S0) : tot(S1) === tot(S0) + 9) && N.every(n => S1.includes(JSON.stringify(n) + ':"ชุดเสียงที่ผู้บงการส่งมา') || S1.includes(JSON.stringify(n) + ':"ชุดเสียง ' + ['Li', 'fe In Na', 'ture'].join(''))));/* รอบ 224: ห้ามเอ่ยชื่อเกมอื่นในเว็บ ที่มาของเสียงเปลี่ยนเป็น ชุดเสียงที่ผู้บงการส่งมา (รุ่นเก่ายังมีชื่อเดิม) */
  const same = k => JSON.stringify(M1[k]) === JSON.stringify(M0[k]);
  const chatKnb = Object.keys(EXP).filter(r => /^chat/.test(r) && r !== 'chatt').every(r => JSON.stringify(M1.knb[r]) === JSON.stringify([EXP[r]]));
  T('ก3 การผูก 6 หน้าที่ของแชทถูกต้อง ข้อมูลเสียงชุดอื่นของรอบนี้ไม่เปลี่ยน', chatKnb && !!M1.c222 && (had ? JSON.stringify(M1.c222) === JSON.stringify(M0.c222) : (['packs', 'e', 'mv', 'al', 'vok', 'by', 'beds', 'cur'].every(same) && Object.keys(M0.knb).every(r => (EXP[r] && /^chat/.test(r)) ? true : JSON.stringify(M1.knb[r]) === JSON.stringify(M0.knb[r])))));
  const cnt = (s, x) => s.split(x).length - 1;
  T('ก4 หน้าที่ใหม่ ส่งข้อความติดต่อทีมงาน อยู่ครบทุกตาราง และตัวส่งข้อความถึงทีมงานใช้หน้าที่ใหม่', cnt(S1, "AU.play('chatt',1)}catch(e){}try{histPush('[ถึงทีมงาน] '") === 1 && cnt(S1, "chatt:{bus:'ui'") === 1 && cnt(S1, "chatt:['r_lnst_1']") === 1 && cnt(S1, "chatt:'nchs'") === 1 && cnt(S1, "'chatp','chatt','chatin'") === 1 && cnt(S1, "AU.play('plon',.5)") === 1 && cnt(S1, "AU.play('ploff',.6)") === 2 && cnt(S1, "AU.play('online',.5)") === 0 && cnt(S1, "chatt:'ส่งข้อความติดต่อทีมงาน'") === 1);
  // ---------- ข เปิดเกมจริง ----------
  const H = await mk(FILE, {}); const A = wrap(await H.client('t222c', 't222c@x.th', {})); await sleep(3500);
  await A.ev(`(()=>{const U=window.__AUDIO,P=U.play;window.__T222P=[];U.play=function(r){try{window.__T222P.push([Date.now(),r])}catch(e){}return P.apply(this,arguments)};return 1})()`);
  const b = await A.ev(`(()=>{const U=window.__AUDIO,E=${JSON.stringify(EXP)},o={};Object.keys(E).forEach(r=>{const R=U.ROLE[r];o[r]=R&&R.kn?R.kn.map(e=>e.kn).join(','):'-'});const use={};Object.keys(U.ROLE).forEach(r=>{(U.ROLE[r].kn||[]).forEach(e=>{if(Object.values(E).includes(e.kn))(use[e.kn]=use[e.kn]||[]).push(r)})});return {o,use,bad:window.__R222C.badR()}})()`);
  T('ข1 ทุกหน้าที่ผูกกับเสียงที่ผู้บงการเลือก', Object.keys(EXP).every(r => b.o[r] === EXP[r]) && b.bad.length === 0, b.o);
  T('ข2 เสียงใหม่แต่ละไฟล์มีเจ้าของหน้าที่เดียว ไม่ซ้ำกับหน้าที่อื่น', Object.keys(EXP).every(r => JSON.stringify(b.use[EXP[r]]) === JSON.stringify([r])), b.use);
  await sleep(400);
  const pl = {};
  for (const r of Object.keys(EXP)) {
    pl[r] = await A.ev(`(()=>{const U=window.__AUDIO,K=U.KN,f='${EXP[r]}',x=U.play('${r}',1);if(!x||!x.a)return 'ไม่เล่น';const a=x.a,ok=(a.src&&a.src===(K.src.real.get(K.url[f])||K.url[f]))||(a.buffer&&a.buffer===K.buf[f]);try{a.pause&&a.pause()}catch(e){}try{a.stop&&a.stop()}catch(e){}return ok?1:'ไฟล์อื่น'})()`);
    await sleep(250);
  }
  T('ข3 เล่นจริงทั้ง 9 หน้าที่ ได้ยินเสียงที่เลือก', Object.values(pl).every(v => v === 1), pl);
  // ส่งข้อความติดต่อทีมงานจริงผ่านช่องพิมพ์
  await A.play(); const t0 = await A.mark();
  await A.ev(`(()=>{window.__ADMCONTACT();return 1})()`); await sleep(500);
  await A.type('ทดสอบเสียงติดต่อทีมงาน รอบ 222'); await sleep(1500);
  const ct = await A.ev(`(()=>{const P=(window.__T222P||[]).filter(x=>x[0]>=${t0}).map(x=>x[1]);return {P,hub:1}})()`);
  const said = (await A.says(t0)).join(' | ');
  T('ข4 ส่งข้อความถึงทีมงานจริง ได้ยินเสียงส่งข้อความติดต่อทีมงาน ไม่ใช่เสียงส่งข้อความส่วนตัว', ct.P.includes('chatt') && !ct.P.includes('chatp') && /ทีมงาน/.test(said), [ct.P, said.slice(0, 200)]);
  // ผู้เล่นอีกคนเข้าและออก
  const t1 = await A.mark();
  const B = wrap(await H.client('t222c2', 't222c2@x.th', {}));
  let on = false; for (let i = 0; i < 40 && !on; i++) { await sleep(500); on = await A.ev(`(window.__T222P||[]).some(x=>x[0]>=${t1}&&x[1]==='plon')`) }
  T('ข5 ผู้เล่นอีกคนเข้าเกม เครื่องแรกเล่นเสียงผู้เล่นเข้าเกม (เสียงที่เลือก)', on && b.o.plon === EXP.plon);
  const t2 = await A.mark(); await B.page.close();
  let off = false; for (let i = 0; i < 60 && !off; i++) { await sleep(500); off = await A.ev(`(window.__T222P||[]).some(x=>x[0]>=${t2}&&x[1]==='ploff')`) }
  T('ข6 ผู้เล่นอีกคนออกจากเกม เครื่องแรกเล่นเสียงผู้เล่นออกจากเกม (เสียงที่เลือก)', off && b.o.ploff === EXP.ploff);
  const keep = await A.ev(`(()=>{const R=window.__AUDIO.ROLE,f=r=>(R[r].kn||[]).map(e=>e.kn).join(',');const M=(window.__SFXX189&&window.__SFXX189.man)||{},E=(M.e222&&M.e222.roles)||{},G=(M.g222&&M.g222.roles)||{};return {online:f('online'),offline:f('offline'),logout:f('logout'),later:{online:G.online||'',offline:G.offline||'',logout:E.logout||''}}})()`);
  /* รอบ 222 ส่วนที่ 4 และ 6: ผู้บงการเลือกเสียงใหม่ให้สามหน้าที่นี้ภายหลัง ส่วนที่ 1 (แชท) ต้องไม่แตะ จึงรับเสียงเดิมหรือเสียงของส่วนหลังเท่านั้น */
  const ok7 = (r, o) => keep[r] === o || (!!keep.later[r] && keep[r] === keep.later[r]);
  T('ข7 เสียงอินเทอร์เน็ตกลับมา อินเทอร์เน็ตหลุด และออกจากเกม F10 ของเราเอง ไม่ถูกส่วนแชทเปลี่ยน (เป็นเสียงเดิม หรือเสียงที่ผู้บงการเลือกในส่วนหลัง)', ok7('online', 'r_bellnote_1') && ok7('offline', 'r_tp_out_1') && ok7('logout', 'r_logout_1'), keep);
  // ---------- ค ข่าว คู่มือ ตัวตรวจ ----------
  await sleep(4000);
  const nw = await A.ev(`(()=>{const o=NEWS.find(n=>n&&n.gd==='r222');const top=[...NEWS].sort((a,b)=>b.id-a.id)[0];return {has:!!o,top:top&&top.gd,ok:window.__R222C.nOk(),t:o&&[o.h].concat(o.b)}})()`);
  T('ค1 ข่าว F5 รอบ 222 อยู่บนสุด (ข่าวส่วนถัดไปของรอบ 222 อยู่เหนือได้)', nw.has && (nw.top === 'r222' || /^r222[a-z]$/.test(nw.top || '') || /^r2(2[3-9]|[3-9]\d)/.test(nw.top || '')/* รอบ 223: ข่าวของรอบที่ใหม่กว่าอยู่บนสุดได้ */) && nw.ok, nw);
  const BAD = /undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร|เกมต้นแบบ|blood_killer/;
  T('ค2 ข้อความข่าวไม่มีคำต้องห้ามและไม่เอ่ยชื่อที่มาของเสียง', !BAD.test(JSON.stringify(nw.t)), nw.t);
  const gd = await A.ev(`(()=>{const G=window.__GDX||[];const e=G.find(x=>x&&x[0]==='เสียงแชทและเสียงผู้เล่นเข้าออก รอบ 222');window.__GOPEN.r222();const m={mode,t:mn&&mn.t,n:mn&&mn.items&&mn.items.length};mode='play';mn=null;return {e:!!e,m}})()`);
  T('ค3 คู่มือละเอียดรอบ 222 อยู่ในคู่มือ U และเปิดได้', gd.e && gd.m.mode === 'menu' && /รอบ 222/.test(gd.m.t || '') && gd.m.n === 5, gd);
  const fx = await A.ev(`(()=>{const U=window.__AUDIO,R=U.ROLE.ploff,K=U.KN;R.kn=[{u:K.url['r_lnon_1'],d:K.dur['r_lnon_1'],kn:'r_lnon_1',kg:1}];const c=window.__R222C.chk();const fx=[];(window.__R5FXH||[]).forEach(h=>{try{h(fx)}catch(e){}});return {c,fx:fx.filter(x=>/^r222/.test(x[0])),now:R.kn.map(e=>e.kn).join(','),c2:window.__R222C.chk()}})()`);
  T('ค4 ฉีดความผิดพลาด: เสียงผู้เล่นออกผูกผิด ตัวตรวจฟ้อง ตัวซ่อมผูกคืน ตัวตรวจเงียบ', fx.c.some(x => /ผูกผิด/.test(x)) && fx.fx.length === 1 && fx.now === EXP.ploff && fx.c2.length === 0, fx);
  await sleep(4500);
  T('ค5 จบชุด CHK ว่าง ตัวตรวจตอนเริ่มว่าง ไม่มีข้อผิดพลาดในคอนโซล', (await A.chk()).length === 0 && (await A.dgh()).length === 0 && A.errs().length === 0, [await A.chk(), await A.dgh(), A.errs().slice(0, 4)]);
  process.exit(done('r222c') ? 1 : 0);
})().catch(e => { console.error('ERR', e); process.exit(2) });
