// รอบ 297 เสียงการต่อสู้ แบบผู้เล่นจริง คอมพิวเตอร์ 1 (ชาย) โทรศัพท์ 1 (หญิง) เซิร์ฟเวอร์ตัวจริง (B297-01 ถึง B297-10)
// ผู้บงการสั่ง 24 ธ.ค. 2569 23:03 "เวลาอสูรตีผู้เล่นมันเสียงกาก ... ลองไปฟังดูอสูรทุกชนิด ... เวลาผู้เล่นตีมันเหมือนกัน" และ 23:04 "ห้ามมีเสียงกากๆพวกนี้อีก"
// ชุดนี้ฟังผลที่ลำโพงจริง: จดชื่อไฟล์ทุกเสียงที่เกมสั่งเล่น และวัดคลื่นที่ออกลำโพงหลังผ่านตัวกรองของเกมแล้ว (rec297.js)
// ใช้: node --no-warnings tools/tests-r209/r297/t_fight297.js index.html   ราว 6 นาที   เกมรุ่นก่อนแก้ (8984266) ต้องตกหลายข้อ
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const { mk, wrap, mustSee, sleep, T, done } = require('../r201/lib'), RC = require('./rec297');
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const until = async (f, ms, gap) => { const t = Date.now(); for (;;) { const v = await f(); if (v || Date.now() - t > ms) return v; await sleep(gap || 200) } };
// เสียงที่ต้องได้ยินของแต่ละธาตุ (ตาราง MEFX ในเกม) เขียนไว้ที่นี่ด้วย ธาตุไหนหายไปจากตารางของเกมจึงตก
const EL = { thunder: 'shockbolt|imp_air2|thunder', fire: 'imp_fire2|crackle', ice: 'iceshat|imp_water2', earth: 'imp_earth2?', poison: 'imp_water|hiss', wind: 'imp_air|leaves', dark: 'hit_pierce|imp_air', water: 'splash|imp_water2', metal: 'hit_clash|ring', wood: 'hit_wood|leaves' };
const HIT = /^r_hit_(leather|punch|crush|slash|pierce|clash|block|wood|nip|bite|chomp|claw|maul|ram|fang|talon|bone)_3\d\d$/;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r297/t_fight297.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, {}), ca = await H.mkCtx(), cp = await H.mkCtx({ userAgent: UA, viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  await ca.addInitScript(RC.INIT); await cp.addInitScript(RC.INIT);
  const A = wrap(await H.client('นักฟังเสียงคอมสองเก้าเจ็ด', 'f297a@test.x', { ctx: ca })), P = wrap(await H.client('นักฟังเสียงมือถือสองเก้าเจ็ด', 'f297p@test.x', { ctx: cp })), both = [A, P];
  await sleep(5000); for (const C of both) { await C.play(); await C.focus(); await C.press('c', 500) } await sleep(2500); for (const C of both) await C.play();
  await A.ev("(S.sex='m',S.sexLk=1,window.__t297={},1)"); await P.ev("(S.sex='f',S.sexLk=1,window.__t297={},1)");
  const FS = await A.ev("(()=>{const f=window.__AUDIO.FS;return f?{S:Object.keys(f.S).length,X:Object.keys(f.X).length,W:Object.keys(f.W).length}:null})()"); T('ก0 มีตารางชนิดการตีของอสูรและตารางเสียงตามศาสตรา 13 แบบ', FS && FS.S >= 11 && FS.W >= 13, FS);
  const has = !!FS, hp = C => C.ev("(clearInterval(window.__t297.hp),window.__t297.hp=setInterval(()=>{try{if(S.hp<mhp())S.hp=mhp()}catch(e){}},40),1)"); await hp(A); await hp(P);

  /* ก อสูรจริงในโลกเดินเข้ามาตีเอง ครั้งแรกต้องดังและถูกชนิด */
  const live = [['wolf', 'bite'], ['bear', 'maul'], ['nlm31', 'bite'], ['nlm22', 'punch'], ['nlm16', 'bite']], first = [];
  for (const [k, set] of live) {
    const at = await A.ev(`(()=>{const m=MS.filter(q=>q.k==='${k}'&&!q.dead&&!q.prx)[0];return m?[m.x,m.y,m.z]:null})()`); if (!at) { first.push([k, 'ไม่มีอสูรในโลก']); continue }
    await A.tp(at[0] + 6, at[1]); await sleep(1800); const m0 = await A.ev(`(()=>{const m=MS.filter(q=>q.k==='${k}'&&!q.dead&&!q.prx).sort((a,b)=>Math.hypot(a.x-S.x,a.y-S.y)-Math.hypot(b.x-S.x,b.y-S.y))[0];window.__t297.m=m;window.__t297.a0=m.at||0;posAllow();S.x=m.x+1;S.y=m.y;posNote();return [m.x,m.y]})()`), t = await RC.now(A);
    const hit = await until(() => A.ev('(S.hp=1e6,(window.__t297.m.at||0)>window.__t297.a0)'), 15000, 50); await sleep(450); const L = await RC.names(A, t); first.push([k, !!hit, L.filter(n => HIT.test(n) || /_atk_|hum_hurt|imp_|splash|waterbolt/.test(n))]);
    T('ก1 ' + k + ' ในโลกจริงตีครั้งแรก ได้ยินเสียงกระทบทันที ชนิดตรงกับตัวมัน', hit && L.some(n => new RegExp('^r_hit_' + set + '_3\\d\\d$').test(n)), first[first.length - 1]);
  }

  /* ข อสูรทุกชนิดในเกม เรียกตัวตีจริงของเกมทีละชนิด */
  await A.tp(240, 236); await P.tp(243, 236); await sleep(1500);
  await A.ev("(()=>{const U=window.__AUDIO,f=U.FS,L=new Set();const add=s=>U.rs(s).forEach(n=>L.add(n));if(f){Object.values(f.S).forEach(add);Object.values(f.W).forEach(add);Object.values(f.E).forEach(E=>{E.imp.forEach(a=>add(a[0]));add(E.rel);add(E.cast)})}['hum_hurt','bossimp','bossclang','hit_block'].forEach(add);window.__t297.w=[...L];window.__t297.w.forEach(n=>HOOK.eng2.want(n));return L.size})()");
  const rdy = await until(() => A.ev('window.__t297.w.every(n=>window.__AUDIO.KN.buf[n])'), 40000);
  const all = await A.ev('Object.keys(MD).filter(k=>MD[k]&&MD[k].hp>0)'), miss = [], quiet = [], noEl = []; let nEl = 0; await A.ev("(()=>{const q=window.__t297;q.act=HOOK.mpAct;HOOK.mpAct=()=>{};if(window.__SM199){q.eng=window.__SM199.eng;window.__SM199.eng=()=>{}}return 1})()");
  // เสียงที่ไม่ได้ใช้เกิน 8 วินาทีถูกคืนหน่วยความจำได้ ในเกมจริงตัวเตรียมเสียงขอเสียงของอสูรที่อยู่ใกล้ให้ใหม่ทุก 2 วินาที ที่นี่เรียกตัวตีตรงๆ จึงต้องเตรียมแบบเดียวกัน (B297-10)
  const prep = async js => { await A.ev(`(()=>{const U=window.__AUDIO,f=U.FS,L=[];const add=s=>{if(s)U.rs(s).forEach(n=>L.push(n))};if(f){${js}}window.__t297.k=L;L.forEach(n=>HOOK.eng2.want(n));return L.length})()`); return until(() => A.ev('window.__t297.k.every(n=>window.__AUDIO.KN.buf[n])'), 8000, 40) };
  for (const k of all) {
    await prep(`const k='${k}',d=MD[k];add(f.S[f.of(k)]);add(f.w(k));[d.el,d.el2].forEach(e=>{const E=e&&f.E[e];if(E)E.imp.forEach(a=>add(a[0]))})`);
    await until(() => A.ev('!window.__AUDIO.VM||window.__AUDIO.VM.live.size<16'), 6000, 60); // เสียงฟ้าร้องยาวของตัวก่อนหน้าค้างช่องเสียงอยู่ รอให้ว่างก่อน เหมือนเจอทีละตัว
    const t = await RC.now(A), i = await A.ev(`(()=>{const k='${k}',d=MD[k],z=(zoneAt(S.x,S.y)||{}).id,m={k,x:S.x+1,y:S.y,hp:1e9,z,at:0,ag:1,ai:{st:'chase'}},el=d.el2&&Math.floor(Date.now()/4000)%2?d.el2:d.el;S.hp=1e15;monAttack(m,Date.now());S.hp=mhp();const f=window.__AUDIO.FS,rg=(d.rng||1)>1.5;return {el:el||'',rg,set:f?(rg?f.w(k):f.S[f.of(k)]):''}})()`); await sleep(330);
    const L = (await RC.names(A, t)).map(String), h = L.filter(n => HIT.test(n)); if (!h.length) quiet.push(k); else if (!h.some(n => n.startsWith('r_' + i.set + '_'))) miss.push([k, i.set, h]);
    if (i.el) { nEl++; if (!EL[i.el] || !L.some(n => new RegExp('^r_(' + EL[i.el] + ')_').test(n))) noEl.push([k, i.el, L.slice(0, 8)]) }
  }
  await A.ev("(()=>{const q=window.__t297;HOOK.mpAct=q.act;if(q.eng)window.__SM199.eng=q.eng;return 1})()");
  T('ข1 อสูรทั้ง ' + all.length + ' ชนิดตีแล้วมีเสียงกระทบตัวทุกชนิด (เดิมอสูรธาตุ 100 กว่าชนิดไม่มี และธาตุน้ำ ทอง ไม้ 10 ชนิดเงียบ)', rdy && all.length >= 188 && !quiet.length, { rdy, n: all.length, quiet: quiet.length, eg: quiet.slice(0, 12) });
  T('ข2 เสียงที่ได้ยินตรงกับชนิดการตีของตัวมันทุกชนิด', !miss.length, miss.slice(0, 8)); T('ข3 อสูรธาตุทุกชนิดได้ยินเสียงธาตุของครั้งนั้นด้วย ทั้งธาตุหลักและธาตุรอง', nEl > 100 && !noEl.length, { nEl, bad: noEl.length, eg: noEl.slice(0, 8) });
  const kinds = has ? await A.ev("(()=>{const f=window.__AUDIO.FS,o={};Object.keys(MD).forEach(k=>{const s=f.S[f.of(k)];(o[s]=o[s]||[]).push(k)});return Object.fromEntries(Object.entries(o).map(([s,L])=>[s,L.length]))})()") : {}; T('ข4 อสูรตีไม่เหมือนกันหมด มีอย่างน้อย 11 แบบ', Object.keys(kinds).length >= 11, kinds);
  const vo = await A.ev("(()=>{const V=window.__MVOX,U=window.__AUDIO,o=[];Object.keys(MD).forEach(k=>['atk','hurt','die'].forEach(t=>{const L=V[k]&&V[k][t]?U.rs(V[k][t]):[];if(!L.length||L.some(n=>!U.KN.url[n]||!/_3\\d\\d$/.test(n)))o.push(k+' '+t+' '+(V[k]&&V[k][t]))}));return o})()"); T('ข5 เสียงร้องจู่โจม ร้องเจ็บ และร้องตอนตายของอสูรทุกชนิดเป็นชุดใหม่ที่ฟังแล้ว ไฟล์ครบ', !vo.length, vo.slice(0, 10));
  const rep = []; for (let i = 0; i < 12; i++) { const t = await RC.now(A); await A.ev("(posCue('mhit',S.x+1,S.y,{k:'wolf',el:'',rg:false}),1)"); await sleep(260); rep.push((await RC.names(A, t)).find(n => /^r_hit_bite_/.test(n)) || '-') } T('ข6 ตีติดกัน 12 ครั้ง ไม่มีไฟล์ไหนซ้ำติดกัน และสลับกันอย่างน้อย 4 ไฟล์', rep.every((n, i) => n !== '-' && n !== rep[i - 1]) && new Set(rep).size >= 4, rep);

  const el7 = {}; for (const [e, re] of [['earth', '^r_imp_earth_3'], ['fire', '^r_crackle_']]) { const S7 = new Set(); for (let i = 0; i < 9; i++) { const t = await RC.now(A); await A.ev(`(HOOK.monFx('melee',{k:'lion',x:S.x+1,y:S.y},{el:'${e}',buff:false,boss:false}),1)`); await sleep(420); (await RC.names(A, t)).filter(n => new RegExp(re).test(n)).forEach(n => S7.add(n)) } el7[e] = [...S7] }
  T('ข7 เสียงธาตุสลับไฟล์ ไม่ซ้ำไฟล์เดียวตลอด (เดิมเสียงไฟลุกเป็นไฟล์เดียวทุกครั้ง)', el7.earth.length >= 3 && el7.fire.length >= 2, el7);

  /* ค ความดังที่ลำโพงจริง: ดังชัดทั้งลำโพงใหญ่และลำโพงโทรศัพท์ ไม่ดังเกิน */
  const loud = {}; await sleep(1200); for (const k of ['rab', 'wolf', 'bear', 'ape', 'phx', 'pboar', 'nlm22', 'nlm31', 'sr5am', 'bkb3']) { await RC.start(A); await sleep(420); for (let i = 0; i < 2; i++) { await A.ev(`(()=>{const k='${k}',d=MD[k],m={k,x:S.x+1,y:S.y,hp:1e9,z:(zoneAt(S.x,S.y)||{}).id,ai:{}},rg=(d.rng||1)>1.5;if(d.el&&HOOK.monFx)HOOK.monFx(rg?'shot':'melee',m,{el:d.el,buff:false,boss:false});posCue('mhit',m.x,m.y,{k,el:d.el||'',rg});return 1})()`); await sleep(700) } await sleep(450); loud[k] = RC.level(await RC.take(A)) }
  T('ค1 วัดที่ลำโพงจริง 10 ชนิด ทุกชนิดดังระหว่าง -17 ถึง -7 เดซิเบล และลำโพงโทรศัพท์ได้ยินไม่ต่ำกว่า -18 (เดิม -20 ถึง -22 และบางตัวเงียบ)', Object.values(loud).every(v => v[0] >= -17 && v[0] <= -7 && v[1] >= -18), loud);

  /* ง เจ้าตีด้วยปุ่มจริง และเสียงกระทบตามศาสตรา 13 แบบ */
  const wz = await A.ev("(()=>{const m=MS.filter(q=>q.k==='wolf'&&!q.dead&&!q.prx)[0];return m?[m.x,m.y]:null})()"); await A.tp(wz[0] + 5, wz[1]); await sleep(1600); await A.focus();
  const near = () => A.ev("(()=>{const m=MS.filter(q=>q.k==='wolf'&&!q.dead&&!q.prx).sort((a,b)=>Math.hypot(a.x-S.x,a.y-S.y)-Math.hypot(b.x-S.x,b.y-S.y))[0];if(!m)return 0;m.hp=Math.max(m.hp,60);S.hp=1e6;if(Math.hypot(m.x-S.x,m.y-S.y)>1.5){posAllow();S.x=m.x+1;S.y=m.y;posNote()}return 1})()");
  await near(); const tk = await RC.now(A); await A.press('Space', 300); for (let i = 0; i < 22; i++) { await near(); await sleep(260) } await A.press('Space', 400); if (await A.ev('!!(typeof AUTO!=="undefined"&&AUTO&&AUTO.on)')) await A.press('Space', 300);
  const lk = await RC.names(A, tk); T('ง1 กดปุ่ม Space ตีหมาป่าจริง ได้ยินศาสตราแหวกอากาศ เสียงกระทบ และหมาป่าร้องเจ็บ ทุกไฟล์เป็นชุดใหม่ ไม่มีไฟล์เก่าปน', lk.some(n => /^r_sw_(sword|punch|staff)_3\d\d$/.test(n)) && lk.filter(n => /^r_hit_(slash|punch|crush|pierce)_3\d\d$/.test(n)).length >= 3 && lk.some(n => /wolf_hurt|^r_q9y0w/.test(n)) && !lk.some(n => /^r_(hit|sw)_[a-z]+_\d{1,2}$|^impactSoft/.test(n)), lk.filter(n => /sw_|hit_|hurt|impact|q9|thud/.test(n)).slice(0, 30));
  // อยู่คนเดียวในหุบเขาหมาป่า ไม่มีใครใกล้ที่ทำให้เสียงกรงเล็บถูกขอจากทางอื่น: สวมกระบี่จริงก่อนเป็นตัวเทียบ แล้วให้เกมเห็นว่าเล่มที่ถือเป็นกรงเล็บ (กรงเล็บจริงทุกเล่มต้องขั้นพลังสูง)
  const c4 = {}; if (has) { Object.assign(c4, await A.ev("(()=>{const U=window.__AUDIO,K=window.__WKOF,id=Object.keys(I).find(i=>I[i].u==='eq'&&!(LV[i]>0)&&K(i)==='sword');itx('gm',()=>add(id,1));useItem(id);window.__t297.kof=K;window.__t297.ut=Date.now();return {wpn:S.wpn===id&&I[id].n,sl:(S.slots||[]).filter(i=>i&&SK[i]&&!SK[i].passive&&U.SKC(i,SK[i]).el==='sword').length}})()"));
    const kept = "window.__AUDIO.rs('hit_claw').every(n=>window.__AUDIO.KN.buf[n]&&(window.__AUDIO.KN.use[n]||0)>window.__t297.ut)"; await sleep(2700); c4.base = await A.ev(kept); await A.ev("(window.__WKOF=()=>'claw',window.__t297.ut=Date.now(),1)"); c4.keep = await until(() => A.ev(kept), 5000, 200); await A.ev('(window.__WKOF=window.__t297.kof,1)') }
  await A.tp(240, 236); await sleep(1200);
  const wp = await A.ev(`(()=>{const K=window.__WKOF;if(typeof K!=='function')return null;const o={};Object.keys(I).forEach(id=>{const c=K(id);if(c&&!o[c])o[c]=id});return o})()`), wl = {}, want = has ? await A.ev('Object.assign({},window.__AUDIO.FS.W)') : {};
  // ฟันเปล่าหนึ่งครั้งก่อน: ครั้งแรกหลังเก็บกระบี่เข้าฝักมีจังหวะชักกระบี่ 0.32 วินาทีนำ เสียงกระทบจึงมาหลังคำสั่งนี้คืนศาสตราแล้ว
  await A.ev("(HOOK.skFx('hit','sword',SK.sword,{mon:{k:'wolf',x:S.x+1,y:S.y,hp:1e9,z:(zoneAt(S.x,S.y)||{}).id,ai:{}}}),1)"); await sleep(900);
  for (const c of Object.keys(wp || {})) { if (want[c]) await prep(`add('${want[c]}')`); const t = await RC.now(A); await A.ev(`(()=>{const w0=S.wpn;S.wpn=${JSON.stringify(wp[c])};try{HOOK.skFx('hit','sword',SK.sword,{mon:{k:'wolf',x:S.x+1,y:S.y,hp:1e9,z:(zoneAt(S.x,S.y)||{}).id,ai:{}}})}finally{S.wpn=w0}return 1})()`); await sleep(520); wl[c] = (await RC.names(A, t)).filter(n => HIT.test(n)) }
  T('ง2 ศาสตราทุกแบบมีเสียงกระทบของตัวเอง ดาบฟัน ทวนแทง กระบองฟาด', Object.keys(wl).length >= 13 && Object.keys(wl).every(c => want[c] && wl[c].some(n => n.startsWith('r_' + want[c] + '_'))), { wl, want });
  // เสียงของกรงเล็บถูกคืนหน่วยความจำไปแล้วพอดีตอนฟัน: ครั้งนั้นต้องได้ยินเสียงฟันแทน ไม่เงียบ
  if (has) { const t = await RC.now(A); await A.ev(`(()=>{const U=window.__AUDIO,w0=S.wpn;U.rs('hit_claw').forEach(n=>U.FS.again(n));S.wpn=${JSON.stringify((wp || {}).claw || '')};try{HOOK.skFx('hit','sword',SK.sword,{mon:{k:'wolf',x:S.x+1,y:S.y,hp:1e9,z:(zoneAt(S.x,S.y)||{}).id,ai:{}}})}finally{S.wpn=w0}return 1})()`); await sleep(520); c4.first = (await RC.names(A, t)).filter(n => HIT.test(n)) }
  T('ง4 เสียงของศาสตรายังไม่พร้อม ตีครั้งแรกได้ยินเสียงฟันแทน ไม่เงียบ และระหว่างถือศาสตราอยู่เกมเตรียมเสียงของมันให้เอง (B297-10)', (c4.first || []).some(n => /^r_hit_slash_3/.test(n)) && c4.wpn && c4.sl > 0 && !c4.base && c4.keep, c4);
  const hard = []; /* หมัดของเจ้ามีแรงกระแทกหนักซ้อน เดิมชั้นนี้เป็นเสียงกลองอิเล็กทรอนิกส์ */ for (const id of ['sword', 'fist']) { const t = await RC.now(A); await A.ev(`(HOOK.skFx('hit','${id}',SK['${id}'],{mon:{k:'bear',x:S.x+1,y:S.y,hp:1e9,z:(zoneAt(S.x,S.y)||{}).id,ai:{}}}),1)`); await sleep(520); hard.push((await RC.names(A, t)).filter(n => HIT.test(n) || /impactSoft/.test(n))) }
  T('ง3 คมกระบี่ฟันอสูรหนังแข็งได้ยินโลหะปะทะ หมัดชกตัวเดียวกันได้ยินหมัดกับแรงกระแทกหนัก ไม่มีโลหะและไม่มีเสียงกลอง', hard[0].some(n => /hit_clash/.test(n)) && !hard[1].some(n => /hit_clash|impactSoft/.test(n)) && hard[1].some(n => /hit_punch/.test(n)) && hard[1].some(n => /hit_crush/.test(n)), hard);

  /* จ คนรอบตัวได้ยินเหมือนกัน และเสียงร้องตามเพศ */
  await A.tp(240, 236); await P.tp(243, 237); await mustSee(A, P, 12000); await sleep(600); const e1 = {};
  for (const [k, set] of [['wolf', 'hit_bite'], ['bear', 'hit_maul']]) { const t = await RC.now(P); await A.ev(`(()=>{const m={k:'${k}',x:S.x+1,y:S.y,hp:1e9,z:(zoneAt(S.x,S.y)||{}).id,at:0,ai:{st:'chase'}},q=window.__SM199,e=q&&q.eng;if(q)q.eng=()=>{};S.hp=1e15;monAttack(m,Date.now());S.hp=mhp();if(q)q.eng=e;return 1})()`); await until(async () => (await RC.names(P, t)).some(n => n.startsWith('r_' + set + '_')), 4000); e1[k] = (await RC.names(P, t)).filter(n => HIT.test(n) || /_atk_|^r_q9y|hurt/.test(n)); await sleep(1500) }
  T('จ1 คนที่ยืนใกล้ได้ยินว่าอสูรแบบไหนตีเจ้า เสียงกัดหรือตะปบเหมือนที่เจ้าได้ยิน', e1.wolf.some(n => /^r_hit_bite_/.test(n)) && e1.bear.some(n => /^r_hit_maul_/.test(n)), e1);
  const tf = await RC.now(P); await P.ev("(window.__SPAS&&(window.__SPAS.ouchT=0),posCue('mhit',S.x+1,S.y,{k:'wolf',el:'',rg:false}),1)"); await sleep(700); const lf = (await RC.names(P, tf)).filter(n => /hurt/.test(n)); T('จ2 ตัวละครหญิงร้องเป็นเสียงผู้หญิงชุดใหม่ ไม่มีเสียงผู้ชายปน', lf.some(n => /^r_fhurt_3\d\d$/.test(n)) && !lf.some(n => /hum_hurt/.test(n)), lf);
  const tb = await RC.now(A); await A.ev("(posCue('mhit',S.x+1,S.y,{k:'wolf',el:'',rg:false,buff:true}),1)"); await sleep(400); const lb = await RC.names(A, tb); T('จ3 เปิดเกราะปราณแล้วโดนตี ได้ยินเสียงกันไว้ได้ ไม่ร้องเจ็บ', lb.some(n => /^r_hit_block_3/.test(n)) && !lb.some(n => /hum_hurt/.test(n)), lb);

  /* ฉ ข่าวและคู่มือ เปิดด้วยปุ่มจริงแล้วอ่านครบ */
  await A.play(); await A.focus(); await A.press('F5', 900); let s = await A.st(); await A.press('enter', 900); s = await A.st(); const s0 = s, iN = (s.items || []).findIndex(t => /เสียงการต่อสู้ใหม่ อสูรแต่ละแบบตีไม่เหมือนกัน/.test(t)); let rd = []; if (iN >= 0) { for (let i = s.i; i < iN; i++) await A.press('down', 70); await A.press('enter', 700); rd = (await A.st()).items || [] }
  T('ฉ1 ข่าว F5 ของรอบนี้อยู่ในกลุ่มใหม่สุด (ท้ายรายการ) เปิดแล้วอ่านรายละเอียดได้ครบทุกข้อ', iN >= (s0.items || []).length - 14 && iN > 200 && rd.length >= 7 && rd.some(t => /หนักแน่นและชัดกว่าเดิม/.test(t)) && rd.some(t => /น้ำ ทอง ไม้/.test(t)), [iN, rd]); await A.press('esc', 250); await A.press('esc', 250); await A.play();
  const gd = await A.ev("(()=>{if(!window.__GOPEN||!window.__GOPEN.r297)return [];window.__GOPEN.r297();const L=mn&&mn.items?mn.items.map(x=>x.t):[];mode='play';mn=null;return L})()"); T('ฉ2 คู่มือของรอบนี้เปิดได้ ทุกข้อสั้นพอฟัง', gd.length >= 7 && gd.every(t => t.length <= 120), gd.map(t => t.length + ' ' + t.slice(0, 40)));

  /* ช เล่นปกติถึงตรงนี้ ตัวตรวจเงียบ คอนโซลสะอาด */
  const st = await A.ev("(()=>{const F=window.__FS297;return F?{on:!!F.on,n:F.M?Object.keys(F.M).length:0,bad:F.bad().map(b=>b[1]),chk:F.chk(),err:F.err,fix:F.fix,q:window.__AUDIO.FS.N.bad}:null})()"); T('ช1 ตัวกันทำงานอยู่ จำชุดเสียงไว้ครบ และไม่ฟ้องอะไรตอนปกติ', st && st.on && st.n >= 60 && !st.bad.length && !st.chk.length && !st.err && !st.fix, st);
  const dg = (await A.dgh()).filter(t => /เสียงการต่อสู้/.test(t)), er = [A.errs(), P.errs()]; T('ช2 ตัวตรวจตอนเริ่มไม่ฟ้อง และไม่มีข้อผิดพลาดในคอนโซลทั้งสองเครื่อง', !dg.length && !er[0].length && !er[1].length, { dg, er });

  /* ซ แกล้งทำพัง 6 แบบ ต้อง ฟ้อง ซ่อม เงียบ ครบสามจังหวะ */
  if (has) {
    const bad = () => A.ev('window.__FS297.bad().map(b=>b[1])'), fixT = async (name, code, re, okJs) => { const f0 = await A.ev('window.__FS297.fix'), b0 = await A.ev(`(()=>{${code};return window.__FS297.bad().map(b=>b[1]).concat('N '+JSON.stringify(window.__AUDIO.FS.N)+' wake '+(Date.now()-window.__FS297.wake))})()`), ok = await until(async () => !(await bad()).length && await A.ev(okJs), 25000, 300), f1 = await A.ev('window.__FS297.fix'), q = await A.ev('window.__FS297.chk()'); T('ซ ' + name + ' ฟ้อง ซ่อม แล้วเงียบ', b0.some(t => re.test(t)) && ok && f1 > f0 && !q.length, { b0: b0.slice(0, 5), ok, f0, f1, q }) };
    await fixT('ตารางชนิดการตีหาย', "delete window.__AUDIO.FS.S.bite", /ตารางชนิดการตีหาย/, "window.__AUDIO.FS.S.bite==='hit_bite'");
    await fixT('รายชื่อไฟล์ของชุดหาย', "window.__AUDIO.FS.R.hit_bite.length=0", /ชุด hit_bite.*ไฟล์ไม่ครบ/, "window.__AUDIO.rs('hit_bite').length>=7");
    await fixT('ชุดถูกเปลี่ยนกลับเป็นไฟล์กาก', "window.__AUDIO.FS.R.hit_leather.splice(0,3,'r_hit_leather_3','r_hit_leather_3','r_hit_leather_3')", /ชุด hit_leather.*ไฟล์ไม่ครบ/, "window.__AUDIO.rs('hit_leather').every(n=>/_3\\d\\d$/.test(n))");
    await fixT('ที่อยู่ของไฟล์หาย', "delete window.__AUDIO.KN.url.r_hit_maul_303", /ไม่มีไฟล์.*r_hit_maul_303/, "!!window.__AUDIO.KN.url.r_hit_maul_303");
    await fixT('ไฟล์ถอดรหัสแล้วเงียบ', "{const c=HOOK.eng2.c();window.__AUDIO.KN.buf.r_hit_crush_301=c.createBuffer(1,22050,44100)}", /r_hit_crush_301 เงียบ/, "(()=>{const b=window.__AUDIO.KN.buf.r_hit_crush_301;if(!b)return false;const d=b.getChannelData(0);let p=0;for(let i=0;i<d.length;i++)p=Math.max(p,Math.abs(d[i]));return p>.2})()");
    await fixT('อสูรตีแล้วไม่มีเสียงพร้อมเล่น 3 ครั้งติดกัน', "{const U=window.__AUDIO;['hit_ram','hit_crush','hit_punch','hit_leather'].forEach(s=>U.rs(s).forEach(n=>U.FS.again(n)));for(let i=0;i<3;i++)posCue('mhit',S.x+1,S.y,{k:'boar',el:'',rg:false})}", /ไม่มีเสียง 3 ครั้งติดกัน/, "['hit_ram','hit_crush','hit_punch','hit_leather'].every(s=>window.__AUDIO.rs(s).every(n=>window.__AUDIO.KN.buf[n]))");
    const t9 = await RC.now(A); await A.ev("(posCue('mhit',S.x+1,S.y,{k:'boar',el:'',rg:false}),1)"); await sleep(350); T('ซ หลังซ่อมแล้วหมูป่าตี ได้ยินเสียงขวิดอีกครั้ง', (await RC.names(A, t9)).some(n => /^r_hit_ram_3/.test(n)));
    await A.ev("(window.__FS297.tr={},Object.defineProperty(window.__AUDIO.FS.S,'claw',{get:()=>'',set:()=>{},configurable:true,enumerable:true}),1)"); const stuck = await until(async () => { const r = await A.ev("({n:window.__FS297.tr.tS|0,c:window.__FS297.chk()})"); return r.n >= 3 && r.c.length ? r : null }, 40000, 500); await sleep(9000); const n4 = await A.ev('window.__FS297.tr.tS|0'); await A.ev("(Object.defineProperty(window.__AUDIO.FS.S,'claw',{value:'hit_claw',writable:true,configurable:true,enumerable:true}),1)");
    T('ซ เรื่องที่ซ่อมไม่หาย ลอง 3 ครั้งแล้วหยุดและฟ้อง ไม่วนซ่อม เลิกพังแล้วเงียบเอง', stuck && n4 === 3 && !(await A.ev('window.__FS297.chk()')).length, { stuck, n4 });
  } else T('ซ มีตัวกันและตัวซ่อมของเสียงการต่อสู้', false, 'ไม่มีในเกมรุ่นนี้');
  const n = done('รอบ 297 เสียงการต่อสู้'); await H.close(); process.exit(n ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
