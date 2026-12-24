// รอบ 201: เซฟเก่า เซฟเสีย ตัวกันทุกข้อ (ฉีดความผิดพลาดแล้วต้องจับและซ่อมได้) ตัวกวาดข้อมูลทั้งเกม เมนูเลือกโลกของผู้เล่นใหม่ เสียง สองเครื่อง และโทรศัพท์ (ทดสอบเท่านั้น)
const { mk, wrap, sleep, T, done, X0, Y0, CX, TY0 } = require('./lib');
(async () => {
  const H = await mk(process.argv[2]); const hub = H.hub;
  // ---------- ผู้เล่นใหม่: เมนูเลือกโลกขึ้นเอง ----------
  const N1 = wrap(await H.client('ทดสอบคนใหม่หนึ่ง', 'new1@test.x', { world: 1 })); await N1.focus();
  T('บัญชีใหม่ยังไม่มีข้อมูลดาว', (await N1.rj()) === null && (await N1.ev('window.__NEWACC')) === 1);
  let s = null; for (let i = 0; i < 60; i++) { s = await N1.st(); if (s.mode === 'menu' && s.rj === 'world') break; await sleep(500) }
  T('ผู้เล่นใหม่: เมนูเลือกโลกขึ้นเองหลังเข้าเกม', s.rj === 'world' && /^เลือกโลกที่จะเริ่มต้น/.test(s.t) && s.items.length === 4 && /^ฟังคำอธิบายโลกคนธรรมดา$/.test(s.items[0]) && /^เริ่มที่โลกคนธรรมดา/.test(s.items[2]) && /^เริ่มที่โลกผู้ฝึกตน/.test(s.items[3]), s);
  let t0 = await N1.mark(); await N1.press('enter', 300); let sy = await N1.says(t0); T('ฟังคำอธิบายโลกคนธรรมดา พูดถึงกิจการ', sy.some(x => /โลกคนธรรมดา/.test(x) && /เปิดกิจการของตัวเอง/.test(x)), sy);
  await N1.press('down'); t0 = await N1.mark(); await N1.press('enter', 300); sy = await N1.says(t0); T('ฟังคำอธิบายโลกผู้ฝึกตน', sy.some(x => /โลกผู้ฝึกตน เริ่มที่หมู่บ้านลำธารใส/.test(x)), sy);
  await N1.press('down'); t0 = await N1.mark(); await N1.press('enter', 800); s = await N1.st(); sy = await N1.says(t0); let o = await N1.rj();
  T('เลือกโลกคนธรรมดา: ไปเกิดที่ลานค่ายกลของเมือง', s.z === 'rj1' && s.x === X0 + 300 && s.y === Y0 + 301 && s.mode === 'play' && o && o.w === 1 && sy.some(x => /เจ้าเริ่มต้นชีวิตที่เมืองหลินเจียง/.test(x)), [s, o && o.w, sy]);
  await sleep(6000); s = await N1.st(); T('ผู้เล่นใหม่อยู่ในเมืองได้ ไม่ถูกส่งกลับ ไม่ถูกถามซ้ำ', s.z === 'rj1' && s.mode === 'play', s);
  let c = await N1.chk(); T('ผู้เล่นใหม่ในเมือง: CHK สะอาด', c.length === 0, c);
  const N2 = wrap(await H.client('ทดสอบคนใหม่สอง', 'new2@test.x', { world: 1 })); await N2.focus(); for (let i = 0; i < 60; i++) { s = await N2.st(); if (s.rj === 'world') break; await sleep(500) }
  await N2.ev('(mn.i=3,1)'); t0 = await N2.mark(); await N2.press('enter', 500); s = await N2.st(); sy = await N2.says(t0); o = await N2.rj();
  T('เลือกโลกผู้ฝึกตน: อยู่หมู่บ้านเหมือนเดิม', s.z === 'v' && s.mode === 'play' && o && o.w === 2 && sy.some(x => /เจ้าเริ่มต้นที่หมู่บ้านลำธารใส/.test(x)), [s, o && o.w, sy]);
  await sleep(5000); s = await N2.st(); T('เลือกแล้วไม่ถูกถามซ้ำ', s.mode === 'play', s);
  const N3 = wrap(await H.client('ทดสอบคนใหม่สาม', 'new3@test.x', { world: 1 })); await N3.focus(); for (let i = 0; i < 60; i++) { s = await N3.st(); if (s.rj === 'world') break; await sleep(500) }
  await N3.press('esc', 400); s = await N3.st(); T('ปิดเมนูโดยไม่เลือก: อยู่หมู่บ้านเหมือนเดิม ไม่มีข้อมูลดาว', s.mode === 'play' && s.z === 'v' && (await N3.rj()) === null, s);
  await sleep(5000); T('ปิดแล้วไม่ถูกถามซ้ำในรอบเล่นนี้', (await N3.st()).mode === 'play');
  await N3.ev('(save(),1)'); await sleep(1500); await N3.reload(); wrap(N3); await sleep(19000); s = await N3.st(); T('เข้าเกมครั้งถัดไป (ไม่ใช่บัญชีใหม่แล้ว) ไม่ถูกถาม', s.mode === 'play', s);
  // ---------- เซฟเสีย ----------
  const A = wrap(await H.client('ทดสอบเซฟ', 'sv@test.x')); await A.focus(); await A.tp(280, 300); await sleep(300);
  await A.ev("(S.rj200={cash:'x',reg:5,st:-4,stT:Date.now()+9e9,rep:1e9,g:null,stock:{lj:-3,jh:NaN,water:1.5},xp:[1,2],rec:'bad',job:{k:'zz'},w:9,full:'x',biz:{n:'ก',ty:'f',lots:[]},pend:7,seen:5,lotn:[]},1)");
  T('ตัวตรวจเห็นค่าเสีย', (await A.ev('window.__RJ200.T.audit(false)')) > 8);
  await A.play(); await A.press('-', 400); s = await A.st(); o = await A.rj();
  T('เปิดสมุดอาชีพแล้วค่าถูกซ่อม ไม่มีข้อความเสีย', s.mode === 'menu' && s.items.every(x => typeof x === 'string' && !/undefined|NaN|\[object/.test(x)) && (await A.ev('window.__RJ200.T.audit(false)')) === 0, s.items);
  T('ค่าหลังซ่อมอยู่ในช่วง', o.cash === 0 && o.reg === 1 && o.st === 100 && o.rep === 100 && o.g.leaf === 0 && o.g.bloom === 0 && o.stock.lj === 0 && o.stock.water === 1 && o.xp.tea === 0 && o.xp.trade === 0 && o.rec.join() === 'lj,jh' && o.job === null && o.w === 2 && o.full === 0 && o.biz && o.biz.n === 'กิจการไร้ชื่อ' && o.pend === null && JSON.stringify(o.seen) === '{}' && JSON.stringify(o.lotn) === '{}', o);
  await A.press('esc', 200);
  for (const bad of ['null', '[]', '"abc"', '7']) { await A.ev(`(S.rj200=${bad},1)`); await A.press('-', 300); s = await A.st(); o = await A.rj(); T('เซฟเป็น ' + bad + ' ซ่อมเป็นค่าเริ่มต้น', s.mode === 'menu' && o && o.cash === 0 && o.rec.length === 2 && o.biz === null, o); await A.press('esc', 200) }
  await A.ev("(S.rj200.job={k:'mail',to:9,pay:1e9},1)"); T('งานผิดรูปถูกล้าง', (await A.ev('(window.__RJ200.T.D(),S.rj200.job)')) === null);
  // เซฟรูปแบบรอบ 200 (ยังไม่มีช่องของรอบ 201)
  await A.ev("(S.rj200={v:1,cash:777,reg:1,st:55,stT:Date.now(),rep:12,days:3,served:9,w:0,xp:{tea:40,leaf:3,wood:0,fish:0,water:0,clay:0,peach:0,cook:0,pot:0,weave:0,port:0,mail:0},g:{leaf:4,wood:0,fish:2,water:0,clay:0,peach:0,grill:1,candy:0,cup:0,basket:0},stock:{lj:5,jh:0,zao:0,ol:0,honey:0,mo:0,snack:0,coal:3,water:3},rec:['lj','jh','zao'],job:{k:'port',pay:24}},1)");
  await sleep(4500); c = await A.chk(); o = await A.rj();
  T('เซฟรอบ 200: ไม่ถูกฟ้องว่าเสีย ค่าเดิมอยู่ครบ ช่องใหม่ถูกเติม', c.length === 0 && o.cash === 777 && o.st >= 55 && o.rep === 12 && o.xp.tea === 40 && o.g.leaf === 4 && o.g.fish === 2 && o.g.grill === 1 && o.stock.lj === 5 && o.rec.join() === 'lj,jh,zao' && o.job && o.job.k === 'port' && o.full === 0 && o.robe === 0 && o.biz === null && o.pend === null && o.g.bloom === 0 && o.xp.trade === 0, [c, o]);
  T('สมุดสะสมนับของที่มีอยู่เดิมจากเซฟรอบ 200', o.seen.leaf === 1 && o.seen.fish === 1 && o.seen.grill === 1 && Object.keys(o.seen).length === 3, o.seen);
  T('ไม่มีข้อผิดพลาดในคอนโซลจากการย้ายเซฟ', A.errs(/ค่าในเซฟผิด|ตัวกันรอบ 201/).length === 0, A.errs().slice(0, 4));
  await A.ev("(S.rj200.cash=-50,S.rj200.g.fish=1e9,S.rj200.full=NaN,1)"); await sleep(9000); o = await A.rj(); T('ตัวซ่อมเบื้องหลังซ่อมค่าเสียเอง', o.cash === 0 && o.g.fish === 999 && o.full === 0, [o.cash, o.g.fish, o.full]);
  await A.ev("(delete KEYS['Minus'],1)"); await sleep(9000); T('ตัวซ่อมผูกปุ่มขีดกลางคืน', (await A.ev("KEYS['Minus']")) === 'rj200');
  // ---------- ทะเบียนตัวกัน: ฉีดความผิดพลาดทีละข้อ ----------
  const gn = await A.ev('window.__RJ200.G.n()'); console.log('  ตัวกันรอบ 201', JSON.stringify(gn));
  T('จำนวนตัวกันตามที่รายงาน (รอบ 202)', gn.rules >= 750 && gn.fix >= 290 && gn.sweep > 14900 && gn.self >= 2000, gn);
  await A.ev("(window.__RJ200.T.D(),S.rj200.biz={n:'ร้านทดสอบ',ty:'f',lots:[{k:'grill',lot:1,put:5,p:20,seen:1,sold:1}],inc:0,cnt:0},1)");
  const inj = await A.ev(`(()=>{const G=window.__RJ200.G,Q=window.__RJ200,out={n:0,bad:[],skip:[]};const o=()=>S.rj200;
    for(const r of G.GR){if(!r.fix)continue;const id=r.id;let undo=null;try{
      if(/^sv_(xp|g|stock|pv)_/.test(id)){const m=/^sv_(xp|g|stock|pv)_(.+)$/.exec(id);o()[m[1]][m[2]]=NaN}
      else if(/^sv_(stT|fullT|tfT)$/.test(id))o()[id.slice(3)]=Date.now()+9e9;
      else if(id==='sv_seenT')o().seenT='x';else if(/^tf_[a-z]+_[a-z]+$/.test(id)){const m=/^tf_([a-z]+)_([a-z]+)$/.exec(id);o().tf[m[1]][m[2]]=NaN}
      else if(id==='rt_tfq')Q.TFS.q={id:'lin',KL:[],t:Date.now()-999999,food:0};else if(id==='rt_tfshop')Q.TFS.shop=5;
      else if(id==='rt_tfmenu'){mode='menu';mn={t:'x',rj:'tf',items:[{t:'x'}],i:0}}
      else if(id==='sv_bathT')o().bathT=-5;
      else if(id==='sv_rec')o().rec='bad';else if(id==='sv_job')o().job={k:'zz'};else if(id==='sv_seen')o().seen={zz:1};else if(id==='sv_lotn')o().lotn={zz:1};
      else if(id==='sv_biz'){o().biz.n='ก'}else if(id==='sv_pend')o().pend=5;
      else if(/^sv_lot\\d$/.test(id)){const i=+id.slice(6);if(i>0){out.skip.push(id);continue}o().biz.lots[0].seen=99}
      else if(/^sv_/.test(id))o()[id.slice(3)]=NaN;
      else if(id==='rt_fly'){posAllow(9000);S.x=8300;S.y=40301;S.fl=true;undo=()=>{posAllow(9000);S.x=280;S.y=300}}
      else if(id==='rt_busy'){Q.BZ.busy=1;Q.BZ.busyT=Date.now()-200000}
      else if(id==='rt_fish'){out.skip.push(id);continue}
      else if(id==='rt_ses'){mode='menu';mn={t:'หน้าแผงชา',rj:'thfront',items:[{t:'x'}],i:0}}
      else if(id==='rt_bzmenu'){const b=o().biz;o().biz=null;mode='menu';mn={t:'x',rj:'bzo',items:[{t:'x'}],i:0};undo=()=>{o().biz=b}}
      else if(id==='rt_key')delete KEYS['Minus'];
      else if(id==='rt_main'){const i=MAIN.findIndex(m=>m[1]==='Minus');MAIN.splice(i,1)}
      else if(id==='rt_pad'){const b=document.querySelector('#pad [data-code="Minus"]');b.remove()}
      else if(id==='rt_cmd')A.rj200=null;else if(id==='rt_guide')delete window.__GOPEN.r201;else if(id==='rt_open')Q.OPEN=false;
      else if(/^rt_zone_/.test(id)){const z=Z.find(q=>q.id===id.slice(8));delete z.safe}
      else if(/^pt_w\\d+$/.test(id)){const w=Q.T.PT[+id.slice(4)];W.splice(W.indexOf(w),1)}
      else if(/^pt_f\\d+$/.test(id)){const w=Q.T.PT[+id.slice(4)];NPC7[w.npc]=null}
      else if(/^snd_/.test(id)){const c=Q.T.CODE[id.slice(4)],R=window.__AUDIO.ACTREG;R.splice(R.indexOf(c),1);delete window.__AUDIO.PLA[c]}
      else{out.skip.push(id);continue}
      out.n++;let a=true,b=false;try{a=!!r.ok()}catch(e){a=false}try{r.fix()}catch(e){out.bad.push(id+' ตัวซ่อมพัง '+e.message)}try{b=!!r.ok()}catch(e){b=false}if(a)out.bad.push(id+' ตัวตรวจไม่เห็นความผิดพลาด');if(!b)out.bad.push(id+' ซ่อมแล้วยังผิด');
     }catch(e){out.bad.push(id+' ฉีดไม่ได้ '+e.message)}finally{try{if(undo)undo()}catch(e){}}}
    mode='play';mn=null;return out})()`);
  console.log('  ฉีดความผิดพลาดรายข้อ', inj.n, 'ข้อ ข้าม', JSON.stringify(inj.skip));
  T('ตัวกันที่ซ่อมได้ทุกข้อ: จับความผิดพลาดได้และซ่อมได้จริง (ข้อที่ข้ามต้องเป็นรายการที่รู้เท่านั้น: แผงกิจการช่อง 2 ถึง 8 เบ็ดตกปลา และสองข้อของแผงชาที่เปิดอยู่ ซึ่งชุด r202/t_town.js ฉีดเอง)', inj.n >= 285 && inj.bad.length === 0 && inj.skip.join() === 'sv_lot1,sv_lot2,sv_lot3,sv_lot4,sv_lot5,sv_lot6,sv_lot7,rt_fish,rt_cap,rt_ev', [inj.n, inj.bad.slice(0, 8), inj.skip]);
  try { await A.ev('renderMob()') } catch (e) { }
  const stat = await A.ev(`(()=>{const out=[];const G=window.__RJ200.G,T9=window.__RJ200.T;const run=(id,f,u)=>{const r=G.GR.find(x=>x.id===id);if(!r){out.push(id+' ไม่มีกฎ');return}f();let a=true;try{a=!!r.ok()}catch(e){a=false}u();let b=false;try{b=!!r.ok()}catch(e){}if(a||!b)out.push(id+' '+a+' '+b)};
    let v;v=T9.GN.grill[0];run('d_g_grill',()=>{T9.GN.grill[0]=''},()=>{T9.GN.grill[0]=v});v=T9.GN.robe[2];run('d_g_robe',()=>{T9.GN.robe[2]=NaN},()=>{T9.GN.robe[2]=v});
    v=T9.KC.bath;run('d_kc',()=>{T9.KC.bath='z'},()=>{T9.KC.bath=v});v=T9.EAT.grill.st;run('d_e_grill',()=>{T9.EAT.grill.st=99},()=>{T9.EAT.grill.st=v});
    v=T9.GN.bouquet[2];run('d_mp_bouquet',()=>{T9.GN.bouquet[2]=1},()=>{T9.GN.bouquet[2]=v});v=T9.REC.lj.p;run('d_rp_lj',()=>{T9.REC.lj.p=1},()=>{T9.REC.lj.p=v});
    v=T9.BT.f.L;run('d_b_f',()=>{T9.BT.f.L=['zz']},()=>{T9.BT.f.L=v});v=T9.MK.balm.use;run('d_m_balm',()=>{T9.MK.balm.use={zz:1}},()=>{T9.MK.balm.use=v});
    v=T9.PT[3].n;run('pt_n3',()=>{T9.PT[3].n='undefined'},()=>{T9.PT[3].n=v});v=T9.PT[5].x;run('pt_z5',()=>{T9.PT[5].x=5},()=>{T9.PT[5].x=v});
    return out})()`);
  T('ตัวกันข้อมูลคงที่: จับข้อมูลเสียได้ (สุ่มตรวจ 10 ข้อ)', stat.length === 0, stat);
  T('ข้อทดสอบตัวเองผ่านทั้งหมด', (await A.ev('window.__RJ200.G.selfT().length')) === 0 && (await A.ev('window.__RJ200.selfN')) >= 800, await A.ev('window.__RJ200.G.selfT().slice(0,5)'));
  // ---------- ตัวกวาดข้อมูลทั้งเกม ----------
  const sw0 = await A.ev('(()=>{const W9=window.__RJ200.G.SW;if(!W9.ready)window.__RJ200.G.swInit();return [W9.ready,W9.n,W9.per,JSON.stringify(W9.base),Object.keys(W9.bad).length]})()'); console.log('  ตัวกวาดข้อมูล', JSON.stringify(sw0));
  T('ตัวกวาดข้อมูล: พร้อม ข้อมูลตอนเริ่มไม่มีรายการเสีย', sw0[0] === 1 && sw0[1] > 14000 && !/[1-9]/.test(sw0[3].replace(/"[^"]*":/g, '')) && sw0[4] === 0, sw0);
  const swr = await A.ev(`(()=>{const G=window.__RJ200.G,W9=G.SW;const k=Object.keys(I)[40],n0=I[k].n,z=Z[7],r0=z.r[0],sk=Object.keys(SK)[9],c0=SK[sk].cd,kk=Object.keys(KEYS)[20],a0=KEYS[kk];
    I[k].n='';z.r[0]=NaN;SK[sk].cd=Infinity;KEYS[kk]='ไม่มีคำสั่งนี้';G.swStep(W9.per+50);const bad=Object.keys(W9.bad);
    I[k].n=n0;z.r[0]=r0;SK[sk].cd=c0;KEYS[kk]=a0;const out={bad,chk:CHK.map(f=>{try{return f()}catch(e){return[]}}).flat()};/* รอบ 203: เดิมเรียกตัวตรวจตัวสุดท้ายของ CHK (ของดาวเหรินเจียน) รอบ 203 เพิ่มตัวตรวจต่อท้าย จึงเรียกทุกตัวแล้วหาข้อความแทน */Object.keys(W9.bad).forEach(q=>{delete W9.bad[q]});G.swStep(W9.per+50);out.after=Object.keys(W9.bad).length;return out})()`);
  T('ตัวกวาดข้อมูล: จับไอเทม เขต วิชา และปุ่มลัดที่เสียระหว่างเล่นได้', swr.bad.length >= 4 && swr.bad.some(x => /^ไอเทม /.test(x)) && swr.bad.some(x => /^เขต /.test(x)) && swr.bad.some(x => /^วิชา /.test(x)) && swr.bad.some(x => /^ปุ่มลัด /.test(x)) && swr.chk.some(x => /ข้อมูลเกมเสียระหว่างเล่น \d+ รายการ/.test(x)) && swr.after === 0, swr);
  await A.ev("(()=>{try{const L=JSON.parse(localStorage.getItem('ipo_bugs')||'[]');localStorage.setItem('ipo_bugs',JSON.stringify(L.filter(b=>!/ข้อมูลเกมเสียระหว่างเล่น/.test(JSON.stringify(b)))))}catch(e){}return 1})()");
  const perf = await A.ev("(()=>{const f=CHK[CHK.length-1];const t0=performance.now();for(let i=0;i<60;i++)f();const a=(performance.now()-t0)/60;const t1=performance.now();for(let i=0;i<30;i++)window.__RJ200.G.grRun(true,false);const b=(performance.now()-t1)/30;const t2=performance.now();const all=CHK.map(g=>{try{return g()}catch(e){return []}});const d=performance.now()-t2;return [Math.round(a*100)/100,Math.round(b*100)/100,Math.round(d*100)/100]})()");
  console.log('  เวลาตัวตรวจรอบ 201 ต่อครั้ง (มิลลิวินาที)', perf[0], 'ตัวซ่อม', perf[1], 'CHK ทั้งเกมหนึ่งรอบ', perf[2]); T('ตัวตรวจรอบ 201 เบา (ไม่เกิน 6 มิลลิวินาทีต่อรอบบนเครื่องทดสอบ)', perf[0] < 6 && perf[1] < 6, perf);
  await sleep(5000); c = await A.chk(); T('หลังฉีดความผิดพลาดทั้งหมด CHK กลับมาสะอาด', c.length === 0, c); let d = await A.dgh(); T('DGH สะอาด', d.length === 0, d);
  // ---------- เสียงของเมืองและจุดใหม่ ----------
  await A.ev("(S.rj200=undefined,window.__RJ200.T.D(),1)"); await A.ev(`(tele(${X0 + 300},${Y0 + 301},'t'),1)`); await sleep(6000);
  const au = await A.ev("(()=>{const AU=window.__AUDIO,z=zoneAt(S.x,S.y),b=HOOK.bedOfZ(z);return {bed:b,url:!!AU.KN.url[b&&b[0]],zbed:AU.ZBED.rj1,scn:AU.SCN.rj1&&AU.SCN.rj1.length,surf:AU.surfAt(S.x,S.y),fs:!!AU.FSURF[AU.surfAt(S.x,S.y)],role:['rjgv','rjfish','rjwell','rjreg','rjshop','rjwood','rjr1','rjr3','rjguild','rjmkt','rjbloom','rjcocoon','rjherb','rjflor','rjtail','rjmed'].map(k=>!!AU.ROLE['n_'+k]&&AU.ROLE['n_'+k].kn&&AU.ROLE['n_'+k].kn.length>0),cat:['eat','drink','scissors'].map(k=>AU.rs(k).length),reg:['rjeat','rjdrink','rjsnip'].map(k=>AU.ACTREG.includes(k)&&!!AU.PLA[k])}})()");
  console.log('  เสียงเมือง', JSON.stringify(au));
  T('เมือง: ลูปประจำเมืองโหลดจากชุดเสียง', au.bed && au.bed[0] === 'r_q9brj1_1' && au.url, au); T('เมือง: มีลูปสำรอง เสียงชีวิต และเสียงเท้า', au.zbed && au.scn >= 5 && au.surf === 'ถนนหินปูพื้น' && au.fs, au);
  T('เมือง: จุดเดิมและจุดใหม่มีเสียงประจำจุด', au.role.every(Boolean), au.role); T('เสียงใหม่ (กิน ดื่ม กรรไกร) มีไฟล์จริงและลงทะเบียนให้คนรอบตัวได้ยิน', au.cat.every(n => n > 0) && au.reg.every(Boolean), [au.cat, au.reg]);
  await A.ev("(S.f=4,1)"); const p0 = await A.st(); for (let i = 0; i < 12; i++) await A.press('up', 90); const p1 = await A.st(); T('เมือง: เดินด้วยลูกศรได้', Math.abs(p1.y - p0.y) + Math.abs(p1.x - p0.x) >= 6 && p1.z === 'rj1', [p0.x, p0.y, p1.x, p1.y]);
  await A.ev(`(tele(${X0 + 1},${Y0 + 300},'t'),S.f=6,1)`); for (let i = 0; i < 5; i++) await A.press('left', 120); for (let i = 0; i < 4; i++) await A.press('up', 120); s = await A.st(); T('เมือง: ชนขอบเมืองไม่หลุดออกนอกแผนที่', s.z === 'rj1' && s.x >= X0, s);
  const ml = await A.ev('[medLine183(),medRate183().slice(0,40)]'); T('เมือง: ตัวคูณปราณ +0%', /^ตัวคูณปราณตอนนั่งสมาธิตรงนี้ \+0%/.test(ml[0]), ml);
  // เดินอัตโนมัติไปที่ใหม่ได้ (กด M เลือก แล้ว Shift N)
  await A.play(); await A.ev(`(tele(${X0 + 300},${Y0 + 301},'t'),1)`); await A.press('m', 300); s = await A.st(); const im = (s.items || []).findIndex(x => /สมาคมการค้า/.test(x)); await A.ev(`(mn.i=${im},1)`); await A.press('enter', 300); await A.page.keyboard.press('Shift+KeyN'); await sleep(300);
  let arrived = 0; for (let i = 0; i < 80 && !arrived; i++) { await sleep(500); const q = await A.st(); arrived = Math.hypot(q.x - (X0 + 250), q.y - (Y0 + 318)) <= 3 ? 1 : 0 } T('เดินอัตโนมัติจากลานค่ายกลไปสมาคมการค้าถึง', arrived === 1, await A.st());
  await A.ev('(walk=false,1)'); await A.play();
  // ---------- สองเครื่อง ----------
  const B2 = wrap(await H.client('ทดสอบเพื่อน', 'fr@test.x')); await B2.focus();
  await B2.ev(`(window.__RJ200.T.D(),tele(${X0 + 302},${Y0 + 303},'t'),1)`); await A.ev(`(tele(${X0 + 300},${Y0 + 303},'t'),1)`); await sleep(4000);
  const seeEach = await B2.ev("(()=>{try{return Object.keys(window.__AUDIO.SPA.others||{}).length}catch(e){return -1}})()");
  const RX = "(()=>{const P=window.__AUDIO.SPA;return JSON.stringify([(P.lw||[]).length,P.cue|0,P.susp|0,P.act|0])})()"; const rx0 = await B2.ev(RX);
  await A.ev("(['eat','drink','snip','pour','coin','bell','splash','carry','paper','leaf','grind'].forEach((k,i)=>setTimeout(()=>{try{HOOK.mpAct(window.__RJ200.T.CODE[k])}catch(e){}},i*250)),1)"); await sleep(4500); const rx1 = await B2.ev(RX);
  T('สองเครื่อง: เห็นกันในเมือง', seeEach >= 1, seeEach); T('สองเครื่อง: เครื่องที่สองรับสัญญาณการกระทำรวมเสียงใหม่', rx0 !== rx1, [rx0.slice(0, 120), rx1.slice(0, 120)]);
  c = await B2.ev("window.__AUDIO.chkActRegistry?window.__AUDIO.chkActRegistry():[]"); T('ทะเบียนรหัสเสียงครบสองทาง', !c || c.length === 0, c);
  // ---------- โทรศัพท์ ----------
  const pctx = await H.mkCtx({ userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36', viewport: { width: 400, height: 800 }, hasTouch: true, isMobile: true });
  const P = wrap(await H.client('ทดสอบมือถือ', 'ph@test.x', { ctx: pctx }));
  T('โทรศัพท์: โหมดโทรศัพท์ทำงาน', (await P.ev('isMob')) === true);
  const tap = async re => P.page.evaluate(src => { const r = new RegExp(src); const b = [...document.querySelectorAll('#mobmain button,#mobctx button')].find(e => r.test(e.textContent)); if (!b) return null; b.click(); return b.textContent }, re.source);
  const btns = () => P.page.evaluate(() => [...document.querySelectorAll('#mobmain button,#mobctx button')].map(e => e.textContent));
  const waitB = async re => { for (let i = 0; i < 40; i++) { const L = await btns(); if (L.some(x => re.test(x))) return L; await sleep(200) } return btns() };
  for (let i = 0; i < 50; i++) { s = await P.st(); if (s.rj === 'world') break; await sleep(500) } let L = await waitB(/^เริ่มที่โลกคนธรรมดา/);
  T('โทรศัพท์: เมนูเลือกโลกเป็นปุ่มแตะได้ 4 ปุ่ม', L.filter(x => /^(ฟังคำอธิบาย|เริ่มที่)/.test(x)).length === 4, L.slice(0, 10));
  await tap(/^เริ่มที่โลกคนธรรมดา/); await sleep(1200); s = await P.st(); T('โทรศัพท์: แตะเลือกโลกคนธรรมดาแล้วไปถึงเมือง', s.z === 'rj1' && s.mode === 'play', s);
  let r1 = await tap(/^หมวด ตัวละคร/); await sleep(400); L = await btns(); T('โทรศัพท์: หมวดตัวละครมีปุ่มสมุดอาชีพ', !!r1 && L.some(x => /สมุดอาชีพและกิจการ/.test(x)), [r1, L.slice(0, 40)]);
  await tap(/สมุดอาชีพและกิจการ/); L = await waitB(/^กินและใช้ของในตะกร้า/); s = await P.st(); T('โทรศัพท์: สมุดอาชีพเป็นปุ่ม มีกิน กิจการ สมุดสะสม', s.mode === 'menu' && L.some(x => /^เงิน /.test(x)) && L.some(x => /^กินและใช้ของในตะกร้า/.test(x)) && L.some(x => /^เจ้ายังไม่มีกิจการ/.test(x)) && L.some(x => /^สมุดสะสม/.test(x)), L.slice(0, 8));
  await tap(/✖ ปิดเมนูนี้/); await sleep(500);
  await P.ev(`(S.rj200.reg=1,S.rj200.cash=400,S.rj200.g.grill=3,tele(${X0 + 250},${Y0 + 319},'t'),1)`); await sleep(900); await P.ev("(A.enter(),render(),renderMob(),1)"); L = await waitB(/^จดทะเบียนเปิดกิจการ/); T('โทรศัพท์: เมนูสมาคมการค้าเป็นปุ่ม', L.some(x => /^จดทะเบียนเปิดกิจการของเจ้า/.test(x)) && L.some(x => /^เดินดูกิจการของชาวเมือง/.test(x)), L.slice(0, 8));
  await tap(/^จดทะเบียนเปิดกิจการ/); L = await waitB(/^ร้านอาหารและของกิน/); await tap(/^ร้านอาหารและของกิน/); L = await waitB(/^ยกเลิก$/); T('โทรศัพท์: ช่องตั้งชื่อกิจการมีปุ่มส่งและยกเลิก', (await P.ev('mode')) === 'input' && L.some(x => /^ส่งข้อความ$/.test(x)) && L.some(x => /^ยกเลิก$/.test(x)), L.slice(0, 6));
  await P.page.fill('#in', 'ร้านมือถือ'); await tap(/^ส่งข้อความ$/); await P.idle(); await sleep(500); o = await P.rj(); T('โทรศัพท์: จดทะเบียนกิจการสำเร็จ', o.biz && o.biz.n === 'ร้านมือถือ' && o.cash === 250, [o.biz, o.cash]);
  await P.ev("(A.enter(),render(),renderMob(),1)"); L = await waitB(/^กล่องเงินของกิจการ/); await tap(/^ปลาย่างไม้ไผ่ ยังไม่ได้วาง/); L = await waitB(/^วางปลาย่างไม้ไผ่ขึ้นแผง 1 ไม้/); T('โทรศัพท์: เมนูแผงเป็นปุ่ม', L.some(x => /^วางปลาย่างไม้ไผ่ทั้งหมดในตะกร้า 3 ไม้$/.test(x)) && L.some(x => /กลับหน้ากิจการ/.test(x)), L.slice(0, 8));
  await P.idle(); await sleep(300); /* รอบ 206: รอรายการเบื้องหลังของกิจการ (ส่งข้อมูลแผงหลังจดทะเบียน ถือล็อกราว 1.2 วินาที) ก่อนแตะ เดิมแตะตรงจังหวะนั้นแล้วเกมตอบว่ากำลังทำรายการก่อนหน้าอยู่ ข้อนี้จึงตกบางครั้ง */
  await tap(/^วางปลาย่างไม้ไผ่ทั้งหมดในตะกร้า/); await P.idle(); await sleep(600); o = await P.rj(); L = await btns(); T('โทรศัพท์: วางของขึ้นแผง ปุ่มอัปเดต', o.biz.lots[0] && o.biz.lots[0].put === 3 && o.g.grill === 0 && L.some(x => /บนแผงเหลือ 3 ไม้/.test(x)), [o.biz.lots, L.slice(0, 8)]);
  await tap(/✖ ปิดเมนูนี้/); await sleep(400); for (let i = 0; i < 40 && !(hub.getAt('mapchat/rjbiz/' + (await P.ev('HOOK.vc().MP.auth.currentUser.uid'))) || {}).m; i++) await sleep(200);
  // เครื่องคอมซื้อจากร้านที่เปิดบนโทรศัพท์ และโทรศัพท์ได้ยินยอดขาย
  await A.play(); await A.ev(`(window.__RJ200.T.D(),S.rj200.reg=1,S.rj200.cash=200,window.__RJ200.BZ.mk=null,tele(${X0 + 252},${Y0 + 341},'t'),1)`); await sleep(1500); await A.press('enter', 400); s = await A.st(); if (/^ตรงนี้มีหลายอย่าง/.test(String(s.t))) { await A.ev(`(mn.i=${s.items.findIndex(t => /^คุยกับ/.test(t))},1)`); await A.press('enter', 400) }
  for (let i = 0; i < 40 && (await A.st()).rj !== 'bzk'; i++) await sleep(200); s = await A.st(); const ish = (s.items || []).findIndex(x => /ร้านมือถือ/.test(x)); T('เครื่องคอมเห็นร้านที่เปิดบนโทรศัพท์', ish >= 0, s.items);
  await A.ev(`(mn.i=${ish},1)`); await A.press('enter', 400); for (let i = 0; i < 40 && (await A.st()).rj !== 'bzv'; i++) await sleep(200); await A.press('enter', 300); await A.idle(); await sleep(300); T('เครื่องคอมซื้อจากร้านบนโทรศัพท์ได้', (await A.rj()).g.grill === 1 && (await A.rj()).cash === 176, await A.rj());
  await P.ev('(window.__RJ200.BZ.pollT=0,1)'); let got = 0; for (let i = 0; i < 40 && !got; i++) { await sleep(300); got = (await P.rj()).biz.cnt } T('โทรศัพท์: เจ้าของได้เงินจากยอดขาย', got === 1 && (await P.rj()).cash === 250 + 23, await P.rj());
  T('โทรศัพท์: ปุ่มสัมผัสมีป้ายอ่านออกเสียง', (await P.page.evaluate(() => { const b = document.querySelector('#pad [data-code="Minus"]'); return b ? b.getAttribute('aria-label') : null })) === 'ปุ่ม สมุดอาชีพและกิจการ ดาวเหรินเจียน ขีดกลาง');
  // ---------- ปิดท้าย ----------
  await sleep(4500); for (const [nm, X, re] of [['คนใหม่หนึ่ง', N1], ['คนใหม่สอง', N2], ['คนใหม่สาม', N3], ['เซฟ', A, /ค่าในเซฟผิด|ตัวกันรอบ 201|ปุ่มขีดกลางหลุด|ข้อมูลเกมเสียระหว่างเล่น|อยู่บนฟ้า|เมนูโทรศัพท์ไม่มีสมุดอาชีพ|แผงปุ่มสัมผัสไม่มี|ไม่มีคำสั่งสมุดอาชีพ|ไม่มีคู่มือ|จุดในโลกหาย|ไม่มีบทพูด|รหัสเสียงให้คนรอบตัวหาย|ป้ายเขตปลอดภัยหาย|เมนูหน้าแผงค้าง|R5FX|ซ่อม/], ['เพื่อน', B2], ['มือถือ', P]]) {
    c = (await X.chk()).filter(x => !/อสูรเดินเตร่: ตัวคิดใช้เวลา/.test(x)); T(nm + ' CHK สะอาด', c.length === 0, c); d = await X.dgh(); T(nm + ' DGH สะอาด', d.length === 0, d); const e = X.errs(re); T(nm + ' ไม่มี error นอกจากที่จงใจทำให้เสีย', e.length === 0, e.slice(0, 5)); T(nm + ' ตัวนับผิดพลาดเป็น 0', (await X.ev('window.__RJ200.err')) === 0, await X.ev('window.__RJ200.last')) }
  const bad = done('เซฟ ตัวกัน ผู้เล่นใหม่ เสียง สองเครื่อง และโทรศัพท์'); await H.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
