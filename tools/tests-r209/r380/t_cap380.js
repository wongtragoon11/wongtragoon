'use strict';
// ชุดทดสอบรอบ 380 แกนเมืองหลวง (กฎเหล็กข้อ 60 ผู้บงการสั่ง 1 ม.ค. 2570 14:57) แบบผู้เล่นจริง 1 เครื่อง
// ก ฝั่งตะวันตกของย่านรื่นรมย์เปิด เดินข้ามไปทางหลวงได้เลยไม่มีกด Enter   ข ผืนครบ ผังถูก ถนนต่อกันทุกรอยต่อ ทุกช่องเดินถึงกัน   ค ขับรถข้ามรอยต่อ รถในจราจรมีทุกผืน   ง ชุดอาคารวาง หมุน ถอน ล็อก   จ ตัวกันฟ้องเมื่อแกล้งพังและซ่อมได้ คอนโซลสะอาด
// ใช้: node --no-warnings tools/tests-r209/r380/t_cap380.js index.html
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const { mk, wrap, sleep, T, done } = require('../r201/lib'), L218 = require('../r218/lib218');
const until = async (f, ms) => { const t = Date.now(); for (;;) { let v = false; try { v = await f(); } catch (e) { } if (v) return v; if (Date.now() - t > (ms || 10000)) return false; await sleep(90); } };
const C = 'window.__MW.sys.capital', D = 'window.__MW.sys.dist', J = JSON.stringify;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node t_cap380.js ไฟล์เกม'); process.exit(2); }
  const H = await mk(file, {}), A = wrap(await H.client('คนเดินสามแปดศูนย์', 't380a@test.x', {}));
  const ev = async c => { const r = await A.ev(c); if (r && r.__err) throw new Error(r.__err + ' :: ' + c.slice(0, 160)); return r; };
  const go = (x, y, f) => ev(`(walk=false,goal=null,posAllow(),S.x=${x},S.y=${y},${f === undefined ? '' : 'S.f=' + f + ','}posNote(),mode='play',mn=null,window.__MW.tick(),1)`);
  await A.play(); await A.focus(); await ev('(window.__MW.sys.act.go(),1)'); await until(async () => /^mw/.test((await A.st()).z || ''), 8000); await sleep(1200); await A.play(); await L218.spy(A);
  let t, r, y;
  // ก เดินจากถนนเลียบเมืองของย่านรื่นรมย์ไปทางตะวันตกด้วยการกดปุ่มจริง ทุกแถวของถนนกับทางเท้า
  r = []; for (const row of [286, 289, 290, 296, 299, 305, 306, 309]) { await go(12003, 40000 + row, 6); t = await A.mark(); for (let i = 0; i < 7; i++) await L218.key(A, 'ArrowUp', 240); y = (await A.says(t)).map(String); const p = await ev('[S.x,(zoneAt(S.x,S.y)||{}).id,mode,typeof PEND==="undefined"||!PEND?0:1]'); r.push([row, p[0], p[1], p[3], y.filter(s => /ชน|กด Enter|สุดเขต/.test(s)).length]); }
  T('ก1 ยืนบนถนนเลียบเมืองฝั่งตะวันตกของย่านรื่นรมย์ กดเดินไปทางตะวันตก 7 ก้าว ทั้ง 8 แถวของถนนกับทางเท้า ข้ามไปทางหลวงได้เลย ไม่ชน ไม่ถูกถามให้กด Enter', r.every(q => q[1] === 11996 && q[2] === 'mww1' && !q[3] && !q[4]), r);
  await go(12003, 40297, 6); t = await A.mark(); for (let i = 0; i < 5; i++) await L218.key(A, 'ArrowUp', 240); y = (await A.says(t)).map(String); r = await ev('[S.x,(zoneAt(S.x,S.y)||{}).id]');
  T('ก2 แถวเกาะกลางยังชนเกาะกลาง และเดินกลับมาฝั่งย่านรื่นรมย์ได้', r[0] >= 12000 && y.some(s => /เกาะกลาง/.test(s)), { r, y: y.slice(-2) });
  await go(11998, 40288, 2); for (let i = 0; i < 5; i++) await L218.key(A, 'ArrowUp', 240); r = await ev('[S.x,(zoneAt(S.x,S.y)||{}).id]'); T('ก3 เดินจากทางหลวงกลับเข้าย่านรื่นรมย์ได้เลย', r[0] === 12003 && r[1] === 'mw1', r);
  await go(11990, 40288, 0); y = await L218.hear(A, () => L218.key(A, 'r', 500), 300); T('ก4 กด R บนทางเท้าของทางหลวง บอกที่อยู่และชื่อทางหลวง ไม่มีคำเสีย', y.some(s => /ทางเท้าฝั่งเหนือของทางหลวงเข้าเมือง/.test(s)) && !L218.badSay(y).length, y.slice(-3));
  // ข ผืน ผัง รอยต่อ และการเดินถึงกัน
  r = await ev(`(()=>{const K=${C},o={n:K.ZT.length,ms:[],seam:null,self:K.selfT(),poc:[],rg:[],len:0,w:[]};K.ZT.forEach(q=>{const t=performance.now();K.load(q.id);o.ms.push(Math.round(performance.now()-t));const z=K.zones.get(q.id),rc=${D}.reach(z),cv=${D}.cover(z);if(rc.pocket||rc.no.length||cv.miss||cv.bmiss)o.poc.push([q.id,rc.pocket,rc.no.length,cv.miss,cv.bmiss]);o.w.push(z.walk);const G=window.__MW.sys.city.rgZ(q.id),b=window.__MW.sys.city.zBad(q.id);if(!G||!G.order.length||b.length)o.rg.push([q.id,G?G.order.length:0,b.slice(0,2)])});o.seam=K.seam();o.len=(12000-(K.ZI.mww5.X0+400))+K.HC;o.ovl=K.ovl();return o})()`);
  T('ข1 ผืนครบ 15 ผืน ไม่ทับเขตอื่น ทางหลวงยาวราว 2,900 ก้าว ตัวตรวจผังไม่ฟ้อง', r.n === 15 && !r.ovl.length && r.len > 2850 && r.len < 2950 && !r.self.length, { n: r.n, len: r.len, self: r.self, ovl: r.ovl });
  T('ข2 ทุกผืน: ทุกช่องที่เดินได้เดินถึงกัน ทุกช่องมีที่อยู่ พื้น และสิ่งที่ชน', !r.poc.length, r.poc);
  T('ข3 ถนนทุกรอยต่อตรงกันทุกแถว ไม่มีกำแพงหรือแผงกั้น (กฎเหล็กข้อ 52)', Array.isArray(r.seam) && !r.seam.length, r.seam);
  T('ข4 ทุกผืนมีกราฟถนนให้รถในจราจรวิ่งเอง ตัวตรวจกราฟไม่ฟ้อง (กฎเหล็กข้อ 55)', !r.rg.length, r.rg);
  T('ข5 ปลุกผืนหนึ่งผืนใช้เวลาไม่เกิน 60 มิลลิวินาทีบนเครื่องทดสอบ (กฎเหล็กข้อ 46)', Math.max(...r.ms) <= 60, r.ms);
  // เดินข้ามรอยต่อในเมืองและหัวเลี้ยวด้วยการกดปุ่มจริง
  r = []; for (const q of [['mww1', 'mww2', 10798 + 603, 40283, 6, -1, 0], ['mww5', 'mwc1', 8995 + 380, 40003, 0, 0, -1], ['mwc1', 'mwc2', 8998, 39399 + 281, 6, -1, 0], ['mwc1', 'mwc3', 8995 + 380, 39402, 0, 0, -1], ['mwc7', 'mwc6', 7195, 39399 + 318, 6, -1, 0]]) { await go(q[2], q[3], q[4]); t = await A.mark(); for (let i = 0; i < 7; i++) await L218.key(A, 'ArrowUp', 240); y = (await A.says(t)).map(String); const p = await ev('[S.x,S.y,(zoneAt(S.x,S.y)||{}).id]'); r.push([q[0], q[1], p[2], p[0] - q[2], p[1] - q[3], y.filter(s => /ชน|กด Enter|สุดเขต/.test(s)).length]); }
  T('ข6 เดินข้ามรอยต่อ 5 แห่งด้วยการกดปุ่ม (ทางหลวงต่อกัน หัวเลี้ยวเข้าประตูเมือง และถนนใหญ่ระหว่างย่าน) ข้ามได้เลยทุกแห่ง', r.every(q => q[2] === q[1] && Math.abs(q[3]) + Math.abs(q[4]) === 7 && !q[5]), r);
  await go(6591 + 4, 39399 + 281, 6); y = await L218.hear(A, async () => { for (let i = 0; i < 4; i++) await L218.key(A, 'ArrowUp', 240) }, 300); r = await ev('[S.x,(zoneAt(S.x,S.y)||{}).id]');
  T('ข7 สุดขอบเมืองฝั่งตะวันตก เดินต่อไม่ได้ เกมบอกว่าชนอะไร ไม่หลุดออกนอกแผนที่', r[1] === 'mwc6' && r[0] >= 6593 && y.some(s => /^ชน/.test(s)), { r, y: y.slice(-2) });
  // ง ชุดอาคาร
  r = await ev(`(()=>{const K=${C},z=K.ZI.mwc2,o={};o.bad=K.kitBad({n:'x',M:['ab'],L:{a:['FLOOR','ก','m5floor_store']},P:[]});o.reg=window.__MW.kit('t380',{n:'ร้านทดสอบ',cat:'test',M:['WWWWW','WfffW','WfffW','WWdWW','ppppp'],L:{W:['BLDG','ชนผนัง{n}','store_wall'],f:['FLOOR','{n} ด้านใน','m5floor_store',{ind:1,lock:1}],d:['SDOOR','{n} ตรงประตู','m5door_shop'],p:['PLAZA','ลานหน้า{n}','m5plaza_store']},P:[[2,1,'เคาน์เตอร์{n} (กด Enter)','mwcsg',{q:'t'}]]});
    let x0=0,y0=0;K.load('mwc2');for(let b=20;b<560&&!x0;b+=7)for(let a=20;a<540&&!x0;a+=9)if(!K.fit('t380','mwc2',z.X0+a,z.Y0+b,0)&&!K.fit('t380','mwc2',z.X0+a+20,z.Y0+b,1)){x0=z.X0+a;y0=z.Y0+b}/* รอบ 382: ที่ดินริมถนนใหญ่มีอาคารจากผังแล้ว หาที่ว่างเอง */o.h0=K.houses('mwc2').length;o.w0=K.zones.get('mwc2').walk;o.fit=K.fit('t380','mwc2',x0,y0,0);const B=K.put('t380','mwc2',x0,y0,0,'ร้านหนึ่ง');o.kid=B&&B.kid;o.dup=K.fit('t380','mwc2',x0+2,y0,1);o.w1=K.zones.get('mwc2').walk;o.pt=W.filter(w=>w.kid===o.kid).map(w=>[w.x-x0,w.y-y0,w.n,w.q,w.kit]);o.h=K.houses('mwc2').length;o.at=(K.kitAt(x0+2,y0+2)||{}).kid;o.wh=window.__MW.where(x0+2,y0+4);o.road=K.fit('t380','mwc2',z.X0+300,z.Y0+300,0);
    const B2=K.put('t380','mwc2',x0+20,y0,1,'ร้านสอง');o.r1=B2&&W.filter(w=>w.kid===B2.kid).map(w=>[w.x-(x0+20),w.y-y0]);o.x0=x0;o.y0=y0;o.k2=B2&&B2.kid;return o})()`);
  T('ง1 ลงทะเบียนชุดอาคาร ข้อมูลผิดถูกปฏิเสธ วางบนที่ดินว่างได้ วางทับกันหรือทับถนนไม่ได้ จุดกด Enter ติดรหัสหลังและค่าเพิ่ม หมุนแล้วจุดหมุนตาม', !!r.bad && r.reg === true && r.fit === '' && !!r.kid && /ทับ/.test(r.dup) && /ทับ/.test(r.road) && r.w1 - r.w0 === 12 && r.pt.length === 1 && r.pt[0][0] === 2 && r.pt[0][1] === 1 && r.pt[0][2] === 'เคาน์เตอร์ร้านหนึ่ง (กด Enter)' && r.pt[0][3] === 't' && r.pt[0][4] === 't380' && r.h === r.h0 + 1 && r.at === r.kid && /ลานหน้าร้านหนึ่ง/.test(r.wh) && J(r.r1) === '[[3,2]]', r);
  const x0 = r.x0, y0 = r.y0, kid = r.kid;
  await go(x0 + 2, y0 + 4, 0); y = await L218.hear(A, async () => { for (let i = 0; i < 2; i++) await L218.key(A, 'ArrowUp', 260) }, 300); const s1 = await ev('[S.x,S.y]');
  await ev('(window.__MW.kitKey=()=>true,1)'); await L218.key(A, 'ArrowUp', 260); const s2 = await ev('[S.x,S.y]'); await ev('(window.__MW.kitKey=null,1)'); await L218.key(A, 'ArrowUp', 260); const s3 = await ev('[S.x,S.y]');
  T('ง2 เดินจากลานเข้าประตูได้ ช่องที่ล็อกเข้าไม่ได้และเกมบอกว่าล็อก มีสิทธิ์แล้วเข้าได้ คนที่อยู่ข้างในเดินต่อได้', s1[1] === y0 + 3 && y.some(s => /ล็อก/.test(s)) && s2[1] === y0 + 2 && s3[1] === y0 + 1, { s1, s2, s3, y: y.slice(-2) });
  await go(x0 + 2, y0 + 5, 0); r = await ev(`(()=>{const K=${C},z=K.zones.get('mwc2'),a=K.del('mwc2',${J(kid)}),b=K.del('mwc2',${J(kid)});return [a,b,z.walk,W.some(w=>w.kid===${J(kid)}),K.fit('t380','mwc2',${x0},${y0},0),${D}.sumNow(z)===z.sum]})()`);
  T('ง3 ถอนชุดอาคาร พื้นกลับเป็นที่ดินเดิม จุดหาย วางใหม่ที่เดิมได้ ถอนซ้ำไม่พัง', r[0] === true && r[1] === false && r[3] === false && r[4] === '' && r[5] === true, r);
  await go(8394 + 200, 39399 + 281, 0);/* ที่ว่างข้างบนถอนแล้วยืนไม่ได้ กลับมาทางเท้า */
  // จ ตัวกัน
  await sleep(2500); r = await L218.rules(A); T('จ1 ตัวกันของโลกปัจจุบันไม่ฟ้องหลังทำทุกอย่างข้างบน', !r.bad.length, r);
  r = await ev(`(()=>{const K=${C},G=window.__MW.G,g=id=>G.find(q=>q.id===id),o={};const k=${D}.LK0.splice(${D}.LK0.indexOf(K.LKS[0]),1);o.l0=g('cp_link').ok();g('cp_link').fix();o.l1=g('cp_link').ok();const i=Z.findIndex(q=>q.id==='mwc5'),q=Z.splice(i,1);o.z0=g('cp_zone').ok();g('cp_zone').fix();o.z1=g('cp_zone').ok();const z=K.zones.get('mwc9');K.load('mwc9');z.g[300*601+300]=0;o.g0=g('cp_grid').ok();g('cp_grid').fix();o.g1=g('cp_grid').ok()&&z.G[300*601+300]!==0;const s=z.PT[0],j=W.indexOf(s);W.splice(j,1);o.p0=g('cp_pt').ok();g('cp_pt').fix();o.p1=g('cp_pt').ok();return o})()`);
  T('จ2 แกล้งพัง 4 แบบ (รอยต่อหาย ผืนหายจากตารางเขต ผังถูกแก้ จุดหาย) ตัวกันฟ้องทุกแบบ และตัวซ่อมคืนได้ทุกแบบ', r.l0 === false && r.l1 === true && r.z0 === false && r.z1 === true && r.g0 === false && r.g1 === true && r.p0 === false && r.p1 === true, r);
  await sleep(4500); r = (await L218.chk(A)); T('จ3 ตัวตรวจเบื้องหลังของเกมไม่ฟ้อง และคอนโซลไม่มี error', !r.length && !A.errs().length, { chk: r.slice(0, 4), errs: A.errs().slice(0, 4) });
  await H.close(); process.exit(done('t_cap380') ? 1 : 0);
})().catch(e => { console.error('ชุดทดสอบพัง', e); process.exit(1) });
