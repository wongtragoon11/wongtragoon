'use strict';
// รอบ 400 ตัวเล่นบทแบบผู้เล่นจริง ใช้ร่วมกันหลายชุด: ไปที่เก้าอี้หรือเตียงแล้วกด Z ตอบคำถามจากเมนู กดลูกศรตามที่บอก กด Enter ลงมือ เลื่อนมือบนชั้นแล้วหยิบ ทุกอย่างด้วยปุ่มจริง
// drive(P, {ask:[ข้อที่ตอบตามลำดับ], take:ชื่อหรือรหัสของที่จะหยิบ, ms, stop: ฟังก์ชันหยุดก่อนจบ}) คืนรายการสิ่งที่ทำ
const SV = 'window.__MW.sys.serv', sleep = ms => new Promise(r => setTimeout(r, ms));
const ST9 = `(()=>{const V=${SV},t=V.T9();if(!t)return null;const E=window.__MW.sys.seat,L=window.__MW.sys.life.L,q=t.q,need=!V.seated9();let at=null;if(need&&(t.seat==='chair'||t.seat==='bed')){let bd=99;for(let a=-12;a<=12;a++)for(let d=-12;d<=12;d++){const x=t.w.x+a,y=t.w.y+d,c=E.at(x,y);if(!c||c.kid!==t.w.kid||c.c!==t.seat||t.seat==='chair'&&!c.sv)continue;const r=Math.hypot(a,d);if(r<bd){bd=r;at=[x,y]}}}return {i:t.i,seat:t.seat,need,at,sit:!!L.sit,ready:Date.now()>=t.u,q:!q?'':q.ask?'ask':q.do?'do:'+q.do:q.ent?'ent':q.sh?'sh':q.rise?'rise':'?',sh:q&&q.sh?q.sh.map(x=>[x.id,x.n]):null,sx:t.hnd|0,menu:mode==='menu',ent:q&&q.ent||''}})()`;
const MV = { left: 'left', right: 'right', fwd: 'up', back: 'down' };
const drive = async (P, o) => { o = o || {}; const did = [], end = Date.now() + (o.ms || 90000); let a = 0, last = '', same = 0; while (Date.now() < end) { const s = await P.ev(ST9); if (!s) return did; if (o.stop && await o.stop(s, did)) return did;
  if (s.need) { if (s.sit) { await P.press('z', 600); did.push('up'); continue; } if (s.at) await P.ev(`(walk=false,goal=null,posAllow(),S.x=${s.at[0]},S.y=${s.at[1]},posNote(),window.__MW.tick(),1)`); await P.press('z', 700); did.push('sit:' + s.seat); await sleep(300); continue; }
  if (!s.q || !s.ready) { await sleep(90); continue; } const k = s.i + s.q + s.sx; if (k === last && ++same < 12) { await sleep(120); continue; } if (k !== last) same = 0; last = k;
  if (s.q === 'ask') { if (!s.menu) { last = ''; await sleep(120); continue; } const i = (o.ask || [])[a++] || 0; await P.ev(`(mn.i=${i},1)`); await P.press('enter', 200); did.push('ask' + i); }
  else if (s.q === 'sh') { const i = s.sh.findIndex(x => x[0] === o.take || x[1] === o.take), w = i < 0 ? 0 : i; if (s.sx !== w) { await P.press(s.sx < w ? 'right' : 'left', 200); did.push('move'); } else { await P.press('enter', 200); did.push('take:' + s.sh[w][1]); } }
  else if (s.q === 'rise') { await P.press('z', 600); did.push('up'); }
  else if (s.q.slice(0, 3) === 'do:') { await P.press(MV[s.q.slice(3)], 200); did.push(s.q); }
  else { await P.press('enter', 200); did.push('e:' + s.ent); } } did.push('stuck'); return did; };
/* ผู้เล่นได้ลงมือทำอย่างนี้ไหม x = คำบนปุ่มของขั้นนั้น */
const didE = (d, ...x) => x.every(q => d.includes('e:' + q)), cntE = (d, x) => d.filter(q => q === 'e:' + x).length;
module.exports = { drive, ST9, didE, cntE };
