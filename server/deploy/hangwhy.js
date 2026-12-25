'use strict';
// โปรแกรมเซิร์ฟเวอร์ค้างอยู่ตรงไหน (รอบ 309) เรียกโดย keeper.sh ก่อนฆ่าโปรแกรมที่ค้าง ใช้: node hangwhy.js เลขกระบวนการ   พิมพ์ชื่อฟังก์ชันกับไฟล์และบรรทัด ไม่มีข้อมูลผู้เล่น
// เปิดช่องตรวจของ Node ด้วยสัญญาณ USR1 (ทำงานได้แม้โปรแกรมวนไม่จบ รับเฉพาะจากในเครื่อง) สั่งหยุดชั่วคราวแล้วอ่านว่ากำลังทำฟังก์ชันอะไร หลังจากนี้โปรแกรมถูกฆ่าอยู่แล้ว
const pid = +process.argv[2], end = Date.now() + 2500, wait = ms => new Promise(r => setTimeout(r, ms)); if (!(pid > 1)) process.exit(2); setTimeout(() => process.exit(1), 3500).unref();
(async () => {
  process.kill(pid, 'SIGUSR1'); let u = ''; while (!u && Date.now() < end) { try { u = (await (await fetch('http://127.0.0.1:9229/json/list')).json())[0].webSocketDebuggerUrl; } catch (e) { await wait(100); } } if (!u) process.exit(1);
  const ws = new WebSocket(u); ws.onmessage = m => { const j = JSON.parse(m.data); if (j.method !== 'Debugger.paused') return; console.log(j.params.callFrames.slice(0, 12).map(f => (f.functionName || '-') + ' ' + String(f.url).split('/').pop() + ':' + (f.location.lineNumber + 1)).join(' < ')); process.exit(0); };
  ws.onerror = () => process.exit(1); ws.onopen = () => { ws.send('{"id":1,"method":"Debugger.enable"}'); ws.send('{"id":2,"method":"Debugger.pause"}'); };
})().catch(() => process.exit(1));
