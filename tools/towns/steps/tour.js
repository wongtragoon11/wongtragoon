// เดินเล่นแบบผู้เล่น: ไปหาของแต่ละชนิด กด Enter ฟังว่าเกมพูดอะไร เปิดเมนูอะไร แล้วกด Tab กับ M ที่จุดมาถึง
module.exports = async X => {
  const { A, T, W, sleep, until } = X, J = v => JSON.stringify(v), cut = (s, n) => String(s).slice(0, n || 400);
  const find = (M, re) => X.ev(`(()=>{const w=W.find(w=>w&&w.z==='${M.id}'&&${re}.test(w.n||''));return w?[w.x,w.y,w.n]:null})()`);
  const st = async () => { const s = await A.st(); return (s.mode || '') + (s.t ? ' [' + s.t + '] ' + cut(J(s.items || []), 500) : '') };
  const visit = async (M, re, opt) => {
    opt = opt || {}; const p = await find(M, re); if (!p) return console.log('  ไม่เจอ', String(re)); await A.play();
    const ox = opt.ox === undefined ? -6 : opt.ox, oy = opt.oy === undefined ? 0 : opt.oy;
    let s0 = [p[0] + ox, p[1] + oy]; for (let i = 0; i < 12 && await X.ev(`!!solidAt(${s0[0]},${s0[1]})||!!window.__MW.blk(${s0[0]},${s0[1]},${s0[0]},${s0[1] + 1})`); i++)s0 = [s0[0] - 1, s0[1] + (i % 2 ? 1 : -1)];
    await X.ev(`(posAllow(),S.x=${s0[0]},S.y=${s0[1]},posNote(),walk=false,mode='play',mn=null,1)`); await sleep(400); await A.focus();
    const m = await A.mark(); await X.ev(`(goal={n:${J(p[2])},x:${p[0]},y:${p[1]},z:'${M.id}'},walk=true,1)`); await sleep(500); await until(async () => !(await X.ev('walk')), 20000); await sleep(300);
    const at = await X.ev(`[S.x-${p[0]},S.y-${p[1]},String(window.__SURF.at(S.x,S.y))]`); const w1 = await A.says(m);
    const m2 = await A.mark(); await A.press('enter', 900); const s1 = await st(), w2 = await A.says(m2);
    console.log('>', p[2], '| ห่าง', J(at), '\n   เดินถึง:', cut(w1.join(' / '), 300), '\n   Enter:', cut(w2.join(' / '), 500), '\n   หน้าจอ:', s1);
    if (opt.then) await opt.then(p); await A.press('Escape', 300); await A.play();
  };
  // 1 จุดมาถึงทางเดินเท้า: Tab 8 ครั้ง ตำแหน่ง ข้อมูล เรดาร์ และเมนูแผนที่
  await X.tp(T, 216, 391); await A.focus();
  for (const k of ['r', 'l', 'a']) { const m = await A.mark(); await A.press(k, 700); console.log('ปุ่ม', k, ':', cut((await A.says(m)).join(' / '), 500), '|', await st()); await A.press('Escape', 200); await A.play() }
  { const m = await A.mark(); for (let i = 0; i < 8; i++)await A.press('Tab', 350); console.log('Tab 8:', cut((await A.says(m)).join(' / '), 900)) }
  { await A.press('m', 600); const s = await A.st(); console.log('M:', s.t, (s.items || []).length, cut(J(s.items), 3000)); await A.press('Escape', 300); await A.play() }
  // 2 ของแต่ละชนิดในเมือง
  await visit(T, /^พี่ต้น คนดูแลเมือง/, { then: async () => { for (let i = 0; i < 3; i++) { const m = await A.mark(); await A.press('enter', 800); console.log('   ซ้ำ', i, cut((await A.says(m)).join(' / '), 300), '|', await st()) } } });
  await visit(T, /^แผงผลไม้ป้าแจ่ม/, { oy: 4, ox: 0, then: async () => { const m = await A.mark(); await A.press('enter', 900); console.log('   ซื้อ:', cut((await A.says(m)).join(' / '), 300), '|', await st()); await A.press('enter', 900); console.log('   ต่อ:', cut((await A.says(m)).join(' / '), 400)) } });
  await visit(T, /^ตู้ขายของ ที่บึงกลางเมือง/, { then: async () => { const m = await A.mark(); await A.press('enter', 900); console.log('   ซื้อ:', cut((await A.says(m)).join(' / '), 300), '|', await st()) } });
  await visit(T, /^ป้าย ที่บึงกลางเมือง/);
  await visit(T, /^ม้านั่งไม้ ที่บึงกลางเมือง/, { then: async () => { const m = await A.mark(); await sleep(1200); await A.press('enter', 900); console.log('   กดอีกครั้ง:', cut((await A.says(m)).join(' / '), 300), '|', await st()) } });
  await visit(T, /^โต๊ะไม้ ที่บึงกลางเมือง/);
  await visit(T, /^สระน้ำ ที่บึงกลางเมือง/);
  await visit(T, /^ต้นไทรใหญ่ ที่บึงกลางเมือง/);
  await visit(T, /^ลำธาร ที่คลองตลาดน้ำ/, { oy: -12, ox: 0 });
  await visit(T, /^ประตู ที่บ้านเลขที่ 1 ริมบึง/, { ox: 4 });
  await visit(T, /^เตียงไม้ ที่บ้านเลขที่ 1 ริมบึง/, { ox: 2, then: async () => { const m = await A.mark(); await sleep(1500); await A.press('enter', 900); console.log('   กดอีกครั้ง:', cut((await A.says(m)).join(' / '), 300), '|', await st()) } });
  await visit(T, /^ประตู ที่อาคารเรียนริมบึง/, { ox: 0, oy: 5 });
  await visit(T, /^ประตูทางเข้าร้านสะดวกซื้อประตูเมืองริมบึง/, { ox: 0, oy: -4 });
  await visit(T, /^ประตูทางเข้ากาแฟกลางเมืองริมบึง/, { ox: 0, oy: -4 });
  await visit(T, /^ทางเข้าตลาดนัดกลางเมืองริมบึง/, { ox: 0, oy: -4 });
  await visit(T, /^ทางเข้าจุดบริการประตูตะวันตกริมบึง/, { ox: 0, oy: -4 });
  await visit(T, /^สวนริมบึง/, { ox: 0, oy: 40 });
  await visit(T, /^ตลาดน้ำริมคลอง/, { ox: 0, oy: -14 });
  await visit(T, /^หมู่บ้านริมบึง/, { ox: 0, oy: -60 });
  await visit(T, /^ทางลัดไปจุดพักรถทางหลวง/, { ox: 0, oy: -4, then: async () => { await sleep(1500); console.log('   ไปถึง:', J(await X.ev(`[S.x-${W.X},S.y-${W.Y},(zoneAt(S.x,S.y)||{}).id,window.__MW.where(S.x,S.y)]`))) } });
  await visit(W, /^ตู้ขายของ ที่จุดพักรถริมทางหลวง/);
  await visit(W, /^แผงข้าวโพดต้มริมทาง/, { oy: 4, ox: 0 });
  // 3 ยืนกลางสวน กลางบ้าน กลางทุ่ง ถามว่าอยู่ที่ไหน
  for (const [M, x, y, n] of [[T, 400, 310, 'ทางกรวดริมบึง'], [T, 376, 490, 'ในบ้านเลขที่ 1'], [T, 110, 118, 'ในโรงเรียน'], [T, 710, 285, 'ในวัด'], [T, 500, 500, 'ทุ่งหญ้ากลางเมือง'], [W, 180, 600, 'ทุ่งนา'], [W, 6, 793, 'มุมที่มาถึงเดิมของทางหลวง']]) { await X.tp(M, x, y); const m = await A.mark(); await A.press('r', 800); console.log('อยู่ไหน', n, ':', cut((await A.says(m)).join(' / '), 300), '| where:', await X.ev('window.__MW.where(S.x,S.y)'), '| พื้น', await X.ev('String(window.__SURF.at(S.x,S.y))')) }
};
