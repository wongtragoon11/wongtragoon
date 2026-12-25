// รอบ 322 (ทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม): ตัวเล่นฝังของ TikTok จำลอง ชุดทดสอบส่งหน้านี้แทน https://www.tiktok.com/player/v1/{รหัส}
// ทำตามข้อความที่บันทึกจากตัวเล่นจริงบนโดเมนจริงของเกม 25 ธ.ค. 2569 20:00 (คอมพิวเตอร์และโทรศัพท์จำลอง ตัวบันทึกอยู่ท้ายไฟล์นี้):
//   พร้อม: onPlayerReady แล้ว onMute true, onVolumeChange 100, onStateChange 3 ในพริบตาเดียว แล้วเล่น (1) เองแบบปิดเสียง ความยาวมาทีหลังใน onCurrentTime ตัวแรก (ราว 0.2 วินาทีหลังเล่น) แล้วทุกราวครึ่งวินาที
//   setVolume: ค่าเปลี่ยน = ใช้ค่านั้นและเปิดเสียงเอง ส่ง onMute false กับ onVolumeChange ค่าเดิม = เงียบ ไม่ตอบอะไรเลย
//   seekTo: 3 แล้ว 1 / จบ: 2 แล้ว 0 ติดกัน / จบแล้วสั่ง seekTo 0 กับ play เล่นใหม่ได้
//   คลิปเปิดไม่ได้: onError 1 แล้ว onPlayerError {errorCode,errorType} ติดกัน
// ตารางคลิป VID: d ความยาว (วินาที) err รหัสข้อผิดพลาด novol 1 = TikTok เลิกรับคำสั่งความดัง lat เวลาโหลด (มิลลิวินาที)
'use strict';
const page = (id, x) => `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#000"><script>(function(){
 var X=${JSON.stringify(Object.assign({ d: 12, lat: 260 }, x))},V='${id}',Q=new URLSearchParams(location.search),st=-1,mu=true,vol=100,base=0,t0=0,ct=null,en=null,first=1,N={vol:0,seek:0,play:0,pause:0,un:0};
 var now=function(){return performance.now()},cur=function(){return st===1?Math.min(X.d,base+(now()-t0)/1000):base};
 var out=function(type,value){var m={'x-tiktok-player':true,type:type};if(value!==undefined)m.value=value;parent.postMessage(m,'*')};
 var tell=function(){parent.postMessage({tt322:{v:V,s:st,t:+cur().toFixed(2),d:X.d,vol:mu?0:vol,raw:vol,m:mu,n:N,at:Date.now()}},'*')};
 var set=function(s){st=s;out('onStateChange',s);tell()};
 var time=function(){out('onCurrentTime',{currentTime:cur(),duration:X.d})};
 var arm=function(){clearInterval(ct);clearTimeout(en);if(st!==1)return;if(first){first=0;setTimeout(function(){if(st===1)time()},195)}ct=setInterval(time,530);en=setTimeout(function(){base=X.d;st=2;out('onStateChange',2);clearInterval(ct);set(0)},Math.max(0,(X.d-cur())*1000))};
 var go=function(){t0=now();set(1);arm()};
 setInterval(tell,90);
 setTimeout(function(){if(X.err){out('onError',1);out('onPlayerError',{errorCode:X.err,errorType:'TEST'});return}
  out('onPlayerReady');out('onMute',true);out('onVolumeChange',100);set(3);if(Q.get('autoplay')==='1')setTimeout(function(){if(st===3)go()},220)},X.lat);
 addEventListener('message',function(e){var m=e.data;if(e.source!==parent||!m||m['x-tiktok-player']!==true||st===-1)return;var v=m.value;
  if(m.type==='setVolume'){N.vol++;if(X.novol||v===vol)return;vol=v;mu=false;out('onMute',false);out('onVolumeChange',v)}
  else if(m.type==='unMute'){N.un++;if(mu){mu=false;out('onMute',false);out('onVolumeChange',vol)}}else if(m.type==='mute'){if(!mu){mu=true;out('onMute',true)}}
  else if(m.type==='seekTo'){N.seek++;base=Math.max(0,Math.min(X.d,+v||0));var w=st;set(3);clearInterval(ct);clearTimeout(en);if(w===1||w===3)setTimeout(function(){if(st===3)go()},80)}
  else if(m.type==='pause'){N.pause++;if(st===1){base=cur();clearInterval(ct);clearTimeout(en);set(2)}}
  else if(m.type==='play'){N.play++;if(st===2||st===0||st===3){if(st===0&&base>=X.d)base=0;if(st===0)set(3);go()}}tell()});
})()</script>`;
/* install(P, VID): ดักตัวเล่น TikTok ของเครื่อง P  info(P): สภาพของคลิปที่กำลังเปิดอยู่จริงในหน้าเกม (null = ไม่มีกรอบ TikTok) */
const install = async (P, VID) => { await P.page.route(/^https:\/\/www\.tiktok\.com\/player\/v1\/(\d+)/, r => { const id = /v1\/(\d+)/.exec(r.request().url())[1]; return r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: page(id, VID[id] || { err: 1001 }) }); });
  await P.page.evaluate(() => { if (window.TT322) return; const S = window.TT322 = { i: null, seq: [], loads: 0, two: 0 }; addEventListener('message', e => { const m = e.data && e.data.tt322; if (!m) return; const F = Array.from(document.querySelectorAll('iframe')).filter(f => /tiktok\.com\/player/.test(f.src)), f = F.find(x => x.contentWindow === e.source); if (F.length > 1) S.two++; if (!f) return; S.i = m; if (m.s === 1 && S.seq[S.seq.length - 1] !== m.v) S.seq.push(m.v); }); }); };
const INFO = "(()=>{const S=window.TT322,f=Array.from(document.querySelectorAll('iframe')).find(x=>/tiktok\\.com\\/player/.test(x.src));return f&&S&&S.i&&f.src.indexOf(S.i.v)>0&&Date.now()-S.i.at<900?S.i:null})()";
module.exports = { page, install, INFO };
