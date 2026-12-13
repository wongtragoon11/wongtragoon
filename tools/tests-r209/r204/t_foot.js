// รอบ 204: เสียงเท้าก้าวเต็มทั้งก้าว (ทดสอบเท่านั้น) ใช้: node r204/t_foot.js ไฟล์เกม
// วัดจากเสียงที่เกมถอดรหัสแล้วจริง: ความยาว ความดัง และพลังงานช่วงต้นก้าว ของทุกไฟล์ในทุกชุดเสียงเท้า แล้วเดินจริงบนทุกพื้น
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const NEW6 = ['dirt', 'grass', 'leaves', 'dryleaf', 'woods', 'water'];
const WANT = { dirt: 8, grass: 8, leaves: 8, dryleaf: 8, woods: 8, water: 5, wade: 5, splash: 6 };
const seq = (p, a, b) => { const o = []; for (let i = a; i <= b; i++)o.push(p + i); return o };
const KEEP = { gravel: seq('r_st_gravel_', 1, 6), stone: seq('r_st_stone_', 1, 6), wood: seq('r_st_wood_', 1, 6), mud: seq('r_st_mud_', 1, 6), sand: seq('r_st_sand_', 1, 6), snow: seq('r_st_snow_', 1, 4), tallgrass: seq('r_st_tallgrass_', 1, 6),
  pier77: seq('footstep_wood_00', 0, 4), street77: seq('footstep_concrete_00', 0, 4), carpet77: seq('footstep_carpet_00', 0, 4), hall77: seq('Footstep', 1, 10) };
// วัดเสียงที่ถอดรหัสแล้ว: ความยาว ความดังสูงสุดของช่วง 50 มิลลิวินาที (เดซิเบล) และสัดส่วนพลังงานใน 0.17 วินาทีแรกนับจากจุดเริ่มเสียง
const MEAS = `(()=>{const U=window.__AUDIO,R={};const one=n=>{const b=U.KN.buf[n];if(!b)return null;const d=b.getChannelData(0),sr=b.sampleRate,off=Math.floor((U.KN.off[n]||0)*sr),w=Math.floor(sr*.05),hp=Math.max(1,Math.floor(sr*.005));const q=new Float64Array(d.length+1);for(let i=0;i<d.length;i++)q[i+1]=q[i]+d[i]*d[i];let best=0;for(let i=0;i+w<=d.length;i+=hp){const v=(q[i+w]-q[i])/w;if(v>best)best=v}if(d.length<w)best=q[d.length]/Math.max(1,d.length);const tot=q[d.length]-q[off],f=q[Math.min(d.length,off+Math.floor(sr*.17))]-q[off];let pk=0;for(let i=0;i<d.length;i++){const a=Math.abs(d[i]);if(a>pk)pk=a}return{n,dur:Math.round(b.duration*1000)/1000,loud:Math.round(100*Math.log10(Math.max(best,1e-12)))/10,f170:tot>0?Math.round(100*f/tot)/100:0,pk:Math.round(pk*100)/100}};Object.keys(U.FT).forEach(k=>{R[k]=U.FT[k].map(one)});return R})()`;
const WANTALL = `(()=>{const U=window.__AUDIO;Object.keys(U.FT).forEach(k=>U.knWant(U.FT[k],1));return 1})()`;
// หาพิกัดของพื้นแต่ละชุดจากแผนที่จริง
const SPOTS = `(()=>{const U=window.__AUDIO,R={};const put=(x,y,zid)=>{const sf=U.surfAt(x,y),P=U.FSURF[sf];if(P&&P.set&&!R[P.set])R[P.set]=[x,y,sf,zid]};Z.forEach(z=>{if(!Array.isArray(z.r))return;const a=z.r;[[.5,.5],[.3,.3],[.7,.7],[.2,.8],[.8,.2],[.5,.2],[.5,.8]].forEach(f=>put(Math.round(a[0]+(a[2]-a[0])*f[0]),Math.round(a[1]+(a[3]-a[1])*f[1]),z.id))});try{(U.WATERS||[]).forEach(w=>(w.pts||[]).forEach(p=>{for(let dx=-3;dx<=3;dx++)for(let dy=-3;dy<=3;dy++)put(p[0]+dx,p[1]+dy,'น้ำ')}))}catch(e){}return R})()`;
const STEP = (x, y, n) => `(()=>{const U=window.__AUDIO,F=U.FOOT,o=[S.x,S.y,S.alt,S.fl],out=[];S.x=${x};S.y=${y};S.alt=0;S.fl=false;const p0=F.played,m0=F.miss,e0=F.err;try{for(let i=0;i<${n};i++){F.t=0;U.stepPlay();out.push(F.lastN)}}finally{S.x=o[0];S.y=o[1];S.alt=o[2];S.fl=o[3]}return{names:out,played:F.played-p0,miss:F.miss-m0,err:F.err-e0,surf:F.surf}})()`;
// จำลองจังหวะก้าวด้วยนาฬิกาที่กำหนดเอง (ไม่ขึ้นกับความเร็วเครื่องทดสอบ) คืนความดังของแต่ละก้าวเทียบกับความดังของพื้น
const PACE = (x, y, iv) => `(()=>{const U=window.__AUDIO,F=U.FOOT,o=[S.x,S.y,S.alt,S.fl],RN=Date.now,IV=${JSON.stringify(iv)},out=[];S.x=${x};S.y=${y};S.alt=0;S.fl=false;let t=RN.call(Date)+1000;F.t=0;try{Date.now=()=>t;U.stepPlay();IV.forEach(d=>{t+=d;Date.now=()=>t;U.stepPlay();const P=U.FSURF[F.surf];out.push(F.cur&&P?Math.round(100*F.cur.g.gain.value/P.g)/100:null)})}finally{Date.now=RN;F.t=0;S.x=o[0];S.y=o[1];S.alt=o[2];S.fl=o[3]}return out})()`;
const FIX = `(()=>{const fx=[];(window.__R5FXH||[]).forEach(f=>{try{f(fx)}catch(e){fx.push(['ERR',String(e&&e.message)])}});return fx.filter(x=>/^f204|ERR/.test(x[0]))})()`;
const BAD = `(window.__FT204?window.__FT204.bad(false):['ไม่มีระบบรอบ 204'])`;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r204/t_foot.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file); const A = wrap(await H.client('ทดสอบเสียงเท้า', 'foot204@test.x')); await sleep(2500);
  await A.focus(); await A.press('q'); await sleep(300);
  // รอให้ชุดหลักถอดรหัสเสร็จ แล้วขอถอดทุกไฟล์ของทุกชุดเสียงเท้า (ไฟล์รุ่นก่อนเก็บเสียงเท้าบางชุดไว้นอกชุดหลัก)
  for (let i = 0; i < 80 && !(await A.ev('window.__AUDIO.KN.done')); i++)await sleep(250);
  const eagerSec0 = await A.ev('(()=>{const U=window.__AUDIO;let s=0;U.KQ.eagerSet.forEach(n=>{if(U.KN.buf[n])s+=U.KN.buf[n].duration});return Math.round(s*10)/10})()');
  const ready0 = await A.ev(`(()=>{const U=window.__AUDIO,R={};Object.keys(U.FT).forEach(k=>{R[k]=U.FT[k].filter(n=>U.KN.buf[n]).length+'/'+U.FT[k].length});return R})()`);
  for (let r = 0; r < 12; r++) { await A.ev(WANTALL); await sleep(600); if (await A.ev(`Object.keys(window.__AUDIO.FT).every(k=>window.__AUDIO.FT[k].every(n=>window.__AUDIO.KN.buf[n]))`)) break }
  const M = await A.ev(MEAS), FT = await A.ev('(()=>{const U=window.__AUDIO,R={};Object.keys(U.FT).forEach(k=>{R[k]=U.FT[k].slice()});return R})()');
  const F204 = await A.ev('window.__AUDIO.FT204||null');
  const FS = await A.ev('(()=>{const U=window.__AUDIO,R={};Object.keys(U.FSURF).forEach(k=>{R[k]={set:U.FSURF[k].set,g:U.FSURF[k].g}});return R})()');
  const HARD = { street77: 1, carpet77: 1, m5con1: 1, m5con2: 1, m5con4: 1, m5con5: 1, m5con6: 1, m5con10: 1, m5cem: 1, m5sgr: 1, m5grv: 1, m5til1: 1, m5til2: 1, m5til3: 1, m5hwd: 1, m5met: 1, m5crp: 1, m5wod: 1, m5dek: 1, m5mat: 1 }/* รอบ 226: ชุดเสียงเท้าของโลกปัจจุบัน 18 ชุด ก้าวเดี่ยวสั้นตามธรรมชาติ (เหมือนในตัวเกม) */, usedSets = [...new Set(Object.keys(FS).map(k => FS[k].set))];
  console.log('ชุดหลักที่ถอดรหัสไว้ล่วงหน้า', eagerSec0, 'วินาที / เสียงเท้าที่พร้อมก่อนขอ', JSON.stringify(ready0));

  // ---------- ก. ตารางชุดเสียงเท้า ----------
  T('ก1 มีตารางชุดก้าวเต็ม FT204 ครบ 8 ชุด จำนวนไฟล์ตรง', !!F204 && Object.keys(WANT).every(k => Array.isArray(F204[k]) && F204[k].length === WANT[k]) && Object.keys(F204).length === 8, F204 && Object.keys(F204).map(k => k + ':' + (F204[k] || []).length));
  T('ก2 ชุดที่ใช้จริงของ 8 พื้นตรงกับชุดก้าวเต็มทุกไฟล์ ไม่ถูกตัวเลือกชุดของรอบ 189 ทับ', !!F204 && Object.keys(WANT).every(k => JSON.stringify(FT[k]) === JSON.stringify(F204[k])), Object.keys(WANT).filter(k => !F204 || JSON.stringify(FT[k]) !== JSON.stringify(F204[k])).map(k => k + ':' + (FT[k] || []).slice(0, 2)));
  T('ก3 ชุดของพื้นที่ไม่ได้แก้ (กรวด หิน ไม้ โคลน ทราย หิมะ พงหญ้าสูง และพื้นในนคร) เหมือนเดิมทุกไฟล์', Object.keys(KEEP).every(k => JSON.stringify(FT[k]) === JSON.stringify(KEEP[k])), Object.keys(KEEP).filter(k => JSON.stringify(FT[k]) !== JSON.stringify(KEEP[k])).map(k => k + ':' + JSON.stringify(FT[k])));
  // รอบ 206: โลกปัจจุบันเพิ่มชุดเสียงเท้า 3 ชุด (mwconc mwgrass mwgravel) และพื้น 7 แบบ จำนวนในข้อ ก4 ข2 ข10 ข11 จึงเพิ่มตาม ชุดคอนกรีตเป็นเสียงกระทบสั้นแบบพื้นปูน (HARD เหมือนในตัวเกม)
  // รอบ 207: โลกปัจจุบันเพิ่มอีก 2 ชุด (mwstone ทางเท้าปูแผ่นหิน 3 ไฟล์ mwtile ลานปูกระเบื้อง 8 ไฟล์) ชุดกรวดเปลี่ยนเป็นก้าวเดี่ยวก้าวละไฟล์ (ผู้บงการสั่งตัดเสียงก้าวที่ติดท้าย) ทั้งสามชุดเป็นก้าวเดี่ยวที่บันทึกมาเป็นก้าวละไฟล์ สั้นตามธรรมชาติ (HARD เหมือนในตัวเกม)
  T('ก4 จำนวนชุดเสียงเท้าทั้งหมด 37 ชุด (รอบ 226: ชุดของโลกปัจจุบัน 5 ชุดเดิมออก ชุดใหม่ 18 ชุด) ไม่มีชุดว่าง ชุดของโลกปัจจุบันอย่างน้อย 3 ไฟล์ (ก้าวเดี่ยวที่ไม่ซ้ำกัน) ชุดอื่นอย่างน้อย 4 ไฟล์', Object.keys(FT).length === 37 && Object.keys(FT).every(k => FT[k].length >= (/^m5/.test(k) ? 3 : 4)), Object.keys(FT).map(k => k + ':' + FT[k].length));
  const allN = [].concat(...Object.keys(WANT).map(k => (F204 || {})[k] || []));
  T('ก5 ไม่มีไฟล์ไหนอยู่สองชุด', new Set(allN).size === allN.length && allN.length === 56, allN.length);
  const info = await A.ev(`(()=>{const U=window.__AUDIO,L=${JSON.stringify(allN)};return L.map(n=>({n,url:!!U.KN.url[n],emb:!!U.KN.bytes[n],by:U.KNBY[n]||'',d:U.KN.dur[n],eager:U.KQ.eagerSet.has(n),buf:!!U.KN.buf[n]}))})()`);
  T('ก6 ไฟล์ของชุดก้าวเต็มอยู่ครบและฝังในชุดเสียงหลักทุกไฟล์', info.length === 56 && info.every(i => i.url && i.emb), info.filter(i => !i.url || !i.emb).map(i => i.n));
  T('ก7 ทุกไฟล์มีบันทึกที่มา ไฟล์ใหม่ 45 ไฟล์บอกชื่อไฟล์ต้นฉบับ', info.every(i => i.by.trim()) && info.filter(i => /_2\d\d$/.test(i.n)).length === 45 && info.filter(i => /_2\d\d$/.test(i.n)).every(i => /FilmCow.*F\/footstep .*\.wav|Nox_Sound.*r_st_water_\d/.test(i.by)), info.filter(i => !i.by.trim()).map(i => i.n));
  T('ก8 ทุกไฟล์อยู่ในชุดหลักที่ถอดรหัสล่วงหน้า และถอดรหัสเสร็จแล้วตั้งแต่ก่อนเดิน (ก้าวแรกไม่เงียบ)', info.every(i => i.eager && i.buf) && Object.keys(WANT).every(k => ready0[k] === WANT[k] + '/' + WANT[k]), [info.filter(i => !i.eager || !i.buf).map(i => i.n).slice(0, 6), ready0]);
  const eg = await A.ev(`(()=>{const U=window.__AUDIO,E=[...U.KQ.eagerSet];return{old:E.filter(n=>/^r_st_(dirt|grass|leaves|dryleaf|woods|woodsrun|water)_\\d$/.test(n)),stairs:U.KQ.eagerSet.has('r_st_stairs_1'),snow:U.KQ.eagerSet.has('r_st_snow_1'),stone:U.KQ.eagerSet.has('r_st_stone_1'),wade:U.KQ.eagerSet.has('r_wade_1'),n:E.length,kn:U.KN.n,fail:U.KN.fail.length}})()`);
  T('ก9 เสียงเท้าฝังชุดเก่าที่ไม่มีชุดไหนใช้แล้ว ไม่ถูกถอดรหัสล่วงหน้า (คืนหน่วยความจำ) เสียงบันได หิมะ หิน และลุยน้ำยังถอดล่วงหน้า', eg.old.length === 0 && eg.stairs && eg.snow && eg.stone && eg.wade && eg.fail === 0, eg);
  T('ก10 หน่วยความจำของชุดหลักที่ถอดรหัสล่วงหน้าไม่เกิน 232 วินาทีของเสียง (ไฟล์รอบ 203 วัดได้ 228.3 ไฟล์รอบ 204 วัดได้ 231.4)', eagerSec0 > 100 && eagerSec0 <= 232, eagerSec0);

  // ---------- ข. วัดเสียงที่ถอดรหัสแล้ว ----------
  const walkSets = Object.keys(FT).filter(k => k !== 'wade' && k !== 'splash');
  const usedWalk = walkSets.filter(k => usedSets.includes(k));
  const flat = [].concat(...walkSets.map(k => (M[k] || []).map(m => m ? Object.assign({ k }, m) : { k, n: '?', dur: 0, loud: -99, f170: 0 })));
  T('ข1 ถอดรหัสเสียงเท้าได้ครบทุกไฟล์ของทุกชุด', Object.keys(FT).every(k => (M[k] || []).length === FT[k].length && M[k].every(m => m)), Object.keys(FT).filter(k => !(M[k] || []).every(m => m)));
  const short = flat.filter(m => usedWalk.includes(m.k) && !HARD[m.k] && !(m.dur >= 0.2));
  T('ข2 เสียงเท้าทุกไฟล์ของทุกพื้นที่ใช้อยู่ยาวอย่างน้อย 0.2 วินาที ไม่ใช่เศษเสียง (ยกเว้นพื้นปูน พรม และก้าวเดี่ยวของโลกปัจจุบัน ซึ่งเป็นเสียงกระทบสั้นตามไฟล์ต้นฉบับ)', short.length === 0 && usedWalk.length === 33/* รอบ 226: 20 - 5 + 18 */, short.map(m => m.n + ' ' + m.dur).slice(0, 12));
  const new6 = flat.filter(m => NEW6.includes(m.k));
  T('ข3 ไฟล์ของ 6 พื้นที่แก้ ยาว 0.25 ถึง 0.7 วินาทีทุกไฟล์ จำนวน 45 ไฟล์', new6.length === 45 && new6.every(m => m.dur >= 0.25 && m.dur <= 0.7), new6.filter(m => !(m.dur >= 0.25 && m.dur <= 0.7)).map(m => m.n + ' ' + m.dur).slice(0, 12));
  const ld = new6.filter(m => !(m.loud >= -24.5 && m.loud <= -20.5));
  T('ข4 ไฟล์ของ 6 พื้นที่แก้ ดังอยู่ในช่วง ลบ 24.5 ถึง ลบ 20.5 เดซิเบลทุกไฟล์ (ระดับเดียวกับพื้นหินและไม้)', ld.length === 0, ld.map(m => m.n + ' ' + m.loud).slice(0, 12));
  const med = k => { const a = (M[k] || []).filter(Boolean).map(m => m.loud).sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : -99 };
  const meds = {}; walkSets.forEach(k => { meds[k] = med(k) });
  const main = ['dirt', 'grass', 'leaves', 'dryleaf', 'woods', 'water', 'gravel', 'stone', 'wood', 'mud', 'sand', 'snow'];
  const spread = Math.max(...main.map(k => meds[k])) - Math.min(...main.map(k => meds[k]));
  T('ข5 ความดังกลางของพื้นหลัก 12 แบบต่างกันไม่เกิน 3 เดซิเบล (เดินข้ามพื้นแล้วเสียงเท้าไม่วูบ)', spread <= 3, [Math.round(spread * 10) / 10, meds]);
  const pkbad = new6.filter(m => !(m.pk <= 0.97));
  T('ข6 ไม่มีไฟล์ที่ยอดคลื่นชนเพดาน (ไม่แตก)', pkbad.length === 0, pkbad.map(m => m.n + ' ' + m.pk));
  const late = new6.filter(m => !(m.f170 >= 0.4));
  T('ข7 พลังงานของก้าวอย่างน้อยร้อยละ 40 อยู่ใน 0.17 วินาทีแรก (กดค้างเดินเร็วแล้วยังได้ยินตัวก้าว ไม่ถูกตัดก่อนดัง)', late.length === 0, late.map(m => m.n + ' ' + m.f170));
  const wsm = (M.wade || []).concat(M.splash || []).filter(Boolean);
  T('ข8 เสียงน้ำกระเซ็นตอนลุยน้ำและก้าวลงน้ำเป็นเสียงเต็ม ยาวอย่างน้อย 0.2 วินาทีทุกไฟล์', wsm.length === 11 && wsm.every(m => m.dur >= 0.2), wsm.map(m => m.n + ' ' + m.dur));

  const CITY = { 'พื้นไม้เรือนแพ': ['wood', .56], 'พื้นไม้โรงเตี๊ยม': ['wood', .56], 'พื้นไม้สำนักยันต์': ['wood', .54], 'พื้นไม้หอโอสถ': ['wood', .54], 'พื้นไม้หอการค้า': ['wood', .54], 'พื้นปูนโรงหลอม': ['street77', .36], 'พื้นปูนโรงกลั่น': ['street77', .36], 'พรมห้องประมูล': ['carpet77', .3] };
  T('ข9 พื้นในนคร 8 แบบใช้ชุดเสียงเท้าและความดังตามตารางรอบ 204 ไม่มีพื้นไหนใช้เสียงเท้าสั้นและดังเกินของชุดเดิม', Object.keys(CITY).every(k => FS[k] && FS[k].set === CITY[k][0] && FS[k].g === CITY[k][1]) && !Object.keys(FS).some(k => FS[k].set === 'pier77' || FS[k].set === 'hall77'), Object.keys(FS).filter(k => /77$/.test(FS[k].set)).map(k => k + ':' + FS[k].set + ':' + FS[k].g));
  const eff = {}; Object.keys(FS).forEach(k => { if (meds[FS[k].set] > -90 && FS[k].g > 0) eff[k] = Math.round((meds[FS[k].set] + 20 * Math.log10(FS[k].g)) * 10) / 10 });
  const ea = Object.values(eff).sort((x, y) => x - y), ec = ea[Math.floor(ea.length / 2)], eout = Object.keys(eff).filter(k => Math.abs(eff[k] - ec) > 3.5);
  T('ข10 ความดังที่ได้ยินจริงของทุกพื้น (ความดังของชุด บวกความดังของพื้น) ต่างจากค่ากลางไม่เกิน 3.5 เดซิเบล ครบ 64 พื้น (รอบ 206 เพิ่มพื้นของโลกปัจจุบัน 7 แบบ รอบ 209 เพิ่มพื้นกระเบื้องในร้านสะดวกซื้อ 1 แบบ)', eout.length === 0 && Object.keys(eff).length === 86/* รอบ 226: พื้นของโลกปัจจุบัน 10 แบบเดิมเป็น 30 พื้นที่ *//* รอบ 217: พื้นกระเบื้องและพื้นไม้ในคอนโด 2 แบบ */, [ec, Object.keys(eff).length, eout.map(k => k + ' ' + eff[k])]);
  for (let r = 0; r < 12; r++) { await A.ev(WANTALL); await sleep(400); if (await A.ev(`Object.keys(window.__AUDIO.FT).every(k=>window.__AUDIO.FT[k].every(n=>window.__AUDIO.KN.buf[n]))`)) break }/* รอบ 206: ไฟล์ที่ไม่ใช่ชุดถอดรหัสล่วงหน้า (เช่นเสียงเท้าโลกปัจจุบัน) ถูกคืนหน่วยความจำได้ระหว่างทาง ขอถอดซ้ำก่อนวัด */
  const lv = await A.ev('(()=>{const Q=window.__FT204;if(!Q||!Q.lvScan)return null;const n=Q.lvScan(999);return{n,meas:Object.keys(Q.lv).length,bad:Q.lvBad(),eff:Object.keys(Q.lvEff()).length}})()');
  T('ข11 ตัววัดเสียงที่เล่นจริงในเกมวัดครบทุกไฟล์ของทุกพื้นที่ใช้อยู่ และไม่ฟ้องพื้นไหน', !!lv && lv.meas === usedWalk.reduce((a, k) => a + FT[k].length, 0) && lv.bad.length === 0 && lv.eff === 86/* รอบ 226 */, lv);/* รอบ 209: 64 พื้น */

  // ---------- ค. เดินจริงบนทุกพื้น ----------
  const SP = await A.ev(SPOTS);
  T('ค1 หาพิกัดของพื้นหลักในแผนที่จริงได้ครบ 12 แบบ', main.every(k => SP[k]), main.filter(k => !SP[k]));
  let stepBad = [], stepN = 0;
  for (const k of main) { if (!SP[k]) continue; const r = await A.ev(STEP(SP[k][0], SP[k][1], 12)); stepN += r.played; const uniq = new Set(r.names);
    if (r.played !== 12 || r.miss || r.err || !r.names.every(n => FT[k].includes(n)) || uniq.size < Math.min(3, FT[k].length)) stepBad.push([k, SP[k], r.played, r.miss, r.err, [...uniq].slice(0, 3)]);
    for (let i = 1; i < r.names.length; i++)if (r.names[i] === r.names[i - 1] && FT[k].length > 1) stepBad.push([k, 'ซ้ำก้าวก่อน', r.names[i]]) }
  T('ค2 เดิน 12 ก้าวบนพื้นหลัก 12 แบบ ทุกก้าวมีเสียงจากชุดของพื้นนั้น ไม่มีก้าวเงียบ ไม่ซ้ำก้าวก่อน', stepBad.length === 0 && stepN === 144, [stepN, stepBad.slice(0, 6)]);
  const d = SP.dirt || [0, 0];
  const hold = await A.ev(PACE(d[0], d[1], [171, 166, 174, 169, 181, 163, 170, 168, 177, 165, 172, 169, 175]));
  T('ค3 กดค้างเดินบนโทรศัพท์ (จังหวะ 0.163 ถึง 0.181 วินาที) ความดังเท่ากันทุกก้าว ไม่สลับดังเบา', hold.length === 13 && hold.every(g => g === hold[0]) && hold[0] === 0.92, hold);
  const fast = await A.ev(PACE(d[0], d[1], [140, 138, 142, 139, 141]));
  T('ค4 กดเดินรัวเร็วกว่า 0.15 วินาทีต่อก้าว เสียงเท้ายังหนักและแรงขึ้นเหมือนเดิม (1.15 เท่า)', fast.length === 5 && fast.every(g => g === 1.15), fast);
  const slow = await A.ev(PACE(d[0], d[1], [400, 520, 380]));
  T('ค5 เดินทีละก้าวช้าๆ ความดังปกติ (0.92 เท่า)', slow.length === 3 && slow.every(g => g === 0.92), slow);
  const pc = await A.ev(PACE(d[0], d[1], [200, 200, 182, 200, 182]));
  T('ค6 กดค้างเดินบนคอมพิวเตอร์ (เสียงเท้าทุก 0.18 ถึง 0.2 วินาที) ความดังเหมือนเดิม (0.92 เท่า)', pc.length === 5 && pc.every(g => g === 0.92), pc);
  const land = await A.ev(`(()=>{const U=window.__AUDIO,o=[S.x,S.y,S.alt,S.fl];S.x=${d[0]};S.y=${d[1]};S.alt=0;S.fl=false;let r;try{r=U.landPlay()}finally{S.x=o[0];S.y=o[1];S.alt=o[2];S.fl=o[3]}return r})()`);
  T('ค7 เสียงลงพื้นบนดินใช้ชุดเสียงเท้าของพื้นและดังได้', land === true, land);
  if (SP.water) { const w = await A.ev(`(()=>{const U=window.__AUDIO,F=U.FOOT,o=[S.x,S.y,S.alt,S.fl],w0=F.wet;S.alt=0;S.fl=false;F.surf='v';S.x=${SP.water[0]};S.y=${SP.water[1]};let r;try{F.t=0;U.stepPlay();r={surf:F.surf,wet:F.wet-w0,n:F.lastN}}finally{S.x=o[0];S.y=o[1];S.alt=o[2];S.fl=o[3]}return r})()`);
    T('ค8 ก้าวลงน้ำ: เสียงเท้าย่ำน้ำจากชุดก้าวเต็ม และมีน้ำกระเซ็นตอนก้าวลง 1 ครั้ง', w.surf === 'water' && w.wet === 1 && FT.water.includes(w.n), w) } else T('ค8 ก้าวลงน้ำ', false, 'ไม่พบพิกัดน้ำ');
  const tea = await A.ev(`(()=>{const U=window.__AUDIO;for(const z of Z){if(!Array.isArray(z.r))continue;const a=z.r,x=Math.round((a[0]+a[2])/2),y=Math.round((a[1]+a[3])/2);if(U.surfAt(x,y)==='พื้นไม้โรงเตี๊ยม')return[x,y,z.id,z.n]}return null})()`);
  if (tea) { const r = await A.ev(STEP(tea[0], tea[1], 10)); T('ค10 เดิน 10 ก้าวบนพื้นไม้โรงน้ำชาหรือโรงเตี๊ยม ทุกก้าวเป็นเสียงรองเท้าบนพื้นไม้จริง ไม่มีก้าวเงียบ', r.played === 10 && !r.miss && !r.err && r.surf === 'พื้นไม้โรงเตี๊ยม' && r.names.every(n => /^r_st_wood_[1-6]$/.test(n)), [tea, r]) } else T('ค10 เดินบนพื้นไม้โรงน้ำชาหรือโรงเตี๊ยม', false, 'ไม่พบพิกัด');
  await sleep(400);
  const c1 = await A.chk();
  T('ค9 ตัวตรวจเบื้องหลังว่างหลังเดินทุกพื้น', c1.length === 0, c1.slice(0, 5));

  // ---------- ง. ฉีดความผิดพลาด ตัวตรวจต้องจับได้ ตัวซ่อมต้องซ่อมได้ (ฉีด ตรวจ ซ่อม ตรวจซ้ำ ในคำสั่งเดียว) ----------
  const INJ = async (name, inj, re, fixRe) => { const r = await A.ev(`(()=>{const U=window.__AUDIO;${inj};const b1=${BAD};const fx=${FIX};const b2=${BAD};return{b1,fx,b2}})()`);
    T('ง ' + name + ' ตัวตรวจจับได้', Array.isArray(r.b1) && r.b1.some(x => re.test(x)), r.b1 && r.b1.slice && r.b1.slice(0, 3)); T('ง ' + name + ' ตัวซ่อมซ่อมได้ ตรวจซ้ำว่าง', Array.isArray(r.fx) && r.fx.some(x => fixRe.test(x[0])) && Array.isArray(r.b2) && r.b2.length === 0, [r.fx, r.b2 && r.b2.slice(0, 3)]) };
  await INJ('ชุดดินถูกล้าง', 'U.FT.dirt.length=0', /ดิน ที่ใช้จริงไม่ตรง/, /^f204dirt$/);
  await INJ('ชุดใบไม้แห้งถูกเปลี่ยนกลับเป็นชุดเศษของรอบ 189', "U.FT.leaves.length=0;['r_st_leaves_19','r_st_leaves_29','r_st_leaves_41'].forEach(n=>U.FT.leaves.push(n))", /ใบไม้แห้ง ที่ใช้จริงไม่ตรง/, /^f204leaves$/);
  await INJ('ชุดพื้นป่าสลับลำดับและมีไฟล์ของพื้นอื่นปน', "U.FT.woods[0]='r_st_stone_1'", /พื้นป่า ที่ใช้จริงไม่ตรง/, /^f204woods$/);
  await INJ('ชุดน้ำตื้นไม่ใช่รายการ', 'U.FT.water=null', /น้ำตื้น ที่ใช้จริงไม่ตรง/, /^f204water$/);
  await INJ('ชุดน้ำกระเซ็นตอนก้าวลงน้ำถูกเปลี่ยน', "U.FT.splash.length=0;U.FT.splash.push('r_splash_25')", /น้ำกระเซ็นตอนก้าวลงน้ำ ที่ใช้จริงไม่ตรง/, /^f204splash$/);
  await INJ('คู่มือเสียงเดินหาย', "window.__GDX.splice(window.__GDX.findIndex(x=>x&&/รอบ 204/.test(x[0])),1);delete window.__GOPEN.r204", /คู่มือเสียงเดินหาย/, /^f204u$/);
  await INJ('พื้นไม้โรงเตี๊ยมถูกเปลี่ยนกลับไปใช้เสียงเท้าสั้นและดังเกิน', "U.FSURF['พื้นไม้โรงเตี๊ยม'].set='pier77';U.FSURF['พรมห้องประมูล'].g=.5", /พื้นไม้โรงเตี๊ยม ไม่ได้ใช้ชุดเสียงเท้าหรือความดังตามตาราง/, /^f204c$/);
  const lo = await A.ev(`(()=>{const U=window.__AUDIO,Q=window.__FT204;if(!Q||!Q.lvScan)return{};Q.lvScan(999);const g0=U.FSURF.v.g;U.FSURF.v.g=3;const b1=${BAD};U.FSURF.v.g=g0;const b2=${BAD};return{b1,b2}})()`);
  T('ง พื้นหนึ่งดังกว่าพื้นอื่นเกิน 6 เดซิเบล ตัววัดเสียงที่เล่นจริงจับได้ คืนค่าแล้วว่าง', (lo.b1 || []).some(x => /พื้น v ดังกว่าพื้นอื่น \d+ เดซิเบล/.test(x)) && (lo.b2 || [1]).length === 0, lo);
  const sh = await A.ev(`(()=>{const Q=window.__FT204;if(!Q||!Q.lv)return{};const k='r_st_gravel_1',o=Q.lv[k];Q.lv[k]=[-22,.09];const b1=${BAD};Q.lv[k]=o;const b2=${BAD};return{b1,b2,o}})()`);
  T('ง ชุดเสียงเท้ามีไฟล์ที่เป็นเศษเสียงสั้นกว่า 0.2 วินาที ตัววัดเสียงที่เล่นจริงจับได้ คืนค่าแล้วว่าง', (sh.b1 || []).some(x => /ชุด gravel .*สั้นกว่า 0.2 วินาที 1 ไฟล์/.test(x)) && (sh.b2 || [1]).length === 0, sh);
  const ev = await A.ev(`(()=>{const U=window.__AUDIO,n='r_st_grass_203',b=U.KN.buf[n];delete U.KN.buf[n];const b1=${BAD};const fx=${FIX};return{b1,fx,had:!!b}})()`);
  await sleep(1200);
  const ev2 = await A.ev(`({buf:!!window.__AUDIO.KN.buf.r_st_grass_203,b2:${BAD}})`);
  T('ง เสียงเท้าก้าวเต็มหลุดจากหน่วยความจำ ตัวตรวจจับได้', !!ev.had && (ev.b1 || []).some(x => /ยังไม่ได้ถอดรหัส 1 ไฟล์/.test(x)), ev.b1 || ev);
  T('ง เสียงเท้าก้าวเต็มหลุดจากหน่วยความจำ ตัวซ่อมสั่งถอดรหัสใหม่ แล้วกลับมาพร้อม ตรวจซ้ำว่าง', (ev.fx || []).some(x => x[0] === 'f204d') && !!ev2.buf && (ev2.b2 || [1]).length === 0, [ev.fx || ev, ev2]);
  const tb = await A.ev(`(()=>{const U=window.__AUDIO,keep=U.FT204.wade.slice();U.FT204.wade.pop();const b1=${BAD};U.FT204.wade.length=0;keep.forEach(n=>U.FT204.wade.push(n));const b2=${BAD};return{b1,b2}})()`);
  T('ง ตารางชุดก้าวเต็มเสีย (จำนวนไฟล์ผิด) ตัวตรวจจับได้ คืนค่าแล้วว่าง', (tb.b1 || []).some(x => /น้ำกระเซ็นตอนลุยน้ำ จำนวนไฟล์ผิด/.test(x)) && (tb.b2 || [1]).length === 0, tb);
  const dup = await A.ev(`(()=>{const U=window.__AUDIO,o=U.FT204.grass[1];U.FT204.grass[1]=U.FT204.dirt[0];const b1=${BAD};U.FT204.grass[1]=o;const b2=${BAD};return{b1,b2}})()`);
  T('ง ไฟล์เดียวอยู่สองชุด ตัวตรวจจับได้ คืนค่าแล้วว่าง', (dup.b1 || []).some(x => /อยู่สองชุด/.test(x)) && (dup.b2 || [1]).length === 0, dup);

  // ---------- จ. ข่าว คู่มือ และภาพรวม ----------
  const nw = await A.ev("(()=>{const n=NEWS.find(x=>x&&x.gd==='r204'),p=NEWS.find(x=>x&&x.gd==='r203');return n?{id:n.id,pid:p?p.id:0,h:n.h,b:n.b,max:Math.max(...NEWS.map(x=>x.id))}:null})()");
  // รอบ 206: ข่าวของรอบ 205 และ 206 ต้องได้เลขมากกว่าข่าวรอบ 204 (กฎข่าวรอบใหม่ได้เลขมากที่สุด) ข้อนี้จึงไม่ตรวจว่าข่าวรอบ 204 เป็นข่าวล่าสุดแล้ว (ไฟล์รอบ 205 ที่ลงเว็บก็ตกข้อนี้ด้วยเหตุเดียวกัน)
  T('จ1 ข่าว F5 ของรอบ 204 มี 7 บรรทัด อยู่หลังข่าวรอบ 203 และข่าวล่าสุดเป็นของรอบหลังจากนั้น', !!nw && (nw.b || []).length === 7 && nw.id > nw.pid && nw.id < nw.max && /รอบ 204/.test(nw.h) && nw.b.every(t => t && !/undefined|NaN|นิยาย/.test(t)), nw);
  const t0 = await A.mark(); await A.ev("(window.__GOPEN&&window.__GOPEN.r204?window.__GOPEN.r204():0,1)"); await sleep(200); const st = await A.st();
  T('จ2 คู่มือ U เปิดได้ มี 6 บรรทัดและปุ่มกลับคู่มือเกม', st.mode === 'menu' && /รอบ 204/.test(st.t || '') && (st.items || []).length === 7 && st.items[6] === 'กลับคู่มือเกม', st);
  await A.press('esc'); await A.play();
  const dg = await A.dgh();
  T('จ3 ตัวตรวจตอนเริ่มว่าง', dg.length === 0, dg.slice(0, 5));
  const c2 = await A.chk();
  T('จ4 ตัวตรวจเบื้องหลังว่างตอนจบ', c2.length === 0, c2.slice(0, 5));
  T('จ5 ไม่มีข้อผิดพลาดในคอนโซล และระบบรอบ 204 ไม่ได้บันทึกบั๊กเอง', A.errs().length === 0 && (await A.ev('window.__FT204?window.__FT204.err:-1')) === 0, [A.errs().slice(0, 4), await A.ev('window.__FT204&&window.__FT204.last')]);
  const diag = await A.ev('(()=>{const D=window.__AUDIO.diag();return{foot:D.foot,ready:D.footReady,pr:D.problems}})()');
  T('จ6 ระบบเสียงรายงานจำนวนเสียงในชุดตรง ไม่มีก้าวที่ไม่มีเสียง', !!diag.foot && (diag.pr || [1]).length === 0 && diag.foot.miss === 0 && diag.foot.err === 0, diag);
  console.log('ความดังกลางของแต่ละชุด', JSON.stringify(meds));
  const b = done('เสียงเท้าก้าวเต็ม รอบ 204'); await H.close(); process.exit(b ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
