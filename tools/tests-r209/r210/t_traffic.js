// รอบ 210 ส่วนที่ 1: รถวิ่งจริงบนถนนเดิมของเขต mw1 ผังถนน ปุ่ม T เสียงรถ ทางม้าลาย ประตูหมู่บ้าน (ทดสอบเท่านั้น)
// ใช้: node r210/t_traffic.js ไฟล์เกม   ต้องได้ 68 ข้อ (11 หมวดตามข้อ 12 ของใบออกแบบ J210-1 รวมข้อเพิ่มของใบงาน T210-3)
// เขียนจากใบออกแบบ J210-1 ข้อ 12 และอ่านสถานะเฉพาะช่องที่ข้อ 15 ของใบออกแบบเปิดให้อ่าน ผู้เขียนชุดนี้ไม่ได้อ่านโค้ด trafficSystem.js citySystem.js และส่วนเสียงรถของ audioSystem.js
// รวมการเปลี่ยนตามผลตรวจ V210-1 ที่หัวหน้าวิศวกรแจ้ง 7 ธ.ค. 2569: ตัวชนถามจราจร (occ) เส้นหยุดขาไปตะวันตก = คอลัมน์สุดท้าย + 1.5 ข้อความปุ่ม T ขึ้นต้นด้วยคำตัดสิน
//   ปุ่ม KeyT บนแผงสัมผัสมีเฉพาะในโลกปัจจุบัน (aria-label ปุ่ม ฟังรถและทางข้าม T) ข่าว 7 บรรทัด คู่มือ 12 บรรทัด เสียงใหม่ 5 ไฟล์ ชนิดเสียง pass idle moto mop mid TF.avg TF.warmMax กฎ tf_pad tf_home
// แบบผู้เล่นจริง: เข้าโลกปัจจุบันทางประตูมิติ เดินด้วยปุ่มลูกศรและเมนู M กดปุ่ม T F3 และแตะปุ่มบนโทรศัพท์จริง ฟังข้อความจาก window.__SAYS
// ถูกรถขวาง (ข้อความ ชน...ที่จอดอยู่ตรงหน้า หรือ ...กำลังวิ่งผ่านตรงหน้า) ชุดนี้รอแล้วก้าวใหม่เหมือนผู้เล่น ไม่นับเป็นข้อตก
// ข้อที่ต้องบังคับเหตุการณ์ใช้เฉพาะช่องของข้อ 15 (add dry) ข้อเรื่องเวลาใช้ dry(เวลา, วินาที) ไม่เลื่อนนาฬิกาจริง
// ข้อ 4 วางผู้เล่นลงกลางถนนด้วย posAllow แบบผู้เล่นที่โหลดเซฟเก่า ตามที่ใบออกแบบข้อ 12.4 อนุญาต (ส่วนที่เดินลงถนนเองก็ทดสอบด้วย)
// ข้อฉีดความผิดพลาดใช้แบบ RUN ของ r209/t_life.js (ฉีด ตรวจ ซ่อม ตรวจซ้ำ ในการเรียกเดียว) จดทุกช่วงฉีดไว้ใน INJ ข้อที่ต้องข้ามเวลาแก้ Date.now เฉพาะในการเรียกเดียวแล้วคืน และเรียกเฉพาะตัวซ่อมของกฎนั้น
// ข้อเสียงรถทำตามบทเรียน B208-02: ไม่ดังเพราะเพดานเสียงหรือไฟล์ยังถอดรหัสไม่เสร็จ รอและนับซ้ำได้ ไม่ดังเพราะเหตุอื่นตกทันที
// T210-3 (7 ธ.ค. 2569 ตามใบออกแบบข้อ 15 ฉบับแก้และข้อ 17): st 3 ค่า why เพิ่ม start cls ของถนนรื่นรมย์เป็น vil พิกัดบ้านเป็นพิกัดในเขต ช่อง c คือ c-0.5 ถึง c+0.5 ฉีด tf_stuck ด้วย stopT ตามเวลาจำลอง ข้อความชนรถที่จอดรอผู้เล่นเอง (pm) ข้อเพิ่ม 3.5 3.6 4.7 4.8 5.5 5.6
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const J = JSON.stringify;
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36';
const X0 = 12000, Y0 = 40000;
// ลำดับระบบตามสัญญาแกนกลางข้อ 3
const ORD17 = ['engine', 'state', 'world', 'city', 'time', 'char', 'house', 'econ', 'act', 'audio', 'db', 'body', 'life', 'shop', 'job', 'traffic', 'citizen'];
// สถานะและเหตุที่จอดของรถ ตามใบออกแบบข้อ 15 ฉบับแก้: st มี 3 ค่า (ตารางตรวจยอม change ด้วย) why เพิ่ม start (รถเพิ่งเกิดหน้าบ้าน)
const ST9 = ['cruise', 'brake', 'stopped', 'change'];
const WHY = ['', 'red', 'queue', 'ped', 'yield', 'junc', 'park', 'start'];
// ตารางชนิดรถตามใบออกแบบข้อ 3.2: ชื่อไทย ยาว กว้าง T s0 a b bmax โอกาสจอดให้คนข้าม
const VTX = { car: ['รถเก๋ง', 5.0, 1.8, 1.5, 2.0, 1.5, 2.0, 9, 0.14], taxi: ['แท็กซี่', 5.0, 1.8, 1.5, 2.0, 1.5, 2.0, 9, 0.14], moto: ['จักรยานยนต์', 2.2, 0.9, 1.0, 1.0, 2.5, 2.0, 10, 0.08], win: ['วินมอเตอร์ไซค์', 2.2, 0.9, 1.0, 1.0, 2.5, 2.0, 10, 0.08], rider: ['ไรเดอร์ส่งอาหาร', 2.2, 0.9, 1.0, 1.0, 2.5, 2.0, 10, 0.08], bus: ['รถเมล์', 12, 2.5, 1.8, 2.5, 1.0, 2.0, 9, 0.2], truck: ['รถบรรทุกหกล้อ', 7.5, 2.5, 1.8, 2.5, 1.0, 2.0, 9, 0.14], semi: ['รถพ่วงสิบแปดล้อ', 16, 2.5, 2.0, 3.0, 0.6, 1.5, 9, 0.1], tuk: ['ตุ๊กตุ๊ก', 3, 1.5, 1.2, 1.5, 1.5, 2.5, 9, 0.1], song: ['รถสองแถว', 5.5, 2.0, 1.5, 2.0, 1.5, 2.5, 9, 0.14], loud: ['มอเตอร์ไซค์ท่อดัง', 2.2, 0.9, 1.0, 1.0, 2.5, 2.0, 10, 0.05] }; // รอบ 220: รถเมล์และรถบรรทุกหกล้อ ส่วนที่ 3: รถพ่วง ตุ๊กตุ๊ก สองแถว มอเตอร์ไซค์ท่อดัง
const CARSND = ['car', 'taxi', 'bus', 'truck', 'semi', 'tuk', 'song', 'loud']; // ชนิดที่ใช้ชุดเสียงรถยนต์ (รถชนิดใหม่ของรอบ 220 มีไฟล์ของตัวเองผ่านตาราง BIG ในระบบเสียง)
const VNM = 'รถเก๋ง|แท็กซี่|จักรยานยนต์|วินมอเตอร์ไซค์|ไรเดอร์ส่งอาหาร|รถเมล์|รถบรรทุกหกล้อ|รถพ่วงสิบแปดล้อ|ตุ๊กตุ๊ก|รถสองแถว|มอเตอร์ไซค์ท่อดัง';
// กฎตามใบออกแบบข้อ 9 และรายการกฎที่หัวหน้าวิศวกรแจ้ง: ต้องมี / มีตัวซ่อม / กฎใหม่ที่ฟ้องอย่างเดียว / คงที่ / ต้องถูกลบ (au_hum au_trerr b_mwx เป็นกฎเดิมที่ปรับ ตรวจแค่ว่ามี)
const NEEDR = ['cy_rg', 'cy_api', 'cy_self', 'tf_run', 'tf_out', 'tf_nan', 'tf_lane', 'tf_gap', 'tf_ped', 'tf_stuck', 'tf_cap', 'tf_err', 'tf_ms', 'tf_txt', 'tf_pad', 'tf_home', 'au_veh', 'au_vpri', 'au_files10', 'au_used10', 'au_hum', 'au_trerr', 'b_mwx', 'a_news10', 'a_guide10'];
const FIXR = ['tf_run', 'tf_out', 'tf_nan', 'tf_lane', 'tf_gap', 'tf_ped', 'tf_stuck', 'tf_cap', 'au_veh', 'au_hum'];
const NOFIX = ['cy_rg', 'cy_api', 'cy_self', 'tf_err', 'tf_ms', 'tf_txt', 'au_files10', 'au_used10'];
const STAT = ['cy_rg', 'cy_self', 'tf_txt', 'au_files10', 'au_used10'];
const GONE = ['w_lane', 'au_road', 'au_trq'];
// เสียงรถใหม่ 5 ไฟล์ของรอบ 210 (ฝังในชุดเสียงหลัก) และไฟล์ที่ใช้ดูว่าเสียงยังถอดรหัสไม่เสร็จ
const NF10 = ['r_mwtidle_1', 'r_mwthorn_1', 'r_mwtbrk_1', 'r_mwtmid_1', 'r_mwtmop_1'];
const DECF = ['r_mwcar_1', 'r_mwcar_2', 'r_mwcar_3', 'r_mwcar_4', 'r_mwcar_5', 'r_mwcar_6', 'r_mwcar_7', 'r_mwmoto_1', 'r_mwtidle_1', 'r_mwtmid_1', 'r_mwtmop_1'];
// เวลาเซิร์ฟเวอร์ที่ใช้กับ dry (เวลาไทย = UTC+7): จันทร์ 7 ธ.ค. 2569 07:30 / 03:00 / 17:30 และเสาร์ 5 ธ.ค. 2569 07:30
const MON0730 = Date.UTC(2026, 11, 7, 0, 30), MON0300 = Date.UTC(2026, 11, 6, 20, 0), SAT0730 = Date.UTC(2026, 11, 5, 0, 30), MON1730 = Date.UTC(2026, 11, 7, 10, 30);
const BADW = /undefined|NaN|\[object|\bnull\b/, FORB = /นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/;
const cleanT = t => typeof t === 'string' && t.trim().length > 0 && !BADW.test(t) && !FORB.test(t);
const AUTO = /ชะลอจอดให้เจ้าข้าม|เบรกกะทันหัน|เจ้าเดินลงถนน/;
const VBLK = /กำลังวิ่งผ่านตรงหน้า|ที่จอดอยู่ตรงหน้า/;
// ช่องทางตามตารางข้อ 3.1 (พิกัดในเขต): รหัส ชื่อถนน cls ax ay bx by แกน แถบต่ำ แถบสูง คอลัมน์หรือแถวที่ใช้ทดสอบแถบ
const EXP = [['mE0', 'ถนนเลียบเมือง', 'main', -150, 291, 750, 291, 'y', 290, 293, 100], ['mE1', 'ถนนเลียบเมือง', 'main', -150, 295, 750, 295, 'y', 293, 296, 100], ['mW1', 'ถนนเลียบเมือง', 'main', 750, 300, -150, 300, 'y', 299, 302, 100], ['mW0', 'ถนนเลียบเมือง', 'main', 750, 304, -150, 304, 'y', 302, 305, 100], ['vN', 'ถนนรื่นรมย์', 'sec', 297.5, 289.5, 297.5, 31.5, 'x', 296, 299, 150], ['vS', 'ถนนรื่นรมย์', 'sec', 301.5, 31.5, 301.5, 289.5, 'x', 300, 303, 150]];
[30, 100, 170, 240].forEach((t, i) => { const k = i + 1, n = 'ซอยรื่นรมย์ ' + k; EXP.push(['s' + k + 'wo', n, 'soi', 10.5, t + 3, 295.5, t + 3, 'y', t + 2, t + 4, 100], ['s' + k + 'wi', n, 'soi', 295.5, t + 6, 10.5, t + 6, 'y', t + 5, t + 7, 100], ['s' + k + 'eo', n, 'soi', 589.5, t + 6, 304.5, t + 6, 'y', t + 5, t + 7, 400], ['s' + k + 'ei', n, 'soi', 304.5, t + 3, 589.5, t + 3, 'y', t + 2, t + 4, 400]) });
// ตัวเก็บตัวอย่างหนึ่งครั้ง: ตำแหน่งผู้เล่น (พิกัดในเขต) ช่องทางของช่องที่ยืน รถทุกคัน (หน้ารถคิดจาก s ตามช่องทาง) ตัวนับเสียงรถ เหตุที่เสียงอาจไม่ดัง
const SAMP = `(()=>{const M=window.__MW,T9=M.sys.traffic,RG=M.sys.city.RG,AU=M.sys.audio,U=window.__AUDIO,zx=v=>v>5000?v-${X0}:v,zy=v=>v>5000?v-${Y0}:v;const o={t:Date.now(),p:[S.x-${X0},S.y-${Y0}],walk:!!walk,lp:[],c:[],n:-1,nm:-1,vv:null,veh:[],near:-1,live:-1,dec:-1,amb:null,hid:document.hidden};
try{o.lp=RG.lanesAt(S.x,S.y)||[]}catch(e){o.lp=['ERR '+e.message]}
try{o.n=T9.n();o.nm=T9.nMap();o.near=T9.near(S.x,S.y,110).length;o.c=T9.V.map(c=>{const L=RG.lane[c.ln],vt=T9.VT[c.t];let f=null,d=null;if(L){const ax=zx(L.ax),ay=zy(L.ay),bx=zx(L.bx),by=zy(L.by),ux=Math.sign(bx-ax),uy=Math.sign(by-ay);f=[ax+ux*c.s,ay+uy*c.s];d=[ux,uy]}return [c.id,c.t,c.ln,c.s,c.v,c.st,c.why,c.x-${X0},c.y-${Y0},f,d,vt?vt.len:null,L?L.len:null,c.pm,c.stopT,c.jbT]})}catch(e){o.e1=String(e&&e.message||e)}
try{const V=AU.VV;o.vv={on:V.on,max:V.max,pass:V.pass,idle:V.idle,moto:V.moto,mop:V.mop,mid:V.mid,ev:V.ev,evMiss:V.evMiss,evFar:V.evFar,pre:V.pre,stop:V.stop,err:V.err};o.veh=AU.veh().map(v=>[v.id,v.f,v.k,v.g])}catch(e){o.e2=String(e&&e.message||e)}
try{const L=U.VM&&U.VM.live;o.live=L?(L.size!=null?L.size:L.length):-1}catch(e){}
try{o.dec=${J(DECF)}.filter(n=>!U.KN.buf[n]).length}catch(e){}
try{o.amb=!!ambOn}catch(e){}return o})()`;
// รถคันหนึ่งผิดตรงไหน (ว่าง = ปกติ): มีช่องทางจริง ชนิดจริง ค่าเป็นตัวเลข ตำแหน่งอยู่ในช่วงช่องทาง กลางรถอยู่ใกล้หน้ารถตามช่องทาง (เผื่อรถกำลังเลี้ยวหรือเปลี่ยนช่อง) สถานะและเหตุอยู่ในรายการ ในหมู่บ้านมีแต่รถเก๋งกับจักรยานยนต์
const carBad = c => {
  const [id, t, ln, s, v, st, why, x, y, f, d, len, L] = c, e = [];
  if (!f) e.push('ไม่มีช่องทาง ' + ln); if (len == null) e.push('ไม่มีชนิด ' + t);
  if (![s, v, x, y].every(Number.isFinite)) e.push('ค่าไม่ใช่ตัวเลข');
  else if (f && len != null) {
    if (s < -0.01 || s > L + 0.5) e.push('ตำแหน่งนอกช่วงช่องทาง'); if (v < 0 || v > 25) e.push('ความเร็ว ' + v);
    const cx = f[0] - d[0] * len / 2, cy = f[1] - d[1] * len / 2, lon = d[0] ? Math.abs(x - cx) : Math.abs(y - cy), lat = d[0] ? Math.abs(y - cy) : Math.abs(x - cx);
    if (lon > 3.0 || lat > 4.5) e.push('กลางรถไม่ตรงช่องทาง ' + lon.toFixed(2) + ' ' + lat.toFixed(2));
  }
  if (!ST9.includes(st)) e.push('สถานะ ' + st); if (!WHY.includes(why)) e.push('เหตุ ' + why);
  if (/^(vN|vS|s[1-4])/.test(String(ln)) && !['car', 'moto'].includes(t)) e.push('ชนิดรถในหมู่บ้าน ' + t);
  return e.length ? [id, ln, e] : null;
};
// รถซ้อนกันในช่องทางเดียว (ช่องว่างน้อยกว่า -0.5 เมตร ตามกฎ tf_gap)
const ovl = cs => { const by = {}, o = []; cs.forEach(c => { if (c[9] && c[11] != null) (by[c[2]] = by[c[2]] || []).push(c) }); Object.keys(by).forEach(k => { const a = by[k].sort((p, q) => q[3] - p[3]); for (let i = 1; i < a.length; i++) { const g = (a[i - 1][3] - a[i - 1][11]) - a[i][3]; if (g < -0.5) o.push([k, a[i - 1][0], a[i][0], +g.toFixed(2)]) } }); return o };
// รถที่ตัวรถทับช่องที่ผู้เล่นยืน (เฉพาะช่องทางที่แถบครอบช่องนั้น ตาม lanesAt) ช่อง c ครอบคลุม c-0.5 ถึง c+0.5 (ใบออกแบบข้อ 16 แถว 27)
const covers = smp => {
  const [px, py] = smp.p, out = []; smp.c.forEach(c => {
    if (!c[9] || c[11] == null || !smp.lp.includes(c[2])) return; const f = c[9], d = c[10], len = c[11];
    const k = d[0] ? 0 : 1, a = Math.min(f[k], f[k] - d[k] * len), b = Math.max(f[k], f[k] - d[k] * len), p = k ? py : px;
    if (a < p + 0.45 && b > p - 0.45) out.push([c[0], c[2], +f[k].toFixed(2)]);
  }); return out;
};
const sideFirst = (t, near, far) => { const a = t.indexOf(near), b = t.indexOf(far); return a < 0 || b < 0 || a < b };
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r210/t_traffic.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, {});
  const G = wrap(await H.client('ทดสอบจราจรเมือง', 'traffic210a@test.x', {}));
  const Q = c => G.ev(c);
  const setup = async A => { await A.ev("(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null}}catch(e){}return 1})()"); await A.focus() };
  await setup(G); await sleep(1500);
  for (let i = 0; i < 80 && !(await Q('window.__AUDIO.KN.done')); i++)await sleep(250);
  const key = async (A, k, gap) => { await A.page.keyboard.press(k); await sleep(gap == null ? 170 : gap) };
  const st = A => A.st();
  const waitWalk = async (A, ms) => { const end = Date.now() + ms; await sleep(300); while (Date.now() < end) { if (!(await A.ev('walk'))) return true; await sleep(250) } return false };
  const pickM = async (A, name) => {
    await A.play(); await key(A, 'm', 300); const s = await st(A); if (s.mode !== 'menu' || !Array.isArray(s.items)) return { err: 'ไม่มีเมนู M ' + J(s) };
    const i = s.items.findIndex(t => t && t.indexOf(name) >= 0); if (i < 0) return { err: 'ไม่พบ ' + name + ' ในเมนู M', items: s.items };
    const n = s.items.length, up = (n - i) % n;
    if (i <= up) { for (let k = 0; k < i; k++)await key(A, 'ArrowDown', 50) } else { for (let k = 0; k < up; k++)await key(A, 'ArrowUp', 50) }
    return { ok: 1 };
  };
  // เดินอัตโนมัติด้วยเมนู M ถ้าถูกรถขวางระหว่างทาง (ได้ยินข้อความชนรถ) รอแล้วสั่งเดินใหม่เหมือนผู้เล่น ไม่เกิน 6 ครั้ง
  const walkTo = async (A, name, ms) => {
    let r = null, sy = [];
    for (let a = 0; a < 6; a++) {
      const q = await pickM(A, name); if (q.err) return q;
      const t0 = await A.mark(); await key(A, 'Enter', 200); const fin = await waitWalk(A, ms || 180000), h = await A.says(t0); sy = sy.concat(h); r = { fin, sy, tries: a + 1 };
      if (!h.some(t => VBLK.test(t))) break; await sleep(1500);
    }
    return r;
  };
  const hear = async (A, f, w) => { const t0 = await A.mark(); await f(); await sleep(w == null ? 450 : w); return A.says(t0) };
  const pos = A => A.ev(`JSON.stringify([S.x-${X0},S.y-${Y0},S.f,DX[S.f],DY[S.f],!!walk])`).then(JSON.parse);
  const place = (A, zx, zy) => A.ev(`(()=>{walk=false;posAllow();S.x=${X0}+${zx};S.y=${Y0}+${zy};posNote();return 1})()`);
  const tileN = A => A.ev(`(()=>{const W0=window.__MW.sys.world;return W0.TN[W0.tileAt(S.x,S.y)]})()`);
  const occ = (A, x, y) => A.ev(`(()=>{try{return !!window.__MW.sys.traffic.occ(${X0}+${x},${Y0}+${y})}catch(e){return false}})()`);
  // ปุ่มลูกศรตามทิศที่หันจริง: ขึ้น = เดินหน้า ลง = ถอย ซ้ายขวา = ก้าวข้าง
  const keyMap = p => { const fx = p[3], fy = p[4], KM = {}; KM[[fx, fy]] = 'ArrowUp'; KM[[-fx, -fy]] = 'ArrowDown'; KM[[-fy, fx]] = 'ArrowRight'; KM[[fy, -fx]] = 'ArrowLeft'; return KM };
  // เดินทีละก้าวด้วยปุ่มลูกศรแบบผู้เล่น: กด W หันหน้าตั้งต้น ทุกก้าวตรวจว่าตำแหน่งเปลี่ยนตรงช่อง ถูกรถขวาง (ข้อความชนรถ หรือ occ ของช่องเป้าหมาย) รอ 0.7 วินาทีแล้วก้าวใหม่ ไม่เกิน 45 ครั้ง
  const stepTo = async (A, tx, ty, ord) => {
    await A.play(); let p = await pos(A); if (p[5]) { await A.ev('(walk=false,1)'); await sleep(200) }
    await key(A, 'w', 250); p = await pos(A); const KM = keyMap(p), log = []; let vw = 0;
    for (let g = 0; g < 160 && (p[0] !== tx || p[1] !== ty); g++) {
      let dx = 0, dy = 0; if (ord === 'xy' ? p[0] !== tx : p[1] === ty) dx = Math.sign(tx - p[0]); else dy = Math.sign(ty - p[1]);
      const k = KM[[dx, dy]]; if (!k) return { ok: false, why: 'หาปุ่มเดินไม่ได้', p, KM };
      let moved = false, tries = 0;
      while (!moved && tries < 3) {
        const t0 = await A.mark(); await key(A, k, 330); const q = await pos(A);
        if (q[0] === p[0] + dx && q[1] === p[1] + dy) { moved = true; p = q }
        else if (q[0] !== p[0] || q[1] !== p[1]) return { ok: false, why: 'ก้าวไปผิดช่อง', p, q, k };
        else { const h = await A.says(t0); log.push(h); if ((h.some(t => VBLK.test(t)) || await occ(A, p[0] + dx, p[1] + dy)) && vw < 45) { vw++; await sleep(700) } else tries++ }
      }
      if (!moved) return { ok: false, why: 'ก้าวไม่ออก', p, heard: log.slice(-2), vw };
    }
    return { ok: p[0] === tx && p[1] === ty, p, vw };
  };
  // ถ้าเดินไม่ถึง ข้อนั้นตก และวางตำแหน่งให้เพื่อให้ข้อถัดไปยังรันครบ (จำนวนข้อต้องคงที่)
  const stepOr = async (A, x, y, ord) => { const r = await stepTo(A, x, y, ord); if (!r.ok) await place(A, x, y); return r };
  const TFK = ['steps', 'ms', 'msMax', 'err', 'born', 'gone', 'yieldN', 'hornN', 'skidN', 'emergN', 'warm', 'reset', 'warnN', 'sayN', 'avg', 'warmMax', 'warmMs', 'pedOut', 'dangerN', 'dangerDrop', 'fixN', 'trim', 'drop', 'lcN'];
  const tf = A => A.ev(`(()=>{const F=window.__MW.sys.traffic.TF;return ${J(TFK)}.map(k=>F[k])})()`).then(a => { const o = {}; TFK.forEach((k, i) => { o[k] = a[i] }); return o });
  const VP = [311, 305];
  const goMw = async A => { await A.tp(VP[0], VP[1] + 5); await sleep(300); const w = await walkTo(A, 'ประตูมิติสู่โลกปัจจุบัน', 30000); const t0 = await A.mark(); await key(A, 'Enter', 450); const m = await st(A); await key(A, 'Enter', 800); await sleep(600); return { w, m, sy: await A.says(t0) } };
  const labs = A => A.ev(`(()=>{const m=MAIN.find(x=>x&&x[1]==='KeyT');const P=$('pad'),b=P&&P.querySelector('[data-code="KeyT"]');let hid=null;if(b){try{hid=!!(b.hidden||getComputedStyle(b).display==='none')}catch(e){hid=!!b.hidden}}return {main:m?m[0]:null,pad:b?b.textContent:null,al:b?b.getAttribute('aria-label'):null,hid}})()`);
  const tl = s => console.log('-- ' + s);
  const INJ = []; const inWin = t => INJ.some(w => t >= w[0] && t <= w[1]);
  const logFix = (t0) => Q(`window.__MW.log.filter(x=>x[0]>=${t0 || 0}&&/^ซ่อม/.test(x[1])).map(x=>[x[0],x[1]])`);
  // ตัวฉีดความผิดพลาดแบบ RUN ของ r209/t_life.js ในการเรียกเดียว: ล้างสถานะกฎ ฉีด ตรวจ ตั้งกฎที่เสียให้พ้นช่วงผ่อน ตรวจ (a) ซ่อม ตรวจซ้ำ (b)
  // o.clk = ข้ามเวลา (มิลลิวินาที) เฉพาะในการเรียกนี้ แล้วเรียกเฉพาะตัวซ่อมของกฎนั้น (กับดักใน DEVBRIEF 9.12) คืน Date.now และสถานะกฎเสมอ / o.post = โค้ดหลังตรวจซ้ำ
  const RUN = (id, inj, o) => {
    o = o || {}; return Q(`(()=>{const M=window.__MW,T9=M.sys.traffic,C=M.sys.city,AU=M.sys.audio,g=M.G.find(r=>r.id===${J(id)});if(!g)return {miss:1};const o=Date.now;const out={};let amb0=null;try{amb0=ambOn}catch(e){}
    try{${o.clk ? `const base=o();Date.now=()=>base+${o.clk};` : ''}M.G.forEach(r=>{r.bad=0});out.inj=(()=>{${inj}})();
    M.chk();M.G.forEach(r=>{if(r.bad)r.bad=1});out.ok0=(()=>{try{return !!g.ok()}catch(e){return false}})();out.a=M.chk().filter(x=>String(x).indexOf(g.w)>=0);const fx=[];
    ${o.clk ? `if(!out.ok0&&g.fix){try{g.fix();fx.push(['mw206_'+g.id,g.w])}catch(e){fx.push(['ERR '+e.message])}}` : `(window.__R5FXH||[]).forEach(f=>{try{f(fx)}catch(e){}});`}
    out.fx=fx.filter(x=>/^mw206_/.test(String(x[0]))).map(x=>x[0]);out.b=M.chk().filter(x=>String(x).indexOf(g.w)>=0);out.ok1=(()=>{try{return !!g.ok()}catch(e){return false}})();${o.post || ''}
    }catch(e){out.err=String(e&&e.message||e)}finally{Date.now=o;try{if(amb0!==null)ambOn=amb0}catch(e){}${o.clk ? 'M.G.forEach(r=>{r.bad=0});' : ''}}return out})()`);
  };
  const runOk = (id, r) => !!r && !r.miss && !r.err && !r.__err && !/^none/.test(String(r.inj)) && r.ok0 === false && Array.isArray(r.a) && r.a.length >= 1 && r.b.length === 0 && r.ok1 === true && r.fx.includes('mw206_' + id);
  let TS0 = 0, LAB0 = null;

  // ---------- 1. โครงสร้าง ตาราง (ก่อนเข้า) ----------
  tl('1');
  {
    const core = await Q(`(()=>{const M=window.__MW;return {v:M.v,need:M.NEED.slice(),sys:Object.keys(M.sys).sort(),th:['city','traffic','citizen'].map(k=>M.sys[k]?M.sys[k].th:null),fail:Object.keys(M.sys).filter(k=>M.sys[k].fail),err:M.err,bad:M.run('all').map(r=>r.id),tb:M.tellBad,rules:M.G.length}})()`);
    T('1.1 แกนกลางรุ่น 210 มีระบบ 17 ระบบตามลำดับในสัญญาแกนกลาง (ผังเมือง จราจร ชาวเมือง ลงทะเบียนแล้ว ป้ายไทยถูก) ไม่มีระบบพัง ไม่มีข้อผิดพลาด กฎทุกข้อผ่าน ไม่มีข้อความเสียถูกส่งไปพูด', core.v >= 210 && J(core.need.filter(x => ORD17.indexOf(x) >= 0)) === J(ORD17)/* รอบ 218: ระบบสินค้ากลางแทรกเป็นระบบที่ 2 ลำดับของ 17 ระบบเดิมต้องไม่เปลี่ยน */ && J(core.sys) === J(core.need.slice().sort())/* รอบ 211: ระบบคอนโดต่อท้าย */ && J(core.th) === J(['ผังเมือง', 'จราจร', 'ชาวเมือง']) && core.fail.length === 0 && core.err === 0 && core.bad.length === 0 && core.tb === 0, core);
    const rr = await Q(`(()=>{const M=window.__MW,g=id=>M.G.find(r=>r.id===id),need=${J(NEEDR)};return {miss:need.filter(id=>!g(id)),gone:${J(GONE)}.filter(id=>g(id)),fix:${J(FIXR)}.filter(id=>!(g(id)&&typeof g(id).fix==='function')),nofix:${J(NOFIX)}.filter(id=>g(id)&&g(id).fix),stat:${J(STAT)}.filter(id=>!(g(id)&&g(id).s===1)),own:need.filter(id=>g(id)&&((/^tf_/.test(id)&&g(id).sys!=='traffic')||(/^cy_/.test(id)&&g(id).sys!=='city'))),old:['carOne','carPath','traffic','TR','GAP','LNP','CPK'].filter(k=>M.sys.audio&&(k in M.sys.audio)),tfN:M.G.filter(r=>r.sys==='traffic').length,cyN:M.G.filter(r=>r.sys==='city').length}})()`);
    T('1.2 ทะเบียนตัวกันมีกฎของจราจร ผังเมือง เสียงรถ ข่าวและคู่มือรอบ 210 ครบ (กฎที่มีตัวซ่อมมีตัวซ่อม กฎใหม่ที่ฟ้องอย่างเดียวไม่มีตัวซ่อม กฎคงที่เป็นคงที่ เจ้าของถูก) กฎ w_lane au_road au_trq ถูกลบ ตัวจัดตารางรถเดิมหายจากระบบเสียง', rr.miss.length === 0 && rr.gone.length === 0 && rr.fix.length === 0 && rr.nofix.length === 0 && rr.stat.length === 0 && rr.own.length === 0 && rr.old.length === 0 && rr.tfN >= 13 && rr.cyN >= 3, rr);
    const rg = await Q(`(()=>{const C=window.__MW.sys.city,RG=C.RG,zx=v=>v>5000?v-${X0}:v,zy=v=>v>5000?v-${Y0}:v;const L={};Object.keys(RG.lane).forEach(k=>{const a=RG.lane[k];L[k]=[a.id,a.road,a.name,a.cls,zx(a.ax),zy(a.ay),zx(a.bx),zy(a.by),a.len,Array.isArray(a.band)&&a.band.length===4&&a.band.every(Number.isFinite)]});
      const ex=${J(EXP)};const band=ex.map(e=>{const id=e[0],res=[];const at=(x,y)=>RG.lanesAt(${X0}+x,${Y0}+y)||[];if(e[7]==='y'){for(let r=e[8];r<=e[9];r++)if(!at(e[10],r).includes(id))res.push(['ขาด',r]);if(at(e[10],e[8]-1).includes(id))res.push(['เกิน',e[8]-1]);if(at(e[10],e[9]+1).includes(id))res.push(['เกิน',e[9]+1])}else{for(let c=e[8];c<=e[9];c++)if(!at(c,e[10]).includes(id))res.push(['ขาด',c]);if(at(e[8]-1,e[10]).includes(id))res.push(['เกิน',e[8]-1]);if(at(e[9]+1,e[10]).includes(id))res.push(['เกิน',e[9]+1])}return [id,res]}).filter(x=>x[1].length);
      const xw=['xw1','xw2','xw3'].map(k=>{const w=RG.xw&&RG.xw[k];return w?[w.id,w.c0,w.c1,typeof w.name==='string'&&w.name.length>0]:null});
      const la=[RG.laneAt(${X0}+100,${Y0}+291),RG.laneAt(${X0}+100,${Y0}+295),RG.laneAt(${X0}+100,${Y0}+300),RG.laneAt(${X0}+100,${Y0}+304),RG.laneAt(${X0}+297,${Y0}+150),RG.laneAt(${X0}+302,${Y0}+150),RG.laneAt(${X0}+100,${Y0}+33),RG.laneAt(${X0}+100,${Y0}+36),RG.laneAt(${X0}+400,${Y0}+36),RG.laneAt(${X0}+400,${Y0}+33),RG.laneAt(${X0}+299,${Y0}+291)];
      const off=[RG.laneAt(${X0}+100,${Y0}+288),RG.laneAt(${X0}+100,${Y0}+297),RG.laneAt(${X0}+150,${Y0}+450),RG.laneAt(${X0}+100,${Y0}+307)];
      return {n:RG.n,L,band,xw,la,l293:RG.laneAt(${X0}+100,${Y0}+293),s293:(RG.lanesAt(${X0}+100,${Y0}+293)||[]).slice().sort(),off}})()`);
    const lbad = rg.L ? EXP.map(e => { const a = rg.L[e[0]]; if (!a) return [e[0], 'ไม่มี']; const w = []; if (a[0] !== e[0]) w.push('id'); if (!(typeof a[2] === 'string' && a[2].indexOf(e[1]) >= 0)) w.push('name ' + a[2]); if (e[2] ? a[3] !== e[2] : !['sec', 'soi'].includes(a[3])) w.push('cls ' + a[3]); if (typeof a[1] !== 'string' || !a[1]) w.push('road'); [3, 4, 5, 6].forEach((j, q) => { if (!(Math.abs(a[4 + q] - e[j]) < 0.01)) w.push(['ax', 'ay', 'bx', 'by'][q] + ' ' + a[4 + q]) }); if (!(Math.abs(a[8] - (Math.abs(e[5] - e[3]) + Math.abs(e[6] - e[4]))) < 0.01)) w.push('len ' + a[8]); if (!a[9]) w.push('band'); return w.length ? [e[0], w] : null }).filter(Boolean) : ['อ่าน RG ไม่ได้'];
    const extra = rg.L ? Object.keys(rg.L).filter(k => !EXP.some(e => e[0] === k)) : [];
    T('1.3 กราฟถนน RG: 22 ช่องทางตรงตามตารางข้อ 3.1 (ชื่อ ทิศ เส้นกลาง ช่วง ความยาว) แถบของทุกช่องทางตรงตามแถว/คอลัมน์ในตาราง (ตรวจด้วย lanesAt ทั้งในแถบและนอกแถบ) แถว 293 อยู่ทั้งสองช่องทาง ทางม้าลาย 3 แห่งตรงคอลัมน์ laneAt คืนช่องทางถูกและคืนค่าว่างบนทางเท้า เกาะกลาง สวน', rg.n === 22 && lbad.length === 0 && extra.length === 0 && Array.isArray(rg.band) && rg.band.length === 0 && J(rg.xw) === J([['xw1', 147, 152, true], ['xw2', 297, 302, true], ['xw3', 447, 452, true]]) && J(rg.la) === J(['mE0', 'mE1', 'mW1', 'mW0', 'vN', 'vS', 's1wo', 's1wi', 's1eo', 's1ei', 'mE0']) && ['mE0', 'mE1'].includes(rg.l293) && J(rg.s293) === J(['mE0', 'mE1']) && Array.isArray(rg.off) && rg.off.every(x => x === ''), { n: rg.n, lbad, extra, band: rg.band, xw: rg.xw, la: rg.la, l293: rg.l293, s293: rg.s293, off: rg.off, e: rg.__err });
    const vt = await Q(`(()=>{const T9=window.__MW.sys.traffic,C=window.__MW.sys.city,VT=T9.VT;const v={};Object.keys(VT).forEach(k=>{const a=VT[k];v[k]=[a.th,a.len,a.wid,a.T,a.s0,a.a,a.b,a.bmax,a.yieldP,a.snd]});
      const h=[C.h32(1,2,3),C.h32(1,2,3),C.h32(3,2,1),C.h32(12345,678,9),C.h32(C.GEN,7,1765000000)];const r1=C.rng(42),r2=C.rng(42),r3=C.rng(43);const q1=[0,1,2,3,4].map(()=>r1()),q2=[0,1,2,3,4].map(()=>r2()),q3=[0,1,2,3,4].map(()=>r3());
      return {v,gen:C.GEN,h,q1,q2,q3,self:(()=>{const g=window.__MW.G.find(r=>r.id==='cy_self');try{return g?!!g.ok():null}catch(e){return false}})()}})()`);
    const vbad = vt.v ? Object.keys(VTX).filter(k => { const a = vt.v[k], e = VTX[k]; return !a || a[0] !== e[0] || [1, 2, 3, 4, 5, 6].some(j => !(Math.abs(a[j] - e[j]) < 1e-9)) || !(Math.abs(a[8] - e[8]) < 1e-9) || (a[7] != null && a[7] !== e[7]) || a[9] !== (CARSND.includes(k) ? 'car' : 'moto') }) : ['อ่าน VT ไม่ได้'];
    const u32 = x => Number.isInteger(x) && x >= 0 && x <= 4294967295;
    T('1.4 ตารางชนิดรถ VT ตรงตามข้อ 3.2 (5 ชนิดที่มีเสียงจริง ชื่อไทย ขนาด ค่าขับตาม โอกาสจอดให้คนข้าม ชุดเสียง) GEN เป็นจำนวนเต็ม h32 คืนจำนวนเต็มไม่ติดลบ 32 บิตและให้ค่าเดิมทุกครั้ง rng ตามเมล็ดให้ค่า 0 ถึง 1 ซ้ำได้ กฎ cy_self ผ่าน', vbad.length === 0 && !!vt.v && J(Object.keys(vt.v).sort()) === J(Object.keys(VTX).sort()) && Number.isInteger(vt.gen) && vt.h.every(u32) && vt.h[0] === vt.h[1] && vt.h[0] !== vt.h[2] && new Set(vt.h.slice(2)).size === 3 && vt.q1.every(x => x >= 0 && x < 1) && J(vt.q1) === J(vt.q2) && J(vt.q1) !== J(vt.q3) && vt.self === true, { vbad, vt });
    const api = await Q(`(()=>{const T9=window.__MW.sys.traffic,AU=window.__MW.sys.audio,C=window.__MW.sys.city,RG=C.RG,zx=v=>v>5000?v-${X0}:v,zy=v=>v>5000?v-${Y0}:v;const fn=['n','nMap','near','cross','listen','take','add','out','dry','occ','LS'].filter(k=>typeof T9[k]!=='function');const tfk=${J(TFK)}.filter(k=>!Number.isFinite(T9.TF[k]));const H9=T9.HOMES||[];
      const hb=H9.filter(h=>!(h&&Number.isInteger(h.k)&&[1,2,3,4].includes(h.soi)&&(typeof h.side==='string'||typeof h.side==='number')&&RG.lane[h.ln]&&/^s[1-4]/.test(h.ln)&&Number.isFinite(h.s)&&h.s>=0&&h.s<=RG.lane[h.ln].len+0.5&&h.x>=0&&h.x<=600&&h.y>=0&&h.y<=600)).slice(0,5);const vv=AU.VV||{};
      return {fn,tfk,arr:Array.isArray(T9.V),nh:H9.length,hk:new Set(H9.map(h=>h&&h.k)).size,hb,vv:['on','max','pass','idle','moto','mop','mid','go','ev','evMiss','evFar','stop','err','miss','pre','pin'].filter(k=>!Number.isFinite(vv[k])),af:['veh','vNeed','vPri'].filter(k=>typeof AU[k]!=='function').concat(AU.EVF&&typeof AU.EVF==='object'?[]:['EVF']),ls:(()=>{try{const q=T9.LS();return Number.isFinite(q&&q.simT)}catch(e){return false}})(),vmax:vv.max,veh:typeof AU.veh==='function'&&Array.isArray(AU.veh()),cf:['h32','rng'].filter(k=>typeof C[k]!=='function').concat(['laneAt','lanesAt'].filter(k=>typeof RG[k]!=='function'))}})()`);
    T('1.5 ช่องที่ใบออกแบบข้อ 15 สัญญาไว้มีครบ: ฟังก์ชันของจราจร (n nMap near cross listen take add out dry occ LS) อาร์เรย์รถ V ตัวนับ TF 24 ช่องเป็นตัวเลข รายการบ้าน HOMES มีบ้านจริงบนช่องทางซอย พิกัดบ้านเป็นพิกัดในเขตตามข้อ 15 ฉบับแก้ ตัวนับเสียงรถ VV 16 ช่อง เพดาน 6 veh() vNeed() vPri() EVF และ LS().simT', api.fn.length === 0 && api.tfk.length === 0 && api.arr && api.nh > 0 && api.hk === api.nh && api.hb.length === 0 && api.vv.length === 0 && api.vmax === 6 && api.veh && api.cf.length === 0 && api.af.length === 0 && api.ls === true, api);
    const s0 = await Q(SAMP); LAB0 = await labs(G);
    T('1.6 ก่อนเข้าโลกปัจจุบัน (อยู่หมู่บ้านลำธารใส): ไม่มีรถ ไม่มีเสียงรถ ปุ่ม KeyT บนแผงสัมผัสถูกซ่อนหรือไม่มี ป้ายปุ่ม T ในเมนูโทรศัพท์ยังเป็นของโลกผู้ฝึกตน', s0.n === 0 && s0.nm === 0 && s0.c.length === 0 && !!s0.vv && s0.vv.on === 0 && s0.veh.length === 0 && (LAB0.pad === null || LAB0.hid === true) && LAB0.main !== 'ฟังรถและทางข้าม (T)', { n: s0.n, nm: s0.nm, vv: s0.vv, veh: s0.veh, LAB0, e: [s0.e1, s0.e2] });
  }

  // ---------- 1 (ต่อ) และ 8.1: เข้าโลกปัจจุบันทางประตูมิติ ยืนทางเท้าฝั่งใต้ 10 วินาที ----------
  {
    const g = await goMw(G); await sleep(1500); TS0 = (await G.mark()) - 3000;
    const z = await st(G), lab1 = await labs(G);
    T('8.1 ในโลกปัจจุบัน ป้ายปุ่ม T ในเมนูโทรศัพท์เป็น ฟังรถและทางข้าม (T) ปุ่ม KeyT บนแผงสัมผัสแสดงอยู่ ป้าย ฟังรถ aria-label ปุ่ม ฟังรถและทางข้าม T', lab1.main === 'ฟังรถและทางข้าม (T)' && lab1.pad === 'ฟังรถ' && lab1.al === 'ปุ่ม ฟังรถและทางข้าม T' && lab1.hid === false, [LAB0, lab1]);
    const r1 = await stepOr(G, 301, 326, 'xy'), r2 = await stepOr(G, 301, 307, 'yx'), tn = await tileN(G);
    T('1.7 เข้าโลกปัจจุบันทางประตูมิติด้วยเมนู M และ Enter แล้วเดินด้วยปุ่มลูกศรจากจุดมาถึงไปยืนทางเท้าฝั่งใต้ของถนนเลียบเมืองที่จุดรอข้ามทางม้าลายกลาง (คอลัมน์ 301 แถว 307)', z.z === 'mw1' && r1.ok && r2.ok && tn === 'ทางเท้า', { go: [g.w && (g.w.err || g.w.fin), g.sy.slice(-2)], z: z.z, r1, r2, tn });
    const SM = []; const end = Date.now() + 10000; while (Date.now() < end) { SM.push(await Q(SAMP)); await sleep(230) }
    const last = SM[SM.length - 1], cb = SM.flatMap((s, i) => s.c.map(carBad).filter(Boolean).map(x => [i].concat(x))).slice(0, 8);
    T('1.8 ยืนทางเท้าฝั่งใต้ 10 วินาที: มีรถมากกว่า 0 คัน n() ตรงกับจำนวนใน V ทุกตัวอย่าง ทุกคันอยู่บนช่องทางที่มีจริง ตำแหน่งในช่วงช่องทาง ค่าเป็นตัวเลข กลางรถตรงกับช่องทาง สถานะและเหตุที่จอดอยู่ในรายการ ในหมู่บ้านมีแต่รถเก๋งกับจักรยานยนต์', last.n > 0 && SM.every(s => s.n === s.c.length && s.nm >= 0 && s.nm <= s.n && !s.e1) && cb.length === 0, { n: SM.map(s => s.n), nm: last.nm, cb, e1: SM.map(s => s.e1).filter(Boolean).slice(0, 2) });
    const ov = SM.flatMap((s, i) => ovl(s.c).map(x => [i].concat(x))).slice(0, 8);
    T('1.9 ไม่มีรถสองคันซ้อนกันในช่องทางเดียวกันในตัวอย่างใดเลย', ov.length === 0, ov);
    const sum = v => v ? v.pass + v.idle + v.moto + (v.mop || 0) + (v.mid || 0) : 0, SS = SM.slice();
    let played = sum(last.vv) > sum(SM[0].vv) || SM.some(s => s.veh.length > 0), snote = 'ดังเองในช่วงยืน';
    if (!played) {
      // รอบสาม: รถในระยะ 110 ก้าวอาจกำลังวิ่งออกห่าง (ใบออกแบบข้อ 8 ไม่มีเสียงขับผ่าน) กลางดึกรถน้อยจึงอาจไม่มีรถวิ่งเข้าหาเลยใน 10 วินาที ชุดจึงบังคับรถเก๋งหนึ่งคันวิ่งเข้าหาผ่านหน้าผู้ฟังแล้วนับใหม่ไม่เกิน 20 วินาที
      const capDec = SM.some(s => s.live >= 48 || s.dec > 0);
      snote = (capDec ? 'ตอนแรกไม่ดังเพราะเพดานเสียงหรือไฟล์ยังถอดรหัสไม่เสร็จ' : 'ไม่มีรถวิ่งเข้าหาผู้ฟังใน 10 วินาที') + ' จึงบังคับรถเก๋งหนึ่งคันวิ่งผ่านหน้าแล้วนับใหม่';
      await Q(`(()=>{window.__AUDIO.knWant(${J(DECF.slice().reverse())},1);return 1})()`);
      const fid = await Q("(()=>{const T9=window.__MW.sys.traffic;for(const s of [389,379,399,369]){const c=T9.add('car','mW0',s,11);if(c)return c.id}return null})()"); snote += ' ' + J(fid);
      const b0 = sum(SS[SS.length - 1].vv);
      for (let i = 0; i < 80 && !played; i++) { await sleep(250); const s = await Q(SAMP); SS.push(s); if (s.veh.length > 0 || sum(s.vv) > b0) played = true }
      if (!played) snote += ' แล้วก็ยังไม่ดัง' + (SS.slice(-20).some(s => s.live >= 48 || s.dec > 0) ? ' (เพดานเสียงเต็มหรือไฟล์ยังไม่พร้อม)' : ' ทั้งที่เพดานไม่เต็มและไฟล์พร้อม');
    }
    const maxOn = Math.max(...SS.map(s => s.vv ? s.vv.on : 99)), maxVeh = Math.max(...SS.map(s => s.veh.length));
    const vb = SS.flatMap(s => s.veh.filter(v => !/^r_mw[a-z]+_\d$/.test(String(v[1])) || !['pass', 'idle', 'moto', 'mop', 'mid'].includes(v[2]) || !(Number.isFinite(v[3]) && v[3] >= 0 && v[3] <= 1))).slice(0, 5);
    let orph = 0; const runO = {}; SS.forEach(s => { const ids = new Set(s.c.map(c => String(c[0]))), now = new Set(s.veh.map(v => String(v[0])).filter(id => !ids.has(id))); Object.keys(runO).forEach(k => { if (!now.has(k)) delete runO[k] }); now.forEach(id => { runO[id] = (runO[id] || 0) + 1; if (runO[id] === 3) orph++ }) });
    T('1.10 เสียงรถเล่นจริง (ตัวนับเสียงรถเพิ่มหรือมีเสียงรถดังอยู่) เสียงรถพร้อมกันไม่เกิน 6 ทุกตัวอย่าง เพดานในตัวนับเป็น 6 ทุกเสียงเป็นไฟล์ชุดโลกปัจจุบันและชนิดเสียงอยู่ในรายการ (pass idle moto mop mid) ไม่มีเสียงของรถที่หายไปแล้วค้างเกิน 2 ตัวอย่าง', played && maxOn <= 6 && maxVeh <= 6 && SS.every(s => s.vv && s.vv.max === 6) && vb.length === 0 && orph === 0, { snote, maxOn, maxVeh, vb, orph, vv0: SM[0].vv, vv1: SS[SS.length - 1].vv, near: SS.map(s => s.near).slice(-12), live: Math.max(...SS.map(s => s.live)), dec: SS[SS.length - 1].dec, amb: last.amb, hid: last.hid, e2: last.e2 });
    console.log('  เสียงรถ: ' + snote);
    const h3a = await hear(G, async () => { await key(G, 'F3', 900) }, 200), sA = await Q(SAMP);
    const h3b = await hear(G, async () => { await key(G, 'F3', 700) }, 200), sB = await Q(SAMP);
    T('1.11 กด F3 ปิดเสียงบรรยากาศ: เสียงรถหยุดหมดภายใน 1 วินาที (ใบออกแบบข้อ 8 F3 ปิดเสียงรถด้วย) กด F3 อีกครั้ง เสียงบรรยากาศกลับมาเปิด ตัวนับข้อผิดพลาดของเสียงรถไม่เพิ่ม', sA.amb === false && !!sA.vv && sA.vv.on === 0 && sA.veh.length === 0 && sB.amb === true && !!sB.vv && sB.vv.err === SM[0].vv.err, { h3a, h3b, a: [sA.amb, sA.vv, sA.veh], b: [sB.amb, sB.vv] });
    await Q(`(()=>{window.__AUDIO.knWant(${J(NF10)},1);return 1})()`);
    let nf = null; for (let i = 0; i < 60; i++) { nf = await Q(`(()=>{const U=window.__AUDIO,N=${J(NF10)};return {L:N.map(n=>{const b=U.KN.buf[n];if(!b)return [n,0,0];const d=b.getChannelData(0);let pk=0;for(let i=0;i<d.length;i+=3){const v=Math.abs(d[i]);if(v>pk)pk=v}return [n,Math.round(b.duration*100)/100,Math.round(pk*100)/100]}),un:N.filter(n=>!U.KN.url[n]),by:N.filter(n=>!/รอบ 210$/.test(String(U.KNBY&&U.KNBY[n]||''))),lab:N.filter(n=>!(window.__KNUSE||[]).some(a=>a&&a[0]===n)),tot:Object.keys(U.KN.url).length}})()`); if (nf.L && nf.L.every(x => x[1] > 0)) break; await sleep(250) }
    T('1.12 เสียงรถใหม่ 5 ไฟล์ของรอบ 210 (เดินเบา แตร เบรก รถยนต์ระยะกลาง มอเตอร์ไซค์) ฝังในชุดเสียงหลัก ถอดรหัสได้ ยาว 0.2 ถึง 11 วินาที (ลูปเดินเบา r_mwtidle_1 ไม่เกิน 20 วินาที) ยอดเสียงต่ำกว่า 0.95 (ไม่แตก) มีที่มาลงท้ายรอบ 210 มีป้ายหน้าที่ในคลังเสียง จำนวนไฟล์เสียงรวมไม่น้อยกว่า 1034', !!nf.L && nf.L.length === 5 && nf.L.every(x => x[1] >= 0.2 && x[1] <= (x[0] === 'r_mwtidle_1' ? 20 : 11) && x[2] > 0.05 && x[2] < 0.95) && nf.un.length === 0 && nf.by.length === 0 && nf.lab.length === 0 && nf.tot >= 1034, nf);
  }

  // ---------- 2. ปุ่ม T ฟังรถและทางข้าม ข่าวและคู่มือ ----------
  tl('2');
  {
    await G.play(); const t0 = await G.mark(); await key(G, 't', 600); const h1 = await G.says(t0);
    const cr = await Q('(()=>{const c=window.__MW.sys.traffic.cross(S.x,S.y);return JSON.parse(JSON.stringify(c))})()');
    const tt = h1.filter(t => /ถนนเลียบเมือง/.test(t));
    T('2.1 กด T ที่จุดรอข้ามบนทางเท้าฝั่งใต้ ได้ยินทันที ข้อความขึ้นต้นด้วยคำตัดสิน ข้ามได้ หรือ รอก่อน มีคำว่า ถนนเลียบเมือง ฝั่งขาไปตะวันตก (ใกล้ตัว) พูดก่อนฝั่งขาไปตะวันออก ไม่มีคำแนะนำให้ไปหาทางม้าลาย (ยืนที่ทางม้าลายอยู่แล้ว) ไม่มีค่าเสียหรือคำต้องห้าม', tt.length >= 1 && tt.some(t => /^(ข้ามได้|รอก่อน)/.test(t)) && tt.every(t => sideFirst(t, 'ขาไปตะวันตก', 'ขาไปตะวันออก')) && !tt.some(t => /ทางม้าลายที่ใกล้ที่สุด/.test(t)) && h1.every(cleanT), h1);
    const vtk = Object.keys(VTX), lst = cr && Array.isArray(cr.list) ? cr.list : null;
    T('2.2 cross() ตรงกับที่ยืน: ถนนเลียบเมือง ไม่อยู่บนผิวถนน ทางม้าลาย xw2 ข้อความขึ้นต้นด้วยคำตัดสินที่ตรงกับช่อง ok รายการรถทุกคันมีชนิด ชื่อไทยของชนิด ทิศที่มา ระยะเป็นก้าว ความเร็ว จอดหรือวิ่ง', !!cr && cr.road === 'ถนนเลียบเมือง' && cr.onRoad === false && cr.xw === 'xw2' && typeof cr.ok === 'boolean' && cleanT(cr.txt) && (cr.ok ? /^ข้ามได้/.test(cr.txt) : /^รอก่อน/.test(cr.txt)) && !!lst && lst.every(e => vtk.includes(e.t) && e.th === VTX[e.t][0] && typeof e.dir === 'string' && e.dir.length > 0 && Number.isFinite(e.d) && e.d >= 0 && Number.isFinite(e.v) && (typeof e.stop === 'boolean' || e.stop === 0 || e.stop === 1)), cr);
    const m0 = await Q('[window.__MW.err,window.__MW.sys.traffic.TF.err,window.__MW.tellBad]'), e0 = G.errs().length;
    const t1 = await G.mark(); for (let i = 0; i < 10; i++)await key(G, 't', 60); await sleep(800);
    const h2 = await G.says(t1), m1 = await Q('[window.__MW.err,window.__MW.sys.traffic.TF.err,window.__MW.tellBad]'), s2 = await st(G);
    T('2.3 กด T รัว 10 ครั้ง: ได้ยินผลล่าสุด (อย่างน้อย 1 ครั้ง ตัวกรองข้อความซ้ำของเกมกันพูดซ้ำได้) ทุกข้อความใช้ได้ ไม่มีข้อผิดพลาดใหม่ในแกนกลาง จราจร หรือคอนโซล ไม่ค้าง (ยังอยู่โหมดเล่น)', h2.some(t => /ถนนเลียบเมือง/.test(t)) && h2.every(cleanT) && J(m1) === J(m0) && G.errs().length === e0 && s2.mode === 'play', { h2, m0, m1, errs: G.errs().slice(e0), mode: s2.mode });
    await G.play(); await key(G, 'm', 400); const sm = await st(G); const t2 = await G.mark(); await key(G, 't', 500); const h3 = await G.says(t2); const sm2 = await st(G); await key(G, 'Escape', 300); await G.play();
    T('2.4 กด T ขณะเมนู M เปิดอยู่: ไม่มีอะไรเกิด เมนูเดิมยังเปิดอยู่ ไม่พูดข้อความของปุ่ม T', sm.mode === 'menu' && sm2.mode === 'menu' && sm2.t === sm.t && !h3.some(t => /ถนนเลียบเมือง|ข้ามได้|รอก่อน|ไม่มีถนนรถวิ่ง/.test(t)), { sm: [sm.mode, sm.t], sm2: [sm2.mode, sm2.t], h3 });
    const nw = await Q(`(()=>{const n=NEWS.find(x=>x&&x.gd==='r210'),o=NEWS.find(x=>x&&x.gd==='r209'),mx=Math.max(...NEWS.map(x=>x.id));const g=(window.__GDX||[]).find(x=>x&&typeof x[0]==='string'&&x[0].indexOf('จราจรในกรุงเทพมหานคร')>=0);return {id:n?n.id:0,mx,o:o?o.id:0,h:n?n.h:'',b:n&&Array.isArray(n.b)?n.b.length:0,bt:n&&Array.isArray(n.b)?n.b.concat([n.h]).filter(t=>typeof t!=='string'||/undefined|NaN|\\[object|บัตร|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม/.test(t)).length:-1,op:typeof (window.__GOPEN&&window.__GOPEN.r210),gt:g?g[0]:'',gl:g&&Array.isArray(g[1])?g[1].length:0,gb:g&&Array.isArray(g[1])?g[1].filter(t=>typeof t!=='string'||/undefined|NaN|\\[object|บัตร|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม/.test(t)).length:-1}})()`);
    T('2.5 ข่าว F5 ของรอบ 210 เป็นข่าวล่าสุดของทั้งเกม อยู่ถัดจากข่าวรอบ 209 ทันที มี 9 บรรทัด (รวมส่วนที่ 1 ก) คู่มือ U เล่ม กรุงเทพมหานคร โลกปัจจุบัน รอบ 210 เปิดได้ มี 15 บรรทัด ข้อความของข่าวและคู่มือไม่มีค่าเสียหรือคำต้องห้าม', nw.id > 0 && nw.id === nw.mx && nw.o === nw.id - 1 && nw.b === 9 && nw.bt === 0 && nw.op === 'function' && nw.gt === 'กรุงเทพมหานคร โลกปัจจุบัน รอบ 210' && nw.gl === 15 && nw.gb === 0, nw);
  }

  // ---------- 3. ก้าวลงทางม้าลายกลาง ยืน 15 วินาที แล้วเดินอัตโนมัติข้ามถนน ----------
  tl('3');
  {
    const r = await stepOr(G, 301, 305, 'yx'), tn = await tileN(G), tA = await G.mark();
    const S3 = []; const end = Date.now() + 15000; while (Date.now() < end) { S3.push(await Q(SAMP)); await sleep(200) }
    const WB = ['mW0', 'mW1'], SL = 303.5, f0 = S3[0], ex = new Set(), seen = new Set(), viol = [];
    f0.c.forEach(c => { if (!WB.includes(c[2]) || !c[9]) return; const d = c[9][0] - SL, v = c[4]; if (d < 0 || d < v * v / 4 + 1) ex.add(String(c[0])) });
    S3.forEach((s, i) => s.c.forEach(c => { if (!WB.includes(c[2]) || !c[9] || ex.has(String(c[0]))) return; seen.add(String(c[0])); const fx = c[9][0]; if (fx < SL - 0.3 && fx > 290) viol.push([i, c[0], c[2], +fx.toFixed(2), +c[4].toFixed(2), c[5], c[6]]) }));
    const cov = S3.flatMap((s, i) => covers(s).map(x => [i].concat(x))).slice(0, 8), fx3 = await logFix(tA);
    T('3.1 จากจุดรอข้ามกดลูกศรก้าวลงทางม้าลายกลางได้ (ถ้ารถกำลังวิ่งผ่านช่องนั้น รอแล้วก้าวใหม่) ยืนบนทางม้าลายในแถบของช่องทางซ้ายขาไปตะวันตก (mW0)', r.ok && tn === 'ทางม้าลาย' && f0.lp.includes('mW0'), { r, tn, lp: f0.lp });
    T('3.2 ยืนบนทางม้าลาย 15 วินาที: รถขาไปตะวันตกทุกคันที่หยุดทัน (ระยะถึงเส้นหยุดมากกว่าระยะเบรกที่ 2 เมตรต่อวินาทีกำลังสองบวก 1 เมตร) หยุดก่อนเส้นหยุด (หน้ารถไม่เลย x 303.5 = คอลัมน์สุดท้าย + 1.5) ไม่มีคันไหนผ่านทางม้าลายในฝั่งที่ยืน', viol.length === 0, { viol: viol.slice(0, 8), exempt: [...ex], tested: seen.size });
    T('3.3 ตลอด 15 วินาทีไม่มีรถทับช่องที่ผู้เล่นยืน และไม่มีตัวซ่อมทำงาน (ไม่ต้องพึ่งกฎ tf_ped)', cov.length === 0 && fx3.length === 0, { cov, fx3 });
    // T210-3 ก: ผู้เล่นยืนบนทางม้าลายฝั่งขาไปตะวันตก บังคับรถ 8 คันต่อแถวจอดเดินเบาที่เส้นหยุดฝั่งนี้ แล้วรถเก๋ง 9 ม./วินาทีวิ่งผ่านฝั่งขาไปตะวันออกห่างราว 10 ก้าว รถคันนั้นต้องได้ช่องเสียง (แย่งจากเสียงเดินเบาได้) และกฎ au_vpri ผ่าน
    const q35 = await Q("(()=>{const T9=window.__MW.sys.traffic,r=[];[['mW0',312],['mW1',312],['mW0',322],['mW1',322],['mW0',332],['mW1',332],['mW0',342],['mW1',342]].forEach(a=>{const c=T9.add('car',a[0],750-a[1],4);r.push(c?c.id:null)});return r})()");
    let idl = 0; for (let i = 0; i < 30 && idl < 5; i++) { await sleep(250); const s = await Q(SAMP); idl = Math.max(idl, s.veh.filter(v => v[2] === 'idle').length) }
    const p35 = await Q("(()=>{const T9=window.__MW.sys.traffic;for(const s of [406,400,412,396]){const c=T9.add('car','mE1',s,9);if(c)return c.id}return null})()");
    const S35 = []; let got35 = null; for (let i = 0; i < 40 && !got35; i++) { await sleep(200); const s = await Q(SAMP); S35.push(s); const v = s.veh.find(v => String(v[0]) === String(p35)); if (v) got35 = v }
    const vp35 = await Q("(()=>{const g=window.__MW.G.find(r=>r.id==='au_vpri');try{return g?!!g.ok():null}catch(e){return false}})()");
    T('3.5 แถวรถจอดเดินเบาฝั่งที่ผู้เล่นยืน (เสียงเดินเบาพร้อมกันสูงสุด ' + idl + ' เสียง) รถเก๋ง 9 ม./วินาทีวิ่งผ่านอีกฝั่งห่างราว 10 ก้าว ได้ช่องเสียงของตัวเอง (อยู่ใน veh) เสียงรถพร้อมกันไม่เกิน 6 กฎ au_vpri ผ่าน (ใบออกแบบข้อ 17 แถว V1)', p35 != null && !!got35 && S35.every(s => !!s.vv && s.vv.on <= 6 && s.veh.length <= 6) && vp35 === true, { q35, idl, p35, got35, vp35, vv: S35.length ? S35[S35.length - 1].vv : null });
    // T210-3 ข: ยังยืนบนทางม้าลายกลาง บังคับสร้างถนนใหม่ 4 ครั้ง (เวลากระโดดไปข้างหน้า 6 วินาทีในการเรียกเดียว ห่างเกิน 5 วินาที = สร้างถนนใหม่ ตอนคืนเวลาถอยหลังก็สร้างใหม่) หลังอุ่นทุกครั้งต้องไม่มีรถทับช่องผู้เล่น ไม่มีการซ่อม (จดเป็นช่วงฉีด)
    const t36 = await G.mark(), wr36 = [];
    for (let i = 0; i < 4; i++) { wr36.push(await Q(`(()=>{const T9=window.__MW.sys.traffic,RG=window.__MW.sys.city.RG,o=Date.now;const out={};try{const w0=T9.TF.warm,f=o()+6000;Date.now=()=>f;T9.tick(f);out.w=T9.TF.warm-w0;const L=RG.lanesAt(S.x,S.y)||[],zx=v=>v>5000?v-${X0}:v,zy=v=>v>5000?v-${Y0}:v,px=S.x-${X0},py=S.y-${Y0};out.cov=T9.V.filter(c=>{const A=RG.lane[c.ln];if(!A||!L.includes(c.ln))return false;const ax=zx(A.ax),ay=zy(A.ay),bx=zx(A.bx),by=zy(A.by),ux=Math.sign(bx-ax),uy=Math.sign(by-ay),len=T9.VT[c.t].len,k=ux?0:1,fr=k?ay+uy*c.s:ax+ux*c.s,d=k?uy:ux,a=Math.min(fr,fr-d*len),b=Math.max(fr,fr-d*len),p=k?py:px;return a<p+0.45&&b>p-0.45}).map(c=>[c.id,c.ln,c.s]);out.n=T9.n();try{T9.take()}catch(e){}}catch(e){out.err=String(e&&e.message||e)}finally{Date.now=o}return out})()`)); await sleep(700) }
    INJ.push([t36, (await G.mark()) + 1000]); const s36 = await Q(SAMP), fx36 = await logFix(t36);
    T('3.6 ยืนบนทางม้าลายกลางแล้วบังคับสร้างถนนใหม่ 4 ครั้ง (เวลากระโดด 6 วินาทีแล้วคืน): ทุกครั้งอุ่นถนนจริง มีรถ ไม่มีรถทับช่องผู้เล่นทันทีหลังอุ่น รอบลูปจริงหลังคืนเวลาก็ไม่ทับ ไม่มีการซ่อม (ใบออกแบบข้อ 17 แถว V2)', wr36.every(r => !r.err && !r.__err && r.w >= 1 && r.n > 0 && Array.isArray(r.cov) && r.cov.length === 0) && covers(s36).length === 0 && fx36.length === 0, { wr36, cov: covers(s36), fx36 });
    await stepOr(G, 301, 306, 'yx');
    const SW = []; let wg = null, tries = 0, hw = [];
    for (let a = 0; a < 6; a++) {
      tries = a + 1; wg = await pickM(G, 'ทางม้าลายกลาง'); if (wg.err) break;
      const tW = await G.mark(); await key(G, 'Enter', 200); const endW = Date.now() + 90000; await sleep(300);
      while (Date.now() < endW) { const s = await Q(SAMP); SW.push(s); if (!s.walk) break; await sleep(150) }
      const pq = await pos(G), h = await G.says(tW); hw = hw.concat(h); if (pq[0] === 299 && pq[1] === 288) break; if (!h.some(t => VBLK.test(t))) break; await sleep(1500);
    }
    const p5 = await pos(G), covW = SW.flatMap((s, i) => covers(s).map(x => [i].concat(x))).slice(0, 8);
    T('3.4 เลือกเมนู M ทางม้าลายกลาง เดินอัตโนมัติข้ามถนนเลียบเมืองถึงทางเท้าฝั่งเหนือหน้าประตูหมู่บ้าน (คอลัมน์ 299 แถว 288 ถูกรถขวางสั่งเดินใหม่ได้) ระหว่างข้ามไม่มีรถทับช่องที่ผู้เล่นยืน', !wg.err && p5[0] === 299 && p5[1] === 288 && !p5[5] && SW.some(s => s.lp.length > 0) && covW.length === 0, { wg, tries, p5, covW, n: SW.length, hw: hw.filter(t => VBLK.test(t)).slice(0, 3) });
    if (p5[0] !== 299 || p5[1] !== 288) await place(G, 299, 288);
  }

  // ---------- 4. ลงถนนนอกทางม้าลาย (เดินเองจากทางม้าลาย และวางตำแหน่งแบบเซฟเก่าแล้วบังคับรถเร็วเข้ามา) ----------
  tl('4');
  {
    const MB = 'JSON.stringify([S.mw.cash,S.mw.bag,S.mw.hun,S.mw.thi,S.mw.ene])';
    const m0 = await Q(MB).then(JSON.parse);
    const r = await stepOr(G, 299, 290, 'yx'), r2 = await stepOr(G, 296, 290, 'xy'), tn = await tileN(G), tA = await G.mark();
    const S4 = []; let end = Date.now() + 6000; while (Date.now() < end) { S4.push(await Q(SAMP)); await sleep(200) }
    const cov = S4.flatMap((s, i) => covers(s).map(x => [i].concat(x))).slice(0, 8), hA = await G.says(tA);
    T('4.1 เดินจากทางม้าลายออกด้านข้างลงผิวถนน (ช่องถนน ไม่ใช่ทางม้าลาย) ในแถบช่องทางซ้ายขาไปตะวันออกได้ ยืน 6 วินาที รถในช่องทางนั้นไม่ทับช่องที่ยืน ทุกข้อความที่ได้ยินใช้ได้', r.ok && r2.ok && tn === 'ถนน' && S4[0].lp.includes('mE0') && cov.length === 0 && hA.every(cleanT), { r, r2, tn, lp: S4[0].lp, cov, hA });
    const tf0 = await tf(G), tB = await G.mark();
    let pl = { px: null }; for (let tr = 0; tr < 15 && !pl.px; tr++) { if (tr) await sleep(1000); pl = await Q(`(()=>{const T9=window.__MW.sys.traffic;for(const px of [220,235,205,250,190,265]){const busy=T9.V.some(c=>(c.ln==='mE0'||c.ln==='mE1')&&(c.x-${X0})>px-45&&(c.x-${X0})<px+10);if(busy)continue;walk=false;posAllow();S.x=${X0}+px;S.y=${Y0}+293;posNote();let car=null,car2=null;for(const ds of [15,16,14,17,18]){car=T9.add('car','mE0',(px-ds)+150,14);if(car)break}for(const ds of [17,18,16,19,20]){car2=T9.add('moto','mE1',(px-ds)+150,13);if(car2)break}return {px,id:car?car.id:null,s:car?car.s:null,id2:car2?car2.id:null}}return {px:null}})()`) } // รอบ 220: ช่องขาไปตะวันออกช่วง x 145 ถึง 275 มีรถทุกตำแหน่งตอนตั้งค่าได้ (รถใหญ่ยาวขึ้น) รอช่องว่างได้ถึง 15 ครั้ง ครั้งละ 1 วินาที ข้อตรวจเหมือนเดิม
    const PX = pl.px || 220; if (!pl.px) await place(G, PX, 293);
    const S5 = []; end = Date.now() + 6000; while (Date.now() < end) { S5.push(await Q(SAMP)); await sleep(150) }
    const me = s => s.c.find(c => String(c[0]) === String(pl.id));
    const fr = S5.map(s => { const c = me(s); return c && c[9] ? [+c[9][0].toFixed(2), +c[4].toFixed(2), c[5], c[6]] : null });
    const fr2 = S5.map(s => { const c = s.c.find(c => String(c[0]) === String(pl.id2)); return c && c[9] ? [+c[9][0].toFixed(2), +c[4].toFixed(2), c[5], c[6]] : null });
    const hB = await G.says(tB), tf1 = await tf(G), lastF = fr.filter(Boolean).pop();
    const brake = (tf1.hornN + tf1.skidN + tf1.emergN) > (tf0.hornN + tf0.skidN + tf0.emergN);
    T('4.2 ผู้เล่นอยู่บนเส้นแบ่งช่องของขาไปตะวันออก (แถว 293 อยู่ในแถบทั้งสองช่องทาง) นอกทางม้าลาย (วางตำแหน่งแบบผู้เล่นที่โหลดเซฟเก่า) รถเก๋งในช่องซ้าย (14 ม./วินาที ห่าง 15 ก้าว) และจักรยานยนต์ในช่องขวา (13 ม./วินาที ห่าง 17 ก้าว) ที่บังคับให้วิ่งมาพร้อมกัน หยุดก่อนตัวผู้เล่นทุกตัวอย่าง (หน้ารถไม่เข้าช่องที่ยืน ช่อง c คือ c-0.5 ถึง c+0.5) แล้วจอดนิ่ง ไม่มีรถทับช่องที่ยืน', !!pl.px && pl.id != null && pl.id2 != null && fr.every(x => !x || x[0] <= PX - 0.45) && fr2.every(x => !x || x[0] <= PX - 0.45) && !!lastF && lastF[1] < 0.3 && S5.every(s => covers(s).length === 0), { pl, fr: fr.filter((x, i) => i % 4 === 0), fr2: fr2.filter((x, i) => i % 4 === 0), cov: S5.flatMap(covers).slice(0, 4) });
    const hBt = await Q(`window.__SAYS.filter(x=>x[0]>=${tB}).map(x=>[x[0],x[1]])`), dz43 = hBt.filter(x => /^อันตราย/.test(x[1])), close43 = []; for (let i = 1; i < dz43.length; i++) if (dz43[i][0] - dz43[i - 1][0] < 2900) close43.push([dz43[i - 1], dz43[i]]);
    T('4.3 รถต้องเบรกแรง: ได้ยินคำว่า อันตราย (ถ้ามีข้อความเบรกกะทันหันต้องบอกชนิดรถและระยะเป็นก้าว) ตัวนับแตร เบรกลื่น หรือหยุดฉุกเฉินเพิ่ม ทุกข้อความใช้ได้ ข้อความอันตรายจากรถสองช่องเป็นข้อความเดียวในรอบลูปเดียว ห่างกันไม่น้อยกว่า 3 วินาที (ใบออกแบบข้อ 17 แถว V10)', hB.some(t => /อันตราย/.test(t)) && hB.filter(t => /เบรกกะทันหัน/.test(t)).every(t => /(รถเก๋ง|แท็กซี่|จักรยานยนต์|วินมอเตอร์ไซค์|ไรเดอร์ส่งอาหาร|รถเมล์|รถบรรทุกหกล้อ|รถพ่วงสิบแปดล้อ|ตุ๊กตุ๊ก|รถสองแถว|มอเตอร์ไซค์ท่อดัง)เบรกกะทันหันห่าง \d+ ก้าว/.test(t)) && brake && hB.every(cleanT) && close43.length === 0, { hB, tf0, tf1, close43 });
    // ฉีด tf_stuck ตามใบออกแบบข้อ 15 ฉบับแก้ (กฎใช้เวลาจำลอง): รถคันแรกที่จอดรอผู้เล่นจริง ตั้ง stopT = LS().simT - 200000 why ว่าง และลบ jbT แล้วเรียกกฎ (ไม่เลื่อนนาฬิกา)
    const tI = await G.mark();
    const rs = await RUN('tf_stuck', `const c=T9.V.find(c=>String(c.id)===${J(String(pl.id))});if(!c||!(c.v<0.3))return 'none '+(c?c.v:'gone');c.stopT=T9.LS().simT-200000;c.why='';delete c.jbT;return [c.id,c.ln,c.v,c.stopT]`);
    INJ.push([tI, (await G.mark()) + 3000]);
    T('9.5 ฉีด: รถจอดนิ่งไม่มีเหตุนานเกิน 150 วินาที (ตามข้อ 15: รถที่จอดรอผู้เล่นจริง ตั้ง stopT = LS().simT - 200000 why ว่าง ลบ jbT) กฎ tf_stuck จับได้ ตัวซ่อมของกฎลบรถคันนั้น แล้วกฎผ่าน', runOk('tf_stuck', rs), { rs });
    const id3 = await Q(`(()=>{const T9=window.__MW.sys.traffic;for(const ds of [30,35,40,25]){const c=T9.add('car','mE1',(${PX}-ds)+150,8);if(c)return c.id}return null})()`);
    const me3 = s => s.c.find(c => String(c[0]) === String(id3));
    for (let i = 0; i < 24; i++) { await sleep(500); const c = me3(await Q(SAMP)); if (!c || c[4] < 0.3) break }
    const m1 = await Q(MB).then(JSON.parse), fx4 = (await logFix(tA)).filter(x => x[0] < tI);
    T('4.4 ไม่มีการบาดเจ็บ ไม่เสียเงิน ไม่เสียของ (เงินสดและของในกระเป๋าเท่าเดิม ค่าของร่างกายลดไม่เกินตามเวลาปกติ) ไม่มีตัวซ่อมทำงานระหว่างที่ผู้เล่นอยู่บนถนน', m1[0] === m0[0] && J(m1[1]) === J(m0[1]) && [2, 3, 4].every(i => m1[i] >= m0[i] - 3) && fx4.length === 0, { m0, m1, fx4 });
    // ออกจากถนน: ก้าวไปทางตะวันออก (ทางที่รถจะไป หนีหน้ารถที่จอด) 2 ก้าว แล้วขึ้นทางเท้าฝั่งเหนือ
    const PX2 = PX + 2, c0 = me3(await Q(SAMP)), r3 = await stepOr(G, PX2, 289, 'xy');
    let moved = null, gone = false; const end5 = Date.now() + 15000;
    while (Date.now() < end5 && moved === null && !gone) { await sleep(500); const c = me3(await Q(SAMP)); if (!c) gone = true; else if (c0 && c[3] - c0[3] >= 5) moved = +(c[3] - c0[3]).toFixed(1) }
    T('4.5 รถอีกคันที่บังคับเกิดหลังผู้เล่น 30 เมตรในช่องทางขวาจอดรอ ผู้เล่นเดินพ้นช่องทางขึ้นทางเท้าแล้ว รถคันนั้นออกตัวต่อ (เลื่อนไปอย่างน้อย 5 เมตรภายใน 15 วินาที)', r3.ok && !!c0 && c0[4] < 0.5 && moved !== null && !gone, { id3, r3, c0, moved, gone });
    const t6 = await G.mark(); await key(G, 't', 600); const h6 = await G.says(t6);
    const XC = [149.5, 299.5, 449.5].sort((a, b) => Math.abs(a - PX2) - Math.abs(b - PX2))[0], dirE = XC > PX2 ? 'ตะวันออก' : 'ตะวันตก';
    const mm = h6.map(t => t.match(/ทางม้าลายที่ใกล้ที่สุดอยู่ทางทิศ(\S+?) ห่างประมาณ (\d+) ก้าว/)).find(Boolean);
    T('4.6 กด T บนทางเท้าฝั่งเหนือที่ห่างทางม้าลาย: บอกถนนเลียบเมือง ฝั่งขาไปตะวันออก (ใกล้ตัว) พูดก่อน แนะนำให้ข้ามที่ทางม้าลาย บอกทิศของทางม้าลายที่ใกล้ที่สุดถูก และระยะใกล้เคียงจริง (ไม่เกิน 6 ก้าว)', h6.some(t => /ถนนเลียบเมือง/.test(t) && /ข้ามถนนเลียบเมืองที่ทางม้าลาย/.test(t) && sideFirst(t, 'ขาไปตะวันออก', 'ขาไปตะวันตก')) && !!mm && mm[1].indexOf(dirE) === 0 && Math.abs(+mm[2] - Math.abs(XC - PX2)) <= 6 && h6.every(cleanT), { PX2, XC, dirE, h6, mm });
    const wb = await walkTo(G, 'ทางม้าลายกลาง', 150000), pb = await pos(G); if (pb[0] !== 299 || pb[1] !== 288) { console.log('  หมายเหตุ: เดินกลับทางม้าลายกลางไม่ถึง ' + J([wb.err || wb.fin, pb])); await place(G, 299, 288) }
    // T210-3 จ (ข้อ 17 แถวสุดท้าย) ก: ยืนในทางเลี้ยวหน้าประตูหมู่บ้าน (ทางเท้าแถว 288 คอลัมน์ 297 อยู่ใน GATE.in.box และห่างจุดเข้า vN ไม่ถึง 8 เมตร) ก่อนรถกลับบ้านมาถึง รถต้องรอ ไม่เลี้ยวทับ ออกแล้วรถจึงเลี้ยว
    const hk47 = await Q("(()=>{const H=window.__MW.sys.traffic.HOMES||[];const h=H.filter(h=>h.soi===4).sort((a,b)=>Math.abs(a.x-300)-Math.abs(b.x-300))[0];return h?h.k:null})()");
    const addHome = () => Q(`(()=>{const T9=window.__MW.sys.traffic;for(const s of [414,404,424,394]){const c=T9.add('car','mE0',s,7,{home:${J(hk47)}});if(c)return c.id}return null})()`);
    const r47 = await stepOr(G, 297, 288, 'xy'), rcA = await addHome(), S47 = [];
    const end47 = Date.now() + 12000; while (Date.now() < end47) { S47.push(await Q(SAMP)); await sleep(250) }
    const cA = S47.map(s => { const c = s.c.find(c => String(c[0]) === String(rcA)); return c ? [c[2], c[9] ? +c[9][0].toFixed(2) : null, +c[4].toFixed(2), c[5], c[6], c[13]] : null });
    const lastA = cA.filter(Boolean).pop(), r47o = await stepOr(G, 288, 288, 'xy'); let turned = null;
    for (let i = 0; i < 80 && !turned; i++) { await sleep(250); const c = (await Q(SAMP)).c.find(c => String(c[0]) === String(rcA)); if (c && c[2] === 'vN') turned = [c[2], +c[3].toFixed(2)] }
    T('4.7 ยืนในทางเลี้ยวหน้าประตูหมู่บ้าน (ทางเท้าคอลัมน์ 297 แถว 288) ก่อนรถกลับบ้านมาถึง: 12 วินาทีรถไม่เลี้ยวเข้า vN ไม่ผ่านจุดเลี้ยว จอดรอ ผู้เล่นเดินออกพ้นทางเลี้ยวแล้วรถเลี้ยวเข้า vN ภายใน 20 วินาที (ใบออกแบบข้อ 17 แถวสุดท้าย)', r47.ok && hk47 != null && rcA != null && cA.filter(Boolean).length > 5 && cA.every(x => !x || (x[0] === 'mE0' && (x[1] === null || x[1] <= 296.5))) && !!lastA && lastA[2] < 0.5 && r47o.ok && !!turned, { r47, hk47, rcA, cA: cA.filter((x, i) => i % 6 === 0), lastA, r47o, turned });
    // ข (แก้หลังรอบ T210-3 ยังไม่ได้รันหลังแก้: รอบนั้นรถเข้า vN ด้วย 5.46 ม./วินาที ท้ายรถพ้นแถวทางม้าลายในราว 0.15 วินาที ผู้เล่นเดินไปไม่ทัน จึงตรวจตัวชนของส่วนท้ายในการเรียกเดียวกับที่เห็นรถเข้า vN แล้วจึงเดิน) ยืนบนเกาะกลางของทางม้าลายกลาง (แถว 298) รถกลับบ้านคันใหม่เลี้ยวเข้า vN
    const r48 = await stepOr(G, 297, 298, 'xy'), t48 = await G.mark(), rcB = await addHome();
    let inV = null; for (let i = 0; i < 150 && !inV; i++) { await sleep(80); inV = await Q(`(()=>{const T9=window.__MW.sys.traffic,c=T9.V.find(c=>String(c.id)===${J(String(rcB))});if(!c||c.ln!=='vN')return null;const len=T9.VT[c.t].len,fy=289.5-c.s,ry=fy+len,rows=[];for(let r=289;r<=296;r++)rows.push([r,!!T9.occ(${X0}+297,${Y0}+r),r-0.5<ry+0.4]);return {s:c.s,v:c.v,fy,ry,rows}})()`) }
    const tail = inV && inV.rows ? inV.rows.filter(x => x[0] >= 290 && x[2]) : [], bad48 = inV && inV.rows ? inV.rows.filter(x => x[2] && !x[1]) : ['ไม่เห็นรถเข้า vN'];
    const w48 = await stepOr(G, 297, 290, 'yx'), s48 = await Q(SAMP);
    const ok48 = await Q("(()=>{const g=window.__MW.G.find(r=>r.id==='tf_ped');try{return !!g.ok()}catch(e){return false}})()"), fx48 = await logFix(t48);
    T('4.8 รถกลับบ้านเลี้ยวจากถนนเลียบเมืองเข้าถนนรื่นรมย์ (vN): ตอนหน้ารถเพิ่งพ้นจุดเข้า ช่องคอลัมน์ 297 ที่ส่วนท้ายรถยังคร่อมใต้จุดเข้า (เส้นต่อของ vN) ตัวชนเห็นทุกช่อง (occ จริง) ผู้เล่นเดินจากเกาะกลางขึ้นเหนือได้หลังรถพ้น ไม่มีรถทับตัว tf_ped ไม่ฟ้อง ไม่มีการซ่อม (ใบออกแบบข้อ 17 แถว V7)', r48.ok && rcB != null && !!inV && tail.length >= 1 && bad48.length === 0 && w48.ok && covers(s48).length === 0 && ok48 === true && fx48.length === 0, { r48, rcB, inV, tail, bad48, w48, ok48, fx48 });
    await stepOr(G, 299, 288, 'xy');
  }

  // ---------- 5. ยืนบนทางรถออกหน้าประตูหมู่บ้าน 20 วินาที เดินชนรถที่จอดรอ แล้วก้าวออก ----------
  tl('5');
  {
    const r = await stepOr(G, 301, 288, 'xy'), tn = await tileN(G);
    const g5 = await Q(`(()=>{const T9=window.__MW.sys.traffic;for(const s of [240,236,244,230,248]){const c=T9.add('car','vS',s,5);if(c)return {id:c.id,s:c.s,ln:c.ln}}return null})()`);
    const me = s => g5 ? s.c.find(c => String(c[0]) === String(g5.id)) : null;
    const S6 = []; const end = Date.now() + 20000; while (Date.now() < end) { S6.push(await Q(SAMP)); await sleep(250) }
    const fy = S6.map(s => { const c = me(s); return c && c[9] ? [c[2], +c[9][1].toFixed(2), +c[4].toFixed(2), c[5], c[6]] : null });
    T('5.1 ยืนบนทางเท้าตรงทางรถออกหน้าประตูหมู่บ้าน (คอลัมน์ 301 แถว 288) แล้วบังคับเกิดรถเก๋งออกจากหมู่บ้านบนช่องทาง vS ได้', r.ok && tn === 'ทางเท้า' && !!g5 && g5.ln === 'vS', { r, tn, g5 });
    const lead = S6.map(s => { const a = s.c.filter(c => c[2] === 'vS' && c[9]).sort((p, q) => q[9][1] - p[9][1])[0]; return a ? [a[0], a[1], +a[9][1].toFixed(2), +a[4].toFixed(2), a[5], a[6]] : null });
    const crossed = lead.filter(x => x && x[2] > 285.3), lastL = lead.filter(Boolean).pop(), lastY = fy.filter(Boolean).pop();
    T('5.2 ตลอด 20 วินาทีที่ผู้เล่นยืนบนทางรถออก ไม่มีรถคันไหนในช่องทาง vS เลยเส้นหยุด y 285.0 (ไม่ข้ามทางเท้า) รถคันหน้าสุดมาถึงหน้าทางเท้าแล้วหยุดรอ รถที่บังคับเกิดจอดรอในช่องทางเดิม (ต่อคิวได้) ไม่มีรถทับช่องที่ยืน', !!g5 && crossed.length === 0 && fy.every(x => !x || x[0] === 'vS') && !!lastL && lastL[2] >= 278 && lastL[3] < 0.5 && !!lastY && lastY[2] < 0.5 && S6.every(s => covers(s).length === 0), { lead: lead.filter((x, i) => i % 5 === 0), fy: fy.filter((x, i) => i % 5 === 0), crossed: crossed.slice(0, 3), lastL, lastY });
    const r3 = await stepOr(G, 301, 286, 'yx'), kN = keyMap(await pos(G))[[0, -1]]; let blk = null; const hb = [];
    for (let i = 0; i < 3 && !blk; i++) { const p0 = await pos(G), t0 = await G.mark(); await key(G, kN, 450); const p1 = await pos(G), h = await G.says(t0); hb.push(h); if (p1[1] === p0[1]) blk = { row: p0[1] - 1, oc: await occ(G, 301, p0[1] - 1), me: await occ(G, 301, p0[1]), h } }
    const sL = await Q(SAMP), ld = sL.c.filter(c => c[2] === 'vS' && c[9]).sort((p, q) => q[9][1] - p[9][1])[0], pm = ld ? ld[13] : null;
    const mW = blk ? blk.h.map(t => t.match(/^(รถเก๋ง|แท็กซี่|จักรยานยนต์|วินมอเตอร์ไซค์|ไรเดอร์ส่งอาหาร|รถเมล์|รถบรรทุกหกล้อ|รถพ่วงสิบแปดล้อ|ตุ๊กตุ๊ก|รถสองแถว|มอเตอร์ไซค์ท่อดัง)จอดรอให้เจ้าหลบ ก้าวไปทาง(ทิศ\S+?)หรือ(ทิศ\S+?) ให้พ้นช่องทางรถ$/)).find(Boolean) : null;
    const okMsg = pm === 1 ? !!mW && [mW[2], mW[3]].sort().join() === ['ทิศตะวันตก', 'ทิศตะวันออก'].sort().join() : !!blk && blk.h.some(t => /^ชน(รถเก๋ง|แท็กซี่|จักรยานยนต์|วินมอเตอร์ไซค์|ไรเดอร์ส่งอาหาร|รถเมล์|รถบรรทุกหกล้อ|รถพ่วงสิบแปดล้อ|ตุ๊กตุ๊ก|รถสองแถว|มอเตอร์ไซค์ท่อดัง)ที่จอดอยู่ตรงหน้า เดินอ้อมหรือรอให้รถไปก่อน$/.test(t));
    T('5.3 เดินขึ้นเหนือเข้าหารถที่จอดรอ ก้าวเข้าช่องที่ตัวรถอยู่ไม่ได้ (occ ของช่องนั้นจริง ของช่องที่ยืนเท็จ) รถจอดเพราะผู้เล่นเอง (pm 1) ได้ยิน <ชนิด>จอดรอให้เจ้าหลบ ก้าวไปทางทิศตะวันออกหรือทิศตะวันตก ให้พ้นช่องทางรถ ถ้ารถจอดด้วยเหตุอื่นได้ยิน ชน<ชนิด>ที่จอดอยู่ตรงหน้า เดินอ้อมหรือรอให้รถไปก่อน (ใบออกแบบข้อ 17 แถว V8)', r3.ok && !!blk && blk.row >= 280 && blk.oc === true && blk.me === false && okMsg, { r3, kN, blk, hb, pm, lead: ld ? [ld[0], ld[1], ld[5], ld[6], ld[13]] : null });
    // T210-3 ค: ผู้เล่นยืนบนพื้นที่ขัดแย้งหน้าประตูหมู่บ้าน รถคันหน้าสุดรอนานเกิน 150 วินาทีตามเวลาจำลอง (ตั้ง stopT ย้อน 200 วินาที) เป็นการรอที่มีเหตุ ตัวตรวจต้องไม่ฟ้องและไม่ลบรถ (คืน stopT เดิมท้ายการเรียก)
    const r55 = await Q(`(()=>{const M=window.__MW,T9=M.sys.traffic;const c=T9.V.filter(c=>c.ln==='vS').sort((a,b)=>b.s-a.s)[0];if(!c)return {none:1};const keep=c.stopT,id=c.id;const out={id,why:c.why,pm:c.pm,v:c.v};try{c.stopT=T9.LS().simT-200000;M.G.forEach(r=>{r.bad=0});M.chk();M.G.forEach(r=>{if(r.bad)r.bad=1});const g=M.G.find(r=>r.id==='tf_stuck');out.ok=(()=>{try{return !!g.ok()}catch(e){return false}})();out.a=M.chk().filter(x=>String(x).indexOf(g.w)>=0);out.alive=T9.V.some(x=>x.id===id)}catch(e){out.err=String(e&&e.message||e)}finally{const k=T9.V.find(x=>x.id===id);if(k)k.stopT=keep;M.G.forEach(r=>{r.bad=0})}return out})()`);
    T('5.5 ผู้เล่นยืนบนทางรถออก รถคันหน้าสุดรอผู้เล่น (เหตุ ped) นานเกิน 150 วินาทีตามเวลาจำลอง (ตั้ง stopT ย้อน 200 วินาที) ตัวตรวจ tf_stuck ไม่ฟ้อง รถยังอยู่ (รอเพราะคน ไม่ใช่ค้าง ใบออกแบบข้อ 17 แถว V3)', !r55.none && !r55.err && !r55.__err && r55.why === 'ped' && r55.ok === true && Array.isArray(r55.a) && r55.a.length === 0 && r55.alive === true, r55);
    const r2 = await stepOr(G, 304, 288, 'xy'); let out = null; const end2 = Date.now() + 45000;
    while (Date.now() < end2 && !out) { await sleep(500); const s = await Q(SAMP), c = me(s); if (!c) out = 'หายไป'; else if (c[2] !== 'vS') out = c[2]; else if (c[9] && c[9][1] > 285.6) out = 'ข้ามทางเท้า ' + c[9][1].toFixed(1) }
    T('5.4 ผู้เล่นก้าวพ้นพื้นที่ทางรถออกแล้ว รถค่อยๆ ข้ามทางเท้าออกไปได้ภายใน 45 วินาที', r2.ok && !!out && out !== 'หายไป', { r2, out });
    // T210-3 ง: บังคับรถออกจากบ้านที่ใกล้ผู้เล่นที่สุดด้วย out(k) (ขอถอดรหัสไฟล์ของเหตุการณ์ start ก่อนตามกติกา B208-02) ต้องมีเหตุการณ์เสียงถูกเล่น (VV.ev) หรือนับว่าไกลเกินได้ยิน (VV.evFar) และ VV.evMiss ไม่เพิ่ม
    const k56 = await Q(`(()=>{const H=window.__MW.sys.traffic.HOMES||[],px=S.x-${X0},py=S.y-${Y0};const h=H.slice().sort((a,b)=>Math.hypot(a.x-px,a.y-py)-Math.hypot(b.x-px,b.y-py))[0];try{const E=window.__MW.sys.audio.EVF,U=window.__AUDIO;const L=[].concat(E&&E.start||[]).flatMap(x=>{try{const r=U.rs(Array.isArray(x)?x[0]:x);return Array.isArray(r)?r:[]}catch(e){return []}});if(L.length)U.knWant(L,1)}catch(e){}return h?{k:h.k,d:Math.round(Math.hypot(h.x-px,h.y-py))}:null})()`); await sleep(1200);
    const e56a = (await Q(SAMP)).vv, o56 = await Q(`(()=>{const c=window.__MW.sys.traffic.out(${J(k56 && k56.k)});return c?(c.id||1):null})()`); await sleep(1500); const e56b = (await Q(SAMP)).vv;
    T('5.6 บังคับรถออกจากบ้านที่ใกล้ผู้เล่นที่สุดด้วย out(k): เหตุการณ์เสียงของรถถูกเล่น (VV.ev เพิ่ม) หรือนับว่าไกลเกินระยะ (VV.evFar เพิ่ม) และ VV.evMiss ไม่เพิ่ม (ใบออกแบบข้อ 17 แถว V6)', !!k56 && o56 != null && !!e56a && !!e56b && (e56b.ev + e56b.evFar) > (e56a.ev + e56a.evFar) && e56b.evMiss === e56a.evMiss, { k56, o56, e56a, e56b });
  }

  // ---------- 6. จำนวนรถตามเวลา (dry ในหน่วยความจำแยก ไม่เลื่อนนาฬิกาจริง) ----------
  tl('6');
  {
    const dr = await Q(`(()=>{const T9=window.__MW.sys.traffic;const snap=()=>T9.V.map(c=>c.id+':'+c.s+':'+c.ln).join('|');const a=snap(),n0=T9.n();const r={};r.m7=T9.dry(${MON0730},120);r.m7b=T9.dry(${MON0730},120);r.m3=T9.dry(${MON0300},120);r.s7=T9.dry(${SAT0730},120);r.e17=[0,1,2].map(()=>T9.dry(${MON1730},90));r.same=snap()===a&&T9.n()===n0;return r})()`);
    const K = ['n', 'nMap', 'stopped', 'maxWait', 'overlap', 'bad', 'ms'], all = dr && dr.m7 ? [dr.m7, dr.m7b, dr.m3, dr.s7].concat(dr.e17 || []) : [];
    const fin = all.length === 7 && all.every(o => o && K.every(k => Number.isFinite(o[k])));
    const det = fin && ['n', 'nMap', 'stopped', 'maxWait', 'overlap', 'bad'].every(k => dr.m7[k] === dr.m7b[k]);
    T('6.1 dry(เวลา, วินาที) คืนค่าครบ 7 ช่องเป็นตัวเลข เรียกซ้ำด้วยเวลาเดิมได้ผลเดิม (ทุกเครื่องเหมือนกัน) และไม่แตะรถจริง', fin && det && dr.same === true, dr);
    T('6.2 จำนวนรถตามตาราง 3.4: เร่งด่วนเช้าวันจันทร์ 07:30 (ความหนาแน่น 1.0) ไม่น้อยกว่า 20 คันและมากกว่ากลางดึก 03:00 (0.15) อย่างน้อย 2.5 เท่า เสาร์ 07:30 (ไม่มีเร่งด่วน) น้อยกว่าวันจันทร์เวลาเดียวกัน เร่งด่วนเย็นไม่น้อยกว่า 20 คัน', fin && dr.m7.n >= 20 && dr.m7.n >= 2.5 * Math.max(1, dr.m3.n) && dr.s7.n < dr.m7.n && dr.e17[0].n >= 20, { m7: fin && dr.m7.n, m3: fin && dr.m3.n, s7: fin && dr.s7.n, e17: fin && dr.e17.map(o => o.n) });
    const ems = fin ? dr.e17.map(o => o.ms).sort((a, b) => a - b)[1] : null;
    T('6.3 ทุกการอุ่นถนนไม่มีรถซ้อน ไม่มีค่าเสีย ไม่มีรถค้างรอที่ปากซอยเกิน 60 วินาที และอุ่นถนนเร่งด่วนเย็น 90 วินาทีใช้เวลาไม่เกิน 150 มิลลิวินาที (ค่ากลางของ 3 ครั้ง)', fin && all.every(o => o.overlap === 0 && o.bad === 0 && o.maxWait <= 60) && ems <= 150, { ov: all.map(o => o && [o.overlap, o.bad, o.maxWait]), ems, ms: all.map(o => o && o.ms) });
  }

  // ---------- 11. เวลาของ traffic.tick ตอนรถมากที่สุด และการกลับมาหลังหน้าเกมซ่อน ----------
  tl('11');
  {
    // เวลาเร่งด่วนเย็น 17:30 ของวันทำงานล่าสุดที่ผ่านมาแล้ว (อยู่ในอดีตเสมอ ข้อความหรือบันทึกที่อาจเกิดระหว่างข้ามเวลาจึงไม่ปนกับช่วงที่ชุดทดสอบฟัง)
    const EVE = (() => { for (let d = 1; d < 10; d++) { const t = new Date(Date.now() + 7 * 3600e3 - d * 86400e3), w = t.getUTCDay(); if (w >= 1 && w <= 5) return Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate(), 10, 30) } return MON1730 })();
    const tm = await Q(`(()=>{const T9=window.__MW.sys.traffic,o=Date.now;const out={};try{let off=0;try{off=HOOK.vc().MP.off||0}catch(e){}let f=${EVE}-off;Date.now=()=>f;const w0=performance.now();T9.tick(f);out.warm=performance.now()-w0;for(let i=0;i<8;i++){f+=250;T9.tick(f)}const L=[];for(let i=0;i<200;i++){f+=250;const t=performance.now();T9.tick(f);L.push(performance.now()-t)}out.n=T9.n();out.nMap=T9.nMap();L.sort((a,b)=>a-b);out.avg=L.reduce((a,b)=>a+b,0)/L.length;out.p95=L[189];out.max=L[199];out.over4=L.filter(x=>x>4).length;out.TF={ms:T9.TF.ms,msMax:T9.TF.msMax,avg:T9.TF.avg,warmMax:T9.TF.warmMax,err:T9.TF.err};try{const e=T9.take();out.ev=Array.isArray(e)?e.length:0}catch(e){}}catch(e){out.err=String(e&&e.message||e)}finally{Date.now=o}return out})()`);
    console.log('  เวลา traffic.tick เร่งด่วนเย็น: ' + J(tm));
    T('11.1 วัดเวลา traffic.tick ตอนเร่งด่วนเย็น (17:30 วันทำงาน ข้ามเวลาในการเรียกเดียวแล้วคืน) รถไม่น้อยกว่า 60 คัน 200 รอบ: เฉลี่ยไม่เกิน 1.5 มิลลิวินาที p95 ไม่เกิน 4 (ข้อ 11) ค่าเฉลี่ยเคลื่อนที่ TF.avg ไม่เกิน 4 และ TF.warmMax ไม่เกิน 150 (กฎ tf_ms)', !tm.err && !tm.__err && tm.n >= 60 && tm.avg <= 1.5 && tm.p95 <= 4 && !!tm.TF && tm.TF.avg <= 4 && tm.TF.warmMax <= 150, tm);
    const a0 = await tf(G); await sleep(3500); const a1 = await tf(G), s = await Q(SAMP);
    const ok = await Q("(()=>{const g=window.__MW.G.find(r=>r.id==='tf_run');try{return !!g.ok()}catch(e){return false}})()");
    T('11.2 หลังวัดแล้วคืนนาฬิกา ตัวจำลองเดินต่อตามเวลาจริง (ตัวนับก้าวเพิ่ม มีรถ ทุกคันปกติ ไม่ซ้อน) กฎ tf_run ผ่าน', a1.steps > a0.steps && s.n > 0 && s.c.map(carBad).filter(Boolean).length === 0 && ovl(s.c).length === 0 && ok === true, { a0, a1, n: s.n, cb: s.c.map(carBad).filter(Boolean).slice(0, 3), ok });
    const h0 = await tf(G);
    // รอบสอง: เกมนี้บังคับ document.hidden เป็น false ตลอด (ระบบเกมไม่หลับรอบ 49 ตัวตรวจ BG เกมไม่หลับ ฟ้องถ้าไม่ใช่) รอบแรกทับค่านี้เพื่อจำลองหน้าเกมซ่อน ตัวตรวจของรอบ 49 จึงฟ้องในคอนโซล
    // จึงจำลอง หน้าเกมซ่อน 1 ชั่วโมงแล้วกลับมา ด้วยเวลาที่กระโดดไปข้างหน้า 1 ชั่วโมงในการเรียกเดียวแทน (ใบออกแบบข้อ 10: เริ่มใหม่จากเวลาเซิร์ฟเวอร์ อุ่นถนน ไม่วนไล่)
    const jp = await Q(`(()=>{const T9=window.__MW.sys.traffic,o=Date.now;const out={};try{const f=o()+3600000;Date.now=()=>f;const t=performance.now();T9.tick(f);out.ms=performance.now()-t;out.n=T9.n();out.bad=T9.V.filter(c=>![c.s,c.v,c.x,c.y].every(Number.isFinite)).length;try{T9.take()}catch(e){}}catch(e){out.err=String(e&&e.message||e)}finally{Date.now=o}return out})()`);
    await sleep(1500); const sv = await Q(SAMP), h1 = await tf(G);
    T('11.3 เวลากระโดดไปข้างหน้า 1 ชั่วโมง (แทนหน้าเกมซ่อน 1 ชั่วโมงแล้วกลับมา): รอบลูปแรกเริ่มใหม่จากเวลาเซิร์ฟเวอร์ อุ่นถนนใช้เวลาไม่เกิน 150 มิลลิวินาที ไม่วนไล่ มีรถทุกคันปกติ หลังคืนเวลาตัวจำลองเดินต่อ ตัวนับอุ่นถนนเพิ่ม ไม่มีข้อผิดพลาด', !jp.err && !jp.__err && jp.ms <= 150 && jp.n > 0 && jp.bad === 0 && h1.warm > h0.warm && h1.steps > h0.steps && sv.n > 0 && sv.c.map(carBad).filter(Boolean).length === 0 && h1.err === h0.err, { jp, h0, h1, n: sv.n });
  }

  // ---------- 9. ฉีดความผิดพลาดทุกกฎที่มีตัวซ่อม (ยืนทางเท้าฝั่งเหนือ คอลัมน์ 304) ----------
  tl('9');
  let B0 = null;
  {
    const ERRS = "JSON.stringify([window.__MW.err,window.__MW.sys.traffic.TF.err,window.__MW.sys.audio.VV.err,window.__MW.tellBad])";
    B0 = await Q(ERRS).then(JSON.parse);
    const fxb = (await logFix(TS0)).filter(x => !inWin(x[0]) && !/เสียงชีวิตของบ้าน/.test(x[1]));
    T('9.0 ก่อนฉีดความผิดพลาด: ตั้งแต่เข้าโลกปัจจุบัน นอกช่วงฉีด ตัวซ่อมไม่ต้องซ่อมอะไร (ยกเว้นรายการเสียงชีวิตของบ้านตอนเริ่มเกม ของเดิม) ไม่มีข้อผิดพลาดในแกนกลาง จราจร เสียงรถ และข้อความ', fxb.length === 0 && B0.every(v => v === 0), { fxb, B0, INJ });
    const t9 = await G.mark();
    const inMap = `(c.x-${X0})>0&&(c.x-${X0})<600`;
    const cs = [
      ['9.1', 'tf_nan', 'ความเร็วของรถคันหนึ่งเป็น NaN', `const c=T9.V.find(c=>${inMap});if(!c)return 'none';c.v=NaN;return c.id`, 'out.left=T9.V.every(c=>Number.isFinite(c.v))'],
      ['9.2', 'tf_lane', 'รถคันหนึ่งอยู่บนช่องทางที่ไม่มีจริง', `const c=T9.V.find(c=>${inMap});if(!c)return 'none';c.ln='x_bad';return c.id`, 'out.left=T9.V.every(c=>!!C.RG.lane[c.ln])'],
      ['9.3', 'tf_gap', 'รถสองคันซ้อนกันในช่องทางเดียว', `const by={};T9.V.forEach(c=>{(by[c.ln]=by[c.ln]||[]).push(c)});let k=Object.keys(by).find(k=>by[k].length>=2);if(!k){const a=T9.add('car','mW0',20,0),b=T9.add('car','mW0',45,0);if(!a||!b)return 'none';k='mW0';by.mW0=[a,b]}const L=by[k].slice().sort((p,q)=>q.s-p.s);L[1].s=L[0].s-1;return [k,L[0].id,L[1].id]`, `out.left=(()=>{const by={};T9.V.forEach(c=>{(by[c.ln]=by[c.ln]||[]).push(c)});return Object.keys(by).every(k=>{const L=by[k].slice().sort((p,q)=>q.s-p.s);for(let i=1;i<L.length;i++){if((L[i-1].s-T9.VT[L[i-1].t].len)-L[i].s< -0.5)return false}return true})})()`],
      ['9.4', 'tf_ped', 'รถทับช่องที่ผู้เล่นยืนบนทางม้าลาย (ผู้เล่นยืนบนทางม้าลายก่อน 0.9 วินาทีให้ระบบเห็นตำแหน่ง)', `walk=false;posAllow();S.x=${X0}+299;S.y=${Y0}+291;posNote();let c=T9.V.find(c=>c.ln==='mE0'&&(c.x-${X0})< -60)||T9.add('car','mE0',10,0);if(!c)return 'none';const len=T9.VT[c.t].len;c.s=299+150+0.5+len/2;c.x=${X0}+299.5;c.y=${Y0}+291;c.v=0;return [c.id,c.s,c.x,c.y,c.ln,len]`, `out.left=!T9.V.some(c=>c.ln==='mE0'&&(c.s-150)>298.55&&(c.s-150-T9.VT[c.t].len)<299.45);walk=false;posAllow();S.x=${X0}+304;S.y=${Y0}+288;posNote()`, `(()=>{walk=false;posAllow();S.x=${X0}+299;S.y=${Y0}+291;posNote();return 1})()`],
      ['9.6', 'tf_cap', 'รถเกิน 220 คัน (เพิ่มรถปลอมโคลนจากรถจริง)', `const V=T9.V,src=V.find(c=>${inMap})||V[0];if(!src)return 'none';const ids=Object.keys(C.RG.lane);let i=0;while(V.length<=222){V.push(Object.assign({},src,{id:'xcap'+i,ln:ids[i%ids.length],s:3+(i%30)*4}));i++}return V.length`, `out.after=T9.V.length;for(let j=T9.V.length-1;j>=0;j--){if(/^xcap/.test(String(T9.V[j].id)))T9.V.splice(j,1)}out.left=out.after<=220`],
    ];
    for (const [n, id, nm, inj, post, pre] of cs) { if (pre) { await Q(pre); await sleep(900) } const r = await RUN(id, inj, { post }); T(n + ' ฉีด: ' + nm + ' กฎ ' + id + ' จับได้ ตัวซ่อมซ่อมได้ แล้วกฎผ่าน', runOk(id, r) && r.left === true, r); await sleep(300) }
    const rr = await RUN('tf_run', 'return T9.TF.steps', { clk: 4500 });
    T('9.7 ฉีด: ตัวจำลองหยุดเดิน (ข้ามเวลา 4.5 วินาทีในการเรียกเดียว ก้าวล่าสุดเก่ากว่า 3 วินาที) กฎ tf_run จับได้ ตัวซ่อมเริ่มตัวจำลองใหม่ แล้วกฎผ่าน', runOk('tf_run', rr), rr);
    // รอบสอง: ก่อนฉีดต้องแน่ใจว่าลูปจราจรดังอยู่จริง (ชั้นเสียง mwrd ของตัวเล่นเสียงหลัก BED.L) บังคับรถ 4 คันผ่านหน้าให้มีรถใกล้ตัว แล้วรอไม่เกิน 12 วินาที
    const BEDQ = "(()=>{try{const L=window.__AUDIO.BED&&window.__AUDIO.BED.L;return !!(L&&L.mwrd)}catch(e){return null}})()";
    const nz = await Q(`(()=>{const T9=window.__MW.sys.traffic,r=[];[['mE0',${304 - 40 + 150}],['mE1',${304 - 55 + 150}],['mW1',${750 - (304 + 40)}],['mW0',${750 - (304 + 55)}]].forEach(a=>{const c=T9.add('car',a[0],a[1],8);r.push(c?c.id:null)});return r})()`);
    let bed0 = await Q(BEDQ); for (let i = 0; i < 24 && bed0 !== true; i++) { await sleep(500); bed0 = await Q(BEDQ) }
    const rh = await RUN('au_hum', 'out.bed0=(()=>{try{return !!window.__AUDIO.BED.L.mwrd}catch(e){return null}})();ambOn=false;return 1', { post: 'out.bed1=(()=>{try{return !!window.__AUDIO.BED.L.mwrd}catch(e){return null}})()' });
    T('9.9 ฉีด: ลูปเสียงจราจรดังอยู่ (ชั้นเสียง mwrd ทำงาน) ขณะปิดเสียงบรรยากาศ (ambOn=false ในการเรียกเดียว แล้วคืน) กฎ au_hum จับได้ ตัวซ่อมปิดลูป แล้วกฎผ่าน', bed0 === true && runOk('au_hum', rh), { bed0, nz, rh });
    let sv = await Q(SAMP), forced = null;
    for (let i = 0; i < 60 && !(sv.vv && sv.vv.on >= 1); i++) { if (i === 8 && sv.near === 0) forced = await Q(`(()=>{const c=window.__MW.sys.traffic.add('car','mE0',${244 + 150},11);return c?c.id:null})()`); await sleep(500); sv = await Q(SAMP) }
    const rv = await RUN('au_veh', 'ambOn=false;return AU.VV.on', { post: 'out.on=AU.VV.on;out.nv=AU.veh().length' });
    T('9.8 ฉีด: เสียงรถดังอยู่ขณะปิดเสียงบรรยากาศ (ambOn=false ในการเรียกเดียว แล้วคืน) กฎ au_veh จับได้ ตัวซ่อมหยุดเสียงรถทั้งหมด แล้วกฎผ่าน', !!sv.vv && sv.vv.on >= 1 && runOk('au_veh', rv) && rv.on === 0 && rv.nv === 0, { before: sv.vv, forced, rv, live: sv.live, dec: sv.dec, near: sv.near });
    const t9e = await G.mark(); INJ.push([t9, t9e + 5000]); await sleep(5000);
    const sA = await Q(SAMP), cA = await G.chk(), b1 = await Q(ERRS).then(JSON.parse);
    T('9.11 หลังฉีดและซ่อมครบแล้ว 5 วินาที: รถทุกคันปกติ ไม่ซ้อน ไม่เกิน 220 คัน ไม่มีรถปลอมที่ฉีดค้าง เสียงบรรยากาศเปิดอยู่ ตัวตรวจเบื้องหลังว่าง ไม่มีข้อผิดพลาดเพิ่มจากการฉีดและซ่อม', sA.c.map(carBad).filter(Boolean).length === 0 && ovl(sA.c).length === 0 && sA.n <= 220 && !sA.c.some(c => /^(xcap|x_out)/.test(String(c[0]))) && sA.amb === true && cA.length === 0 && J(b1) === J(B0), { cb: sA.c.map(carBad).filter(Boolean).slice(0, 3), ov: ovl(sA.c).slice(0, 3), n: sA.n, amb: sA.amb, cA, B0, b1 });
  }

  // ---------- 7. ออกจากโลกปัจจุบันทางประตูมิติ (และ 8.2 ป้ายคืน 9.10 ฉีดรถค้างนอกโลก) ----------
  tl('7');
  {
    const w = await walkTo(G, 'ประตูมิติกลับหมู่บ้านลำธารใส', 150000); await key(G, 'Enter', 450); await key(G, 'Enter', 900); await sleep(1500);
    const z = await st(G), s = await Q(SAMP);
    const rk = await Q("(()=>{const M=window.__MW;return ['au_hum','au_veh','tf_out'].map(id=>{const g=M.G.find(r=>r.id===id);try{return !!(g&&g.ok())}catch(e){return false}})})()");
    T('7.1 เดินด้วยเมนู M ไปประตูมิติ กด Enter สองครั้ง กลับหมู่บ้านลำธารใสได้', !w.err && w.fin === true && z.z === 'v', { w: w.err || w.fin, z: z.z, sy: (w.sy || []).slice(-2) });
    T('7.2 ออกจากโลกปัจจุบันแล้ว: รถเป็น 0 คัน เสียงรถเป็น 0 ไม่มีรายการเสียงรถ กฎลูปเสียงจราจร (au_hum) เสียงรถ (au_veh) และรถค้างนอกโลก (tf_out) ผ่าน', s.n === 0 && s.nm === 0 && s.c.length === 0 && !!s.vv && s.vv.on === 0 && s.veh.length === 0 && rk.every(Boolean), { n: s.n, nm: s.nm, vv: s.vv, veh: s.veh, rk });
    const t0 = await G.mark(); await key(G, 't', 600); const h = await G.says(t0); await G.play();
    T('7.3 กด T ในโลกผู้ฝึกตน ไม่เรียกตัวฟังรถ (ไม่มีข้อความเรื่องถนนหรือรถ)', !h.some(t => /ถนนเลียบเมือง|ไม่มีถนนรถวิ่ง|ข้ามได้|รอก่อน|ฟังรถ/.test(t)), h);
    const lab2 = await labs(G);
    T('8.2 ออกจากโลกปัจจุบันแล้ว ป้ายปุ่ม T ในเมนูโทรศัพท์กลับเป็นป้ายเดิมของโลกผู้ฝึกตน ปุ่ม KeyT บนแผงสัมผัสถูกซ่อน', lab2.main === LAB0.main && lab2.main !== 'ฟังรถและทางข้าม (T)' && (lab2.pad === null || lab2.hid === true), [LAB0, lab2]);
    const t9b = await G.mark();
    const ro = await RUN('tf_out', `const c=T9.add('car','mE0',200,10);if(c)return 'add';T9.V.push({id:'x_out',t:'car',ln:'mE0',s:200,v:10,st:'cruise',x:${X0}+47.5,y:${Y0}+291,why:''});return 'push'`, { post: 'out.n=T9.n();out.vl=T9.V.length' });
    INJ.push([t9b, (await G.mark()) + 3000]);
    T('9.10 ฉีด: มีรถค้างทั้งที่อยู่นอกโลกปัจจุบัน กฎ tf_out จับได้ ตัวซ่อมล้างรถ แล้วกฎผ่าน', runOk('tf_out', ro) && ro.n === 0 && ro.vl === 0, ro);
  }

  // ---------- 8. โทรศัพท์: ปุ่มตามสถานการณ์ ฟังรถก่อนข้ามถนน ปุ่มบนแผงสัมผัส ข้อความในหมู่บ้าน สองเครื่องเหมือนกัน ----------
  tl('8');
  {
    const pctx = await H.mkCtx({ userAgent: UA, viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
    const P = wrap(await H.client('ทดสอบมือถือจราจร', 'traffic210p@test.x', { ctx: pctx })); const pg = P.page;
    await P.ev("(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null;render()}}catch(e){}return 1})()"); await sleep(1200);
    const ctx = () => pg.evaluate(() => { const c = document.getElementById('mobctx'); return c && !c.hidden ? [...c.querySelectorAll('button')].map(b => b.textContent) : [] });
    const tapC = async re => { const r = await pg.evaluate(src => { const r = new RegExp(src); const b = [...document.querySelectorAll('#mobctx button')].find(e => r.test(e.textContent)); if (!b) return null; b.click(); return b.textContent }, re.source); await sleep(300); return r };
    await P.ev("(()=>{window.__MW.sys.act.go();return 1})()"); await sleep(2500); const c0 = await ctx(), pz = await P.ev(`[S.x-${X0},S.y-${Y0}]`);
    const wp = await walkTo(P, 'ลานกลางสวนสาธารณะรื่นรมย์', 150000); await sleep(1500); const c1 = await ctx(), pp = await P.ev(`[S.x-${X0},S.y-${Y0}]`);
    const tP = await P.mark(); await key(P, 't', 700); const hp = await P.says(tP);
    const mP = hp.map(t => t.match(/ห่างประมาณ (\d+) ก้าว/)).find(Boolean);
    T('8.3 โทรศัพท์: ที่ลานประตูมิติ (ห่างผิวถนนเกิน 3 ก้าว) และกลางสวน ไม่มีปุ่ม ฟังรถก่อนข้ามถนน กด T กลางสวนได้ยิน ไม่มีถนนรถวิ่งใกล้ตัว ถนนเลียบเมืองอยู่ทางทิศเหนือ พร้อมระยะใกล้เคียงจริง (ไม่เกิน 6 ก้าว)', !c0.includes('ฟังรถก่อนข้ามถนน') && wp.fin === true && !c1.includes('ฟังรถก่อนข้ามถนน') && hp.some(t => /ไม่มีถนนรถวิ่งใกล้ตัว/.test(t) && /ถนนเลียบเมือง/.test(t) && /เหนือ/.test(t)) && !!mP && Math.abs(+mP[1] - (pp[1] - 305)) <= 6 && hp.every(cleanT), { pz, c0, pp, c1, hp, wp: wp.err || wp.fin });
    const wq = await walkTo(P, 'ทางม้าลายกลาง', 150000); await sleep(1500); const c2 = await ctx(), t3 = await P.mark(), tp = await tapC(/^ฟังรถก่อนข้ามถนน$/); await sleep(600); const h3 = await P.says(t3), lp = await labs(P);
    await sleep(1800); const t4 = await P.mark(); const tpad = await pg.evaluate(() => { const b = document.querySelector('#pad [data-code="KeyT"]'); if (!b || b.hidden) return null; b.click(); return b.getAttribute('aria-label') }); await sleep(700); const h4 = await P.says(t4);
    T('8.4 โทรศัพท์: ยืนทางเท้าริมถนนที่ทางม้าลายกลาง ปุ่ม ฟังรถก่อนข้ามถนน ขึ้นเอง แตะแล้วได้ยินข้อความของปุ่ม T (คำตัดสิน และถนนเลียบเมือง) แตะปุ่ม ฟังรถ บนแผงสัมผัสก็ได้ยินเช่นกัน ป้ายปุ่ม T ในเมนูโทรศัพท์เป็น ฟังรถและทางข้าม (T)', wq.fin === true && c2.includes('ฟังรถก่อนข้ามถนน') && tp === 'ฟังรถก่อนข้ามถนน' && h3.some(t => /^(ข้ามได้|รอก่อน)/.test(t) && /ถนนเลียบเมือง/.test(t)) && h3.every(cleanT) && tpad === 'ปุ่ม ฟังรถและทางข้าม T' && h4.some(t => /ถนนเลียบเมือง/.test(t)) && lp.main === 'ฟังรถและทางข้าม (T)' && lp.pad === 'ฟังรถ' && lp.hid === false, { wq: wq.err || wq.fin, c2, tp, h3, tpad, h4, lp });
    const tv = await P.mark(), wv = await walkTo(P, 'ปากซอยรื่นรมย์ 2', 150000); await sleep(800); const hv0 = await P.says(tv);
    const t6 = await P.mark(); await key(P, 't', 700); const h6 = await P.says(t6), pv = await P.ev(`[S.x-${X0},S.y-${Y0}]`);
    T('8.6 โทรศัพท์: เดินในหมู่บ้านไปปากซอยรื่นรมย์ 2 ไม่มีคำเตือน เจ้าเดินลงถนน (เตือนเฉพาะถนนเลียบเมือง) กด T ที่ปากซอย ข้อความขึ้นต้นด้วยคำตัดสินของหมู่บ้าน (ทางสะดวก หรือ มีรถกำลังมา ชิดขอบทางไว้) และบอกชื่อซอยหรือถนนในหมู่บ้าน', wv.fin === true && !hv0.some(t => /เจ้าเดินลงถนน/.test(t)) && h6.some(t => /^(ทางสะดวก|มีรถกำลังมา ชิดขอบทางไว้)/.test(t) && /ซอยรื่นรมย์|ถนนรื่นรมย์/.test(t)) && h6.every(cleanT), { wv: wv.err || wv.fin, pv, hv0: hv0.filter(t => /อันตราย/.test(t)), h6 });
    const hz = '(()=>{const C=window.__MW.sys.city;const r=C.rng(42);return [C.GEN,C.h32(1,2,3),C.h32(12345,678,9),C.h32(C.GEN,7,1765000000),r(),r(),r()]})()';
    const hg = await G.ev(hz), hph = await P.ev(hz), ep = P.errs(), cp = await P.chk();
    T('8.5 สองเครื่องให้ค่า GEN h32 และ rng ตรงกันทุกค่า (ทุกเครื่องเหมือนกัน) เครื่องโทรศัพท์ไม่มีข้อผิดพลาด ตัวตรวจเบื้องหลังว่าง', J(hg) === J(hph) && Array.isArray(hg) && ep.length === 0 && cp.length === 0, { hg, hph, ep, cp });
    await pg.close();
  }

  // ---------- 10. ตัวตรวจทั้งเกม ตัวตรวจตอนเริ่ม คอนโซล ข้อความที่ได้ยินทั้งชุด ----------
  tl('10');
  {
    await sleep(1000);
    const e = G.errs(), c = await G.chk(), d = await G.dgh();
    T('10.1 เครื่องหลักไม่มีข้อผิดพลาดในคอนโซล ตัวตรวจเบื้องหลังของทั้งเกมและตัวตรวจตอนเริ่ม (รวมการอุ่นถนนทดลองของจราจร) ว่าง', e.length === 0 && c.length === 0 && d.length === 0, { e, c, d });
    const m = await Q("(()=>{const M=window.__MW;return {err:M.err,E:M.E,last:M.last?String(M.last):'',tb:M.tellBad,tf:M.sys.traffic.TF.err,vv:M.sys.audio.VV.err,bad:M.run('all').map(r=>r.id)}})()");
    T('10.2 MW.err เป็น 0 MW.tellBad เป็น 0 ตัวนับข้อผิดพลาดของจราจรและเสียงรถเป็น 0 กฎทุกข้อผ่าน (รวมกฎคงที่)', m.err === 0 && m.tb === 0 && m.tf === 0 && m.vv === 0 && m.bad.length === 0, m);
    const fx = (await logFix(TS0)).filter(x => !inWin(x[0]) && !/เสียงชีวิตของบ้าน/.test(x[1]));
    T('10.3 นอกช่วงฉีดความผิดพลาดที่จดไว้ ตัวซ่อมของโลกปัจจุบันไม่ต้องซ่อมอะไรตลอดชุด', fx.length === 0, { fx, INJ });
    const all = await Q(`window.__SAYS.filter(x=>x[0]>=${TS0}&&x[0]<=Date.now()).map(x=>[x[0],x[1]])`);
    const badT = all.filter(x => !cleanT(x[1])).slice(0, 5), au = all.filter(x => AUTO.test(x[1])), tight = [];
    for (let i = 1; i < au.length; i++) if (au[i][0] - au[i - 1][0] < 2900) tight.push([au[i - 1], au[i]]);
    const yf = au.filter(x => /ชะลอจอดให้เจ้าข้าม/.test(x[1]) && !/^(รถเก๋ง|แท็กซี่|จักรยานยนต์|วินมอเตอร์ไซค์|ไรเดอร์ส่งอาหาร|รถเมล์|รถบรรทุกหกล้อ|รถพ่วงสิบแปดล้อ|ตุ๊กตุ๊ก|รถสองแถว|มอเตอร์ไซค์ท่อดัง)ชะลอจอดให้เจ้าข้าม/.test(x[1]));
    T('10.4 ทุกข้อความที่ตัวอ่านหน้าจอได้ยินตั้งแต่เข้าโลกปัจจุบันไม่มีค่าเสียหรือคำต้องห้าม ข้อความอัตโนมัติของจราจรห่างกันไม่น้อยกว่า 3 วินาที (ไม่พูดทับกัน) ข้อความจอดให้คนข้ามขึ้นต้นด้วยชื่อชนิดรถ', badT.length === 0 && tight.length === 0 && yf.length === 0, { n: all.length, badT, tight: tight.slice(0, 3), yf: yf.slice(0, 3), auto: au.length });
    console.log('  ข้อความอัตโนมัติของจราจรที่ได้ยิน ' + au.length + ' ข้อความ ช่วงฉีด ' + J(INJ));
  }
  const bad = done('รอบ 210 ส่วนที่ 1 จราจรในเขต mw1');
  try { await H.close() } catch (e) { }
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ชุดทดสอบพัง', e); process.exit(3) });
