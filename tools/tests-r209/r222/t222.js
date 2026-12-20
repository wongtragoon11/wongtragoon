// รอบ 222: เสียงร้องของอสูรชุดใหม่ (ทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม)
// ใช้: IPO_DIR=โฟลเดอร์ที่มีไฟล์เกมและ sfx*.bin node r222/t222.js ไฟล์ใหม่ ไฟล์รอบ221
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const fs = require('fs'), path = require('path');
const FILE = process.argv[2], BASE = process.argv[3];
const man = f => { const s = fs.readFileSync(f, 'utf8'), tag = '<script type="application/json" id="sfx189">', i = s.indexOf(tag) + tag.length; return JSON.parse(s.slice(i, s.indexOf('</script>', i))) };
const fnv = b => { let h = 0x811c9dc5; for (let i = 0; i < b.length; i += 7) { h ^= b[i]; h = Math.imul(h, 16777619) } return (h >>> 0).toString(16).padStart(8, '0') };
(async () => {
  const M0 = man(BASE), M1 = man(FILE), E = M1.v222.a, D = path.dirname(FILE);
  // ---------- ก ข้อมูลในไฟล์ ----------
  const p0 = fs.readFileSync(path.join(path.dirname(BASE), 'sfx189a.bin')), p1 = fs.readFileSync(path.join(D, 'sfx222a.bin'));
  const SKIPA = !!M0.v222;/* รอบ 223: หมวด ก เทียบไฟล์รอบ 222 กับรอบ 221 เท่านั้น ถ้าไฟล์เทียบเป็นรอบ 222 ขึ้นไป (ชุดรวมของรอบหลัง) ข้ามหมวด ก หมวด ข ค ง ยังตรวจครบ */
  const newE = SKIPA ? E.map(r => M1.e.find(x => x[0] === r[3]) || [r[3]]) : M1.e.slice(M0.e.length);
  if (SKIPA) console.log('  ข้ามหมวด ก: ไฟล์เทียบมีเสียงอสูรรอบ 222 อยู่แล้ว (หมวด ก ใช้กับไฟล์รอบ 221 เท่านั้น)');
  else {
  T('ก1 ชุดเสียงประจำเป็นไฟล์ใหม่ sfx222a.bin ขนาดและค่า h ตรงรายการ', M1.packs[0].f === 'sfx222a.bin' && p1.length === M1.packs[0].n && fnv(p1) === M1.packs[0].h, M1.packs[0]);
  T('ก2 ส่วนต้นของ sfx222a.bin ตรงกับ sfx189a.bin ทุกไบต์ (เสียงเดิมไม่ขยับ)', p0.length === M1.v222.n0 && p1.subarray(0, p0.length).equals(p0));
  T('ก3 ชุดเสียงอื่นในรายการไม่เปลี่ยน', JSON.stringify(M1.packs.slice(1)) === JSON.stringify(M0.packs.slice(1)));
  T('ก4 รายการเสียงเดิมทุกตัวไม่เปลี่ยน', JSON.stringify(M1.e.slice(0, M0.e.length)) === JSON.stringify(M0.e));
  T('ก5 เสียงประจำอสูรเดิมทุกหน้าที่ไม่เปลี่ยน', Object.keys(M0.mv).every(k => Object.keys(M0.mv[k]).every(t => M1.mv[k] && M1.mv[k][t] === M0.mv[k][t])));
  const keep = k => JSON.stringify(Object.keys(M0[k]).reduce((o, x) => (o[x] = M1[k][x], o), {})) === JSON.stringify(M0[k]);
  T('ก6 ชื่อแฝง ที่มา และรายการตรวจแล้วของเดิมไม่เปลี่ยน', keep('al') && keep('by') && keep('vok'));
  const okE = E.every(r => { const [k, t, c, f] = r, e = newE.find(x => x[0] === f); return !!e && e[1] === 0 && e[2] >= p0.length && e[2] + e[3] <= p1.length && M1.al['r_' + c + '_1'] === f && M1.vok[f] && M1.vok[f][0] === t && /ชุดเสียงที่ผู้บงการส่งมา/.test(M1.by[f] || '')/* รอบ 224 เปลี่ยนข้อความที่มาของเสียงเป็นแบบนี้ */ && M1.mv[k][t] === c && ['call', 'atk', 'hurt', 'die'].includes(t) });
  T('ก7 เสียงใหม่ทุกตัวมีชื่อแฝง หน้าที่ ที่มา และตำแหน่งในไฟล์ถูกต้อง', okE && newE.length === E.length && E.length >= 100, { n: E.length });
  T('ก8 เสียงหนึ่งไฟล์มีเจ้าของเดียว', new Set(E.map(r => r[3])).size === E.length && new Set(E.map(r => r[0] + '.' + r[1])).size === E.length && new Set(E.map(r => M1.vok[r[3]][1])).size === E.length);
  T('ก9 ไม่ทับหน้าที่ที่มีเสียงประจำอยู่แล้ว', E.every(r => !(M0.mv[r[0]] && M0.mv[r[0]][r[1]])));
  }
  // ---------- ข เปิดเกมจริง ----------
  const H = await mk(FILE, {}); const A = wrap(await H.client('t222', 't222@x.th', {})); await sleep(3500);
  const J = JSON.stringify(E);
  const st = await A.ev(`(()=>{const X=window.__SFXX189,U=window.__AUDIO,K=U.KN,Q=window.__Q9MV,E=${J};
    return {ok:X.ok,miss:X.miss,f:X.man.packs[0].f,reg:E.filter(r=>K.url[r[3]]&&K.url['r_'+r[2]+'_1']===K.url[r[3]]).length,tab:E.filter(r=>Q[r[0]]&&Q[r[0]][r[1]]===r[2]).length,
     rs:E.filter(r=>{const L=U.rs(r[2]);return L.length===1&&L[0]==='r_'+r[2]+'_1'}).length,mvx:E.filter(r=>window.__MVOX[r[0]]).length,
     bad190:window.__R190?window.__R190.badMv():['ไม่มี R190'],chk191:window.__R191?window.__R191.chk():['ไม่มี R191']}})()`);
  T('ข1 โหลดชุดเสียงประจำ sfx222a.bin ก่อนเข้าเกมสำเร็จ', st.ok === 1 && !st.miss && st.f === 'sfx222a.bin', st);
  T('ข2 เสียงใหม่ทุกไฟล์อยู่ในคลังเสียง ชื่อแฝงชี้ไฟล์จริง', st.reg === E.length, st.reg);
  T('ข3 ตารางเสียงประจำอสูรในเกมมีเสียงใหม่ครบ และอสูรทุกชนิดในรายการมีอยู่จริง', st.tab === E.length && st.rs === E.length && st.mvx === E.length, st);
  T('ข4 ตัวตรวจเสียงอสูรรอบ 190 และ 191 ไม่ฟ้อง', st.bad190.length === 0 && st.chk191.length === 0, [st.bad190, st.chk191]);
  // ---------- ค เล่นจริงผ่านตัวเล่นเสียงอสูรของเกม ----------
  // ค1 จำลองการเข้าเขต: เสียงเดิมของตระกูลถอดรหัสแล้ว (mvWant ตอนเข้าเขต) แต่เสียงใหม่ยังไม่เสร็จ อสูรต้องร้องด้วยเสียงเดิมไปก่อน ไม่เงียบ
  const f1 = E.find(r => r[1] === 'call');
  await A.ev(`(()=>{const U=window.__AUDIO,v=window.__MVOX['${f1[0]}'];U.knWant(U.rs(v.call),1);return 1})()`);
  await sleep(2500);
  const fb = await A.ev(`(()=>{const U=window.__AUDIO,a='r_${f1[2]}_1',b0=!!U.KN.buf[a],q0=U.SPA.q9fb|0,fam=U.rs(window.__MVOX['${f1[0]}'].call).map(n=>U.KN.buf[n]).filter(Boolean);const ok=U.mvPlay({k:'${f1[0]}',x:S.x+3,y:S.y,vt:0},'call',{g:1,pan:0,lp:0},0);
    const on=[...U.VM.live].some(v=>v.bus==='mon'&&fam.includes(v.s.buffer));[...U.VM.live].forEach(v=>{if(v.bus==='mon')try{v.s.stop()}catch(e){}U.VM.live.delete(v)});return {b0,ok,on,q:(U.SPA.q9fb|0)-q0}})()`);
  T('ค1 ครั้งแรกที่เสียงใหม่ยังถอดรหัสไม่เสร็จ อสูรร้องด้วยเสียงเดิมของตระกูลไปก่อน ไม่เงียบ และสั่งถอดรหัสเสียงใหม่', fb.b0 === false && fb.ok === true && fb.on === true && fb.q === 1, fb);
  await A.ev(`(()=>{const U=window.__AUDIO;${J}.forEach(r=>U.knWant(['r_'+r[2]+'_1'],1));return 1})()`);
  let dec = null;
  for (let i = 0; i < 40; i++) { await sleep(500); dec = await A.ev(`(()=>{const K=window.__AUDIO.KN,E=${J},D=${JSON.stringify(newE.map(e => e[4]))};let n=0,bad=[];E.forEach((r,i)=>{const b=K.buf['r_'+r[2]+'_1'];if(b){n++;if(Math.abs(b.duration-D[i])>0.08)bad.push(r[3]+' '+b.duration.toFixed(2)+'/'+D[i])}});return {n,bad}})()`); if (dec.n === E.length) break }
  T('ค2 ถอดรหัสเสียงใหม่ได้ครบทุกไฟล์ ความยาวตรงรายการ', dec.n === E.length && dec.bad.length === 0, dec);
  // ค3 เล่นทีละหน้าที่ หยุดเสียงก่อนหน้าและเอาออกจากตัวนับ (ตัวนับของเกมนับตามเวลาจบของไฟล์ เกมจำกัดเสียงทั่วไปพร้อมกันไม่เกิน 18 เสียง)
  const pl = { n: 0, bad: [] };
  for (const r of E) {
    const q = await A.ev(`(()=>{const U=window.__AUDIO,K=U.KN;const ok=U.mvPlay({k:'${r[0]}',x:S.x+3,y:S.y,vt:0},'${r[1]}',{g:1,pan:0,lp:0},0);const b=K.buf['r_${r[2]}_1'];
      const on=[...U.VM.live].some(v=>v.bus==='mon'&&v.s&&v.s.buffer===b);[...U.VM.live].forEach(v=>{if(v.bus==='mon')try{v.s.stop()}catch(e){}U.VM.live.delete(v)});return ok&&on?1:'ok='+ok+' on='+on})()`);
    if (q === 1) pl.n++; else pl.bad.push(r[0] + '.' + r[1] + ' ' + q);
    await sleep(r[1] === 'die' ? 450 : 80);
  }
  T('ค3 อสูรทุกตัวในรายการส่งเสียงด้วยเสียงใหม่ของตัวเองจริง (เล่นผ่าน mvPlay ทีละหน้าที่)', pl.n === E.length, pl);
  const old = await A.ev(`(()=>{const U=window.__AUDIO,K=U.KN,stop=()=>[...U.VM.live].forEach(v=>{if(v.bus==='mon')try{v.s.stop()}catch(e){}U.VM.live.delete(v)});const r={};
    const test=(k,t,set)=>{stop();const L=U.rs(set);U.knWant(L,1);return L};
    r.fox=test('fox','call','dogbark');r.boar=test('boar','call','q9m5c');return r})()`);
  await sleep(2500);
  const old2 = await A.ev(`(()=>{const U=window.__AUDIO,K=U.KN,stop=()=>[...U.VM.live].forEach(v=>{if(v.bus==='mon')try{v.s.stop()}catch(e){}U.VM.live.delete(v)});const one=(k,t,L)=>{stop();const ok=U.mvPlay({k,x:S.x+3,y:S.y,vt:0},t,{g:1,pan:0,lp:0},0);const bs=L.map(n=>K.buf[n]).filter(Boolean);const on=[...U.VM.live].some(v=>v.bus==='mon'&&bs.includes(v.s.buffer));stop();return ok&&on};
    return {fox:one('fox','call',${JSON.stringify(old.fox)}),boar:one('boar','call',${JSON.stringify(old.boar)})}})()`);
  T('ค4 อสูรที่ไม่อยู่ในรายการยังใช้เสียงเดิมของตระกูล (จิ้งจอกป่า) และอสูรที่มีเสียงประจำเดิมยังใช้เสียงเดิม (หมูป่าเขี้ยวเหล็ก)', old2.fox === true && old2.boar === true && !E.some(r => r[0] === 'fox' && r[1] === 'call') && !E.some(r => r[0] === 'boar' && r[1] === 'call'), old2);
  // ---------- ง ข่าว คู่มือ ข้อความ ----------
  await sleep(6000);
  const nw = await A.ev(`(()=>{const o=NEWS.find(n=>n&&n.gd==='r222b');const top=[...NEWS].sort((a,b)=>b.id-a.id)[0];return {has:!!o,top:top&&top.gd,ok:window.__R222.nOk(),h:o&&o.h,b:o&&o.b,ids:NEWS.filter(n=>/^r22/.test(String(n.gd||''))).map(n=>n.gd+':'+n.id)}})()`);
  T('ง1 ข่าว F5 เสียงร้องอสูรรอบ 222 อยู่บนสุด เหนือข่าวเสียงแชทรอบ 222 และรอบ 221 (ข่าวส่วนถัดไปของรอบ 222 อยู่เหนือได้)', nw.has && (nw.top === 'r222b' || /^r222[c-z]$/.test(nw.top || '') || /^r2(2[3-9]|[3-9]\d)/.test(nw.top || '')/* รอบ 223: ข่าวของรอบที่ใหม่กว่าอยู่บนสุดได้ */) && nw.ok, nw);
  const BAD = new RegExp('undefined|NaN|\\[object|\\bnull\\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร|' + 'Li' + 'fe In Na' + 'ture|blood_killer');/* รอบ 257: ชื่อเกมอื่นประกอบจากชิ้นส่วน */
  T('ง2 ข้อความข่าวไม่มีคำต้องห้ามและไม่เอ่ยชื่อที่มาของเสียง (ผู้บงการสั่งไม่ต้องแสดงเครดิต)', !BAD.test(JSON.stringify([nw.h, nw.b])), nw.b);
  const gd = await A.ev(`(()=>{const G=window.__GDX||[];const e=G.find(x=>x&&x[0]==='เสียงร้องของอสูร รอบ 222');window.__GOPEN.r222b();const m={mode,t:mn&&mn.t,n:mn&&mn.items&&mn.items.length};mode='play';mn=null;return {e:!!e,g:typeof GUIDE.r222b,m}})()`);
  T('ง3 คู่มือละเอียดรอบ 222 อยู่ในคู่มือ U และเปิดได้', gd.e && gd.g === 'function' && gd.m.mode === 'menu' && /รอบ 222/.test(gd.m.t || '') && gd.m.n === 5, gd);
  T('ง4 ตัวตรวจเบื้องหลัง CHK ว่าง ตัวตรวจตอนเริ่มว่าง', (await A.chk()).length === 0 && (await A.dgh()).length === 0, [await A.chk(), await A.dgh()]);
  // ---------- จ ฉีดความผิดพลาด ----------
  const r0 = E[3];
  const fx1 = await A.ev(`(()=>{const Q=window.__Q9MV;delete Q['${r0[0]}']['${r0[1]}'];const c=window.__R222.chk();const fx=[];(window.__R5FXH||[]).forEach(h=>{try{h(fx)}catch(e){}});return {c,fx:fx.filter(x=>/^r222/.test(x[0])),back:Q['${r0[0]}']['${r0[1]}']==='${r0[2]}',c2:window.__R222.chk()}})()`);
  T('จ1 เสียงใหม่หายจากตาราง ตัวตรวจฟ้อง ตัวซ่อมใส่คืน แล้วตัวตรวจเงียบ', fx1.c.some(x => /หายจากตาราง/.test(x)) && fx1.back && fx1.fx.length === 1 && fx1.c2.length === 0, fx1);
  const fx2 = await A.ev(`(()=>{const o=NEWS.find(n=>n.gd==='r222b'),z=NEWS.find(n=>!/^r222[b-z]$/.test(String(n.gd||'')));window.__T222z=[z,z.id];z.id=o.id+7;return window.__R222.nOk()})()`);
  await sleep(3600);
  const fx2b = await A.ev(`(()=>{const ok=window.__R222.nOk();const z=window.__T222z;z[0].id=z[1];return {ok,ok2:window.__R222.nOk()}})()`);
  T('จ2 มีข่าวอื่นเลขสูงกว่า ข่าวรอบ 222 เลื่อนกลับขึ้นบนสุดเองภายใน 4 วินาที โดยไม่นับเป็นการซ่อม', fx2 === false && fx2b.ok === true && fx2b.ok2 === true, [fx2, fx2b]);
  const r1 = E[5];
  const fx3 = await A.ev(`(()=>{const M=window.__SFXX189.man,a='r_${r1[2]}_1',keep=M.al[a];M.al[a]='r_q9n2q3_1';const c=window.__R222.chk();M.al[a]=keep;const fx=[];(window.__R5FXH||[]).forEach(h=>{try{h(fx)}catch(e){}});return {c,c2:window.__R222.chk(),tab:window.__Q9MV['${r1[0]}']['${r1[1]}']}})()`);
  T('จ3 ชื่อแฝงเสียหาย ตัวตรวจฟ้องว่าข้อมูลผิด แก้คืนแล้วตัวตรวจเงียบ และตารางยังครบ', fx3.c.some(x => /ข้อมูลเสียงร้องอสูรผิด/.test(x)) && fx3.c2.length === 0 && fx3.tab === r1[2], fx3);
  await sleep(4500);
  T('จ4 จบชุด CHK ว่าง ตัวตรวจตอนเริ่มว่าง ไม่มีข้อผิดพลาดในคอนโซล', (await A.chk()).length === 0 && (await A.dgh()).length === 0 && A.errs().length === 0, [await A.chk(), A.errs().slice(0, 4)]);
  process.exit(done('r222') ? 1 : 0);
})().catch(e => { console.error('ERR', e); process.exit(2) });
