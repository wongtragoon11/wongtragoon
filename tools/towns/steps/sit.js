// รอบ 371: ปุ่มนั่ง Z ใช้ม้านั่งและเตียงที่สร้างเพิ่มได้ ยืนติดหนึ่งก้าวแล้วกด Z ต้องขึ้นไปนั่งหรือนอนบนนั้น ไม่มีที่นั่งใกล้ตัวต้องนั่งพื้นตามเดิม
module.exports = async X => {
  const { A, T, sleep } = X, RC = require('../../tests-r209/r297/rec297.js'), J = v => JSON.stringify(v); let bad = 0;
  const ok = (c, t, x) => { if (!c) bad++; console.log((c ? 'ผ่าน ' : 'ไม่ผ่าน ') + t + (x ? ' | ' + x : '')) };
  const find = re => X.ev(`(()=>{const w=W.find(w=>w&&w.z==='${T.id}'&&${re}.test(w.n||''));return w?[w.x,w.y,w.n]:null})()`);
  const side = async p => { for (const d of [[-1, 0], [1, 0], [0, 1], [0, -1]]) { const x = p[0] + d[0], y = p[1] + d[1]; if ((await X.ev(`(!!solidAt(${x},${y})||W.some(w=>w&&w.npc&&!w.fo&&!w.fk&&w.x===${x}&&w.y===${y}))?1:0`)) === 0) return [x, y] } return null };
  const put = async q => { await A.play(); await X.ev(`(posAllow(),S.x=${q[0]},S.y=${q[1]},posNote(),walk=false,goal=null,mode='play',mn=null,1)`); await sleep(400); await A.focus() };
  const sitOf = () => X.ev(`(()=>{const s=window.__MW.sys.life.L.sit;return s?{x:s.x,y:s.y,nap:!!s.nap,kb:s.kb|0,fl:s.fl|0}:null})()`);
  const one = async (re, name, bed) => {
    const p = await find(re); if (!p) return ok(false, name + ' หาไม่เจอ'); const q = await side(p); if (!q) return ok(false, name + ' ไม่มีช่องยืนข้างๆ');
    if (bed) await X.ev(`(window.__MW.sys.state.ST.tx(d=>{window.__MW.sys.state.ST.why('gm');d.ene=300}),1)`);
    await put(q); let m = await A.mark(), t = await RC.now(A); await A.press('z', 900); let s = await sitOf(), w = await A.says(m), h = await RC.names(A, t);
    ok(!!s && s.x === p[0] && s.y === p[1] && !s.fl && (!bed || (s.nap && s.kb)), name + ' ยืนติดแล้วกด Z ขึ้นไป' + (bed ? 'นอน' : 'นั่ง') + 'บนนั้น', J(s) + ' ' + w.join(' / ') + ' เสียง ' + h.length);
    ok(w.some(x => (bed ? /งีบแล้ว/ : /นั่งแล้ว/).test(x)) && h.length > 0, name + ' มีข้อความและมีเสียงจริง', h.slice(0, 3).join(','));
    m = await A.mark(); t = await RC.now(A); await A.press('z', 900); s = await sitOf(); h = await RC.names(A, t); ok(!s && h.length > 0, name + ' กด Z อีกครั้งลุก มีเสียงลุก', J(s) + ' ' + (await A.says(m)).join(' / '));
    await put(p); m = await A.mark(); await A.press('z', 900); s = await sitOf(); ok(!!s && s.x === p[0] && !s.fl, name + ' ยืนทับแล้วกด Z ก็ได้', J(s)); await A.press('z', 700);
    await put(q); await A.press('enter', 900); s = await sitOf(); ok(!!s && s.x === p[0] && !s.fl, name + ' กด Enter ยังใช้ได้เหมือนเดิม', J(s)); await A.press('z', 700); ok(!(await sitOf()), name + ' นั่งด้วย Enter แล้วลุกด้วย Z');
  };
  await one(/^ม้านั่งไม้ ที่บึงกลางเมือง/, 'ม้านั่งที่สร้าง', 0); await one(/^เตียงไม้ ที่บ้านเลขที่ 1/, 'เตียงที่สร้าง', 1);
  // ไม่มีที่นั่งใกล้ตัว: นั่งพื้นตามเดิม
  { await put([T.X + 300, T.Y + 600]); await A.press('z', 900); const s = await sitOf(); ok(!!s && s.fl === 1, 'ห่างที่นั่งกด Z นั่งพื้นตามเดิม', J(s)); await A.press('z', 700); ok(!(await sitOf()), 'ลุกจากพื้น') }
  // เตียงตอนไม่ง่วง: บอกว่ายังไม่ง่วง ไม่ทรุดนั่งพื้นแทน
  { const p = await find(/^เตียงไม้ ที่บ้านเลขที่ 1/), q = p && await side(p); if (q) { await X.ev(`(window.__MW.sys.state.ST.tx(d=>{window.__MW.sys.state.ST.why('gm');d.ene=1000}),1)`); await put(q); const m = await A.mark(); await A.press('z', 900); const s = await sitOf(), w = await A.says(m); ok(!s && w.some(x => /ยังไม่ง่วง/.test(x)), 'เตียงตอนไม่ง่วง บอกว่ายังไม่ง่วง ไม่นั่งพื้นแทน', w.join(' / ')) } }
  // ม้านั่งเดิมของสวนในย่านรื่นรมย์: กด Z นั่งเลย กด Enter ยังเปิดเมนูนั่งหรืองีบตามเดิม
  { const p = await X.ev(`(()=>{const w=W.find(w=>w&&w.npc==='mwbench');return w?[w.x,w.y,w.n]:null})()`), q = p && await side(p); if (!q) ok(false, 'ม้านั่งในสวน หาไม่เจอ'); else { await put(q); await sleep(1500); const m = await A.mark(); await A.press('z', 900); let s = await sitOf(); ok(!!s && !s.fl && !s.nap, 'ม้านั่งในสวน ยืนติดแล้วกด Z นั่งเลย', J(s) + ' ' + (await A.says(m)).join(' / ')); await A.press('z', 700); ok(!(await sitOf()), 'ม้านั่งในสวน กด Z ลุก'); await A.press('enter', 900); const st = await A.st(); ok(st.mode === 'menu' && (st.items || []).length === 3, 'ม้านั่งในสวน กด Enter ยังเปิดเมนูเดิม', J(st.items)); await A.press('Escape', 300); await A.play() } }
  const e = A.errs(/./); ok(!e.length, 'ไม่มีข้อผิดพลาดของโปรแกรม', J(e).slice(0, 300)); console.log(bad ? 'ไม่ผ่าน ' + bad + ' ข้อ' : 'ผ่านทุกข้อ');
};
