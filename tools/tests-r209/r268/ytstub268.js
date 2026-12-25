// รอบ 268 (ทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม): ตัวเล่น YouTube จำลองสำหรับชุดทดสอบเพลงในรถ ชุดทดสอบส่งข้อความ STUB นี้แทนไฟล์ iframe_api ของ YouTube
// ทำตามเอกสารตัวเล่นแบบฝังของ YouTube: สถานะ -1 ยังไม่เริ่ม 0 จบ 1 เล่น 2 พัก 3 กำลังโหลด 5 พร้อม เหตุการณ์ onReady onStateChange onError onAutoplayBlocked
// คำสั่ง loadVideoById playVideo pauseVideo stopVideo seekTo setVolume getVolume isMuted mute unMute getCurrentTime getDuration getPlayerState getIframe getVideoData destroy
// ตารางเพลงทดสอบ: d ความยาว (วินาที) err รหัสข้อผิดพลาด block เบราว์เซอร์ห้ามเล่นเอง live ถ่ายทอดสด lat เวลาโหลด (มิลลิวินาที)
// รอบ 269: ad โฆษณาก่อนเพลง {d วินาที, m แบบ, end 1 = โฆษณาจบแล้วรายงานสถานะจบก่อนเข้าเพลง} เอกสารของ YouTube ไม่บอกว่าตอนโฆษณาเครื่องเล่นรายงานอย่างไร ชุดทดสอบจึงจำลอง 3 แบบที่เป็นไปได้
//   m 'a' สถานะกำลังโหลดตลอดโฆษณา / 'b1' สถานะเล่น เวลาและความยาวเป็นของโฆษณา / 'b2' สถานะเล่น เวลาเป็นของโฆษณา ความยาวเป็นของเพลง ทุกแบบ: สั่งเลื่อนตำแหน่งตอนโฆษณาไม่มีผล โฆษณาจบแล้วเพลงเริ่มที่ตำแหน่งที่ขอไว้ตอนโหลด
//   'r' แบบของจริง (รอบ 324 วัดกับตัวเล่นจริงและโฆษณาจริง 25 ธ.ค. 2569 ด้วย r324/live324.js): สถานะ -1 ตลอดโฆษณา เวลาเดินตามโฆษณา ความยาวเป็นของเพลง สั่งพักแล้วโฆษณาหยุดแต่สถานะยังเป็น -1 สั่งเล่นแล้วเดินต่อจากเดิม จบแล้วบอก 3 แล้ว 1 ชุดใหม่ให้ใช้แบบนี้
//   ชุดทดสอบตั้งโฆษณาเฉพาะเครื่องได้ด้วย window.YTSTUB.vid[รหัส].ad={...} (โฆษณาของ YouTube ต่างกันในแต่ละเครื่อง)
'use strict';
const VIDS = {
  AAAAAAAAAAA: { d: 240, title: 'เพลงทดสอบหนึ่ง' }, BBBBBBBBBBB: { d: 200, title: 'เพลงทดสอบสอง' }, CCCCCCCCCCC: { d: 180, title: 'เพลงทดสอบสาม' }, DDDDDDDDDDD: { d: 300, title: 'เพลงของรถคันอื่น' },
  SHORTSHORT1: { d: 12, title: 'เพลงสั้น' }, LOOPLOOP111: { d: 8, title: 'เพลงวน' }, ERR150ERR15: { err: 150, title: 'เพลงที่ห้ามฝัง' }, HITHITHIT01: { d: 210, title: 'เพลงฮิตหนึ่ง' }, HITHITHIT02: { d: 190, title: 'เพลงฮิตสอง' },
  PLAYLIST001: { d: 9, title: 'เพลงวนหนึ่ง' }, PLAYLIST002: { d: 10, title: 'เพลงวนสอง' }, PLAYLIST003: { d: 11, title: 'เพลงวนสาม' }, PLAYLIST004: { d: 9, title: 'เพลงวนสี่' },/* รอบ 270: เพลงสั้นของชุดเล่นวนทุกเพลง r270/t_loop270.js */
};
const STUB = `(function(){
 if(window.YT&&window.YT.__stub)return;
 var ST=window.YTSTUB={players:[],vid:${JSON.stringify(VIDS)},lat:120,log:[]};
 function emit(p,name,data){try{var f=p.ev&&p.ev[name];if(typeof f==='function')f({target:p,data:data})}catch(e){ST.log.push(['EVERR',name,String(e)])}}
 function Player(el,o){var p=this;o=o||{};p.o=o;p.ev=o.events||{};p.state=-1;p.vol=100;p.muted=false;p.vid='';p.info=null;p.base=0;p.t0=0;p.dur=0;p.calls=[];p.dead=0;p.tm=null;p.gen=0;
  var host=typeof el==='string'?document.getElementById(el):el;var f=document.createElement('iframe');f.id=host.id;f.width=String(o.width||640);f.height=String(o.height||390);f.setAttribute('allow','autoplay');f.style.border='0';host.replaceWith(f);p.f=f;ST.players.push(p);
  setTimeout(function(){if(!p.dead)emit(p,'onReady')},60)}
 var P=Player.prototype;
 P.cur=function(){var p=this;if(p.ad&&p.ad.m==='r')return p.ad.pz?p.ad.base:Math.min(p.ad.d,p.ad.base+(performance.now()-p.ad.t0)/1000);if(p.ad)return p.ad.m==='a'?0:Math.min(p.ad.d,(performance.now()-p.ad.t0)/1000);if(p.state===1){var t=p.base+(performance.now()-p.t0)/1000;return p.dur>0?Math.min(t,p.dur):t}return p.base};
 P.set=function(s){var p=this;if(p.state===s)return;p.state=s;emit(p,'onStateChange',s)};
 P.arm=function(){var p=this;clearTimeout(p.tm);if(p.state!==1||!(p.dur>0))return;p.tm=setTimeout(function(){if(p.dead||p.state!==1)return;p.base=p.dur;p.set(0)},Math.max(0,(p.dur-p.cur())*1000))};
 P.loadVideoById=function(a,b){var p=this,id=typeof a==='string'?a:a.videoId,ss=typeof a==='string'?(+b||0):(+a.startSeconds||0);p.calls.push(['load',id,ss,Date.now()]);ST.log.push(['load',id,ss]);clearTimeout(p.tm);var g=++p.gen,info=ST.vid[id]||{d:200,title:''};p.vid=id;p.info=info;p.base=ss;p.dur=0;p.ad=null;p.state=-1;emit(p,'onStateChange',-1);p.set(3);
  var go=function(){if(p.dead||g!==p.gen)return;p.ad=null;p.dur=info.d||200;p.base=ss;p.t0=performance.now();p.set(1);p.arm()};
  setTimeout(function(){if(p.dead||g!==p.gen)return;if(info.err){p.state=-1;emit(p,'onError',info.err);return}if(info.block){p.state=-1;emit(p,'onStateChange',-1);emit(p,'onAutoplayBlocked');return}
   var a=info.ad;if(!a||!(a.d>0))return go();p.ad={d:a.d,m:a.m||'a',t0:performance.now(),seeks:0,base:0,pz:0,tm:null,fin:null};ST.log.push(['ad',id,a.d,a.m||'a']);ST.ads=(ST.ads||0)+1;if(p.ad.m==='r'){p.state=-1;emit(p,'onStateChange',-1);var A9=p.ad;A9.fin=function(){if(p.dead||g!==p.gen||p.ad!==A9)return;p.ad=null;p.state=3;emit(p,'onStateChange',3);setTimeout(go,60)};A9.tm=setTimeout(A9.fin,a.d*1000);return}
   if(p.ad.m!=='a')p.set(1);
   setTimeout(function(){if(p.dead||g!==p.gen)return;var end=a.end;p.ad=null;if(end){p.state=0;emit(p,'onStateChange',0)}p.state=3;emit(p,'onStateChange',3);setTimeout(go,end?300:60)},a.d*1000)},info.lat!=null?info.lat:ST.lat)};
 P.playVideo=function(){var p=this;p.calls.push(['play',Date.now()]);if(p.ad&&p.ad.m==='r'&&p.ad.pz){p.ad.pz=0;p.ad.t0=performance.now();p.ad.tm=setTimeout(p.ad.fin,Math.max(0,p.ad.d-p.ad.base)*1000)}if(p.ad)return;if(p.dead||!p.vid||(p.info&&(p.info.err||p.info.block)))return;if(p.state===2||p.state===5||p.state===-1||p.state===0){if(!(p.dur>0))p.dur=(p.info&&p.info.d)||200;if(p.state===0)p.base=0;p.t0=performance.now();p.set(1);p.arm()}};
 P.pauseVideo=function(){var p=this;p.calls.push(['pause',Date.now()]);if(p.ad&&p.ad.m==='r'){ST.adPause(p);return}if(p.state===1||p.state===3){p.base=p.cur();clearTimeout(p.tm);p.set(2)}};
 P.stopVideo=function(){var p=this;p.calls.push(['stop',Date.now()]);p.gen++;p.ad=null;clearTimeout(p.tm);p.base=0;p.vid='';p.dur=0;p.set(5)};
 P.seekTo=function(s){var p=this;s=Math.max(0,+s||0);p.calls.push(['seek',s,Date.now(),p.ad?1:0]);ST.log.push(['seek',s]);if(p.ad){p.ad.seeks++;return}var was=p.state;p.base=s;p.t0=performance.now();if(was===1)p.arm();else if(was===0){p.set(1);p.arm()}};
 P.getCurrentTime=function(){return this.cur()};P.getDuration=function(){var p=this;if(p.ad)return p.ad.m==='b1'?p.ad.d:p.ad.m==='b2'||p.ad.m==='r'?((p.info&&p.info.d)||200):0;return p.dur};P.getPlayerState=function(){return this.state};
 P.setVolume=function(v){this.vol=Math.max(0,Math.min(100,Math.round(+v||0)));this.calls.push(['vol',this.vol,Date.now()])};P.getVolume=function(){return this.vol};
 P.mute=function(){this.muted=true};P.unMute=function(){this.muted=false};P.isMuted=function(){return this.muted};
 P.getIframe=function(){return this.f};P.getVideoData=function(){return {video_id:this.vid,title:(this.info&&this.info.title)||'',author:'ช่องทดสอบ',isLive:!!(this.info&&this.info.live)}};
 P.destroy=function(){this.dead=1;clearTimeout(this.tm);this.calls.push(['destroy',Date.now()]);try{this.f.remove()}catch(e){}};
 /* ตัวช่วยของชุดทดสอบ */
 ST.P=function(){for(var i=ST.players.length-1;i>=0;i--)if(!ST.players[i].dead)return ST.players[i];return null};
 ST.adPause=function(q){var p=q||ST.P();if(!p||!p.ad||p.ad.m!=='r'||p.ad.pz)return false;p.ad.base=p.cur();p.ad.pz=1;clearTimeout(p.ad.tm);return true};/* จอพักหรือสายเข้าระหว่างโฆษณา */
 ST.shift=function(sec){var p=ST.P();if(!p)return false;p.base=Math.max(0,p.cur()+sec);p.t0=performance.now();p.arm();return true};
 ST.extPause=function(){var p=ST.P();if(!p||p.state!==1)return false;p.base=p.cur();clearTimeout(p.tm);p.set(2);return true};
 ST.buffer=function(ms){var p=ST.P();if(!p||p.state!==1)return false;p.base=p.cur();clearTimeout(p.tm);p.set(3);setTimeout(function(){if(p.dead||p.state!==3)return;p.t0=performance.now();p.set(1);p.arm()},ms);return true};
 ST.info=function(){var p=ST.P();return p?{s:p.state,v:p.vid,t:+p.cur().toFixed(2),d:p.dur,vol:p.vol,m:p.muted,n:ST.players.length,alive:ST.players.filter(function(x){return !x.dead}).length,loads:p.calls.filter(function(c){return c[0]==='load'}).map(function(c){return [c[1],+c[2].toFixed(2)]}),seeks:p.calls.filter(function(c){return c[0]==='seek'}).map(function(c){return +c[1].toFixed(2)}),adSeeks:p.calls.filter(function(c){return c[0]==='seek'&&c[3]===1}).length,ad:p.ad?p.ad.m:'',adT:p.ad?+p.cur().toFixed(2):0,adPz:p.ad?p.ad.pz:0,ads:ST.ads||0,plays:p.calls.filter(function(c){return c[0]==='play'}).length,stops:p.calls.filter(function(c){return c[0]==='stop'}).length}:null};
 window.YT={__stub:1,Player:Player,PlayerState:{UNSTARTED:-1,ENDED:0,PLAYING:1,PAUSED:2,BUFFERING:3,CUED:5},loaded:1,ready:function(f){f()}};
 setTimeout(function(){try{if(typeof window.onYouTubeIframeAPIReady==='function')window.onYouTubeIframeAPIReady()}catch(e){}},0);
})();`;
// รอบ 291 (B291-13): กุญแจที่เกมใช้จริงอ่านจากไฟล์เกม ห้ามใส่กุญแจปลอมให้เกม เพราะบังเรื่องที่เกมอ่านกุญแจไม่ได้ (ค้นหาเพลงกับเพลงฮิตหายจากทุกเครื่องหลายชั่วโมงโดยด่านไม่รู้)
const gameKey = H => { const m = /apiKey:"([A-Za-z0-9_-]{20,80})"/.exec(H.html || ''); if (!m) throw new Error('ไม่พบกุญแจในไฟล์เกม'); return m[1]; };
module.exports = { STUB, VIDS, gameKey };
