// รอบ 268: ตัวตรวจกับเครื่องเล่นของ YouTube จริง (ไม่อยู่ในด่าน เพราะต้องมีอินเทอร์เน็ต) ใช้: node tools/tests-r209/r268/e2e_real268.js
// เปิดหน้าเปล่าที่มีแถบเครื่องเล่นแบบเดียวกับในเกม (เต็มความกว้าง สูง 200 ตัวเล่น 200 x 200 ชิดขวา) สั่งเล่นวิดีโอตัวอย่างของ YouTube จากต้น แล้ววัดจริง:
// เล่นได้ไหมและใช้เวลากี่วินาที ปรับความดังแล้วอ่านกลับได้ค่าเดิมไหม ตัวชี้ยังอยู่ที่หน้าเกมไหม และรับข้อมูลเพลงกี่ไบต์ (ถ้าคำตอบบอกขนาด)
// ข้อจำกัดที่วัดได้ 22 ธ.ค. 2569: เครื่องทดสอบในศูนย์ข้อมูลได้เพลงจาก YouTube เฉพาะนาทีแรก จึงเริ่มจากต้นเพลงเท่านั้น การเข้ากลางเพลงต้องลองบนเครื่องจริง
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
  const p = await (await b.newContext({ viewport: { width: 360, height: 740 } })).newPage(); let bytes = 0, reqs = 0;
  p.on('response', r => { if (/googlevideo\.com\/videoplayback/.test(r.url())) { reqs++; bytes += +(r.headers()['content-length'] || 0) } });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/'); await p.keyboard.press('Enter');/* ผู้เล่นกดปุ่มในหน้าเกมมาก่อนแล้วเสมอ */
  const t0 = Date.now(); let rdy = false; while (Date.now() - t0 < 20000 && !(rdy = await p.evaluate('!!window.RDY'))) await sleep(200);
  if (!rdy) { console.log('ไม่ผ่าน เครื่องเล่นของ YouTube ไม่พร้อมใน 20 วินาที (ตรวจอินเทอร์เน็ต)'); await b.close(); srv.close(); process.exit(1) }
  const t1 = Date.now(); await p.evaluate(v => { window.P.setVolume(100); window.P.loadVideoById({ videoId: v, startSeconds: 0 }) }, VID);
  let play = 0; while (Date.now() - t1 < 20000) { if (await p.evaluate('window.P.getPlayerState()') === 1) { play = Date.now() - t1; break } await sleep(150) }
  await p.evaluate('window.P.setVolume(30)'); await sleep(600); const vol = await p.evaluate('window.P.getVolume()'), c0 = await p.evaluate('window.P.getCurrentTime()'); await sleep(30000);
  const o = await p.evaluate(() => { const f = window.P.getIframe(), r = f.getBoundingClientRect(); return { st: window.P.getPlayerState(), cur: window.P.getCurrentTime(), dur: window.P.getDuration(), muted: window.P.isMuted(), w: Math.round(r.width), h: Math.round(r.height), allow: f.getAttribute('allow') || '', ae: document.activeElement && document.activeElement.id, er: window.ER, blk: !!window.BLK, title: (window.P.getVideoData && window.P.getVideoData().title) || '' } });
  const ok = play > 0 && o.st === 1 && o.cur - c0 > 25 && Math.round(vol) === 30 && !o.muted && o.w >= 200 && o.h >= 200 && /autoplay/.test(o.allow) && o.ae === 'app' && !o.er.length;
  console.log((ok ? 'ผ่าน' : 'ไม่ผ่าน') + ' เครื่องเล่นของ YouTube จริง: เริ่มเล่นใน ' + (play / 1000).toFixed(1) + ' วินาที เล่นต่อเนื่อง 30 วินาทีได้ ' + (o.cur - c0).toFixed(1) + ' วินาทีของเพลง ความดังตั้ง 30 อ่านได้ ' + vol + ' ขนาด ' + o.w + ' x ' + o.h + ' ตัวชี้อยู่ที่ ' + o.ae + ' ข้อผิดพลาด ' + JSON.stringify(o.er) + ' ถูกห้ามเล่นเอง ' + o.blk);
  console.log(bytes > 0 ? 'ข้อมูลเพลงที่รับใน ' + Math.round((Date.now() - t1) / 1000) + ' วินาที รวม ' + bytes + ' ไบต์ จาก ' + reqs + ' คำขอ (เครื่องเล่นโหลดล่วงหน้า ตัวเลขนี้จึงมากกว่าที่ฟังจริง)' : 'วัดปริมาณข้อมูลของเพลงไม่ได้ คำตอบ ' + reqs + ' คำขอไม่บอกขนาด', 'ชื่อวิดีโอ ' + o.title);
  await b.close(); srv.close(); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('พัง', e && e.message); process.exit(3) });
