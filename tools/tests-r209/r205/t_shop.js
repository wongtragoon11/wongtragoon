// รอบ 205: เสียงร้านชุดเสียงจริง (ทดสอบเท่านั้น) ใช้: node r205/t_shop.js ไฟล์เกม
// ตรวจไฟล์เสียงที่ฝัง ที่มา ความยาวและความดังจากเสียงที่เกมถอดรหัสจริง แล้วเล่นแผงชาจริงด้วยปุ่ม ดูว่าแต่ละเหตุการณ์เล่นไฟล์ไหน ดังจากทางไหน ส่งรหัสให้คนรอบตัวหรือไม่
// งานในเมือง ดนตรี เครื่องที่สองได้ยิน และฉีดความผิดพลาดให้ตัวตรวจจับ และตัวซ่อมซ่อม
const fs = require('fs'), path = require('path');
const { mk, wrap, sleep, T, done, X0, Y0, CX, TY0 } = require('../r201/lib');
const CRED = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'build', 'credit205.json'), 'utf8'));
const S5N = { kettle: 2, rinse: 2, pour: 2, fill: 2, lid: 4, pot: 3, serve: 4, tap: 3, plate: 4, drop: 4, bell: 1, sit: 4, tip: 2, clap: 2, wood: 3, dump: 2, open: 2, close: 2, bath: 1, bathw: 1, crate: 2, clay: 2, weave: 2, scrape: 1, boil: 1 };
const NAMES = []; Object.keys(S5N).forEach(k => { for (let i = 1; i <= S5N[k]; i++)NAMES.push('r_s5' + k + '_' + i) });
const STEPSN = { 1: 'fire', 2: 'rinse', 3: 'leaf', 4: 'pour', 5: 'lid', 6: 'fill', 7: 'drop', 8: 'plate', 9: 'grind' };
const FIRST = { rinse: 's5rinse', leaf: 'r_leaves_41', pour: 's5pour', lid: 's5lid', fill: 's5fill', drop: 's5drop', plate: 's5plate', grind: 'grind' };
const near = (a, b, e) => typeof a === 'number' && Math.abs(a - b) <= (e || .011);
const K = (L, k) => (Array.isArray(L) ? L : []).filter(x => x[1] === k);
const okAll = (L, k, n) => { const E = K(L, k); return E.length === n && E.every(x => x[3] === 1) };
// ไฟล์ของหนึ่งชื่อในตารางเสียง (ชื่อไฟล์ ชื่อชุด หรือรายชื่อไฟล์) แบบเดียวกับที่เกมใช้
const FILES = "const FILES=x=>{const U=window.__AUDIO;return Array.isArray(x)?x.filter(n=>U.KN.url[n]):(U.KN.url[x]?[x]:U.rs(x))};";
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r205/t_shop.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file); const A = wrap(await H.client('ทดสอบเสียงร้าน', 'shop205@test.x')); await sleep(2500);
  await A.focus(); await A.press('q'); await sleep(300);
  for (let i = 0; i < 80 && !(await A.ev('window.__AUDIO.KN.done')); i++)await sleep(250);
  const Q = c => A.ev(c);
  const has = await Q('!!(window.__RJ200&&window.__RJ200.S5&&window.__RJ200.S5.fxs)');
  T('0 มีระบบเสียงร้านรอบ 205', has === true, has);
  if (has !== true) { done('เสียงร้าน รอบ 205'); await H.close(); process.exit(1) }
  await Q("(()=>{window.__MPLOG=[];if(!HOOK.__spy205){const o=HOOK.mpAct;HOOK.mpAct=c=>{window.__MPLOG.push([Date.now(),c]);return o(c)};HOOK.__spy205=1}return 1})()");
  const LOG = t0 => Q(`window.__RJ200.S5.S5.log.filter(x=>x[0]>=${t0})`);
  const MPL = t0 => Q(`window.__MPLOG.filter(x=>x[0]>=${t0}).map(x=>x[1])`);
  const CNT = () => Q('(()=>{const s=window.__RJ200.S5.S5;return {play:s.play,late:s.late,miss:s.miss}})()');
  // เสียงที่ไม่ได้เตรียมไว้ล่วงหน้า (นานๆ ใช้) ดังช้ากว่าคำบอกได้ไม่เกินครึ่งวินาที: รายการที่ยังไม่ดังต้องนับเป็นรอแล้วเล่นตาม และไม่มีรายการที่หายเงียบ
  const playedLate = (E, c0, c1) => { const no = E.filter(x => x[3] !== 1).length; return E.length > 0 && c1.late - c0.late >= no && c1.miss === c0.miss };
  // รอจนเสียงที่ดังค้างอยู่เหลือน้อย (เกมเล่นพร้อมกันได้ไม่เกิน 48 เสียง)
  const quiet = async () => { for (let i = 0; i < 40; i++) { const n = await Q('(()=>{const U=window.__AUDIO,c=HOOK.eng2.c();if(!c)return 0;let n=0;U.VM.live.forEach(r=>{if(r&&r.end>c.currentTime)n++});return n})()'); if (n < 20) return n; await sleep(150) } return -1 };

  // ---------- ก. ไฟล์ ที่มา และตาราง ----------
  const st = await Q(`(()=>{const U=window.__AUDIO,N=${JSON.stringify(NAMES)};return {url:N.filter(n=>U.KN.url[n]).length,bytes:N.filter(n=>U.KN.bytes[n]).length,cred:N.map(n=>U.KNBY[n]||''),dur:N.map(n=>U.KN.dur[n]),lp:U.KN.lp['r_s5boil_1'],bd:U.KN.dur['r_s5boil_1'],use:N.filter(n=>(window.__KNUSE||[]).some(a=>a[0]===n&&/^ดาวเหรินเจียน: /.test(a[1]))).length,prob:U.diag().problems}})()`);
  T('ก1 ไฟล์เสียงร้าน 58 ไฟล์ ฝังในชุดเสียงหลักครบ', st.url === 58 && st.bytes === 58, [st.url, st.bytes]);
  T('ก2 ที่มาของทุกไฟล์ตรงกับไฟล์ต้นฉบับที่ใช้สร้าง', Array.isArray(st.cred) && NAMES.every((n, i) => st.cred[i] === CRED[n] && /รอบ 205$/.test(CRED[n]) && /(FilmCow|rubberduck)/.test(CRED[n])), NAMES.filter((n, i) => !st.cred || st.cred[i] !== CRED[n]).slice(0, 5));
  T('ก3 ความยาวที่จดไว้ 0.08 ถึง 5.2 วินาที', Array.isArray(st.dur) && st.dur.every(d => d >= .08 && d <= 5.2), st.dur);
  T('ก4 เสียงน้ำเดือดมีจุดวนอยู่ในไฟล์', Array.isArray(st.lp) && near(st.lp[0], .3, .001) && st.lp[1] > 4 && st.lp[1] < st.bd, [st.lp, st.bd]);
  T('ก5 ตัวตรวจระบบเสียงทั้งเกม (คลังเสียง ดนตรี เสียงคนรอบตัว เอฟเฟกต์) ไม่มีปัญหา', Array.isArray(st.prob) && st.prob.length === 0, st.prob);
  T('ก6 ทุกไฟล์มีป้ายบอกหน้าที่ในคลังเสียงของผู้พัฒนา', st.use === 58, st.use);
  const own = await Q(`(()=>{const U=window.__AUDIO,N=new Set(${JSON.stringify(NAMES)}),hit=[],isS5=x=>typeof x==='string'&&(N.has(x)||/^s5[a-z]+$/.test(x));
    Object.keys(U.KNB).forEach(r=>(U.KNB[r]||[]).forEach(x=>{if(isS5(x))hit.push('KNB '+r)}));Object.keys(U.FT).forEach(k=>(U.FT[k]||[]).forEach(x=>{if(N.has(x))hit.push('FT '+k)}));
    Object.keys(U.PLA).forEach(c=>{if(/^rj/.test(c))return;(U.PLA[c]||[]).forEach(a=>{(Array.isArray(a[0])?a[0]:[a[0]]).forEach(x=>{if(isS5(x))hit.push('PLA '+c)})})});
    const M=window.__SFXX189&&window.__SFXX189.man;if(M&&M.al)Object.keys(M.al).forEach(a=>{if(N.has(M.al[a]))hit.push('al '+a)});
    const sip=M&&M.al?Object.keys(M.al).filter(a=>['r_sipw_3','r_sipw_5','r_sipw_7'].includes(M.al[a])):['ไม่มีรายการ'],tea=M&&M.al?Object.keys(M.al).filter(a=>M.al[a]==='r_leaves_41'):[];
    return {hit,sip,tea,it:M&&M.it?M.it.m_tealeaf:null}})()`);
  T('ก7 ไฟล์ใหม่มีเจ้าของเดียว ไม่ถูกใช้เป็นเสียงไอเทม ชนผนัง หน้าที่อื่น หรือเสียงเท้า', Array.isArray(own.hit) && own.hit.length === 0, own.hit);
  T('ก8 เสียงจิบชาไม่ซ้ำกับไอเทม เสียงตักใบชาเป็นไฟล์เดียวกับเสียงของไอเทมใบชา', Array.isArray(own.sip) && own.sip.length === 0 && JSON.stringify(own.tea) === '["r_q9i6u_1"]' && own.it === 'q9i6u', own);
  const tb = await Q(`(()=>{const R=window.__RJ200,T=R.T,U=window.__AUDIO,set=new Set(),bad=[];Object.keys(T.SND).forEach(k=>T.SND[k].forEach(e=>{(Array.isArray(e[0])?e[0]:[e[0]]).forEach(x=>{const m=/^r_(s5[a-z]+)_\\d+$/.exec(x);set.add(m?m[1]:x)})}));
    Object.keys(T.CODE).forEach(k=>{const c=T.CODE[k];if(!/^[a-z0-9]{1,10}$/.test(c))bad.push('fmt '+c);if(c==='coin')return;if(!U.ACTREG.includes(c))bad.push('reg '+c);const P=U.PLA[c];if(!P||!P.length)bad.push('pla '+c);else P.forEach(a=>{const L=Array.isArray(a[0])?[].concat(...a[0].map(U.knExp)):U.knExp(a[0]);if(!L.length)bad.push('file '+c)})});
    const vals=Object.values(T.CODE);return {used:[...set].filter(x=>/^s5/.test(x)).sort(),bad,dup:new Set(vals).size!==vals.length,reg:U.chkActRegistry(),steps:Object.keys(T.STEP).map(d=>T.STEP[d].sn),
     mk:Object.keys(T.MK).map(k=>k+':'+T.MK[k].sn).join(','),wk:Object.keys(T.WK).map(k=>k+':'+T.WK[k].sn).join(','),ev:Object.keys(T.EV).map(k=>k+':'+T.EV[k].sn).join(','),legacy:['cup','carry','chat','lid','boil','bell','leaf','pour','plate','grind','fire','drop'].map(k=>T.CODE[k]||'-'),cup:U.PLA.rjcup,carry:U.PLA.rjcarry,n:vals.length}})()`);
  T('ก9 ไฟล์ใหม่ทั้ง 25 ชุดมีที่ใช้ในตารางเสียง', JSON.stringify(tb.used) === JSON.stringify(Object.keys(S5N).map(k => 's5' + k).sort()), tb.used);
  T('ก10 รหัสเสียงให้คนรอบตัวครบ ไม่ซ้ำ ทุกรหัสมีไฟล์จริงฝั่งรับ ทะเบียนรหัสของทั้งเกมไม่มีปัญหา', Array.isArray(tb.bad) && tb.bad.length === 0 && tb.dup === false && Array.isArray(tb.reg) && tb.reg.length === 0 && tb.n === 53, [tb.bad, tb.reg, tb.n]);
  T('ก11 ขั้นชงชา 9 ขั้นใช้เสียงไม่ซ้ำกันตามสิ่งที่ทำจริง', JSON.stringify(tb.steps) === JSON.stringify(Object.keys(STEPSN).map(d => STEPSN[d])), tb.steps);
  T('ก12 โรงทำของ งานเก็บเกี่ยว และเหตุการณ์ในร้านใช้เสียงตรงงาน', tb.mk === 'grill:flame,candy:simmer,cup:clay,basket:weave,bouquet:flower,fbasket:flower,cloth:cloth,robe:snip,balm:grind' && tb.wk === 'leaf:leaf,wood:chop,water:splash,clay:clay,peach:bush,bloom:snip,cocoon:leaf,herb:bush' && tb.ev === 'caravan:horse,story:clap,rain:thunder', [tb.mk, tb.wk, tb.ev]);
  T('ก13 รหัสของเกมรุ่นก่อนยังมีเสียงฝั่งรับ (เครื่องที่เกมรุ่นเก่ายังค้าง)', JSON.stringify(tb.legacy) === JSON.stringify(['rjcup', 'rjcarry', 'rjchat', 'rjlid', 'rjboil', 'rjbell', 'rjleaf', 'rjpour', 'rjplate', 'rjgrind', 'rjfire', 'rjdrop']) && JSON.stringify(tb.cup) === '[["s5pot",0.55,0]]' && JSON.stringify(tb.carry) === '[["s5crate",0.5,0]]', [tb.legacy, tb.cup, tb.carry]);
  const ms = await Q(`(()=>{const U=window.__AUDIO;return {tea:U.MSTY&&U.MSTY.rjtea,city:U.MSTY&&U.MSTY.rjcity,mp:U.musDiag().problems}})()`);
  T('ก14 ทำนองดนตรีของโรงน้ำชาและเมืองหลินเจียง ตัวตรวจดนตรีไม่มีปัญหา', !!ms.tea && !!ms.city && ms.tea.bpm === 64 && ms.city.bpm === 84 && Array.isArray(ms.mp) && ms.mp.length === 0, ms);
  const nw = await Q(`(()=>{const n=NEWS.find(x=>x&&x.gd==='r205');const R=window.__RJ200;return {n:n?n.b.length:0,h:n?n.h:'',g:Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===R.S5.GT5),o:!!(window.__GOPEN&&typeof window.__GOPEN.r205==='function'),bad:/นิยาย|undefined|NaN/.test(JSON.stringify([n,R.S5.GL5])),ord:!!n&&!NEWS.some(x=>x&&x!==n&&/^r20[0-4]/.test(String(x.gd||''))&&x.id>=n.id)}})()`);
  // รอบ 206: ข่าวของรอบหลัง (รอบ 206 ขึ้นไป) ต้องได้เลขมากกว่าข่าวรอบ 205 ข้อนี้จึงตรวจเฉพาะว่าข่าวรอบ 205 อยู่หลังข่าวรอบ 200 ถึง 204 (แบบเดียวกับตัวตรวจในเกมของรอบ 205)
  T('ก15 ข่าว F5 9 บรรทัด อยู่หลังข่าวรอบ 200 ถึง 204 (เกมจึงประกาศเป็นข่าวใหม่ตอนเข้าเกม) คู่มือ U และคู่มือละเอียดของข่าว ไม่มีคำต้องห้าม', nw.n === 9 && nw.ord === true && nw.g === true && nw.o === true && nw.bad === false, nw);
  { const d = await A.dgh(); T('ก16 ตัวตรวจตอนเริ่มของทั้งเกมว่าง', d.length === 0, d) }
  { await A.play(); const t1 = await A.mark(); await A.press('F4', 500); const sy = await A.says(t1); const da = await Q("(()=>({len:DAILY_ANN.length,req:DAILY_REQ.every(p=>DAILY_ANN.indexOf(p)>=0),bad:/undefined|NaN|\\[object|นิยาย|ผู้ดูแลเกม/.test(DAILY_ANN)}))()");
    T('ก17 ข้อความประจำวัน (กด F4) เป็นสรุปงานล่าสุด (รอบ 219: เรื่องโลกปัจจุบัน โทรศัพท์มือถือ เรียกวินมอเตอร์ไซค์ผ่านโทรศัพท์ แอปไรเดอร์) คงจดหมายของผู้พัฒนา ไม่มีคำเสีย ข้อความที่บังคับของรอบ (DAILY_REQ) อยู่ครบ', sy.some(x => /^ข้อความประจำวัน /.test(x) && /รอบ 2(19|[2-9][0-9]) เรื่องโลกปัจจุบัน ย่านรื่นรมย์ กรุงเทพมหานคร/.test(x) && /เรียกวินมอเตอร์ไซค์ผ่านโทรศัพท์/.test(x) && !/เสก/.test(x) && /ข้าพเจ้ายังเป็นมือใหม่/.test(x) && /กดเอฟห้าฟังได้/.test(x)) && da.req === true && da.bad === false && da.len < 9000, [sy.map(x => x.slice(0, 60)), da]) }

  // ---------- ข. วัดเสียงที่เกมถอดรหัสแล้วจริง ----------
  const WANT = `(()=>{const U=window.__AUDIO;${JSON.stringify(NAMES)}.concat(['r_sipw_3','r_sipw_5','r_sipw_7','r_leaves_41']).forEach(n=>U.knWant(n,1));return ${JSON.stringify(NAMES)}.every(n=>U.KN.buf[n])})()`;
  for (let i = 0; i < 60; i++) { if (await Q(WANT)) break; await sleep(250) }
  const MS = await Q(`(()=>{const U=window.__AUDIO,R={};${JSON.stringify(NAMES)}.forEach(n=>{const b=U.KN.buf[n];if(!b){R[n]=null;return}const d=b.getChannelData(0),w=Math.floor(b.sampleRate*.05);let s=0,best=0;if(d.length<=w){for(let i=0;i<d.length;i++)s+=d[i]*d[i];best=s/d.length}else{for(let i=0;i<w;i++)s+=d[i]*d[i];best=s;for(let i=w;i<d.length;i++){s+=d[i]*d[i]-d[i-w]*d[i-w];if(s>best)best=s}best/=w}let pk=0;for(let i=0;i<d.length;i++){const a=Math.abs(d[i]);if(a>pk)pk=a}R[n]={dur:Math.round(b.duration*1000)/1000,db:Math.round(100*Math.log10(Math.max(best,1e-12)))/10,pk:Math.round(pk*100)/100,kd:U.KN.dur[n]}});return R})()`);
  const dec = NAMES.filter(n => MS[n]);
  T('ข1 ถอดรหัสได้ครบ 58 ไฟล์', dec.length === 58, NAMES.filter(n => !MS[n]));
  T('ข2 ความยาวหลังถอดรหัสตรงกับที่จดไว้ (ต่างไม่เกิน 0.08 วินาที)', dec.length === 58 && dec.every(n => Math.abs(MS[n].dur - MS[n].kd) <= .08), dec.filter(n => Math.abs(MS[n].dur - MS[n].kd) > .08).map(n => n + ' ' + MS[n].dur + '/' + MS[n].kd));
  T('ข3 ความดังทุกไฟล์อยู่ในช่วง ลบ 27 ถึง ลบ 17 เดซิเบล ยอดคลื่นไม่ชนเพดาน', dec.length === 58 && dec.every(n => MS[n].db >= -27 && MS[n].db <= -17 && MS[n].pk <= .99), dec.filter(n => !(MS[n].db >= -27 && MS[n].db <= -17 && MS[n].pk <= .99)).map(n => n + ' ' + MS[n].db + ' ' + MS[n].pk));
  const spread = Object.keys(S5N).filter(k => S5N[k] > 1).map(k => { const L = NAMES.filter(n => n.startsWith('r_s5' + k + '_') && MS[n]).map(n => MS[n].db); return [k, L.length ? Math.round((Math.max(...L) - Math.min(...L)) * 10) / 10 : 99] });
  T('ข4 ไฟล์ในชุดเดียวกันดังใกล้กัน (ต่างไม่เกิน 3.5 เดซิเบล)', spread.every(x => x[1] <= 3.5), spread.filter(x => x[1] > 3.5));
  console.log('  ความดังแต่ละชุด (เดซิเบล ค่าสูงสุดช่วง 50 มิลลิวินาที):', Object.keys(S5N).map(k => k + ' ' + NAMES.filter(n => n.startsWith('r_s5' + k + '_') && MS[n]).map(n => MS[n].db).join('/')).join(', '));
  const lpq = await Q(`(()=>{const U=window.__AUDIO,b=U.KN.buf['r_s5boil_1'];if(!b)return null;const d=b.getChannelData(0),sr=b.sampleRate,lp=U.KN.lp['r_s5boil_1'],a=Math.round(lp[0]*sr),e=Math.round(lp[1]*sr),w=Math.round(.1*sr);if(e+w>d.length)return {short:1};let sx=0,sy=0,sxx=0,syy=0,sxy=0;for(let i=0;i<w;i++){const x=d[a+i],y=d[e+i];sx+=x;sy+=y;sxx+=x*x;syy+=y*y;sxy+=x*y}const cv=sxy/w-sx*sy/w/w,c=cv/Math.sqrt((sxx/w-sx*sx/w/w)*(syy/w-sy*sy/w/w));let st=0;for(let i=a;i<e;i++)st+=Math.abs(d[i+1]-d[i]);return {corr:Math.round(c*1000)/1000,jump:Math.abs(d[e-1]-d[a]),step:st/(e-a),len:b.duration}})()`);
  T('ข5 เสียงน้ำเดือดวนต่อกันสนิท (เสียงหลังจุดวนเหมือนต้นวน รอยต่อไม่กระโดด)', !!lpq && lpq.corr > .95 && lpq.jump < lpq.step * 6, lpq);
  const lvb = await Q(`(()=>{const S=window.__RJ200.S5;for(let i=0;i<20;i++)S.lv5Scan(4);return {n:Object.keys(S.LV5).length,bad:S.lv5Bad()}})()`);
  T('ข6 ตัววัดเสียงในเกมวัดครบทุกไฟล์ และไม่ฟ้อง', lvb.n === 58 && Array.isArray(lvb.bad) && lvb.bad.length === 0, lvb);

  // ---------- ค. เล่นแผงชาจริงด้วยปุ่ม ----------
  const noEv = setInterval(() => { A.ev('(window.__RJ200.ses()&&window.__RJ200.ses().ev&&(window.__RJ200.ses().ev.at=1e12),1)').catch(() => {}) }, 700); noEv.unref();
  await Q(`(window.__RJ200.T.D(),S.rj200.reg=1,S.rj200.cash=5000,S.rj200.rep=0,S.rj200.up=0,Object.keys(S.rj200.stock).forEach(k=>S.rj200.stock[k]=300),S.rj200.rec=Object.keys(window.__RJ200.T.REC),S.rj200.st=100,1)`);
  const pre0 = await Q('window.__RJ200.S5.S5.pre'); await A.tp(CX, TY0 + 11); let miss = null, pre1 = pre0;
  for (let i = 0; i < 50; i++) { await sleep(300); miss = await Q('window.__RJ200.S5.teaMiss()'); pre1 = await Q('window.__RJ200.S5.S5.pre'); if (Array.isArray(miss) && !miss.length && pre1 > pre0) break }
  T('ค1 เข้าโรงน้ำชาแล้ว เสียงของแผงชาถูกเตรียมถอดรหัสไว้ก่อนเปิดแผง', Array.isArray(miss) && miss.length === 0 && pre1 > pre0, [miss, pre0, pre1]);
  await A.press('enter', 400); let s = await A.st();
  let t0 = await A.mark(); await A.press('enter', 500); let L = await LOG(t0), M = await MPL(t0);
  T('ค2 เปิดแผง: เสียงเลื่อนบานไม้และเหรียญค่าเช่า คนรอบตัวได้ยิน', s.t === 'เคาน์เตอร์แผงชาของเจ้า' && okAll(L, 'open', 2) && K(L, 'open')[0][2] === 's5open' && K(L, 'open')[1][2] === 'coins' && M.includes('rjopen') && (await Q('!!window.__RJ200.ses()')) === true, [s.t, L, M]);
  const custs = () => Q("window.__RJ200.ses()?window.__RJ200.ses().cust.map(c=>({id:c.id,seat:c.seat,st:c.st,rec:c.rec,w:c.w,pat:c.pat,tap:c.tap,opt:c.opt,pan:window.__RJ200.S5.seatPan(c)})):null");
  const waitN = async (n, ms) => { for (let i = 0; i < (ms || 15000) / 200; i++) { const c = await custs(); if (c && c.length >= n) return c; await sleep(200) } return await custs() };
  // ความอดทนของลูกค้าในชุดนี้ตั้งเป็น 200 วินาที ผลจึงไม่ขึ้นกับความเร็วเครื่องทดสอบ (ข้อเคาะถ้วยและเดินออกตั้งเวลารอเองตรงๆ)
  const patAll = () => Q('(window.__RJ200.ses().cust.forEach(c=>{c.pat=200000}),1)');
  t0 = await A.mark(); let C = await waitN(1); await sleep(1900); L = await LOG(t0); M = await MPL(t0);
  const E = K(L, 'enter');
  T('ค3 ลูกค้าคนแรกนั่งโต๊ะซ้ายสุด (ที่นั่ง 0 เสียงทางซ้าย)', !!C && C.length === 1 && C[0].seat === 0 && near(C[0].pan, -.7), C);
  T('ค4 ลูกค้าเข้า: กระดิ่งที่ประตูทางซ้าย เสียงเท้าบนพื้นไม้ 3 ก้าวเดินไปที่นั่ง แล้วเสียงนั่งลงที่ที่นั่ง ทุกเสียงดังจริง', E.length === 5 && E.every(x => x[3] === 1) && E[0][2] === 's5bell' && near(E[0][4], -.9) && E.slice(1, 4).every(x => /^r_st_wood_/.test(x[2])) && E[4][2] === 's5sit' && near(E[4][4], -.7) && E[1][4] <= E[2][4] && E[2][4] <= E[3][4] && E[3][4] <= E[4][4] && M.includes('rjenter'), [E, M]);
  await Q('(window.__RJ200.ses().next=0,1)'); C = await waitN(2); await Q('(window.__RJ200.ses().next=0,1)'); C = await waitN(3); await Q('(window.__RJ200.ses().next=1e12,1)'); await patAll();
  T('ค5 ลูกค้าคนที่สองและสามนั่งถัดไปทางขวา (ที่นั่ง 1 และ 2)', !!C && C.length === 3 && C[1].seat === 1 && C[2].seat === 2 && near(C[1].pan, -.23) && near(C[2].pan, .23), C);
  const take = async () => { await A.press('1', 250); const m = await A.st(); if (m.t !== 'รับคำสั่ง') return { fail: 'ไม่เข้าเมนูรับคำสั่ง', m }; const c = await Q("(()=>{const c=window.__RJ200.ses().cust.filter(x=>x.st==='wait').sort((a,b)=>b.w-a.w)[0];return c?{id:c.id,rec:c.rec,opt:c.opt,seat:c.seat,pan:window.__RJ200.S5.seatPan(c)}:null})()"); if (!c) return { fail: 'ไม่มีลูกค้ารอ' }; const t1 = await A.mark(); await A.press(String(c.opt.indexOf(c.rec) + 1), 250); return { c, L: await LOG(t1), M: await MPL(t1) } };
  const boilWait = async (id, extra) => { const ready = await Q(`window.__RJ200.ses().cust.find(x=>x.id===${id}).boil.ready`); while ((await A.mark()) < ready + extra) await sleep(100); return ready };
  const brew = async (c, lv2) => {
    await A.press('2', 250); const m = await A.st(); if (!/^ชง/.test(m.t || '')) return { fail: 'ไม่เข้าเมนูชง', m };
    const steps = await Q(`window.__RJ200.T.REC['${c.rec}'].s`), r = { steps, keys: [], bl: {}, cut0: await Q('window.__RJ200.S5.S5.cut') };
    for (let i = 0; i < steps.length; i++) {
      const d = steps[i];
      if (d === 1) {
        let t1 = await A.mark(); await A.press('1', 200); r.fire = await LOG(t1); r.bl.before = await Q('window.__RJ200.S5.bl()');
        const ready = await boilWait(c.id, 900); r.bl.on = await Q('window.__RJ200.S5.bl()'); r.bl.mp = await MPL(ready - 200);
        if (lv2) { await boilWait(c.id, 4800); r.bl.lv2 = await Q('window.__RJ200.S5.bl()') }
        t1 = await A.mark(); await A.press('1', 150); r.lift = await LOG(t1); r.bl.after = await Q('window.__RJ200.S5.bl()'); r.liftSay = await A.says(t1);
      } else {
        const t1 = await A.mark(); await A.press(String(d), 150); const L1 = await LOG(t1); r.keys.push([d, K(L1, STEPSN[d]).map(x => x[2] + ':' + x[3])]);
        if (i === steps.length - 1) { r.done = L1; r.vo = await Q("(()=>{const V=window.__RJ200.S5.VO.brew,c=HOOK.eng2.c();return V.map(x=>Math.round((x.end-c.currentTime)*1000)/1000)})()") }
      }
    }
    r.cut1 = await Q('window.__RJ200.S5.S5.cut'); r.m = await A.st(); return r
  };
  const serve = async () => { const t1 = await A.mark(); await A.press('3', 300); return { L: await LOG(t1), M: await MPL(t1), say: await A.says(t1) } };
  const o1 = await take();
  T('ค6 จดคำสั่ง: เสียงพู่กันเขียนบนกระดาษ', !o1.fail && okAll(o1.L, 'write', 1) && K(o1.L, 'write')[0][2] === 'quill' && o1.M.includes('rjwrite'), o1);
  const b1 = o1.fail ? { fail: 'ไม่ได้รับคำสั่ง' } : await brew(o1.c, true);
  T('ค7 ตั้งกา: เสียงกาโลหะวางบนเตาและเสียงไฟปะทุ ยังไม่มีเสียงน้ำเดือด', !b1.fail && okAll(b1.fire, 'fire', 2) && K(b1.fire, 'fire')[0][2] === 's5kettle' && K(b1.fire, 'fire')[1][2] === 'crackle' && b1.bl.before === null, [b1.fail, b1.fire, b1.bl]);
  T('ค8 น้ำเดือด: เสียงน้ำเดือดวนต่อเนื่องเริ่มเอง และส่งให้คนรอบตัว', !b1.fail && !!b1.bl.on && b1.bl.on.lv === 1 && Array.isArray(b1.bl.mp) && b1.bl.mp.includes('rjboil'), b1.bl);
  T('ค9 เดือดนานเกิน 4 วินาที เสียงน้ำเดือดดังขึ้นเตือน', !b1.fail && !!b1.bl.lv2 && b1.bl.lv2.lv === 2, b1.bl && b1.bl.lv2);
  T('ค10 ยกกาลง: เสียงกาโลหะ เสียงน้ำเดือดหยุดทันที ยกตอนเดือดพอดี', !b1.fail && okAll(b1.lift, 'lift', 1) && K(b1.lift, 'lift')[0][2] === 's5kettle' && b1.bl.after === null && (b1.liftSay || []).some(x => /ยกกาลงตอนน้ำเดือดพอดี/.test(x)), [b1.lift, b1.bl && b1.bl.after, b1.liftSay]);
  T('ค11 ทุกขั้นชงชาเล่นเสียงของขั้นนั้นจากไฟล์ที่ถูกต้อง', !b1.fail && b1.keys.length === b1.steps.length - 1 && b1.keys.every(([d, L1]) => L1.length === 1 && L1[0] === FIRST[STEPSN[d]] + ':1'), b1.keys);
  T('ค12 ชงเสร็จ: เสียงวางกาลงถาด เริ่มหลังเสียงขั้นสุดท้ายจบ ไม่ตัดเสียงขั้นสุดท้าย', !b1.fail && okAll(b1.done, 'pot', 1) && K(b1.done, 'pot')[0][2] === 's5pot' && Array.isArray(b1.vo) && b1.vo.length === 2 && b1.vo[1] >= b1.vo[0] + .1, [b1.done, b1.vo]);
  T('ค13 กดขั้นถัดไปเร็ว หางเสียงขั้นเก่าถูกตัด เสียงไม่ทับกัน', !b1.fail && b1.cut1 > b1.cut0, [b1.cut0, b1.cut1]);
  const v1 = await serve();
  T('ค14 เสิร์ฟ 5 ดาว: วางถ้วย เหรียญ เหรียญทิป และลูกค้าจิบชา ดังจากที่นั่งของลูกค้า', v1.say.some(x => /ได้ 5 ดาว/.test(x)) && okAll(v1.L, 'serve', 2) && okAll(v1.L, 'tip', 1) && okAll(v1.L, 'sip', 1) && K(v1.L, 'serve')[0][2] === 's5serve' && /^r_sipw_/.test(K(v1.L, 'sip')[0][2]) && v1.L.filter(x => ['serve', 'tip', 'sip'].includes(x[1])).every(x => near(x[4], o1.c.pan)) && ['rjserve', 'rjtip', 'rjsip'].every(c => v1.M.includes(c)), [v1.say, v1.L, v1.M, o1.c && o1.c.pan]);
  const o2 = await take(), b2 = o2.fail ? { fail: 1 } : await brew(o2.c, false), v2 = await serve();
  T('ค15 เสิร์ฟ 5 ดาวติดกัน: เหรียญทิปดังสองครั้ง', !o2.fail && !b2.fail && v2.say.some(x => /ได้ 5 ดาว/.test(x) && /5 ดาวติดกัน 2 ถ้วย/.test(x)) && okAll(v2.L, 'tip2', 2) && K(v2.L, 'tip2').every(x => x[2] === 's5tip' && near(x[4], o2.c.pan)), [o2.fail, b2.fail, v2.say, v2.L]);
  // ลูกค้าเคาะถ้วย และเดินออก
  C = await custs(); const c3 = (C || []).find(x => x.st === 'wait') || { id: -1, pan: 99 };
  t0 = await A.mark(); await Q(`(()=>{const c=window.__RJ200.ses().cust.find(x=>x.id===${c3.id});if(!c)return 0;c.tap=0;c.w=c.pat*.6+300;return 1})()`); await sleep(2400); L = await LOG(t0); M = await MPL(t0);
  const tapE = K(L, 'tap'), c3b = ((await custs()) || []).find(x => x.id === c3.id);
  T('ค16 ลูกค้ารอเกิน 6 ใน 10 ของความอดทน: เคาะถ้วยกับโต๊ะสองครั้งจากที่นั่งของเขา', tapE.length === 2 && tapE.every(x => x[2] === 's5tap' && x[3] === 1 && near(x[4], c3.pan)) && !!c3b && c3b.tap === 1 && M.includes('rjtap'), [tapE, c3b, M]);
  t0 = await A.mark(); await sleep(1600); L = await LOG(t0);
  T('ค17 เคาะแล้วไม่เคาะซ้ำทุกครึ่งวินาที', K(L, 'tap').length === 0, K(L, 'tap'));
  t0 = await A.mark(); await Q(`(()=>{const c=window.__RJ200.ses().cust.find(x=>x.id===${c3.id});if(c)c.w=c.pat*1.31;return 1})()`); await sleep(1300); L = await LOG(t0); M = await MPL(t0); let sy = await A.says(t0);
  const lv = K(L, 'leave');
  T('ค18 ลูกค้ารอนานเกินเดินออก: เสียงดันม้านั่งที่ที่นั่งของเขา แล้วเสียงเท้าเดินไปทางประตูซ้าย', sy.some(x => /รอนานเกินไป/.test(x)) && lv.length === 4 && lv.every(x => x[3] === 1) && lv[0][2] === 's5scrape' && near(lv[0][4], c3.pan) && lv.slice(1).every(x => /^r_st_wood_/.test(x[2])) && lv[1][4] > lv[2][4] && lv[2][4] > lv[3][4] && lv[3][4] < -.7 && M.includes('rjleave') && !((await custs()) || []).some(x => x.id === c3.id), [sy, lv, M]);
  await Q('(window.__RJ200.ses().next=0,1)'); C = await waitN(1); await Q('(window.__RJ200.ses().next=1e12,1)'); await patAll();
  T('ค19 ที่นั่งว่างแล้ว ลูกค้าใหม่นั่งโต๊ะซ้ายสุดที่ว่าง', !!C && C.length === 1 && C[0].seat === 0, C);
  await A.press('1', 250); const cw = await Q("(()=>{const c=window.__RJ200.ses().cust.filter(x=>x.st==='wait').sort((a,b)=>b.w-a.w)[0];return c?{id:c.id,rec:c.rec,opt:c.opt,pan:window.__RJ200.S5.seatPan(c)}:null})()");
  t0 = await A.mark(); if (cw) await A.press(String(((cw.opt.indexOf(cw.rec) + 1) % 4) + 1), 300); L = await LOG(t0); sy = await A.says(t0);
  T('ค20 จดคำสั่งผิด: ลูกค้าเดินออก มีเสียงดันม้านั่งและเสียงเดินออกจากที่นั่งของเขา', !!cw && sy.some(x => /จดผิด/.test(x)) && okAll(L, 'leave', 4) && near(K(L, 'leave')[0][4], cw.pan), [sy, K(L, 'leave')]);
  // พลาดครบสามครั้ง เททิ้ง และพักกา
  await Q('(window.__RJ200.ses().next=0,1)'); C = await waitN(1); await Q('(window.__RJ200.ses().next=1e12,1)'); await patAll();
  const o4 = await take(); let blOn4 = null, wk = 0;
  if (!o4.fail) { await A.press('2', 250); await A.press('1', 200); await boilWait(o4.c.id, 900); blOn4 = await Q('window.__RJ200.S5.bl()'); wk = (await Q(`window.__RJ200.T.REC['${o4.c.rec}'].s`)).find(x => x !== 1) }
  t0 = await A.mark(); for (let i = 0; i < 3; i++) await A.press(String(wk), 150); L = await LOG(t0); sy = await A.says(t0);
  T('ค21 พลาดครบสามครั้งระหว่างน้ำเดือด: เสียงเทน้ำทิ้ง และเสียงน้ำเดือดหยุด', !o4.fail && !!blOn4 && sy.some(x => /พลาดครบสามครั้ง/.test(x)) && okAll(L, 'dump', 1) && K(L, 'dump')[0][2] === 's5dump' && (await Q('window.__RJ200.S5.bl()')) === null, [o4.fail, blOn4, wk, sy, L]);
  await A.press('2', 250); s = await A.st(); await A.ev(`(mn.i=${(s.items || []).length - 1},1)`); t0 = await A.mark(); await A.press('enter', 300); L = await LOG(t0); sy = await A.says(t0);
  T('ค22 เลือกเททิ้งแล้วเริ่มชงใหม่: เสียงเทน้ำทิ้ง', /^ชง/.test(s.t || '') && sy.some(x => /เทชากานี้ทิ้งแล้ว/.test(x)) && okAll(L, 'dump', 1), [s.t, sy, L]);
  let blA = null, blB = null, blC = 0, blD = null, s2 = {};
  if (!o4.fail) {
    await A.press('2', 250); await A.press('1', 200); await boilWait(o4.c.id, 900);
    blA = await Q('window.__RJ200.S5.bl()'); await A.press('esc', 300); blB = await Q('window.__RJ200.S5.bl()'); await A.press('esc', 900); s = await A.st(); blC = await Q('window.__RJ200.S5.bl()');
    await A.press('enter', 900); s2 = await A.st(); blD = await Q('window.__RJ200.S5.bl()');
  }
  T('ค23 พักกาไว้ น้ำยังเดือดที่หน้าแผง ถอยออกจากเคาน์เตอร์ เสียงน้ำเดือดหยุด กลับมาที่เคาน์เตอร์ ดังต่อ', !!blA && !!blB && s.mode === 'play' && blC === null && s2.t === 'หน้าแผงชา' && !!blD, [blA, blB, s.mode, blC, s2.t, blD]);
  await A.press('2', 250); await A.press('1', 200); await A.press('esc', 250);
  // เหตุการณ์ในร้าน
  clearInterval(noEv); await sleep(900);
  t0 = await A.mark(); await Q("(()=>{const S=window.__RJ200.ses();S.ev={k:'',at:0,until:0,end:0};return 1})()"); await sleep(1300); L = await LOG(t0);
  const evk = await Q('window.__RJ200.ses().ev.k'), evsn = { caravan: 'horse', story: 'clap', rain: 'thunder' }[evk];
  T('ค24 เหตุการณ์ในร้านเล่นเสียงของเหตุการณ์ทันที (ขบวนพ่อค้าเสียงม้า นักเล่านิทานตบไม้ ฝนเสียงฟ้าร้อง)', !!evsn && K(L, evsn).length >= 1 && K(L, evsn).every(x => x[3] === 1), [evk, L]);
  const fc = await Q("(()=>{const S=window.__RJ200.S5,t=Date.now();S.fxs('clap');return S.S5.log.filter(x=>x[0]>=t).map(x=>x[2]+':'+x[3])})()");
  T('ค25 นักเล่านิทานตบไม้ลงบนโต๊ะสองครั้ง', JSON.stringify(fc) === '["s5clap:1","s5clap:1"]', fc);
  await A.press('9', 300); s = await A.st(); await A.ev('(mn.i=1,1)'); t0 = await A.mark(); await A.press('enter', 400); L = await LOG(t0); M = await MPL(t0);
  T('ค26 ปิดแผง: เสียงเลื่อนบานไม้ปิด แผงปิด ไม่มีเสียงน้ำเดือดค้าง', s.rj === 'yn' && okAll(L, 'close', 1) && K(L, 'close')[0][2] === 's5close' && M.includes('rjclose') && (await Q('window.__RJ200.ses()')) === null && (await Q('window.__RJ200.S5.bl()')) === null, [s, L, M]);
  // สั่งของมาส่ง ขยายแผง เอาของในตะกร้ามาใช้
  await Q('(S.rj200.stock.water=0,S.rj200.stock.coal=0,1)'); await A.play(); await A.press('enter', 400); await A.ev('(mn.i=1,1)'); await A.press('enter', 300); s = await A.st(); await A.ev('(mn.i=1,1)');
  t0 = await A.mark(); await A.press('enter', 400); L = await LOG(t0);
  T('ค27 ของมาส่ง: เสียงวางลังไม้และเหรียญ', s.rj === 'yn' && okAll(L, 'deliver', 2) && K(L, 'deliver')[0][2] === 's5crate' && K(L, 'deliver')[1][2] === 'coins', [s.rj, L]);
  await Q('(S.rj200.rep=80,S.rj200.cash=5000,1)'); await A.ev('(mn.i=8,1)'); await A.press('enter', 300); await A.ev('(mn.i=1,1)'); t0 = await A.mark(); await A.press('enter', 400); L = await LOG(t0); const up = (await A.rj()).up;
  T('ค28 ขยายแผง: ช่างไม้ตอกไม้สามครั้งและเหรียญ', up === 1 && okAll(L, 'build', 4) && K(L, 'build').slice(0, 3).every(x => x[2] === 's5wood') && K(L, 'build')[3][2] === 'coins', [up, L]);
  await Q('(S.rj200.g.bouquet=1,S.rj200.g.wood=3,S.rj200.g.water=3,S.rj200.g.leaf=4,S.rj200.deco=0,1)'); await A.ev('(mn.i=2,1)'); await A.press('enter', 300); s = await A.st();
  const conv = {}, cc0 = await CNT(); for (const [i, k] of [[3, 'flower'], [2, 'timber'], [1, 'pour'], [0, 'leaf']]) { await A.ev(`(mn.i=${i},1)`); t0 = await A.mark(); await A.press('enter', 250); conv[k] = K(await LOG(t0), k) }
  await sleep(700); const cc1 = await CNT();
  T('ค29 เอาของในตะกร้ามาใช้: เติมฟืนเสียงท่อนไม้ เทน้ำเสียงรินน้ำ คั่วใบชาเสียงใบชา ดังทันที', s.t === 'เอาของในตะกร้ามาใช้ที่แผง' && JSON.stringify(conv.timber.map(x => x[2] + ':' + x[3])) === '["s5wood:1","s5wood:1"]' && JSON.stringify(conv.pour.map(x => x[2] + ':' + x[3])) === '["s5pour:1"]' && JSON.stringify(conv.leaf.map(x => x[2] + ':' + x[3])) === '["r_leaves_41:1"]', [s.t, conv]);
  T('ค30 ประดับแผงด้วยดอกไม้: เสียงใบไม้ (นานๆ ใช้ จึงไม่เตรียมไว้ ครั้งแรกดังตามหลังคำบอกไม่เกินครึ่งวินาที ไม่เงียบ)', conv.flower.length === 1 && conv.flower[0][2] === 'leaves' && (conv.flower[0][3] === 1 || playedLate(conv.flower, cc0, cc1)), [conv.flower, cc0, cc1]);
  await A.play();

  // ---------- ง. งานในเมือง และกิจการ ----------
  t0 = await A.mark(); await Q(`(window.__RJ200.T.cross(${X0 + 300},${Y0 + 300},'ทดสอบข้ามไปในเมือง'),1)`); M = await MPL(t0); s = await A.st();
  T('ง00 ค่ายกลพาไปที่ใหม่ แล้วส่งรหัสเคลื่อนย้าย tp ให้คนรอบตัว (เดิมรหัสนี้ไม่เคยส่งออก บั๊กเดียวกับเสียงร้าน)', M.includes('tp') && s.x === X0 + 300 && s.y === Y0 + 300 && s.mode === 'play', [M, s]);
  let cm = null;
  for (let i = 0; i < 50; i++) { await sleep(300); cm = await Q(`(()=>{${FILES}const U=window.__AUDIO;return window.__RJ200.S5.CITYK.flatMap(FILES).filter(n=>!U.KN.buf[n]&&(U.KQ.fail[n]||0)<3)})()`); if (Array.isArray(cm) && !cm.length) break }
  T('ง0 เข้าเมืองแล้ว เสียงงานเก็บเกี่ยวและโรงทำของถูกเตรียมถอดรหัสไว้ก่อนทำงาน', Array.isArray(cm) && cm.length === 0, cm);
  // บันทึกเฉพาะเสียงของงานนั้น (งานที่ทำให้ฝีมือขึ้นขั้นมีเสียงระฆังขึ้นขั้นตามมา ซึ่งเป็นเสียงของระบบฝีมือ ไม่ใช่เสียงงาน)
  const wk2 = {}, WKSN = await Q('(()=>{const W=window.__RJ200.T.WK,o={};Object.keys(W).forEach(k=>o[k]=W[k].sn);return o})()');
  for (const k of ['clay', 'peach', 'herb', 'leaf', 'cocoon', 'bloom', 'wood', 'water']) { await Q('(S.rj200.st=100,1)'); t0 = await A.mark(); await Q(`(window.__RJ200.T.work('${k}'),1)`); await sleep(300); wk2[k] = K(await LOG(t0), WKSN[k]).map(x => x[1] + ':' + x[2] + ':' + x[3]) }
  T('ง1 งานในเมือง: ดินเหนียวเสียงดินเปียก ลูกท้อและสมุนไพรเสียงพุ่มไม้ ใบชาและรังไหมเสียงใบชา ดอกไม้เสียงกรรไกร ไผ่เสียงฟัน น้ำเสียงน้ำ ดังทันที', JSON.stringify(wk2) === JSON.stringify({ clay: ['clay:s5clay:1'], peach: ['bush:leaves:1'], herb: ['bush:leaves:1'], leaf: ['leaf:r_leaves_41:1'], cocoon: ['leaf:r_leaves_41:1'], bloom: ['snip:scissors:1'], wood: ['chop:hit_hack:1'], water: ['splash:splash:1'] }), wk2);
  t0 = await A.mark(); const bn = await Q("(()=>{const T=window.__RJ200.T;S.rj200.cash=500;S.rj200.st=40;S.rj200.bathT=0;const s=T.NPCS.find(x=>x.u==='@med');return T.buyNpc(s,s.lots.find(l=>l.k==='bath'))})()"); await sleep(400); L = await LOG(t0); M = await MPL(t0);
  T('ง2 อาบน้ำสมุนไพร: เสียงก้าวลงอ่างน้ำ แล้วน้ำในอ่างกระเพื่อม (เดิมเสียงน้ำกระเซ็นกับรินน้ำ)', bn === 1 && okAll(L, 'bath', 2) && K(L, 'bath')[0][2] === 's5bath' && K(L, 'bath')[1][2] === 's5bathw' && K(L, 'splash').length === 0 && M.includes('rjbath'), [bn, L, M]);
  // ทุกเสียงในตารางเล่นไฟล์จริงได้ (ขอถอดรหัสก่อนทีละเสียง แล้วรอให้เสียงที่ค้างน้อยลง เพราะเกมเล่นพร้อมกันได้ไม่เกิน 48 เสียง)
  const allk = await Q('Object.keys(window.__RJ200.T.SND)'), playOk = {};
  for (const k of allk) {
    for (let i = 0; i < 20; i++) { if (await Q(`(()=>{${FILES}const U=window.__AUDIO;let ok=1;window.__RJ200.T.SND['${k}'].forEach(e=>FILES(e[0]).forEach(n=>{U.knWant(n,1);if(!U.KN.buf[n])ok=0}));return ok})()`)) break; await sleep(150) }
    await quiet(); t0 = await A.mark(); await Q(`(window.__RJ200.S5.fxs('${k}'),1)`); const L1 = K(await LOG(t0), k), n = await Q(`window.__RJ200.T.SND['${k}'].length`); playOk[k] = L1.length === n && L1.every(x => x[3] === 1) ? 1 : L1.map(x => x[2] + ':' + x[3])
  }
  await sleep(2600);
  T('ง3 ทุกเสียงในตาราง (' + allk.length + ' เสียง) เล่นไฟล์จริงได้ทุกชั้น', allk.length === 53 && allk.every(k => playOk[k] === 1), Object.keys(playOk).filter(k => playOk[k] !== 1).map(k => k + '=' + JSON.stringify(playOk[k])));

  // ---------- จ. ดนตรี ----------
  await Q('(S.bgmLv=5,ambOn=true,1)'); const mus = {};
  for (const [nm, x, y, want] of [['tea', CX, TY0 + 11, 'rjtea'], ['city', X0 + 300, Y0 + 300, 'rjcity'], ['village', 280, 300, 'village']]) { await A.tp(x, y); await A.press('q', 200); await A.play(); for (let i = 0; i < 30; i++) { mus[nm] = await Q('window.__AUDIO.MUS.want'); if (mus[nm] === want) break; await sleep(200) } }
  T('จ1 ดนตรี: โรงน้ำชาทำนองโรงน้ำชา เมืองหลินเจียงทำนองเมือง หมู่บ้านลำธารใสทำนองหมู่บ้านเหมือนเดิม', mus.tea === 'rjtea' && mus.city === 'rjcity' && mus.village === 'village', mus);

  // ---------- ฉ. สองเครื่อง ----------
  await A.tp(CX, TY0 + 11);
  const B = wrap(await H.client('ทดสอบเพื่อนร่วมร้าน', 'shop205b@test.x')); await sleep(1500); await B.focus(); await B.press('q');
  await B.ev(`(window.__RJ200.T.D(),tele(${CX + 2},${TY0 + 12},'t'),mode='play',mn=null,1)`); await sleep(7000);
  await Q("(()=>{const S=window.__RJ200.S5;S.fxs('serve',0);setTimeout(()=>S.fxs('tap',0),500);setTimeout(()=>S.fxs('bell'),1000);setTimeout(()=>S.fxs('pot'),1500);return 1})()"); await sleep(5000);
  const al = await B.ev("window.__AUDIO.SPA.alog.map(x=>x[2]+':'+x[3])");
  T('ฉ1 อีกเครื่องที่ยืนในโรงน้ำชาได้ยินเสียงร้าน (วางถ้วย เคาะถ้วย กระดิ่ง วางกา)', Array.isArray(al) && ['rjserve:1', 'rjtap:1', 'rjbell:1', 'rjpot:1'].every(c => al.includes(c)), al);
  await B.ev("(()=>{const U=window.__AUDIO;['r_s5pot_1','r_s5pot_2','r_s5pot_3','r_s5crate_1','r_s5crate_2'].forEach(n=>U.knWant(n,1));return 1})()"); await sleep(1500);
  const oldp = await B.ev(`(()=>{const U=window.__AUDIO;return [U.plAct('rjcup',S.x+1,S.y,{},0),U.plAct('rjcarry',S.x+1,S.y,{},0)]})()`);
  T('ฉ2 รหัสจากเกมรุ่นก่อน (rjcup rjcarry) เล่นเสียงชุดใหม่ได้', JSON.stringify(oldp) === '[true,true]', oldp);
  const bchk = await B.chk();
  T('ฉ3 เครื่องที่สองไม่มีข้อผิดพลาด ตัวตรวจว่าง', B.errs().length === 0 && bchk.length === 0, [B.errs().slice(0, 4), bchk]);
  // เครื่องที่สองออกไปก่อน (ยืนข้างเคาน์เตอร์แล้ว Enter จะถามว่าจะคุยกับเขาหรือใช้เคาน์เตอร์)
  await B.ev("(tele(280,300,'t'),mode='play',mn=null,1)"); await sleep(1500); await B.page.close(); await sleep(1500);

  // ---------- ช. ฉีดความผิดพลาด ตัวตรวจต้องจับได้ ตัวซ่อมต้องซ่อมได้ ----------
  await A.tp(CX, TY0 + 11); await Q('(S.rj200.st=100,1)'); const t0g = await A.mark(); await A.press('enter', 400); await A.ev('(mn.i=0,1)'); await A.press('enter', 400);
  await Q('(window.__RJ200.ses()&&(window.__RJ200.ses().next=1e12,window.__RJ200.ses().ev.at=1e12),1)'); await sleep(20000); s = await A.st();
  T('ช0 เปิดแผงรอบใหม่ (แผงขยายแล้ว รับลูกค้าได้ 5 คน) อยู่ที่หน้าแผง', s.t === 'หน้าแผงชา' && (await Q('window.__RJ200.ses()&&window.__RJ200.ses().cap')) === 5, [s.t, await Q('window.__RJ200.ses()&&window.__RJ200.ses().cap'), (await A.says(t0g)).slice(-4), await A.rj().then(o => o && [o.cash, o.rep, o.up, o.reg, o.stock])]);
  // ตัวตรวจทำงานสองครั้งห่าง 3 วินาที (เลื่อนนาฬิกาในคำสั่งเดียว ตัวเดินเวลาจึงแทรกไม่ได้) แล้วเรียกเฉพาะตัวซ่อมของรอบ 205
  const SYNC = (inj, chk) => `(()=>{const R=window.__RJ200,S5=R.S5,RN=Date.now,t=RN.call(Date);const out={};try{const F5=(window.__R5FXH||[]).filter(f=>/'s5bl'/.test(String(f)));out.nf=F5.length;${inj};Date.now=()=>t;out.r1=S5.bad(false);Date.now=()=>t+3000;out.r2=S5.bad(false);const fx=[];F5.forEach(f=>{try{f(fx)}catch(e){fx.push(['ERR',String(e&&e.message)])}});out.fx=fx.map(x=>x[0]);${chk};Date.now=()=>t+3100;out.r3=S5.bad(false)}catch(e){out.err=String(e&&e.message)}finally{Date.now=RN}return out})()`;
  const fake = "const c={id:99901,per:0,rec:'lj',line:'ทดสอบ',st:'brew',w:0,pat:200000,opt:['lj','jh','zao','ol'],rem:[1,2,3,4,5,6],mist:0,pen:0,used:1,boil:{ready:t-1000,off:0,cueT:0},reg:0,seat:3,tap:1};R.ses().cust.push(c);S5.blSync();out.bl0=!!S5.bl();";
  const unfake = "(()=>{const S=window.__RJ200.ses();if(S)S.cust=S.cust.filter(x=>x.id<99900);window.__RJ200.S5.blSync();return 1})()";
  const g1 = await Q(SYNC(fake + "c.boil.off=1;", "out.bl1=S5.bl()")); await Q(unfake);
  T('ช1 เสียงน้ำเดือดค้างทั้งที่ยกกาแล้ว: ตัวตรวจฟ้องเมื่อค้างเกิน 2.5 วินาที ตัวซ่อมปิดเสียง', g1.nf === 1 && g1.bl0 === true && !(g1.r1 || []).some(x => /น้ำเดือด/.test(x)) && (g1.r2 || []).some(x => /เสียงน้ำเดือดค้าง/.test(x)) && (g1.fx || []).includes('s5bl') && g1.bl1 === null && !(g1.r3 || []).some(x => /น้ำเดือด/.test(x)), g1);
  const g2 = await Q(SYNC(fake + "S5.blStop();", "out.bl1=!!S5.bl()")); await Q(unfake);
  T('ช2 น้ำเดือดแต่ไม่มีเสียง: ตัวตรวจฟ้อง ตัวซ่อมเปิดเสียงน้ำเดือด', (g2.r2 || []).some(x => /ไม่มีเสียงน้ำเดือด/.test(x)) && (g2.fx || []).includes('s5bl') && g2.bl1 === true && !(g2.r3 || []).some(x => /น้ำเดือด/.test(x)), g2);
  const g3 = await Q(SYNC("const S=R.ses();[99902,99903].forEach(id=>S.cust.push({id,per:1,rec:'lj',line:'ทดสอบ',st:'wait',w:0,pat:200000,opt:['lj','jh','zao','ol'],rem:[],mist:0,pen:0,used:0,boil:null,reg:0,seat:0,tap:1}));", "out.seats=R.ses().cust.map(c=>c.seat)")); await Q(unfake);
  T('ช3 ลูกค้าสองคนนั่งที่เดียวกัน: ตัวตรวจฟ้อง ตัวซ่อมจัดที่นั่งใหม่ไม่ซ้ำ', (g3.r1 || []).some(x => /ที่นั่ง/.test(x)) && (g3.fx || []).includes('s5seat') && Array.isArray(g3.seats) && g3.seats.length === 2 && new Set(g3.seats).size === 2 && !(g3.r3 || []).some(x => /ที่นั่ง/.test(x)), g3);
  const g4 = await Q(SYNC("delete window.__GOPEN.r205;const i=window.__GDX.findIndex(x=>x&&x[0]===S5.GT5);if(i>=0)window.__GDX.splice(i,1);", "out.ok=typeof window.__GOPEN.r205==='function'&&window.__GDX.some(x=>x&&x[0]===S5.GT5)"));
  T('ช4 คู่มือเสียงร้านหาย: ตัวตรวจฟ้อง ตัวซ่อมใส่คืน', (g4.r1 || []).some(x => /คู่มือเสียงร้านหาย/.test(x)) && (g4.fx || []).includes('s5u') && g4.ok === true && !(g4.r3 || []).some(x => /คู่มือ/.test(x)), g4);
  for (let i = 0; i < 25 && !(await Q('(()=>{const K=window.__AUDIO.KQ;return !K.busy&&!K.q.length})()')); i++)await sleep(200);
  const g5 = await Q(SYNC("const U=window.__AUDIO;out.del=['r_s5lid_1','r_s5pot_2','r_s5tip_1'].filter(n=>U.KN.buf[n]);out.del.forEach(n=>{delete U.KN.buf[n];delete U.KN.off[n];U.KN.ok--});", "out.n=S5.teaMiss().length"));
  let g5b = null; for (let i = 0; i < 15; i++) { await sleep(200); g5b = await Q('window.__RJ200.S5.teaMiss()'); if (Array.isArray(g5b) && !g5b.length) break }
  T('ช5 เสียงของโรงน้ำชาหายจากหน่วยความจำ: ตัวตรวจฟ้อง ตัวซ่อมสั่งถอดรหัสใหม่ ได้คืนครบ', (g5.del || []).length === 3 && (g5.r2 || []).some(x => /ยังไม่ได้ถอดรหัส 3 ไฟล์/.test(x)) && (g5.fx || []).includes('s5dec') && Array.isArray(g5b) && g5b.length === 0, [g5, g5b]);
  const g6 = await Q(`(()=>{const S=window.__RJ200.S5,o=S.LV5.r_s5lid_1;if(!o)return {none:1};S.LV5.r_s5lid_1=[-41,o[1]];const a=S.lv5Bad();S.LV5.r_s5lid_1=[o[0],o[1]+.5];const b=S.lv5Bad();S.LV5.r_s5lid_1=o;return {a,b,c:S.lv5Bad()}})()`);
  T('ช6 ไฟล์เบาผิดปกติ หรือยาวไม่ตรงหลังถอดรหัส: ตัววัดฟ้อง', !g6.none && g6.a.some(x => /ดังหรือเบาผิดปกติ/.test(x)) && g6.b.some(x => /ยาวไม่ตรง/.test(x)) && g6.c.length === 0, g6);
  const g7 = await Q(`(()=>{const R=window.__RJ200,T=R.T,S=R.S5,U=window.__AUDIO,out={};const a=T.SND.tap[0][0];T.SND.tap[0][0]='s5ไม่มี';out.a=S.bad(true);T.SND.tap[0][0]=a;const b=T.STEP[2].sn;T.STEP[2].sn='pour';out.b=S.bad(true);T.STEP[2].sn=b;const m=U.MSTY.rjtea;delete U.MSTY.rjtea;out.c=S.bad(true);U.MSTY.rjtea=m;const k=U.KNBY.r_s5bell_1;delete U.KNBY.r_s5bell_1;out.d=S.bad(true);U.KNBY.r_s5bell_1=k;const lp=U.KN.lp.r_s5boil_1;U.KN.lp.r_s5boil_1=null;out.e=S.bad(true);U.KN.lp.r_s5boil_1=lp;const ev=T.EV.rain.sn;T.EV.rain.sn='ไม่มี';out.f=S.bad(true);T.EV.rain.sn=ev;out.g=S.bad(true);return out})()`);
  T('ช7 ตารางชี้ไฟล์ที่ไม่มี ขั้นชงชาใช้เสียงซ้ำ ทำนองหาย ที่มาหาย จุดวนหาย เหตุการณ์ไม่มีเสียง: ตัวตรวจตอนเริ่มฟ้องทุกแบบ', g7.a.some(x => /ชี้ไฟล์ที่ไม่มี/.test(x)) && g7.b.some(x => /ใช้เสียงเดียวกัน/.test(x)) && g7.c.some(x => /ทำนอง/.test(x)) && g7.d.some(x => /ไม่มีบันทึกที่มา/.test(x)) && g7.e.some(x => /จุดวน/.test(x)) && g7.f.some(x => /เหตุการณ์ในร้าน rain ไม่มีเสียง/.test(x)) && g7.g.length === 0, g7);
  const g8 = await Q(`(()=>{const S=window.__RJ200.S5,s=S.S5,mt=s.mt.slice(),pt=s.pt.slice(),t=Date.now();s.mt=[];for(let i=0;i<10;i++)s.mt.push(t-i*100);s.pt=s.pt.filter(x=>t-x>=60000);const a=S.bad(false).filter(x=>/ไม่ดังเลย/.test(x));s.mt=mt;s.pt=pt;const b=S.bad(false).filter(x=>/ไม่ดังเลย/.test(x));return {a,b}})()`);
  T('ช8 เสียงร้านไม่ดังเลยทั้งนาที: ตัวตรวจฟ้อง', g8.a.length === 1 && g8.b.length === 0, g8);
  const g9 = await Q(`(()=>{const S=window.__RJ200.S5,s=S.S5,tx=s.tx,pl=s.play;s.tx=0;s.play=Math.max(5,pl);const a=S.bad(false).filter(x=>/ไม่ได้ส่งให้คนรอบตัว/.test(x));s.tx=tx;s.play=pl;const m=HOOK.mpAct;HOOK.mpAct=null;const b=S.bad(true).filter(x=>/ช่องส่งเสียงให้คนรอบตัว/.test(x));HOOK.mpAct=m;return {a,b,tx,c:S.bad(false).filter(x=>/คนรอบตัว/.test(x))}})()`);
  T('ช9 เสียงร้านดังแต่ไม่ได้ส่งให้คนรอบตัว (บั๊กเดิมตั้งแต่รอบ 200) หรือไม่มีช่องส่ง: ตัวตรวจฟ้อง', g9.a.length === 1 && g9.b.length === 1 && g9.tx > 0 && g9.c.length === 0, g9);
  await A.press('9', 300); await A.ev('(mn.i=1,1)'); await A.press('enter', 400); await A.play();

  // ---------- ซ. สรุป ----------
  await sleep(4500);
  const chk = await A.chk();
  T('ซ1 ตัวตรวจเบื้องหลังทั้งเกมว่าง แผงปิดแล้ว', chk.length === 0 && (await Q('window.__RJ200.ses()')) === null, chk);
  T('ซ2 ไม่มีข้อผิดพลาดในคอนโซล ไม่มีคำเตือน', A.errs().length === 0 && A.warns.length === 0, [A.errs().slice(0, 4), A.warns.slice(0, 4)]);
  T('ซ3 ระบบเสียงร้านไม่มีข้อผิดพลาดสะสม', (await Q('window.__RJ200.err')) === 0 && (await Q('window.__RJ200.S5.S5.blerr')) === 0, [await Q('window.__RJ200.err'), await Q('window.__RJ200.last')]);
  const n = done('เสียงร้าน รอบ 205'); await H.close(); process.exit(n ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
