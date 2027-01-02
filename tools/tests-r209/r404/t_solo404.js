'use strict';
// หอทดสอบ รอบ 404 เล่นจริงแบบคนที่อยากโกงหรือทำอะไรแปลกๆ (รอบ 405 ช่วยจับผิด): ผู้ติดตามช่วยสู้ไม่ได้ บินหลบไม่ได้ วิ่งหนีไม่จบไม่ได้ ตายแล้วไม่เสียอะไร เสียงทุกชุดดังจริง และคนอื่นได้ยินประกาศทั้งสองโลก
// ใช้: IPO_PRIV=1 IPO_TH=1 node --no-warnings tools/tests-r209/r404/t_solo404.js index.html   (เซิร์ฟเวอร์จริงของ server/src ผู้เล่นสองเครื่อง)
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1'; process.env.IPO_DIR = process.env.IPO_DIR || require('path').join(__dirname, '..', '..', '..');
const { mk, wrap, sleep, T, done } = require('../r201/lib'), FILE = process.argv[2] || 'index.html';
const until = async (f, ms) => { const end = Date.now() + (ms || 15000); for (;;) { const v = await f(); if (v) return v; if (Date.now() > end) return v; await sleep(120); } };
(async () => {
  const H = await mk(FILE, {}), A = wrap(await H.client('หอเอ', 'twa404@test.x', { ctx: await H.mkCtx() })); await until(() => A.ev("mode==='play'&&!!HOOK.tw404"), 40000); const X = H.th.city.X.tower; X.step = () => 59;
  /* วันใหม่ = เลื่อนปฏิทินของหอไปข้างหน้าแบบวันจริง ห้ามถอยวันในแถวของผู้เล่น เซฟที่เบิกรางวัลของรอบก่อนมาถึงช้ากว่า จะถูกนับเป็นเบิกผิดวันทั้งที่เบิกถูก (B404-08) */ let off = 0; const day0 = X.day.bind(X); X.day = t => day0(t) + off;
  const u = () => [...X.D.keys()].find(k => X.D.get(k).n || X.D.get(k).d), again = () => { const k = u(); if (!k) return; X.D.get(k).st = 2; X.R.delete(k); off++; }, run = () => A.ev('HOOK.tw404.TW.run?HOOK.tw404.TW.run.ph:""');
  // จบรอบเดิมให้เรียบร้อยทั้งสองฝั่งก่อนเริ่มรอบใหม่ ไม่อย่างนั้นคำสั่งจบของรอบเก่าไปถึงหลังเริ่มรอบใหม่
  const over = async () => { if (await run()) await A.ev("mode='play';mn=null;HOOK.tw404.finish('out');1"); return until(async () => !(await run()) && (!u() || X.D.get(u()).st !== 1), 15000); };
  const enter = async () => { await over(); again(); await A.ev("S.fl=false;S.alt=0;S.hp=mhp();tele(285,299,'ชุดทดสอบ');mode='play';mn=null;HOOK.tw404.TW.v=null;1"); await A.focus(); await A.ev("HOOK.tw404.climb('go');1"); return until(async () => (await run()) === 'fight', 15000); };
  // ไปชั้น f ทันทีโดยให้เซิร์ฟเวอร์กับเกมรู้ตรงกัน
  const floor = async f => { const k = u(), q = X.D.get(k); q.f = f - 1; q.tf -= 600000; q.b = Math.max(q.b, f - 1); X.save(k); await A.ev(`HOOK.tw404.sweep();S.tw404.p=${f - 1};S.hp=mhp();mode='play';mn=null;HOOK.tw404.begin(${f});1`); return until(async () => (await run()) === 'fight', 8000); };
  const foe = e => A.ev(`(()=>{const m=MS.find(m=>m.tw&&!m.dead);return m?(${e}):null})()`), bag = () => A.ev('JSON.stringify([S.gold,S.exp,S.step,S.coin,S.sm,S.inv.map(a=>a.id+a.q)])');
  await A.ev("S.step=59;S.hp=mhp();S.qi=mqi();1");

  console.log('ก: สู้คนเดียวจริง');
  await A.ev(`(()=>{const x=420,y=420;S.ps={v:1,x,y,z:(zoneAt(x,y)||{}).id,lv:3,name:'เค',npcs:[{r:'e',n:'อาวุโสเค',f:1,lv:50},{r:'d',n:'ศิษย์เค',f:1,lv:40}],gm:0,t:Date.now()};tele(285,300,'ชุดทดสอบ');return 1})()`);
  const fo = () => A.ev("W.filter(w=>w&&w.npc==='psfol').map(w=>w.z)"), f0 = await until(async () => { const L = await fo(); return L.length === 2 ? L : null; }, 15000); let r = await enter(); await sleep(6000); const f1 = await fo(), p1 = await A.ev("[HOOK.tw404.TW.run&&HOOK.tw404.TW.run.ph,MS.filter(m=>m.tw&&m.hp===MD[m.k].hp).length]");
  T('ก1 ผู้ติดตามอยู่ข้างตัวก่อนขึ้นหอ ขึ้นแล้วรออยู่หน้าหอ อสูรชั้น 1 ยังเลือดเต็มครบสามตัวถ้าผู้เล่นไม่ได้ตี (B404-05)', !!f0 && !!r && f1.length === 2 && f1.every(z => z === 'v') && p1[0] === 'fight' && p1[1] === 3, [f0, r, f1, p1]);
  await A.ev("HOOK.tw404.finish('out');1"); const f2 = await until(async () => A.ev("W.filter(w=>w&&w.npc==='psfol'&&w.z==='v'&&dist(S,w)<=12).length===2&&(zoneAt(S.x,S.y)||{}).id==='v'"), 15000); T('ก2 ออกจากหอแล้วผู้ติดตามกลับมาตามต่อ', !!f2); await A.ev('S.ps=null;1');

  console.log('ข: หลบ หนี และตาย');
  await enter(); await floor(65); await A.ev('S.fl=true;S.hp=mhp();1'); r = await until(() => A.ev('S.hp<mhp()*.95||!HOOK.tw404.TW.run'), 25000); T('ข1 บินอยู่บนฟ้าอสูรของหอยังตีถึง', !!r, await A.ev('[S.hp/mhp(),S.fl]'));
  await enter(); await floor(35); let t0 = await A.mark(); /* จดเวลาก่อนเร่งนาฬิกา ลูปครึ่งวินาทีอาจบอกอสูรคลั่งทันที (B404-07) */ await A.ev("S.x=HOOK.tw404.IN[0]-26;S.y=HOOK.tw404.IN[1]+13;posNote();HOOK.tw404.TW.run.t=Date.now()-181000;1"); const rg = await until(() => foe('m.tw.e>1&&m.tw.rg>=60?[m.tw.e,m.tw.rg,Math.round(dist(S,m))]:null'), 6000), far = await until(async () => (await A.says(t0)).find(s => /ใส่เจ้า|โจมตีระยะไกล/.test(s)), 12000); T('ข2 ไม่จบใน 3 นาทีอสูรคลั่ง ตีแรงขึ้นและถึงทุกมุมของหอ', !!rg && !!far && (await A.says(t0)).some(s => /^อสูรคลั่ง/.test(s)), [rg, far]);
  await floor(150); const b0 = await bag(); t0 = await A.mark(); r = await until(async () => !(await run()), 45000); await sleep(2500); const b1 = await bag(), s1 = await A.says(t0), at = await A.ev("[(zoneAt(S.x,S.y)||{}).id,S.hp===mhp(),MS.filter(m=>m.tw).length,mode]");
  T('ข3 สู้ไม่ไหวตายในหอ เกิดที่หมู่บ้าน เลือดเต็ม ไม่เสียเงิน แต้ม หรือของ', r && b0 === b1 && at[0] === 'v' && at[1] === true && at[2] === 0 && s1.some(s => /ฟื้นที่ลานเกิดหมู่บ้านลำธารใส ไม่เสียอะไร/.test(s)), [b0, b1, at, s1.slice(-3)]); T('ข4 บอกชั้นที่ไปถึงกับอันดับ', s1.some(s => /ผ่านถึงชั้น 149 อันดับ 1 ของวันนี้/.test(s)), s1.slice(-2));
  t0 = await A.mark(); await A.ev("HOOK.tw404.TW.v=null;HOOK.tw404.climb('go');1"); await sleep(1500); T('ข5 ตายแล้ววันนั้นขึ้นอีกไม่ได้', !(await run()) && (await A.says(t0)).some(s => /วันนี้ขึ้นหอไปแล้ว/.test(s)), await A.says(t0));

  console.log('ค: เสียงและประกาศ');
  r = await A.ev("(()=>{const o=[];const SN=HOOK.tw404.SN;const q={};for(const k of ['in','fl','boss','ok','rage','ann','top']){if(!SN[k]||!SN[k].length)o.push(k+' ว่าง');else SN[k].forEach(a=>{if(!q[a[0]]){q[a[0]]=1;if(HOOK.snd18(a[0],.01,0,1)!==true)o.push(k+' '+a[0])}})}return o})()"); /* ไฟล์ละครั้ง เล่นทุกแถวของเจ็ดชุดพร้อมกันเกินเพดานเสียงพร้อมกันของเกมบนเครื่องช้า ทั้งที่ไฟล์มีครบ (B404-06) ความครบของชุดจริงตามจังหวะตรวจใน t_climb404.js ข้อ จ2 */ T('ค1 เสียงทั้งเจ็ดชุดเล่นได้จริงทุกชิ้น ไม่มีชื่อที่เกมไม่มีไฟล์ (B404-04)', !r.length, r);
  const B = wrap(await H.client('หอบี', 'twb404@test.x', { ctx: await H.mkCtx() })); await until(() => B.ev("mode==='play'&&!!(HOOK.tw404&&HOOK.tw404.TW.v)"), 40000); const clear = async () => { await A.ev('MS.filter(m=>m.tw).slice().forEach(m=>HOOK.tw404.kill(m));1'); return until(async () => (await run()) === 'rest', 12000); };
  await enter(); X.D.get(u()).tf -= 60000; await clear(); let tb = await B.mark(); await A.ev("mode='play';mn=null;HOOK.tw404.finish('out');1"); r = await until(async () => (await B.says(tb)).filter(s => /^ประกาศ .*ขึ้นหอทดสอบถึงชั้น 1/.test(s)), 8000); await sleep(1500); T('ค2 คนอื่นในโลกผู้ฝึกตนได้ยินประกาศครั้งเดียว', (await B.says(tb)).filter(s => /^ประกาศ .*หอทดสอบ/.test(s)).length === 1, await B.says(tb));
  await B.ev('(window.__MW.sys.act.go(),1)'); await until(() => B.ev("/^mw/.test((zoneAt(S.x,S.y)||{}).id)"), 20000); await sleep(1500); await enter(); X.D.get(u()).tf -= 60000; await clear(); tb = await B.mark(); await A.ev("mode='play';mn=null;HOOK.tw404.finish('out');1"); r = await until(async () => (await B.says(tb)).some(s => /^ประกาศ .*หอทดสอบ/.test(s)), 8000); T('ค3 คนที่อยู่โลกปัจจุบันก็ได้ยินประกาศ', !!r, await B.says(tb));
  const bad = (await A.chk()).filter(s => /หอทดสอบ|ผู้ติดตาม/.test(s)), er = A.errs(/ตำแหน่งออนไลน์|สำนักส่วนตัว/).concat(B.errs(/ตำแหน่งออนไลน์/)); T('ค4 ตัวตรวจไม่ฟ้องเรื่องหอและผู้ติดตาม คอนโซลไม่มีข้อผิดพลาด', !bad.length && !er.length && (await A.ev('HOOK.tw404.TW.err')) === 0, [bad, er.slice(0, 4), await A.ev('HOOK.tw404.TW.last')]);
  const n = done('หอทดสอบแบบคนอยากโกง รอบ 404'); try { await H.close(); } catch (e) { } process.exit(n ? 1 : 0);
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
