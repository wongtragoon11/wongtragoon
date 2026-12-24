// รอบ 272 ตัววัดความเรียลไทม์ของการเดิน (เครื่องมือวัด ไม่ใช่ข้อทดสอบในด่าน): คน A เดินด้วยปุ่มจริง คน B ยืนฟัง วัดว่าก้าวของ A ไปถึงเครื่อง B และดังเป็นเสียงเท้าช้ากว่าที่ A ก้าวกี่มิลลิวินาที
// ใช้: node --no-warnings tools/tests-r209/r272/m_rt272.js index.html [หน่วงขาละกี่มิลลิวินาที คั่นด้วยจุลภาค ค่าเริ่มต้น 0,15,40]
// เซิร์ฟเวอร์ไทยตัวทดสอบ (โปรแกรมเซิร์ฟเวอร์ตัวจริง กฎจริง) นาฬิกาเดียวกันทั้งสองเครื่อง ตัวเลขจึงเทียบกันตรงๆ ได้ หน่วงเน็ตด้วย thmode.lag
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const LIB = require('../r201/lib'), { mk, wrap, sleep } = LIB, TM = require('../r267/thmode');
const LAGS = String(process.argv[3] || '0,15,40').split(',').map(Number);
const med = L => { const a = L.slice().sort((x, y) => x - y); return a.length ? Math.round(a[a.length >> 1]) : null }, pc = (L, p) => { const a = L.slice().sort((x, y) => x - y); return a.length ? Math.round(a[Math.min(a.length - 1, Math.floor(a.length * p))]) : null };
// หาแนวตรงยาว n ช่องที่เดินได้จริง (ไม่มีผนัง คน หรือเปลี่ยนเขต) ใกล้จุดเกิด
const LINE = n => `(()=>{const x0=S.x,y0=S.y,M=window.__MW,free=(x,y,px)=>{const z=zoneAt(x,y);if(!z||z!==zoneAt(px,y)||npcBlk(x,y,z)||solidAt(x,y)||heightAt(x,y)>0)return false;return !(M&&M.blk(x,y,px,y))&&!(M&&M.blk(px,y,x,y))};for(let r=0;r<260;r+=2)for(let dx=-r;dx<=r;dx+=2)for(const dy of [-r,r]){const x=x0+dx,y=y0+dy;if(x<5||y<5||!zoneAt(x,y))continue;let ok=true;for(let i=1;i<=${n}&&ok;i++)ok=free(x+i,y,x+i-1);if(ok)return [x,y]}return null})()`;
const put = (P, x, y) => P.ev(`(walk=false,posAllow(),S.x=${x},S.y=${y},posNote(),S.f=DX.findIndex((v,i)=>v===0&&DY[i]===-1),mode='play',mn=null,1)`);
// วัดหนึ่งครั้ง: A เดินบนทางตรง ln (ค้างปุ่ม secs วินาที หรือกดทีละก้าว 20 ก้าว) B ยืนฟัง คืนค่าที่วัดได้ ใช้ร่วมกับชุดทดสอบ r273/t_step273.js
const one = async (H, A, B, ln, uA, how, o) => {
  o = o || {}; const secs = o.secs || 3;
  await put(A, ln[0], ln[1]); await put(B, ln[0] + 16, ln[1] + 2); await sleep(5000);
  await A.ev("(()=>{const L=window.__MA=[];let q='';clearInterval(window.__MAT);window.__MAT=setInterval(()=>{const s=S.x+','+S.y;if(s!==q){q=s;L.push([Date.now(),S.x])}},4);return 1})()");
  await B.ev(`(()=>{const L=window.__MB=[],F=window.__MF=[];let q='',n=window.__AUDIO.SPA.steps;clearInterval(window.__MBT);window.__MBT=setInterval(()=>{const v=(HOOK.liveAll()||[]).find(o=>o&&o.id===${JSON.stringify(uA)}),t=Date.now();if(v){const s=v.x+','+v.y;if(s!==q){q=s;L.push([t,v.x])}}const k=window.__AUDIO.SPA.steps;if(k!==n){for(let i=n;i<k;i++)F.push(t);n=k}},4);return 1})()`);
  await sleep(300); const PW = { n: 0 }, ow = H.th.engine.write; H.th.engine.write = function (au, L) { if (Array.isArray(L) && L.some(q => q.p && q.p[0] === 'presence' && q.p[2] === uA && q.v !== null)) PW.n++; return ow.apply(this, arguments) }; /* นับเฉพาะการเขียนตำแหน่งของคนเดิน ไม่นับเซฟและรายชื่อออนไลน์ */
  if (how === 'ค้าง') { await A.page.keyboard.down('ArrowRight'); await sleep(secs * 1000); await A.page.keyboard.up('ArrowRight') } else { const t0 = Date.now(); for (let i = 0; i < 20; i++) { const w = t0 + i * 160 - Date.now(); if (w > 0) await sleep(w); await A.page.keyboard.press('ArrowRight') } }
  await sleep(1500); H.th.engine.write = ow;
  const a = await A.ev('(clearInterval(window.__MAT),window.__MA)'), b = await B.ev('(clearInterval(window.__MBT),window.__MB)'), f = await B.ev('window.__MF');
  const at = {}; a.slice(1).forEach(q => { if (at[q[1]] === undefined) at[q[1]] = q[0] });
  const pos = b.slice(1).filter(q => at[q[1]] !== undefined).map(q => q[0] - at[q[1]]), st = a.slice(1).map(q => q[0]), snd = f.map((t, i) => st[i] === undefined ? null : t - st[i]).filter(v => v !== null);
  const jump = b.slice(1).map((q, i) => Math.abs(q[1] - b[i][1])), gap = b.slice(2).map((q, i) => q[0] - b[i + 1][0]);
  return { เดินแบบ: how, ก้าวห่างสุด: Math.max(0, ...st.slice(1).map((t, i) => t - st[i])), ก้าวจริง: st.length, ก้าวต่อวินาที: +((st.length - 1) / ((st[st.length - 1] - st[0]) / 1000)).toFixed(1), เห็นตำแหน่งใหม่กี่ครั้ง: pos.length, ตำแหน่งช้ากลาง: med(pos), ตำแหน่งช้าร้อยละ95: pc(pos, .95), ห่างกันกลาง: med(gap), ขยับทีละกี่ช่อง: +(jump.reduce((x, y) => x + y, 0) / Math.max(1, jump.length)).toFixed(2), เสียงเท้าดัง: f.length, เสียงช้ากลาง: med(snd), เสียงช้าร้อยละ95: pc(snd, .95), ขยับมากสุด: Math.max(0, ...jump), เขียนเซิร์ฟเวอร์: PW.n, จบที่: a.length ? a[a.length - 1][1] : null, อีกเครื่องเห็นจบที่: b.length ? b[b.length - 1][1] : null };
};
const main = async () => {
  const H = await mk(process.argv[2], {}), A = wrap(await H.client('เดินสองเจ็ดสอง', 'm272a@test.x', {})), B = wrap(await H.client('ฟังสองเจ็ดสอง', 'm272b@test.x', {})); await sleep(9000);
  const ln = await A.ev(LINE(34)); if (!ln) throw new Error('ไม่มีทางตรง 34 ช่อง'); const an = await A.ev('S.pname');
  const uA = H.hub.users['m272a@test.x'].uid, ctxA = A.page.context(), ctxB = B.page.context();
  console.log('ทางตรงเริ่มที่', JSON.stringify(ln));
  for (const lag of LAGS) {
    TM.lag(H, ctxA, lag); TM.lag(H, ctxB, lag);
    for (const how of ['ค้าง', 'กดทีละก้าว 160']) {
      const r = await one(H, A, B, ln, uA, how); console.log(JSON.stringify(Object.assign({ ปิงจำลอง: lag * 2 }, r)));
    }
  }
  await H.close(); process.exit(0);
};
if (require.main === module) main().catch(e => { console.error('CRASH', e); process.exit(2) });
module.exports = { LINE, put, one, med, pc };
