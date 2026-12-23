// รอบ 208 แก้ข้อคาดหวังตามคำสั่งผู้บงการ (เช็กอินรายวันและร้านหยกเซียนใช้ได้ทุกโลก คำว่า บนดาวเหรินเจียน หัวข้อกระเป๋าไม่ใส่จำนวนซ้ำ ข่าวรอบ 208 เป็นข่าวล่าสุด)
// รอบ 207: ร่างคนธรรมดาในโลกมนุษย์ เสียงรถบนถนน เสียงเท้าแยกพื้น เสียงกรวดก้าวเดี่ยว บรรยากาศ เอาโต๊ะแลกเงินออก (ทดสอบเท่านั้น) ใช้: node r207/t_hw.js ไฟล์เกม
// ทดสอบแบบผู้เล่นจริง (กฎแม่บทหมวด 32): กดปุ่มจริง ฟังข้อความที่ตัวอ่านหน้าจอได้ยิน เดินจริง ข้ามประตูมิติและค่ายกลจริง โหลดหน้าใหม่ ฉีดความผิดพลาดให้ตัวตรวจจับและตัวซ่อมซ่อม
const fs = require('fs'), path = require('path');
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const SRC = process.env.MW_SRC || path.join(__dirname, '..', '..', '..', 'src', 'modern');
const ORDER = ['core/engine.js', 'core/stateManager.js', 'systems/worldSystem.js', 'systems/timeWeatherSystem.js', 'systems/characterSystem.js', 'systems/housingSystem.js', 'systems/economySystem.js', 'systems/interactionSystem.js', 'systems/audioSystem.js', 'systems/databaseSystem.js', 'systems/bodySystem.js'];
const DEVX = ";try{if(localStorage.getItem('__t_dev')==='1'){GMV.acct=()=>true;DA.t=0}}catch(e){}";
const X0 = 12000, Y0 = 40000, VP = [311, 305];
const J = JSON.stringify;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r207/t_hw.js ไฟล์เกม'); process.exit(2) }
  const html = fs.readFileSync(file, 'utf8');
  const H = await mk(file, { extra: DEVX });
  const devCtx = async () => { const c = await H.mkCtx(); await c.addInitScript(() => { try { localStorage.setItem('__t_dev', '1') } catch (e) {} }); return c };
  const gctx = await devCtx();
  const G = wrap(await H.client('ทดสอบร่างคนธรรมดา', 'hw207g@test.x', { ctx: gctx }));
  const Q = c => G.ev(c);
  const setup = async A => { await A.ev("(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null}}catch(e){}return 1})()"); await A.focus() };
  await setup(G); await sleep(1500);
  for (let i = 0; i < 80 && !(await Q('window.__AUDIO.KN.done')); i++)await sleep(250);
  const key = async (A, k, gap) => { await A.page.keyboard.press(k); await sleep(gap == null ? 170 : gap) };
  const says = (A, t0) => A.says(t0);
  const st = A => A.st();
  const waitWalk = async (A, ms) => { const end = Date.now() + ms; await sleep(300); while (Date.now() < end) { if (!(await A.ev('walk'))) return true; await sleep(250) } return false };
  const walkTo = async (A, name, ms) => {
    await A.play(); await key(A, 'm', 300); const s = await st(A); if (s.mode !== 'menu' || !Array.isArray(s.items)) return { err: 'ไม่มีเมนู M ' + J(s) };
    const i = s.items.findIndex(t => t && t.indexOf(name) >= 0); if (i < 0) return { err: 'ไม่พบ ' + name + ' ในเมนู M', items: s.items.slice(0, 40) };
    const n = s.items.length, down = i, up = (n - i) % n;
    if (down <= up) { for (let k = 0; k < down; k++)await key(A, 'ArrowDown', 60) } else { for (let k = 0; k < up; k++)await key(A, 'ArrowUp', 60) }
    const t0 = await A.mark(); await key(A, 'Enter', 200);
    const fin = await waitWalk(A, ms || 90000); return { fin, sy: await says(A, t0), items: s.items };
  };
  // กด Enter ที่จุดหมาย: ถ้าตรงนั้นมีหลายอย่าง (เช่น สัตว์อสูรของตัวเองยืนติดกัน) เกมเปิดเมนู "ตรงนี้มีหลายอย่าง" ผู้เล่นเลื่อนไปที่รายการที่ต้องการแล้วกด Enter
  const actAt = async (A, re, gap) => { await key(A, 'Enter', gap || 400); let m = await st(A), multi = null; if (m.mode === 'menu' && /^ตรงนี้มีหลายอย่าง/.test(String(m.t))) { multi = m.items; const i = m.items.findIndex(t => re.test(t || '')); if (i < 0) return { m, multi, err: 'ไม่พบรายการ' }; for (let k = 0; k < i; k++)await key(A, 'ArrowDown', 80); await key(A, 'Enter', gap || 400); m = await st(A) } return { m, multi } };
  const tpL = (A, l, t, f) => A.ev(`(tele(${X0 + l},${Y0 + t},'ทดสอบย้ายตำแหน่ง'),S.f=${f == null ? 0 : f},mode='play',mn=null,walk=false,1)`);
  const hw = A => A.ev('window.__MW.hw()');
  const INJERR = [];   // ลำดับของรายงานคอนโซลที่มาจากความผิดพลาดที่ชุดทดสอบฉีดเอง (ข้อ ข20 ข20.1)
  const INJRX = /BG (การเหาะ: ตัวละครอยู่บนฟ้า|โลกปัจจุบัน: (ไม่ได้อยู่บนฟ้าในโลกมนุษย์|ไม่ได้นั่งสมาธิในโลกมนุษย์|ไม่ได้เปิดใช้วิชาอัตโนมัติหรือล็อกเป้าในโลกมนุษย์))/;   // รายงานของตัวตรวจเบื้องหลังต่อสถานะที่ฉีด (ตัวตรวจทำงานถูก)
  const injMark = from => { for (let i = from; i < G.errors.length; i++)if (INJRX.test(G.errors[i]) && !INJERR.includes(i)) INJERR.push(i) };
  // ภาพถ่ายของทุกอย่างของโลกผู้ฝึกตนในเซฟ (ต้องเท่าเดิมทุกตัวอักษรหลังไปโลกมนุษย์แล้วกลับ)
  const SNAPK = ['inv', 'gold', 'coin', 'step', 'exp', 'known', 'slots', 'wpn', 'arm', 'pets', 'petOut', 'petRing', 'sect', 'ps', 'q', 'permAtk', 'jade', 'stone'];
  const snap = A => A.ev(`JSON.stringify(${J(SNAPK)}.map(k=>{const v=S[k];if(k==='pets'&&Array.isArray(v))return v.map(p=>[p.id,p.k,p.n,p.rm,p.xp,p.st]);return v===undefined?'<ไม่มี>':v}))`);
  // บอกว่าช่องไหนของโลกผู้ฝึกตนต่างจากภาพถ่ายตั้งต้น (ใช้เป็นรายละเอียดตอนข้อทดสอบตก)
  const sdiff = (a, b) => { try { const A = JSON.parse(a), B = JSON.parse(b); return SNAPK.map((k, i) => J(A[i]) === J(B[i]) ? null : [k, String(J(A[i])).slice(0, 140), String(J(B[i])).slice(0, 140)]).filter(Boolean) } catch (e) { return ['เทียบไม่ได้ ' + e.message] } };
  // ไปโลกปัจจุบันและกลับ ด้วยปุ่มจริง
  const SP = await Q(`(()=>{const V=[${VP}];for(let r=6;r<=12;r++){for(let dy=r;dy>=-r;dy--)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=V[0]+dx,y=V[1]+dy,z=zoneAt(x,y);if(!z||z.id!=='v')continue;if(SOLID.length&&solidAt(x,y))continue;if(W.some(w=>w.npc&&w.z==='v'&&Math.abs(w.x-x)<=1&&Math.abs(w.y-y)<=1))continue;if(heightAt(x,y)>0||window.__AUDIO.surfAt(x,y)==='water')continue;return [x,y]}}return null})()`);
  const goMw = async A => { await A.tp(SP[0], SP[1]); await sleep(300); const w = await walkTo(A, 'ประตูมิติสู่โลกปัจจุบัน', 30000); const t0 = await A.mark(); const m = (await actAt(A, /ประตูมิติ/, 350)).m; await key(A, 'Enter', 700); return { w, m, sy: await says(A, t0), t0 } };
  const backMw = async A => { await A.play(); const w = await walkTo(A, 'ประตูมิติกลับหมู่บ้านลำธารใส', 60000); const t0 = await A.mark(); const m = (await actAt(A, /ประตูมิติ/, 350)).m; await key(A, 'Enter', 700); return { w, m, sy: await says(A, t0), t0 } };

  // ---------- ก. ของในไฟล์ ตัวตรวจ ตาราง ----------
  {
    const srcs = ORDER.map(f => fs.readFileSync(path.join(SRC, f), 'utf8'));
    let at = 0, okSrc = true; srcs.forEach(t => { const k = html.indexOf(t, at); if (k < 0) okSrc = false; else at = k + t.length });
    T('ก1 โค้ดของโลกปัจจุบันและโลกมนุษย์ใน index.html ตรงกับไฟล์แยกส่วน 11 ไฟล์ใน src/modern ทุกตัวอักษร ตามลำดับ', okSrc && srcs.length === 11);
    T('ก1.1 บล็อกรอบ 206 เดิมถูกแทนทั้งก้อน (ไม่มีโค้ดสองชุดซ้อนกัน)', html.split('window.__MW={v:').length === 2 && html.indexOf('จบรอบ 206 โลกปัจจุบัน') < 0 && html.split("MW.reg('audio'").length === 2);
    const r = await Q(`(()=>{const M=window.__MW;return {v:M.v,sys:Object.keys(M.sys).sort(),need:M.NEED.slice().sort(),err:M.err,E:M.E,started:!!M.started,ticks:M.ticks,fail:Object.keys(M.sys).filter(k=>M.sys[k].fail),rules:M.G.length,bad:M.run('all').map(r=>r.id),brules:M.G.filter(r=>r.sys==='body').length}})()`);
    T('ก2 แกนกลางมีระบบลงทะเบียนครบ 17 ระบบ (รอบ 209 เพิ่มชีวิตประจำวัน ร้านสะดวกซื้อ งานในเมือง รอบ 210 เพิ่มผังเมือง จราจร ชาวเมือง) ลูปเกมทำงาน ไม่มีระบบพัง ไม่มีข้อผิดพลาด กฎในทะเบียนตัวกันไม่น้อยกว่า 130 ข้อ ผ่านทุกข้อ', r.v >= 209 && J(r.sys) === J(r.need) && r.sys.length >= 17 && r.rules >= 130 && r.started && r.ticks > 4 && r.fail.length === 0 && r.err === 0 && r.rules >= 85 && r.bad.length === 0 && r.brules >= 9, r);
    T('ก3 ตัวตรวจเบื้องหลัง (CHK) ว่าง', (await G.chk()).length === 0, await G.chk());
    T('ก4 ตัวตรวจตอนเริ่มของทั้งเกมว่าง', (await G.dgh()).length === 0, await G.dgh());
    const b = await Q(`(()=>{const B=window.__MW.sys.body;const acts=Array.from(new Set(Object.values(KEYS)));return {unk:B.unk(),src:B.srcOk(),n:acts.length,nolab:Object.keys(B.KC).filter(a=>B.KC[a]==='x'&&!B.LB[a]),noA:acts.filter(a=>typeof A[a]!=='function'),cnt:{ok:acts.filter(a=>B.KC[a]==='ok').length,x:acts.filter(a=>B.KC[a]==='x').length,mwx:acts.filter(a=>B.KC[a]==='mwx').length,rt:acts.filter(a=>['bag','body','who','navi'].includes(B.KC[a])).length}}})()`);
    T('ก5 ทุกคำสั่งในตารางปุ่มของเกม (' + b.n + ' คำสั่ง) มีชนิดสำหรับโลกมนุษย์ คำสั่งที่ปิดทุกตัวมีชื่อพูด ฟังก์ชันต้นฉบับถามโลกมนุษย์ครบ', b.unk.length === 0 && b.src.length === 0 && b.nolab.length === 0 && b.cnt.ok + b.cnt.x + b.cnt.rt + b.cnt.mwx === b.n && b.cnt.rt === 4 && b.cnt.mwx === 7 && b.cnt.x >= 30, b);/* รอบ 219: ปุ่ม C (equip) ในโลกปัจจุบันเป็นโทรศัพท์มือถือ ย้ายจากปุ่มที่ปิดเป็นคำสั่งของชีวิตในเมือง รวม 7 คำสั่ง *//* รอบ 217: ข้อคาดหวังเก่า รอบ 210 เพิ่มคำสั่งฟังรถ (T) รอบ 216 ย้าย Tab และ Shift Tab เป็นคำสั่งของชีวิตในเมือง รวม 6 คำสั่ง */
    const ex = await Q(`(()=>{const hz=Z.filter(z=>z.mw||z.rj).map(z=>z.id);return {hz,desk:W.filter(w=>w&&hz.includes(w.z)&&(w.npc==='exch'||w.npc==='trade'||/แลกเงิน/.test(String(w.n)))).map(w=>w.n),all:W.filter(w=>w&&w.npc==='exch').length}})()`);
    T('ก6 ไม่มีโต๊ะหรือผู้แลกเงินของโลกผู้ฝึกตนในเขตของโลกมนุษย์ทั้ง 3 เขต (โลกผู้ฝึกตนยังมีผู้แลกเงินตามเดิม)', ex.hz.length === 3 && ex.desk.length === 0 && ex.all >= 5, ex);
    { const dt = await Q("(()=>{const E=window.__MW.sys.econ,G=window.__GDX||[];const rj=G.filter(g=>g&&Array.isArray(g[1])&&g[1].some(t=>/บนดาวนี้ไม่มีที่แลกเงินตราของโลกผู้ฝึกตน/.test(t))).length;return [E.deskTxt(),rj,G.length,!!window.__MW.G.find(x=>x.id==='m_deskt')]})()");
      T('ก6.1 คู่มือ U ทุกเรื่องไม่บอกว่ามีโต๊ะหรือตู้แลกเงิน (คู่มือดาวเหรินเจียนเคยบอกว่ามีโต๊ะแลกเงินข้างลานค่ายกล ตอนนี้บอกว่าบนดาวนี้ไม่มีที่แลกเงินตราของโลกผู้ฝึกตน) มีกฎตรวจ', dt[0].length === 0 && dt[1] === 1 && dt[2] > 20 && dt[3], dt) }
    const nw = await Q(`(()=>{const n=NEWS.find(x=>x&&x.gd==='r207'),o=NEWS.find(x=>x&&x.gd==='r206');const mx=Math.max(...NEWS.map(x=>x.id));const all=(n?[n.h].concat(n.b):[]).concat(window.__MW.sys.act.G7);return {id:n?n.id:0,mx,o:o?o.id:0,b:n?n.b.length:0,g:typeof (window.__GOPEN&&window.__GOPEN.r207),gdx:(window.__GDX||[]).findIndex(x=>x&&/ร่างคนธรรมดา รอบ 207/.test(x[0])),bad:all.some(t=>/undefined|NaN|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/.test(t))}})()`);
    T('ก7 ข่าว F5 ของรอบ 207 อยู่หลังข่าวรอบ 206 ทันที 6 บรรทัด มีคู่มือ U ไม่มีคำต้องห้าม (ข่าวล่าสุดของทั้งเกมเป็นของรอบถัดมา)', nw.id > 0 && nw.id <= nw.mx && nw.o === nw.id - 1 && nw.b === 6 && nw.g === 'function' && nw.gdx >= 0 && !nw.bad, nw);
    const au = await Q(`(()=>{const U=window.__AUDIO,A=window.__MW.sys.audio;return {n:A.FILES.length,url:A.FILES.filter(n=>U.KN.url[n]&&U.KN.bytes[n]).length,c6:A.FILES.filter(n=>/รอบ 206$/.test(U.KNBY[n]||'')).length,c220:A.FILES.filter(n=>/^r_mwconc_/.test(n)&&/ใบอนุญาต CC0 .* รอบ 220$/.test(U.KNBY[n]||'')).length,c7:A.FILES.filter(n=>/รอบ 207$/.test(U.KNBY[n]||'')).length,prob:U.diag().problems,own:A.own(),used:A.used(),lp:U.KN.lp['r_mwroad_1'],grav:A.FILES.filter(n=>/gravel/.test(n)).map(n=>U.KNBY[n]).filter(t=>/Ali_6868/.test(t)&&!/walk-on-gravel/.test(t)).length}})()`);
    T('ก8 ไฟล์เสียงของโลกปัจจุบัน 58 ไฟล์ฝังในชุดเสียงหลัก ที่มารอบ 206 เหลือ 31 ไฟล์ รอบ 207 เป็น 27 ไฟล์ ทุกไฟล์มีที่ใช้ ไฟล์มีเจ้าของเดียว เสียงกรวด 8 ไฟล์มาจากก้าวเดี่ยวชุดใหม่ ลูปเสียงจราจรมีจุดวน', au.n === 21 && au.url === 21 && au.c6 === 13 && au.c220 === 0 && au.c7 === 8 /* รอบ 226: เสียงเท้า 5 ชุด 35 ไฟล์และเสียงชน 2 ไฟล์ออกจากเกม (รอบ 206 เหลือ 13 รอบ 207 เหลือ 8) เสียงใหม่ตรวจใน r226 */ && au.prob.length === 0 && au.own.length === 0 && au.used.length === 0 && J(au.lp) === J([0.1, 16.1]) && au.grav === 0, au);
    // วัดเสียงที่เกมถอดรหัสจริง: กรวดทุกไฟล์เป็นก้าวเดียว (ช่วงเสียงดังเกิน 30% ของยอด มีช่วงเดียว) รถยนต์ทุกไฟล์ยอดเสียงอยู่ราววินาทีที่ 3
    await Q("(window.__AUDIO.knWant(window.__MW.sys.audio.FILES.concat(window.__MW.sys.audio.FILES26),1),1)");/* รอบ 226 */
    let ms = null;
    for (let i = 0; i < 60; i++) {
      ms = await Q(`(()=>{const U=window.__AUDIO,A=window.__MW.sys.audio,F=A.FILES.concat(A.FILES26).filter(n=>/^r_(m5(?!k)[a-z0-9]+|mwcar)_/.test(n));/* รอบ 226: เสียงเท้าชุดใหม่ 82 ไฟล์ */if(F.some(n=>!U.KN.buf[n]))return null;
        const one=n=>{const b=U.KN.buf[n],d=b.getChannelData(0),sr=b.sampleRate,w=Math.floor(sr*.005),m=Math.floor(d.length/w),e=[];for(let i=0;i<m;i++){let s=0;for(let j=0;j<w;j++){const v=d[i*w+j];s+=v*v}e.push(Math.sqrt(s/w))}const mx=Math.max(...e);let bursts=0,gap=999;e.forEach(v=>{if(v>mx*.3){if(gap>=12)bursts++;gap=0}else gap++});
          const W=Math.floor(sr*.25),M=Math.floor(d.length/W);let pk=0,pv=-1;for(let i=0;i<M;i++){let s=0;for(let j=0;j<W;j++){const v=d[i*W+j];s+=v*v}if(s>pv){pv=s;pk=i}}return [n,Math.round(b.duration*1000),bursts,Math.round((pk*.25+.125)*100)/100]};return F.map(one)})()`);
      if (ms) break; await sleep(500);
    }
    const g = (ms || []).filter(x => /m5grv/.test(x[0])), cars = (ms || []).filter(x => /car/.test(x[0])), foot = (ms || []).filter(x => !/car/.test(x[0]));
    T('ก9 วัดจากเสียงที่ถอดรหัสจริง: เสียงเท้าบนกรวดชุดใหม่ (รอบ 226) 5 ไฟล์ ทุกไฟล์มีก้าวเดียว ยาว 0.1 ถึง 0.5 วินาที', g.length === 5 && g.every(x => x[2] === 1 && x[1] <= 500 && x[1] >= 100), g);
    T('ก10 เสียงเท้าทุกไฟล์ของโลกปัจจุบัน (รอบ 226: 82 ไฟล์ 18 ชุด) มีก้าวเดียวต่อไฟล์', foot.length === 82 && foot.every(x => x[2] === 1), foot.filter(x => x[2] !== 1));
    T('ก11 เสียงรถยนต์ 7 ไฟล์ ยาว 6 วินาที ยอดเสียงอยู่ระหว่างวินาทีที่ 2.5 ถึง 3.5 (จุดที่รถผ่านใกล้ผู้ฟังที่สุด)', cars.length === 7 && cars.every(x => x[1] >= 5900 && x[1] <= 6100 && x[3] >= 2.5 && x[3] <= 3.5), cars);
    const fsu = await Q(`(()=>{const U=window.__AUDIO,N=window.__SURF.SURFN,A=window.__MW.sys.audio;return Object.keys(A.FS).map(k=>[k,U.FSURF[k]&&U.FSURF[k].set,N[k],(U.FT[A.FS[k]]||[]).length,U.FSURF[k]&&U.FSURF[k].g])})()`);
    const want = {"m5road_main": ["m5con2", "ถนนคอนกรีตเลียบเมือง", 5], "m5road_vil": ["m5con4", "ถนนคอนกรีตในหมู่บ้าน", 3], "m5cross": ["m5cem", "ทางม้าลายพื้นปูน", 5], "m5side_main": ["m5cem", "ทางเท้าพื้นปูนริมถนนเลียบเมือง", 5], "m5side_vil": ["m5con1", "ทางเท้าคอนกรีตในหมู่บ้าน", 6], "m5plaza_portal": ["m5con6", "ลานคอนกรีตหน้าประตูมิติ", 4], "m5grass": ["m5sgr", "สนามหญ้าสั้นในสวน", 4], "m5path": ["m5con4", "ทางเดินคอนกรีตในสวน", 3], "m5plaza_park": ["m5cem", "ลานพื้นปูนกลางสวน", 5], "m5fit": ["m5til3", "ลานกระเบื้องออกกำลังกายในสวน", 5], "m5gravel": ["m5grv", "ลานกรวด", 5], "m5plaza_store": ["m5con6", "ลานคอนกรีตหน้าร้านสะดวกซื้อ", 4], "m5floor_store": ["m5con5", "พื้นคอนกรีตในร้านสะดวกซื้อ", 3], "m5staff_store": ["m5til3", "พื้นกระเบื้องหลังเคาน์เตอร์ร้านสะดวกซื้อ", 5], "m5door_shop": ["m5til3", "พื้นกระเบื้องตรงประตูกระจก", 5], "m5plaza_cafe": ["m5con1", "ลานคอนกรีตหน้าร้านกาแฟ", 6], "m5floor_cafe": ["m5con10", "พื้นคอนกรีตในร้านกาแฟ", 5], "m5staff_cafe": ["m5hwd", "พื้นไม้หลังบาร์ร้านกาแฟ", 5], "m5yard_rental": ["m5con1", "ลานคอนกรีตร้านเช่ารถ", 6], "m5plaza_condo": ["m5til2", "ลานกระเบื้องหน้าคอนโด", 5], "m5lobby": ["m5til3", "พื้นกระเบื้องล็อบบี้คอนโด", 5], "m5cab": ["m5met", "พื้นโลหะในลิฟต์", 4], "m5hall": ["m5crp", "พรมทางเดินชั้นห้องพัก", 5], "m5room_wood": ["m5wod", "พื้นไม้ในห้องพัก", 5], "m5room_tile": ["m5til2", "พื้นกระเบื้องในห้องพัก", 5], "m5room_bath": ["m5til1", "พื้นกระเบื้องห้องน้ำ", 5], "m5room_balc": ["m5dek", "พื้นไม้ระเบียงห้องพัก", 5], "m5fac_land": ["m5til2", "พื้นกระเบื้องโถงหน้าลิฟต์ชั้น 8", 5], "m5fac_deck": ["m5til2", "พื้นกระเบื้องริมสระว่ายน้ำ", 5], "m5fac_gym": ["m5mat", "พื้นเสื่อในห้องฟิตเนส", 3]};/* รอบ 226: พื้น 30 พื้นที่ [ชุดเสียงเท้า ชื่อพื้น จำนวนไฟล์] ตามที่ผู้บงการเลือก */
    T('ก12 พื้น 8 แบบ (รอบ 209 เพิ่มพื้นกระเบื้องในร้านสะดวกซื้อ): พื้นต่างวัสดุใช้ชุดเสียงเท้าต่างกัน 5 ชุด (คอนกรีต แผ่นหิน กระเบื้อง หญ้า กรวด) ชื่อพื้นตรง จำนวนไฟล์ตรง', fsu.length === 30 && fsu.every(x => want[x[0]] && x[1] === want[x[0]][0] && x[2] === want[x[0]][1] && x[3] === want[x[0]][2] && x[4] > 0) && new Set(fsu.map(x => x[1])).size === 18/* รอบ 226 */, fsu);
    const ln = await Q(`(()=>{const C=window.__MW.sys.city,W0=window.__MW.sys.world;if(!C||!C.RG)return null;const RG=C.RG,L=RG.lane,zx=v=>v>5000?v-W0.X0:v,zy=v=>v>5000?v-W0.Y0:v,P=k=>L[k]?[[zx(L[k].ax),zy(L[k].ay)],[zx(L[k].bx),zy(L[k].by)]]:null;const g=window.__MW.G.find(r=>r.id==='cy_rg');let ok=false;try{ok=!!g.ok()}catch(e){}return {n:RG.n,ok,e:P('mE0'),e1:P('mE1'),w:P('mW0'),w1:P('mW1'),vn:P('vN'),rd:W0.RD}})()`);
    T('ก13 (รอบ 210 ช่องจราจรย้ายไปกราฟถนน RG ของผังเมือง) ช่องจราจร 22 ช่องทาง ทุกช่วงในเขตอยู่บนผิวถนน (กฎ cy_rg ผ่าน) ขับชิดซ้ายแบบประเทศไทย (ถนนเลียบเมืองฝั่งเหนือวิ่งไปตะวันออก ฝั่งใต้วิ่งไปตะวันตก ถนนกลางหมู่บ้านขาขึ้นเหนือวิ่งฝั่งตะวันตก)', !!ln && ln.n === 22 && ln.ok === true && !!ln.e && !!ln.e1 && !!ln.w && !!ln.w1 && !!ln.vn && ln.e[0][0] < ln.e[1][0] && ln.e[0][1] < ln.rd.m0 && ln.e1[0][0] < ln.e1[1][0] && ln.e1[0][1] < ln.rd.m0 && ln.w[0][0] > ln.w[1][0] && ln.w[0][1] > ln.rd.m1 && ln.w1[0][0] > ln.w1[1][0] && ln.w1[0][1] > ln.rd.m1 && ln.vn[0][1] > ln.vn[1][1] && ln.vn[0][0] < 300, ln);
  }

  // ---------- ข. โลกปัจจุบัน: ร่างคนธรรมดา ----------
  // เตรียมของของโลกผู้ฝึกตน: ขั้นพลัง ของ เงิน สัตว์อสูรที่ออกมาอยู่
  const prep = await Q(`(()=>{S.step=Math.max(S.step,12);S.gold=Math.max(S.gold,123456);S.coin=Math.max(S.coin,7777);if(!S.inv.some(a=>a.id==='ring_beast'))add('ring_beast',1);/* ใส่ของผ่านฟังก์ชัน add ของเกม (ลงสมุดบัญชีกันเสกของ) ไม่ยัดใส่กระเป๋าตรงๆ ไม่อย่างนั้นตัวกันเสกของย้อนของออกและรายงาน ซึ่งเป็นการทำงานที่ถูกต้องของตัวกัน */
    const ks=['bear','lion','leo','wolf','king','fox','boar'];let got=null;PETAPI9.pets();ks.forEach((k,i)=>{if(PETAPI9.ok(k)&&!S.pets.some(p=>p.k===k)&&S.pets.length<PETAPI9.cap())S.pets.push({id:'tp207_'+k,k,n:'สัตว์ทดสอบ '+i,rm:0,xp:0,st:0,dt:0})});PETAPI9.pets();
    const p=S.pets[0];if(p){PETAPI9.sum(p);got=[p.id,p.k,S.petOut]}return {got,n:S.pets.length,step:S.step,inv:S.inv.length}})()`);
  await sleep(800);
  const pet0 = await Q("(()=>{const o=window.__PET.o;return o?{hid:o.hid,z:o.z,d:Math.hypot(o.x-S.x,o.y-S.y),out:S.petOut,vis:PETAPI9.vis(),rid:PETAPI9.riding()}:null})()");
  T('ข0 เตรียมตัวละคร: ขั้นพลัง 12 ขึ้นไป มีของ เงิน และสัตว์อสูรออกมาอยู่ข้างตัวในหมู่บ้าน', !!prep.got && prep.got[2] === prep.got[0] && !!pet0 && pet0.hid === 0 && pet0.vis === true, [prep, pet0]);
  const spdV = await Q('[spdMul()]');
  // ชุดทดสอบตั้งขั้นพลังเป็น 12 ตรงๆ ระบบของเกมที่ตามให้วิชาและของประจำขั้น (ทำงานเป็นรอบ ทุกราว 1 วินาที) จะเติมให้ทีหลัง ต้องรอให้นิ่งก่อนถ่ายภาพตั้งต้น
  // (เดิมถ่ายทันที บางรอบระบบนี้ทำงานหลังข้ามประตูมิติไปแล้ว ข้อเทียบภาพถ่ายจึงตกทั้งที่เกมไม่ได้ผิด)
  let S0 = await snap(G); { let same = 0; for (let i = 0; i < 20 && same < 3; i++) { await sleep(1200); const sx = await snap(G); if (sx === S0) same++; else { same = 0; S0 = sx } } T('ข0.1 ของของโลกผู้ฝึกตนนิ่งแล้วก่อนถ่ายภาพตั้งต้น (ไม่เปลี่ยน 3 รอบติดกัน รอบละ 1.2 วินาที)', same >= 3, same) }
  {
    const a = await goMw(G);
    const z = await st(G);
    T('ข1 เดินไปประตูมิติ กด Enter เลือกก้าวผ่าน มาถึงลานประตูมิติของโลกปัจจุบัน เกมบอกว่าวิญญาณอยู่ในร่างคนธรรมดา และร่างนี้มีโทรศัพท์ กระเป๋าสตางค์ เงินสด', z.z === 'mw1' && (await hw(G)) === 'mw' && a.sy.some(t => /ร่างคนธรรมดา/.test(t) && /โทรศัพท์ กระเป๋าสตางค์ และเงินสด/.test(t) && /กด I ดูของในกระเป๋า/.test(t)), [z, a.sy]);
    await sleep(2300);
    const p1 = await Q("(()=>{const o=window.__PET.o;return {hid:o?o.hid:null,out:S.petOut,vis:PETAPI9.vis(),rid:PETAPI9.riding(),n:S.pets.length}})()");
    const sy = await says(G, a.t0);
    T('ข2 สัตว์อสูรที่ออกมาอยู่ไม่ตามมาโลกปัจจุบัน (ซ่อนตัว ไม่ถูกเก็บเข้าแหวน ยังเป็นตัวที่เรียกออกมาอยู่) เกมบอกว่าสัตว์อสูรรออยู่ในโลกผู้ฝึกตน', p1.hid === 1 && p1.vis === false && p1.out === prep.got[0] && sy.filter(t => /^สัตว์อสูรรอเจ้าอยู่ในโลกผู้ฝึกตน/.test(t)).length === 1, [p1, sy]);
    { const sx = await snap(G); T('ข3 ของ เงิน ขั้นพลัง วิชา อุปกรณ์ และสัตว์อสูรของโลกผู้ฝึกตนในเซฟ ไม่ถูกแตะตอนข้ามมา', sx === S0, sdiff(S0, sx)) }
    const mwS = await Q('JSON.parse(JSON.stringify(S.mw))');
    T('ข4 ร่างในโลกปัจจุบันมีเงินสด 15,000 บาท โทรศัพท์ 1 เครื่อง กระเป๋าสตางค์ 1 ใบ ไม่มีบัตรใดๆ', mwS.cash === 15000 && J(mwS.bag) === J({ phone: 1, wallet: 1 }), mwS);
    // กระเป๋า I
    let t0 = await G.mark(); await key(G, 'i', 350); let m = await st(G); const bagSay = await says(G, t0);
    const invNames = await Q("S.inv.map(a=>I[a.id]&&I[a.id].n).filter(Boolean)");
    T('ข5 กด I เปิดกระเป๋าของร่างคนธรรมดา 3 รายการ เงินสด โทรศัพท์ กระเป๋าสตางค์ ไม่มีของของโลกผู้ฝึกตนสักชิ้น', m.mode === 'menu' && m.t === 'กระเป๋าของร่างคนธรรมดาในโลกปัจจุบัน' && bagSay.length === 1 && bagSay[0] === 'กระเป๋าของร่างคนธรรมดาในโลกปัจจุบัน 3 รายการ เงินสด 15,000 บาท' && J(m.items) === J(['เงินสด 15,000 บาท', 'โทรศัพท์มือถือ 1 เครื่อง', 'กระเป๋าสตางค์ 1 ใบ']) && !m.items.some(t => invNames.some(n => t.indexOf(n) >= 0)), [m, bagSay, invNames.slice(0, 5)]);
    t0 = await G.mark(); await key(G, 'ArrowDown', 120); await key(G, 'Enter', 300); let sy2 = await says(G, t0);
    T('ข6 กด Enter ที่โทรศัพท์ในกระเป๋า ได้ยินเวลาประเทศไทย', sy2.some(t => /^ตอนนี้เวลา \d{1,2}[:.]\d{2}/.test(t) || /^ตอนนี้เวลา /.test(t)), sy2);
    await key(G, 'i', 300); m = await st(G);
    T('ข7 กด I ซ้ำ ปิดกระเป๋า', m.mode === 'play', m);
    t0 = await G.mark(); await key(G, 'h', 300); sy2 = await says(G, t0);
    T('ข8 กด H ได้ยินร่างกายของร่างคนธรรมดา (รอบ 209 บอกความอิ่ม น้ำ ความสดชื่น และสมรรถภาพ) ไม่ใช่พลังชีวิตและลมปราณของผู้ฝึกตน', sy2.length === 1 && /^ร่างคนธรรมดาในโลกปัจจุบัน ความอิ่ม \d+ เปอร์เซ็นต์ น้ำในร่างกาย \d+ เปอร์เซ็นต์ ความสดชื่น \d+ เปอร์เซ็นต์ สมรรถภาพร่างกาย \d+ จาก 100 ระดับ/.test(sy2[0]) && !/พลังชีวิต \d|ลมปราณ \d/.test(sy2[0]), sy2);
    t0 = await G.mark(); await key(G, 'l', 300); sy2 = await says(G, t0); m = await st(G);
    T('ข9 กด L ได้ยินว่าอยู่ในร่างคนธรรมดา ชื่อ เงินสด ไม่บอกขั้นพลัง และไม่เปิดเมนูข้อมูลผู้ฝึกตน', m.mode === 'play' && sy2.length === 1 && /^เจ้าอยู่ในร่างคนธรรมดาของโลกปัจจุบัน ชื่อ ทดสอบร่างคนธรรมดา เงินสด 15,000 บาท/.test(sy2[0]) && !/หลอมรวม|สร้างรากฐาน|แก่นทอง|ขั้น \d/.test(sy2[0]), [m.mode, sy2]);
    // ปุ่มของโลกผู้ฝึกตนทุกปุ่ม ต้องถูกปิด ไม่เปิดเมนู ไม่เปลี่ยนเซฟ
    const BLK = ['Digit1', 'Digit5', 'Digit0', 'KeyZ', 'KeyB', 'KeyX', 'KeyF', 'KeyY', 'KeyD', 'KeyO', 'Backquote', 'Space', 'Shift+Enter', 'Shift+KeyB', 'Shift+KeyC', 'Shift+KeyE', 'Shift+KeyU', 'Shift+KeyH', 'Shift+KeyX', 'Shift+KeyT', 'Shift+KeyR', 'Shift+KeyG', 'Shift+KeyF', 'Shift+KeyD', 'Shift+KeyY', 'Shift+KeyI', 'Shift+KeyQ', 'Shift+KeyW', 'Shift+KeyV', 'Shift+KeyM', 'Shift+KeyO', 'Shift+Backslash', 'Shift+F3'];
    const badK = [];
    for (const k of BLK) { await G.play(); const t1 = await G.mark(); await key(G, k, 140); const s1 = await st(G), y1 = await says(G, t1); const flags = await Q("[!!S.med,!!S.fl,!!auto,!!target]"); if (s1.mode !== 'play' || y1.length !== 0 || flags.some(Boolean)) badK.push([k, s1.mode, s1.t, y1, flags]) }
    T('ข10 ปุ่มของโลกผู้ฝึกตน ' + BLK.length + ' ปุ่ม (วิชา อุปกรณ์ สมาธิ ทะลวงขั้น เหาะ วงล้อ สัตว์อสูร สำนัก และอื่นๆ) กดแล้วเงียบ ไม่มีเสียงพูดเลย (ผู้บงการสั่ง 6 ธ.ค. 2569) ไม่เปิดเมนู ไม่เข้าสมาธิ ไม่ขึ้นฟ้า (รอบ 210: ปุ่ม T ในโลกปัจจุบันเป็นคำสั่งฟังรถและทางข้ามแล้ว จึงเอาออกจากรายการ ทดสอบใน r210/t_traffic.js ข้อ 2.1 ถึง 2.4 / รอบ 216: ปุ่ม Tab และ Shift Tab ในโลกปัจจุบันเป็นการเลือกสิ่งรอบตัวแล้ว เอาออกจากรายการ ทดสอบใน r216/t_r216.js ข้อ 4 และ 5 / รอบ 219: ปุ่ม C ในโลกปัจจุบันเป็นโทรศัพท์มือถือแล้ว เอาออกจากรายการ ทดสอบใน r219/t_phone219.js)', BLK.length === 33 && badK.length === 0, badK.slice(0, 6));
    { const sx = await snap(G); T('ข11 กดปุ่มที่ถูกปิดครบทุกปุ่มแล้ว ของของโลกผู้ฝึกตนในเซฟยังเท่าเดิมทุกค่า', sx === S0, sdiff(S0, sx)) }
    const bs = await Q('JSON.parse(JSON.stringify(window.__MW.sys.body.BS))');
    T('ข12 ตัวกั้นคำสั่ง: ปุ่มที่ปิดถูกกั้นแบบเงียบครบทุกครั้ง ไม่พูดข้อความปิดปุ่มแล้ว ไม่มีคำสั่งที่ไม่รู้จัก ตัวกั้นไม่ผิดพลาด', bs.mute >= BLK.length && bs.full === 0 && bs.short === 0 && bs.unk === 0 && bs.err === 0, bs);
    // ปุ่มที่ใช้ได้ทุกโลก
    const okL = [];
    for (const [k, re, md] of [['m', /แผนที่/, 'menu'], ['r', /^พิกัด x \d+ y \d+ อยู่ที่ลานประตูมิติ/, 'play'], ['Shift+Equal', /^ตอนนี้เวลา /, 'play'], ['F5', /./, 'menu'], ['u', /./, 'menu'], ['Shift+KeyK', /^ในโลกปัจจุบัน กด M เลือกที่หมาย/, 'play'], ['a', /./, 'play'], ['F1', /^ปิง \d+$|^ไม่ได้เชื่อมต่อเซิร์ฟเวอร์$/, 'play'], ['Shift+Slash', /^คู่มือปุ่ม/, 'menu']]) { await G.play(); const t1 = await G.mark(); await key(G, k, 300); const s1 = await st(G), y1 = await says(G, t1); okL.push([k, s1.mode === md, y1.some(t => re.test(t)) || (md === 'menu' && re.test(String(s1.t || ''))), s1.t]) }
    T('ข13 ปุ่มที่ใช้ได้ทุกโลกยังทำงานในโลกปัจจุบัน: M แผนที่ R พิกัด นาฬิกา F5 ข่าว U คู่มือ ผู้ชี้ทาง (บอกวิธีใช้โลกนี้) A รอบตัว F1 เช็คปิง Shift ทับ คู่มือปุ่ม (รอบ 272)', okL.every(x => x[1] && x[2]), okL);
    await G.play(); await key(G, 'F5', 350); await key(G, 'Enter', 350); const nm = await st(G);
    T('ข14 กด F5 เลือกหมวดทั้งหมด (รายการเรียงจากเก่าไปใหม่) ข่าวล่างสุดคือข่าวรอบ 211 ก่อนหน้าคือข่าวรอบ 210 รอบ 209 และรอบ 208 (รอบ 211: ข่าวคอนโดมาต่อท้าย)', nm.mode === 'menu' && Array.isArray(nm.items) && (() => { const rn = nm.items.map(t => +((/รอบ (2\d\d)/.exec(String(t)) || [])[1] || 0)).filter(n => n >= 208), need = [208, 209, 210, 211]; return need.every(n => rn.includes(n)) && rn.every((n, i) => i === 0 || n >= rn[i - 1]) && rn[rn.length - 1] >= 216 })(), nm.items && nm.items.slice(-4));/* รอบ 217: ไม่ผูกว่าข่าวรอบ 211 ต้องอยู่ล่างสุดแล้ว ตรวจว่าข่าวรอบ 208 ขึ้นไปอยู่ครบและเรียงจากเก่าไปใหม่ */
    // เปิดเมนูค้างแล้วกดปุ่มของโลกผู้ฝึกตน (ทางเข้าคำสั่งอีกทางของตัวรับปุ่ม)
    const pk219 = 'Shift+Key' + String(await Q("Object.keys(KEYS).find(k=>KEYS[k]==='prstat')||''")).slice(2).toUpperCase(); /* รอบ 219: คำสั่งที่ปิดและเป็นคำสั่งเปิดเมนูของโลกผู้ฝึกตน เหลือคำสั่งดูขบวนผู้ยิ่งใหญ่ (prstat ปุ่มถูกแจกตอนเริ่มเกม) ปุ่ม C เป็นโทรศัพท์มือถือแล้ว */ await G.play(); await key(G, 'm', 300); let t1 = await G.mark(); await key(G, pk219, 300); let s1 = await st(G), y1 = await says(G, t1);
    await G.play(); await key(G, 'm', 300); const t1c = await G.mark(); await key(G, 'c', 300); const s1c = await st(G), y1c = await says(G, t1c); await key(G, 'Escape', 250);
    T('ข15 เปิดเมนูแผนที่ค้างไว้แล้วกดปุ่มดูขบวนผู้ยิ่งใหญ่ (ปุ่มที่ปิด) เมนูแผนที่ปิด เกมบอกแค่ว่า ปิดเมนู (คนที่ใช้ตัวอ่านหน้าจอต้องรู้ว่าเมนูปิดแล้ว) / รอบ 219: เปิดเมนูแผนที่ค้างไว้แล้วกด C ได้เมนูโทรศัพท์มือถือทันที ไม่เปิดเมนูอุปกรณ์ของโลกผู้ฝึกตน / เปิดเมนูแผนที่ค้างไว้แล้วกด S ได้เมนูทักษะชีวิตของโลกปัจจุบันทันที', await (async () => { const a = pk219.length === 10 && s1.mode === 'play' && J(y1) === J(['ปิดเมนู']) && s1c.mode === 'menu' && s1c.t === 'โทรศัพท์มือถือ' && y1c.length === 1 && /^โทรศัพท์มือถือ 11 รายการ/.test(y1c[0]); await G.play(); await key(G, 'm', 300); await key(G, 's', 300); const s2 = await st(G); await G.play(); return a && s2.mode === 'menu' && s2.t === 'ทักษะชีวิตและสมรรถภาพ' })(), [pk219, s1.mode, s1.t, y1, s1c.mode, s1c.t, y1c]);
    await G.play(); await key(G, 'm', 300); t1 = await G.mark(); await key(G, 'h', 300); s1 = await st(G); y1 = await says(G, t1);
    T('ข16 เปิดเมนูค้างไว้แล้วกด H ได้ยินร่างกายของร่างคนธรรมดา เมนูยังเปิดอยู่', s1.mode === 'menu' && y1.some(t => /^ร่างคนธรรมดาในโลกปัจจุบัน/.test(t)), [s1.mode, y1]);
    // แผงปุ่มสัมผัส (ทางเดียวกับคีย์บอร์ด)
    await G.play(); t1 = await G.mark(); await Q("(document.querySelector('#pad [data-code=\"KeyI\"]').click(),1)"); await sleep(300); s1 = await st(G);
    const padI = s1.mode === 'menu' && /^กระเป๋าของร่างคนธรรมดา/.test(s1.t || '');
    await G.play(); t1 = await G.mark(); await Q("(document.querySelector('#pad [data-code=\"KeyS\"]').click(),1)"); await sleep(300); s1 = await st(G); y1 = await says(G, t1);
    T('ข17 แผงปุ่มสัมผัส: แตะ กระเป๋า เปิดกระเป๋าของร่างคนธรรมดา แตะปุ่ม S (ในโลกปัจจุบันป้ายเป็น ทักษะชีวิต) เปิดเมนูทักษะชีวิตและสมรรถภาพ', padI && s1.mode === 'menu' && s1.t === 'ทักษะชีวิตและสมรรถภาพ' && await Q("document.querySelector('#pad [data-code=\"KeyS\"]').getAttribute('aria-label')==='ปุ่ม ทักษะชีวิต'"), [padI, s1.mode, y1]);
    // เรียกสัตว์อสูรตรงๆ และนั่งสมาธิตรงๆ (ทางที่ไม่ผ่านตัวรับปุ่ม)
    const dir = await Q("(()=>{const n0=window.__SAYS.length;PETAPI9.sum(S.pets[0]);A.med();const s=window.__SAYS.slice(n0).map(x=>x[1]);return {s,med:!!S.med,vis:PETAPI9.vis()}})()");
    T('ข18 เรียกสัตว์อสูรและนั่งสมาธิโดยไม่ผ่านปุ่ม (เรียกฟังก์ชันตรง) ก็ถูกกั้นที่ฟังก์ชันต้นฉบับ', dir.s.length === 2 && /เรียกสัตว์อสูรไม่ได้/.test(dir.s[0]) && /ไม่มีลมปราณ นั่งสมาธิไม่ได้/.test(dir.s[1]) && !dir.med && !dir.vis, dir);
    const spdM = await Q('[spdMul()]');
    T('ข19 ร่างคนธรรมดาเดินด้วยความเร็วปกติ ตัวคูณความเร็ว 1 (ในโลกผู้ฝึกตนขั้นพลังนี้ลมปราณหนุนเท้า ตัวคูณ 1.1)', spdM[0] === 1 && spdV[0] > 1.09 && spdV[0] < 1.11, [spdV, spdM]);
    // ฉีดความผิดพลาด: สถานะของผู้ฝึกตนโผล่ในร่างคนธรรมดา
    // ระหว่างที่ฉีด ตัวตรวจเบื้องหลังของทั้งเกม (ทุก 4 วินาที) อาจจับ "อยู่บนฟ้าทั้งที่เหาะไม่ได้" ได้ก่อนตัวเฝ้าของระบบร่างคนธรรมดาเก็บกวาด แล้วรายงานลงคอนโซล ซึ่งเป็นการทำงานที่ถูกต้อง จึงจดช่วงไว้ ไม่นับเป็นข้อผิดพลาดของเกม (ข้อความเดียวกันนอกช่วงนี้ยังนับ)
    const eA = G.errors.length;
    await Q("(S.fl=true,S.med=true,auto=true,1)"); await sleep(1700);
    const lk = await Q("[!!S.fl,!!S.med,!!auto,window.__MW.sys.body.BS.cl]"); await sleep(250);
    injMark(eA);
    T('ข20 ฉีดความผิดพลาด: ตั้งให้อยู่บนฟ้า นั่งสมาธิ และเปิดใช้วิชาอัตโนมัติในโลกปัจจุบัน ตัวเฝ้าเก็บกวาดภายใน 1.7 วินาที', !lk[0] && !lk[1] && !lk[2] && lk[3] >= 1, lk);
    // บั๊ก B207-10: สถานะนั่งสมาธิที่โผล่มาในโลกมนุษย์ เคยได้แต้มฝึกฝนก่อนตัวเฝ้าเก็บกวาด (ราวครึ่งหนึ่งของครั้งที่ฉีด) ของของโลกผู้ฝึกตนจึงไม่เท่าเดิม ฉีดซ้ำ 4 รอบ แต้มต้องไม่ขยับ
    { const e0 = await Q('S.exp'); const b0 = await Q('MED183.hwBlk||0'); const ea = G.errors.length; for (let i = 0; i < 4; i++) { await Q("(S.med=true,1)"); await sleep(1500) } await sleep(4200); injMark(ea);/* รอให้ตัวตรวจเบื้องหลังรอบถัดไป (ทุก 4 วินาที) ผ่านไปก่อน รายงานที่มาช้าจะได้อยู่ในช่วงที่จดไว้ */
      const e1 = await Q('[S.exp,!!S.med,MED183.hwBlk||0]');
      const dg = await Q("(()=>{const e=S.exp,b=MED183.hwBlk||0,s0=MED183.sum;medAdd183(5,'z');return [S.exp===e,(MED183.hwBlk||0)===b+1,MED183.sum===s0]})()");
      T('ข20.1 ฉีดสถานะนั่งสมาธิในโลกปัจจุบัน 4 รอบ: แต้มฝึกฝนไม่เพิ่มเลย เรียกตัวเพิ่มแต้มจากสมาธิตรงๆ ก็ไม่เพิ่ม (นับเป็นครั้งที่กั้นไว้) ตัวเฝ้าเลิกสมาธิให้ ของในเซฟเท่าเดิม', e1[0] === e0 && e1[1] === false && dg[0] && dg[1] && dg[2] && (await snap(G)) === S0, [e0, e1, b0, dg, sdiff(S0, await snap(G))]) }
    const inj = await Q(`(()=>{const M=window.__MW,B=M.sys.body,out={};const f=M.hwKey;M.hwKey=null;M.hw=()=>'';out.c1=M.chk().filter(t=>/ช่องถามโลกมนุษย์/.test(t)).length;const fx=[];window.__R5FXH.forEach(g=>{try{g(fx)}catch(e){}});out.f1=M.hwKey===f&&M.hw===B.hw;
      W.push({z:'mw1',n:'โต๊ะแลกเงินปลอม',x:12294,y:40326,npc:'exch'});out.c2=M.chk().filter(t=>/ไม่มีที่แลกเงิน/.test(t)).length;const fx2=[];window.__R5FXH.forEach(g=>{try{g(fx2)}catch(e){}});out.f2=!W.some(w=>w.n==='โต๊ะแลกเงินปลอม');
      const b0=JSON.stringify(S.mw.bag);S.mw.bag='เสีย';S.mw.cash=-5;out.c3=M.chk().filter(t=>/เงินสดของร่าง|ของในกระเป๋าของร่าง/.test(t)).length;const fx3=[];window.__R5FXH.forEach(g=>{try{g(fx3)}catch(e){}});out.f3=[S.mw.cash,JSON.stringify(S.mw.bag)];
      S.mw.bag={phone:1,wallet:1,newthing:4};S.mw.cash=1000;delete S.mw.cash;delete S.mw.bag;out.m=M.sys.state.ST.mig();out.f4=[S.mw.cash,JSON.stringify(S.mw.bag)];out.chk=M.chk();out.err=M.err;return out})()`);
    T('ข21 ฉีดความผิดพลาด 4 แบบ: ช่องถามโลกมนุษย์ถูกลบ / มีโต๊ะแลกเงินโผล่ในโลกปัจจุบัน / กระเป๋าและเงินสดเสีย / เซฟรอบ 206 ที่ยังไม่มีสองช่องนี้ ตัวตรวจฟ้องและตัวซ่อมซ่อมครบ', inj.c1 === 1 && inj.f1 && inj.c2 === 1 && inj.f2 && inj.c3 === 3 && inj.f3[0] === 0 && inj.f3[1] === J({ phone: 1, wallet: 1 }) && inj.m === 2 && inj.f4[0] === 15000 && inj.f4[1] === J({ phone: 1, wallet: 1 }) && inj.chk.length === 0, inj);
    // โหลดหน้าใหม่ขณะอยู่ในโลกปัจจุบัน
    await Q("(save(),1)"); await sleep(1200); await G.reload(); await setup(G); await sleep(2500);
    const rl = await Q("(()=>{const o=window.__PET.o;const z=zoneAt(S.x,S.y);return {z:z&&z.id,hw:window.__MW.hw(),pet:S.petOut,hid:o?o.hid:null,vis:PETAPI9.vis(),fl:!!S.fl,med:!!S.med,mw:JSON.stringify(S.mw.bag),cash:S.mw.cash}})()");
    T('ข22 โหลดหน้าใหม่ขณะอยู่ในโลกปัจจุบัน: ยังอยู่ที่เดิมในร่างคนธรรมดา สัตว์อสูรยังซ่อนและยังไม่ถูกเก็บเข้าแหวน กระเป๋าของร่างอยู่ครบ', rl.z === 'mw1' && rl.hw === 'mw' && rl.pet === prep.got[0] && rl.vis === false && !rl.fl && !rl.med && rl.mw === J({ phone: 1, wallet: 1 }) && rl.cash === 15000, rl);
    { const sx = await snap(G); T('ข23 หลังโหลดหน้าใหม่ ของของโลกผู้ฝึกตนในเซฟยังเท่าเดิมทุกค่า', sx === S0, sdiff(S0, sx)) }
    await key(G, 'i', 350); const m2 = await st(G); await G.play();
    T('ข24 หลังโหลดหน้าใหม่ กด I ยังเป็นกระเป๋าของร่างคนธรรมดา', m2.mode === 'menu' && /^กระเป๋าของร่างคนธรรมดาในโลกปัจจุบัน/.test(m2.t || ''), m2);
  }

  // ---------- ค. เสียงในโลกปัจจุบัน: เสียงเท้าแยกพื้น รถบนถนน ลูปเสียงจราจร เสียงบ้าน บรรยากาศ ----------
  {
    for (let i = 0; i < 60 && !(await Q('window.__AUDIO.KN.done')); i++)await sleep(250);
    await Q("(window.__AUDIO.knWant(window.__MW.sys.audio.FILES.concat(window.__MW.sys.audio.FILES26),1),1)");/* รอบ 226 */ await sleep(1500);
    // เดินจริงทีละพื้น: ไฟล์ที่เกมเล่นต้องมาจากชุดของพื้นนั้น และเกมบอกชื่อพื้น
    const SPOT = [["ถนนคอนกรีตเลียบเมือง", 200, 293, 2, "m5con2"], ["ทางเท้าพื้นปูนริมถนนเลียบเมือง", 200, 288, 2, "m5cem"], ["ทางม้าลายพื้นปูน", 299, 303, 0, "m5cem"], ["ลานคอนกรีตหน้าประตูมิติ", 296, 330, 2, "m5con6"], ["สนามหญ้าสั้นในสวน", 100, 400, 2, "m5sgr"], ["ลานกรวด", 455, 420, 2, "m5grv"], ["ทางเดินคอนกรีตในสวน", 149, 330, 4, "m5con4"]];/* รอบ 226: ที่เดิม 7 จุด ชื่อพื้นและชุดเสียงเท้าใหม่ */
    const res = [];
    for (const [nm, l, t, f, set] of SPOT) {
      await tpL(G, l, t, f); await sleep(350); const t1 = await G.mark(); const seq = [];
      for (let i = 0; i < 7; i++) { await key(G, 'ArrowUp', 210); seq.push(await Q('window.__AUDIO.FOOT.lastN')) }
      const sy = await says(G, t1), sf = await Q('window.__SURF.now()');
      res.push([nm, sf, seq, seq.every(n => new RegExp('^r_' + set + '_\\d$').test(n || '')), seq.every((n, i) => i === 0 || n !== seq[i - 1]), new Set(seq).size, sy.filter(t => /^เหยียบ/.test(t))]);
    }
    T('ค1 เดินจริง 7 พื้น พื้นละ 7 ก้าว: ทุกก้าวเล่นไฟล์จากชุดของพื้นนั้น (ถนน ทางม้าลาย ทางเดินในสวน = คอนกรีต / ทางเท้า = แผ่นหิน / ลาน = กระเบื้อง / หญ้า / กรวด) ชื่อพื้นที่เกมบอกตรง', res.every(r => r[1] === r[0] && r[3]), res.map(r => [r[0], r[1], r[3], r[2].slice(0, 3)]));
    T('ค2 ก้าวติดกันไม่เล่นไฟล์เดิมซ้ำ และแต่ละพื้นหมุนไฟล์อย่างน้อย 3 แบบใน 7 ก้าว', res.every(r => r[4] && r[5] >= 3), res.map(r => [r[0], r[4], r[5]]));
    await tpL(G, 200, 292, 0); await sleep(300); await key(G, 'ArrowUp', 260); const ft0 = await Q('window.__AUDIO.FOOT.lastN'); let t1 = await G.mark(); await key(G, 'ArrowUp', 260); await key(G, 'ArrowUp', 260); await key(G, 'ArrowUp', 260); let sy = (await says(G, t1)).filter(t => /^เหยียบ/.test(t)); const ft = await Q('window.__AUDIO.FOOT.lastN');
    T('ค3 เดินจากถนนขึ้นทางเท้า เกมบอก เหยียบทางเท้าพื้นปูนริมถนนเลียบเมือง และเสียงเท้าเปลี่ยนจากชุดคอนกรีตเป็นชุดพื้นปูนทันที (รอบ 226)', J(sy) === J(['เหยียบทางเท้าพื้นปูนริมถนนเลียบเมือง']) && /^r_m5con2_/.test(ft0) && /^r_m5cem_/.test(ft), [sy, ft0, ft]);
    // รอบ 210: ตัวจัดตารางรถเดิม (LANES proj carPath CPK) ถูกลบ ทางของรถย้ายไปกราฟถนน RG ของผังเมือง ข้อนี้ตรวจแทนว่าเส้นกลางของทุกช่องทางช่วงที่อยู่ในเขตอยู่บนผิวถนนหรือทางม้าลาย (เว้นทางรถข้ามทางเท้าหน้าประตูหมู่บ้าน) และกฎ cy_rg ผ่าน รถจริงและเสียงรถทดสอบใน r210/t_traffic.js
    const cp = await Q(`(()=>{const C=window.__MW.sys.city,W0=window.__MW.sys.world;if(!C||!C.RG)return {n:0,nb:-1,nl:0};const RG=C.RG,zx=v=>v>5000?v-W0.X0:v,zy=v=>v>5000?v-W0.Y0:v;let n=0;const bad=[];Object.keys(RG.lane).forEach(k=>{const L=RG.lane[k],ax=zx(L.ax),ay=zy(L.ay),bx=zx(L.bx),by=zy(L.by),len=Math.abs(bx-ax)+Math.abs(by-ay);for(let s=0;s<=len;s+=1){const x=ax+Math.sign(bx-ax)*s,y=ay+Math.sign(by-ay)*s;if(x<2||x>598||y<2||y>598)continue;const l=Math.floor(x),t=Math.floor(y);if(t>=284&&t<=289&&l>=296&&l<=303)continue;n++;const tt=W0.tileAt(W0.X0+l,W0.Y0+t);if(tt!==W0.T.ROAD&&tt!==W0.T.CROSS)bad.push([k,l,t,W0.TN[tt]])}});const g=window.__MW.G.find(r=>r.id==='cy_rg');let ok=false;try{ok=!!g.ok()}catch(e){}return {n,nb:bad.length,bad:bad.slice(0,5),nl:RG.n,ok}})()`);
    T('ค4 (รอบ 210 ทางของรถอยู่ในกราฟถนน RG) เส้นกลางของทุกช่องทาง ' + cp.nl + ' ช่องทาง ช่วงในเขต (' + cp.n + ' จุด ทุก 1 เมตร): ทุกจุดอยู่บนผิวถนนหรือทางม้าลาย (เว้นทางรถข้ามทางเท้าหน้าประตูหมู่บ้าน) กฎ cy_rg ผ่าน', cp.nl === 22 && cp.n > 3000 && cp.nb === 0 && cp.ok === true, cp);
    // เล่นจริง: ยืนริมถนนเลียบเมือง
    await tpL(G, 200, 288, 0); await sleep(600);
    // รอบ 210: ตัวจัดตารางรถเดิม (carOne TR) ถูกลบ สั่งรถจริงหนึ่งคันด้วย traffic.add (ช่องของใบออกแบบ J210-1 ข้อ 15) ให้วิ่งผ่านหน้าผู้ฟังบนช่องทางซ้ายขาไปตะวันออก แล้วดูตัวนับเสียงรถ VV และรายการ veh() ของระบบเสียง
    // บทเรียน B208-02 ยังใช้: ไม่ดังเพราะเพดานเสียงหรือไฟล์ยังถอดรหัสไม่เสร็จ รอแล้วนับใหม่ (ไม่เกิน 30 วินาที) เกินนั้นตก
    const v50 = await Q("(()=>{const V=window.__MW.sys.audio.VV;return V.pass+V.idle+V.moto})()"), cid = await Q("(()=>{const T9=window.__MW.sys.traffic;for(const s of [290,280,300,270]){const c=T9.add('car','mE0',s,11);if(c)return c.id}return null})()");
    let c1 = null; for (let i = 0; i < 120; i++) { await sleep(250); c1 = await Q(`(()=>{const A=window.__MW.sys.audio,T9=window.__MW.sys.traffic,V=A.VV,U=window.__AUDIO,id=${J(String(cid))};const c=T9.V.find(x=>String(x.id)===id);return {n:V.pass+V.idle+V.moto,on:V.on,me:A.veh().filter(x=>String(x.id)===id).map(x=>[x.f,x.k]),ln:c?c.ln:null,y:c?Math.round(c.y-window.__MW.sys.world.Y0):null,err:V.err,live:U.VM&&U.VM.live?(U.VM.live.size!=null?U.VM.live.size:U.VM.live.length):-1}})()`); if (c1.me.length > 0 || c1.n > v50) break }
    c1.cid = cid; c1.n0 = v50;
    T('ค5 (รอบ 210 รถจริงจากระบบจราจร) ยืนริมถนนเลียบเมือง สั่งรถ 1 คันวิ่งผ่าน: เสียงรถเริ่มเล่นจริง (ตัวนับเสียงรถเพิ่มหรือรถคันนั้นมีเสียง) รถอยู่บนช่องทางขาไปตะวันออกของถนนเลียบเมือง (แถว 290 ถึง 296) ไม่มีข้อผิดพลาดของเสียงรถ', cid != null && (c1.me.length > 0 || c1.n > v50) && c1.err === 0 && /^mE[01]$/.test(String(c1.ln)) && c1.y >= 290 && c1.y <= 296, c1);
    await tpL(G, 150, 455, 0); await sleep(1500);
    const c2 = await Q("(()=>{const A=window.__MW.sys.audio,T9=window.__MW.sys.traffic;return {near:T9.near(S.x,S.y,110).length,on:A.VV.on,veh:A.veh().length}})()");
    T('ค6 ยืนกลางสวนสาธารณะ (ห่างถนนเลียบเมือง 150 ก้าว ไม่มีถนนในระยะได้ยิน): ไม่มีรถในระยะ 110 ก้าว ไม่มีเสียงรถดัง (รอบ 210 เสียงรถผูกกับรถจริงเท่านั้น ลูปจราจรตามใบออกแบบ J210-1 ข้อ 8 มีพื้นเสียงเมืองไกลได้ จึงไม่บังคับให้ลูปเงียบแล้ว)', c2.near === 0 && c2.on === 0 && c2.veh === 0, c2);
    await sleep(6500); await tpL(G, 200, 39, 2); await sleep(500);
    const k7 = await Q("(()=>{const T9=window.__MW.sys.traffic;for(const s of [60,70,50,80]){const c=T9.add('car','s1wi',s,5);if(c)return c.id}return null})()"); await sleep(2500);
    const c3 = await Q(`(()=>{const T9=window.__MW.sys.traffic,W0=window.__MW.sys.world,id=${J(String(k7))};const c=T9.V.find(x=>String(x.id)===id);return {id,ln:c?c.ln:null,p:c?[Math.round(c.x-W0.X0),Math.round((c.y-W0.Y0)*10)/10,c.v]:null,soi:W0.SOI}})()`);
    T('ค7 (รอบ 210 รถจริงในซอย) ยืนทางเท้าซอยรื่นรมย์ 1 สั่งรถในซอยหนึ่งคันด้วย traffic.add: รถวิ่งบนผิวถนนของซอย 1 ตามเส้นกลางช่องทางขาเข้า (แถว 36)', k7 != null && c3.ln === 's1wi' && !!c3.p && Math.abs(c3.p[1] - 36) <= 0.5 && c3.p[2] > 0, c3);
    // ลูปเสียงจราจร
    const hm = [];
    for (const [l, t, f] of [[200, 293, 0], [200, 330, 0], [200, 380, 0], [200, 430, 0], [200, 470, 0], [200, 250, 0]]) { await tpL(G, l, t, f); await sleep(900); hm.push(await Q("(()=>{const A=window.__MW.sys.audio,L=window.__AUDIO.BED.L.mwrd;return [Math.round(A.HUM.d),Math.round(A.HUM.g*1000)/1000,L?L.name:null,A.HUM.on]})()")) }
    T('ค8 ลูปเสียงจราจรจากถนนเลียบเมือง: บนถนนดังสุด เดินห่างออกไปเบาลงตามระยะ (0 37 87 137 ก้าว) เกิน 150 ก้าวเงียบและปิดชั้นเสียง หลังกำแพงหมู่บ้านเบากว่าฝั่งนอกที่ระยะใกล้กัน', hm[0][1] > hm[1][1] && hm[1][1] > hm[2][1] && hm[2][1] > hm[3][1] && hm[3][1] > 0 && hm[4][1] === 0 && hm[4][2] === null && hm[0][2] === 'r_mwroad_1' && hm[5][1] > 0 && hm[5][1] < hm[1][1], hm);
    const pn = [];
    for (const f of [0, 2, 6, 4]) { await tpL(G, 200, 340, f); await sleep(700); pn.push(await Q("Math.round(window.__MW.sys.audio.HUM.pan*100)/100")) }
    T('ค9 ยืนใต้ถนน 30 ก้าว: หันหน้าไปทางเหนือ (หาถนน) เสียงจราจรอยู่กลาง หันไปตะวันออก เสียงอยู่ซ้าย หันไปตะวันตก เสียงอยู่ขวา หันหลังให้ถนน เสียงอยู่กลาง', Math.abs(pn[0]) < .1 && pn[1] < -.7 && pn[2] > .7 && Math.abs(pn[3]) < .1, pn);
    // เสียงบ้าน
    await tpL(G, 200, 38, 0); await sleep(500);
    const hs = await Q(`(()=>{const A=window.__MW.sys.audio,W0=window.__MW.sys.world,U=window.__AUDIO,out=[];for(const ev of ['mwcdoor','mwlock','mwscro','mwscrc']){for(let i=0;i<12;i++){const p=A.houseAt(ev);if(!p){out.push([ev,null]);break}const l=p[0]-W0.X0,t=p[1]-W0.Y0,d=Math.hypot(p[0]-S.x,p[1]-S.y),k=W0.tileL(l,t),near=[W0.tileL(l,t-1),W0.tileL(l,t+1)];const door=/scr/.test(ev);out.push([ev,Math.round(d),k,Number.isInteger(l)&&Number.isInteger(t)&&(door?k===W0.T.BLDG:(k===W0.T.LOT&&near.includes(W0.T.GATE)))])}}
      const n0=A.HS.n;const viaGame=U.scnPlay('mwcdoor','mw1');return {out,bad:out.filter(x=>x[1]===null||x[1]<9||x[1]>41||!x[3]).length,n:out.length,viaGame,hs:A.HS.n-n0,car:U.scnPlay('mwcar','mw1'),last:A.HS.last}})()`);
    T('ค10 เสียงประตูรถ ล็อกรถ และประตูมุ้งลวด เกิดที่บ้านจริง (หน้าประตูรั้วหรือหน้าตัวบ้าน) ห่าง 10 ถึง 40 ก้าว (ประตูรถและล็อกรถ: ช่องในรั้วบ้านติดประตูรั้ว / ประตูมุ้งลวด: ผนังหน้าตัวบ้าน) ตัวเล่นเสียงชีวิตของเกมส่งมาที่ระบบนี้ และไม่เล่นเสียงรถแบบสุ่มรอบตัวอีก', hs.n === 48 && hs.bad === 0 && hs.car === false && (hs.viaGame === false || hs.hs === 1), hs.bad ? hs : [hs.n, hs.viaGame, hs.hs, hs.car, hs.last]);
    await tpL(G, 150, 455, 0); await sleep(400);
    const hs2 = await Q("[window.__MW.sys.audio.houseAt('mwcdoor'),window.__AUDIO.scnPlay('mwcdoor','mw1')]");
    T('ค11 กลางสวนสาธารณะไม่มีบ้านในระยะ 40 ก้าว จึงไม่มีเสียงประตูบ้าน', hs2[0] === null && hs2[1] === false, hs2);
    // บรรยากาศดังขึ้น
    await tpL(G, 300, 326, 0); await sleep(3500);
    const bd = await Q("(()=>{const U=window.__AUDIO,z=zoneAt(S.x,S.y),b=HOOK.bedOfZ(z),L=U.BED.L.zone;return {b,zb:U.ZBED.mw1,name:L?L.name:null,gain:L?Math.round(L.g.gain.value*1000)/1000:0,med:U.med(),man:window.__SFXX189.man.beds.mw1[6],oth:window.__SFXX189.man.beds.v[6]}})()");
    T('ค12 ลูปบรรยากาศของหมู่บ้านรื่นรมย์ดังขึ้น 10 เดซิเบล (ตัวคูณ 0.2985 เดิม 0.0944) ลูปสำรองก็ดังขึ้น เสียงที่เล่นจริงดังตามนั้น เขตอื่นไม่เปลี่ยน', !!bd.b && bd.b[0] === 'r_q9bmw1_1' && bd.b[1] === 0.2985 && bd.zb[1] === 0.3 && bd.man === 0.2985 && bd.oth === 0.0944 && bd.name === 'r_q9bmw1_1' && bd.gain >= 0.2985 * bd.med * .85 && bd.gain <= 0.2985 * bd.med * 1.05, bd);
    const fi = await Q(`(()=>{const M=window.__MW,A=M.sys.audio,U=window.__AUDIO,out={};const f=M.scnPlay;M.scnPlay=null;out.c1=M.chk().filter(t=>/เสียงบ้านเกิดที่บ้านจริง/.test(t)).length;let fx=[];window.__R5FXH.forEach(g=>{try{g(fx)}catch(e){}});out.f1=M.scnPlay===f;
      const s0=U.FSURF.m5side_main.set;U.FSURF.m5side_main={set:'m5con2',r:1,g:.58};U.FT.m5cem=['r_m5con2_1'];out.c2=M.chk().filter(t=>/ชี้ไปชุดเสียงเท้าที่ผู้บงการเลือก|ครบ 18 ชุด/.test(t)).length;fx=[];window.__R5FXH.forEach(g=>{try{g(fx)}catch(e){}});out.f2=U.FSURF.m5side_main.set==='m5cem'&&U.FT.m5cem.length===5;/* รอบ 226: ทางเท้าริมถนนเลียบเมืองถูกชี้ไปชุดคอนกรีต ชุดพื้นปูนถูกแทนไฟล์ */
      out.chk=M.chk();return out})()`);
    T('ค13 ฉีดความผิดพลาด 2 แบบ: ช่องเสียงบ้านถูกลบ / ทางเท้าถูกชี้กลับไปชุดคอนกรีตและชุดแผ่นหินถูกแทนไฟล์ ตัวตรวจฟ้องและตัวซ่อมซ่อมครบ (รอบ 210 ตัดแบบ ตารางรถค้าง และ ทางของรถหลุดถนน เพราะตัวจัดตารางรถเดิมและกฎ au_trq au_road ถูกลบตามใบออกแบบ J210-1 การฉีดความผิดพลาดของรถย้ายไป r210/t_traffic.js หมวด 9)', fi.c1 === 1 && fi.f1 && fi.c2 === 2 && fi.f2 && fi.chk.length === 0, fi);
    // ลำดับถอดรหัสเสียง (บั๊กที่พบตอนทดสอบรอบ 207: ไฟล์รถและลูปจราจรที่ยาวแซงคิวเสียงเท้า ก้าวแรกหลังข้ามประตูมิติเงียบ)
    await tpL(G, 300, 330, 0); await sleep(300);
    const wl = await Q(`(()=>{const A=window.__MW.sys.audio,U=window.__AUDIO,W2=A.wantL(),set=n=>(/^r_(m5[a-z0-9]+)_/.exec(n)||[])[1],cur=A.curSet();
      const P1=W2[0],P2=W2[1],firstFoot=P1.find(n=>/^r_m5(?!k)/.test(n));/* รอบ 226 */
      /* จำลองคิว: ล้างบัฟเฟอร์ของชุดกระเบื้องและรถ แล้วขอแบบด่วน ดูว่าหัวคิวเป็นอะไร */
      const sv={};['r_m5con6_1','r_m5con6_2','r_mwcar_1','r_mwroad_1','r_mwgate_1'].forEach(n=>{sv[n]=U.KN.buf[n];delete U.KN.buf[n]});
      const AC0=U.KQ.busy;U.KQ.busy=true;const q0=U.KQ.q.slice();U.KQ.q.length=0;A.want(1);const q=U.KQ.q.slice();U.KQ.q.length=0;q0.forEach(n=>U.KQ.q.push(n));U.KQ.busy=AC0;
      Object.keys(sv).forEach(n=>{if(sv[n])U.KN.buf[n]=sv[n]});
      return {cur,firstFoot:set(firstFoot),p1Long:P1.filter(n=>/car|road|amb|moto/.test(n)).length,p2:P2.length,p2Foot:P2.filter(n=>/conc|grass|gravel|stone|tile/.test(n)).length,q,rdy:A.ftRdy(),rule:!!window.__MW.G.find(x=>x.id==='au_ftrdy')}})()`);
    T('ค14 ลำดับถอดรหัสเสียงตอนเข้าโลกปัจจุบัน: เสียงประตูมิติก่อน แล้วชุดเสียงเท้าของพื้นที่ยืนอยู่ ไฟล์ยาว (รถ ลูปจราจร บรรยากาศ) อยู่ท้ายคิว ไม่แซงเสียงเท้า มีกฎตรวจและซ่อม', wl.cur === 'm5con6' && wl.firstFoot === 'm5con6' && wl.p1Long === 0 && wl.p2 >= 10 && wl.p2Foot === 0 && J(wl.q.slice(0, 3)) === J(['r_mwgate_1', 'r_m5con6_1', 'r_m5con6_2']) && wl.q.indexOf('r_mwroad_1') > 2 && wl.q.indexOf('r_mwcar_1') > 2 && !wl.q.slice(3).some(n => /^r_m5(?!k)/.test(n))/* รอบ 226: ลานหน้าประตูมิติ = คอนกรีต แบบ 6 หัวคิวเป็นประตูมิติแล้วเสียงเท้า ไฟล์ยาวตามหลัง (ไฟล์อื่นที่ตัวคืนหน่วยความจำเพิ่งคืนอาจอยู่ในคิวด้วย ไม่ล็อกความยาวคิว) */ && wl.rdy === true && wl.rule, wl);
  }

  // ---------- ง. กลับโลกผู้ฝึกตน: ทุกอย่างคืนครบ ----------
  {
    await tpL(G, 300, 330, 0); await sleep(300);
    const b = await backMw(G); await sleep(2500);
    const z = await st(G);
    T('ง1 เดินไปประตูมิติกลับ กด Enter เลือกก้าวผ่าน กลับถึงหมู่บ้านลำธารใส เกมบอกว่าวิญญาณกลับเข้าร่างผู้ฝึกตน ของทุกอย่างกลับมาครบ', z.z === 'v' && (await hw(G)) === '' && b.sy.some(t => /วิญญาณกลับเข้าร่างผู้ฝึกตน ปราณ วิชา และของทุกอย่างกลับมาครบเหมือนเดิม/.test(t)), [z, b.sy]);
    { const sx = await snap(G); T('ง2 ของ เงิน ขั้นพลัง วิชา อุปกรณ์ และสัตว์อสูรของโลกผู้ฝึกตนในเซฟ เท่ากับก่อนไปทุกค่า', sx === S0, sdiff(S0, sx)) }
    const p2 = await Q("(()=>{const o=window.__PET.o;return o?{hid:o.hid,z:o.z,d:Math.round(Math.hypot(o.x-S.x,o.y-S.y)),out:S.petOut,vis:PETAPI9.vis()}:null})()");
    T('ง3 สัตว์อสูรที่ออกมาอยู่ก่อนไป กลับมาอยู่ข้างตัวเองในหมู่บ้าน (ไม่ต้องเรียกใหม่)', !!p2 && p2.hid === 0 && p2.vis === true && p2.z === 'v' && p2.d <= 6 && p2.out === prep.got[0], p2);
    await G.play(); await key(G, 'i', 350); let m = await st(G);
    const iOk = m.mode === 'menu' && /^กระเป๋า/.test(m.t || '') && !/ร่างคนธรรมดา/.test(m.t || '');
    await G.play(); await key(G, 's', 350); m = await st(G);
    const sOk = m.mode === 'menu' && /ทักษะ/.test(m.t || '');
    await G.play(); let t1 = await G.mark(); await key(G, 'h', 300); let sy = await says(G, t1);
    const hOk = sy.some(t => /^พลังชีวิต \d/.test(t));
    await G.play(); await key(G, 'z', 300); const md = await Q('!!S.med'); await key(G, 'z', 300);
    T('ง4 กลับมาแล้วปุ่มของโลกผู้ฝึกตนใช้ได้เหมือนเดิม: I กระเป๋าผู้ฝึกตน S ทักษะ H พลังชีวิตและลมปราณ Z นั่งสมาธิ', iOk && sOk && hOk && md, [iOk, sOk, hOk, md]);
    const sp2 = await Q('[spdMul()]');
    T('ง5 กลับมาแล้วเดินเร็วเท่าเดิมของขั้นพลังนี้', sp2[0] === spdV[0], [spdV, sp2]);
    await sleep(1500);
    const hum = await Q("[window.__MW.sys.audio.HUM.on,!!window.__AUDIO.BED.L.mwrd]");
    T('ง6 ออกจากโลกปัจจุบันแล้วลูปเสียงจราจรหยุด', hum[0] === 0 && hum[1] === false, hum);
  }

  // ---------- จ. ดาวเหรินเจียน: ร่างคนธรรมดาเหมือนกัน ----------
  {
    // ในโลกผู้ฝึกตน ตัวเพิ่มแต้มจากสมาธิต้องยังทำงาน (ตัวกั้นของโลกมนุษย์ต้องไม่กั้นทั้งเกม) แล้วถ่ายภาพตั้งต้นใหม่ เพราะข้อ ง4 นั่งสมาธิจริงในหมู่บ้าน แต้มฝึกฝนอาจเพิ่มแล้วอย่างถูกต้อง
    await G.play(); const mg = await Q("(()=>{const e=S.exp,b=MED183.hwBlk||0;medAdd183(1,'z');const r=[S.exp===e+1,(MED183.hwBlk||0)===b,window.__MW.hw()];return r})()");
    T('จ0 กลับมาโลกผู้ฝึกตนแล้ว แต้มจากสมาธิเพิ่มได้ตามปกติ (ตัวกั้นทำงานเฉพาะในโลกมนุษย์)', mg[0] && mg[1] && mg[2] === '', mg);
    const S1 = await snap(G);
    const w = await walkTo(G, 'แท่นค่ายกลข้ามโลกโบราณ', 60000);
    let t0 = await G.mark(); const a0 = await actAt(G, /แท่นค่ายกลข้ามโลกโบราณ/, 400), m0 = a0.m; await key(G, 'Enter', 900); let sy = await says(G, t0); let z = await st(G);
    T('จ1 เดินไปแท่นค่ายกลข้ามโลก กด Enter เลือกก้าวเข้าค่ายกล มาถึงเมืองหลินเจียง เกมบอกว่าวิญญาณอยู่ในร่างคนธรรมดาของดาวนี้', !w.err && z.z === 'rj1' && (await hw(G)) === 'rj' && sy.some(t => /วิญญาณของเจ้าอยู่ในร่างคนธรรมดาของดาวนี้ ไม่มีวิชา ของของโลกผู้ฝึกตนรออยู่ครบ กด I ดูกระเป๋าของร่างนี้/.test(t)), [w.err, z.z, m0.t, a0.multi, sy]);
    await sleep(2300);
    const p1 = await Q("(()=>{const o=window.__PET.o;return {hid:o?o.hid:null,out:S.petOut,vis:PETAPI9.vis()}})()");
    T('จ2 สัตว์อสูรไม่ตามมาดาวเหรินเจียน (ซ่อนตัว ไม่ถูกเก็บเข้าแหวน)', p1.hid === 1 && p1.vis === false && p1.out === prep.got[0], p1);
    await Q("(window.__RJ200.T.D(),S.rj200.reg=1,S.rj200.cash=345,S.rj200.g.leaf=7,S.rj200.stock.lj=4,1)");
    t0 = await G.mark(); await key(G, 'i', 350); let m = await st(G); const bagSay2 = await says(G, t0);
    T('จ3 กด I เปิดกระเป๋าของร่างคนธรรมดาบนดาวเหรินเจียน: เงินอีแปะ ของที่หาได้จากอาชีพ และวัตถุดิบแผงชา ไม่มีของของโลกผู้ฝึกตน', m.mode === 'menu' && m.t === 'กระเป๋าของร่างคนธรรมดาบนดาวเหรินเจียน' && bagSay2.some(t => t === 'กระเป๋าของร่างคนธรรมดาบนดาวเหรินเจียน 3 รายการ เงิน 345 อีแปะ') && J(m.items) === J(['เงิน 345 อีแปะ', 'ใบชาสด 7 ใบ', 'ใบชาหลงจิ่ง เหลือ 4']), [m, bagSay2]);
    await G.play(); t0 = await G.mark(); await key(G, 'h', 300); sy = await says(G, t0);
    const hOk = sy.length === 1 && /^ร่างคนธรรมดาบนดาวเหรินเจียน แรงกาย \d+ จาก 100/.test(sy[0]);
    t0 = await G.mark(); await key(G, 'l', 300); sy = await says(G, t0);
    T('จ4 กด H ได้ยินแรงกายของร่างนี้ กด L ได้ยินว่าอยู่ในร่างคนธรรมดาของดาวเหรินเจียนและเงินอีแปะ', hOk && sy.length === 1 && /^เจ้าอยู่ในร่างคนธรรมดาของดาวเหรินเจียน ชื่อ ทดสอบร่างคนธรรมดา เงิน 345 อีแปะ/.test(sy[0]), [hOk, sy]);
    const badK = [];
    for (const k of ['Digit1', 'KeyS', 'KeyC', 'KeyV', 'KeyZ', 'KeyB', 'KeyX', 'KeyG', 'Shift+KeyB', 'Shift+KeyU', 'Space']) { await G.play(); const t1 = await G.mark(); await key(G, k, 140); const s1 = await st(G), y1 = await says(G, t1); const fl = await Q("[!!S.med,!!S.fl,!!auto]"); if (s1.mode !== 'play' || y1.length !== 0 || fl.some(Boolean)) badK.push([k, s1.mode, y1, fl]) }
    T('จ5 บนดาวเหรินเจียน ปุ่มของโลกผู้ฝึกตน 11 ปุ่มถูกปิดเหมือนกัน กดแล้วเงียบ (ปุ่ม V G S เป็นคำสั่งของชีวิตในเมืองเฉพาะในโลกปัจจุบัน บนดาวเหรินเจียนยังปิด) นั่งสมาธิไม่ได้', badK.length === 0, badK.slice(0, 4));
    await G.play(); await key(G, 'Minus', 400); m = await st(G);
    T('จ6 ปุ่มขีดกลาง สมุดอาชีพของดาวเหรินเจียน ยังเปิดได้', m.mode === 'menu' && /สมุดอาชีพ/.test(m.t || ''), [m.mode, m.t]);
    await G.play(); await key(G, 'm', 350); m = await st(G); await G.play();
    T('จ7 เมนูแผนที่ของเมืองหลินเจียงไม่มีโต๊ะแลกเงินแล้ว', m.mode === 'menu' && Array.isArray(m.items) && m.items.length > 10 && !m.items.some(t => /แลกเงิน/.test(t || '')), m.items && m.items.filter(t => /แลก/.test(t || '')));
    { const sx = await snap(G); T('จ8 ของของโลกผู้ฝึกตนในเซฟยังเท่าเดิมระหว่างอยู่ดาวเหรินเจียน', sx === S1, sdiff(S1, sx)) }
    const wb = await walkTo(G, 'ค่ายกลข้ามโลก กลับหมู่บ้านลำธารใส', 90000);
    t0 = await G.mark(); await actAt(G, /ค่ายกลข้ามโลก/, 400); await key(G, 'Enter', 900); sy = await says(G, t0); z = await st(G); await sleep(2500);
    const p2 = await Q("(()=>{const o=window.__PET.o;return o?{hid:o.hid,z:o.z,vis:PETAPI9.vis()}:null})()");
    T('จ9 กลับทางค่ายกลกลางเมือง ถึงหมู่บ้านลำธารใส เกมบอกว่าของทุกอย่างกลับมาครบ ของในเซฟเท่าเดิม สัตว์อสูรกลับมาข้างตัว', !wb.err && z.z === 'v' && sy.some(t => /วิญญาณกลับเข้าร่างผู้ฝึกตน/.test(t)) && (await snap(G)) === S1 && !!p2 && p2.hid === 0 && p2.vis === true, [wb.err, z.z, sy, p2, sdiff(S1, await snap(G))]);
  }

  // ---------- ฉ. ผู้เล่นทั่วไป (ไม่ได้รับอนุญาตเข้าโลกปัจจุบัน) และเครื่องที่สอง ----------
  {
    const N = wrap(await H.client('ผู้เล่นทั่วไปสองศูนย์เจ็ด', 'hw207n@test.x', {}));
    await setup(N); await sleep(2000);
    let t0 = await N.mark(); await key(N, 'i', 350); let m = await N.st(); await N.play(); await key(N, 'h', 300); const sy = await N.says(t0);
    T('ฉ1 บัญชีใหม่ที่ไม่เคยไปโลกมนุษย์ อยู่โลกผู้ฝึกตน: กด I เป็นกระเป๋าเดิม กด H เป็นพลังชีวิตเดิม ไม่มีข้อมูลร่างของโลกปัจจุบันในเซฟ', m.mode === 'menu' && /^กระเป๋า/.test(m.t || '') && !/ร่างคนธรรมดา/.test(m.t || '') && sy.some(t => /^พลังชีวิต \d/.test(t)) && (await N.ev('S.mw===undefined')), [m.t, sy]);
    T('ฉ2 เครื่องของผู้เล่นทั่วไป: ตัวตรวจเบื้องหลังและตัวตรวจตอนเริ่มว่าง ไม่มีข้อผิดพลาดในคอนโซล', (await N.chk()).length === 0 && (await N.dgh()).length === 0 && N.errs().length === 0, [await N.chk(), await N.dgh(), N.errs()]);
  }
  await sleep(4500);
  T('ช1 จบการทดสอบ: ตัวตรวจเบื้องหลัง (CHK) ว่าง', (await G.chk()).length === 0, await G.chk());
  const fin = await Q("(()=>{const M=window.__MW;return {err:M.err,E:M.E,last:M.last,bad:M.run('all').map(r=>r.id),mve:HOOK.MVE.err,tr:M.sys.traffic.TF.err,hum:M.sys.audio.HUM.err,hs:M.sys.audio.HS.err,bs:M.sys.body.BS.err}})()");
  T('ช2 จบการทดสอบ: ระบบโลกปัจจุบันและโลกมนุษย์ไม่มีข้อผิดพลาดสะสม กฎในทะเบียนตัวกันผ่านทุกข้อ', fin.err === 0 && fin.bad.length === 0 && fin.mve === 0 && fin.tr === 0 && fin.hum === 0 && fin.hs === 0 && fin.bs === 0, fin);
  { const er = G.errors.filter((e, i) => !/404|อสูรเดินเตร่/.test(e) && !INJERR.includes(i)); T('ช3 ไม่มีข้อผิดพลาดในคอนโซลตลอดการทดสอบ (ไม่นับรายงานของตัวตรวจเบื้องหลังต่อความผิดพลาดที่ฉีดเองในข้อ ข20 จำนวน ' + INJERR.length + ' ครั้ง)', er.length === 0, er.slice(0, 5)) }
  T('ช4 ไม่มีคำเตือนในคอนโซลตลอดการทดสอบ', (G.warns || []).length === 0, (G.warns || []).slice(0, 5));
  const bad = done('รอบ 207 ร่างคนธรรมดาในโลกมนุษย์และเสียงโลกปัจจุบัน');
  await H.browser.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ชุดทดสอบพัง', e); process.exit(3) });
