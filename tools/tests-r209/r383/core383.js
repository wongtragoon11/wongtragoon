'use strict';
// ตัวช่วยของชุดทดสอบรอบ 383 (ทดสอบเท่านั้น): ทางส่งคำสั่งของเมืองหลวงแทน queueSystem.js ของรอบ 381 ใช้เฉพาะตอนที่ไฟล์นั้นยังเป็นไฟล์จอง มีของจริงเมื่อไรไฟล์นี้ไม่ทำอะไร
module.exports = A => A.ev(`(()=>{const MW=window.__MW,o=[];
 if(!MW.srv){const m=()=>{const T=window.__TH267;return T&&T.on&&T.m},H={};MW.srv=async(s,q)=>{const n=m();if(!n||!n.thaiMw)return {w:'off'};try{const r=await n.thaiMw(Object.assign({},q,{s}));return r&&typeof r==='object'?r:{w:'err'}}catch(e){return {w:/invalid_op/.test(String(e&&e.code))?'old':'off'}}};MW.srvOn=(s,f)=>{H[s]=f;const n=m();if(n)n.thaiMwOn(x=>{if(H[x.s])H[x.s](x)})};setInterval(()=>{const n=m();if(n&&n!==MW.__n9){MW.__n9=n;n.thaiMwOn(x=>{if(H[x.s])H[x.s](x)})}},300);o.push('srv')}
 return o})()`);
