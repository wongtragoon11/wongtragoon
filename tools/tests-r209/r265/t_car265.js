// รอบ 265 (ผู้บงการ 22 ธ.ค. 2569 06:47 "รถเก๋งอยู่ดีๆ ก็มีเสียงเร่งรถอยู่ใกล้ๆ แล้วก็หายไปสักพัก แล้วก็มาเร่งรถอยู่ใกล้ๆ อีก ไม่เห็นจะวิ่งไปเหมือนคนอื่นเขา" บั๊ก B265-01): ยืนริมถนนจริง วัดสัญญาณเสียงรถที่ออกจริงทุก 0.1 วินาที ไม่ใช่นับแค่ว่ามีเสียง (ชุดรอบ 263 นับแค่ว่ามีเสียง บั๊กนี้จึงหลุด)
// ก ถนนว่าง รถเก๋งคันเดียววิ่งผ่าน ความดังต้องไต่ขึ้น สุดตอนผ่านหน้า แล้วไต่ลง ไม่หายไม่โผล่ ข ออกตัวจากจอดนิ่ง เสียงเดียวไต่ระดับ ค ชั่วโมงเร่งด่วนรถเยอะ ง ความดังเทียบเสียงขับผ่าน จ ตัวตรวจว่าง
// ใช้: node tools/tests-r209/r265/t_car265.js index.html   ตั้งค่าช่องส่วนตัวแบบผู้เล่นจริงเอง (IPO_PRIV=1)
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0] + ' ' + JSON.stringify(i)); return LIB.T(n, c, i) };
const L = require('../r210/lib210');
const { boot, playMode, rules, chk, sleep, J } = require('../r218/lib218');
const ROAM = /อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/;
const TR = 'window.__MW.sys.traffic', AU = 'window.__MW.sys.audio';
const spot = (P, ex) => P.ev(`(()=>{const M=window.__MW,c=${ex},x0=c[0],y0=c[1],RL=M.G.filter(r=>r.id==='w_pos'),ok=()=>RL.every(r=>{try{return !!r.ok()}catch(e){return false}});/* B267-16: ถามเฉพาะกฎตำแหน่ง ไม่รันตัวกันทั้งชุดทุกช่องที่ลอง */for(let r=0;r<30;r++)for(let dx=-r;dx<=r;dx++)for(const dy of [-r,r]){const x=x0+dx,y=y0+dy;if(M.blk(x-1,y,x,y)||M.blk(x,y,x-1,y))continue;walk=false;posAllow();S.x=x;S.y=y;posNote();if(ok()){mode='play';mn=null;return [x,y]}}return null})()`);
const hour = async (P, h) => { const p = await P.ev('(()=>{const p=window.__MW.sys.time.parts();return p.h*60+p.mi+p.s/60})()'); let d = h * 60 + 5 - p; if (d < 0) d += 1440; await L.clockOff(P, Math.round(d * 60000 / 24)); await sleep(1200) };
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r265/t_car265.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ฟังรถสองหกห้า', 'r265a@test.x']]); const [A] = X; await playMode(A); await hour(A, 3);
  const road = await A.ev("(()=>{const W=window.__MW.sys.world;return [W.X0+350,W.Y0+W.RD.w0-2]})()")/* คอลัมน์ 350 ห่างทางม้าลาย (297 ถึง 302 และ 447 ถึง 452) ยืนตรงทางม้าลายรถบางคันจอดให้ข้าม (B265-03) */, sr = await spot(A, J(road)); await A.ev("(S.f=DX.findIndex((v,i)=>v===0&&DY[i]===1),1)"); await sleep(5000);
  // รอบ 326 (B326-07): สายนี้มีเสียงรถไฟฟ้าและระบบอื่นที่ตารางเดินตามเวลาจริงร่วมอยู่ด้วย จึงรับเฉพาะเสียงที่ตัวเล่นเสียงรถ (vStart ของ audioSystem.js) เป็นคนสร้าง
  // ตัววัด: แยกสายสัญญาณของเสียงรถทุกเสียงเข้าตัววิเคราะห์ (กรองเสียงทุ้มต่ำกว่า 400 เฮิรตซ์ออก ใกล้ที่หูคนได้ยิน) ไม่เปลี่ยนเสียงที่ออกลำโพง
  await A.ev("(()=>{const b0=HOOK.eng2.bus;HOOK.eng2.bus=(c,n)=>{const real=b0(c,n);if(!/\\bvStart\\b/.test(new Error().stack||''))return real;if(!window.__TAP265){const g=window.__TAP265=c.createGain(),h=c.createBiquadFilter(),an=window.__TAN265=c.createAnalyser();h.type='highpass';h.frequency.value=400;h.Q.value=.5;an.fftSize=4096;g.connect(h);h.connect(an);window.__TZ265=new Float32Array(4096)}const g=c.createGain();g.connect(real);g.connect(window.__TAP265);return g};return 1})()");
  // จดทุก 0.1 วินาที only = เหลือรถคันนี้คันเดียวบนถนน
  const rec = async (only, sec) => {
    await A.ev(`(()=>{const T=${TR},AU=${AU},o=window.__R265=[],t0=performance.now(),id=${J(only)};window.__R265T=setInterval(()=>{try{if(id){const V=T.LS().V;for(let i=V.length-1;i>=0;i--)if(V[i].id!==id)V.splice(i,1)}let P=0;const an=window.__TAN265,z=window.__TZ265;if(an){an.getFloatTimeDomainData(z);for(let i=0;i<z.length;i++)P+=z[i]*z[i];P/=z.length}
      const N=T.near(S.x,S.y,130).filter(q=>AU.sedan(q)).map(q=>{const e=AU.EO.get(q.id);return [q.id,+q.d.toFixed(1),+q.v.toFixed(2),e?e.t:0,e?+e.s.playbackRate.value.toFixed(3):0,e?+(e.gv||0).toFixed(4):0]});o.push([+((performance.now()-t0)/1000).toFixed(2),P>1e-10?+(10*Math.log10(P)).toFixed(1):-100,N,AU.EO.size])}catch(e){o.push([-1,String(e)])}},100);return 1})()`);
    await sleep(sec * 1000); const n = await A.ev('(clearInterval(window.__R265T),window.__R265.length)'); let a = []; for (let i = 0; i < n; i += 200) a = a.concat(await A.ev(`window.__R265.slice(${i},${i + 200})`)); return a;
  };
  const clear = async () => { await A.ev(`(()=>{const V=${TR}.LS().V;V.splice(0,V.length);return 1})()`); await sleep(2200) };
  const add = (ln, dx, v, id) => A.ev(`(()=>{const T=${TR},RG=window.__MW.sys.city.RG,L=RG.lane.${ln},s=RG.sAt(L,350+(${ln[1] === 'E' ? 1 : -1})*${dx},297),u=T.add('car','${ln}',s,${v},{id:${J(id)}});return u?u.id:null})()`);
  // ---------- ก รถเก๋งคันเดียววิ่งผ่าน (3 ไฟล์เครื่อง 2 ทิศ) ----------
  const med3 = a => a.map((v, i) => [a[Math.max(0, i - 1)], v, a[Math.min(a.length - 1, i + 1)]].sort((x, y) => x - y)[1]);/* ตัดค่ากระตุกของตัววัดจุดเดียว */
  const cv = [];
  for (const [ln, v, id] of [['mE0', 13, 'zz2650'], ['mW0', 13, 'zz2651'], ['mE1', 14, 'zz2652']]) {
    let r = []; for (let tr = 0; tr < 3; tr++) { await clear(); const u = await add(ln, -120, v, id + tr); r = (await rec(u, 21)).filter(q => q[0] >= 0).map(q => { const m = q[2].find(k => k[0] === u); return m ? { t: q[0], p: q[1], d: m[1], v: m[2], s: m[3], r: m[4] } : null }).filter(Boolean); if (r.length > 60 && r.filter(q => q.d <= 60).every(q => q.v >= 6)) break }/* รถต้องวิ่งผ่านไม่จอด ถ้าถูกคนหรือรถขวาง ลองคันใหม่ */
    const P = med3(r.map(q => q.p)); r.forEach((q, i) => { q.p = P[i] }); const k = r.reduce((b, q, i) => q.d < r[b].d ? i : b, 0), pk = r.reduce((b, q, i) => q.p > r[b].p ? i : b, 0);
    let mx = -200, drop = 0; r.slice(0, k + 1).filter(q => q.d <= 52).forEach(q => { mx = Math.max(mx, q.p); drop = Math.max(drop, mx - q.p) }); let mn = 200, rise = 0; r.slice(Math.max(k, pk)).filter(q => q.d <= 68).forEach(q => { mn = Math.min(mn, q.p); rise = Math.max(rise, q.p - mn) });
    const on = r.filter(q => q.s), st = new Set(on.map(q => q.s)), quiet = r.filter(q => q.d <= 48 && q.p < -58).length, r0 = on.slice(0, 12).map(q => q.r);
    cv.push({ ln, n: r.length, drop: +drop.toFixed(1), rise: +rise.toFixed(1), pkD: r[pk] ? r[pk].d : null, pk: r[pk] ? r[pk].p : null, quiet, voices: st.size, d0: on.length ? on[0].d : null, d1: on.length ? on[on.length - 1].d : null, rate: r0.length ? +(Math.max(...r0) - Math.min(...r0)).toFixed(3) : null, r0: r0[0] });
  }
  T('ก1 รถเก๋งวิ่งเข้ามา เสียงดังขึ้นเรื่อยๆ ไม่มีช่วงเบาลงเกิน 5 เดซิเบลก่อนถึงตัว (เดิมเบาลง 12 เดซิเบลตอนรถใกล้เข้ามา เหมือนเสียงหายไป)', cv.every(q => q.n > 60 && q.drop <= 5), cv);
  T('ก2 ดังที่สุดตอนรถอยู่ใกล้ตัว แล้วเบาลงเรื่อยๆ ไม่มีเสียงโผล่ขึ้นมาใหม่เกิน 5 เดซิเบลหลังผ่านไปแล้ว (เดิมโผล่ดังขึ้นอีก 28 เดซิเบลที่ 52 ก้าว) ไม่มีช่วงเงียบในระยะ 48 ก้าว', cv.every(q => q.pkD != null && q.pkD <= 26 && q.rise <= 5 && q.quiet === 0), cv);
  T('ก3 หนึ่งคันมีเสียงเครื่องเสียงเดียวตลอดทาง เริ่มตอนรถยังไกลเกิน 50 ก้าว จบเมื่อไกลเกิน 70 ก้าว และเริ่มที่ระดับของความเร็วตอนนั้น ไม่ไต่จากเดินเบาเหมือนเร่งเครื่อง', cv.every(q => q.voices === 1 && q.d0 > 50 && q.d1 > 70 && q.rate != null && q.rate < .12 && q.r0 > 1.25), cv);
  // ---------- ข ออกตัวจากจอดนิ่งใกล้ตัว ----------
  await clear(); const ug = await add('mE0', 8, 0, 'zz2653'), g = (await rec(ug, 14)).filter(q => q[0] >= 0).map(q => { const m = q[2].find(k => k[0] === ug); return m && m[3] ? { t: q[0], p: q[1], d: m[1], v: m[2], s: m[3], r: m[4] } : null }).filter(Boolean);
  let back = 0, hi = 0; g.forEach(q => { hi = Math.max(hi, q.r); if (q.v > 1) back = Math.max(back, hi - q.r) }); const g0 = g.slice(6, 9), g1 = g.filter(q => q.v >= 9);
  T('ข1 รถเก๋งออกตัวจากจอดนิ่ง เสียงเครื่องเสียงเดิมไต่ระดับสูงขึ้นเรื่อยๆ ตามความเร็วแล้ววิ่งออกไป ไม่ตัดไม่เริ่มใหม่', g.length > 40 && new Set(g.map(q => q.s)).size === 1 && g1.length > 5 && Math.max(...g1.map(q => q.r)) >= Math.max(...g0.map(q => q.r)) * 1.15 && back < .06, { n: g.length, voices: new Set(g.map(q => q.s)).size, r0: g0.map(q => q.r), r1: g1.slice(-3).map(q => q.r), back: +back.toFixed(3), v: g.length ? g[g.length - 1].v : null });
  // ---------- ค ชั่วโมงเร่งด่วน ----------
  /* คอลัมน์ 400 คือจุดที่รถต่อแถวแน่นที่สุดของถนน (เก็บตำแหน่งจริงทั้งชั่วโมงเร่งด่วน รถเก๋งในระยะ 40 ก้าวถึง 15 คัน) */ await clear(); await hour(A, 7); await spot(A, J([road[0] + 50, road[1]])); await sleep(25000); const R = (await rec('', 75)).filter(q => q[0] >= 0), C = {}, em = await A.ev(`${AU}.eMax()`); let sil = 0, tot = 0, mxE = 0;
  R.forEach(q => { mxE = Math.max(mxE, q[3]); q[2].forEach(k => { const c = C[k[0]] = C[k[0]] || { n: 0, s: new Set(), near: 0, dm: 999, pv: null }; c.dm = Math.min(c.dm, k[1]); if (k[1] <= 40) { tot++; if (!k[3]) sil++ } if (k[3] && !c.s.has(k[3])) { c.s.add(k[3]); if (c.n > 3 && k[1] <= 40) c.near++ } c.n++ }) });
  const cs = Object.values(C).filter(c => c.dm <= 40), st = { cars: cs.length, tot, sil: +(100 * sil / Math.max(1, tot)).toFixed(1), near: cs.reduce((a, c) => a + c.near, 0), multi: cs.filter(c => c.s.size > 1).length, mxE, em };
  T('ค1 ถนนรถเยอะที่สุด 75 วินาที รถเก๋งในระยะ 40 ก้าวมีเสียงเครื่องแทบตลอดเวลา (เงียบไม่เกินร้อยละ 6 เดิมร้อยละ 39)', st.cars >= 8 && st.tot > 600 && st.sil <= 6 && st.mxE <= st.em, st);
  T('ค2 เสียงเครื่องไม่โผล่ขึ้นมาตอนรถอยู่ใกล้แล้ว และไม่เริ่มใหม่ซ้ำในคันเดิม (เดิม 12 ครั้งต่อ 15 คัน)', st.near <= Math.max(1, Math.round(st.cars * .1)) && st.multi <= Math.max(1, Math.round(st.cars * .1)), st);
  // ---------- ง ความดังแบบถ่วงตามหูคน เสียงเครื่องไม่ดังกว่าเสียงขับผ่าน ----------
  await A.ev(`(()=>{window.__LV265=null;(async()=>{const U=window.__AUDIO,AU=${AU},fs=['r_mwcar_1','r_mwcar_2','r_mwcar_3','r_mwcar_4','r_mwcar_5','r_mwcar_6','r_mwcar_7'].concat(AU.CENG.map(f=>f[0]));U.knWant(fs,1);for(let i=0;i<60&&!fs.every(n=>U.KN.buf[n]);i++)await new Promise(r=>setTimeout(r,200));
    const N=16384,cos=new Float32Array(N/2),sin=new Float32Array(N/2);for(let i=0;i<N/2;i++){cos[i]=Math.cos(2*Math.PI*i/N);sin[i]=Math.sin(2*Math.PI*i/N)}
    const fft=(re,im)=>{for(let i=1,j=0;i<N;i++){let b=N>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}for(let n=2;n<=N;n<<=1){const h=n>>1,st=N/n;for(let i=0;i<N;i+=n)for(let k=0;k<h;k++){const c=cos[k*st],s=-sin[k*st],a=i+k,b=a+h,tr=re[b]*c-im[b]*s,ti=re[b]*s+im[b]*c;re[b]=re[a]-tr;im[b]=im[a]-ti;re[a]+=tr;im[a]+=ti}}};
    const aw=f=>{const q=f*f;return 1.2589*(148693636*q*q)/((q+424.36)*Math.sqrt((q+11599.29)*(q+544496.41))*(q+148693636))};
    const lev=(x,o,sr,rt)=>{const re=new Float32Array(N),im=new Float32Array(N);for(let i=0;i<N;i++)re[i]=(x[o+i]||0)*(1-Math.cos(2*Math.PI*i/N));fft(re,im);let s=0;for(let k=1;k<N/2;k++){const w=aw(k*sr/N*rt);s+=(re[k]*re[k]+im[k]*im[k])*w*w}return 10*Math.log10(2*s/(N*N)/1.5+1e-12)};
    const o={miss:fs.filter(n=>!U.KN.buf[n]),pass:[],eng:[]};if(o.miss.length)return o;for(let i=0;i<7;i++){const b=U.KN.buf[fs[i]],x=b.getChannelData(0);let m=-99;for(let p=0;p+N<x.length;p+=4096)m=Math.max(m,lev(x,p,b.sampleRate,1));o.pass.push(+(m+20*Math.log10(AU.VG.pass)).toFixed(1))}
    AU.CENG.forEach(f=>{const b=U.KN.buf[f[0]],x=b.getChannelData(0),a=[];for(let p=0;p+N<x.length&&a.length<8;p+=N)a.push(lev(x,p,b.sampleRate,1.46));o.eng.push([f[0],+(a.reduce((q,v)=>q+v,0)/a.length+20*Math.log10(f[1])).toFixed(1)])});return o})().then(o=>{window.__LV265=o}).catch(e=>{window.__LV265={err:String(e)}});return 1})()`); let lv = null; for (let i = 0; i < 80 && !lv; i++) { await sleep(300); lv = await A.ev('window.__LV265') } lv = lv || {};
  const pm = (lv.pass || []).slice().sort((a, b) => a - b)[3];
  T('ง1 เสียงเครื่องทุกไฟล์ตอนวิ่งเบากว่าจังหวะดังสุดของเสียงขับผ่านอย่างน้อย 2 เดซิเบล และทุกไฟล์ดังเท่ากัน (ต่างกันไม่เกิน 3 เดซิเบล) วัดแบบถ่วงตามหูคน', lv.miss && lv.miss.length === 0 && lv.eng.length >= 2 && lv.eng.every(e => e[1] <= pm - 2 && e[1] >= pm - 12) && Math.max(...lv.eng.map(e => e[1])) - Math.min(...lv.eng.map(e => e[1])) <= 3, { pm, lv });
  // ---------- รอบ 281 (B281-10) รถคนละคันที่เพิ่งออกจากถนนหรือเพิ่งโผล่ ตรงจังหวะที่ตัวตรวจมาดูสองครั้งติดกัน ไม่ใช่เสียงค้าง ----------
  // เดินเวลาและลูปเสียงเองในคำสั่งเดียว ผลจึงไม่ขึ้นกับความเร็วเครื่อง
  const two = await A.ev(`(()=>{const M=window.__MW,AU=${AU},T=${TR},G=id=>M.G.find(r=>r.id===id),o=Date.now,b0=o(),near=T.near,out={};let off=0,zz='';
    const R=id=>M.run('chk').some(r=>r.id===id)?1:0,gh=()=>({k:'eng',name:'zz281',t:b0}),lp=()=>{off+=300;AU.vehTick(Date.now())},E='au_eng265',N='au_engn265';Date.now=()=>b0+off;
    T.near=(x,y,r)=>{const L=near(x,y,r);if(r===40&&zz)L.push({id:zz,t:'car',snd:'car',big:'',x:S.x+6,y:S.y,hx:1,hy:0,v:8,d:6});return L};
    try{AU.vehTick(b0+300);off=600;G(E).bad=0;G(N).bad=0;
      AU.EO.set('zz1',gh());zz='zz901';out.e1=R(E);out.n1=R(N);zz='';lp();lp();out.left=AU.EO.has('zz1');off+=3400;AU.EO.set('zz2',gh());zz='zz902';out.e2=R(E);out.n2=R(N);zz='';lp();lp();
      off+=4000;out.e3=R(E);out.n3=R(N);AU.EO.set('zz3',gh());zz='zz903';R(E);AU.VV.lp+=2;off+=4000;R(E);off+=4000;out.e4=R(E);out.n4=R(N);G(E).fix();zz='';out.sz=AU.EO.has('zz3');out.e5=R(E);out.n5=R(N)}
    finally{Date.now=o;T.near=near;['zz1','zz2','zz3'].forEach(i=>AU.EO.delete(i));AU.VV.T=0;M.G.forEach(r=>{r.bad=0})}return out})()`);
  T('จ0 รถคนละคันหายหรือโผล่ตรงจังหวะตรวจสองครั้งติดกัน ตัวตรวจไม่ฟ้อง เสียงที่ค้างจริงและรถที่เงียบจริงยังฟ้อง ตัวซ่อมแก้ได้', two.e1 === 0 && two.n1 === 0 && two.left === false && two.e2 === 0 && two.n2 === 0 && two.e3 === 0 && two.n3 === 0 && two.e4 === 1 && two.n4 === 1 && two.sz === false && two.e5 === 0 && two.n5 === 0, two);
  // ---------- ฉ รอบ 336 เสียงล้อตามพื้น (ผู้บงการ 26 ธ.ค. 2569 04:05): รถในจราจรและมอเตอร์ไซค์ ----------
  // วัดจากตัวเล่นเสียงจริง (ค่าความดังที่ส่งลำโพง) ฝนสั่งผ่านตัวทดสอบของระบบอากาศ พื้นเปียกจึงมาจากทางเดียวกับที่ผู้เล่นเจอ
  await hour(A, 3); await spot(A, J(road)); const TYQ = `${AU}.tyre`, wx = o => A.ev(`(window.__MW.sys.wx.set(${o ? J(o) : 'null'}),1)`);
  const roll = async (v, id, sec) => { await clear(); const u = await add('mE0', -50, v, id), o = []; for (const end = Date.now() + sec * 1000; Date.now() < end; await sleep(120)) { const q = await A.ev(`(()=>{const q=${TR}.near(S.x,S.y,90).find(q=>q.id===${J(u)}),z=${TYQ}.TO.get(${J(u)});return q?[+q.d.toFixed(1),+q.v.toFixed(1),z&&z.vo?z.c:'',z&&z.vo?+(z.vo.gv||0).toFixed(4):0]:null})()`); if (q) o.push(q) } return o };
  await wx({ I: 0, th: 0, W: 0, U: 0 }); await A.ev(`(window.__AUDIO.knWant(${TYQ}.files(),1),1)`); await sleep(2500);
  const dry = await roll(11, 'zz336a', 11), s0 = await A.ev(`${TYQ}.X.spl`); await wx({ I: .7, th: 0, W: 1, U: 1 }); await sleep(600); const wet = await roll(11, 'zz336b', 11), s1 = await A.ev(`${TYQ}.X.spl`); await wx({ I: 0, th: 0, W: 0, U: 0 });
  const nr = r => r.filter(q => q[0] <= 12 && q[1] > 6), mx = r => Math.max(0, ...r.map(q => q[3])), far = r => r.filter(q => q[0] >= 38 && q[3] > 0).map(q => q[3]);
  T('ฉ1 รถวิ่งผ่านบนถนนแห้ง มีเสียงล้อบนถนนแห้งตลอดช่วงใกล้ ดังสุดตอนอยู่ใกล้ ไกลแล้วเบา', nr(dry).length >= 4 && nr(dry).every(q => q[2] === 'con' && q[3] > .05) && far(dry).every(g => g < mx(dry) * .5), { n: nr(dry).length, mx: mx(dry), far: Math.max(0, ...far(dry)), dry: nr(dry).slice(0, 5) });
  T('ฉ2 ฝนตกถนนเปียก รถคันเดิมเปลี่ยนเป็นเสียงล้อถนนเปียก ดังกว่าถนนแห้ง และลงแอ่งน้ำมีเสียงสาด ถนนแห้งไม่มีเสียงสาด', nr(wet).length >= 4 && nr(wet).every(q => q[2] === 'wet') && mx(wet) > mx(dry) * 1.2 && s0 === 0 && s1 > 0, { n: nr(wet).length, dry: mx(dry), wet: mx(wet), s0, s1 });
  await clear(); const bk = async () => A.ev("(()=>{const t=window.__MW.sys.bike.TYV;return [+t.v.toFixed(2),t.k,t.o&&t.o.vo?+(t.o.vo.gv||0).toFixed(4):0]})()");
  await A.ev("(()=>{const b=window.__MW.sys.bike;b.give();b.mount();b.eng();while(b.B.dir!==2)b.turn(1);return 1})()"); await sleep(1500); const b0 = await bk(); await A.ev("(()=>{const b=window.__MW.sys.bike;for(let i=0;i<3;i++)b.gear(1);b.thr();return 1})()"); const br = []; for (let i = 0; i < 12; i++) { await sleep(250); br.push(await bk()) } await A.ev("(window.__MW.sys.bike.brake(1),1)"); await sleep(700); const b1 = await bk();
  T('ฉ3 มอเตอร์ไซค์ติดเครื่องจอดอยู่ไม่มีเสียงล้อ วิ่งแล้วมี เร็วขึ้นดังขึ้น เบรกหยุดแล้วเงียบ', b0[2] === 0 && br.filter(q => q[2] > 0).length >= 8 && br.filter(q => q[2] > 0).every((q, i, a) => !i || q[1] !== a[i - 1][1] || q[0] < a[i - 1][0] || q[2] >= a[i - 1][2] - 1e-4) && b1[0] === 0 && b1[2] === 0, { b0, br, b1 }); await A.ev("(window.__MW.sys.bike.ret('จบทดสอบ'),1)");
  const g6 = await A.ev(`(()=>{const M=window.__MW,AU=${AU},t=AU.tyre,G=id=>M.G.find(r=>r.id===id),F=window.__AUDIO.FSURF,o={};o.lost=AU.tyLost();o.none=Object.keys(t.F).filter(c=>!t.files().includes(t.F[c]));o.ok=[G('au_ty336').ok(),G('au_tyt336').ok(),G('bk_ty336').ok()];
    F.zz336={set:'zznew',r:1,g:.5};o.n1=G('au_tyt336').ok();delete F.zz336;t.TO.set('zz336',{vo:{gv:NaN},stop:()=>{}});o.n2=G('au_ty336').ok();G('au_ty336').fix();o.n3=[G('au_ty336').ok(),t.TO.size];M.sys.bike.TYV.o={vo:null,stop:()=>{}};o.n4=G('bk_ty336').ok();G('bk_ty336').fix();o.n5=G('bk_ty336').ok();
    const z=t.mk({id:'zz'});o.bad=[z.set('m5road_vil',NaN,{g:1,pan:0}),z.set('ไม่มีพื้นนี้',9,{g:1,pan:0}),z.set(undefined,9,null),t.gain(NaN,'con'),t.gain(-5,'con')];z.stop();z.stop();return o})()`);
  T('ฉ4 ทุกพื้นของทุกโลกที่มีเสียงเท้ารู้ชนิดผิว (มีแต่หิมะกับพื้นไม้ที่ยังไม่มีไฟล์) แกล้งทำพังแล้วตัวตรวจฟ้องและตัวซ่อมแก้ได้ ค่าเพี้ยนไม่พัง', g6.lost && g6.lost.length === 0 && g6.none.join() === 'sno,wod' && g6.ok.every(Boolean) && g6.n1 === false && g6.n2 === false && g6.n3[0] === true && g6.n3[1] === 0 && g6.n4 === false && g6.n5 === true && g6.bad.every(x => !x), g6);
  await wx(null);
  // ---------- จ สุขภาพรวม ----------
  await sleep(3000); const r = await rules(A), c = (await chk(A)).filter(t => !ROAM.test(String(t))), er = (A.errors || []).filter(e => !/404|Failed to load|ถอดรหัสเสียงค้างไว้มากเกินไป/.test(String(e)) && !ROAM.test(String(e)));
  T('จ1 ตัวตรวจว่าง (รวมกฎ au_eng265 au_engn265 au_engt265) ไม่มีข้อผิดพลาดในคอนโซล', r.bad.length === 0 && r.err === 0 && c.length === 0 && er.length === 0, { bad: r.bad, err: r.err, E: r.E, c, er: er.slice(0, 4) });
  await H.close(); process.exit(done('รอบ 265 เสียงรถเก๋งวิ่งผ่านต่อเนื่อง และรอบ 336 เสียงล้อตามพื้น 13 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
