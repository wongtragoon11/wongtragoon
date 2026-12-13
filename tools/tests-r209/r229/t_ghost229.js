// รอบ 229: รถของผู้เล่นขับทะลุได้ทุกอย่าง (กำแพง รั้ว พุ่มไม้ ต้นไม้ เกาะกลาง แผงกั้น รถในจราจร คน สิ่งของ) ยกเว้นอาคารและห้อง
// (ผู้บงการสั่ง 13 ธ.ค. 2569 15:13 "กดหาสถานที่ ข้างหน้ามีกำแพงไม่ไปไหนเลย ถอยก็ไม่ได้" 15:18 "รถผู้เล่นทะลุได้ทุกอย่าง ยกเว้นห้อง อาคาร")
// ใช้: node r229/t_ghost229.js ไฟล์เกม   ราว 2 นาที
const { T, done } = require('../r201/lib');
const { boot, hear, rules, chk, sleep, J } = require('../r218/lib218');
const CR = 'window.__MW.sys.car', TF = 'window.__MW.sys.traffic';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r229/t_ghost229.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['รถทะลุ', 'g229@test.x']]); const A = X[0];
  await A.ev(`(window.__MW.sys.state.ST.tx(d=>{d.cash=30000;d.crT=0;d.crE=0},true),1)`); await A.ev(`(${CR}.rent(1),1)`); await sleep(800);
  // หาช่องตัวอย่างในแผนที่จริง: ชนิดพื้นเป้าหมาย (k) ทางใต้ 2 ถึง 7 ช่องเป็นทางรถทั้งความกว้างรถ ทางเหนือ 1 ถึง 3 ช่องเป็นชนิด kn (หรือไม่ใช่อาคาร)
  const find = (k, need) => A.ev(`(()=>{const W0=window.__MW.sys.world,TN=W0.TN,k=TN.indexOf(${J(k)}),N=W0.N,B=${CR}.bldK();for(let t=20;t<N-20;t++)for(let l=20;l<N-20;l++){if(W0.tileL(l,t)!==k)continue;let ok=true;for(let d=2;d<=7&&ok;d++)for(let j=0;j<2;j++)if(!W0.carL(l-j,t+d))ok=false;if(!ok)continue;
     if(${need ? 1 : 0}){for(let d=1;d<=3&&ok;d++)for(let j=0;j<2;j++){const q=W0.tileL(l-j,t-d);if(B.has(q))ok=false}}if(ok)return [W0.X0+l,W0.Y0+t]}return null})()`);
  const put = (x, y, v, h) => A.ev(`(()=>{const C=${CR}.C;C.x=${x};C.y=${y};C.h=${h || 0};C.tr=[[C.x,C.y,C.h]];C.v=${v};C.th=0;C.br=0;C.auto=0;C.path=null;C.prog=0;posAllow();S.x=C.x;S.y=C.y;S.f=C.h;posNote();walk=false;C.on=1;C.eng=1;C.stU=0;C.g=1;C.stopT=Date.now();${CR}.cabSet(1);${CR}.ptSync();return 1})()`);
  const cs = () => A.ev(`(()=>{const C=${CR}.C;return {x:C.x,y:C.y,v:Math.round(C.v*10)/10,auto:C.auto,g:C.g,sx:S.x,sy:S.y}})()`);
  const hold = async ms => { await A.page.keyboard.down('ArrowUp'); await sleep(ms); await A.page.keyboard.up('ArrowUp') };
  // ก ทะลุรั้ว กำแพง พุ่มไม้ ต้นไม้ เกาะกลาง แผงกั้น
  const KS = ['รั้ว', 'กำแพง', 'แนวพุ่มไม้', 'ต้นไม้ใหญ่', 'เกาะกลางถนน', 'แผงกั้นถนน'], got = {};
  for (const k of KS) {
    const p = await find(k, 1); if (!p) { got[k] = 'ไม่พบในแผนที่'; continue }
    await put(p[0], p[1] + 4, 3, 0); const y = await hear(A, () => hold(2600), 300); const c = await cs();
    got[k] = c.y < p[1] && c.sy === c.y && !y.some(t => /เบรกฉุกเฉิน|ข้างหน้าติด/.test(t) && !/สุดเขตย่าน|ผนัง/.test(t)) ? 'ok'/* รอบ 230: ไม่จำกัดความเร็วแล้ว รถวิ่งไกลขึ้นถึงขอบย่านแล้วเบรกตามจริง ไม่นับ */ : J({ p, c, y: y.slice(-3) });
  }
  T('ก1 ขับตรงเข้าหารั้ว กำแพง แนวพุ่มไม้ ต้นไม้ใหญ่ เกาะกลางถนน แผงกั้นถนน รถทะลุผ่านไปได้ ไม่เบรกฉุกเฉิน ไม่ติด', KS.filter(k => got[k] !== 'ไม่พบในแผนที่').length >= 4 && KS.every(k => got[k] === 'ok' || got[k] === 'ไม่พบในแผนที่'), got);
  // ข อาคารเข้าไม่ได้
  const pb = await find('ผนังอาคาร', 0); await put(pb[0], pb[1] + 6, 4, 0); let y = await hear(A, () => hold(3500), 300); let c = await cs();
  T('ข1 ขับตรงเข้าหาผนังอาคาร รถหยุดก่อนถึงผนัง ไม่เข้าไปในอาคาร เกมบอกว่าข้างหน้าติดผนังอาคาร', c.y > pb[1] && c.v === 0 && y.some(t => /ผนังอาคาร/.test(t)), { pb, c, y: y.slice(-3) });
  // ค รถในจราจรขวางหน้า ขับทะลุ
  await put(12000 + 200, 40000 + 291, 0, 2); await A.ev(`(${TF}.add('car','mE0',356,0),1)`); await sleep(300); y = await hear(A, () => hold(3000), 300); c = await cs();
  T('ค1 รถในจราจรจอดขวางข้างหน้า กดคันเร่ง รถของเจ้าขับทะลุผ่านไปได้ ไม่ต้องรอให้หลบ', c.x - (12000 + 200) >= 12 && !y.some(t => /เบรกฉุกเฉิน|ข้างหน้าติด/.test(t)), { c, y: y.slice(-3) });
  // ง ขับอัตโนมัติจากจุดที่หัวรถชิดรั้ว
  const pf = await find('รั้ว', 1); await put(pf[0], pf[1] + 1, 0, 0);
  const r = await A.ev(`(()=>{const t0=Date.now(),C=${CR}.C,g={x:C.x+40,y:C.y+60,n:'ทดสอบ'};${CR}.autoGo(g);const Q=${CR}.RQ;return {ms:Date.now()-t0,auto:C.auto,n:C.path?C.path.length:0,nodes:Q.nodes,q:Q.ms}})()`);
  await sleep(9000); c = await cs();
  T('ง1 หัวรถชิดรั้ว กดเลือกที่หมายให้รถขับเอง หาทางได้ภายในครึ่งวินาที รถออกตัวไปจริง (เดิมรถไม่ไปไหนเลย)', r.n > 0 && r.q < 500 && r.nodes < 600000 && Math.abs(c.x - pf[0]) + Math.abs(c.y - (pf[1] + 1)) >= 10, { r, c, pf });
  // จ นั่งในรถบนช่องรั้ว ตัวตรวจไม่ดึงผู้เล่นออกจากรถ
  await put(pf[0], pf[1], 0, 0); await A.ev(`(${CR}.C.g=0,1)`); await sleep(4500); c = await cs(); const wp = await A.ev(`window.__MW.G.find(r=>r.id==='w_pos').ok()`);
  T('จ1 รถจอดทับรั้วอยู่ 4.5 วินาที ตัวตรวจตำแหน่งผู้เล่นไม่ฟ้อง ไม่ดึงผู้เล่นออกจากรถ', wp === true && c.sx === c.x && c.sy === c.y && c.x === pf[0], { wp, c, pf });
  // ฉ ข่าว คู่มือ กฎ คอนโซล
  const nw = await A.ev(`(()=>{const C9=${CR},n=NEWS.find(x=>x&&x.gd==='r229'),mx=Math.max(...NEWS.filter(x=>x&&!/^r2(3\\d|[4-9]\\d)/.test(String(x.gd||''))).map(x=>x.id));return {top:!!n&&n.id===mx,b:n?n.b.length:0,g:(window.__GDX||[]).some(x=>x&&x[0]===C9.TT229),self:C9.selfT()}})()`);
  const ru = await rules(A), ce = await chk(A);
  T('ฉ1 ข่าว F5 รอบ 229 อยู่บนสุด 5 บรรทัด มีคู่มือ ตัวตรวจตัวเองของระบบรถผ่าน กฎในทะเบียนผ่านทุกข้อ ไม่มีข้อผิดพลาดในคอนโซล', nw.top && nw.b === 5 && nw.g && nw.self.length === 0 && ru.bad.length === 0 && ru.err === 0 && ce.length === 0, { nw, ru, ce: ce.slice(0, 4) });
  await H.close(); done('r229_ghost');
})().catch(e => { console.error(e); process.exit(1) });
