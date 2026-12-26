// รอบ 272 ผู้ตรวจระบบตอบคำถามผู้เล่นเองในแชท แบบผู้เล่นจริง (กฎเหล็กข้อ 25 ผู้บงการสั่ง 24 ธ.ค. 2569 04:09 04:12 04:33 04:35)
// ใช้: node --no-warnings tools/tests-r209/r272/t_insp272.js index.html   คอมพิวเตอร์ 2 เครื่องกับเซิร์ฟเวอร์ไทยตัวทดสอบและกฎฐานข้อมูลจริง คำถามอยู่ใน q272.js
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const fs = require('fs'), path = require('path');
const LIB = require('../r201/lib'), { mk, wrap, sleep, done } = LIB, L18 = require('../r218/lib218'), { ASK, QUIET } = require('./q272');
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const N1 = 'ถามหนึ่งสองเจ็ดสอง', N2 = 'ฟังสองสองเจ็ดสอง', IQ = 'ผู้ตรวจระบบ';
const until = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms) { const v = await f(); if (v) return v; await sleep(60) } return null };
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r272/t_insp272.js ไฟล์เกม'); process.exit(2) }
  // ---------- ก คำถามและคำคุยเล่น ----------
  const H = await mk(file, {}), A = wrap(await H.client(N1, 'i272a@test.x', {})), B = wrap(await H.client(N2, 'i272b@test.x', {})); await sleep(5000); await A.play(); await B.play(); await A.focus();
  // ---------- ป ปิดอยู่ (รอบ 343 ผู้บงการสั่ง 26 ธ.ค. 2569 15:30 ให้ปิดก่อนอัปเกรด) แล้วเปิดสวิตช์เพื่อทดสอบความรู้ส่วนที่เหลือ ----------
  const offMark = await A.mark(); for (const [k, q] of [['Backslash', 'กระบี่รอยร้าวนภาทำยังไง'], ['BracketRight', 'ผู้ตรวจระบบ เป็นคนหรือบอท']]) { await A.play(); await A.focus(); await A.page.keyboard.press(k); await sleep(350); await A.page.keyboard.type(q, { delay: 5 }); await A.page.keyboard.press('Enter'); await sleep(3500) }
  const off = C => C.ev(`(()=>{const I9=HOOK.insp;return{on:I9.on,n:I9.n,err:I9.err,ix:!!I9.ix,w:I9.world('คนถาม','แก่นอสูรขั้นที่ 5 หาที่ไหน'),m:I9.map('คนถาม','แก่นอสูรขั้นที่ 5 หาที่ไหน'),c:I9.can('คนถาม','แก่นอสูรขั้นที่ 5 หาที่ไหน'),p:I9.priv('ตั้งสำนักยังไง'),l:[].concat(S.chat[0]||[],S.chat[1]||[],S.chat[2]||[]).map(String).filter(t=>t.includes('ผู้ตรวจระบบ: ')).length,q:[].concat(S.chat[1]||[]).map(String).filter(t=>t.includes('กระบี่รอยร้าวนภาทำยังไง')).length}})()`);
  const oA = await off(A), oB = await off(B), quiet = o => o.on === 0 && o.n === 0 && o.err === 0 && !o.ix && !o.w && !o.m && !o.c && !o.p && o.l === 0 && o.q > 0;
  T('ป1 ปิดอยู่ ถามในแชทโลก แชทแผนที่ และเรียกชื่อ ผู้ตรวจระบบไม่ตอบทั้งสองเครื่อง แชทของผู้เล่นยังไปถึงกัน', quiet(oA) && quiet(oB) && !(await A.says(offMark)).some(t => t.includes(IQ + ': ')), { oA, oB });
  const sw0 = await A.ev(`(()=>{const I9=HOOK.insp,o=[];I9.on=undefined;const c=CHK.reduce((a,f)=>{try{return a.concat(f()||[])}catch(e){return a}},[]).filter(x=>/สวิตช์เปิดปิดเสีย/.test(String(x))).length;(window.__R5FXH||[]).forEach(f=>{try{f(o)}catch(e){}});return{c,on:I9.on,fx:o.some(x=>x[0]==='iq343s')}})()`);
  T('ป2 สวิตช์เสีย ตัวตรวจฟ้อง ตัวซ่อมตั้งกลับเป็นปิด', sw0.c === 1 && sw0.on === 0 && sw0.fx, sw0);
  const nw3 = await until(() => A.ev("(()=>{const o=NEWS.filter(n=>n&&n.gd==='r343');return o.length===1&&typeof window.__GOPEN.r343==='function'?{h:o[0].h,b:o[0].b}:null})()"), 20000);
  T('ป3 ข่าว F5 บอกผู้เล่นว่าปิดชั่วคราวและถามทีมงานได้ทางไหน', !!nw3 && /ปิดปรับปรุงชั่วคราว/.test(nw3.h) && /Shift F7/.test(nw3.b.join(' ')), nw3);
  for (const C of [A, B]) await C.ev('(HOOK.insp.on=1)');
  T('ก1 เกมเตรียมข้อมูลเองหลังเข้าเกม แบ่งทำทีละน้อย ไม่ค้างหน้าเกม ลองถามตัวเองผ่านทุกข้อ', !!(await until(() => A.ev('HOOK.insp.st===1'), 60000)) && await A.ev('HOOK.insp.bad.length===0&&HOOK.insp.err===0&&HOOK.insp.sm<220'), await A.ev('({st:HOOK.insp.st,bad:HOOK.insp.bad,err:HOOK.insp.err,sm:Math.round(HOOK.insp.sm),n:HOOK.insp.ix&&HOOK.insp.ix.E.length})'));
  const run = q => A.ev(`(()=>{const I9=HOOK.insp;I9.ms=0;return {r:${JSON.stringify(q)}.map(t=>{I9.ctx={};const x=I9.ans(t,{});return x?[x.k,x.a]:['','']}),err:I9.err,ms:Math.round(I9.ms)}})()`);
  const a = await run(ASK.map(x => x[0])), bad = ASK.map((x, i) => x[1].test(a.r[i][1]) ? '' : x[0] + ' ได้ ' + a.r[i].join(' ')).filter(Boolean);
  T('ก2 ถาม ' + ASK.length + ' คำถามจริง รวมคำสะกดผิดและพิมพ์ด้วยเสียง ตอบถูกทุกข้อ', bad.length === 0 && a.err === 0, bad.slice(0, 8));
  const q = await run(QUIET), noisy = QUIET.map((x, i) => q.r[i][0] ? x + ' ได้ ' + q.r[i].join(' ') : '').filter(Boolean);
  T('ก3 คนคุยกันเอง ' + QUIET.length + ' ประโยค ผู้ตรวจระบบไม่แทรกแม้แต่ประโยคเดียว', noisy.length === 0, noisy.slice(0, 8));
  const all = a.r.map(x => x[1]), odd = all.filter(t => t.length > 245 || !/ครับ$/.test(t) || /undefined|NaN|\[object|เผม|นิยาย|\s{2}/.test(t) || /(^|[^เแโไใ])ข้า(?!ง|ม|ว|ราช|หลวง|ศึก)/.test(t) || /เจ้า(มี|จะ|ต้อง|ไป|อยู่|ได้|กด|เลือก)/.test(t));
  T('ก4 คำตอบสุภาพ สั้นไม่เกินที่ตั้ง ไม่มีคำโบราณ ไม่มีค่าเสีย', odd.length === 0, odd.slice(0, 6));
  T('ก5 คิดคำตอบเร็ว ไม่ทำให้เกมสะดุด (ช้าสุดไม่เกิน 120 มิลลิวินาทีบนเครื่องทดสอบ)', a.ms <= 120 && q.ms <= 120, { a: a.ms, q: q.ms });
  // คำตอบเรื่องที่ถามบ่อยอ้างชื่อผู้คน ร้าน และสถานที่ที่มีอยู่จริงในเกม และปุ่มที่มีจริง
  const fq = await A.ev(`(()=>{const F=HOOK.insp.faq.map(x=>x[1]),all=W.map(w=>String(w&&w.n||'')).join('|')+'|'+Z.map(z=>String(z&&z.n||'')).join('|')+'|'+Object.keys(I).map(i=>I[i].n).join('|')+'|'+Object.keys(SK).map(i=>SK[i].n).join('|');
    const NM=['ช่างต่อเรือหลู่','เมืองหลวงเมฆาคราม','เภสัชกรเฒ่าจาง','หมู่บ้านลำธารใส','ผู้ดูแลทะเบียนก่อตั้งสำนัก','เมืองตลาดมืด','สำนักกระบี่ชิงหยุน','หุบเขาโอสถพฤกษา','อารามวัชระกายา','สำนักมารเงาโลหิต','เฒ่าคุมอสูร','ลุงเฉินหลง','คันเบ็ดไม้ไผ่หยก','สำนักงานถ้ำพำนัก','กระท่อมไม้ไผ่ริมลำธาร','ประตูมิติโลกใบเล็ก','ผู้เฝ้าประตูดินแดนลับ','ผู้แลกเงินเศรษฐีเฉียน','สถานีรถไฟกลาง','เคาน์เตอร์ร้านเช่ารถ','ร้านของชำป้าหลี่','ร้านตีเหล็กลุงหวัง','ยันต์เปลี่ยนชื่อ','ยันต์คืนชีพ','โอสถสร้างรากฐาน','ขี่กระบี่เหาะเหิน','ตราก่อตั้งสำนัก','ป้ายย้ายสำนัก','แหวนเก็บอสูร'];
    const lost=NM.filter(n=>!all.includes(n)),unused=NM.filter(n=>!F.some(t=>t.includes(n))),K={},key=c=>{const k=MAIN.find(m=>m&&m[1]===c);return !!k};
    F.forEach(t=>{(t.match(/กด (Shift )?([A-Z]|F\\d{1,2})(?= |$)/g)||[]).forEach(s=>{const m=/กด (Shift )?([A-Z]|F\\d{1,2})/.exec(s),c=(m[1]?'S+':'')+(/^F\\d/.test(m[2])?m[2]:'Key'+m[2]);K[c]=1})});
    const miss=Object.keys(K).filter(c=>!key(c));return {n:F.length,lost,unused,keys:Object.keys(K).length,miss,fee:SECT?1:0}})()`);
  T('ก6 เรื่องที่ถามบ่อย ชื่อผู้คน ร้าน ของ และสถานที่ทุกชื่อมีอยู่จริงในเกม', fq.n >= 60 && fq.lost.length === 0 && fq.unused.length === 0, fq);
  T('ก7 ปุ่มทุกปุ่มที่คำตอบบอก มีอยู่จริงในรายการปุ่มของเกม', fq.keys >= 20 && fq.miss.filter(c => c !== 'S+F7').length === 0, fq.miss);
  // กวาดทุกชื่อในเกม: ของทุกชิ้นถาม 3 แบบ อสูรทุกตัว 2 แบบ แผนที่และวิชาทุกอัน ต้องตอบถูกตัว ไม่เงียบ ไม่มีค่าเสีย ไม่บอกว่าไม่รู้ (ของใหม่ที่เพิ่มทีหลังต้องผ่านด้วย)
  const sw = await A.ev(`(()=>{const Q=HOOK.insp,co=n=>String(n||'').replace(/\\s*\\([^)]*\\)/g,'').replace(/\\s+ระดับ(ทั่วไป|ดี|กลาง|ต่ำ|สูงสุด|สูง|หายาก|ยอดเยี่ยม|ตำนาน|สวรรค์)(?=\\s|$)/g,'').trim(),o={n:0,none:[],wrong:[],bad:[],unk:[]},seen=new Set();
    const ask=(q,nm,k,id)=>{Q.ctx={};o.n++;const a=Q.ans(q,{});if(!a){o.none.push(q);return}if(a.id===undefined||String(a.id)!==String(id)){const ot=k==='i'?co((I[a.id]||{}).n):k==='m'?co((MD[a.id]||{}).n):k==='s'?co((SK[a.id]||{}).n):co((Z.find(z=>z&&z.id===a.id)||{}).n);if(ot!==nm)o.wrong.push(q+' ได้ '+a.k+' '+a.a.slice(0,60))}if(a.a.length>245||/undefined|NaN|\\[object|เผม|null/.test(a.a))o.bad.push(q+' ได้ '+a.a.slice(0,120));if(/ยังไม่รู้|ยังไม่พบ/.test(a.a))o.unk.push(q)};
    const each=(L,f)=>L.forEach(([id,n0])=>{const n=co(n0);if(!n||n.length<4||seen.has(n))return;seen.add(n);f(n,id)});
    each(Object.keys(I).map(i=>[i,I[i].n]),(n,i)=>['หาที่ไหน',' ทำยังไง','ราคาเท่าไร'].forEach(s=>ask(n+s,n,'i',i)));each(Object.keys(MD).map(k=>[k,MD[k].n]),(n,k)=>['อยู่ไหน','ดรอปอะไร'].forEach(s=>ask(n+s,n,'m',k)));
    each(Z.filter(z=>z&&!z.inn&&!/^(bd_|ps_|sgcab|csr_)/.test(String(z.id))).map(z=>[z.id,z.n]),(n,i)=>ask(n+'ไปยังไง',n,'z',i));each(Object.keys(SK).map(k=>[k,SK[k].n]),(n,k)=>ask(n+'เรียนที่ไหน',n,'s',k));
    return {n:o.n,none:o.none.length,wrong:o.wrong.length,bad:o.bad.length,unk:o.unk.length,ex:o.none.concat(o.wrong,o.bad,o.unk).slice(0,6)}})()`);
  T('ก8 กวาดถามของทุกชิ้น อสูรทุกตัว แผนที่และวิชาทุกอันในเกม ตอบถูกตัวทุกคำถาม ไม่เงียบ ไม่มีค่าเสีย', sw.n >= 4300 && sw.none + sw.wrong + sw.bad + sw.unk === 0, sw);
  // ---------- ข ถามจริงในแชทโลก พิมพ์จากแป้นพิมพ์ ----------
  let tEnd = 0; const chat = async (C, key, text) => { await C.play(); await C.focus(); const t0 = Date.now(); await C.page.keyboard.press(key); await sleep(350); await C.page.keyboard.type(text, { delay: 5 }); await C.page.keyboard.press('Enter'); tEnd = Date.now(); return t0 };
  const lines = (C, k, w) => C.ev(`(S.chat[${k}]||[]).map(String).filter(t=>t.includes(${JSON.stringify(w)}))`);
  // แชทพูดผ่านช่องอ่านด่วนของตัวอ่านหน้าจอโดยตรง (alertIn) จึงจดทุกข้อความที่ขึ้นในช่องนั้น
  for (const C of [A, B]) await C.ev("(()=>{const R=window.__SR.RA;window.__RAW272=[];new MutationObserver(()=>{const t=R.textContent;if(t)window.__RAW272.push([Date.now(),t])}).observe(R,{childList:true,subtree:true,characterData:true});return 1})()");
  const heard = (C, t0, w) => C.ev(`window.__RAW272.filter(x=>x[0]>=${t0}&&x[1].includes(${JSON.stringify(w)})).map(x=>x[1])`);
  const n0 = (await lines(A, 1, IQ + ': ')).length, m0 = (await lines(B, 1, IQ + ': ')).length, bT = Date.now(); let t0 = await chat(A, 'Backslash', 'กระบี่รอยร้าวนภาทำยังไง');
  const got = await until(async () => { const h = await heard(A, t0, IQ + ': ตอบ ' + N1); return h.length ? h : null }, 6000), ms1 = await A.ev(`(()=>{const q=window.__RAW272.find(x=>x[0]>=${t0}&&x[1].includes('${IQ}: ตอบ'));return q?q[0]:0})()`), got2 = await until(async () => { const h = await heard(B, bT, IQ + ': ตอบ ' + N1); return h.length ? h : null }, 6000);
  const sent = await A.ev(`(S.chat[1]||[]).length`); T('ข1 พิมพ์ถามในแชทโลก คนถามได้ยินผู้ตรวจระบบตอบเอง ภายใน 2.5 วินาทีหลังพิมพ์เสร็จ', !!got && /สร้างที่ช่างศาสตราเมืองกบฏมาร/.test(got[0]) && ms1 - tEnd <= 2500, { ms: ms1 - tEnd, got, sent });
  T('ข2 อีกเครื่องได้ยินคำตอบเดียวกันทุกตัวอักษร', !!got2 && !!got && got2[0].slice(got2[0].indexOf(IQ)) === got[0].slice(got[0].indexOf(IQ)), { got2 });
  await sleep(6000); const w1 = await lines(A, 1, IQ + ': '), w2 = await lines(B, 1, IQ + ': '), npc = await A.ev(`(S.chat[1]||[]).concat(S.chat[3]||[]).map(String).filter(t=>/รอยร้าวนภา/.test(t)&&!t.includes('${IQ}')&&!t.includes('${N1}')&&!t.includes('คุณ: '))`);
  T('ข3 คำตอบขึ้นครั้งเดียวต่อเครื่อง ผู้คนในเกมไม่ตอบซ้ำเรื่องเดียวกัน', w1.length === n0 + 1 && w2.length === m0 + 1 && npc.length === 0, { a: w1.length - n0, b: w2.length - m0, npc });
  // แชทแผนที่ จากอีกเครื่อง ระหว่างที่คนฟังเปิดกระเป๋าอยู่
  await A.press('i', 500); const bag = await A.st(), aT = Date.now(); t0 = await chat(B, 'Slash', 'จับอสูรยังไง'); const mp = await until(async () => { const h = await heard(B, t0, IQ + ': ตอบ ' + N2); return h.length ? h : null }, 6000), mpA = await until(async () => { const h = await lines(A, 2, IQ + ': ตอบ ' + N2); return h.length ? h : null }, 6000), bag2 = await A.st(); await A.press('Escape', 400);
  T('ข4 ถามในแชทแผนที่ ได้คำตอบ และคนในแผนที่เดียวกันได้ด้วย แม้เปิดกระเป๋าอยู่ กระเป๋าไม่ปิด', !!mp && /Shift C/.test(mp[0]) && !!mpA && bag.mode === 'menu' && bag2.mode === 'menu' && bag2.t === bag.t, { mp, mpA, t: bag2.t });
  // คุยเล่น ไม่มีคำตอบ
  const c0 = [(await lines(A, 1, IQ)).length, (await lines(A, 2, IQ)).length]; await sleep(3500); await chat(A, 'Backslash', 'วันนี้กินอะไรมา'); await sleep(4200); await chat(A, 'Slash', 'พี่อยู่ไหนเดี๋ยวไปหา'); await sleep(4200); const c1 = [(await lines(A, 1, IQ)).length, (await lines(A, 2, IQ)).length];
  T('ข5 คุยเล่นในแชทโลกและแชทแผนที่ ผู้ตรวจระบบไม่แทรก', c1[0] === c0[0] && c1[1] === c0[1], { c0, c1 });
  // ถามต่อเนื่องโดยไม่บอกชื่อซ้ำ
  await chat(A, 'Backslash', 'ราชาหมาป่าเงาความว่างอยู่ไหน'); await sleep(4500); t0 = await chat(A, 'Backslash', 'แล้วมันดรอปอะไร'); const fo = await until(async () => { const h = (await heard(A, t0, IQ + ': ตอบ')).filter(t => /ไข่มุกราตรี/.test(t)); return h.length ? h : null }, 7000);
  T('ข6 ถามต่อว่า แล้วมันดรอปอะไร รู้ว่าหมายถึงบอสที่เพิ่งถาม', !!fo, { fo });
  // ส่งถึงทีมงาน Shift F7: ตอบในเครื่องคนถามทันที คนอื่นไม่เห็น
  await sleep(1500); const bN = (await lines(B, 0, IQ)).length; const pT = await A.mark(); await A.ev("(histPush('[ถึงทีมงาน] ตั้งสำนักยังไง'),1)"); const pv = await until(async () => { const h = (await A.says(pT)).filter(t => t.includes(IQ + ': ')); return h.length ? h : null }, 6000); await sleep(1200);
  T('ข7 ถามผ่านส่งถึงทีมงาน ได้คำตอบทันทีเฉพาะคนถาม', !!pv && /เมืองตลาดมืด/.test(pv[0]) && (await lines(B, 0, IQ)).length === bN, { pv });
  // ถามรัว: เครื่องไม่ค้าง ตอบไม่เกินเพดาน
  const r0 = await A.ev('HOOK.insp.n'); await A.ev(`(()=>{for(let i=0;i<30;i++)HOOK.insp.world('คนรัว','แก่นอสูรขั้นที่ '+(1+i%10)+' หาที่ไหน ครั้ง '+i);return 1})()`); await sleep(2500); const r1 = await A.ev('HOOK.insp.n');
  T('ข8 มีคนถามรัว 30 ข้อความ ตอบไม่เกิน 8 ต่อ 20 วินาที ไม่ท่วมแชท', r1 - r0 >= 1 && r1 - r0 <= 8, { n: r1 - r0 });
  // ---------- ค โลกปัจจุบัน ----------
  await L18.L.setup(A); await sleep(800); await L18.L.goMw(A); await sleep(2500); await A.play(); await sleep(19000); const mw = await A.ev('!!(window.__MW&&window.__MW.inMw)'); t0 = await chat(A, 'Backslash', 'ข้าวมันไก่ราคาเท่าไร'); const md = await until(async () => { const h = await heard(A, t0, IQ + ': ตอบ'); return h.length ? h : null }, 7000);
  T('ค1 อยู่ในโลกปัจจุบัน ถามราคาของกิน ได้คำตอบ', mw && !!md && /45 บาท/.test(md[0]), { mw, md });
  // ---------- ง ตัวตรวจ ตัวซ่อม และไม่ส่งข้อมูลเพิ่ม ----------
  const fx = await A.ev(`(()=>{const I9=HOOK.insp,o=[];HOOK.insp=null;(window.__R5FXH||[]).forEach(f=>{try{f(o)}catch(e){}});const ok=HOOK.insp===I9;I9.err=9;(window.__R5FXH||[]).forEach(f=>{try{f(o)}catch(e){}});return {ok,err:I9.err,ids:o.map(x=>x[0]).filter(x=>/^iq272/.test(x))}})()`);
  fx.chk = (await A.chk()).filter(x => /ผู้ตรวจระบบ/.test(String(x))); fx.dg = (await A.dgh()).filter(x => /ผู้ตรวจระบบ/.test(String(x)));
  T('ง1 ตัวซ่อมใส่ตัวตอบคืนและล้างข้อผิดพลาด ตัวตรวจเบื้องหลังและตัวตรวจตอนเริ่มเงียบ', fx.ok && fx.err === 0 && fx.ids.length >= 2 && fx.chk.length === 0 && fx.dg.length === 0, fx);
  const src = fs.readFileSync(path.join(__dirname, '../../../src/game/inspector.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  T('ง2 ไม่ส่งข้อมูลขึ้นเซิร์ฟเวอร์และไม่เรียกเว็บนอก (ไม่ใช้โทเคน ไม่เพิ่มปริมาณข้อมูล)', !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|\.update\s*\(|rd\.set|__MPX|https?:\/\//.test(src), {});
  T('ง3 ข่าวและคู่มือรอบ 272 บอกว่าผู้ตรวจระบบปิดชั่วคราว ไม่ชวนให้ถาม', await A.ev("(()=>{const o=NEWS.find(n=>n&&n.gd==='r272');return /ผู้ตรวจระบบ/.test(o&&o.h||'')&&(o.b||[]).some(t=>/ปิดปรับปรุงชั่วคราว/.test(t))&&!(o.b||[]).some(t=>/ตอบทันที|พิมพ์ถาม/.test(t))})()"), {});
  const er = A.errs().concat(B.errs()).filter(e => !/net::ERR|WebSocket|internet/i.test(e));
  T('ง4 ไม่มีข้อผิดพลาดในหน้าเกมตลอดชุดทดสอบ', er.length === 0, er);
  const n = done('รอบ 272 ผู้ตรวจระบบตอบคำถามเอง'); process.exit(n ? 1 : 0);
})().catch(e => { console.error('ERR', e); process.exit(1) });
