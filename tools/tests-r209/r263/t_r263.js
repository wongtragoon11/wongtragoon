// รอบ 263 (ผู้บงการ 21 ธ.ค. 2569 23:17 ก้าวซ้ายขวาเร็วแล้วเหมือนสโลว์โมชัน เสียงรถขาดๆ หายๆ / 22 ธ.ค. 2569 00:56 อนุญาตแก้): ชุดทดสอบแบบผู้เล่นจริง 2 เครื่องบนเซิร์ฟเวอร์จำลอง กดปุ่มจริง
// ก คนอื่นเห็นและได้ยินเราก้าวทุกก้าวแทบทันที (B263-04 ส่งตำแหน่งทุกก้าว) ข รถเก๋งที่วิ่งอยู่ใกล้ตัวมีเสียงต่อเนื่อง ไม่เงียบเป็นช่วง (B263-05) ค ตัวตรวจว่าง ไม่มีข้อผิดพลาดในคอนโซล
// ใช้: node tools/tests-r209/r263/t_r263.js index.html   ตั้งค่าช่องส่วนตัวแบบผู้เล่นจริงเอง (IPO_PRIV=1) คัดลอกตัวช่วยจาก r262/t_r262.js
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, playMode, rules, chk, sleep, J, L } = require('../r218/lib218');
const ROAM = /อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/;
// หาช่องที่ยืนได้ใกล้จุด (x0 y0) ที่ก้าวซ้ายขวาได้ แล้ววางตัวที่นั่น (วาร์ปไปช่องที่เดินไม่ได้ ตัวตรวจ w_pos ฟ้อง)
const spot = (P, ex) => P.ev(`(()=>{const M=window.__MW,c=${ex},x0=c[0],y0=c[1],RL=M.G.filter(r=>r.id==='w_pos'),ok=()=>RL.every(r=>{try{return !!r.ok()}catch(e){return false}});/* B267-16: ถามเฉพาะกฎตำแหน่ง ไม่รันตัวกันทั้งชุดทุกช่องที่ลอง */for(let r=0;r<30;r++)for(let dx=-r;dx<=r;dx++)for(const dy of [-r,r]){const x=x0+dx,y=y0+dy;if(M.blk(x-1,y,x,y)||M.blk(x,y,x-1,y))continue;walk=false;posAllow();S.x=x;S.y=y;posNote();if(ok()){mode='play';mn=null;return [x,y]}}return null})()`);
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r263/t_r263.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ก้าวสองหกสาม', 'r263a@test.x'], ['ฟังสองหกสาม', 'r263b@test.x']]); const [A, B] = X;
  await playMode(A); await playMode(B);
  const sa = await spot(A, '[S.x,S.y]'); const sb = await spot(B, `[${sa ? sa[0] + 4 : 0},${sa ? sa[1] : 0}]`); await sleep(3500);
  // ---------- ก ก้าวซ้ายขวาเร็ว 8 ก้าว คนอื่นเห็นทุกก้าว ----------
  const an = await A.ev('S.pname');
  await B.ev(`(()=>{const L=window.__RX263=[];let last='';window.__RX263T=setInterval(()=>{try{const v=(HOOK.liveAll()||[]).find(q=>q&&q.n===${J(an)});const s=v?v.x+','+v.y:'';if(s&&s!==last){L.push(Date.now());last=s}}catch(e){}},15);return 1})()`);
  await sleep(800); await B.ev('(window.__RX263.length=0,1)'); await A.ev("(S.f=DX.findIndex((v,i)=>v===0&&DY[i]===-1),1)");
  const t0 = Date.now(), x0 = await A.ev('S.x');
  for (let i = 0; i < 8; i++) { await A.page.keyboard.press(i % 2 ? 'ArrowRight' : 'ArrowLeft'); await sleep(160) }
  await sleep(1200); const rx = await B.ev('window.__RX263.slice()'); await B.ev('(clearInterval(window.__RX263T),1)'); const x1 = await A.ev('S.x');
  T('ก1 A ก้าวซ้ายขวาสลับเร็ว 8 ก้าวด้วยปุ่มจริง เครื่อง B เห็น A ขยับอย่างน้อย 6 ครั้ง (เดิมส่งทุก 0.5 วินาที เห็นราว 2 ถึง 3 ครั้ง ก้าวกลับไปมาหายไป เหมือนสโลว์โมชัน)', rx.length >= 6 && x1 === x0, { n: rx.length, x0, x1, sa, sb });
  T('ก2 ก้าวแรกถึงเครื่อง B ภายใน 0.45 วินาทีหลังกด', rx.length > 0 && rx[0] - t0 <= 450, { d: rx.length ? rx[0] - t0 : null });
  // ---------- ข รถเก๋งวิ่งใกล้ตัวมีเสียงต่อเนื่อง ----------
  // รอบ 374 (B374-11): จำนวนรถขึ้นกับชั่วโมงในเกม ตีสี่ตีห้าทั้งเมืองมีรถ 3 ถึง 8 คัน ยืนรอ 60 วินาทีอาจไม่มีรถเก๋งผ่านพอ จึงถอยเวลาของทั้งสองเครื่องไปห้าโมงเย็นของเกมก่อนวัดเสมอ (ถอยหลังไม่เกิน 1 ชั่วโมงจริง กฎฐานข้อมูลรับได้)
  for (const Q of [A, B]) { const p = await Q.ev('(()=>{const p=window.__MW.sys.time.parts();return p.h*60+p.mi+p.s/60})()'); let d = (+process.env.H263 || 17) * 60 + 5 - p; if (d > 0) d -= 1440; await L.clockOff(Q, Math.round(d * 60000 / 24)) } await sleep(1500);
  const road = await B.ev("(()=>{const W=window.__MW.sys.world;return [W.X0+300,W.Y0+W.RD.w0-2]})()"); const sr = await spot(B, J(road)); await sleep(4000);
  const smp = { n: 0, need: 0, miss: 0, eng: 0, k: {} };
  for (let i = 0; i < 240 && !(smp.need >= 6 && smp.eng >= 3); i++) { const o = await B.ev("(()=>{try{const T=window.__MW.sys.traffic,AU=window.__MW.sys.audio,L=T.near(S.x,S.y,40).filter(q=>q.snd==='car'&&!q.big&&q.v>=3&&q.d<=45),V=AU.veh(),ids=new Set(V.map(v=>v.id));return {L:L.length,hit:L.some(q=>ids.has(q.id)),full:V.filter(v=>v.k==='eng').length>=AU.eMax(),k:V.map(v=>v.k)}}catch(e){return {err:String(e).slice(0,80)}}})()"); if (o.err) { smp.err = o.err; break } smp.n++; o.k.forEach(k => { smp.k[k] = (smp.k[k] | 0) + 1; if (k === 'eng') smp.eng++ }); if (o.L) { smp.need++; if (!o.hit && !o.full) smp.miss++ } await sleep(250) }
  T('ข1 ยืนริมถนน (สูงสุด 60 วินาที) ทุกช่วงที่มีรถเก๋งวิ่งในระยะ 45 ก้าว มีเสียงรถคันนั้น (เดิมรถออกตัว เบรก หรือขับผ่านไปแล้วเงียบ) และได้ยินเสียงเครื่องวิ่งต่อเนื่อง', !!sr && !smp.err && smp.need >= 3 && smp.miss <= Math.ceil(smp.need * .1) && smp.eng > 0, { sr, smp });
  // ---------- ค สุขภาพรวม ----------
  const hl = async P => { const r = await rules(P), c = (await chk(P)).filter(t => !ROAM.test(String(t))); return { ok: r.bad.length === 0 && r.err === 0 && c.length === 0, r: r.bad, c } };
  const ha = await hl(A), hb = await hl(B), er = X.map(P => (P.errors || []).filter(e => !/404|Failed to load|ถอดรหัสเสียงค้างไว้มากเกินไป/.test(String(e)) && !ROAM.test(String(e))));
  T('ค1 ตัวตรวจว่างทั้งสองเครื่อง ไม่มีข้อผิดพลาดในคอนโซล', ha.ok && hb.ok && er.every(e => e.length === 0), { A: ha, B: hb, er: er.map(e => e.slice(0, 3)) });
  await H.close(); process.exit(done('รอบ 263 ก้าวทุกก้าวถึงคนอื่น เสียงรถเก๋งต่อเนื่อง ผู้เล่น 2 คน 4 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
