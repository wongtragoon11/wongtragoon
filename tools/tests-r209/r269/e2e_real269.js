// รอบ 269: ตัวตรวจกับเครื่องเล่นของ YouTube จริง (ไม่อยู่ในด่าน เพราะต้องมีอินเทอร์เน็ต) ใช้: node tools/tests-r209/r269/e2e_real269.js [รหัสวิดีโอ]
// คัดลอกวิธีจาก r268/e2e_real268.js (หน้าเปล่าที่มีแถบเครื่องเล่นแบบเดียวกับในเกม) วัดจริง 3 เรื่องที่รอบ 269 พึ่ง:
// 1 ความดังต่ำแบบเพลงจากรถรอบตัว (50 25 17 5 3 1) ตั้งแล้วอ่านกลับได้ค่าเดิม และเพลงเล่นต่อเนื่องไม่สะดุดตอนเปลี่ยนความดัง
// 2 คำสั่งเลื่อนไปท่อนข้างหน้าตอนเพลงเล่นอยู่ (ตัวเข้าท่อนล่าสุด) ใช้เวลากี่วินาทีจึงกลับมาเล่น และไปถึงท่อนที่สั่งไหม
// 3 เล่นวนแบบไม่โหลดใหม่: เลื่อนไปท้ายเพลง รอสถานะจบ แล้วสั่งเลื่อนกลับต้นเพลงและเล่นต่อ เครื่องเล่นกลับมาเล่นจากต้นไหม
// เรื่องที่ 3 ให้ใช้วิดีโอสั้นกว่า 1 นาที เช่น node tools/tests-r209/r269/e2e_real269.js jNQXAC9IVRw (วิดีโอแรกของ YouTube ยาว 19 วินาที)
// เรื่องที่ 2 และ 3 ขึ้นกับว่าเครื่องทดสอบได้เพลงช่วงนั้นจาก YouTube หรือไม่ (รอบ 268 วัดได้ว่าเครื่องในศูนย์ข้อมูลได้เพลงเฉพาะนาทีแรก) วัดไม่ได้จะบอกว่าวัดไม่ได้ ไม่นับว่าผ่าน
'use strict';
const http = require('http'), { chromium } = require('/opt/npm-tools/node_modules/playwright');
const VID = process.argv[2] || 'M7lc1UVf-VE', sleep = ms => new Promise(r => setTimeout(r, ms));
const PAGE = `<!doctype html><html lang="th"><head><meta charset="utf-8"><title>ตรวจเครื่องเล่น</title></head><body><main id="app" tabindex="0">หน้าเกมจำลอง</main>
<section id="carsong268" aria-label="เครื่องเล่นเพลงในรถ จาก YouTube" style="position:fixed;top:0;left:0;right:0;height:200px;background:#000"><div style="position:absolute;top:0;right:0;width:200px;height:200px"><div id="p"></div></div></section>
<script>window.ST=[];window.ER=[];function onYouTubeIframeAPIReady(){window.P=new YT.Player('p',{width:200,height:200,playerVars:{playsinline:1,controls:1,rel:0,origin:location.origin},events:{onReady:()=>{window.RDY=1},onStateChange:e=>ST.push([Date.now(),e.data]),onError:e=>ER.push(e.data),onAutoplayBlocked:()=>{window.BLK=1}}})}
const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';document.head.appendChild(s);document.getElementById('app').focus()</script></body></html>`;
(async () => {
  const srv = http.createServer((q, s) => { s.setHeader('content-type', 'text/html; charset=utf-8'); s.end(PAGE) }); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const px = process.env.HTTPS_PROXY || process.env.https_proxy, b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, proxy: px ? { server: px, bypass: '127.0.0.1,localhost' } : undefined, args: ['--no-sandbox', '--disable-gpu', '--mute-audio'] });
  const p = await (await b.newContext({ viewport: { width: 360, height: 740 } })).newPage(), ev = c => p.evaluate(c);
  const until = async (c, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await ev(c)) return Date.now() - t; await sleep(120) } return -1 };
  await p.goto('http://127.0.0.1:' + srv.address().port + '/'); await p.keyboard.press('Enter');/* ผู้เล่นกดปุ่มในหน้าเกมมาก่อนแล้วเสมอ */
  if (await until('!!window.RDY', 20000) < 0) { console.log('ไม่ผ่าน เครื่องเล่นของ YouTube ไม่พร้อมใน 20 วินาที (ตรวจอินเทอร์เน็ต)'); await b.close(); srv.close(); process.exit(1) }
  await p.evaluate(v => { window.P.setVolume(50); window.P.loadVideoById({ videoId: v, startSeconds: 0 }) }, VID);
  const play = await until('window.P.getPlayerState()===1', 20000); await sleep(1500);
  // 1 ความดังต่ำ
  const n0 = await ev('window.ST.length'), c0 = await ev('window.P.getCurrentTime()'), t0 = Date.now(), vols = [];
  for (const v of [50, 25, 17, 5, 3, 1, 40]) { await ev('window.P.setVolume(' + v + ')'); await sleep(500); vols.push([v, Math.round(await ev('window.P.getVolume()')), await ev('window.P.getPlayerState()')]) }
  const c1 = await ev('window.P.getCurrentTime()'), wall = (Date.now() - t0) / 1000, stCh = await ev('window.ST.slice(' + n0 + ').map(x=>x[1])'), muted = await ev('window.P.isMuted()');
  const ok1 = play > 0 && vols.every(x => x[0] === x[1] && x[2] === 1) && Math.abs((c1 - c0) - wall) < 1 && stCh.length === 0 && !muted;
  console.log((ok1 ? 'ผ่าน' : 'ไม่ผ่าน') + ' 1 ความดังต่ำ: ตั้งแล้วอ่านกลับ ' + JSON.stringify(vols.map(x => x[0] + ' ได้ ' + x[1])) + ' เพลงเดิน ' + (c1 - c0).toFixed(1) + ' วินาทีใน ' + wall.toFixed(1) + ' วินาทีจริง สถานะเปลี่ยนระหว่างนั้น ' + JSON.stringify(stCh) + ' เริ่มเล่นใน ' + (play / 1000).toFixed(1) + ' วินาที');
  // 2 เลื่อนไปท่อนข้างหน้าตอนเล่นอยู่
  const cur = await ev('window.P.getCurrentTime()'), dur0 = await ev('window.P.getDuration()'), tgt = Math.round(Math.min(cur + 15, Math.max(cur + 2, dur0 - 6))), n1 = await ev('window.ST.length'); await ev('window.P.seekTo(' + tgt + ',true)'); await sleep(250);
  const back = await until('window.P.getPlayerState()===1', 12000), after = await ev('window.P.getCurrentTime()'), st2 = await ev('window.ST.slice(' + n1 + ').map(x=>x[1])'), ok2 = back >= 0 && after >= tgt - .5 && after < tgt + 14;
  console.log((ok2 ? 'ผ่าน' : 'วัดไม่ได้หรือไม่ผ่าน') + ' 2 เลื่อนไปท่อนข้างหน้า ' + tgt + ' วินาที: กลับมาเล่นใน ' + (back < 0 ? 'ไม่กลับใน 12' : ((back + 250) / 1000).toFixed(1)) + ' วินาที อยู่ที่ท่อน ' + after.toFixed(1) + ' สถานะที่เครื่องเล่นแจ้ง ' + JSON.stringify(st2));
  // 3 เล่นวนแบบไม่โหลดใหม่
  const dur = await ev('window.P.getDuration()'), n2 = await ev('window.ST.length'); await ev('window.P.seekTo(' + Math.max(0, dur - 4).toFixed(1) + ',true)');
  const ended = await until('window.P.getPlayerState()===0', 25000), st3 = await ev('window.ST.slice(' + n2 + ').map(x=>x[1])'); let ok3 = false, again = -1, pos3 = -1, st4 = [];
  if (ended >= 0) { const n3 = await ev('window.ST.length'); await ev('(window.P.seekTo(0,true),window.P.playVideo())'); again = await until('window.P.getPlayerState()===1', 12000); await sleep(1200); pos3 = await ev('window.P.getCurrentTime()'); st4 = await ev('window.ST.slice(' + n3 + ').map(x=>x[1])'); ok3 = again >= 0 && pos3 < 8 }
  console.log((ok3 ? 'ผ่าน' : 'วัดไม่ได้หรือไม่ผ่าน') + ' 3 เล่นวนแบบไม่โหลดใหม่: เพลงยาว ' + dur.toFixed(0) + ' วินาที เลื่อนไปท้ายเพลงแล้ว' + (ended < 0 ? 'ไม่ได้สถานะจบใน 25 วินาที สถานะ ' + JSON.stringify(st3) : 'ได้สถานะจบใน ' + (ended / 1000).toFixed(1) + ' วินาที (สถานะ ' + JSON.stringify(st3) + ') สั่งเลื่อนกลับต้นเพลงและเล่นต่อ ' + (again < 0 ? 'ไม่กลับมาเล่นใน 12 วินาที' : 'กลับมาเล่นใน ' + (again / 1000).toFixed(1) + ' วินาที ที่ท่อน ' + pos3.toFixed(1)) + ' สถานะ ' + JSON.stringify(st4)));
  console.log('ข้อผิดพลาดจากเครื่องเล่น ' + JSON.stringify(await ev('window.ER')) + ' ถูกห้ามเล่นเอง ' + (await ev('!!window.BLK')));
  await b.close(); srv.close(); process.exit(ok1 ? 0 : 1);
})().catch(e => { console.log('พัง', e && e.message); process.exit(3) });
