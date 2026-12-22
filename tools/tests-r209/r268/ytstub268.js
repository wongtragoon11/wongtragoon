// รอบ 268 (ทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม): ตัวเล่น YouTube จำลองสำหรับชุดทดสอบเพลงในรถ ชุดทดสอบส่งข้อความ STUB นี้แทนไฟล์ iframe_api ของ YouTube
// ทำตามเอกสารตัวเล่นแบบฝังของ YouTube: สถานะ -1 ยังไม่เริ่ม 0 จบ 1 เล่น 2 พัก 3 กำลังโหลด 5 พร้อม เหตุการณ์ onReady onStateChange onError onAutoplayBlocked
// คำสั่ง loadVideoById playVideo pauseVideo stopVideo seekTo setVolume getVolume isMuted mute unMute getCurrentTime getDuration getPlayerState getIframe getVideoData destroy
// ตารางเพลงทดสอบ: d ความยาว (วินาที) err รหัสข้อผิดพลาด block เบราว์เซอร์ห้ามเล่นเอง live ถ่ายทอดสด lat เวลาโหลด (มิลลิวินาที)
'use strict';
const VIDS = {
  AAAAAAAAAAA: { d: 240, title: 'เพลงทดสอบหนึ่ง' }, BBBBBBBBBBB: { d: 200, title: 'เพลงทดสอบสอง' }, CCCCCCCCCCC: { d: 180, title: 'เพลงทดสอบสาม' }, DDDDDDDDDDD: { d: 300, title: 'เพลงของรถคันอื่น' },
  SHORTSHORT1: { d: 12, title: 'เพลงสั้น' }, LOOPLOOP111: { d: 8, title: 'เพลงวน' }, ERR150ERR15: { err: 150, title: 'เพลงที่ห้ามฝัง' }, HITHITHIT01: { d: 210, title: 'เพลงฮิตหนึ่ง' }, HITHITHIT02: { d: 190, title: 'เพลงฮิตสอง' },
};
const STUB = `(function(){
 if(window.YT&&window.YT.__stub)return;
 var ST=window.YTSTUB={players:[],vid:${JSON.stringify(VIDS)},lat:120,log:[]};
 function emit(p,name,data){try{var f=p.ev&&p.ev[name];if(typeof f==='function')f({target:p,data:data})}catch(e){ST.log.push(['EVERR',name,String(e)])}}
 function Player(el,o){var p=this;o=o||{};p.o=o;p.ev=o.events||{};p.state=-1;p.vol=100;p.muted=false;p.vid='';p.info=null;p.base=0;p.t0=0;p.dur=0;p.calls=[];p.dead=0;p.tm=null;p.gen=0;
  var host=typeof el==='string'?document.getElementById(el):el;var f=document.createElement('iframe');f.id=host.id;f.width=String(o.width||640);f.height=String(o.height||390);f.setAttribute('allow','autoplay');f.style.border='0';host.replaceWith(f);p.f=f;ST.players.push(p);
  setTimeout(function(){if(!p.dead)emit(p,'onReady')},60)}
 var P=Player.prototype;
 P.cur=function(){var p=this;if(p.state===1){var t=p.base+(performance.now()-p.t0)/1000;return p.dur>0?Math.min(t,p.dur):t}return p.base};
 P.set=function(s){var p=this;if(p.state===s)return;p.state=s;emit(p,'onStateChange',s)};
 P.arm=function(){var p=this;clearTimeout(p.tm);if(p.state!==1||!(p.dur>0))return;p.tm=setTimeout(function(){if(p.dead||p.state!==1)return;p.base=p.dur;p.set(0)},Math.max(0,(p.dur-p.cur())*1000))};
 P.loadVideoById=function(a,b){var p=this,id=typeof a==='string'?a:a.videoId,ss=typeof a==='string'?(+b||0):(+a.startSeconds||0);p.calls.push(['load',id,ss,Date.now()]);ST.log.push(['load',id,ss]);clearTimeout(p.tm);var g=++p.gen,info=ST.vid[id]||{d:200,title:''};p.vid=id;p.info=info;p.base=ss;p.dur=0;p.state=-1;emit(p,'onStateChange',-1);p.set(3);
  setTimeout(function(){if(p.dead||g!==p.gen)return;if(info.err){p.state=-1;emit(p,'onError',info.err);return}if(info.block){p.state=-1;emit(p,'onStateChange',-1);emit(p,'onAutoplayBlocked');return}p.dur=info.d||200;p.t0=performance.now();p.set(1);p.arm()},info.lat!=null?info.lat:ST.lat)};
 P.playVideo=function(){var p=this;p.calls.push(['play',Date.now()]);if(p.dead||!p.vid||(p.info&&(p.info.err||p.info.block)))return;if(p.state===2||p.state===5||p.state===-1||p.state===0){if(!(p.dur>0))p.dur=(p.info&&p.info.d)||200;if(p.state===0)p.base=0;p.t0=performance.now();p.set(1);p.arm()}};
 P.pauseVideo=function(){var p=this;p.calls.push(['pause',Date.now()]);if(p.state===1||p.state===3){p.base=p.cur();clearTimeout(p.tm);p.set(2)}};
 P.stopVideo=function(){var p=this;p.calls.push(['stop',Date.now()]);p.gen++;clearTimeout(p.tm);p.base=0;p.vid='';p.dur=0;p.set(5)};
 P.seekTo=function(s){var p=this;s=Math.max(0,+s||0);p.calls.push(['seek',s,Date.now()]);ST.log.push(['seek',s]);var was=p.state;p.base=s;p.t0=performance.now();if(was===1)p.arm();else if(was===0){p.set(1);p.arm()}};
 P.getCurrentTime=function(){return this.cur()};P.getDuration=function(){return this.dur};P.getPlayerState=function(){return this.state};
 P.setVolume=function(v){this.vol=Math.max(0,Math.min(100,Math.round(+v||0)));this.calls.push(['vol',this.vol,Date.now()])};P.getVolume=function(){return this.vol};
 P.mute=function(){this.muted=true};P.unMute=function(){this.muted=false};P.isMuted=function(){return this.muted};
 P.getIframe=function(){return this.f};P.getVideoData=function(){return {video_id:this.vid,title:(this.info&&this.info.title)||'',author:'ช่องทดสอบ',isLive:!!(this.info&&this.info.live)}};
 P.destroy=function(){this.dead=1;clearTimeout(this.tm);this.calls.push(['destroy',Date.now()]);try{this.f.remove()}catch(e){}};
 /* ตัวช่วยของชุดทดสอบ */
 ST.P=function(){for(var i=ST.players.length-1;i>=0;i--)if(!ST.players[i].dead)return ST.players[i];return null};
 ST.shift=function(sec){var p=ST.P();if(!p)return false;p.base=Math.max(0,p.cur()+sec);p.t0=performance.now();p.arm();return true};
 ST.extPause=function(){var p=ST.P();if(!p||p.state!==1)return false;p.base=p.cur();clearTimeout(p.tm);p.set(2);return true};
 ST.buffer=function(ms){var p=ST.P();if(!p||p.state!==1)return false;p.base=p.cur();clearTimeout(p.tm);p.set(3);setTimeout(function(){if(p.dead||p.state!==3)return;p.t0=performance.now();p.set(1);p.arm()},ms);return true};
 ST.info=function(){var p=ST.P();return p?{s:p.state,v:p.vid,t:+p.cur().toFixed(2),d:p.dur,vol:p.vol,m:p.muted,n:ST.players.length,alive:ST.players.filter(function(x){return !x.dead}).length,loads:p.calls.filter(function(c){return c[0]==='load'}).map(function(c){return [c[1],+c[2].toFixed(2)]}),seeks:p.calls.filter(function(c){return c[0]==='seek'}).map(function(c){return +c[1].toFixed(2)}),plays:p.calls.filter(function(c){return c[0]==='play'}).length,stops:p.calls.filter(function(c){return c[0]==='stop'}).length}:null};
 window.YT={__stub:1,Player:Player,PlayerState:{UNSTARTED:-1,ENDED:0,PLAYING:1,PAUSED:2,BUFFERING:3,CUED:5},loaded:1,ready:function(f){f()}};
 setTimeout(function(){try{if(typeof window.onYouTubeIframeAPIReady==='function')window.onYouTubeIframeAPIReady()}catch(e){}},0);
})();`;
module.exports = { STUB, VIDS };
